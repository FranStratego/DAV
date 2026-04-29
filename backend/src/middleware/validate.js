/**
 * CRM DAV — Middleware: Validación con express-validator
 */
'use strict';

const { validationResult } = require('express-validator');
const { error }            = require('../shared/apiResponse');

/**
 * Middleware que valida el resultado de express-validator.
 * Si hay errores, responde 422 con el array de errores.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return error(res, 'Error de validación en los datos enviados.', 422, errors.array());
  }
  next();
};

module.exports = { validate };
