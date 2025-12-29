const app = require('./src/app');
const { pool } = require('./src/config/database');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Test database connection
    await pool.query('SELECT NOW()');
    console.log('✅ Database connection successful');

    // Start server
    app.listen(PORT, () => {
      console.log('\n' + '='.repeat(60));
      console.log('🚀 NOVAFLY FLIGHT BOOKING SYSTEM - ALL PHASES COMPLETE');
      console.log('='.repeat(60));
      console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🌐 Server running on: http://localhost:${PORT}`);
      console.log(`🔗 Health check: http://localhost:${PORT}/health`);
      console.log('\n📡 API Endpoints:');
      console.log(`   - Auth:          http://localhost:${PORT}/api/auth`);
      console.log(`   - Flights:       http://localhost:${PORT}/api/flights`);
      console.log(`   - Passengers:    http://localhost:${PORT}/api/passengers`);
      console.log(`   - Bookings:      http://localhost:${PORT}/api/bookings`);
      console.log(`   - Payments:      http://localhost:${PORT}/api/payments`);
      console.log(`   - Notifications: http://localhost:${PORT}/api/notifications`);
      console.log(`   - Admin:         http://localhost:${PORT}/api/admin`);
      console.log('\n✅ All 5 Phases Implemented:');
      console.log('   ✓ Phase 1: Authentication & Authorization');
      console.log('   ✓ Phase 2: Flight Management');
      console.log('   ✓ Phase 3: Passenger & Booking');
      console.log('   ✓ Phase 4: Payment & Notifications');
      console.log('   ✓ Phase 5: Admin Dashboard');
      console.log('='.repeat(60) + '\n');
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled Promise Rejection:', err);
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('❌ Uncaught Exception:', err);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('👋 SIGTERM signal received: closing HTTP server');
  await pool.end();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('👋 SIGINT signal received: closing HTTP server');
  await pool.end();
  process.exit(0);
});

startServer();
