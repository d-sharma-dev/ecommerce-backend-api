from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from core.models import Category, Product, Order, OrderItem, Payment
from decimal import Decimal

User = get_user_model()

class Command(BaseCommand):
    help = 'Seed ecsMART with demo data'

    def handle(self, *args, **kwargs):
        # Users
        admin, _ = User.objects.get_or_create(email='admin@ecsmart.com',
            defaults={'name': 'Admin User', 'role': 'admin',
                      'is_staff': True, 'is_superuser': True})
        admin.set_password('admin123'); admin.save()

        shopper, _ = User.objects.get_or_create(email='john@example.com',
            defaults={'name': 'John Doe', 'role': 'shopper'})
        shopper.set_password('shopper123'); shopper.save()

        shopper2, _ = User.objects.get_or_create(email='sara@example.com',
            defaults={'name': 'Sara Smith', 'role': 'shopper'})
        shopper2.set_password('shopper123'); shopper2.save()

        # Categories
        cats = {}
        for name, slug in [
            ('Electronics', 'electronics'),
            ('Clothing',    'clothing'),
            ('Home & Kitchen', 'home-kitchen'),
            ('Sports',      'sports'),
        ]:
            c, _ = Category.objects.get_or_create(slug=slug, defaults={'name': name})
            cats[slug] = c

        # Products
        products_data = [
            {'name': 'Wireless Headphones Pro', 'sku': 'ELEC-001',
             'price': Decimal('2999'), 'stock': 45, 'category': cats['electronics'],
             'is_featured': True,
             'image_url': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
             'description': 'Premium wireless headphones with noise cancellation.'},
            {'name': 'Smart Watch Series X',    'sku': 'ELEC-002',
             'price': Decimal('8999'), 'stock': 20, 'category': cats['electronics'],
             'is_featured': True,
             'image_url': 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400',
             'description': 'Feature-packed smartwatch with health tracking.'},
            {'name': 'Bluetooth Speaker Mini',  'sku': 'ELEC-003',
             'price': Decimal('1499'), 'stock': 8,  'category': cats['electronics'],
             'image_url': 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400',
             'description': 'Compact speaker with 12-hour battery life.'},
            {'name': 'Classic Cotton T-Shirt',  'sku': 'CLO-001',
             'price': Decimal('499'),  'stock': 100,'category': cats['clothing'],
             'is_featured': True,
             'image_url': 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400',
             'description': 'Premium 100% cotton t-shirt.'},
            {'name': 'Slim Fit Chinos',         'sku': 'CLO-002',
             'price': Decimal('1299'), 'stock': 60, 'category': cats['clothing'],
             'image_url': 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=400',
             'description': 'Comfortable slim fit chinos for everyday wear.'},
            {'name': 'Stainless Steel Cookware', 'sku': 'HK-001',
             'price': Decimal('3499'), 'stock': 15, 'category': cats['home-kitchen'],
             'image_url': 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400',
             'description': '5-piece stainless steel cookware set.'},
            {'name': 'Yoga Mat Premium',        'sku': 'SPT-001',
             'price': Decimal('899'),  'stock': 5,  'category': cats['sports'],
             'is_featured': True,
             'image_url': 'https://images.unsplash.com/photo-1601925228008-8c3bf6119e7e?w=400',
             'description': 'Non-slip premium yoga mat, 6mm thickness.'},
            {'name': 'Running Shoes X200',      'sku': 'SPT-002',
             'price': Decimal('4999'), 'stock': 30, 'category': cats['sports'],
             'image_url': 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400',
             'description': 'Lightweight running shoes with cushioned sole.'},
        ]

        products = []
        for d in products_data:
            p, _ = Product.objects.get_or_create(sku=d['sku'], defaults=d)
            products.append(p)

        # Orders
        order_configs = [
            (shopper,  [(products[0], 1), (products[3], 2)], 'Delivered',  '123 Main St, Mumbai'),
            (shopper,  [(products[1], 1)],                   'Shipped',    '123 Main St, Mumbai'),
            (shopper2, [(products[6], 1), (products[7], 1)], 'Confirmed',  '45 Park Ave, Delhi'),
            (shopper2, [(products[5], 1)],                   'Pending',    '45 Park Ave, Delhi'),
        ]

        for user, items, ord_status, address in order_configs:
            if Order.objects.filter(user=user, status=ord_status).exists():
                continue
            order = Order.objects.create(user=user, status=ord_status, address=address)
            for product, qty in items:
                OrderItem.objects.create(order=order, product=product,
                                         quantity=qty, unit_price=product.price)
            order.recalculate_total()

            if ord_status == 'Delivered':
                Payment.objects.create(order=order, amount=order.total,
                                       method='UPI', status='confirmed')
            elif ord_status in ['Shipped', 'Confirmed']:
                Payment.objects.create(order=order, amount=order.total,
                                       method='Card', status='confirmed')

        self.stdout.write(self.style.SUCCESS('✅ ecsMART seed data loaded!'))