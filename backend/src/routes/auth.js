const express = require('express');
const router = express.Router();
const { register, login, getProfile, updatePassword, updateProfile } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { authValidators } = require('../middleware/validators');

router.post('/register', authValidators.register, register);
router.post('/login', authValidators.login, login);
router.get('/profile', authenticate, getProfile);
router.put('/profile', authenticate, updateProfile);
router.put('/password', authenticate, authValidators.updatePassword, updatePassword);

module.exports = router;
