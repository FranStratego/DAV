/**
 * CRM DAV — Modelo: Company (Master DB)
 * Registra cada empresa cliente del SaaS con su propia URI de MongoDB.
 */
'use strict';

const mongoose = require('mongoose');
const { STATUS } = require('../../shared/constants');

const companySchema = new mongoose.Schema(
  {
    name:        { type: String, required: true, trim: true },
    slug:        { type: String, required: true, unique: true, lowercase: true, trim: true },
    rfc:         { type: String, trim: true, uppercase: true },
    logoUrl:     { type: String },
    mongoUri:    { type: String, required: true }, // URI de la BD dedicada de esta empresa
    status:      { type: String, enum: Object.values(STATUS), default: STATUS.ACTIVE },
    plan:        { type: String, enum: ['BASIC', 'PRO', 'ENTERPRISE'], default: 'BASIC' },
    contactName:  { type: String, trim: true },
    contactEmail: { type: String, trim: true, lowercase: true },
    contactPhone: { type: String, trim: true },
    address:      { type: String, trim: true },
    metadata:     { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  {
    timestamps: true,
    collection: 'companies',
  }
);

// Índices
companySchema.index({ slug: 1 }, { unique: true });
companySchema.index({ status: 1 });

module.exports = mongoose.model('Company', companySchema);
