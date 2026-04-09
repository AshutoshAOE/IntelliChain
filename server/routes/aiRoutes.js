const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');

router.post('/explain-optimization', aiController.explainOptimization);

module.exports = router;
