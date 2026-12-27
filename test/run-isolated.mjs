// Runs persistence-test.mjs, account-test.mjs and cloud-test.mjs inside a temporary Postgres
// schema so the shared production data in the `public` schema is never touched.
//
// The tests clear the messages table and reset the free-chat notice as part of
// their assertions. To keep real chat history safe, this wrapper creates a
// throwaway schema, points the tests (and the server they spawn) at it through
// the connection string's `options=-c search_path=<schema>`, and drops the
// schema when done.
//
// Run:  NEON_DATABASE_URL="postgresql://..." node test/run-isolated.mjs
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Pool, neonConfig } from '@neondatabase/serverless';
import WebSocket from 'ws';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const DB_URL = process.env.TEST_DATABASE_URL || process.env.NEON_DATABASE_URL || process.env.DATABASE_URL || '';
if (!DB_URL) {
  console.error('NEON_DATABASE_URL (or TEST_DATABASE_URL) is required to run the tests.');
  process.exit(2);
}

neonConfig.webSocketConstructor = WebSocket;
const schema = `zz_isolated_test_${Date.now()}`;
const admin = new Pool({ connectionString: DB_URL, ssl: { rejectUnauthorized: false } });

async function countPublic() {
  try {
    const rows = (await admin.query(
      "SELECT (SELECT COUNT(*)::int FROM public.accounts) AS accounts, (SELECT COUNT(*)::int FROM public.messages) AS messages, (SELECT COUNT(*)::int FROM public.rooms) AS rooms"
    )).rows[0];
    return JSON.stringify(rows);
  } catch (_) {
    return 'n/a';
  }
}

const before = await countPublic();
console.log(`Isolated schema: ${schema}`);
console.log(`public schema snapshot before: ${before}`);
await admin.query(`CREATE SCHEMA ${schema}`);

const url = new URL(DB_URL);
url.searchParams.set('options', `-c search_path=${schema}`);
const isolatedUrl = url.toString();
const env = { ...process.env, TEST_DATABASE_URL: isolatedUrl, NEON_DATABASE_URL: isolatedUrl };

let exitCode = 0;
try {
  for (const file of ['test/persistence-test.mjs', 'test/account-test.mjs', 'test/cloud-test.mjs', 'test/cloud-city-test.mjs', 'test/push-test.mjs']) {
    console.log(`\n==================== ${file} ====================`);
    const result = spawnSync(process.execPath, [file], {
      cwd: ROOT,
      env,
      encoding: 'utf8',
      timeout: 300000
    });
    process.stdout.write(result.stdout || '');
    if (result.stderr) process.stderr.write(result.stderr);
    if (result.status !== 0) exitCode = result.status || 1;
  }
} finally {
  try { await admin.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`); } catch (err) { console.error('drop schema failed:', err.message); exitCode = exitCode || 1; }
  const after = await countPublic();
  console.log(`\npublic schema snapshot after : ${after}`);
  console.log(`public data unchanged        : ${before === after}`);
  if (before !== after) exitCode = exitCode || 1;
  try { await admin.end(); } catch (_) {}
}
process.exit(exitCode);
