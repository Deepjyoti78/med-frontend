# Backend Setup Guide for Address Storage

## Quick Setup for Django Backend

### 1. Add Address Model to your Django app

Add this to your `models.py`:

```python
from django.db import models
from django.contrib.auth.models import User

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

    def __str__(self):
        return f"{self.name} - {self.city}"

    class Meta:
        verbose_name = "Address"
        verbose_name_plural = "Addresses"
```

### 2. Add Serializer (if using DRF)

Add this to your `serializers.py`:

```python
from rest_framework import serializers
from .models import Address

class AddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = Address
        fields = '__all__'
        read_only_fields = ('user', 'created_at', 'updated_at')
```

### 3. Add API Views

Add this to your `views.py`:

```python
from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .models import Address
from .serializers import AddressSerializer

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def address_list(request):
    if request.method == 'GET':
        addresses = Address.objects.filter(user=request.user)
        serializer = AddressSerializer(addresses, many=True)
        return Response({'results': serializer.data})
    
    elif request.method == 'POST':
        serializer = AddressSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def address_detail(request, pk):
    try:
        address = Address.objects.get(pk=pk, user=request.user)
    except Address.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    if request.method == 'PUT':
        serializer = AddressSerializer(address, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    elif request.method == 'DELETE':
        address.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def set_default_address(request, pk):
    try:
        address = Address.objects.get(pk=pk, user=request.user)
        # Remove default from all other addresses
        Address.objects.filter(user=request.user).update(is_default=False)
        # Set this one as default
        address.is_default = True
        address.save()
        return Response({'message': 'Default address updated'})
    except Address.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)
```

### 4. Add URL Patterns

Add this to your `urls.py`:

```python
from django.urls import path
from . import views

urlpatterns = [
    path('api/auth/addresses/', views.address_list, name='address-list'),
    path('api/auth/addresses/<int:pk>/', views.address_detail, name='address-detail'),
    path('api/auth/addresses/<int:pk>/set-default/', views.set_default_address, name='set-default-address'),
]
```

### 5. Register in Admin

Add this to your `admin.py`:

```python
from django.contrib import admin
from .models import Address

@admin.register(Address)
class AddressAdmin(admin.ModelAdmin):
    list_display = ('name', 'user', 'city', 'state', 'type', 'is_default', 'created_at')
    list_filter = ('type', 'is_default', 'state', 'city')
    search_fields = ('name', 'address', 'city', 'state')
    list_editable = ('is_default',)
    ordering = ('-created_at',)
```

### 6. Run Migrations

```bash
python manage.py makemigrations
python manage.py migrate
```

### 7. Create Superuser (if needed)

```bash
python manage.py createsuperuser
```

## Frontend Integration

The frontend is already configured to:

1. **Try multiple endpoints** if the main one fails
2. **Fallback to localStorage** if backend is not available
3. **Show success messages** even when using local storage
4. **Handle all CRUD operations** gracefully

## Testing

1. Add an address through the profile page
2. Check Django admin panel to see stored addresses
3. Edit/delete addresses to test all functionality
4. Verify addresses persist across page refreshes

## Notes

- The frontend will work with or without the backend
- Addresses are stored locally if backend is unavailable
- All functionality is preserved regardless of backend status
- The UI provides clear feedback for all operations
