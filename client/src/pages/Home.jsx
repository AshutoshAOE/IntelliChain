import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Home = () => {
  const [message, setMessage] = useState('');

  useEffect(() => {
    // Call backend endpoint
    axios.get('http://localhost:5000/api/test')
      .then((response) => {
        if (response.data && response.data.message) {
          setMessage('API Connected Successfully');
        }
      })
      .catch((error) => {
        console.error('Error connecting to API', error);
        setMessage('API Connection Failed');
      });
  }, []);

  return (
    <div className="home-container">
      <header className="home-header">
        <h1>IntelliChain</h1>
        <p className="subtitle">AI-powered Supply Chain Optimization Platform</p>
      </header>
      <main className="home-content">
        <div className="api-status" style={{ marginBottom: '2rem' }}>
          <p>{message || 'Connecting to API...'}</p>
        </div>
        <div className="actions" style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <Link to="/setup" className="btn-primary" style={{ textDecoration: 'none' }}>Company Setup</Link>
          <Link to="/inventory" className="btn-secondary" style={{ textDecoration: 'none' }}>Inventory Management</Link>
          <Link to="/shipments" className="btn-secondary" style={{ textDecoration: 'none' }}>Shipments</Link>
        </div>
      </main>
    </div>
  );
};

export default Home;
