const express = require('express');
const router = express.Router();
const {
  createFeedback,
  getFeedbacksByProduct,
  getAllFeedbacks
} = require('../controllers/feedbackController');

router.post('/', createFeedback);
router.get('/product/:productId/:productType', getFeedbacksByProduct);
router.get('/', getAllFeedbacks);

module.exports = router;

