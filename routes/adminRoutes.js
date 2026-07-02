const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const { assignAgent, autoAssign } = require('../controllers/adminController');

const router = express.Router();
router.post('/assign-agent', authenticate, authorize('Admin'), assignAgent);
router.post('/auto-assign', authenticate, authorize('Admin'), autoAssign);

module.exports = router;
