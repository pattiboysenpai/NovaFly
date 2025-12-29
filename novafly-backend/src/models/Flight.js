const { query } = require('../config/database');

class Flight {
  static async create(flightData) {
    const {
      flight_number, airline, origin, destination,
      departure_time, arrival_time, duration,
      total_seats, economy_price, business_price, first_class_price
    } = flightData;
    
    const sql = `
      INSERT INTO flights (
        flight_number, airline, origin, destination,
        departure_time, arrival_time, duration,
        total_seats, available_seats,
        economy_price, business_price, first_class_price
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $8, $9, $10, $11)
      RETURNING *
    `;
    
    const result = await query(sql, [
      flight_number, airline, origin, destination,
      departure_time, arrival_time, duration,
      total_seats, economy_price, business_price, first_class_price
    ]);
    
    return result.rows[0];
  }

  static async findById(id) {
    const sql = 'SELECT * FROM flights WHERE id = $1';
    const result = await query(sql, [id]);
    return result.rows[0];
  }

  static async findByFlightNumber(flight_number) {
    const sql = 'SELECT * FROM flights WHERE flight_number = $1';
    const result = await query(sql, [flight_number]);
    return result.rows[0];
  }

  static async update(id, updateData) {
    const {
      flight_number, airline, origin, destination,
      departure_time, arrival_time, duration,
      total_seats, available_seats,
      economy_price, business_price, first_class_price, status
    } = updateData;
    
    const sql = `
      UPDATE flights 
      SET flight_number = COALESCE($1, flight_number),
          airline = COALESCE($2, airline),
          origin = COALESCE($3, origin),
          destination = COALESCE($4, destination),
          departure_time = COALESCE($5, departure_time),
          arrival_time = COALESCE($6, arrival_time),
          duration = COALESCE($7, duration),
          total_seats = COALESCE($8, total_seats),
          available_seats = COALESCE($9, available_seats),
          economy_price = COALESCE($10, economy_price),
          business_price = COALESCE($11, business_price),
          first_class_price = COALESCE($12, first_class_price),
          status = COALESCE($13, status),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $14
      RETURNING *
    `;
    
    const result = await query(sql, [
      flight_number, airline, origin, destination,
      departure_time, arrival_time, duration,
      total_seats, available_seats,
      economy_price, business_price, first_class_price, status, id
    ]);
    
    return result.rows[0];
  }

  static async delete(id) {
    const sql = 'DELETE FROM flights WHERE id = $1 RETURNING id';
    const result = await query(sql, [id]);
    return result.rows[0];
  }

  static async search(filters = {}, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    let whereClauses = [];
    let params = [];
    let paramCount = 1;

    if (filters.origin) {
      whereClauses.push(`LOWER(origin) LIKE LOWER($${paramCount})`);
      params.push(`%${filters.origin}%`);
      paramCount++;
    }

    if (filters.destination) {
      whereClauses.push(`LOWER(destination) LIKE LOWER($${paramCount})`);
      params.push(`%${filters.destination}%`);
      paramCount++;
    }

    if (filters.date) {
      whereClauses.push(`DATE(departure_time) = $${paramCount}`);
      params.push(filters.date);
      paramCount++;
    }

    if (filters.airline) {
      whereClauses.push(`LOWER(airline) LIKE LOWER($${paramCount})`);
      params.push(`%${filters.airline}%`);
      paramCount++;
    }

    if (filters.status) {
      whereClauses.push(`status = $${paramCount}`);
      params.push(filters.status);
      paramCount++;
    }

    if (filters.min_price) {
      whereClauses.push(`economy_price >= $${paramCount}`);
      params.push(filters.min_price);
      paramCount++;
    }

    if (filters.max_price) {
      whereClauses.push(`economy_price <= $${paramCount}`);
      params.push(filters.max_price);
      paramCount++;
    }

    if (filters.max_duration) {
      whereClauses.push(`duration <= $${paramCount}`);
      params.push(filters.max_duration);
      paramCount++;
    }

    const whereClause = whereClauses.length > 0 
      ? `WHERE ${whereClauses.join(' AND ')}` 
      : '';

    let orderClause = 'ORDER BY departure_time ASC';
    if (filters.sort_by === 'price_asc') {
      orderClause = 'ORDER BY economy_price ASC';
    } else if (filters.sort_by === 'price_desc') {
      orderClause = 'ORDER BY economy_price DESC';
    } else if (filters.sort_by === 'duration_asc') {
      orderClause = 'ORDER BY duration ASC';
    } else if (filters.sort_by === 'duration_desc') {
      orderClause = 'ORDER BY duration DESC';
    }
    
    const sql = `
      SELECT * FROM flights
      ${whereClause}
      ${orderClause}
      LIMIT $${paramCount} OFFSET $${paramCount + 1}
    `;
    
    params.push(limit, offset);
    
    const countSql = `SELECT COUNT(*) FROM flights ${whereClause}`;
    const countParams = params.slice(0, -2);
    
    const [flights, count] = await Promise.all([
      query(sql, params),
      query(countSql, countParams)
    ]);
    
    return {
      flights: flights.rows,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(count.rows[0].count / limit),
        totalFlights: parseInt(count.rows[0].count),
        limit
      }
    };
  }

  static async updateAvailableSeats(id, change) {
    const sql = `
      UPDATE flights 
      SET available_seats = available_seats + $1,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `;
    const result = await query(sql, [change, id]);
    return result.rows[0];
  }

  static async checkAvailability(id, seatsNeeded) {
    const sql = 'SELECT available_seats FROM flights WHERE id = $1';
    const result = await query(sql, [id]);
    if (result.rows.length === 0) return false;
    return result.rows[0].available_seats >= seatsNeeded;
  }

  static async getUpcomingFlights(limit = 10) {
    const sql = `
      SELECT * FROM flights
      WHERE departure_time > CURRENT_TIMESTAMP
      AND status = 'scheduled'
      ORDER BY departure_time ASC
      LIMIT $1
    `;
    const result = await query(sql, [limit]);
    return result.rows;
  }
}

module.exports = Flight;
