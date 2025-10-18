# URL Patterns for Cart API
# Add this to your urls.py file

from django.urls import path
from . import views  # or from .cart_views import get_cart, add_to_cart, etc.

urlpatterns = [
    # Cart operations
    path('api/store/cart/', views.get_cart, name='get_cart'),
    path('api/store/cart/add/', views.add_to_cart, name='add_to_cart'),
    path('api/store/cart/<int:item_id>/', views.update_cart_item, name='update_cart_item'),
    path('api/store/cart/remove/<int:item_id>/', views.remove_from_cart, name='remove_from_cart'),
    path('api/store/cart/clear/', views.clear_cart, name='clear_cart'),
]
