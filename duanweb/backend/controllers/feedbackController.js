const Feedback = require('../models/Feedback');
const Tour = require('../models/Tour');
const Hotel = require('../models/Hotel');
const Combo = require('../models/Combo');

const createFeedback = async (req, res) => {
  try {
    const { productId, productType, rating, comment, userId, username } = req.body;
    
    const feedbackId = await Feedback.create({
      userId,
      username,
      productId,
      productType,
      rating,
      comment
    });

    // cap nhat danh gia trung binh moi san pham
    const avgRating = await Feedback.calculateAverageRating(productId, productType);
    
    if (productType === 'tour') {
      await Tour.update(productId, { averageRating: avgRating });
    } else if (productType === 'hotel') {
      await Hotel.update(productId, { averageRating: avgRating });
    } else if (productType === 'combo') {
      await Combo.update(productId, { averageRating: avgRating });
    }

    res.status(201).json({ message: 'Feedback created successfully', feedbackId });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getFeedbacksByProduct = async (req, res) => {
  try {
    const { productId, productType } = req.params;
    const feedbacks = await Feedback.findByProduct(productId, productType);
    res.json(feedbacks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllFeedbacks = async (req, res) => {
  try {
    const feedbacks = await Feedback.findAll();
    res.json(feedbacks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createFeedback,
  getFeedbacksByProduct,
  getAllFeedbacks
};

