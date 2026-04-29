/**
 * CRM DAV — Catálogos Routes (Módulo 1: Configuración Maestra)
 * CRUD genérico para todos los tipos de catálogo.
 */
'use strict';

const router     = require('express').Router();
const { success, error, paginated } = require('../../shared/apiResponse');
const { auth, adminOnly } = require('../../middleware/auth');
const tenantDb   = require('../../middleware/tenantDb');
const CatalogoFactory = require('./catalog.model');
const { parsePagination, buildSearchFilter } = require('../../shared/pagination');
const { body }   = require('express-validator');
const { validate } = require('../../middleware/validate');

// Todos los endpoints requieren autenticación + BD de empresa
router.use(auth);
router.use(tenantDb);

// GET /api/v1/catalogs?tipo=sector&search=x
router.get('/', async (req, res, next) => {
  try {
    const Catalogo = CatalogoFactory(req.db);
    const { page, limit, skip } = parsePagination(req.query);
    const filter = {
      ...req.allianceFilter,
      ...(req.query.tipo   ? { tipo: req.query.tipo }     : {}),
      ...(req.query.status ? { status: req.query.status } : {}),
      ...buildSearchFilter(req.query.search, ['nombre', 'clave', 'descripcion']),
    };
    const [data, total] = await Promise.all([
      Catalogo.find(filter).sort({ orden: 1, nombre: 1 }).skip(skip).limit(limit),
      Catalogo.countDocuments(filter),
    ]);
    return paginated(res, { data, total, page, limit });
  } catch (err) { next(err); }
});

// GET /api/v1/catalogs/:id
router.get('/:id', async (req, res, next) => {
  try {
    const Catalogo = CatalogoFactory(req.db);
    const item = await Catalogo.findOne({ _id: req.params.id, ...req.allianceFilter });
    if (!item) return error(res, 'Registro no encontrado.', 404);
    return success(res, item);
  } catch (err) { next(err); }
});

// POST /api/v1/catalogs
router.post('/', adminOnly.slice(1), [ // slice(1) = ya pasó verifyToken
  body('tipo').notEmpty().withMessage('El tipo de catálogo es requerido.'),
  body('nombre').trim().notEmpty().withMessage('El nombre es requerido.'),
], validate, async (req, res, next) => {
  try {
    const Catalogo = CatalogoFactory(req.db);
    const item = await Catalogo.create({
      ...req.body,
      alianzaId: req.allianceFilter?.alianzaId || req.body.alianzaId || null,
    });
    return success(res, item, 'Registro creado.', 201);
  } catch (err) { next(err); }
});

// PUT /api/v1/catalogs/:id
router.put('/:id', adminOnly.slice(1), async (req, res, next) => {
  try {
    const Catalogo = CatalogoFactory(req.db);
    const item = await Catalogo.findOneAndUpdate(
      { _id: req.params.id, ...req.allianceFilter },
      req.body,
      { new: true, runValidators: true }
    );
    if (!item) return error(res, 'Registro no encontrado.', 404);
    return success(res, item, 'Registro actualizado.');
  } catch (err) { next(err); }
});

// PATCH /api/v1/catalogs/:id/status — Activar/Desactivar
router.patch('/:id/status', adminOnly.slice(1), [
  body('status').isIn(['ACTIVE', 'INACTIVE']).withMessage('Estado inválido.'),
], validate, async (req, res, next) => {
  try {
    const Catalogo = CatalogoFactory(req.db);
    const item = await Catalogo.findOneAndUpdate(
      { _id: req.params.id, ...req.allianceFilter },
      { status: req.body.status },
      { new: true }
    );
    if (!item) return error(res, 'Registro no encontrado.', 404);
    return success(res, item, `Registro ${req.body.status === 'ACTIVE' ? 'activado' : 'desactivado'}.`);
  } catch (err) { next(err); }
});

module.exports = router;
