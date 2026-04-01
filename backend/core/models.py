from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models


class UserManager(BaseUserManager):
    def create_user(self, email, name, password=None, role='shopper'):
        if not email:
            raise ValueError('Email required')
        email = self.normalize_email(email)
        user  = self.model(email=email, name=name, role=role)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, name, password):
        return self.create_user(email, name, password, role='admin')


class User(AbstractBaseUser, PermissionsMixin):
    ROLE_CHOICES = [('admin', 'Admin'), ('shopper', 'Shopper')]

    email      = models.EmailField(unique=True)
    name       = models.CharField(max_length=100)
    role       = models.CharField(max_length=10, choices=ROLE_CHOICES, default='shopper')
    avatar     = models.CharField(max_length=5, blank=True)
    phone      = models.CharField(max_length=20, blank=True)
    address    = models.TextField(blank=True, default='')
    is_active  = models.BooleanField(default=True)
    is_staff   = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    objects = UserManager()

    USERNAME_FIELD  = 'email'
    REQUIRED_FIELDS = ['name']

    @property
    def avatar_initials(self):
        return self.avatar

    def save(self, *args, **kwargs):
        if not self.avatar and self.name:
            parts = self.name.strip().split()
            self.avatar = ''.join(p[0].upper() for p in parts[:2])
        if self.role == 'admin':
            self.is_staff = True
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.name} ({self.role})'


class Category(models.Model):
    name       = models.CharField(max_length=100)
    slug       = models.SlugField(unique=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name

    class Meta:
        verbose_name_plural = 'Categories'


class Product(models.Model):
    category    = models.ForeignKey(Category, on_delete=models.SET_NULL,
                                    null=True, related_name='products')
    name        = models.CharField(max_length=200)
    sku         = models.CharField(max_length=50, unique=True)
    description = models.TextField(blank=True)
    price       = models.DecimalField(max_digits=10, decimal_places=2)
    stock       = models.PositiveIntegerField(default=0)
    image_url   = models.URLField(blank=True, default='')
    is_featured = models.BooleanField(default=False)
    is_active   = models.BooleanField(default=True)
    created_at  = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'{self.sku} — {self.name}'


class Order(models.Model):
    STATUS_CHOICES = [
        ('Pending',    'Pending'),
        ('Confirmed',  'Confirmed'),
        ('Shipped',    'Shipped'),
        ('Delivered',  'Delivered'),
        ('Cancelled',  'Cancelled'),
    ]

    user         = models.ForeignKey(User, on_delete=models.PROTECT,
                                     related_name='orders')
    status       = models.CharField(max_length=20,
                                    choices=STATUS_CHOICES, default='Pending')
    total        = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    address      = models.TextField()
    notes        = models.TextField(blank=True, default='')
    created_at   = models.DateTimeField(auto_now_add=True)

    def recalculate_total(self):
        total = sum(i.line_total for i in self.items.all())
        self.total = total
        self.save(update_fields=['total'])

    def __str__(self):
        return f'Order #{self.id} — {self.user.name}'


class OrderItem(models.Model):
    order      = models.ForeignKey(Order, on_delete=models.CASCADE,
                                   related_name='items')
    product    = models.ForeignKey(Product, on_delete=models.PROTECT)
    quantity   = models.PositiveIntegerField()
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)

    @property
    def line_total(self):
        return self.quantity * self.unit_price

    def __str__(self):
        return f'{self.product.name} x {self.quantity}'


class Payment(models.Model):
    METHOD_CHOICES = [
        ('COD',    'Cash on Delivery'),
        ('UPI',    'UPI'),
        ('Card',   'Card'),
        ('NetBanking', 'Net Banking'),
    ]
    STATUS_CHOICES = [
        ('pending',   'Pending'),
        ('confirmed', 'Confirmed'),
        ('failed',    'Failed'),
    ]

    order      = models.OneToOneField(Order, on_delete=models.PROTECT,
                                      related_name='payment')
    amount     = models.DecimalField(max_digits=12, decimal_places=2)
    method     = models.CharField(max_length=20, choices=METHOD_CHOICES)
    status     = models.CharField(max_length=10,
                                  choices=STATUS_CHOICES, default='pending')
    notes      = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'Payment for Order #{self.order.id}'