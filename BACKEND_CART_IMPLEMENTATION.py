# Complete Backend Implementation for Cart Operations
# Add this to your Django views.py or create a new cart_views.py

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from django.contrib.auth.models import User
from .models import Cart, Product, CartItem
from .serializers import CartSerializer, CartItemSerializer
import json

# 1. GET /api/store/cart/ - Get user's cart
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_cart(request):
    """
    Get the current user's cart with all items
    """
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

# 2. POST /api/store/cart/ - Add item to cart
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_to_cart(request):
    """
    Add a product to the user's cart
    """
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

# 3. PATCH /api/store/cart/{item_id}/ - Update cart item quantity
@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def update_cart_item(request, item_id):
    """
    Update the quantity of a cart item
    """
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

# 4. DELETE /api/store/cart/{item_id}/ - Remove item from cart
@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def remove_from_cart(request, item_id):
    """
    Remove an item from the user's cart
    """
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

# 5. DELETE /api/store/cart/ - Clear entire cart
@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def clear_cart(request):
    """
    Clear all items from the user's cart
    """
    try:
        user = request.user
        
        try:
            cart = Cart.objects.get(user=user)
            cart.cartitem_set.all().delete()
        except Cart.DoesNotExist:
            pass  # Cart doesn't exist, nothing to clear
        
        return Response({
            'message': 'Cart cleared successfully'
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        return Response({
            'error': 'Failed to clear cart',
            'detail': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
