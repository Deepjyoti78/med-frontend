# Complete Backend Setup Guide for Cart System

## 🚨 **Current Error**
```
GET http://localhost:9005/api/store/cart/ 500 (Internal Server Error)
```

## 🔧 **Step-by-Step Backend Implementation**

### 1. **Add Models to your Django app**

Add this to your `models.py`:

```python
from django.db import models
from django.contrib.auth.models import User

class Category(models.Model):
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return self.name

class Product(models.Model):
    name = models.CharField(max_length=200)
    description = models.TextField()
    price = models.DecimalField(max_digits=10, decimal_places=2)
    image = models.ImageField(upload_to='products/', blank=True, null=True)
    category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name='products')
    stock_quantity = models.PositiveIntegerField(default=0)
    is_available = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return self.name

class Cart(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='cart')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"Cart for {self.user.username}"
    
    @property
    def total_items(self):
        return sum(item.quantity for item in self.cartitem_set.all())
    
    @property
    def total_price(self):
        return sum(item.product.price * item.quantity for item in self.cartitem_set.all())

class CartItem(models.Model):
    cart = models.ForeignKey(Cart, on_delete=models.CASCADE, related_name='cartitem_set')
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        unique_together = ['cart', 'product']
    
    def __str__(self):
        return f"{self.quantity} x {self.product.name} in {self.cart.user.username}'s cart"
    
    @property
    def total_price(self):
        return self.product.price * self.quantity
```

### 2. **Add Views to your Django app**

Add this to your `views.py`:

```python
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from django.contrib.auth.models import User
from .models import Cart, Product, CartItem
import json

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_cart(request):
    """Get the current user's cart with all items"""
    try:
        user = request.user
        
        # Get or create cart for user
        cart, created = Cart.objects.get_or_create(user=user)
        
        # Get all cart items
        cart_items = CartItem.objects.filter(cart=cart)
        
        # Calculate totals
        total = sum(item.product.price * item.quantity for item in cart_items)
        count = sum(item.quantity for item in cart_items)
        
        # Serialize cart items
        items_data = []
        for item in cart_items:
            items_data.append({
                'id': item.id,
                'product': {
                    'id': item.product.id,
                    'name': item.product.name,
                    'price': float(item.product.price),
                    'image': item.product.image.url if item.product.image else None,
                    'description': item.product.description,
                    'category': item.product.category.name if item.product.category else None,
                },
                'quantity': item.quantity,
                'created_at': item.created_at.isoformat(),
                'updated_at': item.updated_at.isoformat()
            })
        
        response_data = {
            'items': items_data,
            'total': float(total),
            'count': count,
            'cart_id': cart.id,
            'created_at': cart.created_at.isoformat(),
            'updated_at': cart.updated_at.isoformat()
        }
        
        return Response(response_data, status=status.HTTP_200_OK)
        
    except Exception as e:
        return Response({
            'error': 'Failed to fetch cart',
            'detail': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_to_cart(request):
    """Add a product to the user's cart"""
    try:
        user = request.user
        product_id = request.data.get('product_id')
        quantity = request.data.get('quantity', 1)
        
        if not product_id:
            return Response({
                'error': 'Product ID is required'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            product = Product.objects.get(id=product_id)
        except Product.DoesNotExist:
            return Response({
                'error': 'Product not found'
            }, status=status.HTTP_404_NOT_FOUND)
        
        # Get or create cart
        cart, created = Cart.objects.get_or_create(user=user)
        
        # Check if item already exists in cart
        cart_item, created = CartItem.objects.get_or_create(
            cart=cart,
            product=product,
            defaults={'quantity': quantity}
        )
        
        if not created:
            # Update quantity if item already exists
            cart_item.quantity += quantity
            cart_item.save()
        
        # Return updated cart
        return get_cart(request)
        
    except Exception as e:
        return Response({
            'error': 'Failed to add item to cart',
            'detail': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def update_cart_item(request, item_id):
    """Update the quantity of a cart item"""
    try:
        user = request.user
        new_quantity = request.data.get('quantity')
        
        if new_quantity is None:
            return Response({
                'error': 'Quantity is required'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        if new_quantity < 0:
            return Response({
                'error': 'Quantity cannot be negative'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            cart_item = CartItem.objects.get(id=item_id, cart__user=user)
        except CartItem.DoesNotExist:
            return Response({
                'error': 'Cart item not found'
            }, status=status.HTTP_404_NOT_FOUND)
        
        if new_quantity == 0:
            # Remove item if quantity is 0
            cart_item.delete()
        else:
            # Update quantity
            cart_item.quantity = new_quantity
            cart_item.save()
        
        # Return updated cart
        return get_cart(request)
        
    except Exception as e:
        return Response({
            'error': 'Failed to update cart item',
            'detail': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def remove_from_cart(request, item_id):
    """Remove an item from the user's cart"""
    try:
        user = request.user
        
        try:
            cart_item = CartItem.objects.get(id=item_id, cart__user=user)
        except CartItem.DoesNotExist:
            return Response({
                'error': 'Cart item not found'
            }, status=status.HTTP_404_NOT_FOUND)
        
        cart_item.delete()
        
        # Return updated cart
        return get_cart(request)
        
    except Exception as e:
        return Response({
            'error': 'Failed to remove item from cart',
            'detail': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
```

### 3. **Add URL Patterns**

Add this to your `urls.py`:

```python
from django.urls import path
from . import views

urlpatterns = [
    # Cart operations
    path('api/store/cart/', views.get_cart, name='get_cart'),
    path('api/store/cart/add/', views.add_to_cart, name='add_to_cart'),
    path('api/store/cart/<int:item_id>/', views.update_cart_item, name='update_cart_item'),
    path('api/store/cart/remove/<int:item_id>/', views.remove_from_cart, name='remove_from_cart'),
]
```

### 4. **Run Migrations**

```bash
python manage.py makemigrations
python manage.py migrate
```

### 5. **Create Sample Data**

```bash
python manage.py shell
```

Then in the shell:

```python
from django.contrib.auth.models import User
from your_app.models import Category, Product

# Create a test user
user = User.objects.create_user('testuser', 'test@example.com', 'testpass123')

# Create a category
category = Category.objects.create(name='Medicine', description='Medical products')

# Create some products
Product.objects.create(
    name='Paracetamol 500mg',
    description='Pain relief medicine',
    price=25.00,
    category=category,
    stock_quantity=100
)

Product.objects.create(
    name='Aspirin 100mg',
    description='Anti-inflammatory medicine',
    price=30.00,
    category=category,
    stock_quantity=50
)
```

### 6. **Test the API**

```bash
# Test GET cart (should return 401 without auth)
curl http://localhost:9005/api/store/cart/

# Test with authentication (you'll need to implement JWT auth)
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" http://localhost:9005/api/store/cart/
```

## 🎯 **Expected Results**

After implementing this:

1. **GET /api/store/cart/** will return:
   ```json
   {
     "items": [],
     "total": 0.0,
     "count": 0,
     "cart_id": 1,
     "created_at": "2024-01-01T00:00:00Z",
     "updated_at": "2024-01-01T00:00:00Z"
   }
   ```

2. **No more 500 errors** in the console
3. **Frontend will sync** with backend cart data
4. **Cart operations** will work properly

## 🔧 **Quick Fix for Testing**

If you want to test immediately without authentication, temporarily remove the `@permission_classes([IsAuthenticated])` decorator from the `get_cart` view.

## 📝 **Notes**

- Make sure your Django app is running on port 9005
- Ensure CORS is configured for your frontend domain
- The frontend expects the exact response format shown above
- All cart operations require user authentication
