import React, { useState, useEffect, Fragment } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import RouteMap from '../components/RouteMap';

const Shipments = () => {
  const [shipments, setShipments] = useState([]);
  const [availableProducts, setAvailableProducts] = useState([]);
  
  const [destinationCity, setDestinationCity] = useState('');
  const [productEntries, setProductEntries] = useState([]);
  const [currentProduct, setCurrentProduct] = useState('');
  const [currentQty, setCurrentQty] = useState('');
  const [activeOptimization, setActiveOptimization] = useState(null);
  const [activeAssignment, setActiveAssignment] = useState(null);

  const fetchShipments = () => {
    axios.get('http://localhost:5000/api/shipments')
      .then(res => setShipments(res.data))
      .catch(err => console.error('Error fetching shipments', err));
  };

  const fetchProducts = () => {
    axios.get('http://localhost:5000/api/products')
      .then(res => {
        setAvailableProducts(res.data);
        if(res.data.length > 0) setCurrentProduct(res.data[0]._id);
      })
      .catch(err => console.error('Error fetching products', err));
  };

  useEffect(() => {
    fetchShipments();
    fetchProducts();
  }, []);

  const handleUpdateStatus = (shipmentId, status) => {
    axios.patch(`http://localhost:5000/api/shipments/${shipmentId}/status`, { status })
      .then(() => fetchShipments())
      .catch(err => console.error('Error updating status', err));
  };

  const handleOptimize = (shipmentId) => {
    setActiveOptimization({ shipmentId, status: 'loading' });
    axios.get(`http://localhost:5000/api/optimize/${shipmentId}`)
      .then(res => {
        setActiveOptimization({ shipmentId, status: 'success', data: res.data, aiStatus: 'loading', aiInsight: null });
        handleUpdateStatus(shipmentId, 'optimized');
        
        axios.post('http://localhost:5000/api/ai/explain-optimization', res.data)
          .then(aiRes => {
            setActiveOptimization(prev => ({
              ...prev,
              aiStatus: 'success',
              aiInsight: aiRes.data.insight
            }));
          })
          .catch(() => {
            setActiveOptimization(prev => ({
              ...prev,
              aiStatus: 'error',
              aiInsight: 'AI insight unavailable'
            }));
          });
      })
      .catch(err => {
        console.error('Error optimizing', err);
        setActiveOptimization({ 
          shipmentId, 
          status: 'error', 
          errorMsg: err.response?.data?.message || 'Failed to calculate allocation' 
        });
      });
  };

  const handleAssignDriver = (shipmentId) => {
    setActiveAssignment({ shipmentId, status: 'loading' });
    axios.get(`http://localhost:5000/api/assign-driver/${shipmentId}`)
      .then(res => {
        setActiveAssignment({ shipmentId, status: 'success', data: res.data });
        handleUpdateStatus(shipmentId, 'driver_assigned');
      })
      .catch(err => {
        console.error('Error assigning driver', err);
        setActiveAssignment({ 
          shipmentId, 
          status: 'error', 
          errorMsg: err.response?.data?.message || 'Failed to assign suitable driver' 
        });
      });
  };

  const getBadgeColor = (status) => {
    switch (status) {
      case 'created': return { backgroundColor: 'rgba(156, 163, 175, 0.2)', color: '#9ca3af' };
      case 'optimized': return { backgroundColor: 'rgba(96, 165, 250, 0.2)', color: '#60a5fa' };
      case 'driver_assigned': return { backgroundColor: 'rgba(192, 132, 252, 0.2)', color: '#c084fc' };
      case 'in_transit': return { backgroundColor: 'rgba(251, 146, 60, 0.2)', color: '#fb923c' };
      case 'delivered': return { backgroundColor: 'rgba(74, 222, 128, 0.2)', color: '#4ade80' };
      default: return { backgroundColor: 'rgba(255,255,255,0.1)', color: '#ffffff' };
    }
  };

  const handleAddProduct = () => {
    if (!currentProduct || !currentQty) return;
    
    const prodDetails = availableProducts.find(p => p._id === currentProduct);
    
    setProductEntries(prev => [
      ...prev, 
      { 
        productId: currentProduct, 
        name: prodDetails?.name || currentProduct,
        quantity: Number(currentQty) 
      }
    ]);
    
    setCurrentQty('');
  };

  const removeProductEntry = (idx) => {
    setProductEntries(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!destinationCity || productEntries.length === 0) return;
    
    const payload = {
      destinationCity,
      products: productEntries.map(p => ({ productId: p.productId, quantity: p.quantity }))
    };
    
    axios.post('http://localhost:5000/api/shipments', payload)
      .then(() => {
        setDestinationCity('');
        setProductEntries([]);
        fetchShipments();
      })
      .catch(err => console.error('Error creating shipment', err));
  };

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>Shipment Requests</h1>
        <Link to="/" className="btn-secondary">Back to Home</Link>
      </header>
      
      <div className="content-layout">
        <aside className="form-sidebar">
          <div className="card form-card">
            <h2>Create Shipment Request</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Destination City</label>
                <input 
                  type="text" 
                  value={destinationCity} 
                  onChange={e => setDestinationCity(e.target.value)} 
                  required 
                  placeholder="e.g. Nagpur" 
                />
              </div>
              
              <div className="form-group" style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1rem', marginTop: '1rem' }}>
                <label>Add Product to Shipment</label>
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <select 
                    style={{ flex: 2 }} 
                    value={currentProduct} 
                    onChange={e => setCurrentProduct(e.target.value)}
                  >
                    {availableProducts.map(p => (
                      <option key={p._id} value={p._id}>{p.name}</option>
                    ))}
                  </select>
                  <input 
                    style={{ flex: 1 }} 
                    type="number" 
                    placeholder="Qty" 
                    value={currentQty} 
                    onChange={e => setCurrentQty(e.target.value)} 
                  />
                  <button type="button" onClick={handleAddProduct} className="btn-secondary" style={{ padding: '0.5rem' }}>Add</button>
                </div>
              </div>
              
              {productEntries.length > 0 && (
                <div style={{ marginBottom: '1rem', background: 'rgba(0,0,0,0.2)', padding: '0.5rem', borderRadius: '6px' }}>
                  <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#f8fafc', fontSize: '0.9rem' }}>
                    {productEntries.map((pe, idx) => (
                      <li key={idx}>
                        {pe.name}: {pe.quantity} 
                        <span style={{ marginLeft: '10px', color: '#f87171', cursor: 'pointer' }} onClick={() => removeProductEntry(idx)}>✕</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              
              <button type="submit" className="btn-primary" disabled={productEntries.length === 0 || !destinationCity}>Create Shipment</button>
            </form>
          </div>
        </aside>

        <main className="table-main">
          <div className="card table-card">
            <h2>Active Shipments</h2>
            <div className="table-responsive">
              <table>
                <thead>
                  <tr>
                    <th>Destination</th>
                    <th>Products Summary</th>
                    <th>Status</th>
                    <th>Created Date</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {shipments.length === 0 ? (
                    <tr><td colSpan="5" className="text-center">No shipments created</td></tr>
                  ) : (
                    shipments.map(s => (
                      <Fragment key={s._id}>
                        <tr>
                          <td><strong>{s.destinationCity}</strong></td>
                          <td>
                            {s.products.map(p => {
                              const name = p.productId ? p.productId.name : 'Unknown';
                              return `${name}:${p.quantity}`;
                            }).join(', ')}
                          </td>
                          <td><span className="badge" style={{...getBadgeColor(s.status), padding: '0.3rem 0.6rem', borderRadius: '4px', textTransform: 'uppercase', fontSize: '0.8rem', fontWeight: 'bold'}}>{s.status.replace('_', ' ')}</span></td>
                          <td>{new Date(s.createdAt).toLocaleDateString()}</td>
                          <td style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                            {s.status === 'created' && (
                              <button className="btn-secondary" onClick={() => handleOptimize(s._id)}>Optimize</button>
                            )}
                            {s.status === 'optimized' && (
                              <button className="btn-primary" onClick={() => handleAssignDriver(s._id)}>Assign Driver</button>
                            )}
                            {s.status === 'driver_assigned' && (
                              <button className="btn-secondary" style={{borderColor: '#fb923c', color: '#fb923c'}} onClick={() => handleUpdateStatus(s._id, 'in_transit')}>Mark In Transit</button>
                            )}
                            {s.status === 'in_transit' && (
                              <button className="btn-primary" style={{backgroundColor: '#4ade80', color: '#000'}} onClick={() => handleUpdateStatus(s._id, 'delivered')}>Mark Delivered</button>
                            )}
                          </td>
                        </tr>
                        {(activeOptimization?.shipmentId === s._id || activeAssignment?.shipmentId === s._id) && (
                          <tr style={{ backgroundColor: 'rgba(255,255,255,0.02)' }}>
                            <td colSpan="5">
                              <div style={{ padding: '1.5rem', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', margin: '0.5rem 0', display: 'flex', flexWrap: 'wrap', gap: '2rem' }}>
                                
                                {activeOptimization?.shipmentId === s._id && (
                                  <div style={{ flex: '1 1 300px' }}>
                                    <h3 style={{ marginTop: 0, marginBottom: '1rem', color: '#60a5fa' }}>Optimized Allocation Plan</h3>
                                    {activeOptimization.status === 'loading' && <p>Calculating optimal allocation...</p>}
                                    {activeOptimization.status === 'error' && <p style={{ color: '#f87171' }}>{activeOptimization.errorMsg}</p>}
                                    {activeOptimization.status === 'success' && activeOptimization.data.allocations.length === 0 && (
                                      <p>No inventory available to fulfill this shipment.</p>
                                    )}
                                    {activeOptimization.status === 'success' && activeOptimization.data.allocations.length > 0 && (
                                      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                        {activeOptimization.data.allocations.map((alloc, idx) => (
                                          <div key={idx} className="card" style={{ padding: '1rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.05)' }}>
                                            <h4 style={{ margin: '0 0 0.5rem 0' }}>Warehouse: {alloc.warehouse}</h4>
                                            <p style={{ margin: '0 0 1rem 0', fontSize: '0.9rem', opacity: 0.8 }}>Distance: {alloc.distance}</p>
                                            <table style={{ background: 'transparent' }}>
                                              <thead>
                                                <tr>
                                                  <th style={{ padding: '0.5rem' }}>Product</th>
                                                  <th style={{ padding: '0.5rem' }}>Quantity</th>
                                                </tr>
                                              </thead>
                                              <tbody>
                                                {alloc.products.map((p, i) => (
                                                  <tr key={i}>
                                                    <td style={{ padding: '0.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>{p.product}</td>
                                                    <td style={{ padding: '0.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>{p.quantity}</td>
                                                  </tr>
                                                ))}
                                              </tbody>
                                            </table>
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                    
                                    {(activeOptimization.aiStatus) && (
                                      <div className="card" style={{ padding: '1rem', background: 'rgba(59, 130, 246, 0.05)', border: '1px solid rgba(59, 130, 246, 0.4)', marginTop: '1rem' }}>
                                        <h4 style={{ margin: '0 0 0.5rem 0', color: '#60a5fa', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>✨ AI Insight</h4>
                                        {activeOptimization.aiStatus === 'loading' && <p style={{ fontSize: '0.9rem', opacity: 0.8, margin: 0 }}>Analyzing decisions...</p>}
                                        {(activeOptimization.aiStatus === 'success' || activeOptimization.aiStatus === 'error') && (
                                          <p style={{ margin: 0, fontSize: '0.9rem', lineHeight: '1.5', color: '#e2e8f0' }}>{activeOptimization.aiInsight}</p>
                                        )}
                                      </div>
                                    )}
                                    
                                  </div>
                                )}

                                {activeAssignment?.shipmentId === s._id && (
                                  <div style={{ flex: 1, borderLeft: activeOptimization?.shipmentId === s._id ? '1px solid rgba(255,255,255,0.1)' : 'none', paddingLeft: activeOptimization?.shipmentId === s._id ? '2rem' : '0' }}>
                                    <h3 style={{ marginTop: 0, marginBottom: '1rem', color: '#10b981' }}>Assigned Driver</h3>
                                    {activeAssignment.status === 'loading' && <p>Searching for suitable nearby drivers...</p>}
                                    {activeAssignment.status === 'error' && <p style={{ color: '#f87171' }}>{activeAssignment.errorMsg}</p>}
                                    {activeAssignment.status === 'success' && (
                                      <div className="card" style={{ padding: '1rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.05)' }}>
                                        <div style={{ marginBottom: '0.8rem' }}><strong>Name:</strong> {activeAssignment.data.assignedDriver.name}</div>
                                        <div style={{ marginBottom: '0.8rem' }}><strong>Vehicle Type:</strong> <span style={{textTransform: 'capitalize'}}>{activeAssignment.data.assignedDriver.vehicleType}</span></div>
                                        <div style={{ marginBottom: '0.8rem' }}><strong>Capacity:</strong> {activeAssignment.data.assignedDriver.capacity} units</div>
                                        <div style={{ marginBottom: '0.8rem' }}><strong>Pickup node:</strong> {activeAssignment.data.pickupWarehouse}</div>
                                        <div style={{ marginBottom: '0.8rem' }}><strong>Travel Distance:</strong> {activeAssignment.data.estimatedDistance}</div>
                                      </div>
                                    )}
                                  </div>
                                )}
                                
                              </div>
                              
                              {activeOptimization?.shipmentId === s._id && activeOptimization.status === 'success' && activeOptimization.data?.allocations?.length > 0 && (
                                <RouteMap 
                                  allocations={activeOptimization.data.allocations} 
                                  destination={activeOptimization.data.destination} 
                                  destinationCoordinates={activeOptimization.data.destinationCoordinates} 
                                />
                              )}
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Shipments;
