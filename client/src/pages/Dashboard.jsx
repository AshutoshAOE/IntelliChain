import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState({
    metrics: { warehouses: 0, drivers: 0, shipments: 0, activeDeliveries: 0, completedDeliveries: 0 },
    pieData: [],
    barData: [],
    recentShipments: []
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const [whRes, drvRes, shpRes] = await Promise.all([
          axios.get('http://localhost:5000/api/warehouses'),
          axios.get('http://localhost:5000/api/drivers'),
          axios.get('http://localhost:5000/api/shipments')
        ]);

        const warehouses = whRes.data || [];
        
        // Fetch inventory across all warehouses
        const inventoryPromises = warehouses.map(w => axios.get(`http://localhost:5000/api/inventory/${w._id}`));
        const inventoryResponses = await Promise.all(inventoryPromises);
        
        // Flatten and sum quantities
        const inventoryAggregate = {};
        inventoryResponses.forEach(res => {
          res.data.forEach(item => {
            if (!inventoryAggregate[item.productName]) {
              inventoryAggregate[item.productName] = 0;
            }
            inventoryAggregate[item.productName] += item.quantity;
          });
        });
        
        const barData = Object.keys(inventoryAggregate).map(name => ({
          name,
          quantity: inventoryAggregate[name]
        }));

        const shipmentsData = shpRes.data || [];
        const activeDeliveriesCount = shipmentsData.filter(s => s.status !== 'delivered').length;
        const completedDeliveriesCount = shipmentsData.filter(s => s.status === 'delivered').length;
        
        // Pie chart calculations
        const STATUS_COLORS = {
          'created': '#94a3b8', 
          'optimized': '#3b82f6', 
          'driver_assigned': '#8b5cf6', 
          'in_transit': '#f59e0b', 
          'delivered': '#10b981'
        };
        const statusCounts = {};
        shipmentsData.forEach(s => {
          const st = s.status || 'created';
          statusCounts[st] = (statusCounts[st] || 0) + 1;
        });
        
        const pieData = Object.keys(statusCounts).map(status => ({
          name: status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()),
          value: statusCounts[status],
          color: STATUS_COLORS[status] || '#94a3b8'
        }));
        
        // Recent shipments (last 5)
        const recentShipments = [...shipmentsData]
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 5);

        setDashboardData({
          metrics: {
            warehouses: warehouses.length,
            drivers: drvRes.data.length || 0,
            shipments: shipmentsData.length,
            activeDeliveries: activeDeliveriesCount,
            completedDeliveries: completedDeliveriesCount
          },
          pieData,
          barData,
          recentShipments
        });

      } catch (err) {
        console.error('Error fetching dashboard metrics', err);
      } finally {
        setLoading(false);
      }
    };

    fetchMetrics();
  }, []);

  // Custom tooltips
  const CustomPieTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', padding: '0.5rem 1rem', borderRadius: '4px' }}>
          <p style={{ margin: 0 }}>{`${payload[0].name}: ${payload[0].value}`}</p>
        </div>
      );
    }
    return null;
  };

  const CustomBarTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', padding: '0.5rem 1rem', borderRadius: '4px' }}>
          <p style={{ margin: 0, fontWeight: 'bold' }}>{label}</p>
          <p style={{ margin: 0, color: '#60a5fa' }}>{`Quantity: ${payload[0].value}`}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>Dashboard summary</h1>
      </header>

      {loading ? (
        <div style={{ color: 'var(--text-muted)' }}>Loading metrics framework...</div>
      ) : (
        <>
          {/* Top Metrics Cards */}
          <div className="cards-grid" style={{ marginBottom: '2rem' }}>
            <div className="card">
              <h3 style={{ margin: '0 0 1rem 0', color: 'var(--text-muted)', fontWeight: 500 }}>Total Shipments</h3>
              <div style={{ fontSize: '2.5rem', fontWeight: 700 }}>{dashboardData.metrics.shipments}</div>
            </div>

            <div className="card" style={{ border: '1px solid rgba(59, 130, 246, 0.5)' }}>
              <h3 style={{ margin: '0 0 1rem 0', color: '#60a5fa', fontWeight: 500 }}>Active Deliveries</h3>
              <div style={{ fontSize: '2.5rem', fontWeight: 700, color: '#60a5fa' }}>{dashboardData.metrics.activeDeliveries}</div>
            </div>

            <div className="card" style={{ border: '1px solid rgba(16, 185, 129, 0.5)' }}>
              <h3 style={{ margin: '0 0 1rem 0', color: '#34d399', fontWeight: 500 }}>Completed Deliveries</h3>
              <div style={{ fontSize: '2.5rem', fontWeight: 700, color: '#34d399' }}>{dashboardData.metrics.completedDeliveries}</div>
            </div>

            <div className="card">
              <h3 style={{ margin: '0 0 1rem 0', color: 'var(--text-muted)', fontWeight: 500 }}>Global Resources</h3>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: '1.8rem', fontWeight: 700 }}>{dashboardData.metrics.warehouses}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Warehouses</div>
                </div>
                <div>
                  <div style={{ fontSize: '1.8rem', fontWeight: 700 }}>{dashboardData.metrics.drivers}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Drivers</div>
                </div>
              </div>
            </div>
          </div>

          {/* Charts Row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
            <div className="card">
              <h3 style={{ margin: '0 0 1rem 0', fontWeight: 500 }}>Shipment Status Distribution</h3>
              <div style={{ height: '300px', width: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={dashboardData.pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {dashboardData.pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomPieTooltip />} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card">
              <h3 style={{ margin: '0 0 1rem 0', fontWeight: 500 }}>Global Inventory Overview</h3>
              <div style={{ height: '300px', width: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dashboardData.barData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                    <XAxis dataKey="name" stroke="#cbd5e1" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#cbd5e1" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip content={<CustomBarTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
                    <Bar dataKey="quantity" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Recent Shipments List Row */}
          <div className="card">
            <h3 style={{ margin: '0 0 1rem 0', fontWeight: 500 }}>Recent Shipments</h3>
            <div className="table-responsive">
              <table>
                <thead>
                  <tr>
                    <th>Destination City</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {dashboardData.recentShipments.length === 0 ? (
                    <tr><td colSpan="4" className="text-center">No recent shipments</td></tr>
                  ) : (
                    dashboardData.recentShipments.map(s => (
                      <tr key={s._id}>
                        <td><strong>{s.destinationCity}</strong></td>
                        <td>
                          <span className={`badge`} style={{ 
                            backgroundColor: dashboardData.pieData.find(p => p.name === s.status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()))?.color || '#94a3b8',
                            color: '#fff'
                          }}>
                            {s.status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                          </span>
                        </td>
                        <td>{new Date(s.createdAt).toLocaleDateString()}</td>
                        <td>
                          <Link to="/shipments" className="btn-secondary" style={{ padding: '0.2rem 0.8rem', fontSize: '0.8rem' }}>View</Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
