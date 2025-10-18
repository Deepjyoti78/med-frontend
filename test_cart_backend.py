#!/usr/bin/env python3
"""
Test script to verify cart backend endpoints
Run this after implementing the backend to test the API
"""

import requests
import json

BASE_URL = "http://localhost:9005"

def test_cart_endpoints():
    """Test all cart endpoints"""
    
    # Test data
    test_user = {
        "username": "testuser",
        "password": "testpass123"
    }
    
    test_product = {
        "name": "Test Medicine",
        "description": "A test medicine for testing",
        "price": 100.00,
        "stock_quantity": 50,
        "is_available": True
    }
    
    print("🧪 Testing Cart Backend Endpoints...")
    print("=" * 50)
    
    # 1. Test GET /api/store/cart/ (should return 401 without auth)
    print("\n1. Testing GET /api/store/cart/ (without auth)...")
    try:
        response = requests.get(f"{BASE_URL}/api/store/cart/")
        print(f"   Status: {response.status_code}")
        if response.status_code == 401:
            print("   ✅ Correctly requires authentication")
        else:
            print(f"   ❌ Expected 401, got {response.status_code}")
    except requests.exceptions.ConnectionError:
        print("   ❌ Backend not running on port 9005")
        return
    except Exception as e:
        print(f"   ❌ Error: {e}")
    
    # 2. Test with authentication (you'll need to implement login first)
    print("\n2. Testing with authentication...")
    print("   ⚠️  You need to implement user authentication first")
    print("   ⚠️  Then test with a valid JWT token")
    
    print("\n" + "=" * 50)
    print("📋 Next Steps:")
    print("1. Add the models to your Django app")
    print("2. Run migrations: python manage.py makemigrations && python manage.py migrate")
    print("3. Add the views to your views.py")
    print("4. Add the URLs to your urls.py")
    print("5. Create a superuser: python manage.py createsuperuser")
    print("6. Test the endpoints with Postman or curl")

if __name__ == "__main__":
    test_cart_endpoints()
