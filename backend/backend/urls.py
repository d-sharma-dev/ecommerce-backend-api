from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView

from core.views import (
    CustomTokenView, AuthViewSet, DashboardViewSet,
    CategoryViewSet, ProductViewSet,
    OrderViewSet, PaymentViewSet,
)

router = DefaultRouter()
router.register(r'auth',       AuthViewSet,      basename='auth')
router.register(r'dashboard',  DashboardViewSet, basename='dashboard')
router.register(r'categories', CategoryViewSet)
router.register(r'products',   ProductViewSet,   basename='products')
router.register(r'orders',     OrderViewSet,     basename='orders')
router.register(r'payments',   PaymentViewSet)

urlpatterns = [
    path('admin/',             admin.site.urls),
    path('api/token/',         CustomTokenView.as_view(),  name='token_obtain'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/',               include(router.urls)),
]