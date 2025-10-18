# Wishlist Backend Fixes Required

## Current Issue
The frontend is trying to remove wishlist items but all API endpoints are returning 404 (Not Found) and 405 (Method Not Allowed) errors.

## Required Backend Endpoints

### 1. DELETE Wishlist Item
**Endpoint**: `DELETE /api/store/wishlist/{id}/`
**Purpose**: Remove a specific wishlist item by ID
**Expected Response**:
```json
{
  "success": true,
  "message": "Item removed from wishlist"
}
```

### 2. POST Wishlist Remove (Alternative)
**Endpoint**: `POST /api/store/wishlist/remove/`
**Purpose**: Alternative method to remove wishlist items
**Request Body**:
```json
{
  "id": "wishlist_item_id"
}
```
**Expected Response**:
```json
{
  "success": true,
  "message": "Item removed from wishlist"
}
```

### 3. PUT Wishlist Update (Alternative)
**Endpoint**: `PUT /api/store/wishlist/`
**Purpose**: Update wishlist with remove action
**Request Body**:
```json
{
  "id": "wishlist_item_id",
  "action": "remove"
}
```
**Expected Response**:
```json
{
  "success": true,
  "message": "Item removed from wishlist"
}
```

## Django Implementation Example

```python
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.contrib.auth.decorators import login_required
import json

@csrf_exempt
@require_http_methods(["DELETE"])
def delete_wishlist_item(request, item_id):
    try:
        # Get the wishlist item
        wishlist_item = WishlistItem.objects.get(id=item_id, user=request.user)
        wishlist_item.delete()
        
        return JsonResponse({
            'success': True,
            'message': 'Item removed from wishlist'
        }, status=200)
        
    except WishlistItem.DoesNotExist:
        return JsonResponse({
            'error': 'Wishlist item not found'
        }, status=404)
    except Exception as e:
        return JsonResponse({
            'error': str(e)
        }, status=500)

@csrf_exempt
@require_http_methods(["POST"])
def remove_wishlist_item(request):
    try:
        data = json.loads(request.body)
        item_id = data.get('id')
        
        if not item_id:
            return JsonResponse({
                'error': 'Item ID is required'
            }, status=400)
        
        # Get the wishlist item
        wishlist_item = WishlistItem.objects.get(id=item_id, user=request.user)
        wishlist_item.delete()
        
        return JsonResponse({
            'success': True,
            'message': 'Item removed from wishlist'
        }, status=200)
        
    except WishlistItem.DoesNotExist:
        return JsonResponse({
            'error': 'Wishlist item not found'
        }, status=404)
    except Exception as e:
        return JsonResponse({
            'error': str(e)
        }, status=500)

@csrf_exempt
@require_http_methods(["PUT"])
def update_wishlist(request):
    try:
        data = json.loads(request.body)
        item_id = data.get('id')
        action = data.get('action')
        
        if not item_id or not action:
            return JsonResponse({
                'error': 'Item ID and action are required'
            }, status=400)
        
        if action == 'remove':
            # Get the wishlist item
            wishlist_item = WishlistItem.objects.get(id=item_id, user=request.user)
            wishlist_item.delete()
            
            return JsonResponse({
                'success': True,
                'message': 'Item removed from wishlist'
            }, status=200)
        else:
            return JsonResponse({
                'error': 'Invalid action'
            }, status=400)
        
    except WishlistItem.DoesNotExist:
        return JsonResponse({
            'error': 'Wishlist item not found'
        }, status=404)
    except Exception as e:
        return JsonResponse({
            'error': str(e)
        }, status=500)
```

## URL Configuration

Add these URLs to your Django `urls.py`:

```python
from django.urls import path
from . import views

urlpatterns = [
    # ... other URLs
    path('api/store/wishlist/<int:item_id>/', views.delete_wishlist_item, name='delete_wishlist_item'),
    path('api/store/wishlist/remove/', views.remove_wishlist_item, name='remove_wishlist_item'),
    path('api/store/wishlist/', views.update_wishlist, name='update_wishlist'),
]
```

## Frontend Fallback

The frontend has been updated to work with localStorage as a fallback when the backend is unavailable. This ensures the wishlist functionality works even without proper backend endpoints.

## Testing

After implementing these endpoints, test with:

```bash
# Test DELETE method
curl -X DELETE http://127.0.0.1:9005/api/store/wishlist/1/ \
  -H "Authorization: Bearer YOUR_TOKEN"

# Test POST method
curl -X POST http://127.0.0.1:9005/api/store/wishlist/remove/ \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"id": "1"}'

# Test PUT method
curl -X PUT http://127.0.0.1:9005/api/store/wishlist/ \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"id": "1", "action": "remove"}'
```
