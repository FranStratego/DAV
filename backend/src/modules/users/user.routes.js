/**
 * CRM DAV — Users Routes
 */
'use strict';

const router     = require('express').Router();
const User       = require('./user.model');
const { success, error, paginated } = require('../../shared/apiResponse');
const { adminOnly, auth }   = require('../../middleware/auth');
const { parsePagination, buildSearchFilter } = require('../../shared/pagination');
const { body }   = require('express-validator');
const { validate } = require('../../middleware/validate');

// GET /api/v1/users — Listar usuarios (admin ve todos, otros ven su alianza)
router.get('/', auth, async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const filter = {
      ...req.allianceFilter,
      ...(req.user.companyId ? { companyId: req.user.companyId } : {}),
      ...buildSearchFilter(req.query.search, ['nombre', 'apellidos', 'email']),
      ...(req.query.status ? { status: req.query.status } : {}),
      ...(req.query.role   ? { role:   req.query.role   } : {}),
    };
    const [data, total] = await Promise.all([
      User.find(filter).select('-password -refreshToken').sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments(filter),
    ]);
    return paginated(res, { data, total, page, limit });
  } catch (err) { next(err); }
});

// GET /api/v1/users/:id
router.get('/:id', auth, async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password -refreshToken');
    if (!user) return error(res, 'Usuario no encontrado.', 404);
    // Verificar que pertenece a la misma empresa
    if (req.user.role !== 'SUPER_ADMIN' && String(user.companyId) !== String(req.user.companyId)) {
      return error(res, 'Acceso denegado.', 403);
    }
    return success(res, user);
  } catch (err) { next(err); }
});

// PUT /api/v1/users/:id — Actualizar usuario
router.put('/:id', adminOnly, async (req, res, next) => {
  try {
    const { password, ...updateData } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true }).select('-password -refreshToken');
    if (!user) return error(res, 'Usuario no encontrado.', 404);
    return success(res, user, 'Usuario actualizado.');
  } catch (err) { next(err); }
});

// PATCH /api/v1/users/:id/status
router.patch('/:id/status', adminOnly, [
  body('status').isIn(['ACTIVE', 'INACTIVE', 'BLOCKED']).withMessage('Estado inválido.'),
], validate, async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true }).select('-password -refreshToken');
    if (!user) return error(res, 'Usuario no encontrado.', 404);
    return success(res, user, 'Estado de usuario actualizado.');
  } catch (err) { next(err); }
});

// DELETE /api/v1/users/:id — Desactivar (soft delete)
router.delete('/:id', adminOnly, async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { status: 'INACTIVE' }, { new: true }).select('-password -refreshToken');
    if (!user) return error(res, 'Usuario no encontrado.', 404);
    return success(res, user, 'Usuario desactivado.');
  } catch (err) { next(err); }
});

module.exports = router;
