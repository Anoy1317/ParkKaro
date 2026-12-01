import express from 'express';
import cors from 'cors';
import { env } from './config/env';
import { errorHandler } from './middleware/errorHandler';
import { sendError } from './utils/response';
import { docClient } from './config/database';

// Import route modules
import { authRouter } from './handlers/auth/routes';
import { parkingRouter } from './handlers/parking/routes';
import { bookingRouter } from './handlers/booking/routes';
import { availabilityRouter } from './handlers/availability/routes';
import { vehicleRouter } from './handlers/vehicle/routes';
import { reviewRouter } from './handlers/review/routes';
import { favoriteRouter } from './handlers/favorite/routes';
import { paymentRouter } from './handlers/payment/routes';
import { payoutRouter } from './handlers/payout/routes';
import { notificationRouter } from './handlers/notification/routes';
import { messageRouter } from './handlers/message/routes';
import { disputeRouter } from './handlers/dispute/routes';
import { reportRouter } from './handlers/report/routes';
import { dashboardRouter } from './handlers/dashboard/routes';
import { adminRouter } from './handlers/admin/routes';


const app = express();

// ─── Global Middleware ───────────────────────────────────────
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ─── Health Check ────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', storage: 'sqlite', timestamp: new Date().toISOString() });
});

// ─── API Routes ──────────────────────────────────────────────
app.use('/auth', authRouter);
app.use('/parking', parkingRouter);
app.use('/bookings', bookingRouter);
app.use('/parking', availabilityRouter); // /parking/:id/availability
app.use('/vehicles', vehicleRouter);
app.use('/reviews', reviewRouter);
app.use('/favorites', favoriteRouter);
app.use('/payments', paymentRouter);
app.use('/host', payoutRouter);
app.use('/notifications', notificationRouter);
app.use('/conversations', messageRouter);
app.use('/disputes', disputeRouter);
app.use('/reports', reportRouter);
app.use('/', dashboardRouter); // /host/dashboard, /driver/dashboard
app.use('/admin', adminRouter);


// ─── 404 Handler ─────────────────────────────────────────────
app.use((_req, res) => {
  sendError(res, 404, 'NOT_FOUND', 'The requested endpoint does not exist');
});

// ─── Global Error Handler ────────────────────────────────────
app.use(errorHandler);

// ─── Start Server ────────────────────────────────────────────
if (require.main === module) {
  const start = async () => {
    if (env.nodeEnv !== 'production' && await docClient.isEmpty()) {
      const { seedDatabase } = await import('../scripts/seed');
      await seedDatabase();
    }
    app.listen(env.port, () => {
      console.log(`ParkKaro backend running on port ${env.port}`);
      console.log(`Environment: ${env.nodeEnv}`);
      console.log(`Storage: SQLite (${env.localDatabasePath})`);
      console.log('Authentication: JWT role-based auth');
    });
  };
  start().catch((error) => {
    console.error('Backend startup failed:', error);
    process.exitCode = 1;
  });
}

export { app };