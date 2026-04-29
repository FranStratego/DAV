/**
 * CRM DAV — Helper de paginación
 */
'use strict';

const { PAGINATION } = require('./constants');

/**
 * Parsea los parámetros de paginación desde query string.
 * @param {Object} query — req.query
 * @returns {{ page: number, limit: number, skip: number }}
 */
const parsePagination = (query = {}) => {
  let page  = parseInt(query.page,  10) || PAGINATION.DEFAULT_PAGE;
  let limit = parseInt(query.limit, 10) || PAGINATION.DEFAULT_LIMIT;

  if (page  < 1) page  = 1;
  if (limit < 1) limit = 1;
  if (limit > PAGINATION.MAX_LIMIT) limit = PAGINATION.MAX_LIMIT;

  return { page, limit, skip: (page - 1) * limit };
};

/**
 * Construye un filtro de búsqueda por texto sobre múltiples campos.
 * @param {string}   search — término de búsqueda
 * @param {string[]} fields — campos donde buscar (usando regex)
 */
const buildSearchFilter = (search, fields = []) => {
  if (!search || !fields.length) return {};
  const regex = new RegExp(search.trim(), 'i');
  return { $or: fields.map((f) => ({ [f]: regex })) };
};

module.exports = { parsePagination, buildSearchFilter };
