const mongoose = require('mongoose');
const { farmConnection } = require('../../config/db');

const farmSchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, required: true, unique: true, index: true },
    farmName: { type: String, trim: true, maxlength: 100, default: 'Mera Khet / My Farm' },
    village: { type: String, trim: true, maxlength: 100 },
    district: { type: String, trim: true, maxlength: 100 },
    state: { type: String, trim: true, maxlength: 100, default: 'Uttar Pradesh' },
    totalLandAcres: { type: Number, min: 0, default: 0 },
    soilType: {
      type: String,
      enum: ['alluvial', 'black', 'red', 'sandy', 'clay', 'loamy', 'other'],
      default: 'loamy'
    },
    irrigationType: {
      type: String,
      enum: ['rainfed', 'canal', 'borewell', 'drip', 'sprinkler', 'other'],
      default: 'borewell'
    }
  },
  { timestamps: true }
);

module.exports = farmConnection.model('Farm', farmSchema);
