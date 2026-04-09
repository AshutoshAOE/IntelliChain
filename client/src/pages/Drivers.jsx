import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Drivers = () => {
  const [drivers, setDrivers] = useState([]);
  const [formData, setFormData] = useState({ 
    name: '', vehicleType: 'van', capacity: '', homeCity: '', status: 'available' 
  });

  const fetchDrivers = () => {
    axios.get('http://localhost:5000/api/drivers')
      .then(response => setDrivers(response.data))
      .catch(error => console.error('Error fetching drivers:', error));
  };

  useEffect(() => {
    fetchDrivers();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    axios.post('http://localhost:5000/api/drivers', {
      ...formData,
      capacity: Number(formData.capacity)
    })
      .then(() => {
        setFormData({ name: '', vehicleType: 'van', capacity: '', homeCity: '', status: 'available' });
        fetchDrivers();
      })
      .catch(error => console.error('Error adding driver:', error));
  };

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>Manage Drivers</h1>
        <Link to="/setup" className="btn-secondary">Back to Setup</Link>
      </header>
      
      <div className="content-layout">
        <aside className="form-sidebar">
          <div className="card form-card">
            <h2>Add Driver</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Driver Name</label>
                <input type="text" name="name" value={formData.name} onChange={handleChange} required placeholder="e.g. Karan Patel" />
              </div>
              <div className="form-group">
                <label>Vehicle Type</label>
                <select name="vehicleType" value={formData.vehicleType} onChange={handleChange}>
                  <option value="bike">Bike</option>
                  <option value="van">Van</option>
                  <option value="truck">Truck</option>
                </select>
              </div>
              <div className="form-group">
                <label>Capacity</label>
                <input type="number" name="capacity" value={formData.capacity} onChange={handleChange} required placeholder="e.g. 280" />
              </div>
              <div className="form-group">
                <label>Home City</label>
                <input type="text" name="homeCity" value={formData.homeCity} onChange={handleChange} required placeholder="e.g. Bangalore" />
              </div>
              <div className="form-group">
                <label>Status</label>
                <select name="status" value={formData.status} onChange={handleChange}>
                  <option value="available">Available</option>
                  <option value="busy">Busy</option>
                  <option value="offline">Offline</option>
                </select>
              </div>
              <button type="submit" className="btn-primary">Add Driver</button>
            </form>
          </div>
        </aside>
        
        <main className="table-main">
          <div className="card table-card">
            <h2>Existing Drivers</h2>
            <div className="table-responsive">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Vehicle Type</th>
                    <th>Capacity</th>
                    <th>Home City</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {drivers.length === 0 ? (
                    <tr><td colSpan="5" className="text-center">No drivers found</td></tr>
                  ) : (
                    drivers.map(d => (
                      <tr key={d._id}>
                        <td>{d.name}</td>
                        <td className="capitalize">{d.vehicleType}</td>
                        <td>{d.capacity}</td>
                        <td>{d.homeCity}</td>
                        <td><span className={`badge ${d.status}`}>{d.status}</span></td>
                      </tr>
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

export default Drivers;
