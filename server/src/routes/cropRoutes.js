const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { listCrops, createCrop, updateCrop, deleteCrop } = require('../controllers/cropController');

const router = express.Router();
router.use(protect);

const cropValidation = [
  body('cropName').trim().notEmpty().withMessage('Crop name is required.'),
  body('season').isIn(['kharif', 'rabi', 'zaid']).withMessage('Choose a valid season.'),
  body('areaAcres').isFloat({ min: 0.01 }).withMessage('Area must be more than 0.'),
  body('expectedYieldQuintal').optional().isFloat({ min: 0 })
];

router.get('/', listCrops);
router.post('/', cropValidation, validate, createCrop);
router.put('/:id', cropValidation, validate, updateCrop);
router.delete('/:id', deleteCrop);

module.exports = router;
