const { query } = require('../config/database');

class Payment {
  static async create(paymentData) {
    const { booking_id, amount, payment_method, transaction_id } = paymentData;
    
    const sql = `
      INSERT INTO payments (booking_id, amount, payment_method, transaction_id, status)
      VALUES ($1, $2, $3, $4, 'pending')
      RETURNING *
    `;
    
    const result = await query(sql, [booking_id, amount, payment_method, transaction_id]);
    return result.rows[0];
  }

  static async findById(id) {
    const sql = 'SELECT * FROM payments WHERE id = $1';
    const result = await query(sql, [id]);
    return result.rows[0];
  }

  static async findByBookingId(booking_id) {
    const sql = 'SELECT * FROM payments WHERE booking_id = $1';
    const result = await query(sql, [booking_id]);
    return result.rows[0];
  }

  static async findByTransactionId(transaction_id) {
    const sql = 'SELECT * FROM payments WHERE transaction_id = $1';
    const result = await query(sql, [transaction_id]);
    return result.rows[0];
  }

  static async updateStatus(id, status) {
    const sql = `
      UPDATE payments 
      SET status = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `;
    const result = await query(sql, [status, id]);
    return result.rows[0];
  }

  static async getAll(filters = {}, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    let whereClauses = [];
    let params = [];
    let paramCount = 1;

    if (filters.status) {
      whereClauses.push(`status = $${paramCount}`);
      params.push(filters.status);
      paramCount++;
    }

    if (filters.payment_method) {
      whereClauses.push(`payment_method = $${paramCount}`);
      params.push(filters.payment_method);
      paramCount++;
    }

    const whereClause = whereClauses.length > 0 
      ? `WHERE ${whereClauses.join(' AND ')}` 
      : '';
    
    const sql = `
      SELECT * FROM payments
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT $${paramCount} OFFSET $${paramCount + 1}
    `;
    
    params.push(limit, offset);
    
    const countSql = `SELECT COUNT(*) FROM payments ${whereClause}`;
    const countParams = params.slice(0, -2);
    
    const [payments, count] = await Promise.all([
      query(sql, params),
      query(countSql, countParams)
    ]);
    
    return {
      payments: payments.rows,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(count.rows[0].count / limit),
        totalPayments: parseInt(count.rows[0].count),
        limit
      }
    };
  }

  static async getTotalRevenue() {
    const sql = `
      SELECT SUM(amount) as total_revenue
      FROM payments
      WHERE status = 'completed'
    `;
    const result = await query(sql);
    return parseFloat(result.rows[0].total_revenue || 0);
  }
}

module.exports = Payment;
