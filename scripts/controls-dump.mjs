// Catalogue des contrôles canvas : interroge le serveur MCP canvas-authoring en stdio (JSON-RPC),
// list_controls puis describe_control pour chacun, sorties brutes dans reference/controls/raw/.
// Prérequis : .NET 10 (dnx), une app ouverte dans Studio avec la coédition activée.
// Usage : node scripts/controls-dump.mjs <environment_id> <app_id> [login_hint]   puis node scripts/controls-parse.mjs
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const [envId, appId, loginHint = ''] = process.argv.slice(2);
if (!appId) throw new Error('Usage : node scripts/controls-dump.mjs <environment_id> <app_id> [login_hint]');
const out = join(import.meta.dirname, '../reference/controls/raw');
mkdirSync(out, { recursive: true });
const dir = join(process.env.LOCALAPPDATA, 'Microsoft', 'dotnet');
const srv = spawn('cmd.exe', ['/d', '/c', join(dir, 'dnx.cmd'), 'Microsoft.PowerApps.CanvasAuthoring.McpServer', '--yes'], { env: { ...process.env, DOTNET_ROOT: dir } });
let buf = ''; const pending = new Map(); let id = 0;
srv.stdout.on('data', (d) => {
  buf += d; let i;
  while ((i = buf.indexOf('\n')) >= 0) {
    const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
    if (!line.startsWith('{')) continue;
    const msg = JSON.parse(line);
    if (msg.id !== undefined && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
  }
});
srv.stderr.on('data', () => {});
const rpc = (method, params) => new Promise((res) => { const n = ++id; pending.set(n, res); srv.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: n, method, params }) + '\n'); });
const call = async (name, args) => {
  const r = await rpc('tools/call', { name, arguments: args });
  if (r.error) throw new Error(JSON.stringify(r.error));
  const text = r.result.content.map((c) => c.text).join('\n');
  if (r.result.isError) throw new Error(text);
  return text;
};
await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'pp-dump', version: '1' } });
srv.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');
console.log(await call('connect', { environment_id: envId, app_id: appId, environment_category: 'prod', login_hint: loginHint }));
const list = await call('list_controls', {});
writeFileSync(join(out, '_list.txt'), list);
const names = [...list.matchAll(/^- (\S+)$/gm)].map((m) => m[1]);
let ok = 0;
for (const name of names) {
  try { writeFileSync(join(out, `${name.replace('/', '__')}.md`), await call('describe_control', { controlName: name })); ok++; }
  catch (e) { console.log(`ÉCHEC ${name} : ${e.message.slice(0, 150)}`); }
}
console.log(`${ok}/${names.length} décrits`);
srv.kill(); process.exit(0);
