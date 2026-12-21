#!/usr/bin/env node
// Dependency-free launcher; the Warehouse app is installed separately.
const { accessSync, constants, statSync } = require('node:fs');
const { homedir } = require('node:os');
const { join, delimiter } = require('node:path');
const { spawn } = require('node:child_process');
const { createInterface } = require('node:readline');
const home = homedir();
const installMessage = "Warehouse is not installed. Install with: brew tap portfoliolevel/warehouse-plugin https://github.com/portfoliolevel/warehouse-plugin && brew install --cask warehouse — or download Warehouse.app from https://storage.googleapis.com/warehouse-releases-7f3k9q/Warehouse-0.1.13-20261212204125.dmg. Then open Warehouse, sync a source, and enable it for AI.";
const candidates = [process.env.WAREHOUSE_BIN,
  '/Applications/Warehouse.app/Contents/Helpers/warehouse',
  join(home, 'Applications/Warehouse.app/Contents/Helpers/warehouse'),
  '/opt/homebrew/bin/warehouse', '/usr/local/bin/warehouse',
  join(home, '.local/bin/warehouse'), join(home, 'bin/warehouse'),
  ...(process.env.PATH || '').split(delimiter).map(dir => join(dir, 'warehouse'))];
const bin = candidates.find(path => {
  try { accessSync(path, constants.X_OK); return statSync(path).isFile(); }
  catch { return false; }
});
if (bin) {
  const child = spawn(bin, ['mcp'], { stdio: 'inherit' });
  const forward = signal => child.kill(signal);
  for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, forward);
  child.on('error', () => { console.error('Warehouse could not be started. Check WAREHOUSE_BIN and reinstall Warehouse.app.'); process.exit(1); });
  child.on('exit', (code, signal) => {
    for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.removeListener(s, forward);
    if (signal) process.kill(process.pid, signal);
    else process.exit(code ?? 1);
  });
} else {
  console.error(installMessage);
  const reply = value => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', ...value }) + '\n');
  createInterface({ input: process.stdin, crlfDelay: Infinity }).on('line', line => {
    if (!line.trim()) return;
    let request;
    try { request = JSON.parse(line); }
    catch { reply({ id: null, error: { code: -32700, message: 'Parse error' } }); return; }
    if (!request || Array.isArray(request) || request.jsonrpc !== '2.0' || typeof request.method !== 'string') {
      reply({ id: null, error: { code: -32600, message: 'Invalid Request' } }); return;
    }
    if (request.id === undefined || request.id === null) return;
    const { id, method, params } = request;
    let result;
    if (method === 'initialize') result = { protocolVersion: params?.protocolVersion || '2025-03-26',
      capabilities: { tools: {} }, serverInfo: { name: 'warehouse', version: '0.1.0' }, instructions: installMessage };
    else if (method === 'tools/list') result = { tools: [] };
    else if (method === 'ping') result = {};
    else if (method === 'tools/call') result = { isError: true, content: [{ type: 'text', text: installMessage }] };
    else { reply({ id, error: { code: -32601, message: 'Method not found' } }); return; }
    reply({ id, result });
  });
}
