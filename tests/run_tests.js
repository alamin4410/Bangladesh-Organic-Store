/**
 * Root Test Runner (Golden Repository Architecture)
 * Executes the API & Worker verification suite from tests/
 */
const { execSync } = require('child_process');
const path = require('path');

const apiDir = path.join(__dirname, '..', 'apps', 'api');
console.log('Running Bangladesh Organic Store test suite...');
execSync('node run_all_tests.js', { cwd: apiDir, stdio: 'inherit' });
execSync('node tests/test_worker_bridge.js', { cwd: apiDir, stdio: 'inherit' });
console.log('All test suites passed.');
