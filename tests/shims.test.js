const test = require('node:test');
const assert = require('node:assert/strict');
const { mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join, resolve } = require('node:path');
const { spawnSync } = require('node:child_process');

const root = resolve(__dirname, '..');
const fixedPaths = ['/Applications/Warehouse.app/Contents/Helpers/warehouse',
  '/opt/homebrew/bin/warehouse', '/usr/local/bin/warehouse'];
function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'warehouse-shim-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return { dir, env: { HOME: dir, PATH: '', WAREHOUSE_BIN: '' } };
}
function fake(path, body = 'printf "<%s>\\n" "$@"\n') {
  mkdirSync(resolve(path, '..'), { recursive: true });
  writeFileSync(path, '#!/bin/sh\n' + body, { mode: 0o755 });
  return path;
}
function run(kind, env, args = [], input = '') {
  return spawnSync(kind === 'shell' ? join(root, 'scripts/warehouse-mcp') : process.execPath,
    kind === 'shell' ? args : [join(root, 'mcpb/server/index.js'), ...args],
    { env, input, encoding: 'utf8', timeout: 5000 });
}
for (const kind of ['shell', 'node']) {
  test(`${kind}: executable override with spaces, exact arguments`, t => {
    const { dir, env } = fixture(t);
    env.WAREHOUSE_BIN = fake(join(dir, 'custom install', 'warehouse'));
    const result = run(kind, env, ['two words', '--test']);
    assert.ifError(result.error);
    assert.equal(result.status, 0);
    assert.equal(result.stdout, kind === 'shell' ? '<mcp>\n<two words>\n<--test>\n' : '<mcp>\n');
    assert.equal(result.stderr, '');
  });
  test(`${kind}: propagates child exit code and signal`, t => {
    const { dir, env } = fixture(t);
    env.WAREHOUSE_BIN = fake(join(dir, 'exit'), 'exit 7\n');
    assert.equal(run(kind, env).status, 7);
    env.WAREHOUSE_BIN = fake(join(dir, 'signal'), 'kill -TERM $$\n');
    const result = run(kind, env);
    assert.ifError(result.error);
    assert.equal(result.signal, 'SIGTERM');
  });
  test(`${kind}: invalid override falls through home locations then PATH`, t => {
    assert.ok(fixedPaths.every(path => !existsSync(path)), 'Run locator tests without a system Warehouse install');
    const { dir, env } = fixture(t);
    env.WAREHOUSE_BIN = join(dir, 'not-executable');
    writeFileSync(env.WAREHOUSE_BIN, 'not executable', { mode: 0o644 });
    const homeBin = fake(join(dir, '.local/bin/warehouse'), 'printf "home:%s\\n" "$@"\n');
    fake(join(dir, 'path/warehouse'), 'printf "path:%s\\n" "$@"\n');
    env.PATH = join(dir, 'path');
    assert.equal(run(kind, env).stdout, 'home:mcp\n');
    rmSync(homeBin);
    assert.equal(run(kind, env).stdout, 'path:mcp\n');
  });
}
test('shell: no executable prints actionable stderr and exits 1', t => {
  assert.ok(fixedPaths.every(path => !existsSync(path)), 'Run without a system Warehouse install');
  const { env } = fixture(t);
  const result = run('shell', env);
  assert.ifError(result.error);
  assert.equal(result.status, 1);
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /Warehouse is not installed\. Install with: brew tap portfoliolevel\/warehouse-plugin/);
  assert.match(result.stderr, /brew install --cask warehouse/);
});
test('node: missing app answers initialize, empty tools, ping and tool errors', t => {
  assert.ok(fixedPaths.every(path => !existsSync(path)), 'Run without a system Warehouse install');
  const { env } = fixture(t);
  const requests = [
    { id: 1, method: 'initialize', params: { protocolVersion: '2025-03-26' } },
    { method: 'notifications/initialized' },
    { id: 2, method: 'tools/list' },
    { id: 3, method: 'ping' },
    { id: 4, method: 'tools/call', params: { name: 'search', arguments: { query: 'test' } } },
    { id: 5, method: 'unknown' },
    { id: 6, method: 'initialize' }
  ].map(r => JSON.stringify({ jsonrpc: '2.0', ...r })).join('\n') + '\n{broken\nnull\n';
  const result = run('node', env, [], requests);
  assert.ifError(result.error);
  assert.equal(result.status, 0);
  assert.match(result.stderr, /Warehouse is not installed/);
  const replies = result.stdout.trim().split('\n').map(JSON.parse);
  assert.equal(replies.length, 8); // Notification has no reply.
  assert.equal(replies[0].result.protocolVersion, '2025-03-26');
  assert.equal(replies[0].result.serverInfo.name, 'warehouse');
  assert.deepEqual(replies[0].result.capabilities, { tools: {} });
  assert.match(replies[0].result.instructions, /brew install --cask warehouse/);
  assert.deepEqual(replies[1], { jsonrpc: '2.0', id: 2, result: { tools: [] } });
  assert.deepEqual(replies[2].result, {});
  assert.equal(replies[3].result.isError, true);
  assert.equal(replies[3].result.content[0].text, replies[0].result.instructions);
  assert.equal(replies[4].error.code, -32601);
  assert.equal(replies[5].result.protocolVersion, '2025-03-26');
  assert.equal(replies[6].error.code, -32700);
  assert.equal(replies[7].error.code, -32600);
});
