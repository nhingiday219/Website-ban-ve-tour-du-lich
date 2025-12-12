const express = require('express');
const router = express.Router();
const { verify, createUser, register, login } = require('../controllers/authController');


router.post('/verify', verify);
router.post('/create-user', createUser);


router.post('/register', register);
router.post('/login', login);

module.exports = router;

