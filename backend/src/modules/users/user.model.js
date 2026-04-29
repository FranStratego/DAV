/**
 * CRM DAV — Modelo: User (Master DB)
 * Usuarios del sistema. El rol SUPER_ADMIN existe solo en la master DB.
 * Los demás usuarios tienen referencia a su empresa (companyId).
 */
'use strict';

const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
const { ROLES, STATUS } = require('../../shared/constants');

const userSchema = new mongoose.Schema(
  {
    // Identificación
    nombre:    { type: String, required: true, trim: true },
    apellidos: { type: String, required: true, trim: true },
    email:     { type: String, required: true, unique: true, lowercase: true, trim: true },
    password:  { type: String, required: true, minlength: 8, select: false },

    // Empresa y alianza
    companyId:   { type: mongoose.Schema.Types.ObjectId, ref: 'Company', index: true },
    companySlug: { type: String, lowercase: true },
    alianzaId:   { type: String, index: true },   // Sub-tenant scope
    alianzaNombre: { type: String },

    // Rol y permisos
    role:        { type: String, enum: Object.values(ROLES), required: true, default: ROLES.OPERADOR },
    permissions: { type: mongoose.Schema.Types.Mixed, default: {} }, // permisos granulares opcionales

    // Estado
    status: { type: String, enum: Object.values(STATUS), default: STATUS.ACTIVE },

    // Perfil
    telefono:  { type: String, trim: true },
    avatarUrl: { type: String },
    puesto:    { type: String, trim: true },

    // Control de sesión
    refreshToken:       { type: String, select: false },
    passwordResetToken: { type: String, select: false },
    passwordResetAt:    { type: Date,   select: false },
    lastLoginAt:        { type: Date },
    loginAttempts:      { type: Number, default: 0 },
    lockedUntil:        { type: Date },
  },
  {
    timestamps: true,
    collection: 'users',
  }
);

// ─── Índices ──────────────────────────────────────────────────────────────────
userSchema.index({ email: 1 },    { unique: true });
userSchema.index({ companyId: 1, alianzaId: 1 });
userSchema.index({ role: 1 });

// ─── Virtual: nombre completo ─────────────────────────────────────────────────
userSchema.virtual('fullName').get(function () {
  return `${this.nombre} ${this.apellidos}`;
});

// ─── Pre-save: hashear contraseña ─────────────────────────────────────────────
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// ─── Método: comparar contraseña ─────────────────────────────────────────────
userSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

// ─── Método: ¿cuenta bloqueada? ──────────────────────────────────────────────
userSchema.methods.isLocked = function () {
  return this.lockedUntil && this.lockedUntil > Date.now();
};

module.exports = mongoose.model('User', userSchema);
