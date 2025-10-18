# API Integration Testing Guide

## 🎯 **Testing Checklist**

### ✅ **Backend Integration Tests**

#### **1. Create New Address via API**
- [ ] Open profile page
- [ ] Click "Add Address" button
- [ ] Fill out the address form:
  - Name: "John Doe"
  - Phone: "9876543210"
  - Address: "123 Main Street"
  - City: "Mumbai"
  - State: "Maharashtra"
  - Pincode: "400001"
  - Type: "Home"
- [ ] Click "Add Address"
- [ ] **Expected**: Success message and address appears in list
- [ ] **Check Console**: Should show "✅ Address added successfully via API"

#### **2. Edit Existing Address via API**
- [ ] Click edit button (pencil icon) on an existing address
- [ ] Modify any field (e.g., change city to "Delhi")
- [ ] Click "Save Changes"
- [ ] **Expected**: Address updates in the list
- [ ] **Check Console**: Should show "✅ Address updated successfully via API"

#### **3. Delete Address via API**
- [ ] Click delete button (trash icon) on an address
- [ ] Confirm deletion in the popup
- [ ] **Expected**: Address removed from list
- [ ] **Check Console**: Should show "✅ Address deleted successfully via API"

#### **4. Set Default Address via API**
- [ ] Click "Set as Default" button on any address
- [ ] **Expected**: Address marked as default with green badge
- [ ] **Check Console**: Should show "✅ Default address set successfully via API"

#### **5. Fallback to localStorage when Backend is Down**
- [ ] Stop the Django backend server
- [ ] Try to add a new address
- [ ] **Expected**: Address still saves and appears in list
- [ ] **Check Console**: Should show "⚠️ Address saved locally (backend unavailable)"
- [ ] **Check UI**: Should show "Backend Unavailable" warning banner

#### **6. Authentication Handling (401 errors)**
- [ ] Clear localStorage tokens
- [ ] Try to add an address
- [ ] **Expected**: Should fallback to localStorage
- [ ] **Check Console**: Should show authentication error and fallback

#### **7. Network Error Handling**
- [ ] Disconnect internet connection
- [ ] Try to add an address
- [ ] **Expected**: Should fallback to localStorage
- [ ] **Check Console**: Should show network error and fallback

#### **8. Address Validation**
- [ ] Try to add address with missing required fields
- [ ] **Expected**: Form validation prevents submission
- [ ] Try to add address with invalid phone number
- [ ] **Expected**: Phone validation error message

### ✅ **Backend Status Indicator Tests**

#### **1. Connected Status**
- [ ] Start Django backend server
- [ ] Open profile page
- [ ] **Expected**: Green banner "✅ Connected to Backend - Your data is being saved to the server"

#### **2. Disconnected Status**
- [ ] Stop Django backend server
- [ ] Refresh profile page
- [ ] **Expected**: Yellow banner "⚠️ Backend Unavailable - Your data is being saved locally"

#### **3. Checking Status**
- [ ] Open profile page quickly after starting server
- [ ] **Expected**: Blue banner "🔄 Checking Backend Connection - Please wait..."
- [ ] Should change to connected status after a few seconds

### ✅ **Data Persistence Tests**

#### **1. API Mode Persistence**
- [ ] Add address via API
- [ ] Refresh page
- [ ] **Expected**: Address still visible and loaded from API

#### **2. LocalStorage Mode Persistence**
- [ ] Stop backend server
- [ ] Add address (saves to localStorage)
- [ ] Refresh page
- [ ] **Expected**: Address still visible and loaded from localStorage

#### **3. Mixed Mode Handling**
- [ ] Have some addresses from API, some from localStorage
- [ ] Refresh page
- [ ] **Expected**: All addresses visible, proper source indicators in console

### ✅ **Error Handling Tests**

#### **1. Backend Server Down**
- [ ] Stop Django server
- [ ] Try all CRUD operations
- [ ] **Expected**: All operations work via localStorage fallback
- [ ] **UI**: Should show appropriate warning messages

#### **2. Invalid Authentication**
- [ ] Use expired or invalid token
- [ ] Try to add address
- [ ] **Expected**: Should fallback to localStorage gracefully

#### **3. Network Timeout**
- [ ] Simulate slow network connection
- [ ] Try to add address
- [ ] **Expected**: Should timeout and fallback to localStorage

## 🔧 **Backend Setup Verification**

### **1. Django Server Status**
```bash
# Check if Django server is running
curl http://127.0.0.1:9005/api/auth/test/

# Expected: HTTP 200 OK
```

### **2. Database Migration**
```bash
# Check if Address model is migrated
python manage.py showmigrations accounts

# Expected: [X] 0001_initial (or similar)
```

### **3. Admin Panel Access**
- [ ] Go to http://127.0.0.1:9005/admin/
- [ ] Login with superuser credentials
- [ ] Check if "Addresses" section is visible
- [ ] Add a test address via admin panel
- [ ] **Expected**: Address appears in frontend profile page

### **4. API Endpoint Testing**
```bash
# Test GET addresses endpoint
curl -H "Authorization: Bearer YOUR_TOKEN" \
     http://127.0.0.1:9005/api/accounts/addresses/

# Expected: JSON response with addresses array
```

## 📊 **Performance Tests**

### **1. Load Time**
- [ ] Open profile page with 10+ addresses
- [ ] **Expected**: Page loads in < 2 seconds
- [ ] **Expected**: Addresses display immediately

### **2. API Response Time**
- [ ] Add new address
- [ ] **Expected**: API response in < 1 second
- [ ] **Expected**: UI updates immediately

### **3. Fallback Speed**
- [ ] Stop backend server
- [ ] Add new address
- [ ] **Expected**: LocalStorage save in < 100ms
- [ ] **Expected**: UI updates immediately

## 🐛 **Common Issues & Solutions**

### **Issue**: "Failed to save address" error
**Solution**: Check if Django server is running and accessible

### **Issue**: Addresses not loading
**Solution**: Check browser console for API errors, verify authentication token

### **Issue**: Backend status shows "disconnected" when server is running
**Solution**: Check if `/api/auth/test/` endpoint exists, verify CORS settings

### **Issue**: Form validation not working
**Solution**: Check if all required fields are properly validated in AddressFormModal

### **Issue**: Addresses not persisting after refresh
**Solution**: Check if localStorage is enabled, verify data structure

## 📝 **Test Results Log**

| Test Case | Status | Notes |
|-----------|--------|-------|
| Create Address (API) | ⬜ | |
| Edit Address (API) | ⬜ | |
| Delete Address (API) | ⬜ | |
| Set Default (API) | ⬜ | |
| Fallback to localStorage | ⬜ | |
| Authentication handling | ⬜ | |
| Network error handling | ⬜ | |
| Address validation | ⬜ | |
| Backend status indicator | ⬜ | |
| Data persistence | ⬜ | |

## 🎯 **Success Criteria**

✅ **All tests pass**
✅ **No console errors**
✅ **Smooth user experience**
✅ **Proper error handling**
✅ **Backend integration working**
✅ **Fallback mechanism functional**
✅ **Data persistence confirmed**

## 🚀 **Next Steps After Testing**

1. **Performance Optimization**: If any tests fail, optimize accordingly
2. **Error Handling**: Improve error messages based on test results
3. **User Experience**: Refine UI based on user feedback
4. **Documentation**: Update setup guides based on findings
5. **Production Deployment**: Deploy to production environment
