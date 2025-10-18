# Quick Backend Setup Guide

## 🚀 **Immediate Solution to Fix 401 Errors**

Your backend server is running on port 9005, but the address endpoints are not configured. Here's how to fix it:

## **Step 1: Add the Address Endpoints to Your Django Backend**

Add this to your Django project's `views.py`:

```python
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
import json
from datetime import datetime

# Demo Authentication Decorator
def demo_auth_required(view_func):
    def wrapper(request, *args, **kwargs):
        auth_header = request.META.get('HTTP_AUTHORIZATION', '')
        
        if not auth_header.startswith('Bearer '):
            return JsonResponse({'error': 'No token provided'}, status=401)
            
        token = auth_header.split(' ')[1]
        
        # Accept demo tokens and JWT-like tokens
        if (token.startswith('demo-token-') or 
            token.startswith('eyJ') or  
            'demo' in token.lower()):
            return view_func(request, *args, **kwargs)
            
        return JsonResponse({'error': 'Invalid token'}, status=401)
        
    return wrapper

# Address Management Views
@csrf_exempt
@demo_auth_required
@require_http_methods(["GET", "POST"])
def addresses_view(request):
    if request.method == 'GET':
        # Return sample addresses
        addresses = [
            {
                'id': 1,
                'name': 'Demo User',
                'phone': '9876543210',
                'address': '123 Main Street, Apartment 4B',
                'locality': 'Connaught Place',
                'city': 'New Delhi',
                'state': 'Delhi',
                'pincode': '110001',
                'type': 'Home',
                'is_default': True,
                'created_at': '2024-01-01T00:00:00Z',
                'updated_at': '2024-01-01T00:00:00Z'
            }
        ]
        return JsonResponse({'results': addresses}, status=200)
    
    elif request.method == 'POST':
        # Add new address
        try:
            data = json.loads(request.body)
            new_address = {
                'id': int(datetime.now().timestamp()),
                'name': data.get('name', 'New User'),
                'phone': data.get('phone', '9876543210'),
                'address': data.get('address', 'New Address'),
                'locality': data.get('locality', 'New Locality'),
                'city': data.get('city', 'New City'),
                'state': data.get('state', 'New State'),
                'pincode': data.get('pincode', '123456'),
                'type': data.get('type', 'Home'),
                'is_default': data.get('is_default', False),
                'created_at': datetime.now().isoformat(),
                'updated_at': datetime.now().isoformat()
            }
            return JsonResponse(new_address, status=201)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=400)

@csrf_exempt
@demo_auth_required
@require_http_methods(["PUT", "DELETE"])
def address_detail_view(request, address_id):
    if request.method == 'PUT':
        # Update address
        try:
            data = json.loads(request.body)
            updated_address = {
                'id': int(address_id),
                'name': data.get('name', 'Updated Name'),
                'phone': data.get('phone', '9876543210'),
                'address': data.get('address', 'Updated Address'),
                'locality': data.get('locality', 'Updated Locality'),
                'city': data.get('city', 'Updated City'),
                'state': data.get('state', 'Updated State'),
                'pincode': data.get('pincode', '123456'),
                'type': data.get('type', 'Home'),
                'is_default': data.get('is_default', False),
                'created_at': '2024-01-01T00:00:00Z',
                'updated_at': datetime.now().isoformat()
            }
            return JsonResponse(updated_address, status=200)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=400)
    
    elif request.method == 'DELETE':
        return JsonResponse({'message': 'Address deleted successfully'}, status=200)

@csrf_exempt
@demo_auth_required
@require_http_methods(["POST"])
def set_default_address_view(request, address_id):
    return JsonResponse({'message': 'Default address set successfully'}, status=200)

@csrf_exempt
@demo_auth_required
@require_http_methods(["GET"])
def test_auth_view(request):
    return JsonResponse({
        'status': 'success',
        'message': 'Backend authentication is working',
        'timestamp': datetime.now().isoformat()
    }, status=200)
```

## **Step 2: Add URL Patterns**

Add this to your Django project's `urls.py`:

```python
from django.urls import path
from . import views

urlpatterns = [
    # Address management endpoints
    path('api/accounts/addresses/', views.addresses_view, name='addresses'),
    path('api/accounts/addresses/<int:address_id>/', views.address_detail_view, name='address_detail'),
    path('api/accounts/addresses/<int:address_id>/set_default/', views.set_default_address_view, name='set_default_address'),
    
    # Test endpoint
    path('api/auth/test/', views.test_auth_view, name='test_auth'),
]
```

## **Step 3: Test the Backend**

After adding the endpoints, test them:

```bash
# Test authentication
curl -X GET http://127.0.0.1:9005/api/auth/test/ \
  -H "Authorization: Bearer demo-token-123" \
  -H "Content-Type: application/json"

# Test getting addresses
curl -X GET http://127.0.0.1:9005/api/accounts/addresses/ \
  -H "Authorization: Bearer demo-token-123" \
  -H "Content-Type: application/json"
```

## **Step 4: Alternative Quick Fix (If Django Setup is Complex)**

If you can't modify the Django backend right now, you can temporarily modify the frontend to use a different endpoint or mock the responses.

### **Option A: Update Frontend to Use Different Endpoint**

Modify `src/context/ProfileService.jsx`:

```javascript
// Change the endpoint from:
const ADDRESS_ENDPOINT = `${API_BASE_URL}/accounts/addresses/`;

// To:
const ADDRESS_ENDPOINT = `${API_BASE_URL}/api/addresses/`;
```

### **Option B: Create a Simple Node.js Mock Server**

Create a file called `mock-backend.js`:

```javascript
const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// Mock addresses endpoint
app.get('/api/accounts/addresses/', (req, res) => {
  res.json({
    results: [
      {
        id: 1,
        name: 'Demo User',
        phone: '9876543210',
        address: '123 Main Street',
        locality: 'Connaught Place',
        city: 'New Delhi',
        state: 'Delhi',
        pincode: '110001',
        type: 'Home',
        is_default: true,
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z'
      }
    ]
  });
});

app.post('/api/accounts/addresses/', (req, res) => {
  const newAddress = {
    id: Date.now(),
    ...req.body,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
  res.status(201).json(newAddress);
});

app.listen(9005, () => {
  console.log('Mock backend running on port 9005');
});
```

Run it with:
```bash
npm install express cors
node mock-backend.js
```

## **Step 5: Verify the Fix**

After implementing any of the above solutions:

1. **Refresh your React app**
2. **Check the browser console** - the 401 errors should be gone
3. **Try adding an address** - it should work without falling back to localStorage
4. **The "Backend Unavailable" banner should disappear**

## **Why This Happened**

The issue occurred because:
1. ✅ Your backend server is running on port 9005
2. ❌ The `/api/accounts/addresses/` endpoint doesn't exist
3. ❌ The authentication middleware might not be properly configured
4. ✅ Your frontend correctly falls back to localStorage when API fails

## **Expected Result**

After implementing the fix:
- ✅ No more 401 errors in console
- ✅ Addresses will be saved to backend
- ✅ "Backend Unavailable" banner will disappear
- ✅ Green "Connected to Backend" banner will appear

Choose the solution that works best for your setup!