# Backend API Changes for Real-time Order Tracking

## Overview
This document outlines the backend changes needed to support real-time order tracking functionality in your Django REST API. These changes will enable live tracking of delivery status, location updates, and synchronization with the admin panel.

## 1. Database Models

### Add to your `models.py`:

```python
# Add to your existing Order model or create new tracking models

class DeliveryTracking(models.Model):
    order = models.OneToOneField('Order', on_delete=models.CASCADE, related_name='tracking')
    status = models.CharField(max_length=50, choices=[
        ('ORDER_PLACED', 'Order Placed'),
        ('PROCESSING', 'Processing'),
        ('SHIPPED', 'Shipped'),
        ('OUT_FOR_DELIVERY', 'Out for Delivery'),
        ('DELIVERED', 'Delivered'),
        ('CANCELLED', 'Cancelled'),
    ], default='ORDER_PLACED')
    
    # Location tracking
    current_latitude = models.DecimalField(max_digits=10, decimal_places=7, null=True, blank=True)
    current_longitude = models.DecimalField(max_digits=10, decimal_places=7, null=True, blank=True)
    current_address = models.TextField(blank=True)
    
    # Delivery details
    delivery_person_name = models.CharField(max_length=100, blank=True)
    delivery_person_phone = models.CharField(max_length=15, blank=True)
    delivery_vehicle = models.CharField(max_length=50, blank=True)
    
    # Timing
    estimated_delivery_time = models.DateTimeField(null=True, blank=True)
    actual_delivery_time = models.DateTimeField(null=True, blank=True)
    
    # Metadata
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    last_location_update = models.DateTimeField(null=True, blank=True)

class TrackingHistory(models.Model):
    tracking = models.ForeignKey(DeliveryTracking, on_delete=models.CASCADE, related_name='history')
    status = models.CharField(max_length=50)
    location = models.CharField(max_length=200)
    description = models.TextField()
    latitude = models.DecimalField(max_digits=10, decimal_places=7, null=True, blank=True)
    longitude = models.DecimalField(max_digits=10, decimal_places=7, null=True, blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)

class DeliveryPerson(models.Model):
    name = models.CharField(max_length=100)
    phone = models.CharField(max_length=15)
    vehicle_number = models.CharField(max_length=20)
    is_available = models.BooleanField(default=True)
    current_latitude = models.DecimalField(max_digits=10, decimal_places=7, null=True, blank=True)
    current_longitude = models.DecimalField(max_digits=10, decimal_places=7, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
```

## 2. Serializers

### Add to your `serializers.py`:

```python
from rest_framework import serializers
from .models import DeliveryTracking, TrackingHistory, DeliveryPerson

class TrackingHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = TrackingHistory
        fields = ['status', 'location', 'description', 'latitude', 'longitude', 'timestamp']

class DeliveryPersonSerializer(serializers.ModelSerializer):
    class Meta:
        model = DeliveryPerson
        fields = ['name', 'phone', 'vehicle_number', 'is_available']

class DeliveryTrackingSerializer(serializers.ModelSerializer):
    history = TrackingHistorySerializer(many=True, read_only=True)
    delivery_person = DeliveryPersonSerializer(read_only=True)
    
    class Meta:
        model = DeliveryTracking
        fields = [
            'id', 'status', 'current_latitude', 'current_longitude', 'current_address',
            'delivery_person_name', 'delivery_person_phone', 'delivery_vehicle',
            'estimated_delivery_time', 'actual_delivery_time', 'last_location_update',
            'history', 'delivery_person', 'created_at', 'updated_at'
        ]

class LocationUpdateSerializer(serializers.Serializer):
    latitude = serializers.DecimalField(max_digits=10, decimal_places=7)
    longitude = serializers.DecimalField(max_digits=10, decimal_places=7)
    address = serializers.CharField(max_length=200, required=False)
    status = serializers.CharField(max_length=50, required=False)

class DeliveryStatusUpdateSerializer(serializers.Serializer):
    status = serializers.CharField(max_length=50)
    description = serializers.CharField(max_length=200, required=False)
    latitude = serializers.DecimalField(max_digits=10, decimal_places=7, required=False)
    longitude = serializers.DecimalField(max_digits=10, decimal_places=7, required=False)
```

## 3. API Views

### Add to your `views.py`:

```python
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.utils import timezone
from .models import DeliveryTracking, TrackingHistory, DeliveryPerson
from .serializers import (
    DeliveryTrackingSerializer, 
    LocationUpdateSerializer, 
    DeliveryStatusUpdateSerializer
)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_order_tracking(request, order_id):
    """Get tracking information for a specific order"""
    try:
        tracking = DeliveryTracking.objects.get(order_id=order_id)
        serializer = DeliveryTrackingSerializer(tracking)
        return Response(serializer.data)
    except DeliveryTracking.DoesNotExist:
        return Response(
            {'error': 'Tracking not found for this order'}, 
            status=status.HTTP_404_NOT_FOUND
        )

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def update_delivery_location(request, order_id):
    """Update delivery person's current location"""
    try:
        tracking = DeliveryTracking.objects.get(order_id=order_id)
        serializer = LocationUpdateSerializer(data=request.data)
        
        if serializer.is_valid():
            tracking.current_latitude = serializer.validated_data['latitude']
            tracking.current_longitude = serializer.validated_data['longitude']
            tracking.current_address = serializer.validated_data.get('address', '')
            tracking.last_location_update = timezone.now()
            tracking.save()
            
            # Add to history
            TrackingHistory.objects.create(
                tracking=tracking,
                status=tracking.status,
                location=tracking.current_address,
                description='Location updated',
                latitude=tracking.current_latitude,
                longitude=tracking.current_longitude
            )
            
            return Response({'message': 'Location updated successfully'})
        else:
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
            
    except DeliveryTracking.DoesNotExist:
        return Response(
            {'error': 'Tracking not found for this order'}, 
            status=status.HTTP_404_NOT_FOUND
        )

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def update_delivery_status(request, order_id):
    """Update delivery status"""
    try:
        tracking = DeliveryTracking.objects.get(order_id=order_id)
        serializer = DeliveryStatusUpdateSerializer(data=request.data)
        
        if serializer.is_valid():
            old_status = tracking.status
            tracking.status = serializer.validated_data['status']
            
            if 'latitude' in serializer.validated_data:
                tracking.current_latitude = serializer.validated_data['latitude']
            if 'longitude' in serializer.validated_data:
                tracking.current_longitude = serializer.validated_data['longitude']
                
            tracking.save()
            
            # Add to history
            TrackingHistory.objects.create(
                tracking=tracking,
                status=tracking.status,
                location=tracking.current_address or 'Location not specified',
                description=serializer.validated_data.get('description', f'Status changed from {old_status} to {tracking.status}'),
                latitude=tracking.current_latitude,
                longitude=tracking.current_longitude
            )
            
            return Response({'message': 'Status updated successfully'})
        else:
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
            
    except DeliveryTracking.DoesNotExist:
        return Response(
            {'error': 'Tracking not found for this order'}, 
            status=status.HTTP_404_NOT_FOUND
        )

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_active_deliveries(request):
    """Get all active deliveries for admin panel"""
    active_trackings = DeliveryTracking.objects.filter(
        status__in=['OUT_FOR_DELIVERY', 'SHIPPED']
    ).select_related('order', 'order__user')
    
    serializer = DeliveryTrackingSerializer(active_trackings, many=True)
    return Response(serializer.data)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def assign_delivery_person(request, order_id):
    """Assign delivery person to an order"""
    try:
        tracking = DeliveryTracking.objects.get(order_id=order_id)
        delivery_person_id = request.data.get('delivery_person_id')
        
        if delivery_person_id:
            delivery_person = DeliveryPerson.objects.get(id=delivery_person_id)
            tracking.delivery_person_name = delivery_person.name
            tracking.delivery_person_phone = delivery_person.phone
            tracking.delivery_vehicle = delivery_person.vehicle_number
            tracking.save()
            
            return Response({'message': 'Delivery person assigned successfully'})
        else:
            return Response(
                {'error': 'delivery_person_id is required'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
            
    except DeliveryTracking.DoesNotExist:
        return Response(
            {'error': 'Tracking not found for this order'}, 
            status=status.HTTP_404_NOT_FOUND
        )
    except DeliveryPerson.DoesNotExist:
        return Response(
            {'error': 'Delivery person not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )
```

## 4. URL Configuration

### Add to your `urls.py`:

```python
from django.urls import path
from . import views

urlpatterns = [
    # ... existing URLs ...
    
    # Tracking URLs
    path('tracking/<int:order_id>/', views.get_order_tracking, name='get_order_tracking'),
    path('tracking/<int:order_id>/location/', views.update_delivery_location, name='update_delivery_location'),
    path('tracking/<int:order_id>/status/', views.update_delivery_status, name='update_delivery_status'),
    path('tracking/<int:order_id>/assign/', views.assign_delivery_person, name='assign_delivery_person'),
    path('tracking/active/', views.get_active_deliveries, name='get_active_deliveries'),
]
```

## 5. WebSocket Support (Optional)

### Add WebSocket consumer for real-time updates:

```python
# consumers.py
import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from .models import DeliveryTracking

class TrackingConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.order_id = self.scope['url_route']['kwargs']['order_id']
        self.room_group_name = f'tracking_{self.order_id}'
        
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )
        
        await self.accept()
    
    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )
    
    async def receive(self, text_data):
        data = json.loads(text_data)
        
        if data['type'] == 'location_update':
            await self.update_location(data)
        elif data['type'] == 'status_update':
            await self.update_status(data)
    
    async def tracking_update(self, event):
        await self.send(text_data=json.dumps(event))
    
    @database_sync_to_async
    def update_location(self, data):
        try:
            tracking = DeliveryTracking.objects.get(order_id=self.order_id)
            tracking.current_latitude = data['latitude']
            tracking.current_longitude = data['longitude']
            tracking.current_address = data.get('address', '')
            tracking.save()
            
            # Broadcast update
            self.channel_layer.group_send(
                self.room_group_name,
                {
                    'type': 'tracking_update',
                    'data': {
                        'type': 'location_update',
                        'order_id': self.order_id,
                        'latitude': data['latitude'],
                        'longitude': data['longitude'],
                        'address': data.get('address', ''),
                        'timestamp': timezone.now().isoformat()
                    }
                }
            )
        except DeliveryTracking.DoesNotExist:
            pass
```

## 6. Admin Panel Integration

### Add to your `admin.py`:

```python
from django.contrib import admin
from .models import DeliveryTracking, TrackingHistory, DeliveryPerson

@admin.register(DeliveryTracking)
class DeliveryTrackingAdmin(admin.ModelAdmin):
    list_display = ['order', 'status', 'delivery_person_name', 'current_address', 'last_location_update']
    list_filter = ['status', 'created_at']
    search_fields = ['order__id', 'delivery_person_name']
    readonly_fields = ['created_at', 'updated_at', 'last_location_update']
    
    fieldsets = (
        ('Order Information', {
            'fields': ('order', 'status')
        }),
        ('Location Tracking', {
            'fields': ('current_latitude', 'current_longitude', 'current_address', 'last_location_update')
        }),
        ('Delivery Person', {
            'fields': ('delivery_person_name', 'delivery_person_phone', 'delivery_vehicle')
        }),
        ('Timing', {
            'fields': ('estimated_delivery_time', 'actual_delivery_time')
        }),
        ('Metadata', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        })
    )

@admin.register(TrackingHistory)
class TrackingHistoryAdmin(admin.ModelAdmin):
    list_display = ['tracking', 'status', 'location', 'timestamp']
    list_filter = ['status', 'timestamp']
    search_fields = ['tracking__order__id', 'location']
    readonly_fields = ['timestamp']

@admin.register(DeliveryPerson)
class DeliveryPersonAdmin(admin.ModelAdmin):
    list_display = ['name', 'phone', 'vehicle_number', 'is_available']
    list_filter = ['is_available']
    search_fields = ['name', 'phone', 'vehicle_number']
```

## 7. Environment Variables

### Add to your `.env` file:

```env
# Google Maps API Key for frontend
REACT_APP_GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here

# WebSocket URL (if using WebSockets)
REACT_APP_WS_URL=ws://localhost:9005/ws/
```

## 8. Database Migration

### Run these commands:

```bash
python manage.py makemigrations
python manage.py migrate
```

## 9. Testing the API

### Test endpoints with curl:

```bash
# Get tracking info
curl -H "Authorization: Bearer YOUR_TOKEN" \
     http://localhost:9005/api/tracking/123/

# Update location
curl -X POST \
     -H "Authorization: Bearer YOUR_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{"latitude": 28.6139, "longitude": 77.2090, "address": "New Delhi"}' \
     http://localhost:9005/api/tracking/123/location/

# Update status
curl -X POST \
     -H "Authorization: Bearer YOUR_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{"status": "OUT_FOR_DELIVERY", "description": "Out for delivery"}' \
     http://localhost:9005/api/tracking/123/status/
```

## 10. Frontend Integration

The frontend is already set up to work with these APIs. Make sure to:

1. Set your Google Maps API key in the environment variables
2. Update the API base URL in your frontend configuration
3. Test the real-time tracking functionality

## Summary

These changes will provide:
- ✅ Real-time location tracking
- ✅ Delivery status updates
- ✅ Admin panel integration
- ✅ WebSocket support for live updates
- ✅ Complete tracking history
- ✅ Delivery person management

The frontend will automatically sync with these backend changes and provide a seamless real-time tracking experience.
