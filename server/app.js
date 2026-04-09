const path = require("path");
require("dotenv").config({
  path: path.join(__dirname, ".env")
});

console.log("ACTUAL ENV KEY:", process.env.ORS_API_KEY);
console.log("ENV LENGTH:", process.env.ORS_API_KEY?.length);

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Database connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.error('MongoDB Connection Error:', err));

// Routes
app.get('/api/test', (req, res) => {
  res.json({ message: 'IntelliChain API working' });
});

// Dev routes
const devRoutes = require('./routes/devRoutes');
app.use('/api/dev', devRoutes);

// Setup routes
const warehouseRoutes = require('./routes/warehouseRoutes');
const driverRoutes = require('./routes/driverRoutes');
const companyRoutes = require('./routes/companyRoutes');
const productRoutes = require('./routes/productRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');
const shipmentRoutes = require('./routes/shipmentRoutes');
const locationRoutes = require('./routes/locationRoutes');
const optimizationRoutes = require('./routes/optimizationRoutes');
const driverAssignmentRoutes = require('./routes/driverAssignmentRoutes');
const aiRoutes = require('./routes/aiRoutes');

app.use('/api/warehouses', warehouseRoutes);
app.use('/api/drivers', driverRoutes);
app.use('/api/company', companyRoutes);
app.use('/api/products', productRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/shipments', shipmentRoutes);
app.use('/api/location', locationRoutes);
app.use('/api/optimize', optimizationRoutes);
app.use('/api/assign-driver', driverAssignmentRoutes);
app.use('/api/ai', aiRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
