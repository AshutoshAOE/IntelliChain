const aiService = require('../services/aiService');

exports.explainOptimization = async (req, res) => {
  try {
    const optimizationResult = req.body;
    
    if (!optimizationResult) {
      return res.status(400).json({ message: 'Optimization result payload missing' });
    }
    
    const insight = await aiService.generateOptimizationInsight(optimizationResult);
    
    res.json({ insight });
  } catch (error) {
    res.status(500).json({ message: 'Error generating AI insight', error: error.message });
  }
};
