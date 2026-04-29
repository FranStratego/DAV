/**
 * CRM DAV — Validación y exportación de variables de entorno
 */
'use strict';

const required = [
  'MONGO_MASTER_URI',
  'JWT_SECRET',
  'JWT_REFRESH_SECRET',
];

required.forEach((key) => {
  if (!process.env[key]) {
    throw new Error(`Variable de entorno requerida no definida: ${key}`);
  }
});

module.exports = {
  NODE_ENV:                process.env.NODE_ENV              || 'development',
  PORT:                    parseInt(process.env.PORT, 10)    || 5000,
  MONGO_MASTER_URI:        process.env.MONGO_MASTER_URI,
  JWT_SECRET:              process.env.JWT_SECRET,
  JWT_EXPIRES_IN:          process.env.JWT_EXPIRES_IN        || '15m',
  JWT_REFRESH_SECRET:      process.env.JWT_REFRESH_SECRET,
  JWT_REFRESH_EXPIRES_IN:  process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  ALLOWED_ORIGINS:         (process.env.ALLOWED_ORIGINS || 'http://localhost:5173').split(','),
  RATE_LIMIT_WINDOW_MS:    parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 900000,
  RATE_LIMIT_MAX:          parseInt(process.env.RATE_LIMIT_MAX, 10)        || 100,
  AUTH_RATE_LIMIT_MAX:     parseInt(process.env.AUTH_RATE_LIMIT_MAX, 10)   || 10,
  APP_NAME:                process.env.APP_NAME    || 'CRM DAV',
  APP_VERSION:             process.env.APP_VERSION || '1.0.0',
  SMTP_HOST:               process.env.SMTP_HOST,
  SMTP_PORT:               parseInt(process.env.SMTP_PORT, 10) || 587,
  SMTP_USER:               process.env.SMTP_USER,
  SMTP_PASS:               process.env.SMTP_PASS,
  EMAIL_FROM:              process.env.EMAIL_FROM  || 'noreply@dav.com',
};
