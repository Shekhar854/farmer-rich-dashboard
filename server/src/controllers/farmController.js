const Farm = require('../models/farm/Farm');
const Crop = require('../models/farm/Crop');
const Transaction = require('../models/farm/Transaction');
const Listing = require('../models/market/Listing');
const MandiPrice = require('../models/market/MandiPrice');
const asyncHandler = require('../utils/asyncHandler');

async function getOrCreateFarm(userId) {
  let farm = await Farm.findOne({ ownerId: userId });
  if (!farm) farm = await Farm.create({ ownerId: userId });
  return farm;
}

const getFarm = asyncHandler(async (req, res) => {
  const farm = await getOrCreateFarm(req.user._id);
  res.json({ success: true, farm });
});

const updateFarm = asyncHandler(async (req, res) => {
  const allowed = ['farmName', 'village', 'district', 'state', 'totalLandAcres', 'soilType', 'irrigationType'];
  const updates = {};
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  const farm = await Farm.findOneAndUpdate(
    { ownerId: req.user._id },
    updates,
    { new: true, upsert: true, runValidators: true }
  );
  res.json({ success: true, farm });
});

const dashboardSummary = asyncHandler(async (req, res) => {
  const ownerId = req.user._id;
  const farm = await getOrCreateFarm(ownerId);

  const [totals, cropCount, activeCropCount, listingCount, recentTransactions, topPrices, monthly] =
    await Promise.all([
      Transaction.aggregate([
        { $match: { ownerId } },
        { $group: { _id: '$type', total: { $sum: '$amount' } } }
      ]),
      Crop.countDocuments({ ownerId }),
      Crop.countDocuments({ ownerId, status: { $in: ['sown', 'growing', 'ready'] } }),
      Listing.countDocuments({ sellerId: ownerId, status: 'active' }),
      Transaction.find({ ownerId }).sort({ date: -1 }).limit(5),
      MandiPrice.find({}).sort({ arrivalDate: -1, modalPricePerQuintal: -1 }).limit(5),
      Transaction.aggregate([
        { $match: { ownerId } },
        {
          $group: {
            _id: { month: { $month: '$date' }, type: '$type' },
            total: { $sum: '$amount' }
          }
        },
        { $sort: { '_id.month': 1 } }
      ])
    ]);

  const income = totals.find((item) => item._id === 'income')?.total || 0;
  const expense = totals.find((item) => item._id === 'expense')?.total || 0;

  res.json({
    success: true,
    summary: {
      farm,
      income,
      expense,
      profit: income - expense,
      cropCount,
      activeCropCount,
      activeListingCount: listingCount,
      recentTransactions,
      topPrices,
      monthly
    }
  });
});

module.exports = { getFarm, updateFarm, dashboardSummary, getOrCreateFarm };
