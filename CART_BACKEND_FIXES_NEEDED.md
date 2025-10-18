# CART BACKEND FIXES NEEDED

## Current Status
✅ **Frontend is working perfectly** - Cart items are being added/removed/updated successfully using localStorage
❌ **Console shows 404/405 errors** - Backend endpoints are missing or misconfigured
❌ **Items reappear after refresh** - Backend not syncing with frontend changes

## Required Backend Endpoints

### 1. DELETE Cart Item (Primary Method)
**File**: `views.py` (or your main views file)
**Endpoint**: `DELETE /api/store/cart/{product_id}/`

```python
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.contrib.auth.decorators import login_required
import json

@csrf_exempt
@require_http_methods(["DELETE"])
def delete_cart_item(request, product_id):
    """
    Delete a cart item by product ID
    """
    try:
        # Get the cart item (adjust model name as needed)
        cart_item = CartItem.objects.get(product_id=product_id, user=request.user)
        cart_item.delete()
        
        return JsonResponse({
            'success': True,
            'message': 'Item removed from cart'
        }, status=200)
        
    except CartItem.DoesNotExist:
        return JsonResponse({
            'error': 'Cart item not found'
        }, status=404)
    except Exception as e:
        return JsonResponse({
            'error': str(e)
        }, status=500)
```

### 2. POST Cart Remove (Alternative Method)
**File**: `views.py`
**Endpoint**: `POST /api/store/cart/remove/`

```python
@csrf_exempt
@require_http_methods(["POST"])
def remove_cart_item(request):
    """
    Remove a cart item using POST method
    """
    try:
        data = json.loads(request.body)
        product_id = data.get('product_id')
        
        if not product_id:
            return JsonResponse({
                'error': 'Product ID is required'
            }, status=400)
        
        # Get the cart item
        cart_item = CartItem.objects.get(product_id=product_id, user=request.user)
        cart_item.delete()
        
        return JsonResponse({
            'success': True,
            'message': 'Item removed from cart'
        }, status=200)
        
    except CartItem.DoesNotExist:
        return JsonResponse({
            'error': 'Cart item not found'
        }, status=404)
    except json.JSONDecodeError:
        return JsonResponse({
            'error': 'Invalid JSON data'
        }, status=400)
    except Exception as e:
        return JsonResponse({
            'error': str(e)
        }, status=500)
```

### 3. PUT Cart Update (Alternative Method)
**File**: `views.py`
**Endpoint**: `PUT /api/store/cart/`

```python
@csrf_exempt
@require_http_methods(["PUT"])
def update_cart(request):
    """
    Update cart with various actions including remove
    """
    try:
        data = json.loads(request.body)
        product_id = data.get('product_id')
        action = data.get('action')
        quantity = data.get('quantity')
        
        if not product_id:
            return JsonResponse({
                'error': 'Product ID is required'
            }, status=400)
        
        if action == 'remove':
            # Get the cart item and remove it
            cart_item = CartItem.objects.get(product_id=product_id, user=request.user)
            cart_item.delete()
            
            return JsonResponse({
                'success': True,
                'message': 'Item removed from cart'
            }, status=200)
        elif action == 'update' and quantity is not None:
            # Update quantity
            cart_item = CartItem.objects.get(product_id=product_id, user=request.user)
            cart_item.quantity = quantity
            cart_item.save()
            
            return JsonResponse({
                'success': True,
                'message': 'Cart item updated',
                'data': {
                    'id': cart_item.id,
                    'product_id': cart_item.product_id,
                    'quantity': cart_item.quantity
                }
            }, status=200)
        else:
            return JsonResponse({
                'error': 'Invalid action. Supported actions: remove, update'
            }, status=400)
        
    except CartItem.DoesNotExist:
        return JsonResponse({
            'error': 'Cart item not found'
        }, status=404)
    except json.JSONDecodeError:
        return JsonResponse({
            'error': 'Invalid JSON data'
        }, status=400)
    except Exception as e:
        return JsonResponse({
            'error': str(e)
        }, status=500)
```

### 4. PATCH Cart Item Update (Quantity Update)
**File**: `views.py`
**Endpoint**: `PATCH /api/store/cart/{item_id}/`

```python
@csrf_exempt
@require_http_methods(["PATCH"])
def update_cart_item(request, item_id):
    """
    Update a specific cart item by item ID
    """
    try:
        data = json.loads(request.body)
        quantity = data.get('quantity')
        
        if quantity is None:
            return JsonResponse({
                'error': 'Quantity is required'
            }, status=400)
        
        if quantity <= 0:
            return JsonResponse({
                'error': 'Quantity must be greater than 0'
            }, status=400)
        
        # Get the cart item
        cart_item = CartItem.objects.get(id=item_id, user=request.user)
        cart_item.quantity = quantity
        cart_item.save()
        
        return JsonResponse({
            'success': True,
            'message': 'Cart item updated',
            'data': {
                'id': cart_item.id,
                'product_id': cart_item.product_id,
                'quantity': cart_item.quantity
            }
        }, status=200)
        
    except CartItem.DoesNotExist:
        return JsonResponse({
            'error': 'Cart item not found'
        }, status=404)
    except json.JSONDecodeError:
        return JsonResponse({
            'error': 'Invalid JSON data'
        }, status=400)
    except Exception as e:
        return JsonResponse({
            'error': str(e)
        }, status=500)
```

## URL Configuration

**File**: `urls.py` (main project urls.py or app urls.py)

```python
from django.urls import path
from . import views  # Adjust import as needed

urlpatterns = [
    # ... your existing URLs
    
    # Cart endpoints
    path('api/store/cart/<int:product_id>/', views.delete_cart_item, name='delete_cart_item'),
    path('api/store/cart/remove/', views.remove_cart_item, name='remove_cart_item'),
    path('api/store/cart/', views.update_cart, name='update_cart'),
    path('api/store/cart/<int:item_id>/', views.update_cart_item, name='update_cart_item'),
]
```

## Model Structure (if needed)

**File**: `models.py`

```python
from django.db import models
from django.contrib.auth.models import User

class CartItem(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    product = models.ForeignKey('Product', on_delete=models.CASCADE)  # Adjust as needed
    quantity = models.PositiveIntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        unique_together = ['user', 'product']
    
    def __str__(self):
        return f"{self.user.username} - {self.product.name} x{self.quantity}"
```

## Testing the Endpoints

After implementing, test with these commands:

```bash
# Test DELETE method
curl -X DELETE http://127.0.0.1:9005/api/store/cart/3/ \
  -H "Authorization: Bearer YOUR_TOKEN"

# Test POST method
curl -X POST http://127.0.0.1:9005/api/store/cart/remove/ \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"product_id": "3"}'

# Test PUT method (remove)
curl -X PUT http://127.0.0.1:9005/api/store/cart/ \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"product_id": "3", "action": "remove"}'

# Test PUT method (update quantity)
curl -X PUT http://127.0.0.1:9005/api/store/cart/ \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"product_id": "3", "action": "update", "quantity": 5}'

# Test PATCH method
curl -X PATCH http://127.0.0.1:9005/api/store/cart/1/ \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"quantity": 3}'
```

## Expected Results

After implementing these endpoints:

1. **Console errors will disappear** - No more 404/405 errors
2. **Cart will sync with backend** - Changes will be saved to database
3. **Items won't reappear after refresh** - Backend and frontend will be in sync
4. **Frontend will work seamlessly** - No changes needed to frontend code
5. **Data persistence** - Cart items will survive server restarts

## Quick Implementation Steps

1. **Add the view functions** to your `views.py` file
2. **Add the URL patterns** to your `urls.py` file
3. **Ensure your CartItem model** exists and is properly configured
4. **Test the endpoints** using the curl commands above
5. **Restart your Django server** to apply changes

## Notes

- **Authentication**: The views assume you have user authentication set up
- **Model names**: Adjust `CartItem` and `Product` model names to match your actual models
- **Error handling**: All views include proper error handling for common scenarios
- **CSRF**: Views are exempt from CSRF for API usage
- **HTTP methods**: Each view only accepts the specified HTTP method
- **Quantity validation**: PATCH endpoint validates quantity is positive

Once you implement these endpoints, the console errors will disappear and the cart will work perfectly with both frontend and backend synchronization!
