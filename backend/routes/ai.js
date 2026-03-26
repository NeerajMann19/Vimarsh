const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');

const AI_SERVICE_URL = 'http://localhost:5001';

// Helper function to call AI service
const callAI = async (endpoint, data) => {
  const response = await fetch(`${AI_SERVICE_URL}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return response.json();
};

// @route POST /api/ai/predict-grade
router.post('/predict-grade', protect, async (req, res) => {
  try {
    const result = await callAI('/predict-grade', req.body);
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'AI service error', error: error.message });
  }
});

// @route POST /api/ai/predict-attendance
router.post('/predict-attendance', protect, async (req, res) => {
  try {
    const result = await callAI('/predict-attendance', req.body);
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'AI service error', error: error.message });
  }
});

// @route POST /api/ai/detect-atrisk
router.post('/detect-atrisk', protect, async (req, res) => {
  try {
    const result = await callAI('/detect-atrisk', req.body);
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'AI service error', error: error.message });
  }
});

// @route POST /api/ai/cluster-students
router.post('/cluster-students', protect, async (req, res) => {
  try {
    const result = await callAI('/cluster-students', req.body);
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'AI service error', error: error.message });
  }
});

// @route POST /api/ai/generate-suggestion
router.post('/generate-suggestion', protect, async (req, res) => {
  try {
    const result = await callAI('/generate-suggestion', req.body);
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'AI service error', error: error.message });
  }
});

module.exports = router;