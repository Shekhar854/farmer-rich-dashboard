const Transaction = require('../models/farm/Transaction');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { getOrCreateFarm } = require('./farmController');

const listTransactions = asyncHandler(async (req, res) => {
  const filter = { ownerId: req.user._id };
  if (req.query.type) filter.type = req.query.type;
  const transactions = await Transaction.find(filter).sort({ date: -1 }).limit(200);
  res.json({ success: true, transactions });
});

const createTransaction = asyncHandler(async (req, res) => {
  const farm = await getOrCreateFarm(req.user._id);
  const transaction = await Transaction.create({
    ...req.body,
    ownerId: req.user._id,
    farmId: farm._id
  });
  res.status(201).json({ success: true, transaction });
});

const deleteTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findOneAndDelete({
    _id: req.params.id,
    ownerId: req.user._id
  });
  if (!transaction) throw new ApiError(404, 'Transaction not found.');
  res.json({ success: true, message: 'Transaction deleted.' });
});

module.exports = { listTransactions, createTransaction, deleteTransaction };
