const express = require('express');
const router = express.Router();
const {
  createPayment,
  getPaymentByBooking
} = require('../controllers/paymentController');
const { authenticate } = require('../middleware/auth');

router.post('/', authenticate, createPayment);
router.get('/booking/:bookingId', authenticate, getPaymentByBooking);

module.exports = router;
