import path from 'path';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { securityHeaders } from './middleware/securityHeaders.js';
import { globalRateLimiter } from './middleware/rateLimiter.js';
import { csrfProtection } from './middleware/csrfProtection.js';
import { requestLogger } from './middleware/requestLogger.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';
import { getIntegrationRegistryStatus } from './config/integrations/registry.js';
import { getEnabledModulesMap } from './config/features.js';

import authRoutes from './routes/auth.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import productsRoutes from './routes/products.routes.js';
import ordersRoutes from './routes/orders.routes.js';
import paymentsRoutes from './routes/payments.routes.js';
import tablesRoutes from './routes/tables.routes.js';
import qrOrderingRoutes from './routes/qrOrdering.routes.js';
import inventoryRoutes from './routes/inventory.routes.js';
import customersRoutes from './routes/customers.routes.js';
import staffRoutes from './routes/staff.routes.js';
import suppliersRoutes from './routes/suppliers.routes.js';
import expensesRoutes from './routes/expenses.routes.js';
import offersRoutes from './routes/offers.routes.js';
import reportsRoutes from './routes/reports.routes.js';
import settingsRoutes from './routes/settings.routes.js';

const app = express();

// Trust proxy when deployed behind Render/Vercel/Nginx
app.set('trust proxy', 1);

// Core security & parsing middleware
app.use(securityHeaders);
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, '');
      if (env.allowedOrigins.includes(normalized)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS policy: origin not allowed (${origin})`));
    },
    credentials: true,
  })
);
app.use(globalRateLimiter);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(cookieParser());
app.use(requestLogger);
app.use(csrfProtection);
app.use('/uploads', express.static(path.resolve('uploads')));

// Health & system status
app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    status: 'ok',
    integrations: getIntegrationRegistryStatus(),
    modules: getEnabledModulesMap(),
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/payments', paymentsRoutes);
app.use('/api/tables', tablesRoutes);
app.use('/api/qr-ordering', qrOrderingRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/customers', customersRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/suppliers', suppliersRoutes);
app.use('/api/expenses', expensesRoutes);
app.use('/api/offers', offersRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/settings', settingsRoutes);

// 404 & Error handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
