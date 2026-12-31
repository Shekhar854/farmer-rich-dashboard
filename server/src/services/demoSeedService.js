const bcrypt = require('bcryptjs');
const User = require('../models/auth/User');
const Farm = require('../models/farm/Farm');
const Crop = require('../models/farm/Crop');
const Transaction = require('../models/farm/Transaction');
const Listing = require('../models/market/Listing');

/**
 * Demo data for the prefilled demo login (9876543210 / demo123).
 *
 * Six poor small farmers (names given by Shekhar): the main demo
 * farmer Rishi Pratap Singh (2 acre, Rampur, Hardoi) plus Shubh Adit
 * Pandey, Samay Gupta, Saiyam Sharma, Pritam Agrahari and Shekhar
 * Thathera, each with his own account (9876543211–15 / demo123),
 * farm, crops, small hisab-kitab and sell listings, so the Market
 * page shows all six farmers selling. Every amount is deliberately
 * small: modest kharcha, one main sale, PM-KISAN kists, some udhaar
 * and a small growing profit. The point is to make a poor farmer
 * rich, so the demo must NOT look rich already.
 *
 * Runs automatically on demo login/register in production (where we
 * cannot run the seed script against Atlas). Idempotent: existing
 * data is never duplicated, and old demo names (Ramesh Kumar/Yadav)
 * are corrected to Rishi Pratap Singh on the next demo login.
 */

const DEMO_PHONE = '9876543210';
const DEMO_NAME = 'Rishi Pratap Singh';
const DEMO_PASSWORD = 'demo123';
const OLD_DEMO_NAMES = ['Demo Kisan', 'Test Kisan', 'Ramesh Kumar', 'Ramesh Yadav'];

const d = (date) => new Date(`${date}T09:00:00+05:30`);

// crop: index into the farmer's crops array (optional)
const tx = (type, category, title, amount, date, paymentMode, crop, notes) =>
  ({ type, category, title, amount, date, paymentMode, crop, notes });

const OTHER_FARMERS = [
  {
    name: 'Shubh Adit Pandey', phone: '9876543211',
    farm: { farmName: 'Shubh Adit ka Khet', village: 'Bithoor', district: 'Kanpur Nagar', state: 'Uttar Pradesh', totalLandAcres: 2.5, soilType: 'loamy', irrigationType: 'canal' },
    crops: [
      { cropName: 'Makka / मक्का', season: 'kharif', areaAcres: 1.5, status: 'sold', sowingDate: '2026-07-10', expectedHarvestDate: '2026-10-20', expectedYieldQuintal: 24, notes: 'Makka mandi mein bech di.' },
      { cropName: 'Sarson / सरसों', season: 'rabi', areaAcres: 1, status: 'growing', sowingDate: '2026-11-05', expectedHarvestDate: '2027-03-20', expectedYieldQuintal: 7, notes: 'Phool khil rahe hain.' },
      { cropName: 'Gehun / गेहूं', season: 'rabi', areaAcres: 1.5, status: 'growing', sowingDate: '2026-11-22', expectedHarvestDate: '2027-04-08', expectedYieldQuintal: 26, notes: 'Pehli sinchai ho gayi.' }
    ],
    transactions: [
      tx('expense', 'seed', 'Makka ka beej', 2200, '2026-07-08', 'cash', 0),
      tx('expense', 'fertilizer', 'DAP khad', 2600, '2026-07-18', 'credit', 0, 'Dukaan se udhaar liya'),
      tx('income', 'subsidy', 'PM-KISAN ki kist', 2000, '2026-08-10', 'bank'),
      tx('expense', 'labour', 'Nirai ki majdoori', 2400, '2026-08-25', 'cash', 0),
      tx('expense', 'irrigation', 'Naher ka paani / diesel', 1200, '2026-09-12', 'cash', 0),
      tx('expense', 'labour', 'Makka katai ki majdoori', 3600, '2026-10-18', 'cash', 0),
      tx('income', 'crop_sale', 'Makka mandi mein bechi', 46000, '2026-10-24', 'bank', 0, '24 quintal, Kanpur mandi'),
      tx('expense', 'seed', 'Sarson aur gehu ka beej', 3100, '2026-11-10', 'cash', 1),
      tx('expense', 'fertilizer', 'Urea khad', 1800, '2026-12-05', 'upi', 2),
      tx('income', 'subsidy', 'PM-KISAN ki kist', 2000, '2026-12-08', 'bank'),
      tx('expense', 'transport', 'Mandi tak trolley kiraya', 2800, '2026-10-23', 'cash', 0),
      tx('expense', 'equipment', 'Tractor se jutai ka kiraya', 4500, '2026-11-08', 'upi', 2),
      tx('expense', 'fertilizer', 'DAP khad', 5200, '2026-11-21', 'credit', 2, 'Dukaan se udhaar liya'),
      tx('expense', 'labour', 'Buaai ki majdoori', 3800, '2026-11-24', 'cash', 2),
      tx('expense', 'irrigation', 'Sinchai ka diesel', 2400, '2026-12-16', 'cash', 1)
    ],
    listings: [
      { cropName: 'Sarson / सरसों', quantityQuintal: 5, expectedPricePerQuintal: 7300, quality: 'good', description: 'Kataai ke baad seedha khet se milegi, advance booking.' },
      { cropName: 'Makka / मक्का', quantityQuintal: 8, expectedPricePerQuintal: 1950, quality: 'average', description: 'Sookhi makka, ghar par rakhi hai.' }
    ]
  },
  {
    name: 'Samay Gupta', phone: '9876543212',
    farm: { farmName: 'Samay ka Khet', village: 'Saraiya', district: 'Sitapur', state: 'Uttar Pradesh', totalLandAcres: 1.5, soilType: 'sandy', irrigationType: 'borewell' },
    crops: [
      { cropName: 'Tamatar / टमाटर', season: 'kharif', areaAcres: 0.5, status: 'sold', sowingDate: '2026-07-15', expectedHarvestDate: '2026-10-10', expectedYieldQuintal: 70, notes: 'Tamatar sabzi mandi mein becha.' },
      { cropName: 'Pyaaz / प्याज़', season: 'rabi', areaAcres: 0.5, status: 'growing', sowingDate: '2026-11-20', expectedHarvestDate: '2027-03-25', expectedYieldQuintal: 45, notes: 'Pyaaz ki ropai ho gayi hai.' },
      { cropName: 'Gehun / गेहूं', season: 'rabi', areaAcres: 1, status: 'growing', sowingDate: '2026-11-28', expectedHarvestDate: '2027-04-10', expectedYieldQuintal: 16, notes: 'Chhota khet, ghar ke liye gehu.' }
    ],
    transactions: [
      tx('expense', 'seed', 'Tamatar ki paud', 1500, '2026-07-12', 'cash', 0),
      tx('expense', 'labour', 'Ropai ki majdoori', 2000, '2026-07-16', 'cash', 0),
      tx('income', 'subsidy', 'PM-KISAN ki kist', 2000, '2026-08-10', 'bank'),
      tx('expense', 'pesticide', 'Keetnashak dawa', 1100, '2026-08-28', 'upi', 0),
      tx('expense', 'transport', 'Sabzi mandi tak tempo kiraya', 2400, '2026-09-20', 'cash', 0),
      tx('income', 'crop_sale', 'Tamatar becha', 34000, '2026-10-05', 'cash', 0, 'Sitapur sabzi mandi'),
      tx('expense', 'seed', 'Pyaaz ka beej', 1800, '2026-11-15', 'credit', 1, 'Aadha paisa udhaar hai'),
      tx('expense', 'fertilizer', 'Khad aur gobar', 1600, '2026-11-25', 'cash', 1),
      tx('income', 'subsidy', 'PM-KISAN ki kist', 2000, '2026-12-08', 'bank'),
      tx('expense', 'irrigation', 'Sinchai ka diesel', 900, '2026-12-18', 'cash', 2),
      tx('expense', 'labour', 'Tamatar todai ki majdoori', 4500, '2026-09-28', 'cash', 0),
      tx('expense', 'fertilizer', 'Khad aur dawa', 3200, '2026-08-15', 'credit', 0, 'Dukaan se udhaar liya'),
      tx('expense', 'equipment', 'Tractor se jutai ka kiraya', 2800, '2026-11-26', 'upi', 2),
      tx('expense', 'seed', 'Gehun ka beej', 2300, '2026-11-27', 'cash', 2),
      tx('expense', 'labour', 'Pyaaz ropai ki majdoori', 3000, '2026-11-21', 'cash', 1)
    ],
    listings: [
      { cropName: 'Pyaaz / प्याज़', quantityQuintal: 30, expectedPricePerQuintal: 1650, quality: 'good', description: 'March mein taiyaar hogi, abhi se booking.' },
      { cropName: 'Tamatar / टमाटर', quantityQuintal: 10, expectedPricePerQuintal: 1400, quality: 'good', description: 'Taaza tamatar, roz subah toda hua.' }
    ]
  },
  {
    name: 'Saiyam Sharma', phone: '9876543213',
    farm: { farmName: 'Saiyam ka Khet', village: 'Khera', district: 'Meerut', state: 'Uttar Pradesh', totalLandAcres: 3, soilType: 'alluvial', irrigationType: 'borewell' },
    crops: [
      { cropName: 'Ganna / गन्ना', season: 'kharif', areaAcres: 2, status: 'ready', sowingDate: '2026-03-10', expectedHarvestDate: '2027-01-15', expectedYieldQuintal: 520, notes: 'Cheeni mill ki parchi ka intezaar hai.' },
      { cropName: 'Gehun / गेहूं', season: 'rabi', areaAcres: 1, status: 'growing', sowingDate: '2026-11-25', expectedHarvestDate: '2027-04-05', expectedYieldQuintal: 18, notes: 'Gehu achhi badh rahi hai.' }
    ],
    transactions: [
      tx('expense', 'labour', 'Ganne ki bandhai majdoori', 5000, '2026-07-20', 'cash', 0),
      tx('income', 'subsidy', 'PM-KISAN ki kist', 2000, '2026-08-10', 'bank'),
      tx('expense', 'fertilizer', 'Urea khad', 2800, '2026-08-18', 'credit', 0, 'Dukaan se udhaar liya'),
      tx('expense', 'irrigation', 'Sinchai ka diesel', 2200, '2026-09-10', 'cash', 0),
      tx('income', 'crop_sale', 'Pichhle saal ka ganna payment', 52000, '2026-10-12', 'bank', 0, 'Cheeni mill se payment aaya'),
      tx('expense', 'seed', 'Gehun ka beej', 2400, '2026-11-20', 'cash', 1),
      tx('expense', 'equipment', 'Tractor se jutai ka kiraya', 3000, '2026-11-23', 'upi', 1),
      tx('income', 'subsidy', 'PM-KISAN ki kist', 2000, '2026-12-08', 'bank'),
      tx('expense', 'fertilizer', 'DAP khad', 2600, '2026-12-10', 'cash', 1),
      tx('expense', 'labour', 'Ganna katai ki majdoori (advance)', 8000, '2026-12-20', 'cash', 0),
      tx('expense', 'transport', 'Mill tak ganna dhulai', 6500, '2026-10-10', 'cash', 0),
      tx('expense', 'irrigation', 'Sinchai ka diesel', 3000, '2026-11-15', 'cash', 1),
      tx('expense', 'pesticide', 'Ganne mein keet ki dawa', 1800, '2026-09-22', 'upi', 0),
      tx('expense', 'labour', 'Majdoori', 3500, '2026-08-28', 'cash', 0)
    ],
    listings: [
      { cropName: 'Ganna / गन्ना', quantityQuintal: 200, expectedPricePerQuintal: 370, quality: 'good', description: 'Kolhu / gud ke liye bhi de sakte hain.' },
      { cropName: 'Gehun / गेहूं', quantityQuintal: 12, expectedPricePerQuintal: 2450, quality: 'good', description: 'Pichhli fasal ka saaf gehu.' }
    ]
  },
  {
    name: 'Pritam Agrahari', phone: '9876543214',
    farm: { farmName: 'Pritam ka Khet', village: 'Bela', district: 'Pratapgarh', state: 'Uttar Pradesh', totalLandAcres: 2, soilType: 'clay', irrigationType: 'rainfed' },
    crops: [
      { cropName: 'Dhan / धान', season: 'kharif', areaAcres: 1.5, status: 'sold', sowingDate: '2026-07-08', expectedHarvestDate: '2026-11-02', expectedYieldQuintal: 20, notes: 'Dhan bech diya, paisa ghar kharch mein laga.' },
      { cropName: 'Chana / चना', season: 'rabi', areaAcres: 1, status: 'growing', sowingDate: '2026-11-12', expectedHarvestDate: '2027-03-28', expectedYieldQuintal: 7, notes: 'Barish par nirbhar hai, sinchai kam hai.' },
      { cropName: 'Sarson / सरसों', season: 'rabi', areaAcres: 0.5, status: 'growing', sowingDate: '2026-11-06', expectedHarvestDate: '2027-03-18', expectedYieldQuintal: 3.5, notes: 'Sarson mein phool aa gaye.' }
    ],
    transactions: [
      tx('expense', 'seed', 'Dhan ka beej', 1600, '2026-07-05', 'cash', 0),
      tx('expense', 'labour', 'Ropai ki majdoori', 3800, '2026-07-10', 'cash', 0),
      tx('income', 'subsidy', 'PM-KISAN ki kist', 2000, '2026-08-10', 'bank'),
      tx('expense', 'fertilizer', 'Urea khad', 1900, '2026-09-02', 'credit', 0, 'Dukaan se udhaar liya'),
      tx('expense', 'labour', 'Dhan katai ki majdoori', 4200, '2026-10-30', 'cash', 0),
      tx('income', 'crop_sale', 'Dhan mandi mein becha', 36000, '2026-11-06', 'bank', 0, '20 quintal, Pratapgarh mandi'),
      tx('expense', 'seed', 'Chana aur sarson ka beej', 2600, '2026-11-10', 'cash', 1),
      tx('income', 'subsidy', 'PM-KISAN ki kist', 2000, '2026-12-08', 'bank'),
      tx('expense', 'pesticide', 'Chane mein illi ki dawa', 700, '2026-12-20', 'upi', 1),
      tx('expense', 'transport', 'Mandi tak trolley kiraya', 2000, '2026-11-05', 'cash', 0),
      tx('expense', 'equipment', 'Tractor se jutai ka kiraya', 3600, '2026-11-09', 'upi', 1),
      tx('expense', 'fertilizer', 'DAP khad', 2600, '2026-11-11', 'credit', 1, 'Dukaan se udhaar liya'),
      tx('expense', 'labour', 'Buaai ki majdoori', 2800, '2026-11-13', 'cash', 1),
      tx('expense', 'irrigation', 'Sinchai ka diesel', 1500, '2026-12-12', 'cash', 2)
    ],
    listings: [
      { cropName: 'Chana / चना', quantityQuintal: 6, expectedPricePerQuintal: 5600, quality: 'good', description: 'Desi chana, March ke baad milega.' },
      { cropName: 'Sarson / सरसों', quantityQuintal: 3, expectedPricePerQuintal: 7200, quality: 'average', description: 'Ghar ki sarson, tel ke liye achhi.' }
    ]
  },
  {
    name: 'Shekhar Thathera', phone: '9876543215',
    farm: { farmName: 'Shekhar ka Khet', village: 'Dankaur', district: 'Gautam Buddh Nagar', state: 'Uttar Pradesh', totalLandAcres: 2, soilType: 'loamy', irrigationType: 'drip' },
    crops: [
      { cropName: 'Sabzi / सब्ज़ी (bhindi, lauki)', season: 'kharif', areaAcres: 0.5, status: 'sold', sowingDate: '2026-07-12', expectedHarvestDate: '2026-10-15', expectedYieldQuintal: 40, notes: 'Sabzi roz mandi jaati thi.' },
      { cropName: 'Gehun / गेहूं', season: 'rabi', areaAcres: 1, status: 'growing', sowingDate: '2026-11-20', expectedHarvestDate: '2027-04-06', expectedYieldQuintal: 19, notes: 'Drip se sinchai, paani bachta hai.' },
      { cropName: 'Aalu / आलू', season: 'rabi', areaAcres: 0.5, status: 'ready', sowingDate: '2026-10-28', expectedHarvestDate: '2027-01-22', expectedYieldQuintal: 55, notes: 'Aalu khudai ke liye taiyaar hai.' }
    ],
    transactions: [
      tx('expense', 'seed', 'Sabzi ka beej', 1400, '2026-07-10', 'upi', 0),
      tx('expense', 'labour', 'Majdoori', 2200, '2026-07-25', 'cash', 0),
      tx('income', 'subsidy', 'PM-KISAN ki kist', 2000, '2026-08-10', 'bank'),
      tx('expense', 'transport', 'Sabzi mandi tak kiraya', 1800, '2026-08-30', 'cash', 0),
      tx('income', 'crop_sale', 'Sabzi bechi', 30000, '2026-09-25', 'upi', 0, 'Dadri mandi, roz ki bikri jod kar'),
      tx('expense', 'seed', 'Aalu ka beej', 5500, '2026-10-28', 'credit', 2, 'Aadha paisa udhaar hai'),
      tx('expense', 'seed', 'Gehun ka beej', 2300, '2026-11-18', 'cash', 1),
      tx('income', 'subsidy', 'PM-KISAN ki kist', 2000, '2026-12-08', 'bank'),
      tx('expense', 'fertilizer', 'Urea khad', 1200, '2026-12-14', 'cash', 1),
      tx('expense', 'labour', 'Majdoori (mitti chadhai)', 1400, '2026-12-27', 'cash', 2),
      tx('expense', 'fertilizer', 'DAP aur potash khad', 3400, '2026-11-19', 'credit', 1, 'Dukaan se udhaar liya'),
      tx('expense', 'equipment', 'Tractor se jutai ka kiraya', 3000, '2026-10-26', 'upi', 2),
      tx('expense', 'pesticide', 'Sabzi mein dawa', 1200, '2026-08-20', 'upi', 0),
      tx('expense', 'labour', 'Sabzi todai ki majdoori', 2600, '2026-09-15', 'cash', 0)
    ],
    listings: [
      { cropName: 'Aalu / आलू', quantityQuintal: 35, expectedPricePerQuintal: 680, quality: 'good', description: 'Taaza aalu, Greater Noida ke paas se.' },
      { cropName: 'Sabzi / सब्ज़ी', quantityQuintal: 5, expectedPricePerQuintal: 1800, quality: 'premium', description: 'Taazi sabzi, subah todi hui.' }
    ]
  }
];

async function seedFarmerData(user, farmer) {
  const farm = await Farm.findOneAndUpdate(
    { ownerId: user._id },
    farmer.farm,
    { new: true, upsert: true }
  );
  const crops = await Crop.insertMany(farmer.crops.map((crop) => ({
    ...crop,
    ownerId: user._id,
    farmId: farm._id,
    sowingDate: d(crop.sowingDate),
    expectedHarvestDate: d(crop.expectedHarvestDate)
  })));
  await Transaction.insertMany(farmer.transactions.map((t) => ({
    ownerId: user._id,
    farmId: farm._id,
    cropId: t.crop === undefined ? undefined : crops[t.crop]._id,
    type: t.type, category: t.category, title: t.title, amount: t.amount,
    date: d(t.date), paymentMode: t.paymentMode, notes: t.notes
  })));
  await Listing.insertMany(farmer.listings.map((listing) => ({
    ...listing,
    sellerId: user._id,
    sellerName: farmer.name,
    sellerPhone: farmer.phone,
    village: farmer.farm.village,
    district: farmer.farm.district,
    status: listing.status || 'active'
  })));
}

async function ensureOtherFarmers() {
  for (const farmer of OTHER_FARMERS) {
    let user = await User.findOne({ phone: farmer.phone });
    if (!user) {
      user = await User.create({
        name: farmer.name,
        phone: farmer.phone,
        passwordHash: await bcrypt.hash(DEMO_PASSWORD, 12)
      });
    }
    // Correct names on pre-existing demo accounts/listings too.
    if (user.name !== farmer.name) {
      user.name = farmer.name;
      await user.save();
    }
    await Listing.updateMany(
      { sellerPhone: farmer.phone },
      { sellerName: farmer.name }
    );
    const cropCount = await Crop.countDocuments({ ownerId: user._id });
    if (cropCount === 0) await seedFarmerData(user, farmer);
  }
}

async function ensureDemoData(user, options = {}) {
  try {
    if (!user || user.phone !== DEMO_PHONE) return false;

    // Correct the demo farmer's name (old Ramesh names superseded),
    // without overwriting a real name.
    if (!user.name || OLD_DEMO_NAMES.includes(user.name)) {
      user.name = DEMO_NAME;
      await user.save();
    }
    await Promise.all([
      Listing.updateMany(
        { sellerPhone: DEMO_PHONE, sellerName: { $in: OLD_DEMO_NAMES } },
        { sellerName: DEMO_NAME }
      ),
      Farm.updateOne(
        { ownerId: user._id, farmName: 'Ramesh ka Khet' },
        { farmName: 'Rishi ka Khet' }
      )
    ]);

    if (!options.force) {
      const [cropCount, transactionCount] = await Promise.all([
        Crop.countDocuments({ ownerId: user._id }),
        Transaction.countDocuments({ ownerId: user._id })
      ]);
      if (cropCount > 0 || transactionCount > 0) {
        await ensureOtherFarmers();
        return false;
      }
    }

    // Rishi Pratap Singh: 2 acre, Rampur, Hardoi. Jul–Dec 2026
    // hisab-kitab — kul kamai ₹49,700, kharcha ₹40,000, munafa ₹9,700.
    await seedFarmerData(user, {
      name: DEMO_NAME,
      phone: DEMO_PHONE,
      farm: { farmName: 'Rishi ka Khet', village: 'Rampur', district: 'Hardoi', state: 'Uttar Pradesh', totalLandAcres: 2, soilType: 'loamy', irrigationType: 'borewell' },
      crops: [
        { cropName: 'Dhan / धान', season: 'kharif', areaAcres: 1.5, status: 'sold', sowingDate: '2026-07-05', expectedHarvestDate: '2026-10-28', expectedYieldQuintal: 22, notes: 'Pichhli fasal, mandi mein bech di.' },
        { cropName: 'Gehun / गेहूं', season: 'rabi', areaAcres: 1, status: 'growing', sowingDate: '2026-11-18', expectedHarvestDate: '2027-04-05', expectedYieldQuintal: 18, notes: 'HD-2967 beej, pehli sinchai ho gayi hai.' },
        { cropName: 'Sarson / सरसों', season: 'rabi', areaAcres: 0.5, status: 'growing', sowingDate: '2026-11-02', expectedHarvestDate: '2027-03-15', expectedYieldQuintal: 4, notes: 'Phool aane lage hain.' },
        { cropName: 'Aalu / आलू', season: 'rabi', areaAcres: 0.5, status: 'ready', sowingDate: '2026-10-25', expectedHarvestDate: '2027-01-20', expectedYieldQuintal: 60, notes: 'Khudai ke liye taiyaar, sahi bhav ka intezaar hai.' }
      ],
      transactions: [
        tx('expense', 'seed', 'Dhan ka beej', 1800, '2026-07-03', 'cash', 0),
        tx('expense', 'labour', 'Ropai ki majdoori', 4000, '2026-07-08', 'cash', 0),
        tx('expense', 'fertilizer', 'DAP khad', 2600, '2026-07-15', 'credit', 0, 'Dukaan se udhaar liya'),
        tx('income', 'subsidy', 'PM-KISAN ki kist', 2000, '2026-08-10', 'bank'),
        tx('expense', 'irrigation', 'Sinchai ka diesel', 1500, '2026-08-14', 'cash', 0),
        tx('expense', 'pesticide', 'Keetnashak dawa', 900, '2026-08-22', 'upi', 0),
        tx('expense', 'fertilizer', 'Urea khad', 2200, '2026-09-06', 'cash', 0),
        tx('income', 'crop_sale', 'Sabzi bechi (lauki, bhindi)', 4500, '2026-09-18', 'cash'),
        tx('expense', 'labour', 'Nirai-gudai ki majdoori', 1800, '2026-09-24', 'cash', 0),
        tx('expense', 'labour', 'Dhan katai ki majdoori', 4500, '2026-10-26', 'cash', 0),
        tx('expense', 'transport', 'Mandi tak tractor-trolley kiraya', 1600, '2026-10-30', 'cash', 0),
        tx('expense', 'equipment', 'Tractor se jutai ka kiraya', 2500, '2026-10-24', 'upi', 3),
        tx('income', 'crop_sale', 'Dhan mandi mein becha', 38000, '2026-11-04', 'bank', 0, '22 quintal, Hardoi mandi'),
        tx('expense', 'seed', 'Gehun ka beej', 2400, '2026-11-16', 'cash', 1),
        tx('expense', 'seed', 'Sarson ka beej', 700, '2026-11-01', 'cash', 2),
        tx('expense', 'seed', 'Aalu ka beej', 6000, '2026-10-25', 'credit', 3, 'Aadha paisa udhaar hai'),
        tx('expense', 'fertilizer', 'DAP aur potash khad', 2700, '2026-11-17', 'credit', 1, 'Dukaan se udhaar liya'),
        tx('income', 'subsidy', 'PM-KISAN ki kist', 2000, '2026-12-08', 'bank'),
        tx('expense', 'fertilizer', 'Urea khad (gehun mein)', 1200, '2026-12-12', 'cash', 1),
        tx('expense', 'irrigation', 'Sinchai ka diesel', 1300, '2026-12-15', 'cash', 1),
        tx('income', 'crop_sale', 'Sabzi bechi (palak, dhaniya)', 3200, '2026-12-20', 'upi'),
        tx('expense', 'pesticide', 'Aalu mein jhulsa ki dawa', 800, '2026-12-22', 'upi', 3),
        tx('expense', 'labour', 'Majdoori (mitti chadhai)', 1500, '2026-12-26', 'cash', 3)
      ],
      listings: [
        { cropName: 'Aalu / आलू', quantityQuintal: 40, expectedPricePerQuintal: 650, quality: 'good', description: 'Taaza khuda aalu, khet se seedha le ja sakte hain.' },
        { cropName: 'Sarson / सरसों', quantityQuintal: 3, expectedPricePerQuintal: 7400, quality: 'good', description: 'Saaf-suthri sarson, sookhi hui.' },
        { cropName: 'Gehun / गेहूं', quantityQuintal: 10, expectedPricePerQuintal: 2400, quality: 'average', status: 'sold', description: 'Pichhli fasal ka gehu, bik gaya.' }
      ]
    });

    await ensureOtherFarmers();
    return true;
  } catch (error) {
    // Demo seeding must never break login/register.
    console.error('Demo seed failed:', error.message);
    return false;
  }
}

module.exports = { ensureDemoData, DEMO_PHONE, DEMO_NAME, OTHER_FARMERS };
