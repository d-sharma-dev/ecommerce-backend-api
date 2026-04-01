from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.contrib.auth import get_user_model
from django.db.models import Sum, Count, Q
from django.utils import timezone
from datetime import timedelta

from .models import Category, Product, Order, Payment
from .serializers import (
    UserSerializer, RegisterSerializer,
    CategorySerializer, ProductSerializer,
    OrderSerializer, OrderWriteSerializer,
    PaymentSerializer,
)

# In your views.py
from django.db.models import Sum, Count
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from .models import Order, Product, User

@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_stats(request):
    return Response({
        'total_revenue':  Order.objects.filter(status='delivered').aggregate(t=Sum('total'))['t'] or 0,
        'total_orders':   Order.objects.count(),
        'pending_orders': Order.objects.filter(status='pending').count(),
        'total_products': Product.objects.count(),
        'low_stock_count':Product.objects.filter(stock__lte=10).count(),
        'total_users':    User.objects.filter(role='shopper').count(),
    })

User = get_user_model()


# ── JWT ───────────────────────────────────────────────

class CustomTokenSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token['name']   = user.name
        token['role']   = user.role
        token['avatar'] = user.avatar_initials
        return token

    def validate(self, attrs):
        data = super().validate(attrs)
        data['user'] = UserSerializer(self.user).data
        return data

class CustomTokenView(TokenObtainPairView):
    serializer_class = CustomTokenSerializer


# ── Auth ──────────────────────────────────────────────

class AuthViewSet(viewsets.ViewSet):
    permission_classes = [permissions.AllowAny]

    @action(detail=False, methods=['post'])
    def register(self, request):
        s = RegisterSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        user = s.save()
        return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['get'],
            permission_classes=[permissions.IsAuthenticated])
    def me(self, request):
        return Response(UserSerializer(request.user).data)

    @action(detail=False, methods=['put'],
            permission_classes=[permissions.IsAuthenticated])
    def update_profile(self, request):
        s = UserSerializer(request.user, data=request.data, partial=True)
        s.is_valid(raise_exception=True)
        s.save()
        return Response(s.data)


# ── Admin Dashboard ───────────────────────────────────

class DashboardViewSet(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticated]

    @action(detail=False, methods=['get'])
    def kpis(self, request):
        now   = timezone.now()
        start = now - timedelta(days=30)

        total_revenue  = Order.objects.filter(
            status='Delivered').aggregate(t=Sum('total'))['t'] or 0
        total_orders   = Order.objects.count()
        new_users      = User.objects.filter(
            role='shopper', created_at__gte=start).count()
        low_stock      = Product.objects.filter(stock__lte=10, is_active=True).count()
        pending_orders = Order.objects.filter(status='Pending').count()

        recent_orders = Order.objects.select_related('user').order_by('-created_at')[:5]
        recent = [{
            'id':       o.id,
            'user':     o.user.name,
            'total':    str(o.total),
            'status':   o.status,
            'created_at': o.created_at,
        } for o in recent_orders]

        low_stock_products = Product.objects.filter(
            is_active=True).order_by('stock')[:5]
        low = [{
            'id':    p.id,
            'name':  p.name,
            'sku':   p.sku,
            'stock': p.stock,
        } for p in low_stock_products]

        return Response({
            'total_revenue':  total_revenue,
            'total_orders':   total_orders,
            'new_shoppers':   new_users,
            'low_stock':      low_stock,
            'pending_orders': pending_orders,
            'total_products': Product.objects.filter(is_active=True).count(),
            'recent_orders':  recent,
            'low_stock_products': low,
        })


# ── Categories ────────────────────────────────────────

class CategoryViewSet(viewsets.ModelViewSet):
    queryset           = Category.objects.all().order_by('name')
    serializer_class   = CategorySerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]


# ── Products ──────────────────────────────────────────

class ProductViewSet(viewsets.ModelViewSet):
    serializer_class   = ProductSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        qs = Product.objects.select_related('category').filter(is_active=True)
        q        = self.request.query_params.get('q')
        category = self.request.query_params.get('category')
        featured = self.request.query_params.get('featured')
        min_p    = self.request.query_params.get('min_price')
        max_p    = self.request.query_params.get('max_price')

        if q:        qs = qs.filter(Q(name__icontains=q) | Q(sku__icontains=q))
        if category: qs = qs.filter(category__slug=category)
        if featured: qs = qs.filter(is_featured=True)
        if min_p:    qs = qs.filter(price__gte=min_p)
        if max_p:    qs = qs.filter(price__lte=max_p)

        return qs.order_by('-created_at')


# ── Orders ────────────────────────────────────────────

class OrderViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_class(self):
        if self.action == 'create':
            return OrderWriteSerializer
        return OrderSerializer

    def get_queryset(self):
        user = self.request.user
        qs   = Order.objects.prefetch_related('items__product') \
                            .select_related('user') \
                            .order_by('-created_at')
        # Shoppers only see their own orders
        if user.role == 'shopper':
            qs = qs.filter(user=user)

        status = self.request.query_params.get('status')
        if status:
            qs = qs.filter(status=status)
        return qs
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=True, methods=['patch'])
    def update_status(self, request, pk=None):
        order = self.get_object()
        new_status = request.data.get('status')
        if new_status not in dict(Order.STATUS_CHOICES):
            return Response({'error': 'Invalid status'}, status=400)
        order.status = new_status
        order.save()
        return Response(OrderSerializer(order).data)


# ── Payments ──────────────────────────────────────────

class PaymentViewSet(viewsets.ModelViewSet):
    queryset           = Payment.objects.select_related('order').order_by('-created_at')
    serializer_class   = PaymentSerializer
    permission_classes = [permissions.IsAuthenticated]