const Payment = require('../models/Payment');
const Booking = require('../models/Booking');
const Notification = require('../models/Notification');
const { generateTransactionId } = require('../utils/bookingUtils');
const { asyncHandler } = require('../middleware/errorHandler');

const createPayment = asyncHandler(async (req, res) => {
  const { booking_id, payment_method } = req.body;

  if (!booking_id || !payment_method) {
    return res.status(400).json({
      success: false,
      message: 'Please provide booking_id and payment_method'
    });
  }

  const validMethods = ['credit_card', 'debit_card', 'paypal', 'bank_transfer', 'cash'];
  if (!validMethods.includes(payment_method)) {
    return res.status(400).json({
      success: false,
      message: `Invalid payment method. Must be one of: ${validMethods.join(', ')}`
    });
  }

  const booking = await Booking.findById(booking_id);
  if (!booking) {
    return res.status(404).json({
      success: false,
      message: 'Booking not found'
    });
  }

  if (booking.user_id !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: 'Access denied'
    });
  }

  const existingPayment = await Payment.findByBookingId(booking_id);
  if (existingPayment && existingPayment.status === 'completed') {
    return res.status(400).json({
      success: false,
      message: 'Payment already completed for this booking'
    });
  }

  const transactionId = generateTransactionId();

  const payment = await Payment.create({
    booking_id,
    amount: booking.total_amount,
    payment_method,
    transaction_id: transactionId
  });

  await Payment.updateStatus(payment.id, 'completed');
  await Booking.updatePaymentStatus(booking_id, 'completed');
  await Booking.updateStatus(booking_id, 'confirmed');

  await Notification.createPaymentNotification(req.user.id, booking_id, booking.total_amount);

  const updatedPayment = await Payment.findById(payment.id);

  res.status(201).json({
    success: true,
    message: 'Payment processed successfully',
    data: { payment: updatedPayment }
  });
});

const getPaymentByBooking = asyncHandler(async (req, res) => {
  const payment = await Payment.findByBookingId(req.params.bookingId);

  if (!payment) {
    return res.status(404).json({
      success: false,
      message: 'Payment not found for this booking'
    });
  }

  const booking = await Booking.findById(payment.booking_id);
  if (booking.user_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied'
    });
  }

  res.status(200).json({
    success: true,
    data: { payment }
  });
});

module.exports = {
  createPayment,
  getPaymentByBooking
};
