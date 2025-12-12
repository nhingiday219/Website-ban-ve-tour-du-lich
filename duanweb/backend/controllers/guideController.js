const Guide = require('../models/Guide');

const getAllGuides = async (req, res) => {
  try {
    const guides = await Guide.findAll();
    res.json(guides);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getGuideById = async (req, res) => {
  try {
    const guide = await Guide.findById(req.params.id);
    if (!guide) {
      return res.status(404).json({ message: 'Guide not found' });
    }
    res.json(guide);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createGuide = async (req, res) => {
  try {
    const guideId = await Guide.create(req.body);
    res.status(201).json({ message: 'Guide created successfully', guideId });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateGuide = async (req, res) => {
  try {
    await Guide.update(req.params.id, req.body);
    res.json({ message: 'Guide updated successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteGuide = async (req, res) => {
  try {
    await Guide.delete(req.params.id);
    res.json({ message: 'Guide deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllGuides,
  getGuideById,
  createGuide,
  updateGuide,
  deleteGuide
};

