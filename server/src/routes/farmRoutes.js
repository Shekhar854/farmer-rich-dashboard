const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { getFarm, updateFarm, dashboardSummary } = require('../controllers/farmController');

const router = express.Router();
router.use(protect);

router.get('/dashboard', dashboardSummary);
router.get('/farm', getFarm);
router.put(
  '/farm',
  [body('totalLandAcres').optional().isFloat({ min: 0 }).withMessage('Land must be 0 or more.')],
  validate,
  updateFarm
);

module.exports = router;
