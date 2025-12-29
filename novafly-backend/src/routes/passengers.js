const express = require('express');
const router = express.Router();
const {
  createPassenger,
  getMyPassengers,
  getPassengerById,
  updatePassenger,
  deletePassenger
} = require('../controllers/passengerController');
const { authenticate } = require('../middleware/auth');

router.post('/', authenticate, createPassenger);
router.get('/', authenticate, getMyPassengers);
router.get('/:id', authenticate, getPassengerById);
router.put('/:id', authenticate, updatePassenger);
router.delete('/:id', authenticate, deletePassenger);

module.exports = router;
