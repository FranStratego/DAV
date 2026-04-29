/**
 * CRM DAV — Auth Routes
 */
'use strict';

const router     = require('express').Router();
const ctrl       = require('./auth.controller');
const { validate }   = require('../../middleware/validate');
const { verifyToken } = require('../../middleware/auth');
const { authLimiter } = require('../../middleware/rateLimiter');
const {
  loginRules,
  registerSuperAdminRules,
  registerUserRules,
} = require('./auth.validations');

// POST /api/v1/auth/login
router.post('/login', authLimiter, loginRules, validate, ctrl.login);

// POST /api/v1/auth/google
router.post('/google', authLimiter, ctrl.googleLogin);

// POST /api/v1/auth/refresh
router.post('/refresh', ctrl.refresh);

// POST /api/v1/auth/logout  (requiere token válido)
router.post('/logout', verifyToken, ctrl.logout);

// GET  /api/v1/auth/me
router.get('/me', verifyToken, ctrl.me);

// POST /api/v1/auth/setup  (setup inicial: crear super admin)
router.post('/setup', registerSuperAdminRules, validate, ctrl.registerSuperAdmin);

// POST /api/v1/auth/register  (solo ADMIN/SUPER_ADMIN pueden crear usuarios)
router.post('/register', verifyToken, registerUserRules, validate, ctrl.registerUser);

module.exports = router;
