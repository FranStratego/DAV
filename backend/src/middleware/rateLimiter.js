/**
 * CRM DAV — Middleware: Rate Limiter
 * Dos configuraciones: general y estricta para /auth
 */
'use strict';

const rateLimit = require('express-rate-limit');
const env       = require('../config/env');
const { error } = require('../shared/apiResponse');

const generalLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max:      env.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders:   false,
  handler: (req, res) =>
    error(res, 'Demasiadas solicitudes. Por favor espera antes de reintentar.', 429),
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max:      env.AUTH_RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders:   false,
  handler: (req, res) =>
    error(res, 'Demasiados intentos de acceso. Intenta de nuevo en 15 minutos.', 429),
});

module.exports = { generalLimiter, authLimiter };
