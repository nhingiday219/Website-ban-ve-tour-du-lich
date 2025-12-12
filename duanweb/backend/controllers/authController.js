const admin = require('firebase-admin');
const User = require('../models/User');


const verify = async (req, res) => {
  try {
    const { token } = req.body;
    
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    
    const decodedToken = await admin.auth().verifyIdToken(token);
    const firebaseUserId = decodedToken.uid;
    const firebaseEmail = decodedToken.email;

    
    let user = await User.findById(firebaseUserId);
    
    
    if (!user) {
      const userData = {
        userId: firebaseUserId,
        email: firebaseEmail,
        username: firebaseEmail?.split('@')[0] || 'User',
        phone: '',
        roleId: 'user',
        lastLoginAt: new Date()
      };
      await User.create(userData);
      user = await User.findById(firebaseUserId);
    } else {
      // Update last login time
      await User.update(firebaseUserId, { lastLoginAt: new Date() });
      user = await User.findById(firebaseUserId);
    }

    res.json({
      message: 'Token verified',
      user
    });
  } catch (error) {
    console.error('Error verifying token:', error);
    res.status(401).json({ message: 'Invalid token' });
  }
};


const createUser = async (req, res) => {
  try {
    const { userId, username, email, phone, fullName, dateOfBirth, roleId = 'user' } = req.body;

    
    if (!userId || !email) {
      return res.status(400).json({ 
        message: 'Missing required fields: userId and email are required' 
      });
    }

    
    const existingUser = await User.findById(userId);
    if (existingUser) {
      const { password, ...userWithoutPassword } = existingUser;
      return res.status(200).json({
        message: 'User already exists',
        user: userWithoutPassword
      });
    }

    
    const createdUserId = await User.create({
      userId,
      username: username || email.split('@')[0],
      fullName: fullName || username || email.split('@')[0],
      email,
      phone: phone || '',
      dateOfBirth: dateOfBirth || null,
      roleId,
      lastLoginAt: new Date()
    });

    const user = await User.findById(createdUserId || userId);
    if (!user) {
      return res.status(500).json({ 
        message: 'Failed to retrieve created user' 
      });
    }

    res.status(201).json({
      message: 'User created successfully',
      user
    });
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({ 
      message: error.message || 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};


const register = async (req, res) => {
  try {
    const { username, email, password, phone, roleId = 'user' } = req.body;

  
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(400).json({ message: 'Email already exists' });
    }


    const userId = await User.create({
      username,
      email,
      phone,
      roleId
    });

    res.status(201).json({
      message: 'User created successfully. Please use Firebase Auth for authentication.',
      user: { userId, username, email, roleId }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const login = async (req, res) => {
  res.status(400).json({ 
    message: 'Please use Firebase Authentication for login' 
  });
};

module.exports = { verify, createUser, register, login };

