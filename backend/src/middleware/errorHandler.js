/**
 * CRM DAV — Middleware: Manejo de errores centralizado
 */
'use strict';

const logger    = require('../config/logger');
const { error } = require('../shared/apiResponse');

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  logger.error(err);

  // Error de validación de Mongoose
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => e.message);
    return error(res, 'Error de validación', 422, errors);
  }

  // Duplicate key (MongoDB E11000)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'campo';
    return error(res, `El valor del campo "${field}" ya existe.`, 409);
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') return error(res, 'Token inválido.', 401);
  if (err.name === 'TokenExpiredError') return error(res, 'Token expirado.', 401);

  // CastError de Mongoose (ID inválido)
  if (err.name === 'CastError') return error(res, 'ID de recurso inválido.', 400);

  // Error personalizado con statusCode
  if (err.statusCode) return error(res, err.message, err.statusCode);

  // Error genérico
  return error(
    res,
    process.env.NODE_ENV === 'production' ? 'Error interno del servidor.' : err.message,
    500
  );
};

/**
 * Crea un error con statusCode para usar en servicios.
 * @param {string} message
 * @param {number} statusCode
 */
const createError = (message, statusCode = 400) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

module.exports = { errorHandler, createError };
