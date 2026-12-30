/**
 * CLI Utility: Configure or Rotate Super Admin Credentials in Backend/.env
 * Usage: node Backend/scripts/set_admin_credentials.js <email> <password>
 */

require('../utils/moduleResolver');
const bcrypt = require('bcryptjs');
const { loadBackendEnv, updateBackendEnv, ensureJwtSecret } = require('../utils/envLoader');

loadBackendEnv();

const email = (process.argv[2] || '').trim();
const password = (process.argv[3] || '').trim();

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
if (!emailRegex.test(email)) {
  console.error('Usage: node Backend/scripts/set_admin_credentials.js <valid-email> <min-8-char-password>');
  process.exit(1);
}
if (password.length < 8) {
  console.error('Error: Password must be at least 8 characters long.');
  process.exit(1);
}

const hash = bcrypt.hashSync(password, 10);
ensureJwtSecret();
updateBackendEnv({
  ADMIN_EMAIL: email,
  ADMIN_PASSWORD_HASH: hash,
  ADMIN_PASSWORD: null
});

console.log(`Admin credentials securely hashed and saved to Backend/.env for: ${email}`);
