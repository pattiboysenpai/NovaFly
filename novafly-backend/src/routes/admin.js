const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getAllUsers,
  blockUser,
  unblockUser,
  getAllBookings,
  getRevenueReport,
  getFlightStats
} = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.use(authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/users', getAllUsers);
router.put('/users/:id/block', blockUser);
router.put('/users/:id/unblock', unblockUser);
router.get('/bookings', getAllBookings);
router.get('/revenue', getRevenueReport);
router.get('/flight-stats', getFlightStats);

module.exports = router;
