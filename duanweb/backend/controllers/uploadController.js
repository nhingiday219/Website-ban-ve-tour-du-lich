const multer = require('multer');
const cloudinary = require('../config/cloudinary');
const { Readable } = require('stream');


const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // chi nhan anh
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Chỉ chấp nhận file ảnh'));
    }
  }
}).array('images', 10); // nhan 10 anh toi da


const bufferToStream = (buffer) => {
  const stream = new Readable();
  stream.push(buffer);
  stream.push(null);
  return stream;
};

// tai anh len Cloudinary
const uploadToCloudinary = (file, folder) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: folder || 'products',
        resource_type: 'auto',
        allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
        transformation: [
          { quality: 'auto' },
          { fetch_format: 'auto' }
        ]
      },
      (error, result) => {
        if (error) {
          console.error('Cloudinary upload error:', error);
          reject(error);
        } else {
          console.log(`Uploaded to Cloudinary: ${result.secure_url}`);
          resolve(result.secure_url);
        }
      }
    );

    
    bufferToStream(file.buffer).pipe(uploadStream);
  });
};

const uploadImages = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'Không có file nào được upload' });
    }

    // kiem tra cau hinh Cloudinary
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      return res.status(500).json({ 
        message: 'Cloudinary chưa được cấu hình. Vui lòng kiểm tra file .env' 
      });
    }

    const folder = req.body.folder || 'products';
    const uploadedUrls = [];

    // tai từng anh len
    for (const file of req.files) {
      try {
        console.log(`Uploading ${file.originalname} to Cloudinary...`);
        const url = await uploadToCloudinary(file, folder);
        uploadedUrls.push(url);
      } catch (error) {
        console.error(`Error uploading ${file.originalname}:`, error);
        return res.status(500).json({ 
          message: `Lỗi upload ảnh ${file.originalname}: ${error.message}` 
        });
      }
    }

    res.json({ 
      message: 'Upload thành công', 
      urls: uploadedUrls,
      count: uploadedUrls.length
    });
  } catch (error) {
    console.error('Upload controller error:', error);
    res.status(500).json({ message: error.message || 'Lỗi upload ảnh' });
  }
};

// middleware xu ly tai anh len
const uploadMiddleware = (req, res, next) => {
  upload(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({ message: 'File quá lớn (tối đa 10MB)' });
        }
        if (err.code === 'LIMIT_FILE_COUNT') {
          return res.status(400).json({ message: 'Quá nhiều file (tối đa 10 file)' });
        }
      }
      return res.status(400).json({ message: err.message });
    }
    next();
  });
};

module.exports = {
  uploadImages,
  uploadMiddleware
};
