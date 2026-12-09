/**
 * Shared Node Module Resolver
 * Uses standard project node_modules when present, and cleanly falls back to
 * ~/.ecommerce_env/node_modules when dependencies live outside Google Drive.
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const Module = require('module');

function initModulePaths() {
  try {
    require.resolve('express');
    return true;
  } catch {
    const candidates = [
      process.env.ECOMMERCE_NODE_MODULES,
      path.join(os.homedir(), '.ecommerce_env', 'node_modules')
    ].filter(Boolean);

    let added = false;
    for (const candidate of candidates) {
      if (fs.existsSync(candidate)) {
        const current = process.env.NODE_PATH ? process.env.NODE_PATH.split(path.delimiter) : [];
        if (!current.includes(candidate)) {
          current.push(candidate);
          process.env.NODE_PATH = current.join(path.delimiter);
          added = true;
        }
      }
    }

    if (added) {
      Module._initPaths();
    }
    return added;
  }
}

initModulePaths();

module.exports = { initModulePaths };
