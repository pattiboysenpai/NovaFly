const express = require('express');
const router = express.Router();
const {
  getMyNotifications,
  markNotificationAsRead,
  deleteNotification,
  markAllAsRead
} = require('../controllers/notificationController');
const { authenticate } = require('../middleware/auth');

router.get('/', authenticate, getMyNotifications);
router.put('/:id/read', authenticate, markNotificationAsRead);
router.put('/read-all', authenticate, markAllAsRead);
router.delete('/:id', authenticate, deleteNotification);

module.exports = router;
