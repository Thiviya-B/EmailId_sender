const express = require('express');
const db = require('../config/database');
const openaiService = require('../services/openaiService');
const router = express.Router();

// GET /health - Basic health check
router.get('/', async (req, res) => {
  try {
    const health = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      version: process.env.npm_package_version || '1.0.0',
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development'
    };

    res.json(health);
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: error.message
    });
  }
});

// GET /health/detailed - Detailed health check with dependencies
router.get('/detailed', async (req, res) => {
  const health = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || '1.0.0',
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    dependencies: {}
  };

  let allHealthy = true;

  // Check database
  try {
    await db.raw('SELECT 1');
    health.dependencies.database = { status: 'healthy', message: 'Connected' };
  } catch (error) {
    health.dependencies.database = { status: 'unhealthy', message: error.message };
    allHealthy = false;
  }

  // Check OpenAI API
  try {
    const apiStatus = await openaiService.checkApiStatus();
    health.dependencies.openai = apiStatus;
    if (apiStatus.status !== 'active') {
      allHealthy = false;
    }
  } catch (error) {
    health.dependencies.openai = { status: 'unhealthy', message: error.message };
    allHealthy = false;
  }

  // Check file system (uploads directory)
  try {
    const fs = require('fs');
    const path = require('path');
    const uploadsDir = path.join(__dirname, '../../uploads');
    
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    
    // Test write/read
    const testFile = path.join(uploadsDir, '.health-check');
    fs.writeFileSync(testFile, 'test');
    fs.readFileSync(testFile);
    fs.unlinkSync(testFile);
    
    health.dependencies.filesystem = { status: 'healthy', message: 'Read/write access confirmed' };
  } catch (error) {
    health.dependencies.filesystem = { status: 'unhealthy', message: error.message };
    allHealthy = false;
  }

  health.status = allHealthy ? 'healthy' : 'unhealthy';
  
  res.status(allHealthy ? 200 : 503).json(health);
});

module.exports = router;