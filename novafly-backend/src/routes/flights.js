const express = require('express');
const router = express.Router();
const {
  createFlight,
  getAllFlights,
  getFlightById,
  updateFlight,
  deleteFlight,
  searchFlights
} = require('../controllers/flightController');
const { authenticate, authorize } = require('../middleware/auth');

router.post('/', authenticate, authorize('admin'), createFlight);
router.get('/', getAllFlights);
router.get('/search', searchFlights);
router.get('/:id', getFlightById);
router.put('/:id', authenticate, authorize('admin'), updateFlight);
router.delete('/:id', authenticate, authorize('admin'), deleteFlight);

module.exports = router;
