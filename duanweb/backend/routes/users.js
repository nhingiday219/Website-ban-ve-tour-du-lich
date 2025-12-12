const express = require('express');
const admin = require('firebase-admin');
const router = express.Router();
const {
  getMe,
  updateMe,
  getAllUsers,
  getUserById,
  updateUserRole,
  deleteUser
} = require('../controllers/userAdminController');
const User = require('../models/User');

// Middleware to verify Firebase token and attach user info
const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Không có token' });
    }

    const token = authHeader.split('Bearer ')[1];
    const decodedToken = await admin.auth().verifyIdToken(token);

    const userFromDb = await User.findById(decodedToken.uid);

    req.user = {
      userId: decodedToken.uid,
      email: decodedToken.email,
      roleId: userFromDb?.roleId || 'user'
    };

    next();
  } catch (error) {
    console.error('Token verification error:', error);
    res.status(401).json({ message: 'Token không hợp lệ' });
  }
};

router.use(verifyToken);


router.get('/me', getMe);
router.put('/me', updateMe);


router.get('/', getAllUsers);
router.get('/:id', getUserById);
router.patch('/:id/role', updateUserRole);
router.delete('/:id', deleteUser);

module.exports = router;


