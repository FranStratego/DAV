/**
 * CRM DAV — Respuestas API estandarizadas
 * Garantiza un formato consistente en todos los endpoints.
 */
'use strict';

/**
 * Respuesta exitosa
 * @param {Object} res         — Express response object
 * @param {*}      data        — payload de datos
 * @param {string} message     — mensaje descriptivo
 * @param {number} statusCode  — HTTP status (default 200)
 */
const success = (res, data = null, message = 'OK', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    timestamp: new Date().toISOString(),
  });
};

/**
 * Respuesta de error
 * @param {Object} res         — Express response object
 * @param {string} message     — mensaje de error
 * @param {number} statusCode  — HTTP status (default 500)
 * @param {*}      errors      — errores de validación opcionales
 */
const error = (res, message = 'Error interno del servidor', statusCode = 500, errors = null) => {
  const body = {
    success: false,
    message,
    timestamp: new Date().toISOString(),
  };
  if (errors) body.errors = errors;
  return res.status(statusCode).json(body);
};

/**
 * Respuesta paginada
 */
const paginated = (res, { data, total, page, limit, message = 'OK' }) => {
  return res.status(200).json({
    success: true,
    message,
    data,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNext: page * limit < total,
      hasPrev: page > 1,
    },
    timestamp: new Date().toISOString(),
  });
};

module.exports = { success, error, paginated };
