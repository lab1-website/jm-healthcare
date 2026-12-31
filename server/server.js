import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { ENV, logConfigWarnings } from './config/config.env.js';
import { connectDB } from './config/config.db.js';
import { errorHandler } from './middleware/middleware.error.js';
import { startSyncScheduler, stopSyncScheduler } from './schedulers/scheduler.sync.js';
import authRoutes from './routes/route.auth.js';
import adminRoutes from './routes/route.admin.js';
import testRoutes from './routes/route.tests.js';
import { bookingRouter, publicBookingRouter } from './routes/route.booking.js';
import enquiryRoutes from './routes/route.enquiry.js';

const app = express();

// Security & logging middleware
app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      // Allow server-to-server / Postman / LIS desktop calls with no Origin header
      if (!origin) return callback(null, true);
      if (ENV.CORS_ORIGINS.length === 0) return callback(null, true);
      if (ENV.CORS_ORIGINS.includes(origin)) return callback(null, true);
      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
  })
);
app.use(morgan(ENV.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Health check (matching mahamaya gateway root/health/ping endpoints)
app.get(['/', '/health', '/api/health'], (_req, res) => {
  res.json({
    success: true,
    status: 'ok',
    service: 'J.M. Health Care LIS API Server',
    timestamp: new Date().toISOString(),
  });
});

app.get(['/ping', '/api/ping'], (_req, res) => {
  res.json({
    status: 'alive',
    message: 'Backend server active and running',
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/tests', testRoutes);
app.use('/api/bookings', bookingRouter);
app.use('/api/public/booking', bookingRouter);
app.use('/api/public/bookings', bookingRouter);
app.use('/api/public', publicBookingRouter);
app.use('/api/enquiries', enquiryRoutes);

// 404 handler (Express 5 compatible)
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Error handler
app.use(errorHandler);

let httpServer = null;

async function bootstrap() {
  logConfigWarnings();
  await connectDB();

  httpServer = app.listen(ENV.PORT, () => {
    console.log(`[server] J.M. Health Care API listening on http://localhost:${ENV.PORT}`);
    startSyncScheduler();
  });
}

function handleShutdown(signal) {
  console.log(`[server] Received ${signal}. Shutting down gracefully...`);
  stopSyncScheduler();
  if (httpServer) {
    httpServer.close(() => process.exit(0));
  } else {
    process.exit(0);
  }
}

process.on('SIGINT', () => handleShutdown('SIGINT'));
process.on('SIGTERM', () => handleShutdown('SIGTERM'));

bootstrap().catch((err) => {
  console.error('[server] Fatal startup error:', err);
  process.exit(1);
});
