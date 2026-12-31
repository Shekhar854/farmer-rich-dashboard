const mongoose = require('mongoose');
const { farmConnection } = require('../../config/db');

const transactionSchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    farmId: { type: mongoose.Schema.Types.ObjectId, index: true },
    cropId: { type: mongoose.Schema.Types.ObjectId, index: true },
    type: { type: String, enum: ['income', 'expense'], required: true, index: true },
    category: {
      type: String,
      enum: [
        'seed', 'fertilizer', 'pesticide', 'labour', 'irrigation', 'transport',
        'equipment', 'crop_sale', 'subsidy', 'other'
      ],
      default: 'other'
    },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    amount: { type: Number, required: true, min: 1 },
    date: { type: Date, default: Date.now, index: true },
    paymentMode: { type: String, enum: ['cash', 'upi', 'bank', 'credit'], default: 'cash' },
    notes: { type: String, trim: true, maxlength: 500 }
  },
  { timestamps: true }
);

module.exports = farmConnection.model('Transaction', transactionSchema);
