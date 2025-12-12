const express = require('express');
const router = express.Router();
const {
  createImage,
  getImagesByProduct
} = require('../controllers/imageController');

router.post('/', createImage);
router.get('/:productId/:productType', getImagesByProduct);

module.exports = router;

