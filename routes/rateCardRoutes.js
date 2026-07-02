const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const { createRateCard, getRateCards, updateRateCard, deleteRateCard } = require('../controllers/rateCardController');

const router = express.Router();
router.get('/', authenticate, getRateCards);
router.post('/', authenticate, authorize('Admin'), createRateCard);
router.put('/:id', authenticate, authorize('Admin'), updateRateCard);
router.delete('/:id', authenticate, authorize('Admin'), deleteRateCard);

module.exports = router;
