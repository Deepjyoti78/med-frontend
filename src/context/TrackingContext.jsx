import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import webSocketService from './WebSocketService';

const TrackingContext = createContext();

export const TrackingProvider = ({ children }) => {
    const [trackingData, setTrackingData] = useState({});
    const [isConnected, setIsConnected] = useState(false);
    const [lastUpdate, setLastUpdate] = useState(null);

    // Initialize WebSocket connection
    useEffect(() => {
        webSocketService.connect();
        
        // Listen for connection status
        webSocketService.subscribe('connected', () => {
            setIsConnected(true);
        });
        
        webSocketService.subscribe('disconnected', () => {
            setIsConnected(false);
        });
        
        webSocketService.subscribe('message', (data) => {
            if (data.type === 'tracking_update') {
                setTrackingData(prev => ({
                    ...prev,
                    [data.orderId]: {
                        ...prev[data.orderId],
                        ...data.data,
                        lastUpdated: new Date()
                    }
                }));
                setLastUpdate(new Date());
            }
        });

        return () => {
            webSocketService.disconnect();
        };
    }, []);

    // Subscribe to order tracking
    const subscribeToOrder = useCallback((orderId) => {
        webSocketService.subscribeToOrderTracking(orderId, (data) => {
            setTrackingData(prev => ({
                ...prev,
                [orderId]: {
                    ...prev[orderId],
                    ...data,
                    lastUpdated: new Date()
                }
            }));
        });
    }, []);

    // Unsubscribe from order tracking
    const unsubscribeFromOrder = useCallback((orderId) => {
        webSocketService.unsubscribeFromOrderTracking(orderId);
        setTrackingData(prev => {
            const newData = { ...prev };
            delete newData[orderId];
            return newData;
        });
    }, []);

    // Get tracking data for specific order
    const getTrackingData = useCallback((orderId) => {
        return trackingData[orderId] || null;
    }, [trackingData]);

    // Update delivery location (for simulation)
    const updateDeliveryLocation = useCallback((orderId, newLocation) => {
        const currentData = trackingData[orderId];
        if (currentData) {
            webSocketService.simulateTrackingUpdate(
                orderId, 
                newLocation, 
                currentData.deliveryLocation
            );
        }
    }, [trackingData]);

    // Get connection status
    const getConnectionStatus = useCallback(() => {
        return {
            isConnected,
            lastUpdate,
            reconnectAttempts: webSocketService.reconnectAttempts
        };
    }, [isConnected, lastUpdate]);

    const value = {
        trackingData,
        isConnected,
        lastUpdate,
        subscribeToOrder,
        unsubscribeFromOrder,
        getTrackingData,
        updateDeliveryLocation,
        getConnectionStatus
    };

    return (
        <TrackingContext.Provider value={value}>
            {children}
        </TrackingContext.Provider>
    );
};

export const useTracking = () => {
    const context = useContext(TrackingContext);
    if (!context) {
        throw new Error('useTracking must be used within a TrackingProvider');
    }
    return context;
};
