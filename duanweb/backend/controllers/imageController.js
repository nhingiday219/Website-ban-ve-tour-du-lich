const Image = require('../models/Image');

const createImage = async (req, res) => {
  try {
    const imageId = await Image.create(req.body);
    res.status(201).json({ message: 'Image created successfully', imageId });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getImagesByProduct = async (req, res) => {
  try {
    const { productId, productType } = req.params;
    const images = await Image.findByProduct(productId, productType);
    res.json(images);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createImage,
  getImagesByProduct
};

