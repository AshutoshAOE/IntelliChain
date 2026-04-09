import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Setup = () => {
  const [companyName, setCompanyName] = useState('Loading...');

  useEffect(() => {
    axios.get('http://localhost:5000/api/company')
      .then(response => {
        if (response.data && response.data.name) {
          setCompanyName(response.data.name);
        } else {
          setCompanyName('No Company Configured');
        }
      })
      .catch(error => {
        console.error('Error fetching company:', error);
        setCompanyName('Error loading company');
      });
  }, []);

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>Company Setup</h1>
        <p className="subtitle">Configure structure for: <span className="highlight-text">{companyName}</span></p>
      </header>
      
      <main className="cards-grid">
        <Link to="/warehouses" className="setup-card">
          <h2>Manage Warehouses</h2>
          <p>Add and configure distribution centers and hubs.</p>
        </Link>
        <Link to="/drivers" className="setup-card">
          <h2>Manage Drivers</h2>
          <p>Register drivers and assign their respective vehicles.</p>
        </Link>
      </main>
      
      <div style={{ marginTop: '2rem' }}>
        <Link to="/" className="btn-secondary">Back to Home</Link>
      </div>
    </div>
  );
};

export default Setup;
