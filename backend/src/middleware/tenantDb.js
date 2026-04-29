/**
 * CRM DAV — Middleware: Tenant DB
 *
 * Lee el companySlug y mongoUri del token JWT del usuario,
 * obtiene (o crea) la conexión del pool y la adjunta a req.db.
 *
 * Uso: app.use('/api/v1/...', tenantDb, router)
 */
'use strict';

const { getCompanyConnection } = require('../config/db');
const Company                  = require('../modules/companies/company.model');
const { error }                = require('../shared/apiResponse');
const logger                   = require('../config/logger');

const tenantDb = async (req, res, next) => {
  try {
    if (!req.user) return error(res, 'No autenticado.', 401);

    // SUPER_ADMIN no necesita BD de empresa (opera en master)
    if (req.user.role === 'SUPER_ADMIN') return next();

    const { companyId, companySlug } = req.user;
    if (!companyId || !companySlug) {
      return error(res, 'Usuario sin empresa asignada.', 403);
    }

    // Busca la URI de conexión en la master DB (cacheada por Mongoose)
    const company = await Company.findById(companyId).select('mongoUri slug status').lean();

    if (!company) return error(res, 'Empresa no encontrada.', 404);
    if (company.status !== 'ACTIVE') return error(res, 'Empresa inactiva o suspendida.', 403);

    // Obtiene la conexión del pool (crea si no existe)
    req.db = await getCompanyConnection(company.slug, company.mongoUri);

    next();
  } catch (err) {
    logger.error('tenantDb middleware error:', err);
    next(err);
  }
};

module.exports = tenantDb;
