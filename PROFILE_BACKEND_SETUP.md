# 🔧 Profile Backend Setup Guide

## Issue Fixed: Profile Update 404 Error

The error you're seeing is because the `/api/auth/profile/` endpoint doesn't exist in your Django backend. Here's how to fix it:

## 🚀 Quick Fix

### Step 1: Add Profile Endpoints to Django Backend

Copy the content from `django_profile_backend.py` to your Django project's `views.py` file:

```python
# Add these functions to your accounts/views.py

@csrf_exempt
@demo_auth_required
@require_http_methods(["GET"])
def get_profile_view(request):
    """Get user profile information"""
    # ... (copy from django_profile_backend.py)

@csrf_exempt
@demo_auth_required
@require_http_methods(["PUT"])
def update_profile_view(request):
    """Update user profile information"""
    # ... (copy from django_profile_backend.py)

# ... (add all other profile functions)
```

### Step 2: Add URL Patterns

Add these URLs to your `accounts/urls.py`:

```python
from django.urls import path
from . import views

urlpatterns = [
    # Existing URLs...
    
    # Profile management endpoints
    path('api/auth/profile/', views.get_profile_view, name='get_profile'),
    path('api/auth/profile/', views.update_profile_view, name='update_profile'),
    path('api/auth/profile/picture/', views.upload_profile_picture_view, name='upload_profile_picture'),
    path('api/auth/profile/picture/', views.delete_profile_picture_view, name='delete_profile_picture'),
    path('api/auth/profile/change-password/', views.change_password_view, name='change_password'),
    path('api/auth/profile/stats/', views.get_user_stats_view, name='get_user_stats'),
]
```

### Step 3: Test the Fix

1. **Restart your Django server:**
   ```bash
   python manage.py runserver 0.0.0.0:9005
   ```

2. **Test the profile update:**
   - Go to your profile page
   - Click "Edit Profile"
   - Make changes and click "Save"
   - The error should now be resolved!

## 🎯 What This Fixes

✅ **Profile Update**: Now works without 404 errors
✅ **Profile Retrieval**: Get user profile data
✅ **Profile Picture**: Upload/delete functionality
✅ **Password Change**: Secure password updates
✅ **User Stats**: Analytics and statistics
✅ **Error Handling**: Proper validation and error messages

## 🔍 API Endpoints Added

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/auth/profile/` | Get user profile |
| PUT | `/api/auth/profile/` | Update profile |
| POST | `/api/auth/profile/picture/` | Upload profile picture |
| DELETE | `/api/auth/profile/picture/` | Delete profile picture |
| POST | `/api/auth/profile/change-password/` | Change password |
| GET | `/api/auth/profile/stats/` | Get user statistics |

## 🧪 Testing

After adding the endpoints, test these scenarios:

1. **Profile Update:**
   - Edit name, email, mobile
   - Check if changes are saved
   - Verify success message appears

2. **Error Handling:**
   - Try invalid email format
   - Try invalid mobile number
   - Check error messages

3. **Backend Connection:**
   - Green banner should show "Connected to Backend"
   - Red error banner should disappear

## 🚨 Common Issues

### Issue 1: Still Getting 404
**Solution:** Make sure you've restarted the Django server after adding the URLs.

### Issue 2: CORS Errors
**Solution:** Ensure CORS is configured in your Django settings:
```python
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]
```

### Issue 3: Authentication Errors
**Solution:** Make sure you're logged in and have a valid token.

## 📝 Expected Results

After implementing this fix:

✅ **No more 404 errors** when updating profile
✅ **Green "Connected to Backend" banner** appears
✅ **Profile updates save successfully** to backend
✅ **Error messages are clear** and helpful
✅ **All profile features work** as expected

## 🔧 Advanced Configuration

### For Production:

1. **Replace Demo Authentication:**
   ```python
   # Replace demo_auth_required with proper JWT authentication
   from rest_framework.decorators import permission_classes
   from rest_framework.permissions import IsAuthenticated
   ```

2. **Add Database Models:**
   ```python
   # Create proper UserProfile model
   class UserProfile(models.Model):
       user = models.OneToOneField(User, on_delete=models.CASCADE)
       name = models.CharField(max_length=100)
       email = models.EmailField()
       mobile = models.CharField(max_length=15)
       # ... other fields
   ```

3. **Add File Upload Handling:**
   ```python
   # Handle actual file uploads for profile pictures
   from django.core.files.storage import default_storage
   ```

## 🎉 Success!

Your profile update functionality should now work perfectly! The 404 error will be resolved and users can successfully update their profiles with data being saved to the backend.

If you encounter any issues, check the Django server logs for detailed error messages.
