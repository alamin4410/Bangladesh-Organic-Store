/**
 * Centralized Backend Environment Loader
 * Always loads Backend/.env first and lets it override stale shell/user environment vars.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ENV_PATH = path.join(__dirname, '..', '.env');

function parseEnvFile(filePath) {
  const result = {};
  if (!fs.existsSync(filePath)) return result;

  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;

    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (key) result[key] = val;
  }
  return result;
}

function loadBackendEnv({ override = true } = {}) {
  const parsed = parseEnvFile(ENV_PATH);
  for (const [key, val] of Object.entries(parsed)) {
    if (override || process.env[key] === undefined || process.env[key] === '') {
      process.env[key] = val;
    }
  }
  return parsed;
}

function updateBackendEnv(updates = {}) {
  let content = fs.existsSync(ENV_PATH) ? fs.readFileSync(ENV_PATH, 'utf8') : '';
  const eol = content.includes('\r\n') ? '\r\n' : '\n';

  for (const [key, value] of Object.entries(updates)) {
    if (value === null || value === undefined) {
      // Remove key line if explicitly cleared
      const removeRegex = new RegExp(`^${key}=.*(?:\\r?\\n)?`, 'gm');
      content = content.replace(removeRegex, '');
      delete process.env[key];
      continue;
    }

    const safeVal = String(value).replace(/\r?\n/g, '');
    const formattedLine = `${key}=${safeVal}`;
    const keyRegex = new RegExp(`^${key}=.*$`, 'm');

    if (keyRegex.test(content)) {
      content = content.replace(keyRegex, formattedLine);
    } else {
      if (content.length > 0 && !content.endsWith('\n') && !content.endsWith('\r')) {
        content += eol;
      }
      content += formattedLine + eol;
    }
    process.env[key] = safeVal;
  }

  const tmpPath = `${ENV_PATH}.tmp.${Date.now()}.${Math.floor(Math.random() * 1000)}`;
  fs.writeFileSync(tmpPath, content, 'utf8');
  try {
    fs.renameSync(tmpPath, ENV_PATH);
  } catch (renameErr) {
    try {
      fs.copyFileSync(tmpPath, ENV_PATH);
      try { fs.unlinkSync(tmpPath); } catch {}
    } catch (copyErr) {
      fs.writeFileSync(ENV_PATH, content, 'utf8');
      try { fs.unlinkSync(tmpPath); } catch {}
    }
  }
  return true;
}

function ensureJwtSecret() {
  loadBackendEnv();
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 16) {
    return process.env.JWT_SECRET;
  }

  const generated = crypto.randomBytes(32).toString('hex');
  if (process.env.NODE_ENV !== 'test' && fs.existsSync(path.dirname(ENV_PATH))) {
    try {
      updateBackendEnv({ JWT_SECRET: generated });
    } catch {
      process.env.JWT_SECRET = generated;
    }
  } else {
    process.env.JWT_SECRET = generated;
  }
  return process.env.JWT_SECRET;
}

// Auto-load immediately when required
loadBackendEnv();

module.exports = {
  ENV_PATH,
  parseEnvFile,
  loadBackendEnv,
  updateBackendEnv,
  ensureJwtSecret
};
