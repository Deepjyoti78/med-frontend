# Backend Address Setup Prompt for Django Team

## 🎯 **Objective**
Ensure billing addresses from checkout are automatically saved to user profiles and stored in the backend database for admin panel visibility.

## 📋 **Current Implementation Status**
✅ **Frontend Implementation Complete:**
- Checkout page now automatically saves billing address to user profile after successful order
- Address data is formatted correctly for Django backend
- ProfileService updated to use real backend (port 8000)
- User notifications added for address saving success/failure

## 🔧 **Backend Requirements**

### **1. API Endpoints Needed**
```
GET  /api/accounts/addresses/          - Get user addresses
POST /api/accounts/addresses/          - Add new address
PUT  /api/accounts/addresses/<id>/     - Update address
DELETE /api/accounts/addresses/<id>/   - Delete address
POST /api/accounts/addresses/<id>/set_default/ - Set default address
```

### **2. Address Data Format**
The frontend sends address data in this format:
```json
{
    "name": "John Doe",
    "phone": "9876543210",
    "address": "123 Main Street, Apartment 4B",
    "locality": "Mumbai",
    "city": "Mumbai", 
    "state": "Maharashtra",
    "pincode": "400001",
    "type": "home",
    "is_default": false
}
```

### **3. Required Fields Validation**
- `name` (string, required)
- `phone` (string, required)
- `address` (string, required)
- `locality` (string, required)
- `city` (string, required)
- `state` (string, required)
- `pincode` (string, required)
- `type` (string, optional, default: "home")
- `is_default` (boolean, optional, default: false)

### **4. Database Model Structure**
```python
class Address(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    name = models.CharField(max_length=100)
    phone = models.CharField(max_length=15)
    address = models.TextField()
    locality = models.CharField(max_length=100)
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=100)
    pincode = models.CharField(max_length=10)
    address_type = models.CharField(max_length=20, default='home')
    is_default = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
```

### **5. Authentication**
- Use JWT token authentication
- Accept both JWT tokens and demo tokens for testing
- Token should be passed in Authorization header: `Bearer <token>`

### **6. CORS Configuration**
Ensure CORS is configured to allow requests from:
- `http://localhost:5173` (Vite dev server)
- `http://127.0.0.1:5173`
- Your production frontend domain

### **7. Admin Panel Configuration**
```python
# In admin.py
@admin.register(Address)
class AddressAdmin(admin.ModelAdmin):
    list_display = ['name', 'phone', 'city', 'state', 'address_type', 'is_default', 'created_at']
    list_filter = ['state', 'city', 'address_type', 'is_default']
    search_fields = ['name', 'phone', 'address', 'city']
    readonly_fields = ['created_at', 'updated_at']
```

## 🧪 **Testing**

### **Test the Implementation:**
1. **Frontend Test:** Open `test-address-saving.html` in browser
2. **API Test:** Use the test buttons to verify endpoints
3. **Integration Test:** 
   - Add products to cart
   - Go to checkout and fill billing address
   - Place order
   - Check profile page addresses tab
   - Check Django admin panel

### **Expected Behavior:**
1. ✅ User fills billing address in checkout
2. ✅ User places order successfully
3. ✅ Billing address is automatically saved to user profile
4. ✅ Address appears in profile page addresses tab
5. ✅ Address is stored in backend database
6. ✅ Address appears in Django admin panel
7. ✅ User gets success notification

## 🚨 **Important Notes**

### **Error Handling:**
- If address saving fails, order should still complete successfully
- Log address saving errors for debugging
- Don't fail the entire order if address saving fails

### **Data Consistency:**
- Ensure address data is properly validated
- Handle duplicate addresses appropriately
- Maintain referential integrity with user accounts

### **Performance:**
- Address saving should be non-blocking
- Consider async processing for large address lists
- Implement proper indexing for address queries

## 📞 **Support**
If you need any clarification or encounter issues:
1. Check the frontend console logs for API call details
2. Verify the address data format matches the expected structure
3. Ensure authentication tokens are valid
4. Check CORS configuration

## ✅ **Success Criteria**
- [ ] Address endpoints are working and accessible
- [ ] Address data is properly stored in database
- [ ] Addresses appear in Django admin panel
- [ ] Frontend can successfully save addresses
- [ ] User gets appropriate feedback
- [ ] Error handling works correctly

**The frontend is ready and waiting for the backend to be fully configured!** 🚀
