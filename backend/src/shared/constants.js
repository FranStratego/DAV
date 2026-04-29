/**
 * CRM DAV — Constantes globales del sistema
 */
'use strict';

// ─── Roles del sistema ────────────────────────────────────────────────────────
const ROLES = Object.freeze({
  SUPER_ADMIN: 'SUPER_ADMIN', // DAV admin — acceso a todas las empresas
  ADMIN:       'ADMIN',       // Admin de empresa — acceso total en su BD
  SUPERVISOR:  'SUPERVISOR',  // Supervisor de alianza
  OPERADOR:    'OPERADOR',    // Operador de alianza
  VIEWER:      'VIEWER',      // Solo lectura
});

// ─── Módulos del sistema ─────────────────────────────────────────────────────
const MODULES = Object.freeze({
  CONFIG:       'config',       // Módulo 1: Configuración Maestra
  SALES:        'sales',        // Módulo 2: Captación y Ventas
  ACTIVATIONS:  'activations',  // Módulo 3: Activaciones
  CX:           'cx',           // Módulo 4: Experiencia al Cliente
  WORKPLANS:    'workplans',    // Módulo 5: Planes de Trabajo (SST/CL)
  FINANCE:      'finance',      // Módulo 6: Operaciones Financieras
  PROTOCOL9:    'protocol9',    // Módulo 7: Protocolo 9 (Gestión Documental)
});

// ─── Acciones CRUD ────────────────────────────────────────────────────────────
const ACTIONS = Object.freeze({
  CREATE: 'create',
  READ:   'read',
  UPDATE: 'update',
  DELETE: 'delete',
  EXPORT: 'export',
});

// ─── Estados generales ────────────────────────────────────────────────────────
const STATUS = Object.freeze({
  ACTIVE:   'ACTIVE',
  INACTIVE: 'INACTIVE',
  PENDING:  'PENDING',
  BLOCKED:  'BLOCKED',
});

// ─── Paginación por defecto ───────────────────────────────────────────────────
const PAGINATION = Object.freeze({
  DEFAULT_PAGE:  1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT:     100,
});

module.exports = { ROLES, MODULES, ACTIONS, STATUS, PAGINATION };
