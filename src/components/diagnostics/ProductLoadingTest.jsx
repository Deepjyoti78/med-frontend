import React, { useState, useEffect } from 'react';
import { Container, Button, Alert, Spinner, Card } from 'react-bootstrap';
import { getProducts } from '../../context/ApiService';

const ProductLoadingTest = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [products, setProducts] = useState([]);
  const [stats, setStats] = useState({
    totalCount: 0,
    loadTime: 0,
    pageSize: 50,
    currentPage: 1
  });

  const testProductLoading = async (page = 1, pageSize = 50) => {
    setLoading(true);
    setError(null);
    
    const startTime = performance.now();
    
    try {
      const params = {
        page,
        page_size: pageSize
      };
      
      console.log('Testing product loading with params:', params);
      const response = await getProducts(params);
      
      const endTime = performance.now();
      const loadTime = ((endTime - startTime) / 1000).toFixed(2);
      
      setProducts(response.results || []);
      setStats({
        totalCount: response.count || 0,
        loadTime,
        pageSize,
        currentPage: page
      });
      
      console.log(`Loaded ${response.results?.length} products out of ${response.count} total in ${loadTime}s`);
    } catch (err) {
      setError(err.message || 'Failed to load products');
      console.error('Product loading test failed:', err);
    } finally {
      setLoading(false);
    }
  };

  // Load products on mount
  useEffect(() => {
    testProductLoading();
  }, []);

  return (
    <Container className="py-4">
      <h2>Product Loading Diagnostic</h2>
      
      {loading && (
        <div className="text-center my-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-2">Loading products...</p>
        </div>
      )}
      
      {error && (
        <Alert variant="danger">
          <Alert.Heading>Error Loading Products</Alert.Heading>
          <p>{error}</p>
        </Alert>
      )}
      
      {!loading && !error && (
        <Card className="mb-4">
          <Card.Body>
            <h4>Results</h4>
            <p><strong>Total Products:</strong> {stats.totalCount.toLocaleString()}</p>
            <p><strong>Products Loaded:</strong> {products.length}</p>
            <p><strong>Load Time:</strong> {stats.loadTime} seconds</p>
            <p><strong>Page:</strong> {stats.currentPage} of {Math.ceil(stats.totalCount / stats.pageSize)}</p>
          </Card.Body>
        </Card>
      )}
      
      <div className="d-flex gap-2 mb-4">
        <Button 
          variant="primary" 
          onClick={() => testProductLoading(1, 20)}
          disabled={loading}
        >
          Test (20 items)
        </Button>
        <Button 
          variant="primary" 
          onClick={() => testProductLoading(1, 50)}
          disabled={loading}
        >
          Test (50 items)
        </Button>
        <Button 
          variant="primary" 
          onClick={() => testProductLoading(1, 100)}
          disabled={loading}
        >
          Test (100 items)
        </Button>
      </div>
      
      {products.length > 0 && (
        <>
          <h4>Sample Products ({products.length})</h4>
          <div className="row">
            {products.slice(0, 6).map(product => (
              <div key={product.id} className="col-md-4 mb-3">
                <Card>
                  <Card.Body>
                    <Card.Title>{product.name}</Card.Title>
                    <Card.Text>
                      Price: ₹{product.price}<br/>
                      Category: {product.category?.name || 'N/A'}<br/>
                      Brand: {product.brand?.name || 'N/A'}
                    </Card.Text>
                  </Card.Body>
                </Card>
              </div>
            ))}
          </div>
        </>
      )}
    </Container>
  );
};

export default ProductLoadingTest;