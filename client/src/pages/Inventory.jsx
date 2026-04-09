import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Inventory = () => {
  const [warehouses, setWarehouses] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedWarehouseId, setSelectedWarehouseId] = useState('');
  const [inventory, setInventory] = useState([]);
  
  const [formData, setFormData] = useState({ productId: '', quantity: '' });

  useEffect(() => {
    // Fetch warehouses
    axios.get('http://localhost:5000/api/warehouses')
      .then(res => {
        setWarehouses(res.data);
        if (res.data.length > 0) {
          setSelectedWarehouseId(res.data[0]._id);
        }
      })
      .catch(err => console.error('Error fetching warehouses:', err));
      
    // Fetch products
    axios.get('http://localhost:5000/api/products')
      .then(res => {
        setProducts(res.data);
        if (res.data.length > 0) {
          setFormData(prev => ({ ...prev, productId: res.data[0]._id }));
        }
      })
      .catch(err => console.error('Error fetching products:', err));
  }, []);

  // Fetch inventory whenever selectedWarehouseId changes
  const fetchInventory = () => {
    if (!selectedWarehouseId) return;
    axios.get(`http://localhost:5000/api/inventory/${selectedWarehouseId}`)
      .then(res => setInventory(res.data))
      .catch(err => console.error('Error fetching inventory:', err));
  };

  useEffect(() => {
    fetchInventory();
  }, [selectedWarehouseId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleWarehouseChange = (e) => {
    setSelectedWarehouseId(e.target.value);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedWarehouseId || !formData.productId) return;
    
    axios.post('http://localhost:5000/api/inventory', {
      warehouseId: selectedWarehouseId,
      productId: formData.productId,
      quantity: Number(formData.quantity)
    })
      .then(() => {
        setFormData(prev => ({ ...prev, quantity: '' })); // reset only quantity
        fetchInventory(); // refresh list
      })
      .catch(err => console.error('Error updating inventory:', err));
  };

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>Inventory Management</h1>
        <Link to="/" className="btn-secondary">Back to Home</Link>
      </header>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <div className="form-group" style={{ margin: 0 }}>
          <label>Select Warehouse Context</label>
          <select value={selectedWarehouseId} onChange={handleWarehouseChange}>
            <option value="" disabled>-- Choose a Warehouse --</option>
            {warehouses.map(w => (
              <option key={w._id} value={w._id}>{w.name} ({w.city})</option>
            ))}
          </select>
        </div>
      </div>

      {selectedWarehouseId && (
        <div className="content-layout">
          <aside className="form-sidebar">
            <div className="card form-card">
              <h2>Add or Update Stock</h2>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Product</label>
                  <select name="productId" value={formData.productId} onChange={handleChange}>
                    {products.map(p => (
                      <option key={p._id} value={p._id}>{p.name} ({p.unit})</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Quantity</label>
                  <input type="number" name="quantity" value={formData.quantity} onChange={handleChange} required placeholder="e.g. 150" />
                </div>
                <button type="submit" className="btn-primary">Add / Update Stock</button>
              </form>
            </div>
          </aside>

          <main className="table-main">
            <div className="card table-card">
              <h2>Current Inventory</h2>
              <div className="table-responsive">
                <table>
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Unit Type</th>
                      <th>Quantity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inventory.length === 0 ? (
                      <tr><td colSpan="3" className="text-center">No inventory found</td></tr>
                    ) : (
                      inventory.map(item => (
                        <tr key={item._id}>
                          <td style={{ width: '40%' }}><strong>{item.productName}</strong></td>
                          <td className="capitalize" style={{ width: '20%' }}>{item.unit || '-'}</td>
                          <td style={{ width: '40%' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', width: '100%', maxWidth: '250px' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.2rem', fontSize: '0.9rem' }}>
                                <span style={{ color: 'var(--text-muted)' }}>Stock Quantity</span>
                                <span style={{ fontWeight: 600 }}>{item.quantity}</span>
                              </div>
                              <div className="progress-bar-bg">
                                <div 
                                  className="progress-bar-fill" 
                                  style={{ 
                                    width: `${Math.min((item.quantity / 500) * 100, 100)}%`,
                                    background: item.quantity < 50 ? '#f87171' : item.quantity < 150 ? '#fbbf24' : 'var(--accent-blue)'
                                  }}
                                ></div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </main>
        </div>
      )}
    </div>
  );
};

export default Inventory;
