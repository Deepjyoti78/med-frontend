# Backend API Requirements for Profile Page

## Overview
The profile page now requires several new API endpoints to be fully functional. Here are the backend requirements:

## Required API Endpoints

### 1. Profile Management

#### Update Profile
- **Endpoint**: `PUT /api/auth/profile/`
- **Authentication**: Required (JWT token)
- **Request Body**:
```json
{
    "name": "string",
    "email": "string", 
    "mobile": "string"
}
```
- **Response**:
```json
{
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "mobile": "9876543210",
    "profile_picture": "url",
    "created_at": "2024-01-01T00:00:00Z"
}
```

### 2. Address Management

#### Get Addresses
- **Endpoint**: `GET /api/auth/addresses/`
- **Authentication**: Required
- **Response**:
```json
{
    "results": [
        {
            "id": 1,
            "name": "John Doe",
            "phone": "9876543210",
            "address": "123 Main Street, Apartment 4B",
            "locality": "Connaught Place",
            "city": "New Delhi",
            "state": "Delhi",
            "pincode": "110001",
            "type": "Home",
            "is_default": true,
            "created_at": "2024-01-01T00:00:00Z"
        }
    ]
}
```

#### Add Address
- **Endpoint**: `POST /api/auth/addresses/`
- **Authentication**: Required
- **Request Body**:
```json
{
    "name": "John Doe",
    "phone": "9876543210",
    "address": "123 Main Street, Apartment 4B",
    "locality": "Connaught Place",
    "city": "New Delhi",
    "state": "Delhi",
    "pincode": "110001",
    "type": "Home"
}
```

#### Update Address
- **Endpoint**: `PUT /api/auth/addresses/{id}/`
- **Authentication**: Required

#### Delete Address
- **Endpoint**: `DELETE /api/auth/addresses/{id}/`
- **Authentication**: Required

#### Set Default Address
- **Endpoint**: `POST /api/auth/addresses/{id}/set-default/`
- **Authentication**: Required

### 3. Orders Management

#### Get Orders
- **Endpoint**: `GET /api/orders/`
- **Authentication**: Required
- **Response**:
```json
{
    "results": [
        {
            "id": 1,
            "order_number": "ORD-001",
            "tracking_id": "TRK123456",
            "status": "delivered",
            "total_amount": 450.00,
            "total_items": 3,
            "created_at": "2024-01-15T10:30:00Z",
            "delivered_at": "2024-01-17T14:20:00Z",
            "items": [
                {
                    "product_name": "Paracetamol 500mg",
                    "quantity": 2,
                    "price": 25.00
                }
            ]
        }
    ]
}
```

#### Get Order Details
- **Endpoint**: `GET /api/orders/{id}/`
- **Authentication**: Required

### 4. Lab Tests Management

#### Get Lab Tests
- **Endpoint**: `GET /api/lab-tests/`
- **Authentication**: Required
- **Response**:
```json
{
    "results": [
        {
            "id": 1,
            "test_name": "Blood Sugar Test",
            "status": "completed",
            "appointment_date": "2024-01-12T09:00:00Z",
            "doctor_name": "Dr. Smith",
            "report_url": "https://example.com/reports/1.pdf",
            "created_at": "2024-01-10T10:00:00Z"
        }
    ]
}
```

#### Get Lab Test Details
- **Endpoint**: `GET /api/lab-tests/{id}/`
- **Authentication**: Required

#### Download Lab Report
- **Endpoint**: `GET /api/lab-tests/{id}/download/`
- **Authentication**: Required
- **Response**: Binary file (PDF)

## Database Models Required

### User Profile Model
```python
class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    name = models.CharField(max_length=100)
    mobile = models.CharField(max_length=15)
    profile_picture = models.ImageField(upload_to='profiles/', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
```

### Address Model
```python
class Address(models.Model):
    ADDRESS_TYPES = [
        ('Home', 'Home'),
        ('Office', 'Office'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='addresses')
    name = models.CharField(max_length=100)
    phone = models.CharField(max_length=15)
    address = models.TextField()
    locality = models.CharField(max_length=100)
    city = models.CharField(max_length=50)
    state = models.CharField(max_length=50)
    pincode = models.CharField(max_length=6)
    type = models.CharField(max_length=10, choices=ADDRESS_TYPES, default='Home')
    is_default = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
```

### Order Model (if not exists)
```python
class Order(models.Model):
    ORDER_STATUS = [
        ('pending', 'Pending'),
        ('processing', 'Processing'),
        ('shipped', 'Shipped'),
        ('delivered', 'Delivered'),
        ('cancelled', 'Cancelled'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='orders')
    order_number = models.CharField(max_length=20, unique=True)
    tracking_id = models.CharField(max_length=20, blank=True)
    status = models.CharField(max_length=20, choices=ORDER_STATUS, default='pending')
    total_amount = models.DecimalField(max_digits=10, decimal_places=2)
    total_items = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    delivered_at = models.DateTimeField(null=True, blank=True)
```

### LabTest Model (if not exists)
```python
class LabTest(models.Model):
    TEST_STATUS = [
        ('pending', 'Pending'),
        ('scheduled', 'Scheduled'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='lab_tests')
    test_name = models.CharField(max_length=200)
    status = models.CharField(max_length=20, choices=TEST_STATUS, default='pending')
    appointment_date = models.DateTimeField()
    doctor_name = models.CharField(max_length=100, blank=True)
    report_url = models.URLField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
```

## Permissions & Security

1. **Authentication Required**: All endpoints require JWT authentication
2. **User Isolation**: Users can only access their own data
3. **Input Validation**: Validate all input data
4. **File Upload Security**: Secure profile picture uploads
5. **Rate Limiting**: Implement rate limiting for API calls

## Error Handling

All endpoints should return consistent error responses:
```json
{
    "error": "Error message",
    "details": "Detailed error information",
    "code": "ERROR_CODE"
}
```

Common HTTP status codes:
- 200: Success
- 201: Created
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 500: Internal Server Error

## Implementation Priority

1. **High Priority**:
   - Profile update endpoint
   - Address CRUD endpoints
   
2. **Medium Priority**:
   - Orders endpoints
   - Lab tests endpoints
   
3. **Low Priority**:
   - File upload for profile pictures
   - Advanced filtering and pagination
