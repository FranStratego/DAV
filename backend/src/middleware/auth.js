/**
 * CRM DAV — Middleware: Auth (JWT + roles + scope de alianza)
 *
 * Flujo:
 *  1. verifyToken   — valida el JWT del header Authorization
 *  2. checkRole     — verifica que el usuario tenga el rol requerido
 *  3. allianceScope — inyecta req.allianceFilter para filtrar por alianza
 */
'use strict';

const jwt               = require('jsonwebtoken');
const env               = require('../config/env');
const { error }         = require('../shared/apiResponse');
const { ROLES }         = require('../shared/constants');

// ─── 1. Verificar JWT ────────────────────────────────────────────────────────
const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token      = authHeader && authHeader.split(' ')[1]; // "Bearer <token>"

  if (!token) return error(res, 'Token de acceso requerido.', 401);

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    req.user = decoded; // { id, email, role, companyId, companySlug, alianzaId }
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') return error(res, 'Token expirado.', 401);
    return error(res, 'Token inválido.', 401);
  }
};

// ─── 2. Verificar Rol ────────────────────────────────────────────────────────
/**
 * @param {...string} roles — roles permitidos (de ROLES constante)
 */
const checkRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) return error(res, 'No autenticado.', 401);
    if (!roles.includes(req.user.role)) {
      return error(res, 'No tienes permisos para realizar esta acción.', 403);
    }
    next();
  };
};

// ─── 3. Scope de Alianza ─────────────────────────────────────────────────────
/**
 * Inyecta req.allianceFilter con el filtro de alianza apropiado.
 * - SUPER_ADMIN y ADMIN ven todo (sin filtro)
 * - SUPERVISOR, OPERADOR, VIEWER solo ven su alianza
 */
const allianceScope = (req, res, next) => {
  if (!req.user) return error(res, 'No autenticado.', 401);

  const { role, alianzaId } = req.user;
  const globalRoles = [ROLES.SUPER_ADMIN, ROLES.ADMIN];

  if (globalRoles.includes(role)) {
    req.allianceFilter = {}; // Sin restricción
  } else {
    if (!alianzaId) return error(res, 'Usuario sin alianza asignada.', 403);
    req.allianceFilter = { alianzaId };
  }

  next();
};

// ─── Exportaciones de conveniencia ───────────────────────────────────────────
/** Solo autenticado (cualquier rol) */
const auth = [verifyToken, allianceScope];

/** Autenticado + rol específico */
const authRole = (...roles) => [verifyToken, checkRole(...roles), allianceScope];

/** Solo SUPER_ADMIN */
const superAdmin = [verifyToken, checkRole(ROLES.SUPER_ADMIN)];

/** SUPER_ADMIN o ADMIN de la empresa */
const adminOnly = [verifyToken, checkRole(ROLES.SUPER_ADMIN, ROLES.ADMIN), allianceScope];

module.exports = { verifyToken, checkRole, allianceScope, auth, authRole, superAdmin, adminOnly };
