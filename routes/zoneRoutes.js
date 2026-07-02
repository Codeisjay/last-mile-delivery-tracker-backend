const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const { createZone, getZones, updateZone, deleteZone } = require('../controllers/zoneController');

const router = express.Router();
router.get('/', authenticate, getZones);
router.post('/', authenticate, authorize('Admin'), createZone);
router.put('/:id', authenticate, authorize('Admin'), updateZone);
router.delete('/:id', authenticate, authorize('Admin'), deleteZone);

module.exports = router;
