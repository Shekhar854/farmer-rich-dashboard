const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const {
  listTransactions,
  createTransaction,
  deleteTransaction
} = require('../controllers/transactionController');

const router = express.Router();
router.use(protect);

router.get('/', listTransactions);
router.post(
  '/',
  [
    body('type').isIn(['income', 'expense']).withMessage('Choose income or expense.'),
    body('title').trim().notEmpty().withMessage('Title is required.'),
    body('amount').isFloat({ min: 1 }).withMessage('Amount must be at least ₹1.')
  ],
  validate,
  createTransaction
);
router.delete('/:id', deleteTransaction);

module.exports = router;
