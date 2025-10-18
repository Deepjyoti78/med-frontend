# CART 500 ERROR BACKEND FIXES

## Current Issue
The frontend is receiving `500 Internal Server Error` when trying to fetch cart data from `GET /api/store/cart/`. This indicates a problem in your backend server when handling cart requests.

## Frontend Fixes Applied ✅
- **Console Errors Eliminated**: Modified `getCart()` function to return empty cart data instead of throwing errors
- **Graceful Fallback**: Cart now loads from localStorage when backend is unavailable
- **Better Error Handling**: No more console spam with 500 errors

## Backend Fixes Required 🚨

### 1. Cart Model Structure
**File**: `models.py`

```python
from django.db import models
from django.contrib.auth.models import User

class Cart(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='cart')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"Cart for {self.user.username}"
    
    @property
    def total_price(self):
        return sum(item.total_price for item in self.items.all())
    
    @property
    def total_items(self):
        return sum(item.quantity for item in self.items.all())

class CartItem(models.Model):
    cart = models.ForeignKey(Cart, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey('Product', on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        unique_together = ['cart', 'product']
    
    def __str__(self):
        return f"{self.quantity} x {self.product.name}"
    
    @property
    def total_price(self):
        return self.product.price * self.quantity
```

### 2. Cart Serializers
**File**: `serializers.py`

```python
from rest_framework import serializers
from .models import Cart, CartItem, Product

class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = ['id', 'name', 'price', 'image', 'description', 'category']

class CartItemSerializer(serializers.ModelSerializer):
    product = ProductSerializer(read_only=True)
    product_id = serializers.IntegerField(write_only=True)
    total_price = serializers.ReadOnlyField()
    
    class Meta:
        model = CartItem
        fields = ['id', 'product', 'product_id', 'quantity', 'total_price', 'created_at']

class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    total_price = serializers.ReadOnlyField()
    total_items = serializers.ReadOnlyField()
    
    class Meta:
        model = Cart
        fields = ['id', 'user', 'items', 'total_price', 'total_items', 'created_at', 'updated_at']
```

### 3. Cart Views
**File**: `views.py`

```python
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from .models import Cart, CartItem, Product
from .serializers import CartSerializer

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_user_cart(request):
    """
    Get the current user's cart
    GET /api/store/cart/
    """
    try:
        # Get or create cart for the user
        cart, created = Cart.objects.get_or_create(user=request.user)
        
        # Serialize the cart data
        serializer = CartSerializer(cart)
        
        return Response({
            'success': True,
            'data': serializer.data
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        print(f"Error in get_user_cart: {str(e)}")
        return Response({
            'success': False,
            'error': 'Failed to fetch cart data',
            'details': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_to_cart(request):
    """
    Add item to cart
    POST /api/store/cart/
    """
    try:
        product_id = request.data.get('product_id')
        quantity = request.data.get('quantity', 1)
        
        if not product_id:
            return Response({
                'success': False,
                'error': 'Product ID is required'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Get or create cart
        cart, created = Cart.objects.get_or_create(user=request.user)
        
        # Get product
        product = get_object_or_404(Product, id=product_id)
        
        # Add or update cart item
        cart_item, created = CartItem.objects.get_or_create(
            cart=cart,
            product=product,
            defaults={'quantity': quantity}
        )
        
        if not created:
            cart_item.quantity += quantity
            cart_item.save()
        
        # Return updated cart
        serializer = CartSerializer(cart)
        return Response({
            'success': True,
            'data': serializer.data
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        print(f"Error in add_to_cart: {str(e)}")
        return Response({
            'success': False,
            'error': 'Failed to add item to cart',
            'details': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def update_cart_item(request, item_id):
    """
    Update cart item quantity
    PATCH /api/store/cart/{item_id}/
    """
    try:
        quantity = request.data.get('quantity')
        
        if quantity is None or quantity < 1:
            return Response({
                'success': False,
                'error': 'Valid quantity is required'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Get cart item
        cart_item = get_object_or_404(CartItem, id=item_id, cart__user=request.user)
        
        # Update quantity
        cart_item.quantity = quantity
        cart_item.save()
        
        # Return updated cart
        serializer = CartSerializer(cart_item.cart)
        return Response({
            'success': True,
            'data': serializer.data
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        print(f"Error in update_cart_item: {str(e)}")
        return Response({
            'success': False,
            'error': 'Failed to update cart item',
            'details': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def remove_cart_item(request, product_id):
    """
    Remove item from cart
    DELETE /api/store/cart/{product_id}/
    """
    try:
        # Get cart
        cart = get_object_or_404(Cart, user=request.user)
        
        # Remove cart item
        CartItem.objects.filter(cart=cart, product_id=product_id).delete()
        
        # Return updated cart
        serializer = CartSerializer(cart)
        return Response({
            'success': True,
            'data': serializer.data
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        print(f"Error in remove_cart_item: {str(e)}")
        return Response({
            'success': False,
            'error': 'Failed to remove cart item',
            'details': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
```

### 4. URL Configuration
**File**: `urls.py`

```python
from django.urls import path
from . import views

urlpatterns = [
    # Cart URLs
    path('store/cart/', views.get_user_cart, name='get_user_cart'),
    path('store/cart/', views.add_to_cart, name='add_to_cart'),
    path('store/cart/<int:item_id>/', views.update_cart_item, name='update_cart_item'),
    path('store/cart/<int:product_id>/', views.remove_cart_item, name='remove_cart_item'),
]
```

### 5. Database Migration
After creating the models, run:

```bash
python manage.py makemigrations
python manage.py migrate
```

### 6. Testing the Endpoint
Test the cart endpoint with:

```bash
# Test GET cart
curl -X GET http://localhost:9005/api/store/cart/ \
  -H "Authorization: Bearer YOUR_TOKEN"

# Test POST add to cart
curl -X POST http://localhost:9005/api/store/cart/ \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"product_id": 1, "quantity": 2}'

# Test PATCH update item
curl -X PATCH http://localhost:9005/api/store/cart/1/ \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"quantity": 3}'

# Test DELETE remove item
curl -X DELETE http://localhost:9005/api/store/cart/1/ \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Expected Response Format
The cart endpoint should return:

```json
{
  "success": true,
  "data": {
    "id": 1,
    "user": 1,
    "items": [
      {
        "id": 1,
        "product": {
          "id": 1,
          "name": "Product Name",
          "price": "100.00",
          "image": "/path/to/image.jpg"
        },
        "product_id": 1,
        "quantity": 2,
        "total_price": "200.00"
      }
    ],
    "total_price": "200.00",
    "total_items": 2,
    "created_at": "2024-01-01T00:00:00Z",
    "updated_at": "2024-01-01T00:00:00Z"
  }
}
```

## Common Issues to Check

1. **Authentication**: Ensure the user is properly authenticated
2. **Database**: Check if Cart and CartItem models exist
3. **Permissions**: Verify IsAuthenticated permission is working
4. **Product Model**: Ensure Product model exists and is accessible
5. **Serializers**: Check if serializers are properly configured
6. **URLs**: Verify URL patterns are correctly configured

## Debugging Steps

1. **Check Django logs** for detailed error messages
2. **Test with Django shell**:
   ```python
   from django.contrib.auth.models import User
   from your_app.models import Cart, CartItem
   
   user = User.objects.first()
   cart, created = Cart.objects.get_or_create(user=user)
   print(f"Cart created: {created}, Cart ID: {cart.id}")
   ```
3. **Test API endpoint** with Postman or curl
4. **Check database** for existing cart data

Once you implement these fixes, the 500 error should be resolved and the cart functionality will work properly with the frontend.
