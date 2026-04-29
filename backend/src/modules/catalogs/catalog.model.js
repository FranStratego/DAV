/**
 * CRM DAV — Catálogos (Módulo 1: Configuración Maestra)
 * Esquema genérico para todos los catálogos del sistema.
 * Cada catálogo (sectores, alianzas, direcciones, etc.) usa este modelo
 * con un campo `tipo` para diferenciarse.
 */
'use strict';

const mongoose = require('mongoose');
const { STATUS } = require('../../shared/constants');

const catalogoSchema = new mongoose.Schema(
  {
    tipo:        { type: String, required: true, index: true },
    // ej: 'sector', 'alianza', 'direccion', 'area', 'puesto', 'plaza',
    //     'servicio', 'modelo', 'fase', 'actividad', 'banco', 'concepto', etc.
    clave:       { type: String, trim: true },
    nombre:      { type: String, required: true, trim: true },
    descripcion: { type: String, trim: true },
    alianzaId:   { type: String, index: true },
    parentId:    { type: mongoose.Schema.Types.ObjectId }, // jerarquía opcional
    orden:       { type: Number, default: 0 },
    metadata:    { type: mongoose.Schema.Types.Mixed, default: {} },
    status:      { type: String, enum: Object.values(STATUS), default: STATUS.ACTIVE },
  },
  {
    timestamps: true,
    collection: 'catalogos',
  }
);

catalogoSchema.index({ tipo: 1, alianzaId: 1 });
catalogoSchema.index({ tipo: 1, clave: 1, alianzaId: 1 }, { unique: true, sparse: true });

// Exporta como factory para conexiones dinámicas (BD por empresa)
module.exports = (connection) => connection.model('Catalogo', catalogoSchema);
