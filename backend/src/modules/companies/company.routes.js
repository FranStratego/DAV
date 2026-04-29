/**
 * CRM DAV — Companies Routes (Master DB — Solo SUPER_ADMIN)
 */
'use strict';

const router       = require('express').Router();
const Company      = require('./company.model');
const { success, error, paginated } = require('../../shared/apiResponse');
const { superAdmin }     = require('../../middleware/auth');
const { parsePagination, buildSearchFilter } = require('../../shared/pagination');
const { body, param }    = require('express-validator');
const { validate }       = require('../../middleware/validate');

// GET /api/v1/companies — Listar empresas
router.get('/', superAdmin, async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const filter = {
      ...buildSearchFilter(req.query.search, ['name', 'slug', 'rfc']),
      ...(req.query.status ? { status: req.query.status } : {}),
    };
    const [data, total] = await Promise.all([
      Company.find(filter).select('-mongoUri').sort({ createdAt: -1 }).skip(skip).limit(limit),
      Company.countDocuments(filter),
    ]);
    return paginated(res, { data, total, page, limit });
  } catch (err) { next(err); }
});

// GET /api/v1/companies/:id
router.get('/:id', superAdmin, async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.id).select('-mongoUri');
    if (!company) return error(res, 'Empresa no encontrada.', 404);
    return success(res, company);
  } catch (err) { next(err); }
});

// POST /api/v1/companies — Crear empresa
router.post('/', superAdmin, [
  body('name').trim().notEmpty().withMessage('El nombre es requerido.'),
  body('slug').trim().notEmpty().toLowerCase().withMessage('El slug es requerido.'),
  body('mongoUri').notEmpty().withMessage('La URI de MongoDB es requerida.'),
], validate, async (req, res, next) => {
  try {
    const company = await Company.create(req.body);
    return success(res, { id: company._id, slug: company.slug }, 'Empresa creada.', 201);
  } catch (err) { next(err); }
});

// PUT /api/v1/companies/:id
router.put('/:id', superAdmin, async (req, res, next) => {
  try {
    const { mongoUri, ...safeData } = req.body; // no permitir cambiar URI por aquí
    const company = await Company.findByIdAndUpdate(req.params.id, safeData, { new: true, runValidators: true }).select('-mongoUri');
    if (!company) return error(res, 'Empresa no encontrada.', 404);
    return success(res, company, 'Empresa actualizada.');
  } catch (err) { next(err); }
});

// PATCH /api/v1/companies/:id/status — Activar/Desactivar
router.patch('/:id/status', superAdmin, [
  body('status').isIn(['ACTIVE', 'INACTIVE']).withMessage('Estado inválido.'),
], validate, async (req, res, next) => {
  try {
    const company = await Company.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true }).select('-mongoUri');
    if (!company) return error(res, 'Empresa no encontrada.', 404);
    return success(res, company, `Empresa ${req.body.status === 'ACTIVE' ? 'activada' : 'desactivada'}.`);
  } catch (err) { next(err); }
});

module.exports = router;
