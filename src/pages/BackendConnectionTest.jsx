import React from 'react';
import BackendConnectionTest from '../components/BackendConnectionTest';

const BackendConnectionTestPage = () => {
  return (
    <div className="container py-5">
      <h1 className="mb-4">Backend Connection Test</h1>
      <p className="mb-4">This page tests the connection between your frontend and backend services.</p>
      <BackendConnectionTest />
    </div>
  );
};

export default BackendConnectionTestPage;