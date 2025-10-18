from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from .models import Cart, CartItem, Product
from .serializers import CartSerializer, CartItemSerializer

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_cart(request):
    """
    Get the current user's cart with all items
    GET /api/store/cart/
    """
    try:
        cart, created = Cart.objects.get_or_create(user=request.user)
        serializer = CartSerializer(cart)
        return Response({
            'success': True,
            'data': serializer.data
        }, status=status.HTTP_200_OK)
    except Exception as e:
        print(f"Error in get_cart: {str(e)}")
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
        quantity = int(request.data.get('quantity', 1))
        
        if not product_id:
            return Response({
                'success': False,
                'error': 'Product ID is required'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Validate quantity
        if quantity <= 0:
            return Response({
                'success': False,
                'error': 'Quantity must be greater than 0'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Get or create cart
        cart, created = Cart.objects.get_or_create(user=request.user)
        
        # Get product
        product = get_object_or_404(Product, id=product_id)
        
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
        
        serializer = CartSerializer(cart)
        return Response({
            'success': True,
            'message': 'Item added to cart successfully',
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
        
        if quantity is None:
            return Response({
                'success': False,
                'error': 'Quantity is required'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        quantity = int(quantity)
        if quantity <= 0:
            return Response({
                'success': False,
                'error': 'Quantity must be greater than 0'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        cart_item = get_object_or_404(CartItem, id=item_id, cart__user=request.user)
        cart_item.quantity = quantity
        cart_item.save()
        
        serializer = CartSerializer(cart_item.cart)
        return Response({
            'success': True,
            'message': 'Cart item updated successfully',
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
def remove_from_cart(request, item_id):
    """
    Remove item from cart
    DELETE /api/store/cart/{item_id}/
    """
    try:
        cart_item = get_object_or_404(CartItem, id=item_id, cart__user=request.user)
        cart_item.delete()
        
        serializer = CartSerializer(cart_item.cart)
        return Response({
            'success': True,
            'message': 'Item removed from cart successfully',
            'data': serializer.data
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        print(f"Error in remove_from_cart: {str(e)}")
        return Response({
            'success': False,
            'error': 'Failed to remove item from cart',
            'details': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def clear_cart(request):
    """
    Clear all items from cart
    POST /api/store/cart/clear/
    """
    try:
        cart = get_object_or_404(Cart, user=request.user)
        cart.items.all().delete()
        
        return Response({
            'success': True,
            'message': 'Cart cleared successfully'
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        print(f"Error in clear_cart: {str(e)}")
        return Response({
            'success': False,
            'error': 'Failed to clear cart',
            'details': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)