import React, { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';

const Layout = () => {
  const [collapsed, setCollapsed] = useState(false);

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: '📊' },
    { name: 'Shipments', path: '/shipments', icon: '🚚' },
    { name: 'Warehouses', path: '/warehouses', icon: '🏢' },
    { name: 'Inventory', path: '/inventory', icon: '📦' },
    { name: 'Drivers', path: '/drivers', icon: '👷' },
    { name: 'Setup', path: '/setup', icon: '⚙️' }
  ];

  return (
    <div className="layout-container">
      <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          {!collapsed && <h2>IntelliChain</h2>}
          <button 
            onClick={() => setCollapsed(!collapsed)}
            style={{ background: 'transparent', border: 'none', color: '#f8fafc', cursor: 'pointer', fontSize: '1.2rem' }}
          >
            ☰
          </button>
        </div>
        
        <nav className="sidebar-menu">
          {menuItems.map((item, idx) => (
            <NavLink 
              key={idx} 
              to={item.path} 
              className={({isActive}) => `menu-item ${isActive ? 'active' : ''}`}
              title={collapsed ? item.name : ''}
            >
              <span style={{ fontSize: '1.2rem' }}>{item.icon}</span>
              {!collapsed && <span>{item.name}</span>}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="main-content">
        <header className="top-navbar">
          <div style={{color: 'var(--text-muted)', fontWeight: 500}}>
             IntelliChain Operations
          </div>
          <div className="user-profile">
            <span style={{color: 'var(--text-main)', fontWeight: 600}}>System Company</span>
            <span className="user-badge">Admin</span>
          </div>
        </header>

        <main className="page-wrapper">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
