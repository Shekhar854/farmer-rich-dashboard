const mongoose = require('mongoose');
const { marketConnection } = require('../../config/db');

const mandiPriceSchema = new mongoose.Schema(
  {
    commodity: { type: String, required: true, trim: true, index: true },
    commodityHindi: { type: String, trim: true },
    market: { type: String, required: true, trim: true },
    district: { type: String, trim: true },
    state: { type: String, trim: true, default: 'Uttar Pradesh' },
    variety: { type: String, trim: true },
    grade: { type: String, trim: true },
    minPricePerQuintal: { type: Number, required: true, min: 0 },
    maxPricePerQuintal: { type: Number, required: true, min: 0 },
    modalPricePerQuintal: { type: Number, required: true, min: 0 },
    arrivalDate: { type: Date, default: Date.now, index: true },
    source: { type: String, trim: true, default: 'Demo seed data' }
  },
  { timestamps: true }
);

mandiPriceSchema.index({ commodity: 1, market: 1, arrivalDate: -1 });

module.exports = marketConnection.model('MandiPrice', mandiPriceSchema);
