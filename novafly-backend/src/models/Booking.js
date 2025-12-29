const { query, getClient } = require('../config/database');

class Booking {
  static async create(bookingData) {
    const {
      user_id, flight_id, booking_reference, passenger_count,
      class: flightClass, total_amount, seat_numbers, passenger_ids
    } = bookingData;
    
    const client = await getClient();
    
    try {
      await client.query('BEGIN');
      
      // Create booking
      const bookingSql = `
        INSERT INTO bookings (
          user_id, flight_id, booking_reference, passenger_count,
          class, total_amount, seat_numbers, status, payment_status
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, 'pending', 'pending')
        RETURNING *
      `;
      
      const bookingResult = await client.query(bookingSql, [
        user_id, flight_id, booking_reference, passenger_count,
        flightClass, total_amount, seat_numbers
      ]);
      
      const booking = bookingResult.rows[0];
      
      // Link passengers to booking
      if (passenger_ids && passenger_ids.length > 0) {
        for (let i = 0; i < passenger_ids.length; i++) {
          const linkSql = `
            INSERT INTO booking_passengers (booking_id, passenger_id, seat_number)
            VALUES ($1, $2, $3)
          `;
          await client.query(linkSql, [booking.id, passenger_ids[i], seat_numbers[i]]);
        }
      }
      
      // Update flight available seats
      const updateFlightSql = `
        UPDATE flights
        SET available_seats = available_seats - $1
        WHERE id = $2
        RETURNING available_seats
      `;
      
      await client.query(updateFlightSql, [passenger_count, flight_id]);
      
      await client.query('COMMIT');
      
      return booking;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  static async findById(id) {
    const sql = `
      SELECT b.*, 
             f.flight_number, f.airline, f.origin, f.destination,
             f.departure_time, f.arrival_time,
             u.name as user_name, u.email as user_email
      FROM bookings b
      JOIN flights f ON b.flight_id = f.id
      JOIN users u ON b.user_id = u.id
      WHERE b.id = $1
    `;
    const result = await query(sql, [id]);
    return result.rows[0];
  }

  static async findByReference(booking_reference) {
    const sql = `
      SELECT b.*, 
             f.flight_number, f.airline, f.origin, f.destination,
             f.departure_time, f.arrival_time,
             u.name as user_name, u.email as user_email
      FROM bookings b
      JOIN flights f ON b.flight_id = f.id
      JOIN users u ON b.user_id = u.id
      WHERE b.booking_reference = $1
    `;
    const result = await query(sql, [booking_reference]);
    return result.rows[0];
  }

  static async findByUserId(user_id, filters = {}, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    let whereClauses = ['b.user_id = $1'];
    let params = [user_id];
    let paramCount = 2;

    if (filters.status) {
      whereClauses.push(`b.status = $${paramCount}`);
      params.push(filters.status);
      paramCount++;
    }

    if (filters.payment_status) {
      whereClauses.push(`b.payment_status = $${paramCount}`);
      params.push(filters.payment_status);
      paramCount++;
    }

    const whereClause = whereClauses.join(' AND ');
    
    const sql = `
      SELECT b.*, 
             f.flight_number, f.airline, f.origin, f.destination,
             f.departure_time, f.arrival_time
      FROM bookings b
      JOIN flights f ON b.flight_id = f.id
      WHERE ${whereClause}
      ORDER BY b.created_at DESC
      LIMIT $${paramCount} OFFSET $${paramCount + 1}
    `;
    
    params.push(limit, offset);
    
    const countSql = `
      SELECT COUNT(*) FROM bookings b WHERE ${whereClause}
    `;
    const countParams = params.slice(0, -2);
    
    const [bookings, count] = await Promise.all([
      query(sql, params),
      query(countSql, countParams)
    ]);
    
    return {
      bookings: bookings.rows,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(count.rows[0].count / limit),
        totalBookings: parseInt(count.rows[0].count),
        limit
      }
    };
  }

  static async getAll(filters = {}, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    let whereClauses = [];
    let params = [];
    let paramCount = 1;

    if (filters.status) {
      whereClauses.push(`b.status = $${paramCount}`);
      params.push(filters.status);
      paramCount++;
    }

    if (filters.payment_status) {
      whereClauses.push(`b.payment_status = $${paramCount}`);
      params.push(filters.payment_status);
      paramCount++;
    }

    if (filters.user_id) {
      whereClauses.push(`b.user_id = $${paramCount}`);
      params.push(filters.user_id);
      paramCount++;
    }

    const whereClause = whereClauses.length > 0 
      ? `WHERE ${whereClauses.join(' AND ')}` 
      : '';
    
    const sql = `
      SELECT b.*, 
             f.flight_number, f.airline, f.origin, f.destination,
             f.departure_time, f.arrival_time,
             u.name as user_name, u.email as user_email
      FROM bookings b
      JOIN flights f ON b.flight_id = f.id
      JOIN users u ON b.user_id = u.id
      ${whereClause}
      ORDER BY b.created_at DESC
      LIMIT $${paramCount} OFFSET $${paramCount + 1}
    `;
    
    params.push(limit, offset);
    
    const countSql = `SELECT COUNT(*) FROM bookings b ${whereClause}`;
    const countParams = params.slice(0, -2);
    
    const [bookings, count] = await Promise.all([
      query(sql, params),
      query(countSql, countParams)
    ]);
    
    return {
      bookings: bookings.rows,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(count.rows[0].count / limit),
        totalBookings: parseInt(count.rows[0].count),
        limit
      }
    };
  }

  static async updateStatus(id, status) {
    const sql = `
      UPDATE bookings 
      SET status = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `;
    const result = await query(sql, [status, id]);
    return result.rows[0];
  }

  static async updatePaymentStatus(id, payment_status) {
    const sql = `
      UPDATE bookings 
      SET payment_status = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `;
    const result = await query(sql, [payment_status, id]);
    return result.rows[0];
  }

  static async cancel(id) {
    const client = await getClient();
    
    try {
      await client.query('BEGIN');
      
      // Get booking details
      const bookingSql = 'SELECT * FROM bookings WHERE id = $1';
      const bookingResult = await client.query(bookingSql, [id]);
      const booking = bookingResult.rows[0];
      
      if (!booking) {
        throw new Error('Booking not found');
      }
      
      // Update booking status
      const updateSql = `
        UPDATE bookings 
        SET status = 'cancelled', updated_at = CURRENT_TIMESTAMP
        WHERE id = $1
        RETURNING *
      `;
      const result = await client.query(updateSql, [id]);
      
      // Refund seats to flight
      const refundSeatsSql = `
        UPDATE flights
        SET available_seats = available_seats + $1
        WHERE id = $2
      `;
      await client.query(refundSeatsSql, [booking.passenger_count, booking.flight_id]);
      
      await client.query('COMMIT');
      
      return result.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  static async getPassengers(booking_id) {
    const sql = `
      SELECT p.*, bp.seat_number
      FROM passengers p
      JOIN booking_passengers bp ON p.id = bp.passenger_id
      WHERE bp.booking_id = $1
    `;
    const result = await query(sql, [booking_id]);
    return result.rows;
  }
}

module.exports = Booking;
