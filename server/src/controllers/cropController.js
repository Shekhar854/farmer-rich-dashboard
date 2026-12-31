const Crop = require('../models/farm/Crop');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { getOrCreateFarm } = require('./farmController');

const listCrops = asyncHandler(async (req, res) => {
  const crops = await Crop.find({ ownerId: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, crops });
});

const createCrop = asyncHandler(async (req, res) => {
  const farm = await getOrCreateFarm(req.user._id);
  const crop = await Crop.create({ ...req.body, ownerId: req.user._id, farmId: farm._id });
  res.status(201).json({ success: true, crop });
});

const updateCrop = asyncHandler(async (req, res) => {
  const crop = await Crop.findOneAndUpdate(
    { _id: req.params.id, ownerId: req.user._id },
    req.body,
    { new: true, runValidators: true }
  );
  if (!crop) throw new ApiError(404, 'Crop not found.');
  res.json({ success: true, crop });
});

const deleteCrop = asyncHandler(async (req, res) => {
  const crop = await Crop.findOneAndDelete({ _id: req.params.id, ownerId: req.user._id });
  if (!crop) throw new ApiError(404, 'Crop not found.');
  res.json({ success: true, message: 'Crop deleted.' });
});

module.exports = { listCrops, createCrop, updateCrop, deleteCrop };
