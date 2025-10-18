import React from 'react';
import { Container, Alert, Button } from 'react-bootstrap';
import { FaExclamationTriangle, FaHome } from 'react-icons/fa';
import { Link } from 'react-router-dom';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <Container className="py-5 text-center">
          <Alert variant="danger">
            <FaExclamationTriangle className="me-2" size={24} />
            <h4>Something went wrong!</h4>
            <p className="mb-3">
              The page encountered an error and couldn't render properly.
            </p>
            <div className="d-flex gap-2 justify-content-center">
              <Button 
                variant="primary" 
                onClick={() => window.location.reload()}
              >
                Reload Page
              </Button>
              <Link to="/" className="btn btn-outline-secondary">
                <FaHome className="me-1" />
                Go Home
              </Link>
            </div>
            {import.meta.env.DEV && (
              <details className="mt-3">
                <summary>Error Details (Development)</summary>
                <pre className="text-start mt-2">
                  {this.state.error?.toString()}
                </pre>
              </details>
            )}
          </Alert>
        </Container>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
