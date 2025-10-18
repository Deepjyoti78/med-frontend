# Django Configuration for Demo Token Authentication
# Add this to your Django settings.py or create a separate middleware

# Option 1: Add to settings.py
"""
# In your Django settings.py, add:

# Allow demo tokens for testing
DEMO_TOKEN_AUTHENTICATION = True

# CORS settings (if not already configured)
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:5173",  # Vite default port
    "http://127.0.0.1:5173",
]

CORS_ALLOW_CREDENTIALS = True

CORS_ALLOW_HEADERS = [
    'accept',
    'accept-encoding',
    'authorization',
    'content-type',
    'dnt',
    'origin',
    'user-agent',
    'x-csrftoken',
    'x-requested-with',
]
"""

# Option 2: Create a custom authentication middleware
"""
Create a new file: your_app/middleware.py
"""

import jwt
import json
import base64
from django.contrib.auth.models import AnonymousUser
from django.utils.deprecation import MiddlewareMixin

class DemoTokenAuthenticationMiddleware(MiddlewareMixin):
    """
    Middleware to handle demo JWT tokens for testing purposes
    """
    
    def process_request(self, request):
        # Skip if not an API request
        if not request.path.startswith('/api/'):
            return
            
        # Get token from Authorization header
        auth_header = request.META.get('HTTP_AUTHORIZATION', '')
        if not auth_header.startswith('Bearer '):
            return
            
        token = auth_header.split(' ')[1]
        
        try:
            # Check if it's a demo token (starts with demo-token-)
            if token.startswith('demo-token-'):
                # Create a demo user for testing
                request.user = self.create_demo_user(token)
                return
                
            # Check if it's a JWT-like token
            if '.' in token:
                parts = token.split('.')
                if len(parts) == 3:
                    # Decode the payload
                    payload = json.loads(base64.b64decode(parts[1] + '=='))
                    
                    # Check if it's a demo JWT
                    if 'demo-signature' in parts[2]:
                        request.user = self.create_demo_user_from_jwt(payload)
                        return
                        
        except Exception as e:
            print(f"Demo token authentication error: {e}")
            pass
            
    def create_demo_user(self, token):
        """Create a demo user from simple demo token"""
        from django.contrib.auth.models import User
        
        # Create or get a demo user
        demo_user, created = User.objects.get_or_create(
            username='demo_user',
            defaults={
                'email': 'demo@example.com',
                'first_name': 'Demo',
                'last_name': 'User',
                'is_active': True
            }
        )
        return demo_user
        
    def create_demo_user_from_jwt(self, payload):
        """Create a demo user from JWT payload"""
        from django.contrib.auth.models import User
        
        username = payload.get('user_id', 'demo_user')
        email = payload.get('email', 'demo@example.com')
        first_name = payload.get('username', 'Demo')
        
        # Create or get user
        demo_user, created = User.objects.get_or_create(
            username=username,
            defaults={
                'email': email,
                'first_name': first_name,
                'is_active': True
            }
        )
        return demo_user

# Option 3: Simple view-based authentication decorator
"""
Add this to your views.py:
"""

from functools import wraps
from django.http import JsonResponse
import json
import base64

def demo_token_required(view_func):
    """
    Decorator to handle demo token authentication
    """
    @wraps(view_func)
    def wrapper(request, *args, **kwargs):
        # Get token from Authorization header
        auth_header = request.META.get('HTTP_AUTHORIZATION', '')
        
        if not auth_header.startswith('Bearer '):
            return JsonResponse({'error': 'No token provided'}, status=401)
            
        token = auth_header.split(' ')[1]
        
        try:
            # Handle demo tokens
            if token.startswith('demo-token-'):
                # Allow access for demo tokens
                return view_func(request, *args, **kwargs)
                
            # Handle JWT-like tokens
            if '.' in token:
                parts = token.split('.')
                if len(parts) == 3:
                    payload = json.loads(base64.b64decode(parts[1] + '=='))
                    
                    if 'demo-signature' in parts[2]:
                        # Allow access for demo JWT tokens
                        return view_func(request, *args, **kwargs)
                        
        except Exception as e:
            return JsonResponse({'error': f'Invalid token: {str(e)}'}, status=401)
            
        return JsonResponse({'error': 'Invalid token format'}, status=401)
        
    return wrapper

# Usage example for your views:
"""
@demo_token_required
def lab_services_view(request):
    # Your lab services logic here
    services = [
        {'id': 1, 'name': 'Blood Test', 'price': 299},
        {'id': 2, 'name': 'X-Ray', 'price': 800},
    ]
    return JsonResponse({'data': services})

@demo_token_required
def create_booking_view(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        # Create booking logic here
        booking = {'id': 123, 'status': 'confirmed'}
        return JsonResponse({'data': booking})
"""

# Option 4: Quick Django URL configuration
"""
Add this to your urls.py:

from django.urls import path
from . import views

urlpatterns = [
    path('api/labs/featured/', views.lab_featured_view, name='lab_featured'),
    path('api/labs/services/', views.lab_services_view, name='lab_services'),
    path('api/labs/slots/available/', views.time_slots_view, name='time_slots'),
    path('api/labs/bookings/create/', views.create_booking_view, name='create_booking'),
]
"""

print("""
🔧 Django Demo Token Configuration

Choose one of the following options:

1. MIDDLEWARE APPROACH (Recommended):
   - Add DemoTokenAuthenticationMiddleware to your middleware
   - Add 'your_app.middleware.DemoTokenAuthenticationMiddleware' to MIDDLEWARE in settings.py

2. DECORATOR APPROACH:
   - Add @demo_token_required decorator to your API views
   - Simpler but requires adding decorator to each view

3. SETTINGS APPROACH:
   - Add the CORS and demo token settings to your settings.py

4. QUICK FIX:
   - Temporarily disable authentication for testing
   - Add @csrf_exempt to your views for testing

Make sure your Django server is running on http://127.0.0.1:9005
""")
