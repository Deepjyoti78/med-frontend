# Quick Django Views for Testing Lab Booking API
# Add this to your Django views.py file

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
import json
from datetime import datetime, timedelta

# Featured Lab Tests (No Auth Required)
def lab_featured_view(request):
    """Return featured lab tests - no authentication required"""
    featured_tests = [
        {
            'id': 1,
            'name': 'Complete Blood Count (CBC)',
            'description': 'A comprehensive blood test that measures different components of blood.',
            'price': 299,
            'category': 'Blood Test',
            'duration': '15-20 minutes',
            'image': '/static/images/cbc.jpg'
        },
        {
            'id': 2,
            'name': 'Lipid Profile',
            'description': 'Measures cholesterol levels and other fats in your blood.',
            'price': 450,
            'category': 'Blood Test',
            'duration': '15-20 minutes',
            'image': '/static/images/lipid.jpg'
        },
        {
            'id': 3,
            'name': 'Thyroid Function Test',
            'description': 'Evaluates thyroid gland function by measuring TSH, T3, and T4 levels.',
            'price': 650,
            'category': 'Blood Test',
            'duration': '15-20 minutes',
            'image': '/static/images/thyroid.jpg'
        }
    ]
    
    return JsonResponse({'data': featured_tests})

# Lab Services (Auth Required)
def lab_services_view(request):
    """Return all lab services - authentication required"""
    # Check for demo tokens
    if not is_valid_token(request):
        return JsonResponse({'error': 'Authentication required'}, status=401)
    
    services = [
        {
            'id': 1,
            'name': 'Complete Blood Count (CBC)',
            'description': 'A comprehensive blood test that measures different components of blood including red blood cells, white blood cells, and platelets.',
            'price': 299,
            'category': 'Blood Test',
            'duration': '15-20 minutes',
            'preparation_instructions': 'No special preparation required. Fasting not necessary.'
        },
        {
            'id': 2,
            'name': 'Lipid Profile',
            'description': 'Measures cholesterol levels and other fats in your blood to assess heart disease risk.',
            'price': 450,
            'category': 'Blood Test',
            'duration': '15-20 minutes',
            'preparation_instructions': '12-hour fasting required before the test.'
        },
        {
            'id': 3,
            'name': 'Thyroid Function Test',
            'description': 'Evaluates thyroid gland function by measuring TSH, T3, and T4 levels.',
            'price': 650,
            'category': 'Blood Test',
            'duration': '15-20 minutes',
            'preparation_instructions': 'No special preparation required.'
        },
        {
            'id': 4,
            'name': 'Chest X-Ray',
            'description': 'Imaging test to examine the chest, lungs, heart, and blood vessels.',
            'price': 800,
            'category': 'X-Ray',
            'duration': '10-15 minutes',
            'preparation_instructions': 'Remove jewelry and metal objects. Wear loose clothing.'
        },
        {
            'id': 5,
            'name': 'ECG (Electrocardiogram)',
            'description': 'Records the electrical activity of the heart to detect heart problems.',
            'price': 350,
            'category': 'ECG',
            'duration': '5-10 minutes',
            'preparation_instructions': 'No special preparation required.'
        },
        {
            'id': 6,
            'name': 'Ultrasound Abdomen',
            'description': 'Imaging test to examine abdominal organs like liver, kidneys, and gallbladder.',
            'price': 1200,
            'category': 'Ultrasound',
            'duration': '30-45 minutes',
            'preparation_instructions': '6-hour fasting required. Drink water as instructed.'
        }
    ]
    
    return JsonResponse({'data': services})

# Available Time Slots (Auth Required)
def time_slots_view(request):
    """Return available time slots - authentication required"""
    if not is_valid_token(request):
        return JsonResponse({'error': 'Authentication required'}, status=401)
    
    service_id = request.GET.get('service_id', '1')
    date = request.GET.get('date', '2025-01-15')
    
    # Generate time slots for the requested date
    time_slots = []
    start_hour = 9
    end_hour = 17
    
    for hour in range(start_hour, end_hour):
        slot_id = len(time_slots) + 1
        start_time = f"{hour:02d}:00"
        end_time = f"{hour:02d}:30"
        
        # Make some slots unavailable for realism
        available = slot_id % 3 != 0
        capacity = 5 if available else 0
        
        time_slots.append({
            'id': slot_id,
            'start_time': start_time,
            'end_time': end_time,
            'available': available,
            'capacity': capacity,
            'duration': 30
        })
        
        # Add second half-hour slot
        slot_id = len(time_slots) + 1
        start_time = f"{hour:02d}:30"
        end_time = f"{hour + 1:02d}:00"
        
        available = slot_id % 3 != 0
        capacity = 5 if available else 0
        
        time_slots.append({
            'id': slot_id,
            'start_time': start_time,
            'end_time': end_time,
            'available': available,
            'capacity': capacity,
            'duration': 30
        })
    
    return JsonResponse({'data': time_slots})

# Create Booking (Auth Required)
@csrf_exempt
@require_http_methods(["POST"])
def create_booking_view(request):
    """Create a new lab booking - authentication required"""
    if not is_valid_token(request):
        return JsonResponse({'error': 'Authentication required'}, status=401)
    
    try:
        data = json.loads(request.body)
        print(f"📝 Booking request data: {data}")
        
        # Validate required fields
        required_fields = ['service_id', 'patient_name', 'patient_age', 'patient_gender', 'patient_phone', 'appointment_date', 'time_slot_id']
        missing_fields = []
        for field in required_fields:
            if field not in data or data[field] is None or data[field] == '':
                missing_fields.append(field)
        
        if missing_fields:
            return JsonResponse({
                'error': f'Missing required fields: {", ".join(missing_fields)}',
                'missing_fields': missing_fields
            }, status=400)
        
        # Validate data types and values
        try:
            patient_age = int(data['patient_age'])
            if patient_age < 1 or patient_age > 120:
                return JsonResponse({'error': 'Patient age must be between 1 and 120'}, status=400)
        except (ValueError, TypeError):
            return JsonResponse({'error': 'Patient age must be a valid number'}, status=400)
        
        # Validate gender
        valid_genders = ['Male', 'Female', 'Other', 'male', 'female', 'other']
        if data['patient_gender'] not in valid_genders:
            return JsonResponse({'error': 'Invalid gender. Must be Male, Female, or Other'}, status=400)
        
        # Validate phone number
        phone = str(data['patient_phone']).strip()
        if len(phone) < 10:
            return JsonResponse({'error': 'Phone number must be at least 10 digits'}, status=400)
        
        # Validate appointment date (should be in future)
        try:
            appointment_date = datetime.strptime(data['appointment_date'], '%Y-%m-%d').date()
            if appointment_date < datetime.now().date():
                return JsonResponse({'error': 'Appointment date must be in the future'}, status=400)
        except ValueError:
            return JsonResponse({'error': 'Invalid appointment date format. Use YYYY-MM-DD'}, status=400)
        
        # Get service name for logging
        service_name = "Unknown Service"
        try:
            service_id = int(data['service_id'])
            # Map service IDs to names (you should get this from your database)
            service_names = {
                1: "Complete Blood Count (CBC)",
                2: "Lipid Profile", 
                3: "Thyroid Function Test",
                4: "Chest X-Ray",
                5: "ECG (Electrocardiogram)",
                6: "Ultrasound Abdomen"
            }
            service_name = service_names.get(service_id, f"Service ID {service_id}")
        except (ValueError, TypeError):
            return JsonResponse({'error': 'Service ID must be a valid number'}, status=400)
        
        # Create booking response
        booking_id = f"BOOK-{datetime.now().strftime('%Y%m%d%H%M%S')}"
        
        booking_response = {
            'id': booking_id,
            'booking_id': booking_id,
            'service_id': service_id,
            'service_name': service_name,
            'patient_name': data['patient_name'].strip(),
            'patient_age': patient_age,
            'patient_gender': data['patient_gender'],
            'patient_phone': phone,
            'patient_email': data.get('patient_email', '').strip(),
            'address': data.get('address', '').strip(),
            'appointment_date': data['appointment_date'],
            'time_slot_id': int(data['time_slot_id']),
            'notes': data.get('notes', '').strip(),
            'status': 'confirmed',
            'created_at': datetime.now().isoformat(),
            'total_amount': data.get('total_amount', 299)  # Default price
        }
        
        # Log the booking for debugging
        print(f"✅ Booking created: {booking_id}")
        print(f"   Service: {service_name} (ID: {service_id})")
        print(f"   Patient: {data['patient_name']} (Age: {patient_age}, Gender: {data['patient_gender']})")
        print(f"   Phone: {phone}")
        print(f"   Date: {data['appointment_date']}, Time Slot: {data['time_slot_id']}")
        
        return JsonResponse({'data': booking_response}, status=201)
        
    except json.JSONDecodeError as e:
        print(f"❌ JSON decode error: {e}")
        return JsonResponse({'error': 'Invalid JSON data'}, status=400)
    except Exception as e:
        print(f"❌ Server error: {e}")
        return JsonResponse({'error': f'Server error: {str(e)}'}, status=500)

# User Bookings (Auth Required)
def user_bookings_view(request):
    """Return user's bookings - authentication required"""
    if not is_valid_token(request):
        return JsonResponse({'error': 'Authentication required'}, status=401)
    
    # Return sample bookings
    bookings = [
        {
            'id': 'BOOK-20250115120000',
            'service': {'name': 'Complete Blood Count (CBC)'},
            'patient_name': 'Demo User',
            'appointment_date': '2025-01-20',
            'time_slot': {'start_time': '10:00', 'end_time': '10:30'},
            'status': 'confirmed',
            'created_at': '2025-01-15T12:00:00Z'
        }
    ]
    
    return JsonResponse({'data': bookings})

# Helper function to validate tokens
def is_valid_token(request):
    """Check if the request has a valid token (demo or JWT)"""
    auth_header = request.META.get('HTTP_AUTHORIZATION', '')
    
    if not auth_header.startswith('Bearer '):
        return False
    
    token = auth_header.split(' ')[1]
    
    # Accept demo tokens
    if token.startswith('demo-token-'):
        return True
    
    # Accept JWT-like tokens
    if '.' in token:
        parts = token.split('.')
        if len(parts) == 3:
            try:
                import base64
                import json
                payload = json.loads(base64.b64decode(parts[1] + '=='))
                # Check if it's a demo JWT
                if 'demo-signature' in parts[2] or 'user_id' in payload:
                    return True
            except:
                pass
    
    return False

# URL Configuration (add to your urls.py):
"""
from django.urls import path
from . import views

urlpatterns = [
    path('api/labs/featured/', views.lab_featured_view, name='lab_featured'),
    path('api/labs/services/', views.lab_services_view, name='lab_services'),
    path('api/labs/slots/available/', views.time_slots_view, name='time_slots'),
    path('api/labs/bookings/create/', views.create_booking_view, name='create_booking'),
    path('api/labs/bookings/', views.user_bookings_view, name='user_bookings'),
]
"""
