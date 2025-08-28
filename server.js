const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

// Import routes
const phasesRouter = require('./routes/phases');
const opportunitiesRouter = require('./routes/opportunities');
const filesRouter = require('./routes/files');
const webLinksRouter = require('./routes/web-links');

const app = express();
const PORT = process.env.PORT || 4000;

// External service URLs
const SERVICES = {
  ai: process.env.AI_SERVICE_URL || 'http://localhost:4001',
  bim: process.env.BIM_SERVICE_URL || 'http://localhost:4002',
  blockchain: process.env.BLOCKCHAIN_SERVICE_URL || 'http://localhost:4003'
};

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Static files for uploads
app.use('/uploads', express.static('uploads'));

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy',
    service: 'upload-service',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    services: SERVICES
  });
});

// Mount routes
app.use('/api/phases', phasesRouter);
app.use('/api/opportunities', opportunitiesRouter);
app.use('/api/files', filesRouter);
app.use('/api/web-links', webLinksRouter);

// Global error handler
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({ 
    error: 'Internal server error',
    service: 'upload-service',
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ 
    error: 'Endpoint not found',
    service: 'upload-service',
    path: req.originalUrl,
    method: req.method
  });
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🚀 Upload Service running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 Services configured:`);
  console.log(`   AI Service: ${SERVICES.ai}`);
  console.log(`   BIM Service: ${SERVICES.bim}`);
  console.log(`   Blockchain Service: ${SERVICES.blockchain}`);
  console.log(`\n✅ Ready for file uploads and project management!`);
});

module.exports = app;