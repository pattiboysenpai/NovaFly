const Flight = require('../models/Flight');
const { asyncHandler } = require('../middleware/errorHandler');

const createFlight = asyncHandler(async (req, res) => {
  const {
    flight_number, airline, origin, destination,
    departure_time, arrival_time, duration,
    total_seats, economy_price, business_price, first_class_price
  } = req.body;

  if (!flight_number || !airline || !origin || !destination ||
      !departure_time || !arrival_time || !duration ||
      !total_seats || !economy_price || !business_price || !first_class_price) {
    return res.status(400).json({
      success: false,
      message: 'Please provide all required fields'
    });
  }

  const existingFlight = await Flight.findByFlightNumber(flight_number);
  if (existingFlight) {
    return res.status(409).json({
      success: false,
      message: 'Flight number already exists'
    });
  }

  const flight = await Flight.create({
    flight_number, airline, origin, destination,
    departure_time, arrival_time, duration,
    total_seats, economy_price, business_price, first_class_price
  });

  res.status(201).json({
    success: true,
    message: 'Flight created successfully',
    data: { flight }
  });
});

const getAllFlights = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  
  const filters = {
    origin: req.query.origin,
    destination: req.query.destination,
    date: req.query.date,
    airline: req.query.airline,
    status: req.query.status,
    min_price: req.query.min_price,
    max_price: req.query.max_price,
    max_duration: req.query.max_duration,
    sort_by: req.query.sort_by
  };

  const result = await Flight.search(filters, page, limit);

  res.status(200).json({
    success: true,
    data: result
  });
});

const getFlightById = asyncHandler(async (req, res) => {
  const flight = await Flight.findById(req.params.id);

  if (!flight) {
    return res.status(404).json({
      success: false,
      message: 'Flight not found'
    });
  }

  res.status(200).json({
    success: true,
    data: { flight }
  });
});

const updateFlight = asyncHandler(async (req, res) => {
  const flight = await Flight.findById(req.params.id);

  if (!flight) {
    return res.status(404).json({
      success: false,
      message: 'Flight not found'
    });
  }

  const updatedFlight = await Flight.update(req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: 'Flight updated successfully',
    data: { flight: updatedFlight }
  });
});

const deleteFlight = asyncHandler(async (req, res) => {
  const flight = await Flight.findById(req.params.id);

  if (!flight) {
    return res.status(404).json({
      success: false,
      message: 'Flight not found'
    });
  }

  await Flight.delete(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Flight deleted successfully'
  });
});

const searchFlights = asyncHandler(async (req, res) => {
  const { origin, destination, date } = req.query;

  if (!origin || !destination) {
    return res.status(400).json({
      success: false,
      message: 'Please provide origin and destination'
    });
  }

  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;

  const filters = {
    origin,
    destination,
    date,
    status: 'scheduled',
    sort_by: req.query.sort_by || 'departure_time'
  };

  const result = await Flight.search(filters, page, limit);

  res.status(200).json({
    success: true,
    data: result
  });
});

module.exports = {
  createFlight,
  getAllFlights,
  getFlightById,
  updateFlight,
  deleteFlight,
  searchFlights
};
