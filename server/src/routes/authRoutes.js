const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { register, login, logout, me } = require('../controllers/authController');

const router = express.Router();

router.post(
  '/register',
  [
    body('name').trim().isLength({ min: 2 }).withMessage('Name is required.'),
    body('phone').matches(/^[6-9]\d{9}$/).withMessage('Enter a valid 10-digit mobile number.'),
    body('email').optional({ checkFalsy: true }).isEmail().withMessage('Enter a valid email.'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters.'),
    body('totalLandAcres').optional().isFloat({ min: 0 }).withMessage('Land must be 0 or more.')
  ],
  validate,
  register
);

router.post(
  '/login',
  [
    body('phone').matches(/^[6-9]\d{9}$/).withMessage('Enter a valid 10-digit mobile number.'),
    body('password').notEmpty().withMessage('Password is required.')
  ],
  validate,
  login
);

router.post('/logout', protect, logout);
router.get('/me', protect, me);

module.exports = router;
