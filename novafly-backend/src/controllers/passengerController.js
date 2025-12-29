const Passenger = require('../models/Passenger');
const { asyncHandler } = require('../middleware/errorHandler');

const createPassenger = asyncHandler(async (req, res) => {
  const { name, passport_number, date_of_birth, nationality } = req.body;

  if (!name || !passport_number || !date_of_birth || !nationality) {
    return res.status(400).json({
      success: false,
      message: 'Please provide all required fields'
    });
  }

  const passenger = await Passenger.create({
    user_id: req.user.id,
    name,
    passport_number,
    date_of_birth,
    nationality
  });

  res.status(201).json({
    success: true,
    message: 'Passenger saved successfully',
    data: { passenger }
  });
});

const getMyPassengers = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;

  const result = await Passenger.findByUserId(req.user.id, page, limit);

  res.status(200).json({
    success: true,
    data: result
  });
});

const getPassengerById = asyncHandler(async (req, res) => {
  const passenger = await Passenger.findById(req.params.id);

  if (!passenger) {
    return res.status(404).json({
      success: false,
      message: 'Passenger not found'
    });
  }

  if (passenger.user_id !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: 'Access denied'
    });
  }

  res.status(200).json({
    success: true,
    data: { passenger }
  });
});

const updatePassenger = asyncHandler(async (req, res) => {
  const passenger = await Passenger.findById(req.params.id);

  if (!passenger) {
    return res.status(404).json({
      success: false,
      message: 'Passenger not found'
    });
  }

  if (passenger.user_id !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: 'Access denied'
    });
  }

  const updatedPassenger = await Passenger.update(req.params.id, req.user.id, req.body);

  res.status(200).json({
    success: true,
    message: 'Passenger updated successfully',
    data: { passenger: updatedPassenger }
  });
});

const deletePassenger = asyncHandler(async (req, res) => {
  const passenger = await Passenger.findById(req.params.id);

  if (!passenger) {
    return res.status(404).json({
      success: false,
      message: 'Passenger not found'
    });
  }

  if (passenger.user_id !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: 'Access denied'
    });
  }

  await Passenger.delete(req.params.id, req.user.id);

  res.status(200).json({
    success: true,
    message: 'Passenger deleted successfully'
  });
});

module.exports = {
  createPassenger,
  getMyPassengers,
  getPassengerById,
  updatePassenger,
  deletePassenger
};
