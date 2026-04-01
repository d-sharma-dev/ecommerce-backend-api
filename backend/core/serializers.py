from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Category, Product, Order, OrderItem, Payment

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model  = User
        fields = ['id', 'email', 'name', 'role', 'avatar_initials',
                  'phone', 'address', 'is_active']
        read_only_fields = ['avatar_initials']


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model  = User
        fields = ['email', 'name', 'password', 'role']

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)


class CategorySerializer(serializers.ModelSerializer):
    product_count = serializers.SerializerMethodField()

    class Meta:
        model  = Category
        fields = ['id', 'name', 'slug', 'product_count']

    def get_product_count(self, obj):
        return obj.products.filter(is_active=True).count()


class ProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model  = Product
        fields = '__all__'


class OrderItemSerializer(serializers.ModelSerializer):
    product_name  = serializers.CharField(source='product.name',      read_only=True)
    product_image = serializers.CharField(source='product.image_url', read_only=True)

    class Meta:
        model  = OrderItem
        fields = ['id', 'product', 'product_name', 'product_image',
                  'quantity', 'unit_price', 'line_total']
        read_only_fields = ['line_total']


class OrderSerializer(serializers.ModelSerializer):
    items        = OrderItemSerializer(many=True, read_only=True)
    user_name    = serializers.CharField(source='user.name',  read_only=True)
    user_email   = serializers.CharField(source='user.email', read_only=True)
    payment_status = serializers.SerializerMethodField()

    class Meta:
        model  = Order
        fields = '__all__'

    def get_payment_status(self, obj):
        try:
            return obj.payment.status
        except:
            return 'unpaid'


class OrderWriteSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True)

    class Meta:
        model  = Order
        fields = ['user', 'address', 'notes', 'items']
        extra_kwargs = {
            'user': {'required': False}  # ← add this
        }

    def create(self, validated_data):
        items_data = validated_data.pop('items')
        order = Order.objects.create(**validated_data)
        for item in items_data:
            OrderItem.objects.create(order=order, **item)
        order.recalculate_total()
        return order


class PaymentSerializer(serializers.ModelSerializer):
    order_total = serializers.DecimalField(source='order.total',
                                           max_digits=12, decimal_places=2,
                                           read_only=True)

    class Meta:
        model  = Payment
        fields = '__all__'