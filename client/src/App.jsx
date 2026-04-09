import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Home from './pages/Home';
import Setup from './pages/Setup';
import Warehouses from './pages/Warehouses';
import Drivers from './pages/Drivers';
import Inventory from './pages/Inventory';
import Shipments from './pages/Shipments';
import './App.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="home" element={<Home />} />
          <Route path="setup" element={<Setup />} />
          <Route path="warehouses" element={<Warehouses />} />
          <Route path="drivers" element={<Drivers />} />
          <Route path="inventory" element={<Inventory />} />
          <Route path="shipments" element={<Shipments />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
