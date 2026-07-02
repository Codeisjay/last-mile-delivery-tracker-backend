const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const {
  createOrder,
  previewCharge,
  getOrders,
  getOrderById,
  updateStatus,
  rescheduleOrder
} = require('../controllers/orderController');
const {
  validateCreateOrder,
  validateUpdateStatus,
  validateReschedule,
  handleValidationErrors
} = require('../middleware/validators');

const router = express.Router();

// Preview charge with validation
router.post(
  '/preview-charge',
  authenticate,
  validateCreateOrder,
  handleValidationErrors,
  previewCharge
);

// Create order with validation
router.post(
  '/',
  authenticate,
  validateCreateOrder,
  handleValidationErrors,
  createOrder
);

// Get all orders
router.get('/', authenticate, getOrders);

// Get order by ID
router.get('/:id', authenticate, getOrderById);

// Update order status with validation
router.put(
  '/:id/status',
  authenticate,
  validateUpdateStatus,
  handleValidationErrors,
  updateStatus
);

// Reschedule order with validation
router.put(
  '/:id/reschedule',
  authenticate,
  validateReschedule,
  handleValidationErrors,
  rescheduleOrder
);

module.exports = router;
