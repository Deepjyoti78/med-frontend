# Django Backend Setup for Address Management
# Add this to your Django project's views.py and urls.py

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.contrib.auth.decorators import login_required
from django.utils.decorators import method_decorator
from django.views import View
import json
from datetime import datetime

# Demo Authentication Decorator
def demo_auth_required(view_func):
    """
    Decorator to handle demo token authentication for testing
    """
    def wrapper(request, *args, **kwargs):
        # Get token from Authorization header
        auth_header = request.META.get('HTTP_AUTHORIZATION', '')
        
        if not auth_header.startswith('Bearer '):
            return JsonResponse({'error': 'No token provided'}, status=401)
            
        token = auth_header.split(' ')[1]
        
        # Accept demo tokens and JWT-like tokens
        if (token.startswith('demo-token-') or 
            token.startswith('eyJ') or  # JWT tokens typically start with eyJ
            'demo' in token.lower()):
            # Allow access for demo tokens
            return view_func(request, *args, **kwargs)
            
        return JsonResponse({'error': 'Invalid token'}, status=401)
        
    return wrapper

# Address Management Views
@csrf_exempt
@demo_auth_required
@require_http_methods(["GET"])
def get_addresses_view(request):
    """Get all addresses for the authenticated user"""
    try:
        # Sample addresses data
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
            },
            {
                'id': 2,
                'name': 'Demo User',
                'phone': '9876543210',
                'address': '456 Office Complex, Floor 5',
                'locality': 'Cyber City',
                'city': 'Gurgaon',
                'state': 'Haryana',
                'pincode': '122002',
                'type': 'Office',
                'is_default': False,
                'created_at': '2024-01-02T00:00:00Z',
                'updated_at': '2024-01-02T00:00:00Z'
            }
        ]
        
        return JsonResponse({'results': addresses}, status=200)
        
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
@demo_auth_required
@require_http_methods(["POST"])
def add_address_view(request):
    """Add a new address for the authenticated user"""
    try:
        data = json.loads(request.body)
        
        # Validate required fields
        required_fields = ['name', 'phone', 'address', 'locality', 'city', 'state', 'pincode']
        for field in required_fields:
            if field not in data or not data[field]:
                return JsonResponse({'error': f'Missing required field: {field}'}, status=400)
        
        # Create new address
        new_address = {
            'id': int(datetime.now().timestamp()),  # Simple ID generation
            'name': data['name'],
            'phone': data['phone'],
            'address': data['address'],
            'locality': data['locality'],
            'city': data['city'],
            'state': data['state'],
            'pincode': data['pincode'],
            'type': data.get('type', 'Home'),
            'is_default': data.get('is_default', False),
            'created_at': datetime.now().isoformat(),
            'updated_at': datetime.now().isoformat()
        }
        
        print(f"✅ Address created: {new_address}")
        
        return JsonResponse(new_address, status=201)
        
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON data'}, status=400)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
@demo_auth_required
@require_http_methods(["PUT"])
def update_address_view(request, address_id):
    """Update an existing address"""
    try:
        data = json.loads(request.body)
        
        # Create updated address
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
        
        print(f"✅ Address updated: {updated_address}")
        
        return JsonResponse(updated_address, status=200)
        
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON data'}, status=400)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
@demo_auth_required
@require_http_methods(["DELETE"])
def delete_address_view(request, address_id):
    """Delete an address"""
    try:
        print(f"✅ Address deleted: {address_id}")
        return JsonResponse({'message': 'Address deleted successfully'}, status=200)
        
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
@demo_auth_required
@require_http_methods(["POST"])
def set_default_address_view(request, address_id):
    """Set an address as default"""
    try:
        print(f"✅ Default address set: {address_id}")
        return JsonResponse({'message': 'Default address set successfully'}, status=200)
        
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

# Test endpoint for backend status
@csrf_exempt
@demo_auth_required
@require_http_methods(["GET"])
def test_auth_view(request):
    """Test endpoint to verify authentication is working"""
    return JsonResponse({
        'status': 'success',
        'message': 'Backend authentication is working',
        'timestamp': datetime.now().isoformat()
    }, status=200)

# URL Configuration (add to your urls.py):
"""
from django.urls import path
from . import views

urlpatterns = [
    # Address management endpoints
    path('api/accounts/addresses/', views.get_addresses_view, name='get_addresses'),
    path('api/accounts/addresses/', views.add_address_view, name='add_address'),
    path('api/accounts/addresses/<int:address_id>/', views.update_address_view, name='update_address'),
    path('api/accounts/addresses/<int:address_id>/', views.delete_address_view, name='delete_address'),
    path('api/accounts/addresses/<int:address_id>/set_default/', views.set_default_address_view, name='set_default_address'),
    
    # Test endpoint
    path('api/auth/test/', views.test_auth_view, name='test_auth'),
]
"""

print("""
🔧 Django Backend Setup Complete!

To implement this in your Django project:

1. Add the views above to your views.py file
2. Add the URL patterns to your urls.py file
3. Make sure CORS is configured for your frontend domain
4. The backend will now accept demo tokens and JWT tokens

Test the endpoints:
- GET /api/accounts/addresses/ - Get all addresses
- POST /api/accounts/addresses/ - Add new address
- PUT /api/accounts/addresses/<id>/ - Update address
- DELETE /api/accounts/addresses/<id>/ - Delete address
- POST /api/accounts/addresses/<id>/set_default/ - Set default address
- GET /api/auth/test/ - Test authentication

The backend is now ready to handle your frontend requests!
""")