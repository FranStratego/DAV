/**
 * CRM DAV — Modelo: Role (por empresa, en su BD dedicada)
 * Define roles personalizados con permisos granulares por módulo.
 */
'use strict';

const mongoose = require('mongoose');
const { MODULES, ACTIONS, STATUS } = require('../../shared/constants');

// Permiso por módulo: { create, read, update, delete, export }
const modulePermissionSchema = new mongoose.Schema(
  {
    module:  { type: String, enum: Object.values(MODULES), required: true },
    actions: {
      type: Map,
      of: Boolean,
      default: () => ({
        [ACTIONS.CREATE]: false,
        [ACTIONS.READ]:   false,
        [ACTIONS.UPDATE]: false,
        [ACTIONS.DELETE]: false,
        [ACTIONS.EXPORT]: false,
      }),
    },
  },
  { _id: false }
);

const roleSchema = new mongoose.Schema(
  {
    nombre:      { type: String, required: true, trim: true },
    descripcion: { type: String, trim: true },
    alianzaId:   { type: String, index: true }, // Si es null, aplica a toda la empresa
    permisos:    [modulePermissionSchema],
    status:      { type: String, enum: Object.values(STATUS), default: STATUS.ACTIVE },
    isSystem:    { type: Boolean, default: false }, // roles que no se pueden eliminar
  },
  {
    timestamps: true,
    collection: 'roles',
  }
);

roleSchema.index({ nombre: 1, alianzaId: 1 }, { unique: true });

module.exports = (connection) => connection.model('Role', roleSchema);
