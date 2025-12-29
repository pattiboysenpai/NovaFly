const Booking = require('../models/Booking');
const Flight = require('../models/Flight');
const Passenger = require('../models/Passenger');
const Notification = require('../models/Notification');
const { generateBookingReference, generateSeatNumbers } = require('../utils/bookingUtils');
const { asyncHandler } = require('../middleware/errorHandler');

const createBooking = asyncHandler(async (req, res) => {
  const { flight_id, passenger_ids, class: flightClass } = req.body;

  if (!flight_id || !passenger_ids || !Array.isArray(passenger_ids) || passenger_ids.length === 0 || !flightClass) {
    return res.status(400).json({
      success: false,
      message: 'Please provide flight_id, passenger_ids array, and class'
    });
  }

  if (!['economy', 'business', 'first-class'].includes(flightClass)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid class. Must be: economy, business, or first-class'
    });
  }

  const flight = await Flight.findById(flight_id);
  if (!flight) {
    return res.status(404).json({
      success: false,
      message: 'Flight not found'
    });
  }

  const passengers = await Passenger.findByIds(passenger_ids);
  if (passengers.length !== passenger_ids.length) {
    return res.status(400).json({
      success: false,
      message: 'Some passengers not found'
    });
  }

  for (const passenger of passengers) {
    if (passenger.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can only book with your own saved passengers'
      });
    }
  }

  const isAvailable = await Flight.checkAvailability(flight_id, passenger_ids.length);
  if (!isAvailable) {
    return res.status(400).json({
      success: false,
      message: 'Not enough seats available'
    });
  }

  let pricePerSeat;
  if (flightClass === 'economy') {
    pricePerSeat = parseFloat(flight.economy_price);
  } else if (flightClass === 'business') {
    pricePerSeat = parseFloat(flight.business_price);
  } else {
    pricePerSeat = parseFloat(flight.first_class_price);
  }

  const totalAmount = pricePerSeat * passenger_ids.length;
  const bookingReference = generateBookingReference();
  const seatNumbers = generateSeatNumbers(passenger_ids.length);

  const booking = await Booking.create({
    user_id: req.user.id,
    flight_id,
    booking_reference,
    passenger_count: passenger_ids.length,
    class: flightClass,
    total_amount,
    seat_numbers,
    passenger_ids
  });

  await Notification.createBookingNotification(req.user.id, booking.id, bookingReference);

  const fullBooking = await Booking.findById(booking.id);

  res.status(201).json({
    success: true,
    message: 'Booking created successfully',
    data: { booking: fullBooking }
  });
});

const getMyBookings = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  
  const filters = {
    status: req.query.status,
    payment_status: req.query.payment_status
  };

  const result = await Booking.findByUserId(req.user.id, filters, page, limit);

  res.status(200).json({
    success: true,
    data: result
  });
});

const getBookingById = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    return res.status(404).json({
      success: false,
      message: 'Booking not found'
    });
  }

  if (booking.user_id !== req.user.id && req.user.role !== 'admin' && req.user.role !== 'staff') {
    return res.status(403).json({
      success: false,
      message: 'Access denied'
    });
  }

  const passengers = await Booking.getPassengers(booking.id);

  res.status(200).json({
    success: true,
    data: { 
      booking,
      passengers
    }
  });
});

const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);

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

  if (booking.status === 'cancelled') {
    return res.status(400).json({
      success: false,
      message: 'Booking is already cancelled'
    });
  }

  const cancelledBooking = await Booking.cancel(req.params.id);

  await Notification.create({
    user_id: req.user.id,
    booking_id: booking.id,
    title: 'Booking Cancelled',
    message: `Your booking ${booking.booking_reference} has been cancelled.`,
    type: 'cancellation'
  });

  res.status(200).json({
    success: true,
    message: 'Booking cancelled successfully',
    data: { booking: cancelledBooking }
  });
});

const getBookingByReference = asyncHandler(async (req, res) => {
  const booking = await Booking.findByReference(req.params.reference);

  if (!booking) {
    return res.status(404).json({
      success: false,
      message: 'Booking not found'
    });
  }

  if (booking.user_id !== req.user.id && req.user.role !== 'admin' && req.user.role !== 'staff') {
    return res.status(403).json({
      success: false,
      message: 'Access denied'
    });
  }

  const passengers = await Booking.getPassengers(booking.id);

  res.status(200).json({
    success: true,
    data: { 
      booking,
      passengers
    }
  });
});

module.exports = {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
  getBookingByReference
};
