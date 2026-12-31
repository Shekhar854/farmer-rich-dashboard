const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const {
  listPrices,
  livePrices,
  livePricesSummary,
  createPrice,
  listListings,
  createListing,
  updateListing,
  deleteListing
} = require('../controllers/marketController');

const router = express.Router();
router.use(protect);

router.get('/prices', listPrices);
router.get('/live-prices', livePrices);
router.get('/live-prices/summary', livePricesSummary);
router.post(
  '/prices',
  [
    body('commodity').trim().notEmpty().withMessage('Commodity is required.'),
    body('market').trim().notEmpty().withMessage('Market is required.'),
    body('minPricePerQuintal').isFloat({ min: 0 }),
    body('maxPricePerQuintal').isFloat({ min: 0 }),
    body('modalPricePerQuintal').isFloat({ min: 0 })
  ],
  validate,
  createPrice
);

router.get('/listings', listListings);
router.post(
  '/listings',
  [
    body('cropName').trim().notEmpty().withMessage('Crop name is required.'),
    body('quantityQuintal').isFloat({ min: 0.01 }).withMessage('Quantity must be more than 0.'),
    body('expectedPricePerQuintal').isFloat({ min: 1 }).withMessage('Price must be at least ₹1.')
  ],
  validate,
  createListing
);
router.put('/listings/:id', updateListing);
router.delete('/listings/:id', deleteListing);

module.exports = router;
