/**
 * CRM DAV — Auth Validations (express-validator)
 */
'use strict';

const { body } = require('express-validator');

const loginRules = [
  body('email').isEmail().withMessage('Email inválido.').normalizeEmail(),
  body('password').notEmpty().withMessage('La contraseña es requerida.'),
];

const registerSuperAdminRules = [
  body('nombre').trim().notEmpty().withMessage('El nombre es requerido.'),
  body('apellidos').trim().notEmpty().withMessage('Los apellidos son requeridos.'),
  body('email').isEmail().withMessage('Email inválido.').normalizeEmail(),
  body('password')
    .isLength({ min: 8 }).withMessage('La contraseña debe tener mínimo 8 caracteres.')
    .matches(/[A-Z]/).withMessage('Debe contener al menos una mayúscula.')
    .matches(/[0-9]/).withMessage('Debe contener al menos un número.'),
];

const registerUserRules = [
  body('nombre').trim().notEmpty().withMessage('El nombre es requerido.'),
  body('apellidos').trim().notEmpty().withMessage('Los apellidos son requeridos.'),
  body('email').isEmail().withMessage('Email inválido.').normalizeEmail(),
  body('password')
    .isLength({ min: 8 }).withMessage('La contraseña debe tener mínimo 8 caracteres.'),
  body('role').notEmpty().withMessage('El rol es requerido.'),
  body('companyId').notEmpty().withMessage('La empresa es requerida.'),
];

module.exports = { loginRules, registerSuperAdminRules, registerUserRules };
