/* global __dirname */
/* Exercise pure app mappings using the installed TypeScript compiler; no native runtime. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const root = path.resolve(__dirname, '../src');
const cache = new Map();
function load(name) {
  const file = path.join(root, name.replace(/^@\//, ''));
  if (file.endsWith('.json')) return JSON.parse(fs.readFileSync(file, 'utf8'));
  if (cache.has(file)) return cache.get(file);
  const output = ts.transpileModule(fs.readFileSync(file + '.ts', 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true },
  }).outputText;
  const module = { exports: {} };
  new Function('require', 'module', 'exports', output)(load, module, module.exports);
  cache.set(file, module.exports);
  return module.exports;
}
const policy = load('@/constants/device-policy.json');
const { toControlDevice, toggleInput } = load('@/features/controlling/devices');
const { toDeviceStatus, toSafetyAlert } = load('@/features/main/status');
const device = (id, state) => ({ device_id: id, state, online: true, freshness: 'fresh', evidence: 'simulated', reported_at: new Date().toISOString() });
for (const [id, spec] of Object.entries(policy.devices)) {
  const item = device(id, { [spec.field]: spec.initial });
  const row = toControlDevice(item, false);
  assert.equal(row.id, id);
  if (row.actions) {
    assert.equal(row.actions.length, 5);
    for (const { input } of row.actions) assert.ok(input.action in spec.actions);
  } else {
    for (const next of [true, false]) assert.ok(toggleInput(id, next).action in spec.actions);
  }
  assert.equal(toControlDevice({ ...item, online: false }, false).disabled, true);
  assert.equal(toControlDevice({ ...item, freshness: 'stale' }, false).disabled, true);
  assert.equal(toControlDevice(device(id, { [spec.field]: 'unknown' }), false).disabled, true);
}
for (const [id, state] of [['gas', { position: 'closed' }], ['heater', { power: 'off' }], ['door', { lock: 'locked' }]]) {
  assert.equal(toControlDevice(device(id, state), false).disabled, true);
}
assert.equal(toDeviceStatus(device('curtain', { position: 'open' })).level, 'safe');
assert.equal(toDeviceStatus(device('gas', { position: 'open' })).level, 'danger');
assert.equal(toSafetyAlert('reachable', null, [], Date.now()).level, 'warning');
console.log('App policy checks passed: 9 devices, allowed requests, robot actions, stale/unknown gating, risk labels.');

const checks = load('@/features/outing/checks');
assert.equal(checks.OUTING_DEVICES.length, 9);
assert.equal(checks.isSafeState('air_conditioner', { power: 'on' }), false);
assert.equal(checks.isSafeState('air_conditioner', { power: 'off' }), true);
assert.equal(checks.isSafeState('curtain', { position: 'open' }), true);
assert.equal(checks.retryInput('air_conditioner').action, 'turn_off');
assert.equal(checks.retryInput('curtain').action, 'get_state');
assert.equal(checks.toCheckItem('curtain', { device_id: 'curtain', state: { position: 'open' }, status: 'observed', evidence: 'simulated', error: null }).label, '상태 확인');
console.log('Routine checks passed: inspect all nine, leave-home goals, curtain preserved/read-only.');
