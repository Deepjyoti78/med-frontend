# Complete Backend Summary for Frontend Integration

This document provides a comprehensive overview of the backend architecture, API endpoints, data structures, and integration points for frontend development.

---

## **🏗️ Backend Architecture Overview**

### **Technology Stack**
- **Framework**: Django 4.2+ with Django REST Framework
- **Database**: SQLite (development) / PostgreSQL (production)
- **Authentication**: JWT (JSON Web Tokens) with `rest_framework_simplejwt`
- **WebSocket**: Django Channels with Redis
- **Background Tasks**: Celery
- **File Storage**: Local media files
- **Containerization**: Docker with Docker Compose

### **Project Structure**
```
ecom/app/
├── config/                 # Django settings and configuration
├── accounts/              # User management and authentication
├── store/                 # Product catalog, cart, wishlist
├── orders/                # Order management and tracking
├── labs/                  # Lab booking services
├── coupons/               # Discount and coupon system
├── delivery/              # Delivery management
├── otp/                   # OTP verification
└── tokens/                # Token management
```

---

## **🔐 Authentication System**

### **JWT Token Configuration**
```python
SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(hours=24),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=30),
    "ROTATE_REFRESH_TOKENS": True,
    "BLACKLIST_AFTER_ROTATION": True,
    "UPDATE_LAST_LOGIN": True,
}
```

### **Authentication Endpoints**
| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/auth/login/` | POST | User login |
| `/api/auth/register/` | POST | User registration |
| `/api/auth/refresh/` | POST | Refresh access token |
| `/api/auth/logout/` | POST | User logout |
| `/api/auth/test/` | GET | Test authentication |

### **Authentication Headers**
```javascript
// Required for authenticated requests
headers: {
  'Authorization': 'Bearer YOUR_ACCESS_TOKEN',
  'Content-Type': 'application/json'
}
```

---

## **🛍️ Store & Product Management**

### **Product Model Structure**
```python
class Product(models.Model):
    name = models.CharField(max_length=200)
    slug = models.SlugField(unique=True)
    description = models.TextField()
    price = models.DecimalField(max_digits=10, decimal_places=2)
    category = models.ForeignKey(Category, on_delete=models.CASCADE)
    brand = models.ForeignKey(Brand, on_delete=models.CASCADE)
    is_active = models.BooleanField(default=True)
    stock_quantity = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
```

### **Store API Endpoints**
| Endpoint | Method | Purpose | Auth Required |
|----------|--------|---------|---------------|
| `/api/store/products/` | GET | List all products | No |
| `/api/store/products/{id}/` | GET | Get product details | No |
| `/api/store/categories/` | GET | List categories | No |
| `/api/store/brands/` | GET | List brands | No |
| `/api/store/search/` | GET | Search products | No |

---

## **🛒 Cart Management System**

### **Cart Model Structure**
```python
class Cart(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    @property
    def total_price(self):
        return sum(item.total_price for item in self.items.all())
    
    @property
    def total_items(self):
        return sum(item.quantity for item in self.items.all())

class CartItem(models.Model):
    cart = models.ForeignKey(Cart, on_delete=models.CASCADE)
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    @property
    def total_price(self):
        return self.product.price * self.quantity
```

### **Cart API Endpoints**
| Endpoint | Method | Purpose | Request Body | Response |
|----------|--------|---------|--------------|----------|
| `/api/store/cart/` | GET | Get user's cart | None | `{items: [], total: 0, count: 0}` |
| `/api/store/cart/add/` | POST | Add item to cart | `{product_id, quantity}` | `{success: true, message: "..."}` |
| `/api/store/cart/item/{id}/` | PATCH | Update cart item | `{quantity}` | `{success: true, message: "..."}` |
| `/api/store/cart/remove/{id}/` | DELETE | Remove cart item | None | `{success: true, message: "..."}` |
| `/api/store/cart/clear/` | POST | Clear entire cart | None | `{success: true, message: "..."}` |

### **Cart API Examples**

#### **Get Cart**
```javascript
// GET /api/store/cart/
const response = await fetch('http://localhost:9005/api/store/cart/', {
  headers: {
    'Authorization': 'Bearer ' + token,
    'Content-Type': 'application/json'
  }
});
const data = await response.json();
// Response: {items: [...], total: 150.00, count: 3}
```

#### **Add to Cart**
```javascript
// POST /api/store/cart/add/
const response = await fetch('http://localhost:9005/api/store/cart/add/', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer ' + token,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    product_id: 1,
    quantity: 2
  })
});
```

---

## **💝 Wishlist Management**

### **Wishlist Model Structure**
```python
class WishlistItem(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ['user', 'product']
```

### **Wishlist API Endpoints**
| Endpoint | Method | Purpose | Request Body | Response |
|----------|--------|---------|--------------|----------|
| `/api/store/wishlist/` | GET | Get user's wishlist | None | `{items: [...]}` |
| `/api/store/wishlist/add/` | POST | Add to wishlist | `{product_id}` | `{success: true, message: "..."}` |
| `/api/store/wishlist/{id}/` | DELETE | Remove from wishlist | None | `{success: true, message: "..."}` |
| `/api/store/wishlist/clear/` | POST | Clear wishlist | None | `{success: true, message: "..."}` |

---

## **📦 Order Management System**

### **Order Model Structure**
```python
class Order(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    order_number = models.CharField(max_length=20, unique=True)
    status = models.CharField(max_length=20, default='PLACED')
    payment_method = models.CharField(max_length=20)
    shipping_address = models.ForeignKey(Address, on_delete=models.CASCADE)
    total_price = models.DecimalField(max_digits=10, decimal_places=2)
    coupon = models.ForeignKey(Coupon, on_delete=models.SET_NULL, null=True)
    discount_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    created_at = models.DateTimeField(auto_now_add=True)

class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField()
    price = models.DecimalField(max_digits=10, decimal_places=2)
```

### **Order API Endpoints**
| Endpoint | Method | Purpose | Request Body | Response |
|----------|--------|---------|--------------|----------|
| `/api/orders/place/` | POST | Place new order | `{payment_method, shipping_address_id, items}` | `{success: true, order: {...}}` |
| `/api/orders/history/` | GET | Get user orders | None | `{success: true, orders: [...]}` |
| `/api/orders/{id}/` | GET | Get order details | None | `{success: true, order: {...}}` |
| `/api/orders/apply-coupon/` | POST | Apply coupon | `{coupon_code}` | `{success: true, discount: 0}` |

### **Order Placement Example**
```javascript
// POST /api/orders/place/
const orderData = {
  payment_method: 'COD',
  shipping_address_id: 1,
  items: [
    {product_id: 1, quantity: 2, price: 50.00},
    {product_id: 2, quantity: 1, price: 30.00}
  ]
};

const response = await fetch('http://localhost:9005/api/orders/place/', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer ' + token,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify(orderData)
});

const result = await response.json();
// Response: {success: true, order: {order_id: 123, order_number: "ORD000123", items: [...], ...}}
```

---

## **📊 Order Tracking System**

### **Tracking Model Structure**
```python
class DeliveryTracking(models.Model):
    order = models.OneToOneField(Order, on_delete=models.CASCADE)
    status = models.CharField(max_length=50, default='ORDER_PLACED')
    current_location = models.CharField(max_length=200, blank=True)
    estimated_delivery = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

class TrackingHistory(models.Model):
    tracking = models.ForeignKey(DeliveryTracking, on_delete=models.CASCADE, related_name='history')
    status = models.CharField(max_length=50)
    description = models.TextField()
    location = models.CharField(max_length=200, blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)
```

### **Tracking API Endpoints**
| Endpoint | Method | Purpose | Response |
|----------|--------|---------|----------|
| `/api/orders/tracking/orders/{order_number}/track/` | GET | Track order by number | `{tracking: {...}, order_info: {...}}` |
| `/api/orders/tracking/orders/{order_id}/track/` | GET | Track order by ID | `{tracking: {...}, order_info: {...}}` |
| `/api/orders/tracking/admin/` | GET | Admin tracking dashboard | `{orders: [...]}` |

### **WebSocket Endpoints**
| EndSocket URL | Purpose |
|---------------|---------|
| `ws://localhost:9005/ws/tracking/{order_id}/` | Real-time order tracking |
| `ws://localhost:9005/ws/tracking/{order_number}/` | Real-time tracking by order number |
| `ws://localhost:9005/ws/admin/tracking/` | Admin tracking dashboard |

---

## **🧪 Lab Booking System**

### **Lab Model Structure**
```python
class TestService(models.Model):
    name = models.CharField(max_length=200)
    description = models.TextField()
    price = models.DecimalField(max_digits=10, decimal_places=2)
    is_active = models.BooleanField(default=True)

class LabBooking(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    service = models.ForeignKey(TestService, on_delete=models.CASCADE)
    date = models.DateField()
    time_slot = models.CharField(max_length=20)
    patient_name = models.CharField(max_length=100)
    patient_phone = models.CharField(max_length=15)
    status = models.CharField(max_length=20, default='CONFIRMED')
```

### **Lab API Endpoints**
| Endpoint | Method | Purpose | Request Body | Response |
|----------|--------|---------|--------------|----------|
| `/api/labs/services/` | GET | List lab services | None | `{services: [...]}` |
| `/api/labs/services/{id}/` | GET | Get service details | None | `{service: {...}}` |
| `/api/labs/bookings/` | GET | Get user bookings | None | `{bookings: [...]}` |
| `/api/labs/bookings/create/` | POST | Create booking | `{service_id, date, time_slot, patient_name, patient_phone}` | `{success: true, booking: {...}}` |

---

## **🎫 Coupon System**

### **Coupon Model Structure**
```python
class Coupon(models.Model):
    code = models.CharField(max_length=20, unique=True)
    description = models.TextField()
    discount_type = models.CharField(max_length=10, choices=[('PERCENTAGE', 'Percentage'), ('FIXED', 'Fixed Amount')])
    discount_value = models.DecimalField(max_digits=10, decimal_places=2)
    min_order_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    max_discount = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    is_active = models.BooleanField(default=True)
    valid_from = models.DateTimeField()
    valid_until = models.DateTimeField()
```

### **Coupon API Endpoints**
| Endpoint | Method | Purpose | Request Body | Response |
|----------|--------|---------|--------------|----------|
| `/api/coupons/` | GET | List active coupons | None | `{coupons: [...]}` |
| `/api/coupons/validate/` | POST | Validate coupon | `{coupon_code, order_amount}` | `{valid: true, discount: 0}` |

---

## **📱 Address Management**

### **Address Model Structure**
```python
class Address(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    name = models.CharField(max_length=100)
    phone = models.CharField(max_length=15)
    address = models.TextField()
    city = models.CharField(max_length=50)
    state = models.CharField(max_length=50)
    pincode = models.CharField(max_length=10)
    address_type = models.CharField(max_length=10, choices=[('HOME', 'Home'), ('WORK', 'Work')])
    is_default = models.BooleanField(default=False)
```

### **Address API Endpoints**
| Endpoint | Method | Purpose | Request Body | Response |
|----------|--------|---------|--------------|----------|
| `/api/accounts/addresses/` | GET | Get user addresses | None | `{addresses: [...]}` |
| `/api/accounts/addresses/` | POST | Create address | `{name, phone, address, city, state, pincode, address_type}` | `{success: true, address: {...}}` |
| `/api/accounts/addresses/{id}/` | PUT | Update address | `{name, phone, address, city, state, pincode, address_type}` | `{success: true, address: {...}}` |
| `/api/accounts/addresses/{id}/` | DELETE | Delete address | None | `{success: true, message: "..."}` |

---

## **🔧 Configuration Details**

### **Backend Server Configuration**
- **Base URL**: `http://localhost:9005`
- **WebSocket URL**: `ws://localhost:9005`
- **Media URL**: `http://localhost:9005/media/`
- **Static URL**: `http://localhost:9005/static/`

### **CORS Configuration**
```python
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",  # React development server
    "http://127.0.0.1:3000",
    "http://localhost:5173",  # Vite development server
    "http://127.0.0.1:5173",
]
```

### **Database Configuration**
```python
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}
```

---

## **📋 Common Response Formats**

### **Success Response**
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {...}
}
```

### **Error Response**
```json
{
  "success": false,
  "error": "Error message",
  "details": "Detailed error information"
}
```

### **Pagination Response**
```json
{
  "success": true,
  "count": 100,
  "next": "http://localhost:9005/api/endpoint/?page=2",
  "previous": null,
  "results": [...]
}
```

---

## **🚀 Frontend Integration Guide**

### **1. Authentication Flow**
```javascript
// Login
const login = async (email, password) => {
  const response = await fetch('http://localhost:9005/api/auth/login/', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({email, password})
  });
  const data = await response.json();
  // Store tokens: data.access, data.refresh
};

// Use token in requests
const apiCall = async (url, options = {}) => {
  const token = localStorage.getItem('access_token');
  return fetch(url, {
    ...options,
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...options.headers
    }
  });
};
```

### **2. Cart Management**
```javascript
// Add to cart
const addToCart = async (productId, quantity = 1) => {
  const response = await apiCall('http://localhost:9005/api/store/cart/add/', {
    method: 'POST',
    body: JSON.stringify({product_id: productId, quantity})
  });
  return response.json();
};

// Get cart
const getCart = async () => {
  const response = await apiCall('http://localhost:9005/api/store/cart/');
  return response.json();
};
```

### **3. Order Placement**
```javascript
// Place order
const placeOrder = async (orderData) => {
  const response = await apiCall('http://localhost:9005/api/orders/place/', {
    method: 'POST',
    body: JSON.stringify(orderData)
  });
  return response.json();
};
```

### **4. WebSocket Integration**
```javascript
// Real-time order tracking
const connectToTracking = (orderNumber) => {
  const ws = new WebSocket(`ws://localhost:9005/ws/tracking/${orderNumber}/`);
  
  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    // Update tracking UI
    updateTrackingStatus(data);
  };
  
  return ws;
};
```

---

## **🔍 Testing Endpoints**

### **Health Check**
```bash
curl http://localhost:9005/api/auth/test/
```

### **Test Authentication**
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:9005/api/auth/test/
```

### **Test Cart**
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:9005/api/store/cart/
```

---

## **📝 Important Notes for Frontend**

1. **Always include Authorization header** for authenticated endpoints
2. **Handle token refresh** when access token expires
3. **Use proper error handling** for all API calls
4. **Implement loading states** for better UX
5. **Cache frequently accessed data** like products and categories
6. **Use WebSocket for real-time updates** like order tracking
7. **Validate data** before sending to backend
8. **Handle network errors** gracefully

This backend provides a complete e-commerce solution with authentication, product management, cart/wishlist functionality, order processing, real-time tracking, and lab booking services. All endpoints are RESTful and follow Django REST Framework conventions.
