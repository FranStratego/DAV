/**
 * CRM DAV — Google Auth Service
 * Verifica los tokens de Google Identity Services.
 */
'use strict';

const { OAuth2Client } = require('google-auth-library');
const env = require('../../config/env');
const logger = require('../../config/logger');

// Inicializamos el cliente de Google con el ID de Cliente
const client = new OAuth2Client(env.GOOGLE_CLIENT_ID);

/**
 * Verifica un ID Token enviado desde el frontend.
 * @param {string} token - Credential/ID Token de Google
 * @returns {Promise<Object>} - Datos del usuario extraídos del token
 */
const verifyGoogleToken = async (token) => {
  try {
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    
    // El payload contiene: sub (id google), email, name, picture, email_verified, etc.
    return {
      googleId: payload.sub,
      email: payload.email,
      name: payload.name,
      picture: payload.picture,
      emailVerified: payload.email_verified,
    };
  } catch (error) {
    logger.error('Error al verificar Google Token:', error.message);
    throw new Error('Token de Google inválido o expirado');
  }
};

module.exports = {
  verifyGoogleToken,
};
