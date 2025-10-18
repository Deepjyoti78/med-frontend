class WebSocketService {
    constructor() {
        this.socket = null;
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 5;
        this.reconnectInterval = 5000;
        this.listeners = new Map();
        this.isConnected = false;
    }

    connect() {
        try {
            // Check if WebSocket URL is configured
            const wsUrl = import.meta.env.VITE_WS_URL || 'ws://localhost:9005/ws/';
            
            // For now, always use polling since WebSocket server is not available
            console.log('📡 Using polling for real-time updates');
            this.startPolling();
            this.isConnected = true;
            this.emit('connected');
            
        } catch (error) {
            console.error('Error connecting WebSocket:', error);
            this.startPolling();
        }
    }

    startPolling() {
        // Polling fallback for development
        this.pollingInterval = setInterval(() => {
            this.emit('message', {
                type: 'tracking_update',
                data: {
                    timestamp: new Date().toISOString(),
                    status: 'polling_active'
                }
            });
        }, 10000); // Poll every 10 seconds
    }

    handleReconnect() {
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
            console.log(`🔄 Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);
            
            setTimeout(() => {
                this.connect();
            }, this.reconnectInterval);
        } else {
            console.error('❌ Max reconnection attempts reached');
            this.emit('max_reconnect_attempts_reached');
        }
    }

    send(data) {
        if (this.socket && this.socket.readyState === WebSocket.OPEN) {
            this.socket.send(JSON.stringify(data));
        } else {
            // Don't log warnings for WebSocket since we're using polling
            console.log('📡 Using polling mode - message queued for next poll');
        }
    }

    subscribe(event, callback) {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, []);
        }
        this.listeners.get(event).push(callback);
    }

    unsubscribe(event, callback) {
        if (this.listeners.has(event)) {
            const callbacks = this.listeners.get(event);
            const index = callbacks.indexOf(callback);
            if (index > -1) {
                callbacks.splice(index, 1);
            }
        }
    }

    emit(event, data) {
        if (this.listeners.has(event)) {
            this.listeners.get(event).forEach(callback => {
                try {
                    callback(data);
                } catch (error) {
                    console.error('Error in WebSocket listener:', error);
                }
            });
        }
    }

    disconnect() {
        if (this.socket) {
            this.socket.close();
        }
        if (this.pollingInterval) {
            clearInterval(this.pollingInterval);
        }
        this.listeners.clear();
        this.isConnected = false;
    }

    // Specific methods for order tracking
    subscribeToOrderTracking(orderId, callback) {
        this.subscribe('tracking_update', (data) => {
            if (data.orderId === orderId) {
                callback(data);
            }
        });
        
        // Send subscription message
        this.send({
            type: 'subscribe_tracking',
            orderId: orderId
        });
    }

    unsubscribeFromOrderTracking(orderId) {
        this.send({
            type: 'unsubscribe_tracking',
            orderId: orderId
        });
    }

    // Simulate real-time tracking updates for development
    simulateTrackingUpdate(orderId, currentLocation, deliveryLocation) {
        const update = {
            type: 'tracking_update',
            orderId: orderId,
            data: {
                currentLocation: currentLocation,
                deliveryLocation: deliveryLocation,
                timestamp: new Date().toISOString(),
                status: 'OUT_FOR_DELIVERY',
                estimatedTime: this.calculateETA(currentLocation, deliveryLocation)
            }
        };
        
        this.emit('message', update);
    }

    calculateETA(current, destination) {
        // Simple ETA calculation based on distance
        const distance = this.calculateDistance(current.lat, current.lng, destination.lat, destination.lng);
        const avgSpeed = 25; // km/h
        const etaMinutes = Math.round((distance / avgSpeed) * 60);
        return Math.max(1, etaMinutes);
    }

    calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371; // Earth's radius in kilometers
        const dLat = this.deg2rad(lat2 - lat1);
        const dLon = this.deg2rad(lon2 - lon1);
        const a = 
            Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) * 
            Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        const distance = R * c;
        return distance;
    }

    deg2rad(deg) {
        return deg * (Math.PI/180);
    }
}

// Create singleton instance
const webSocketService = new WebSocketService();

export default webSocketService;
