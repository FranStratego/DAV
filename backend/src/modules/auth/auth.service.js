/**
 * CRM DAV — Auth Service
 * Lógica de negocio: login, refresh, logout, register.
 */
'use strict';

const jwt              = require('jsonwebtoken');
const crypto           = require('crypto');
const User             = require('../users/user.model');
const Company          = require('../companies/company.model');
const env              = require('../../config/env');
const logger           = require('../../config/logger');
const { createError }  = require('../../middleware/errorHandler');
const { ROLES }        = require('../../shared/constants');
const GoogleAuthService = require('./googleAuth.service');

// ─── Helpers JWT ─────────────────────────────────────────────────────────────
const signAccessToken = (payload) =>
  jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });

const signRefreshToken = (payload) =>
  jwt.sign(payload, env.JWT_REFRESH_SECRET, { expiresIn: env.JWT_REFRESH_EXPIRES_IN });

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure:   env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge:   7 * 24 * 60 * 60 * 1000, // 7 días
};

// ─── Servicio ─────────────────────────────────────────────────────────────────
const AuthService = {

  /**
   * Login: valida credenciales y emite tokens.
   */
  async login(email, password, res) {
    const user = await User.findOne({ email }).select('+password +refreshToken +loginAttempts +lockedUntil');

    if (!user) throw createError('Credenciales inválidas.', 401);
    if (user.status !== 'ACTIVE') throw createError('Tu cuenta está inactiva. Contacta al administrador.', 403);
    if (user.isLocked()) throw createError('Cuenta bloqueada temporalmente. Intenta más tarde.', 423);

    const isValid = await user.comparePassword(password);
    if (!isValid) {
      user.loginAttempts = (user.loginAttempts || 0) + 1;
      if (user.loginAttempts >= 5) {
        user.lockedUntil = new Date(Date.now() + 15 * 60 * 1000); // 15 min
        user.loginAttempts = 0;
      }
      await user.save();
      throw createError('Credenciales inválidas.', 401);
    }

    // Resetear intentos
    user.loginAttempts = 0;
    user.lockedUntil   = null;
    user.lastLoginAt   = new Date();

    // Payload del token
    const tokenPayload = {
      id:          user._id,
      email:       user.email,
      role:        user.role,
      companyId:   user.companyId   || null,
      companySlug: user.companySlug || null,
      alianzaId:   user.alianzaId   || null,
    };

    const accessToken  = signAccessToken(tokenPayload);
    const refreshToken = signRefreshToken({ id: user._id });

    // Rotation: guardamos hash del refresh token
    user.refreshToken = crypto.createHash('sha256').update(refreshToken).digest('hex');
    await user.save();

    // Refresh token en cookie HttpOnly
    res.cookie('refreshToken', refreshToken, COOKIE_OPTIONS);

    return {
      accessToken,
      user: {
        id:          user._id,
        nombre:      user.nombre,
        apellidos:   user.apellidos,
        email:       user.email,
        role:        user.role,
        companyId:   user.companyId,
        companySlug: user.companySlug,
        alianzaId:   user.alianzaId,
        avatarUrl:   user.avatarUrl,
      },
    };
  },

  /**
   * Google Login: verifica token y emite sesión.
   */
  async googleLogin(token, res) {
    const googlePayload = await GoogleAuthService.verifyGoogleToken(token);
    const { email, name, picture } = googlePayload;

    // Buscar usuario por email
    const user = await User.findOne({ email });

    if (!user) {
      // En este sistema corporativo, el usuario debe estar pre-registrado
      throw createError('No tienes acceso a la plataforma. Contacta a tu administrador.', 401);
    }

    if (user.status !== 'ACTIVE') {
      throw createError('Tu cuenta está inactiva.', 403);
    }

    // Actualizar datos si es necesario (ej: avatar)
    user.lastLoginAt = new Date();
    if (!user.avatarUrl) user.avatarUrl = picture;
    await user.save();

    // Generar tokens
    const tokenPayload = {
      id:          user._id,
      email:       user.email,
      role:        user.role,
      companyId:   user.companyId,
      companySlug: user.companySlug,
    };

    const accessToken  = signAccessToken(tokenPayload);
    const refreshToken = signRefreshToken({ id: user._id });

    // Guardar refresh token rotado
    user.refreshToken = crypto.createHash('sha256').update(refreshToken).digest('hex');
    await user.save();

    res.cookie('refreshToken', refreshToken, COOKIE_OPTIONS);

    return {
      accessToken,
      user: {
        id:          user._id,
        nombre:      user.nombre,
        apellidos:   user.apellidos,
        email:       user.email,
        role:        user.role,
        companyId:   user.companyId,
        companySlug: user.companySlug,
        avatarUrl:   user.avatarUrl,
      },
    };
  },

  /**
   * Refresh: rota el refresh token y emite nuevo access token.
   */
  async refresh(refreshToken, res) {
    if (!refreshToken) throw createError('Refresh token requerido.', 401);

    let decoded;
    try {
      decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET);
    } catch {
      throw createError('Refresh token inválido o expirado.', 401);
    }

    const hashedToken = crypto.createHash('sha256').update(refreshToken).digest('hex');
    const user = await User.findOne({ _id: decoded.id, refreshToken: hashedToken }).select('+refreshToken');

    if (!user || user.status !== 'ACTIVE') {
      res.clearCookie('refreshToken');
      throw createError('Sesión inválida. Por favor inicia sesión nuevamente.', 401);
    }

    const tokenPayload = {
      id:          user._id,
      email:       user.email,
      role:        user.role,
      companyId:   user.companyId   || null,
      companySlug: user.companySlug || null,
      alianzaId:   user.alianzaId   || null,
    };

    const newAccessToken  = signAccessToken(tokenPayload);
    const newRefreshToken = signRefreshToken({ id: user._id });

    user.refreshToken = crypto.createHash('sha256').update(newRefreshToken).digest('hex');
    await user.save();

    res.cookie('refreshToken', newRefreshToken, COOKIE_OPTIONS);
    return { accessToken: newAccessToken };
  },

  /**
   * Logout: limpia el refresh token.
   */
  async logout(userId, res) {
    await User.findByIdAndUpdate(userId, { refreshToken: null });
    res.clearCookie('refreshToken');
  },

  /**
   * Registro de super-admin (solo en setup inicial).
   */
  async registerSuperAdmin({ nombre, apellidos, email, password }) {
    const exists = await User.findOne({ role: ROLES.SUPER_ADMIN });
    if (exists) throw createError('Ya existe un Super Admin registrado.', 409);

    const user = await User.create({
      nombre,
      apellidos,
      email,
      password,
      role: ROLES.SUPER_ADMIN,
    });

    return { id: user._id, email: user.email, role: user.role };
  },

  /**
   * Registro de usuario en una empresa (solo ADMIN o SUPER_ADMIN pueden crear).
   */
  async registerUser({ nombre, apellidos, email, password, role, companyId, alianzaId, puesto }) {
    const company = await Company.findById(companyId);
    if (!company) throw createError('Empresa no encontrada.', 404);

    const exists = await User.findOne({ email });
    if (exists) throw createError('El email ya está registrado.', 409);

    const user = await User.create({
      nombre,
      apellidos,
      email,
      password,
      role,
      companyId:   company._id,
      companySlug: company.slug,
      alianzaId,
      puesto,
    });

    return { id: user._id, email: user.email, role: user.role, companySlug: company.slug };
  },
};

module.exports = AuthService;
