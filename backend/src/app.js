/**
 * CRM DAV — Express App
 * Bootstrap de middlewares globales y registro de rutas.
 */
'use strict';

const express     = require('express');
const helmet      = require('helmet');
const cors        = require('cors');
const morgan      = require('morgan');
const cookieParser = require('cookie-parser');

const env                    = require('./config/env');
const logger                 = require('./config/logger');
const { generalLimiter }     = require('./middleware/rateLimiter');
const { errorHandler }       = require('./middleware/errorHandler');
const { success }            = require('./shared/apiResponse');

// ─── Rutas ────────────────────────────────────────────────────────────────────
const authRoutes     = require('./modules/auth/auth.routes');
const companyRoutes  = require('./modules/companies/company.routes');
const userRoutes     = require('./modules/users/user.routes');
const catalogRoutes  = require('./modules/catalogs/catalog.routes');

const app = express();

// ─── Seguridad ────────────────────────────────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || env.ALLOWED_ORIGINS.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`Origen no permitido por CORS: ${origin}`));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(generalLimiter);

// ─── Parsers ──────────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// ─── Logging HTTP ─────────────────────────────────────────────────────────────
if (env.NODE_ENV !== 'test') {
  app.use(morgan('combined', {
    stream: { write: (msg) => logger.http(msg.trim()) },
  }));
}

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) =>
  success(res, {
    service: env.APP_NAME,
    version: env.APP_VERSION,
    env:     env.NODE_ENV,
    uptime:  process.uptime(),
  }, 'API en línea.')
);

// ─── Rutas API ────────────────────────────────────────────────────────────────
const API_PREFIX = '/api/v1';

app.use(`${API_PREFIX}/auth`,      authRoutes);
app.use(`${API_PREFIX}/companies`, companyRoutes);
app.use(`${API_PREFIX}/users`,     userRoutes);
app.use(`${API_PREFIX}/catalogs`,  catalogRoutes);

// TODO: Añadir rutas de módulos 2-7 conforme se desarrollen
// app.use(`${API_PREFIX}/prospects`,   require('./modules/prospects/prospects.routes'));
// app.use(`${API_PREFIX}/activations`, require('./modules/activations/activations.routes'));
// app.use(`${API_PREFIX}/cx`,          require('./modules/cx/cx.routes'));
// app.use(`${API_PREFIX}/workplans`,   require('./modules/workplans/workplans.routes'));
// app.use(`${API_PREFIX}/finance`,     require('./modules/finance/finance.routes'));
// app.use(`${API_PREFIX}/protocol9`,   require('./modules/protocol9/protocol9.routes'));

// ─── 404 Handler ─────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success:   false,
    message:   `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
    timestamp: new Date().toISOString(),
  });
});

// ─── Error Handler Global ─────────────────────────────────────────────────────
app.use(errorHandler);

module.exports = app;
