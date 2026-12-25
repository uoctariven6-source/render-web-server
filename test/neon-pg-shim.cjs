'use strict';

// Local test helper only (not used on Render).
//
// Some sandboxed environments allow outbound HTTPS (443) but block the Postgres
// port 5432. To run the real server against the real Neon database from there,
// preload this file with NODE_OPTIONS="--require .../test/neon-pg-shim.cjs".
// It swaps `pg` for @neondatabase/serverless, which speaks the Postgres wire
// protocol to the same Neon endpoint over WebSocket (443). The SQL, schema and
// server code are identical to production, where the real `pg` package is used.

const Module = require('module');

const neon = require('@neondatabase/serverless');
const ws = require('ws');
neon.neonConfig.webSocketConstructor = ws.WebSocket || ws;

const originalLoad = Module._load;
Module._load = function patchedLoad(request, parent, isMain) {
  if (request === 'pg') return neon;
  return originalLoad.call(this, request, parent, isMain);
};
