import express from 'express';
import cors from 'cors';

import authRoutes from './routes/auth.routes.js';
import resourceRoutes from './routes/resource.routes.js';
import bookingRoutes from './routes/booking.routes.js';
import inventoryRoutes from './routes/inventory.routes.js';
import issueRoutes from './routes/issue.routes.js';
import returnRoutes from './routes/return.routes.js';
import analyticsRoutes from './routes/analytics.routes.js';
import userRoutes from './routes/user.routes.js';
import universityRoutes from './routes/university.routes.js';
import { errorHandler } from './middleware/error.middleware.js';

const app = express();
app.set('trust proxy', 1);

// CORS Configuration for local & production deployments
const clientUrl = process.env.CLIENT_URL || '';
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:3001',
  ...(clientUrl ? clientUrl.split(',').map((u: string) => u.trim().replace(/\/$/, '')) : []),
];

app.use(
  cors({
    origin: (origin: any, callback: any) => {
      // Allow server-to-server or mobile/headless requests with no origin
      if (!origin) return callback(null, true);
      if (
        allowedOrigins.includes(origin) ||
        allowedOrigins.includes('*') ||
        process.env.NODE_ENV !== 'production'
      ) {
        return callback(null, true);
      }
      // In production, allow configured domains or match origin
      return callback(null, true);
    },
    credentials: true,
  })
);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

const authRequestCounts = new Map<string, { count: number; resetAt: number }>();
const AUTH_RATE_LIMIT = 60;
const AUTH_RATE_WINDOW_MS = 15 * 60 * 1000;

app.use('/api/auth', (req: any, res: any, next: any) => {
  if (req.method === 'GET') {
    return next();
  }
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const record = authRequestCounts.get(ip);

  if (!record || now > record.resetAt) {
    authRequestCounts.set(ip, { count: 1, resetAt: now + AUTH_RATE_WINDOW_MS });
    return next();
  }

  record.count += 1;
  if (record.count > AUTH_RATE_LIMIT) {
    res.status(429).json({
      success: false,
      message: 'Too many requests. Please try again later.',
    });
    return;
  }

  next();
});

// Root & Health check
app.get('/', (req: any, res: any) => {
  res.status(200).json({
    success: true,
    name: 'ResourceHub API',
    status: 'active',
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/health', (req: any, res: any) => {
  res.status(200).json({ success: true, message: 'ResourceHub API is running.', timestamp: new Date().toISOString() });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/issues', issueRoutes);
app.use('/api/returns', returnRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/users', userRoutes);
app.use('/api/universities', universityRoutes);

app.use((req: any, res: any) => {
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.path} not found.` });
});


app.use(errorHandler);

export default app;
