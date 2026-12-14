// The app is plain <script> files that share one global scope (no bundler, no modules).
// Names declared at the top level of any js/ file are collected here and treated as
// known globals, so ESLint still catches typos and undefined names across files.
const fs = require('node:fs');
const path = require('node:path');
const espree = require('espree');
const js = require('@eslint/js');
const globals = require('globals');

const appDir = path.join(__dirname, 'js');
const appGlobals = {};
for (const file of fs.readdirSync(appDir).filter((f) => f.endsWith('.js'))) {
  const ast = espree.parse(fs.readFileSync(path.join(appDir, file), 'utf8'), {
    ecmaVersion: 'latest',
  });
  for (const node of ast.body) {
    if (node.type === 'FunctionDeclaration') appGlobals[node.id.name] = 'writable';
    if (node.type === 'VariableDeclaration')
      for (const d of node.declarations) appGlobals[d.id.name] = 'writable';
  }
}

module.exports = [
  { ignores: ['node_modules/', 'test-results/', 'playwright-report/'] },
  js.configs.recommended,
  {
    files: ['js/**/*.js'],
    languageOptions: {
      sourceType: 'script',
      globals: { ...globals.browser, ...appGlobals },
    },
    rules: {
      // Top-level names are used from other files, so only check local ones.
      'no-unused-vars': [
        'error',
        { vars: 'local', caughtErrors: 'none', destructuredArrayIgnorePattern: '^_' },
      ],
      // Storage and parsing can fail (private mode, blocked storage); the app carries on.
      'no-empty': ['error', { allowEmptyCatch: true }],
      'no-redeclare': ['error', { builtinGlobals: false }],
    },
  },
  {
    files: ['*.js', 'tests/**/*.js'],
    languageOptions: { sourceType: 'commonjs', globals: globals.node },
  },
];
