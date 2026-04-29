/**
 * CRM DAV — Auth Controller
 */
'use strict';

const AuthService   = require('./auth.service');
const { success }   = require('../../shared/apiResponse');

const AuthController = {

  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const result = await AuthService.login(email, password, res);
      return success(res, result, 'Sesión iniciada correctamente.');
    } catch (err) { next(err); }
  },

  async googleLogin(req, res, next) {
    try {
      const { credential } = req.body;
      const result = await AuthService.googleLogin(credential, res);
      return success(res, result, 'Sesión iniciada con Google.');
    } catch (err) { next(err); }
  },

  async refresh(req, res, next) {
    try {
      const refreshToken = req.cookies?.refreshToken;
      const result = await AuthService.refresh(refreshToken, res);
      return success(res, result, 'Token renovado.');
    } catch (err) { next(err); }
  },

  async logout(req, res, next) {
    try {
      await AuthService.logout(req.user.id, res);
      return success(res, null, 'Sesión cerrada correctamente.');
    } catch (err) { next(err); }
  },

  async me(req, res, next) {
    try {
      const User = require('../users/user.model');
      const user = await User.findById(req.user.id).select('-password -refreshToken');
      return success(res, user, 'Perfil de usuario.');
    } catch (err) { next(err); }
  },

  async registerSuperAdmin(req, res, next) {
    try {
      const { nombre, apellidos, email, password } = req.body;
      const result = await AuthService.registerSuperAdmin({ nombre, apellidos, email, password });
      return success(res, result, 'Super Admin creado correctamente.', 201);
    } catch (err) { next(err); }
  },

  async registerUser(req, res, next) {
    try {
      const result = await AuthService.registerUser(req.body);
      return success(res, result, 'Usuario creado correctamente.', 201);
    } catch (err) { next(err); }
  },
};

module.exports = AuthController;
