require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });

const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const { waitForDatabases } = require('../config/db');
const User = require('../models/auth/User');
const Farm = require('../models/farm/Farm');
const Crop = require('../models/farm/Crop');
const Transaction = require('../models/farm/Transaction');
const MandiPrice = require('../models/market/MandiPrice');
const Listing = require('../models/market/Listing');

const DEMO_PHONE = '9876543210';
const DEMO_PASSWORD = 'demo123';

const prices = [
  ['Wheat', 'गेहूं', 'Greater Noida Mandi', 2250, 2450, 2375],
  ['Paddy', 'धान', 'Greater Noida Mandi', 2100, 2320, 2240],
  ['Maize', 'मक्का', 'Dadri Mandi', 1980, 2200, 2090],
  ['Mustard', 'सरसों', 'Dadri Mandi', 5200, 5650, 5450],
  ['Potato', 'आलू', 'Agra Mandi', 1150, 1450, 1320],
  ['Onion', 'प्याज', 'Delhi Azadpur Mandi', 1600, 2100, 1880],
  ['Tomato', 'टमाटर', 'Delhi Azadpur Mandi', 900, 1500, 1200],
  ['Soybean', 'सोयाबीन', 'Indore Mandi', 4300, 4750, 4580],
  ['Sugarcane', 'गन्ना', 'Meerut Mandi', 340, 380, 365],
  ['Bajra', 'बाजरा', 'Aligarh Mandi', 2350, 2600, 2480]
];

async function seed() {
  await waitForDatabases();

  let user = await User.findOne({ phone: DEMO_PHONE });
  if (!user) {
    user = await User.create({
      name: 'Demo Kisan',
      phone: DEMO_PHONE,
      email: 'demo@farmer.local',
      passwordHash: await bcrypt.hash(DEMO_PASSWORD, 12)
    });
  }

  const farm = await Farm.findOneAndUpdate(
    { ownerId: user._id },
    {
      farmName: 'Demo Kisan Farm',
      village: 'Rampur',
      district: 'Gautam Buddh Nagar',
      state: 'Uttar Pradesh',
      totalLandAcres: 5,
      soilType: 'loamy',
      irrigationType: 'drip'
    },
    { new: true, upsert: true }
  );

  await Promise.all([
    Crop.deleteMany({ ownerId: user._id }),
    Transaction.deleteMany({ ownerId: user._id }),
    Listing.deleteMany({ sellerId: user._id }),
    MandiPrice.deleteMany({ source: 'Demo seed data' })
  ]);

  await Crop.insertMany([
    {
      ownerId: user._id, farmId: farm._id, cropName: 'Wheat / गेहूं', season: 'rabi',
      areaAcres: 3, status: 'growing', expectedYieldQuintal: 55,
      sowingDate: new Date(), expectedHarvestDate: new Date(Date.now() + 90 * 86400000)
    },
    {
      ownerId: user._id, farmId: farm._id, cropName: 'Mustard / सरसों', season: 'rabi',
      areaAcres: 2, status: 'ready', expectedYieldQuintal: 18,
      sowingDate: new Date(Date.now() - 80 * 86400000),
      expectedHarvestDate: new Date(Date.now() + 10 * 86400000)
    }
  ]);

  await Transaction.insertMany([
    { ownerId: user._id, farmId: farm._id, type: 'expense', category: 'seed', title: 'Wheat seed / गेहूं बीज', amount: 8500, paymentMode: 'upi' },
    { ownerId: user._id, farmId: farm._id, type: 'expense', category: 'fertilizer', title: 'Fertilizer / खाद', amount: 12000, paymentMode: 'cash' },
    { ownerId: user._id, farmId: farm._id, type: 'expense', category: 'labour', title: 'Labour / मजदूरी', amount: 9000, paymentMode: 'cash' },
    { ownerId: user._id, farmId: farm._id, type: 'income', category: 'crop_sale', title: 'Paddy sale / धान बिक्री', amount: 86000, paymentMode: 'bank' },
    { ownerId: user._id, farmId: farm._id, type: 'income', category: 'subsidy', title: 'PM-KISAN installment', amount: 2000, paymentMode: 'bank' }
  ]);

  await MandiPrice.insertMany(
    prices.map(([commodity, commodityHindi, market, min, max, modal]) => ({
      commodity,
      commodityHindi,
      market,
      district: market.split(' Mandi')[0],
      minPricePerQuintal: min,
      maxPricePerQuintal: max,
      modalPricePerQuintal: modal,
      arrivalDate: new Date(),
      source: 'Demo seed data'
    }))
  );

  await Listing.create({
    sellerId: user._id,
    sellerName: user.name,
    sellerPhone: user.phone,
    cropName: 'Mustard / सरसों',
    quantityQuintal: 15,
    expectedPricePerQuintal: 5500,
    village: farm.village,
    district: farm.district,
    quality: 'good',
    description: 'Clean and dry mustard, ready for pickup.'
  });

  console.log('Seed complete.');
  console.log(`Demo login -> phone: ${DEMO_PHONE}, password: ${DEMO_PASSWORD}`);
}

seed()
  .catch((error) => {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await Promise.all(mongoose.connections.map((connection) => connection.close()));
  });
