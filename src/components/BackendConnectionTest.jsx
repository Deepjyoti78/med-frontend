import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../context/ApiService';

const BackendConnectionTest = () => {
  const [status, setStatus] = useState('checking');
  const [endpoints, setEndpoints] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const checkBackendConnection = async () => {
      try {
        // Test connection to the base URL
        const response = await axios.get(`${API_BASE_URL}/store/categories/`, { timeout: 5000 });
        setStatus('connected');
        
        // Test multiple endpoints to verify API integration
        const endpointsToCheck = [
          { name: 'Categories', url: '/store/categories/' },
          { name: 'Products', url: '/store/products/' },
          { name: 'Featured Products', url: '/store/products/featured/' },
          { name: 'Auth', url: '/auth/token/' }
        ];
        
        const results = await Promise.allSettled(
          endpointsToCheck.map(async (endpoint) => {
            try {
              const resp = await axios.get(`${API_BASE_URL}${endpoint.url}`, { timeout: 5000 });
              return { 
                ...endpoint, 
                status: 'available', 
                statusCode: resp.status,
                data: resp.data
              };
            } catch (err) {
              return { 
                ...endpoint, 
                status: 'error', 
                statusCode: err.response?.status || 'unknown',
                error: err.message
              };
            }
          })
        );
        
        setEndpoints(results.map(result => result.value));
      } catch (err) {
        setStatus('disconnected');
        setError(err.message);
        console.error('Backend connection error:', err);
      }
    };

    checkBackendConnection();
  }, []);

  return (
    <div className="container mt-4 p-4 border rounded">
      <h2 className="mb-4">Backend Connection Status</h2>
      
      <div className="d-flex align-items-center mb-4">
        <div className={`status-indicator ${status === 'connected' ? 'bg-success' : status === 'checking' ? 'bg-warning' : 'bg-danger'}`} 
             style={{ width: '20px', height: '20px', borderRadius: '50%', marginRight: '10px' }}></div>
        <div>
          <h4 className="mb-0">
            {status === 'connected' ? 'Connected to Backend' : 
             status === 'checking' ? 'Checking Connection...' : 
             'Disconnected from Backend'}
          </h4>
          {error && <p className="text-danger mb-0">{error}</p>}
          {status === 'connected' && <p className="text-success mb-0">Backend is running at {API_BASE_URL}</p>}
        </div>
      </div>

      {endpoints.length > 0 && (
        <div>
          <h5>API Endpoints Status:</h5>
          <div className="table-responsive">
            <table className="table table-bordered">
              <thead>
                <tr>
                  <th>Endpoint</th>
                  <th>URL</th>
                  <th>Status</th>
                  <th>Status Code</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {endpoints.map((endpoint, index) => (
                  <tr key={index}>
                    <td>{endpoint.name}</td>
                    <td><code>{endpoint.url}</code></td>
                    <td>
                      <span className={`badge ${endpoint.status === 'available' ? 'bg-success' : 'bg-danger'}`}>
                        {endpoint.status}
                      </span>
                    </td>
                    <td>{endpoint.statusCode}</td>
                    <td>
                      {endpoint.status === 'available' 
                        ? (endpoint.data && typeof endpoint.data === 'object' 
                            ? `Received ${Array.isArray(endpoint.data) 
                                ? `${endpoint.data.length} items` 
                                : `data with ${Object.keys(endpoint.data).length} fields`}`
                            : 'Received data')
                        : endpoint.error}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="mt-4">
        <h5>Troubleshooting Tips:</h5>
        <ul>
          <li>Make sure your backend server is running at <code>{API_BASE_URL}</code></li>
          <li>Check if CORS is properly configured on your backend</li>
          <li>Verify network connectivity between frontend and backend</li>
          <li>Check backend logs for any errors</li>
        </ul>
      </div>
    </div>
  );
};

export default BackendConnectionTest;