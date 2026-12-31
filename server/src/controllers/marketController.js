const MandiPrice = require('../models/market/MandiPrice');
const Listing = require('../models/market/Listing');
const Farm = require('../models/farm/Farm');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const listPrices = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.search) {
    filter.$or = [
      { commodity: new RegExp(req.query.search, 'i') },
      { commodityHindi: new RegExp(req.query.search, 'i') },
      { market: new RegExp(req.query.search, 'i') }
    ];
  }
  const prices = await MandiPrice.find(filter).sort({ arrivalDate: -1 }).limit(100);
  res.json({ success: true, prices });
});

const createPrice = asyncHandler(async (req, res) => {
  const price = await MandiPrice.create({ ...req.body, source: 'Manual entry' });
  res.status(201).json({ success: true, price });
});

const listListings = asyncHandler(async (req, res) => {
  const filter = req.query.mine === 'true'
    ? { sellerId: req.user._id }
    : { status: 'active' };
  const listings = await Listing.find(filter).sort({ createdAt: -1 }).limit(100);
  res.json({ success: true, listings });
});

const createListing = asyncHandler(async (req, res) => {
  const farm = await Farm.findOne({ ownerId: req.user._id });
  const listing = await Listing.create({
    ...req.body,
    sellerId: req.user._id,
    sellerName: req.user.name,
    sellerPhone: req.user.phone,
    village: req.body.village || farm?.village,
    district: req.body.district || farm?.district
  });
  res.status(201).json({ success: true, listing });
});

const updateListing = asyncHandler(async (req, res) => {
  const allowed = ['quantityQuintal', 'expectedPricePerQuintal', 'quality', 'status', 'description'];
  const updates = {};
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });
  const listing = await Listing.findOneAndUpdate(
    { _id: req.params.id, sellerId: req.user._id },
    updates,
    { new: true, runValidators: true }
  );
  if (!listing) throw new ApiError(404, 'Listing not found.');
  res.json({ success: true, listing });
});

const deleteListing = asyncHandler(async (req, res) => {
  const listing = await Listing.findOneAndDelete({ _id: req.params.id, sellerId: req.user._id });
  if (!listing) throw new ApiError(404, 'Listing not found.');
  res.json({ success: true, message: 'Listing deleted.' });
});

module.exports = { listPrices, createPrice, listListings, createListing, updateListing, deleteListing };
