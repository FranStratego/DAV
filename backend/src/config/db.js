/**
 * CRM DAV — Gestor de Conexiones MongoDB
 *
 * Arquitectura multi-BD:
 *   - Master DB  (crm_dav_master): catálogo de empresas, super-admins
 *   - Company DB (crm_dav_{slug}): BD dedicada por empresa
 *
 * Pool de conexiones en memoria para evitar abrir una nueva conexión
 * en cada request.
 */
'use strict';

const mongoose = require('mongoose');
const logger   = require('./logger');
const env      = require('./env');

// ─── Master DB ───────────────────────────────────────────────────────────────
let masterConnection = null;

const connectMasterDB = async () => {
  if (masterConnection && masterConnection.readyState === 1) return masterConnection;

  masterConnection = await mongoose.connect(env.MONGO_MASTER_URI, {
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  });

  logger.info('✅ Conectado a la Master DB (crm_dav_master)');
  return masterConnection;
};

const getMasterDB = () => {
  if (!masterConnection || masterConnection.readyState !== 1) {
    throw new Error('Master DB no está conectada. Llama connectMasterDB() primero.');
  }
  return masterConnection;
};

// ─── Company DB Pool ─────────────────────────────────────────────────────────
/** @type {Map<string, mongoose.Connection>} */
const connectionPool = new Map();

/**
 * Obtiene (o crea) una conexión Mongoose para la BD de una empresa.
 * @param {string} companySlug  — slug único de la empresa (ej: "acme")
 * @param {string} mongoUri     — URI de conexión de esa empresa
 * @returns {Promise<mongoose.Connection>}
 */
const getCompanyConnection = async (companySlug, mongoUri) => {
  const key = `company_${companySlug}`;

  if (connectionPool.has(key)) {
    const conn = connectionPool.get(key);
    if (conn.readyState === 1) return conn;
    // Si la conexión se cayó, la eliminamos para reconectar
    connectionPool.delete(key);
  }

  const conn = await mongoose.createConnection(mongoUri, {
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  });

  conn.on('disconnected', () => {
    logger.warn(`⚠️  BD empresa "${companySlug}" desconectada. Se intentará reconectar.`);
    connectionPool.delete(key);
  });

  conn.on('error', (err) => {
    logger.error(`❌ Error en BD empresa "${companySlug}":`, err);
    connectionPool.delete(key);
  });

  connectionPool.set(key, conn);
  logger.info(`✅ Conectado a BD empresa: crm_dav_${companySlug}`);
  return conn;
};

/**
 * Cierra todas las conexiones del pool (útil para tests y shutdown graceful).
 */
const closeAllConnections = async () => {
  const closePromises = [];
  for (const [key, conn] of connectionPool.entries()) {
    closePromises.push(conn.close());
    connectionPool.delete(key);
  }
  if (masterConnection) closePromises.push(masterConnection.connection?.close?.());
  await Promise.all(closePromises);
  logger.info('🔌 Todas las conexiones MongoDB cerradas.');
};

// Graceful shutdown
process.on('SIGINT',  async () => { await closeAllConnections(); process.exit(0); });
process.on('SIGTERM', async () => { await closeAllConnections(); process.exit(0); });

module.exports = { connectMasterDB, getMasterDB, getCompanyConnection, closeAllConnections };
