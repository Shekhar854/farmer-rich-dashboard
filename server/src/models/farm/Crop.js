const mongoose = require('mongoose');
const { farmConnection } = require('../../config/db');

const cropSchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    farmId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    cropName: { type: String, required: true, trim: true, maxlength: 80 },
    season: { type: String, enum: ['kharif', 'rabi', 'zaid'], required: true },
    areaAcres: { type: Number, required: true, min: 0.01 },
    sowingDate: { type: Date },
    expectedHarvestDate: { type: Date },
    expectedYieldQuintal: { type: Number, min: 0, default: 0 },
    status: {
      type: String,
      enum: ['planned', 'sown', 'growing', 'ready', 'harvested', 'sold'],
      default: 'planned'
    },
    notes: { type: String, trim: true, maxlength: 500 }
  },
  { timestamps: true }
);

module.exports = farmConnection.model('Crop', cropSchema);
