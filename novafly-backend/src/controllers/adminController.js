const User = require('../models/User');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const Flight = require('../models/Flight');
const { query } = require('../config/database');
const { asyncHandler } = require('../middleware/errorHandler');

const getDashboardStats = asyncHandler(async (req, res) => {
  const [usersResult, bookingsResult, revenueResult, flightsResult] = await Promise.all([
    query('SELECT COUNT(*) as total FROM users WHERE role = $1', ['user']),
    query('SELECT COUNT(*) as total FROM bookings'),
    query("SELECT SUM(amount) as total FROM payments WHERE status = 'completed'"),
    query('SELECT COUNT(*) as total FROM flights')
  ]);

  const pendingBookings = await query(
    "SELECT COUNT(*) as total FROM bookings WHERE status = 'pending'"
  );

  const confirmedBookings = await query(
    "SELECT COUNT(*) as total FROM bookings WHERE status = 'confirmed'"
  );

  const cancelledBookings = await query(
    "SELECT COUNT(*) as total FROM bookings WHERE status = 'cancelled'"
  );

  const todayRevenue = await query(
    `SELECT SUM(amount) as total FROM payments 
     WHERE status = 'completed' 
     AND DATE(created_at) = CURRENT_DATE`
  );

  const recentBookings = await query(
    `SELECT b.*, u.name as user_name, u.email as user_email,
            f.flight_number, f.origin, f.destination
     FROM bookings b
     JOIN users u ON b.user_id = u.id
     JOIN flights f ON b.flight_id = f.id
     ORDER BY b.created_at DESC
     LIMIT 10`
  );

  res.status(200).json({
    success: true,
    data: {
      stats: {
        totalUsers: parseInt(usersResult.rows[0].total),
        totalBookings: parseInt(bookingsResult.rows[0].total),
        totalRevenue: parseFloat(revenueResult.rows[0].total || 0),
        totalFlights: parseInt(flightsResult.rows[0].total),
        pendingBookings: parseInt(pendingBookings.rows[0].total),
        confirmedBookings: parseInt(confirmedBookings.rows[0].total),
        cancelledBookings: parseInt(cancelledBookings.rows[0].total),
        todayRevenue: parseFloat(todayRevenue.rows[0].total || 0)
      },
      recentBookings: recentBookings.rows
    }
  });
});

const getAllUsers = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  
  const filters = {
    role: req.query.role,
    is_blocked: req.query.is_blocked === 'true' ? true : req.query.is_blocked === 'false' ? false : undefined
  };

  const result = await User.getAll(page, limit, filters);

  res.status(200).json({
    success: true,
    data: result
  });
});

const blockUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }

  if (user.role === 'admin') {
    return res.status(400).json({
      success: false,
      message: 'Cannot block admin users'
    });
  }

  const updatedUser = await User.setBlockStatus(req.params.id, true);

  res.status(200).json({
    success: true,
    message: 'User blocked successfully',
    data: { user: updatedUser }
  });
});

const unblockUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }

  const updatedUser = await User.setBlockStatus(req.params.id, false);

  res.status(200).json({
    success: true,
    message: 'User unblocked successfully',
    data: { user: updatedUser }
  });
});

const getAllBookings = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  
  const filters = {
    status: req.query.status,
    payment_status: req.query.payment_status,
    user_id: req.query.user_id
  };

  const result = await Booking.getAll(filters, page, limit);

  res.status(200).json({
    success: true,
    data: result
  });
});

const getRevenueReport = asyncHandler(async (req, res) => {
  const { start_date, end_date, group_by = 'day' } = req.query;

  let dateFormat;
  if (group_by === 'month') {
    dateFormat = 'YYYY-MM';
  } else if (group_by === 'year') {
    dateFormat = 'YYYY';
  } else {
    dateFormat = 'YYYY-MM-DD';
  }

  let whereClauses = ["status = 'completed'"];
  let params = [];
  let paramCount = 1;

  if (start_date) {
    whereClauses.push(`DATE(created_at) >= $${paramCount}`);
    params.push(start_date);
    paramCount++;
  }

  if (end_date) {
    whereClauses.push(`DATE(created_at) <= $${paramCount}`);
    params.push(end_date);
    paramCount++;
  }

  const whereClause = whereClauses.join(' AND ');

  const revenueSql = `
    SELECT 
      TO_CHAR(created_at, $${paramCount}) as period,
      COUNT(*) as transaction_count,
      SUM(amount) as total_revenue,
      AVG(amount) as avg_transaction
    FROM payments
    WHERE ${whereClause}
    GROUP BY period
    ORDER BY period DESC
  `;

  params.push(dateFormat);

  const result = await query(revenueSql, params);

  const totalRevenue = await Payment.getTotalRevenue();

  res.status(200).json({
    success: true,
    data: {
      report: result.rows,
      summary: {
        totalRevenue,
        reportPeriod: { start_date, end_date },
        groupBy: group_by
      }
    }
  });
});

const getFlightStats = asyncHandler(async (req, res) => {
  const upcomingFlights = await Flight.getUpcomingFlights(10);
  
  const popularRoutes = await query(`
    SELECT 
      f.origin,
      f.destination,
      COUNT(b.id) as booking_count,
      SUM(b.passenger_count) as total_passengers
    FROM flights f
    JOIN bookings b ON f.id = b.flight_id
    WHERE b.status != 'cancelled'
    GROUP BY f.origin, f.destination
    ORDER BY booking_count DESC
    LIMIT 10
  `);

  const occupancyRate = await query(`
    SELECT 
      AVG((f.total_seats - f.available_seats)::FLOAT / f.total_seats * 100) as avg_occupancy
    FROM flights f
    WHERE f.status = 'scheduled'
  `);

  res.status(200).json({
    success: true,
    data: {
      upcomingFlights,
      popularRoutes: popularRoutes.rows,
      averageOccupancyRate: parseFloat(occupancyRate.rows[0].avg_occupancy || 0).toFixed(2)
    }
  });
});

module.exports = {
  getDashboardStats,
  getAllUsers,
  blockUser,
  unblockUser,
  getAllBookings,
  getRevenueReport,
  getFlightStats
};
