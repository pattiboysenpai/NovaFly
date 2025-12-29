const Notification = require('../models/Notification');
const { asyncHandler } = require('../middleware/errorHandler');

const getMyNotifications = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  
  const filters = {};
  if (req.query.is_read !== undefined) {
    filters.is_read = req.query.is_read === 'true';
  }
  if (req.query.type) {
    filters.type = req.query.type;
  }

  const result = await Notification.findByUserId(req.user.id, filters, page, limit);
  const unreadCount = await Notification.getUnreadCount(req.user.id);

  res.status(200).json({
    success: true,
    data: {
      ...result,
      unreadCount
    }
  });
});

const markNotificationAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findById(req.params.id);

  if (!notification) {
    return res.status(404).json({
      success: false,
      message: 'Notification not found'
    });
  }

  if (notification.user_id !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: 'Access denied'
    });
  }

  const updatedNotification = await Notification.markAsRead(req.params.id, req.user.id);

  res.status(200).json({
    success: true,
    message: 'Notification marked as read',
    data: { notification: updatedNotification }
  });
});

const deleteNotification = asyncHandler(async (req, res) => {
  const notification = await Notification.findById(req.params.id);

  if (!notification) {
    return res.status(404).json({
      success: false,
      message: 'Notification not found'
    });
  }

  if (notification.user_id !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: 'Access denied'
    });
  }

  await Notification.delete(req.params.id, req.user.id);

  res.status(200).json({
    success: true,
    message: 'Notification deleted successfully'
  });
});

const markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.markAllAsRead(req.user.id);

  res.status(200).json({
    success: true,
    message: 'All notifications marked as read'
  });
});

module.exports = {
  getMyNotifications,
  markNotificationAsRead,
  deleteNotification,
  markAllAsRead
};
