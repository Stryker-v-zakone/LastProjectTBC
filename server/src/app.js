import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import entryRoutes from './routes/entryRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import {
  globalErrorHandler,
  notFoundHandler,
} from './middleware/errorMiddleware.js';

const app = express();

// Trust proxy when deployed behind Render/Vercel reverse proxies
app.set('trust proxy', 1);

app.use(helmet());

const allowedOrigins = env.clientUrl
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/$/, '');
      if (allowedOrigins.includes(normalized) || env.nodeEnv === 'development') {
        return callback(null, true);
      }
      return callback(new Error('CORS პოლიტიკით დაბლოკილი მისამართი'));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

if (env.nodeEnv !== 'test') {
  app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));
}

// Health check endpoint (used by Render & monitoring)
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    service: 'VitaFlow API',
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

// REST API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/entries', entryRoutes);
app.use('/api/ai', aiRoutes);

// 404 & global error handling
app.use(notFoundHandler);
app.use(globalErrorHandler);

export default app;
