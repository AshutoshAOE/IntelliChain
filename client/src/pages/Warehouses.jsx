import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Warehouses = () => {
  const [warehouses, setWarehouses] = useState([]);
  const [formData, setFormData] = useState({ name: '', city: '', type: 'primary' });

  const fetchWarehouses = () => {
    axios.get('http://localhost:5000/api/warehouses')
      .then(response => setWarehouses(response.data))
      .catch(error => console.error('Error fetching warehouses:', error));
  };

  useEffect(() => {
    fetchWarehouses();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    axios.post('http://localhost:5000/api/warehouses', formData)
      .then(() => {
        setFormData({ name: '', city: '', type: 'primary' });
        fetchWarehouses();
      })
      .catch(error => console.error('Error adding warehouse:', error));
  };

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>Manage Warehouses</h1>
        <Link to="/setup" className="btn-secondary">Back to Setup</Link>
      </header>
      
      <div className="content-layout">
        <aside className="form-sidebar">
          <div className="card form-card">
            <h2>Add Warehouse</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Warehouse Name</label>
                <input type="text" name="name" value={formData.name} onChange={handleChange} required placeholder="e.g. Bangalore Center" />
              </div>
              <div className="form-group">
                <label>City</label>
                <input type="text" name="city" value={formData.city} onChange={handleChange} required placeholder="e.g. Bangalore" />
              </div>
              <div className="form-group">
                <label>Type</label>
                <select name="type" value={formData.type} onChange={handleChange}>
                  <option value="primary">Primary</option>
                  <option value="hub">Hub</option>
                </select>
              </div>
              <button type="submit" className="btn-primary">Add Warehouse</button>
            </form>
          </div>
        </aside>
        
        <main className="table-main">
          <div className="card table-card">
            <h2>Existing Warehouses</h2>
            <div className="cards-grid">
              {warehouses.length === 0 ? (
                <div className="text-center" style={{ gridColumn: '1/-1', padding: '2rem' }}>No warehouses found</div>
              ) : (
                warehouses.map(w => (
                  <div key={w._id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <h3 style={{ margin: 0 }}>{w.name}</h3>
                    <div style={{ color: 'var(--text-muted)' }}>📍 City: {w.city}</div>
                    <div style={{ marginTop: 'auto', paddingTop: '1rem' }}>
                      <span className={`badge ${w.type}`}>{w.type}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Warehouses;
