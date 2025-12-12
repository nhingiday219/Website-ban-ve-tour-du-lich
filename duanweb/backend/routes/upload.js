const express = require('express');
const router = express.Router();
const { uploadImages, uploadMiddleware } = require('../controllers/uploadController');
const cloudinary = require('../config/cloudinary');

// Test Cloudinary cấu hình
router.get('/test', async (req, res) => {
  try {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;
    
    const isConfigured = !!(cloudName && apiKey && apiSecret);
    
    if (!isConfigured) {
      return res.json({
        success: false,
        configured: false,
        message: 'Cloudinary chưa được cấu hình',
        instructions: 'Vui lòng thêm CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, và CLOUDINARY_API_SECRET vào file .env'
      });
    }
    
    // Test Cloudinary nhan ket noi
    try {
      const result = await cloudinary.api.ping();
      res.json({
        success: true,
        configured: true,
        cloudName: cloudName,
        message: 'Cloudinary đã được cấu hình và kết nối thành công',
        status: result.status || 'connected'
      });
    } catch (error) {
      res.json({
        success: false,
        configured: true,
        cloudName: cloudName,
        message: 'Cloudinary đã được cấu hình nhưng không thể kết nối',
        error: error.message
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.post('/', uploadMiddleware, uploadImages);

module.exports = router;

