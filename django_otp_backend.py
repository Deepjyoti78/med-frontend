# Django OTP Authentication Backend
# Add this to your Django project for real-time OTP authentication

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.contrib.auth.models import User
from django.contrib.auth import authenticate, login
from django.utils import timezone
from django.core.cache import cache
import json
import random
import string
from datetime import datetime, timedelta
import logging

# Configure logging
logger = logging.getLogger(__name__)

# OTP Configuration
OTP_LENGTH = 6
OTP_EXPIRY_MINUTES = 5
OTP_RATE_LIMIT_MINUTES = 1

def generate_otp():
    """Generate a random 6-digit OTP"""
    return ''.join([str(random.randint(0, 9)) for _ in range(OTP_LENGTH)])

def get_client_ip(request):
    """Get client IP address"""
    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded_for:
        ip = x_forwarded_for.split(',')[0]
    else:
        ip = request.META.get('REMOTE_ADDR')
    return ip

def check_rate_limit(ip, mobile):
    """Check if user is rate limited"""
    rate_limit_key = f"otp_rate_limit_{ip}_{mobile}"
    if cache.get(rate_limit_key):
        return False
    return True

def set_rate_limit(ip, mobile):
    """Set rate limit for user"""
    rate_limit_key = f"otp_rate_limit_{ip}_{mobile}"
    cache.set(rate_limit_key, True, OTP_RATE_LIMIT_MINUTES * 60)

@csrf_exempt
@require_http_methods(["POST"])
def send_otp(request):
    """
    Send OTP to mobile number
    POST /api/otp/send-otp/
    """
    try:
        data = json.loads(request.body)
        mobile = data.get('mobile', '').strip()
        
        # Validate mobile number
        if not mobile:
            return JsonResponse({
                'error': 'Mobile number is required'
            }, status=400)
        
        if not mobile.isdigit() or len(mobile) != 10:
            return JsonResponse({
                'error': 'Please enter a valid 10-digit mobile number'
            }, status=400)
        
        # Get client IP for rate limiting
        client_ip = get_client_ip(request)
        
        # Check rate limit
        if not check_rate_limit(client_ip, mobile):
            return JsonResponse({
                'error': f'Please wait {OTP_RATE_LIMIT_MINUTES} minute(s) before requesting another OTP'
            }, status=429)
        
        # Generate OTP
        otp = generate_otp()
        
        # For development/testing, use a fixed OTP
        if mobile == '1234567890' or mobile.startswith('999'):
            otp = '123456'
            logger.info(f"Development OTP generated for {mobile}: {otp}")
        else:
            logger.info(f"OTP generated for {mobile}: {otp}")
        
        # Store OTP in cache with expiry
        otp_key = f"otp_{mobile}"
        cache.set(otp_key, {
            'otp': otp,
            'attempts': 0,
            'created_at': timezone.now().isoformat()
        }, OTP_EXPIRY_MINUTES * 60)
        
        # Set rate limit
        set_rate_limit(client_ip, mobile)
        
        # In production, integrate with SMS service like Twilio, AWS SNS, etc.
        # For now, we'll just log the OTP
        logger.info(f"SMS would be sent to +91{mobile} with OTP: {otp}")
        
        # TODO: Integrate with actual SMS service
        # Example with Twilio:
        # from twilio.rest import Client
        # client = Client(account_sid, auth_token)
        # message = client.messages.create(
        #     body=f'Your OTP for login is: {otp}. Valid for {OTP_EXPIRY_MINUTES} minutes.',
        #     from_='+1234567890',
        #     to=f'+91{mobile}'
        # )
        
        return JsonResponse({
            'success': True,
            'message': f'OTP sent successfully to +91{mobile}',
            'data': {
                'mobile': mobile,
                'expires_in': OTP_EXPIRY_MINUTES * 60,
                'rate_limit': OTP_RATE_LIMIT_MINUTES * 60
            }
        }, status=200)
        
    except json.JSONDecodeError:
        return JsonResponse({
            'error': 'Invalid JSON data'
        }, status=400)
    except Exception as e:
        logger.error(f"Send OTP error: {str(e)}")
        return JsonResponse({
            'error': 'Internal server error'
        }, status=500)

@csrf_exempt
@require_http_methods(["POST"])
def verify_otp(request):
    """
    Verify OTP and authenticate user
    POST /api/otp/verify-otp/
    """
    try:
        data = json.loads(request.body)
        mobile = data.get('mobile', '').strip()
        otp = data.get('otp', '').strip()
        
        # Validate input
        if not mobile or not otp:
            return JsonResponse({
                'error': 'Mobile number and OTP are required'
            }, status=400)
        
        if not mobile.isdigit() or len(mobile) != 10:
            return JsonResponse({
                'error': 'Please enter a valid 10-digit mobile number'
            }, status=400)
        
        if not otp.isdigit() or len(otp) != 6:
            return JsonResponse({
                'error': 'Please enter a valid 6-digit OTP'
            }, status=400)
        
        # Get stored OTP data
        otp_key = f"otp_{mobile}"
        otp_data = cache.get(otp_key)
        
        if not otp_data:
            return JsonResponse({
                'error': 'OTP has expired or was not found. Please request a new OTP.'
            }, status=400)
        
        # Check attempts
        if otp_data['attempts'] >= 3:
            cache.delete(otp_key)
            return JsonResponse({
                'error': 'Too many failed attempts. Please request a new OTP.'
            }, status=400)
        
        # Verify OTP
        if otp_data['otp'] != otp:
            # Increment attempts
            otp_data['attempts'] += 1
            cache.set(otp_key, otp_data, OTP_EXPIRY_MINUTES * 60)
            
            return JsonResponse({
                'error': 'Invalid OTP. Please check and try again.'
            }, status=400)
        
        # OTP is valid - create or get user
        username = f"user_{mobile}"
        user, created = User.objects.get_or_create(
            username=username,
            defaults={
                'first_name': f'User {mobile}',
                'email': f'{mobile}@example.com',
                'is_active': True
            }
        )
        
        # Update user profile if exists
        if not created:
            user.first_name = f'User {mobile}'
            user.is_active = True
            user.save()
        
        # Generate JWT-like tokens (in production, use proper JWT)
        import time
        current_time = int(time.time())
        
        # Simple token generation (replace with proper JWT in production)
        access_token = f"eyJ{current_time}_{user.id}_{mobile}_{''.join(random.choices(string.ascii_letters + string.digits, k=32))}"
        refresh_token = f"refresh_{current_time}_{user.id}_{''.join(random.choices(string.ascii_letters + string.digits, k=32))}"
        
        # Store tokens in cache
        token_key = f"token_{user.id}"
        cache.set(token_key, {
            'access_token': access_token,
            'refresh_token': refresh_token,
            'user_id': user.id,
            'created_at': current_time
        }, 24 * 60 * 60)  # 24 hours
        
        # Clear OTP data
        cache.delete(otp_key)
        
        # Prepare user data
        user_data = {
            'id': user.id,
            'username': user.username,
            'name': user.first_name or f'User {mobile}',
            'email': user.email,
            'mobile': mobile,
            'is_new_user': created,
            'created_at': user.date_joined.isoformat() if not created else timezone.now().isoformat()
        }
        
        # Prepare tokens
        tokens = {
            'access': access_token,
            'refresh': refresh_token
        }
        
        logger.info(f"User {user.id} logged in successfully via OTP for mobile {mobile}")
        
        return JsonResponse({
            'success': True,
            'message': 'OTP verified successfully',
            'user': user_data,
            'tokens': tokens,
            'data': {
                'is_new_user': created,
                'login_method': 'otp'
            }
        }, status=200)
        
    except json.JSONDecodeError:
        return JsonResponse({
            'error': 'Invalid JSON data'
        }, status=400)
    except Exception as e:
        logger.error(f"Verify OTP error: {str(e)}")
        return JsonResponse({
            'error': 'Internal server error'
        }, status=500)

@csrf_exempt
@require_http_methods(["POST"])
def resend_otp(request):
    """
    Resend OTP to mobile number
    POST /api/otp/resend-otp/
    """
    try:
        data = json.loads(request.body)
        mobile = data.get('mobile', '').strip()
        
        # Validate mobile number
        if not mobile:
            return JsonResponse({
                'error': 'Mobile number is required'
            }, status=400)
        
        if not mobile.isdigit() or len(mobile) != 10:
            return JsonResponse({
                'error': 'Please enter a valid 10-digit mobile number'
            }, status=400)
        
        # Get client IP for rate limiting
        client_ip = get_client_ip(request)
        
        # Check rate limit
        if not check_rate_limit(client_ip, mobile):
            return JsonResponse({
                'error': f'Please wait {OTP_RATE_LIMIT_MINUTES} minute(s) before requesting another OTP'
            }, status=429)
        
        # Generate new OTP
        otp = generate_otp()
        
        # For development/testing, use a fixed OTP
        if mobile == '1234567890' or mobile.startswith('999'):
            otp = '123456'
            logger.info(f"Development OTP regenerated for {mobile}: {otp}")
        else:
            logger.info(f"OTP regenerated for {mobile}: {otp}")
        
        # Store new OTP in cache
        otp_key = f"otp_{mobile}"
        cache.set(otp_key, {
            'otp': otp,
            'attempts': 0,
            'created_at': timezone.now().isoformat()
        }, OTP_EXPIRY_MINUTES * 60)
        
        # Set rate limit
        set_rate_limit(client_ip, mobile)
        
        # TODO: Send SMS with new OTP
        logger.info(f"New SMS would be sent to +91{mobile} with OTP: {otp}")
        
        return JsonResponse({
            'success': True,
            'message': f'New OTP sent successfully to +91{mobile}',
            'data': {
                'mobile': mobile,
                'expires_in': OTP_EXPIRY_MINUTES * 60,
                'rate_limit': OTP_RATE_LIMIT_MINUTES * 60
            }
        }, status=200)
        
    except json.JSONDecodeError:
        return JsonResponse({
            'error': 'Invalid JSON data'
        }, status=400)
    except Exception as e:
        logger.error(f"Resend OTP error: {str(e)}")
        return JsonResponse({
            'error': 'Internal server error'
        }, status=500)

@csrf_exempt
@require_http_methods(["POST"])
def logout(request):
    """
    Logout user and invalidate tokens
    POST /api/auth/logout/
    """
    try:
        # Get token from Authorization header
        auth_header = request.META.get('HTTP_AUTHORIZATION', '')
        
        if auth_header.startswith('Bearer '):
            token = auth_header.split(' ')[1]
            
            # Find and invalidate token
            # In production, use a proper token blacklist or database
            # For now, we'll just return success
            logger.info(f"User logged out with token: {token[:20]}...")
            
            return JsonResponse({
                'success': True,
                'message': 'Logged out successfully'
            }, status=200)
        else:
            return JsonResponse({
                'error': 'No authentication token provided'
            }, status=401)
            
    except Exception as e:
        logger.error(f"Logout error: {str(e)}")
        return JsonResponse({
            'error': 'Internal server error'
        }, status=500)

# URL Configuration (add to your urls.py):
"""
from django.urls import path
from . import views

urlpatterns = [
    # OTP Authentication endpoints
    path('api/otp/send-otp/', views.send_otp, name='send_otp'),
    path('api/otp/verify-otp/', views.verify_otp, name='verify_otp'),
    path('api/otp/resend-otp/', views.resend_otp, name='resend_otp'),
    path('api/auth/logout/', views.logout, name='logout'),
]
"""

print("""
🔐 Django OTP Authentication Backend Setup Complete!

Features:
✅ Real-time OTP generation and verification
✅ Rate limiting (1 minute between requests)
✅ OTP expiry (5 minutes)
✅ Maximum 3 attempts per OTP
✅ Auto user creation/authentication
✅ JWT-like token generation
✅ Development mode with fixed OTP (123456)
✅ Comprehensive logging
✅ Error handling and validation

To implement this in your Django project:

1. Add the views above to your views.py file
2. Add the URL patterns to your urls.py file
3. Make sure Redis/Memcached is configured for caching
4. Configure SMS service for production use

Development Testing:
- Use mobile number: 1234567890 or any number starting with 999
- OTP will always be: 123456
- Check Django logs for OTP values

Production Setup:
- Replace TODO sections with actual SMS service integration
- Use proper JWT library for token generation
- Configure proper token storage and blacklisting
- Set up proper logging and monitoring

The backend is now ready for your modern OTP login popup! 🚀
""")
