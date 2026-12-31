const mongoose = require('mongoose');
const { marketConnection } = require('../../config/db');

const listingSchema = new mongoose.Schema(
  {
    sellerId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    sellerName: { type: String, required: true, trim: true },
    sellerPhone: { type: String, required: true, trim: true },
    cropName: { type: String, required: true, trim: true, maxlength: 80, index: true },
    quantityQuintal: { type: Number, required: true, min: 0.01 },
    expectedPricePerQuintal: { type: Number, required: true, min: 1 },
    village: { type: String, trim: true, maxlength: 100 },
    district: { type: String, trim: true, maxlength: 100 },
    quality: { type: String, enum: ['premium', 'good', 'average'], default: 'good' },
    status: { type: String, enum: ['active', 'sold', 'paused'], default: 'active', index: true },
    description: { type: String, trim: true, maxlength: 500 }
  },
  { timestamps: true }
);

module.exports = marketConnection.model('Listing', listingSchema);
