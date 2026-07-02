const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const { getAgents, updateLocation, updateAvailability } = require('../controllers/agentController');

const router = express.Router();
router.get('/', authenticate, authorize('Admin'), getAgents);
router.put('/location', authenticate, authorize('Delivery Agent'), updateLocation);
router.put('/availability', authenticate, authorize('Delivery Agent'), updateAvailability);

module.exports = router;
