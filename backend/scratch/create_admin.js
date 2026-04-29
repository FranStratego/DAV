/**
 * Script para crear el primer Super Admin manualmente.
 * Ejecución: node scratch/create_admin.js <email> <nombre> <apellidos>
 */
require('dotenv').config({ path: './.env' });
const mongoose = require('mongoose');
const User = require('../src/modules/users/user.model');
const { ROLES } = require('../src/shared/constants');

const createAdmin = async () => {
  const email = process.argv[2];
  const nombre = process.argv[3] || 'Super';
  const apellidos = process.argv[4] || 'Admin';

  if (!email) {
    console.error('Debes proporcionar un email: node create_admin.js user@example.com');
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGO_MASTER_URI);
    console.log('✅ Conectado a MongoDB');

    const exists = await User.findOne({ email });
    if (exists) {
      console.log(`El usuario ${email} ya existe. Actualizando a SUPER_ADMIN...`);
      exists.role = ROLES.SUPER_ADMIN;
      await exists.save();
    } else {
      await User.create({
        nombre,
        apellidos,
        email,
        role: ROLES.SUPER_ADMIN,
        status: 'ACTIVE'
      });
      console.log(`✅ Super Admin ${email} creado con éxito.`);
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

createAdmin();
