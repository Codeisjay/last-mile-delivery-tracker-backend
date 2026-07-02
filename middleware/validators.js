const { body, validationResult } = require('express-validator');

// Middleware to handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(err => ({
        field: err.param,
        message: err.msg,
        received: err.value
      }))
    });
  }
  next();
};

// Validators for order creation
const validateCreateOrder = [
  body('pickupAddress')
    .notEmpty().withMessage('Pickup address is required')
    .isString().withMessage('Pickup address must be a string')
    .trim()
    .isLength({ min: 5, max: 200 }).withMessage('Pickup address must be 5-200 characters'),
  
  body('dropAddress')
    .notEmpty().withMessage('Drop address is required')
    .isString().withMessage('Drop address must be a string')
    .trim()
    .isLength({ min: 5, max: 200 }).withMessage('Drop address must be 5-200 characters'),
  
  body('pickupPincode')
    .notEmpty().withMessage('Pickup pincode is required')
    .matches(/^\d{6}$/).withMessage('Pickup pincode must be exactly 6 digits'),
  
  body('dropPincode')
    .notEmpty().withMessage('Drop pincode is required')
    .matches(/^\d{6}$/).withMessage('Drop pincode must be exactly 6 digits'),
  
  // Package validations
  body('package.length')
    .notEmpty().withMessage('Package length is required')
    .isFloat({ min: 0.1, max: 300 }).withMessage('Length must be between 0.1 and 300 cm'),
  
  body('package.breadth')
    .notEmpty().withMessage('Package breadth is required')
    .isFloat({ min: 0.1, max: 300 }).withMessage('Breadth must be between 0.1 and 300 cm'),
  
  body('package.height')
    .notEmpty().withMessage('Package height is required')
    .isFloat({ min: 0.1, max: 300 }).withMessage('Height must be between 0.1 and 300 cm'),
  
  body('package.actualWeight')
    .notEmpty().withMessage('Package weight is required')
    .isFloat({ min: 0.01, max: 100 }).withMessage('Weight must be between 0.01 and 100 kg'),
  
  // Business validations
  body('business.orderType')
    .notEmpty().withMessage('Order type is required')
    .isIn(['B2B', 'B2C']).withMessage('Order type must be either B2B or B2C'),
  
  body('business.paymentType')
    .notEmpty().withMessage('Payment type is required')
    .isIn(['COD', 'Prepaid']).withMessage('Payment type must be either COD or Prepaid'),
];

// Validators for status update
const validateUpdateStatus = [
  body('status')
    .notEmpty().withMessage('Status is required')
    .isIn(['Created', 'Assigned', 'Picked Up', 'In Transit', 'Out for Delivery', 'Delivered', 'Failed', 'Rescheduled'])
    .withMessage('Invalid status value'),
];

// Validators for reschedule
const validateReschedule = [
  body('rescheduleDate')
    .notEmpty().withMessage('Reschedule date is required')
    .isISO8601().withMessage('Invalid date format (use ISO8601: YYYY-MM-DD)')
    .custom(value => {
      if (new Date(value) <= new Date()) {
        throw new Error('Reschedule date must be in the future');
      }
      return true;
    }),
];

module.exports = {
  handleValidationErrors,
  validateCreateOrder,
  validateUpdateStatus,
  validateReschedule
};
