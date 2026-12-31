const MandiPrice = require('../models/market/MandiPrice');
const Listing = require('../models/market/Listing');
const Farm = require('../models/farm/Farm');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { fetchGovMandiPrices } = require('../services/mandiGovService');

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



function savedToLiveShape(doc) {
  return {
    state: doc.state,
    district: doc.district,
    market: doc.market,
    commodity: doc.commodity,
    variety: doc.variety,
    grade: doc.grade,
    arrivalDate: doc.arrivalDate,
    minPrice: doc.minPricePerQuintal,
    maxPrice: doc.maxPricePerQuintal,
    modalPrice: doc.modalPricePerQuintal
  };
}

async function persistGovPrices(prices, source) {
  if (!prices.length) return;
  const ops = prices.map((p) => ({
    updateOne: {
      filter: { commodity: p.commodity, market: p.market, state: p.state, arrivalDate: p.arrivalDate },
      update: {
        $set: {
          commodity: p.commodity,
          market: p.market,
          district: p.district,
          state: p.state,
          variety: p.variety,
          grade: p.grade,
          minPricePerQuintal: p.minPrice ?? p.modalPrice,
          maxPricePerQuintal: p.maxPrice ?? p.modalPrice,
          modalPricePerQuintal: p.modalPrice,
          arrivalDate: p.arrivalDate,
          source
        }
      },
      upsert: true
    }
  }));
  await MandiPrice.bulkWrite(ops, { ordered: false });
}

// Shared loader: government API first, saved market_db records as fallback.
async function loadLivePrices({ state, commodity, limit, force }) {
  try {
    const { prices, fetchedAt, source, attribution } = await fetchGovMandiPrices({ state, commodity, limit, force });
    if (prices.length) {
      persistGovPrices(prices, source).catch((err) =>
        console.error('Failed to save gov mandi prices:', err.message)
      );
      return { source, attribution, updatedAt: new Date(fetchedAt), prices };
    }
    throw Object.assign(new Error('No records returned for this filter.'), { code: 'EMPTY' });
  } catch (err) {
    const filter = {};
    if (state) filter.state = state;
    if (commodity) filter.commodity = new RegExp(commodity, 'i');
    const saved = await MandiPrice.find(filter)
      .sort({ arrivalDate: -1 })
      .limit(Math.min(Math.max(parseInt(limit, 10) || 100, 1), 500));
    return {
      source: 'saved',
      updatedAt: saved[0]?.arrivalDate || null,
      prices: saved.map(savedToLiveShape),
      message:
        'Government API se abhi rates nahi mil paaye, isliye saved rates dikha rahe hain.'
    };
  }
}

const livePrices = asyncHandler(async (req, res) => {
  const { state = 'Uttar Pradesh', commodity, limit = 100, refresh } = req.query;
  const result = await loadLivePrices({
    state,
    commodity,
    limit,
    force: refresh === '1' || refresh === 'true'
  });
  res.json({
    success: true,
    source: result.source,
    ...(result.attribution ? { attribution: result.attribution } : {}),
    updatedAt: result.updatedAt,
    count: result.prices.length,
    ...(result.message ? { message: result.message } : {}),
    prices: result.prices
  });
});

const livePricesSummary = asyncHandler(async (req, res) => {
  const { state = 'Uttar Pradesh', refresh } = req.query;
  const result = await loadLivePrices({
    state,
    limit: 500,
    force: refresh === '1' || refresh === 'true'
  });
  const byCommodity = new Map();
  result.prices.forEach((p) => {
    if (p.modalPrice === null || p.modalPrice === undefined) return;
    const entry = byCommodity.get(p.commodity) || {
      commodity: p.commodity,
      markets: 0,
      modalTotal: 0,
      minPrice: Infinity,
      maxPrice: -Infinity
    };
    entry.markets += 1;
    entry.modalTotal += p.modalPrice;
    if (p.minPrice !== null && p.minPrice !== undefined) entry.minPrice = Math.min(entry.minPrice, p.minPrice);
    if (p.maxPrice !== null && p.maxPrice !== undefined) entry.maxPrice = Math.max(entry.maxPrice, p.maxPrice);
    byCommodity.set(p.commodity, entry);
  });
  const summary = [...byCommodity.values()]
    .map((e) => ({
      commodity: e.commodity,
      markets: e.markets,
      avgModalPrice: Math.round(e.modalTotal / e.markets),
      minPrice: e.minPrice === Infinity ? null : e.minPrice,
      maxPrice: e.maxPrice === -Infinity ? null : e.maxPrice
    }))
    .sort((a, b) => b.avgModalPrice - a.avgModalPrice);
  res.json({
    success: true,
    source: result.source,
    ...(result.attribution ? { attribution: result.attribution } : {}),
    updatedAt: result.updatedAt,
    state,
    count: summary.length,
    ...(result.message ? { message: result.message } : {}),
    summary
  });
});

module.exports = { listPrices, livePrices, livePricesSummary, createPrice, listListings, createListing, updateListing, deleteListing };
