/* global __dirname */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const settings = { voiceGuide: true, voiceSpeed: 'normal' };
let listener, lastMode, players = 0, plays = 0, pauses = 0, removed = 0, sourceGate;
const player = {
  pause() { pauses++; }, play() { plays++; }, replace(source) { this.source = source; },
  remove() { removed++; }, addListener(_, fn) { listener = fn; return { remove() {} }; },
};
const mocks = {
  '@/lib/inputLease': { holdPhoneAudio: async () => () => {} },
  'expo-audio': {
    createAudioPlayer() { players++; return player; },
    async setIsAudioActiveAsync() {}, async setAudioModeAsync(mode) { lastMode = mode; },
  },
  '@/lib/createStore': { createStore: (initial) => {
    let state = initial; return { get: () => state, set: (update) => { state = update(state); } };
  } },
  '@/lib/voice': { async speechSource(id) { if (sourceGate) await sourceGate; return { uri: id }; } },
  '@/stores/settings': { settingsStore: { get: () => settings } },
  '@/utils/request': { isInProgress: (s) => ['accepted', 'interpreting', 'checking', 'executing'].includes(s) },
};
const file = path.resolve(__dirname, '../src/lib/resultSpeech.ts');
const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;
const mod = { exports: {} };
new Function('require', 'module', 'exports', code)((name) => {
  assert.ok(mocks[name], name); return mocks[name];
}, mod, mod.exports);
const api = mod.exports;
const request = { request_id: 'one', started_at: Date.now(), status: 'succeeded', message: '완료', lost_message: null, superseded_by: null };
async function main() {
  await api.playResultSpeech(request, true);
  await api.playResultSpeech({ ...request }, true);
  assert.equal(plays, 1, 'same result is only announced once across views');
  await api.playResultSpeech(request);
  assert.equal(plays, 2, 'manual replay works');
  assert.equal(players, 1, 'one player survives navigation');
  assert.equal(player.volume, 1); assert.equal(player.muted, false);
  assert.equal(lastMode.shouldRouteThroughEarpiece, false);
  assert.equal(lastMode.allowsRecording, false);
  settings.voiceGuide = false;
  await api.playResultSpeech({ ...request, request_id: 'two' }, true);
  assert.equal(plays, 2);
  await api.playResultSpeech(request);
  assert.equal(plays, 3, 'manual replay ignores automatic guidance switch');
  settings.voiceGuide = true;
  await api.playResultSpeech({ ...request, request_id: 'question', status: 'awaiting_confirmation', confirmation_expires_at: new Date(Date.now() - 1).toISOString() }, true);
  assert.equal(plays, 3, 'expired question is not read');
  await api.playResultSpeech({ ...request, request_id: 'working', status: 'executing' }, true);
  assert.equal(plays, 3);
  let resolve;
  sourceGate = new Promise((done) => { resolve = done; });
  const late = api.playResultSpeech({ ...request, request_id: 'late' });
  await new Promise((done) => setImmediate(done));
  api.pauseResultSpeech(); resolve(); await late; sourceGate = null;
  assert.equal(plays, 3, 'starting microphone cancels in-flight playback');
  listener({ error: 'decoder failed' });
  assert.ok(api.resultSpeechStore.get().error, 'native failures are visible');
  await api.playResultSpeech(request);
  assert.equal(api.resultSpeechStore.get().error, null);
  api.disposeResultSpeech();
  assert.equal(removed, 1); assert.ok(pauses > 0);
  console.log('Result speech: deduplication, replay, settings, expired questions, microphone race and errors passed.');
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
