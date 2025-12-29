const { query } = require('../config/database');

class Passenger {
  static async create(passengerData) {
    const { user_id, name, passport_number, date_of_birth, nationality } = passengerData;
    
    const sql = `
      INSERT INTO passengers (user_id, name, passport_number, date_of_birth, nationality)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    
    const result = await query(sql, [user_id, name, passport_number, date_of_birth, nationality]);
    return result.rows[0];
  }

  static async findById(id) {
    const sql = 'SELECT * FROM passengers WHERE id = $1';
    const result = await query(sql, [id]);
    return result.rows[0];
  }

  static async findByUserId(user_id, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    
    const sql = `
      SELECT * FROM passengers
      WHERE user_id = $1
      ORDER BY created_at DESC
      LIMIT $2 OFFSET $3
    `;
    
    const countSql = 'SELECT COUNT(*) FROM passengers WHERE user_id = $1';
    
    const [passengers, count] = await Promise.all([
      query(sql, [user_id, limit, offset]),
      query(countSql, [user_id])
    ]);
    
    return {
      passengers: passengers.rows,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(count.rows[0].count / limit),
        totalPassengers: parseInt(count.rows[0].count),
        limit
      }
    };
  }

  static async update(id, user_id, updateData) {
    const { name, passport_number, date_of_birth, nationality } = updateData;
    
    const sql = `
      UPDATE passengers 
      SET name = COALESCE($1, name),
          passport_number = COALESCE($2, passport_number),
          date_of_birth = COALESCE($3, date_of_birth),
          nationality = COALESCE($4, nationality),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $5 AND user_id = $6
      RETURNING *
    `;
    
    const result = await query(sql, [name, passport_number, date_of_birth, nationality, id, user_id]);
    return result.rows[0];
  }

  static async delete(id, user_id) {
    const sql = 'DELETE FROM passengers WHERE id = $1 AND user_id = $2 RETURNING id';
    const result = await query(sql, [id, user_id]);
    return result.rows[0];
  }

  static async findByIds(ids) {
    const sql = `
      SELECT * FROM passengers
      WHERE id = ANY($1::int[])
    `;
    const result = await query(sql, [ids]);
    return result.rows;
  }

  static async checkOwnership(id, user_id) {
    const sql = 'SELECT id FROM passengers WHERE id = $1 AND user_id = $2';
    const result = await query(sql, [id, user_id]);
    return result.rows.length > 0;
  }
}

module.exports = Passenger;
