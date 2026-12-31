const Farm = require('../models/farm/Farm');
const Crop = require('../models/farm/Crop');
const Transaction = require('../models/farm/Transaction');
const Listing = require('../models/market/Listing');

/**
 * Demo data for the prefilled demo login (9876543210 / demo123).
 *
 * The demo farmer, Ramesh Yadav, is a poor small farmer with only
 * 2 acre of land. Every amount is deliberately small and realistic:
 * a season of modest kharcha, one dhan sale, two PM-KISAN kists and a
 * small profit that is slowly growing. The point of the project is to
 * make this poor farmer rich, so the demo must NOT look rich already.
 *
 * Runs automatically on demo login/register in production (where we
 * cannot run the seed script against Atlas). Idempotent: once the
 * demo account has crops/transactions, this does nothing.
 */

const DEMO_PHONE = '9876543210';
const DEMO_NAME = 'Ramesh Yadav';

const d = (date) => new Date(`${date}T09:00:00+05:30`);

async function ensureDemoData(user, options = {}) {
  try {
    if (!user || user.phone !== DEMO_PHONE) return false;

    if (!options.force) {
      const [cropCount, transactionCount] = await Promise.all([
        Crop.countDocuments({ ownerId: user._id }),
        Transaction.countDocuments({ ownerId: user._id })
      ]);
      if (cropCount > 0 || transactionCount > 0) return false;
    }

    // Give the demo farmer his name, without overwriting a real one.
    if (!user.name || ['Demo Kisan', 'Test Kisan'].includes(user.name)) {
      user.name = DEMO_NAME;
      await user.save();
    }

    const farm = await Farm.findOneAndUpdate(
      { ownerId: user._id },
      {
        farmName: 'Ramesh ka Khet',
        village: 'Rampur',
        district: 'Hardoi',
        state: 'Uttar Pradesh',
        totalLandAcres: 2,
        soilType: 'loamy',
        irrigationType: 'borewell'
      },
      { new: true, upsert: true }
    );

    const [paddy, wheat, mustard, potato] = await Crop.insertMany([
      {
        ownerId: user._id, farmId: farm._id, cropName: 'Dhan / धान',
        season: 'kharif', areaAcres: 1.5, status: 'sold',
        sowingDate: d('2026-07-05'), expectedHarvestDate: d('2026-10-28'),
        expectedYieldQuintal: 22,
        notes: 'Pichhli fasal, mandi mein bech di.'
      },
      {
        ownerId: user._id, farmId: farm._id, cropName: 'Gehun / गेहूं',
        season: 'rabi', areaAcres: 1, status: 'growing',
        sowingDate: d('2026-11-18'), expectedHarvestDate: d('2027-04-05'),
        expectedYieldQuintal: 18,
        notes: 'HD-2967 beej, pehli sinchai ho gayi hai.'
      },
      {
        ownerId: user._id, farmId: farm._id, cropName: 'Sarson / सरसों',
        season: 'rabi', areaAcres: 0.5, status: 'growing',
        sowingDate: d('2026-11-02'), expectedHarvestDate: d('2027-03-15'),
        expectedYieldQuintal: 4,
        notes: 'Phool aane lage hain.'
      },
      {
        ownerId: user._id, farmId: farm._id, cropName: 'Aalu / आलू',
        season: 'rabi', areaAcres: 0.5, status: 'ready',
        sowingDate: d('2026-10-25'), expectedHarvestDate: d('2027-01-20'),
        expectedYieldQuintal: 60,
        notes: 'Khudai ke liye taiyaar, sahi bhav ka intezaar hai.'
      }
    ]);

    // Jul–Dec 2026 hisab-kitab. Kul kamai ₹49,700, kul kharcha ₹40,000,
    // munafa sirf ₹9,700 — chhota hai, par badh raha hai.
    const tx = (type, category, title, amount, date, paymentMode, cropId, notes) => ({
      ownerId: user._id, farmId: farm._id, cropId, type, category, title,
      amount, date: d(date), paymentMode, notes
    });

    await Transaction.insertMany([
      // July — dhan ki buaai
      tx('expense', 'seed', 'Dhan ka beej', 1800, '2026-07-03', 'cash', paddy._id),
      tx('expense', 'labour', 'Ropai ki majdoori', 4000, '2026-07-08', 'cash', paddy._id),
      tx('expense', 'fertilizer', 'DAP khad', 2600, '2026-07-15', 'credit', paddy._id, 'Dukaan se udhaar liya'),
      // August
      tx('income', 'subsidy', 'PM-KISAN ki kist', 2000, '2026-08-10', 'bank'),
      tx('expense', 'irrigation', 'Sinchai ka diesel', 1500, '2026-08-14', 'cash', paddy._id),
      tx('expense', 'pesticide', 'Keetnashak dawa', 900, '2026-08-22', 'upi', paddy._id),
      // September
      tx('expense', 'fertilizer', 'Urea khad', 2200, '2026-09-06', 'cash', paddy._id),
      tx('income', 'crop_sale', 'Sabzi bechi (lauki, bhindi)', 4500, '2026-09-18', 'cash'),
      tx('expense', 'labour', 'Nirai-gudai ki majdoori', 1800, '2026-09-24', 'cash', paddy._id),
      // October — katai aur aalu buaai
      tx('expense', 'labour', 'Dhan katai ki majdoori', 4500, '2026-10-26', 'cash', paddy._id),
      tx('expense', 'transport', 'Mandi tak tractor-trolley kiraya', 1600, '2026-10-30', 'cash', paddy._id),
      tx('expense', 'equipment', 'Tractor se jutai ka kiraya', 2500, '2026-10-24', 'upi', potato._id),
      // November — dhan bika, rabi buaai
      tx('income', 'crop_sale', 'Dhan mandi mein becha', 38000, '2026-11-04', 'bank', paddy._id, '22 quintal, Hardoi mandi'),
      tx('expense', 'seed', 'Gehun ka beej', 2400, '2026-11-16', 'cash', wheat._id),
      tx('expense', 'seed', 'Sarson ka beej', 700, '2026-11-01', 'cash', mustard._id),
      tx('expense', 'seed', 'Aalu ka beej', 6000, '2026-10-25', 'credit', potato._id, 'Aadha paisa udhaar hai'),
      tx('expense', 'fertilizer', 'DAP aur potash khad', 2700, '2026-11-17', 'credit', wheat._id, 'Dukaan se udhaar liya'),
      // December
      tx('income', 'subsidy', 'PM-KISAN ki kist', 2000, '2026-12-08', 'bank'),
      tx('expense', 'fertilizer', 'Urea khad (gehun mein)', 1200, '2026-12-12', 'cash', wheat._id),
      tx('expense', 'irrigation', 'Sinchai ka diesel', 1300, '2026-12-15', 'cash', wheat._id),
      tx('income', 'crop_sale', 'Sabzi bechi (palak, dhaniya)', 3200, '2026-12-20', 'upi'),
      tx('expense', 'pesticide', 'Aalu mein jhulsa ki dawa', 800, '2026-12-22', 'upi', potato._id),
      tx('expense', 'labour', 'Majdoori (mitti chadhai)', 1500, '2026-12-26', 'cash', potato._id)
    ]);

    await Listing.insertMany([
      {
        sellerId: user._id, sellerName: DEMO_NAME, sellerPhone: DEMO_PHONE,
        cropName: 'Aalu / आलू', quantityQuintal: 40, expectedPricePerQuintal: 650,
        village: 'Rampur', district: 'Hardoi', quality: 'good', status: 'active',
        description: 'Taaza khuda aalu, khet se seedha le ja sakte hain.'
      },
      {
        sellerId: user._id, sellerName: DEMO_NAME, sellerPhone: DEMO_PHONE,
        cropName: 'Sarson / सरसों', quantityQuintal: 3, expectedPricePerQuintal: 7400,
        village: 'Rampur', district: 'Hardoi', quality: 'good', status: 'active',
        description: 'Saaf-suthri sarson, sookhi hui.'
      },
      {
        sellerId: user._id, sellerName: DEMO_NAME, sellerPhone: DEMO_PHONE,
        cropName: 'Gehun / गेहूं', quantityQuintal: 10, expectedPricePerQuintal: 2400,
        village: 'Rampur', district: 'Hardoi', quality: 'average', status: 'sold',
        description: 'Pichhli fasal ka gehu, bik gaya.'
      }
    ]);

    return true;
  } catch (error) {
    // Demo seeding must never break login/register.
    console.error('Demo seed failed:', error.message);
    return false;
  }
}

module.exports = { ensureDemoData, DEMO_PHONE, DEMO_NAME };
