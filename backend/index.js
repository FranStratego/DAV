/**
 * CRM DAV — Backend Entry Point
 * Arranca el servidor Express y conecta la base de datos maestra.
 */
'use strict';

require('dotenv').config();
const app    = require('./src/app');
const { connectMasterDB } = require('./src/config/db');
const logger = require('./src/config/logger');
const env    = require('./src/config/env');

const start = async () => {
  try {
    await connectMasterDB();
    app.listen(env.PORT, () => {
      logger.info(`🚀 CRM DAV API corriendo en http://localhost:${env.PORT} [${env.NODE_ENV}]`);
    });
  } catch (err) {
    logger.error('Error fatal al iniciar el servidor:', err);
    process.exit(1);
  }
};

start();
