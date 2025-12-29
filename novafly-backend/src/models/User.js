const { query } = require('../config/database');
const { hashPassword } = require('../utils/passwordUtils');

class User {
  static async create(userData) {
    const { name, email, password, phone, passport_number, role = 'user' } = userData;
    const hashedPassword = await hashPassword(password);
    
    const sql = `
      INSERT INTO users (name, email, password, phone, passport_number, role)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, name, email, phone, passport_number, role, is_blocked, created_at
    `;
    
    const result = await query(sql, [name, email, hashedPassword, phone, passport_number, role]);
    return result.rows[0];
  }

  static async findByEmail(email) {
    const sql = 'SELECT * FROM users WHERE email = $1';
    const result = await query(sql, [email]);
    return result.rows[0];
  }

  static async findById(id) {
    const sql = 'SELECT id, name, email, phone, passport_number, role, is_blocked, created_at FROM users WHERE id = $1';
    const result = await query(sql, [id]);
    return result.rows[0];
  }

  static async findByIdWithPassword(id) {
    const sql = 'SELECT * FROM users WHERE id = $1';
    const result = await query(sql, [id]);
    return result.rows[0];
  }

  static async update(id, updateData) {
    const { name, phone, passport_number } = updateData;
    
    const sql = `
      UPDATE users 
      SET name = COALESCE($1, name),
          phone = COALESCE($2, phone),
          passport_number = COALESCE($3, passport_number),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $4
      RETURNING id, name, email, phone, passport_number, role, is_blocked, created_at, updated_at
    `;
    
    const result = await query(sql, [name, phone, passport_number, id]);
    return result.rows[0];
  }

  static async updatePassword(id, newPassword) {
    const hashedPassword = await hashPassword(newPassword);
    
    const sql = `
      UPDATE users 
      SET password = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING id
    `;
    
    const result = await query(sql, [hashedPassword, id]);
    return result.rows[0];
  }

  static async setBlockStatus(id, isBlocked) {
    const sql = `
      UPDATE users 
      SET is_blocked = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING id, name, email, is_blocked
    `;
    
    const result = await query(sql, [isBlocked, id]);
    return result.rows[0];
  }

  static async getAll(page = 1, limit = 10, filters = {}) {
    const offset = (page - 1) * limit;
    let whereClauses = [];
    let params = [];
    let paramCount = 1;

    if (filters.role) {
      whereClauses.push(`role = $${paramCount}`);
      params.push(filters.role);
      paramCount++;
    }

    if (filters.is_blocked !== undefined) {
      whereClauses.push(`is_blocked = $${paramCount}`);
      params.push(filters.is_blocked);
      paramCount++;
    }

    const whereClause = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';
    
    const sql = `
      SELECT id, name, email, phone, passport_number, role, is_blocked, created_at
      FROM users
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT $${paramCount} OFFSET $${paramCount + 1}
    `;
    
    params.push(limit, offset);
    
    const countSql = `SELECT COUNT(*) FROM users ${whereClause}`;
    const countParams = params.slice(0, -2);
    
    const [users, count] = await Promise.all([
      query(sql, params),
      query(countSql, countParams)
    ]);
    
    return {
      users: users.rows,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(count.rows[0].count / limit),
        totalUsers: parseInt(count.rows[0].count),
        limit
      }
    };
  }

  static async emailExists(email) {
    const sql = 'SELECT id FROM users WHERE email = $1';
    const result = await query(sql, [email]);
    return result.rows.length > 0;
  }

  static async passportExists(passport_number) {
    const sql = 'SELECT id FROM users WHERE passport_number = $1';
    const result = await query(sql, [passport_number]);
    return result.rows.length > 0;
  }

  static async delete(id) {
    const sql = 'DELETE FROM users WHERE id = $1 RETURNING id';
    const result = await query(sql, [id]);
    return result.rows[0];
  }
}

module.exports = User;
