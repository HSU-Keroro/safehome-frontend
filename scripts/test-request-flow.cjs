/* global __dirname */
/* Missed questions and late responses without a native runtime. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
let pending = [];
let detail;
let pendingPromise;
const api = {
  getPendingRequests: async () => pendingPromise ? pendingPromise : { requests: pending },
  getRequest: async () => detail,
};
const cache = new Map();
function load(name) {
  if (name === 'react') return {};
  if (name === '@/lib/api') return api;
  if (name === '@/lib/http') return { ApiError: class extends Error {} };
  if (cache.has(name)) return cache.get(name);
  const file = path.resolve(__dirname, '../src', name.replace(/^@\//, '') + '.ts');
  const output = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText;
  const module = { exports: {} };
  new Function('require', 'module', 'exports', output)(load, module, module.exports);
  cache.set(name, module.exports);
  return module.exports;
}
async function main() {
  const store = load('@/stores/requests');
  const { isAnswerable, needsRequestDialog } = load('@/utils/requestPresentation');
  const question = { request_id: 'board-question', status: 'awaiting_confirmation',
    message: '조명을 끌까요?', confirmation_expires_at: new Date(20000).toISOString(),
    related_request_id: null, results: [], error: null };
  pending = [question];
  await store.refreshPendingRequests();
  let recovered = store.requestsStore.get()['board-question'];
  assert.equal(recovered.started_at, null);
  assert.equal(isAnswerable(recovered, 10000), true);
  assert.equal(isAnswerable(recovered, 20000), false);
  assert.equal(isAnswerable({ ...recovered, decided: true }, 10000), false);
  assert.equal(isAnswerable({ ...recovered, superseded_by: 'new' }, 10000), false);
  assert.equal(isAnswerable({ ...recovered, confirmation_expires_at: null }, 10000), false);
  assert.equal(needsRequestDialog(recovered), true);
  assert.equal(needsRequestDialog({ status: 'needs_clarification', results: [] }), true);
  assert.equal(needsRequestDialog({ status: 'succeeded', results: [{}] }), false);
  assert.equal(needsRequestDialog({ status: 'succeeded', results: [{}, {}] }), true);
  let resolve;
  pendingPromise = new Promise((done) => { resolve = done; });
  const refresh = store.refreshPendingRequests();
  detail = { ...question, status: 'cancelled', confirmation_expires_at: null };
  store.handleRequestUpdated(detail);
  await store.refreshRequest(question.request_id);
  resolve({ requests: [question] });
  await refresh;
  pendingPromise = null;
  recovered = store.requestsStore.get()['board-question'];
  assert.equal(recovered.status, 'cancelled');
  assert.equal(isAnswerable(recovered, 10000), false);
  pending = [{ ...question, request_id: 'replacement', related_request_id: question.request_id }];
  await store.refreshPendingRequests();
  assert.equal(store.requestsStore.get()['board-question'].superseded_by, 'replacement');
  console.log('Request flow checks passed: missed-question recovery, expiry, late-response protection, replacement, compact feedback.');
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
