const { query } = require('../config/database');

class Notification {
  static async create(notificationData) {
    const { user_id, booking_id, title, message, type } = notificationData;
    
    const sql = `
      INSERT INTO notifications (user_id, booking_id, title, message, type)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    
    const result = await query(sql, [user_id, booking_id, title, message, type]);
    return result.rows[0];
  }

  static async findById(id) {
    const sql = 'SELECT * FROM notifications WHERE id = $1';
    const result = await query(sql, [id]);
    return result.rows[0];
  }

  static async findByUserId(user_id, filters = {}, page = 1, limit = 20) {
    const offset = (page - 1) * limit;
    let whereClauses = ['user_id = $1'];
    let params = [user_id];
    let paramCount = 2;

    if (filters.is_read !== undefined) {
      whereClauses.push(`is_read = $${paramCount}`);
      params.push(filters.is_read);
      paramCount++;
    }

    if (filters.type) {
      whereClauses.push(`type = $${paramCount}`);
      params.push(filters.type);
      paramCount++;
    }

    const whereClause = whereClauses.join(' AND ');
    
    const sql = `
      SELECT * FROM notifications
      WHERE ${whereClause}
      ORDER BY created_at DESC
      LIMIT $${paramCount} OFFSET $${paramCount + 1}
    `;
    
    params.push(limit, offset);
    
    const countSql = `SELECT COUNT(*) FROM notifications WHERE ${whereClause}`;
    const countParams = params.slice(0, -2);
    
    const [notifications, count] = await Promise.all([
      query(sql, params),
      query(countSql, countParams)
    ]);
    
    return {
      notifications: notifications.rows,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(count.rows[0].count / limit),
        totalNotifications: parseInt(count.rows[0].count),
        limit
      }
    };
  }

  static async markAsRead(id, user_id) {
    const sql = `
      UPDATE notifications 
      SET is_read = true
      WHERE id = $1 AND user_id = $2
      RETURNING *
    `;
    const result = await query(sql, [id, user_id]);
    return result.rows[0];
  }

  static async markAllAsRead(user_id) {
    const sql = `
      UPDATE notifications 
      SET is_read = true
      WHERE user_id = $1 AND is_read = false
      RETURNING COUNT(*)
    `;
    const result = await query(sql, [user_id]);
    return result.rows[0];
  }

  static async delete(id, user_id) {
    const sql = 'DELETE FROM notifications WHERE id = $1 AND user_id = $2 RETURNING id';
    const result = await query(sql, [id, user_id]);
    return result.rows[0];
  }

  static async getUnreadCount(user_id) {
    const sql = 'SELECT COUNT(*) FROM notifications WHERE user_id = $1 AND is_read = false';
    const result = await query(sql, [user_id]);
    return parseInt(result.rows[0].count);
  }

  static async createBookingNotification(user_id, booking_id, booking_reference) {
    return await this.create({
      user_id,
      booking_id,
      title: 'Booking Confirmed',
      message: `Your booking ${booking_reference} has been confirmed successfully!`,
      type: 'booking_confirmed'
    });
  }

  static async createPaymentNotification(user_id, booking_id, amount) {
    return await this.create({
      user_id,
      booking_id,
      title: 'Payment Received',
      message: `Payment of $${amount} has been received for your booking.`,
      type: 'payment_received'
    });
  }
}

module.exports = Notification;
