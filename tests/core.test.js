const assert = require('assert');
const path = require('path');
const corePath = path.join(__dirname, '..', 'assets', 'core.js');
let MonoCore = null;
try { MonoCore = require(corePath); } catch (e) { MonoCore = null; }
assert(MonoCore, 'core.js must export MonoCore (run this test before implementing core)');

let passed = 0;
function eq(actual, expected, label) {
  assert.deepStrictEqual(actual, expected, label + ': expected ' + JSON.stringify(expected) + ', got ' + JSON.stringify(actual));
  passed++;
}

// fmt
eq(MonoCore.fmt(0), '00:00', 'fmt 0');
eq(MonoCore.fmt(1000), '00:01', 'fmt 1s');
eq(MonoCore.fmt(1500), '00:02', 'fmt ceil');
eq(MonoCore.fmt(59000), '00:59', 'fmt 59s');
eq(MonoCore.fmt(60000), '01:00', 'fmt 60s');
eq(MonoCore.fmt(61000), '01:01', 'fmt 61s');
eq(MonoCore.fmt(1500000), '25:00', 'fmt 25m');
eq(MonoCore.fmt(-5000), '00:00', 'fmt negative');
eq(MonoCore.fmt(3600000), '60:00', 'fmt 60m');

// plural
const P = (n) => MonoCore.plural(n, 'сессия', 'сессии', 'сессий');
eq(P(1), 'сессия', 'plural 1');
eq(P(2), 'сессии', 'plural 2');
eq(P(5), 'сессий', 'plural 5');
eq(P(11), 'сессий', 'plural 11');
eq(P(21), 'сессия', 'plural 21');
eq(P(25), 'сессий', 'plural 25');
eq(P(112), 'сессий', 'plural 112');

// next phase
const NP = MonoCore.nextPhaseLogic;
eq(NP('focus', 1, 4, true), 'short', 'np focus1 completed');
eq(NP('focus', 4, 4, true), 'long', 'np focus4 completed');
eq(NP('focus', 3, 4, false), 'short', 'np focus3 skip');
eq(NP('focus', 4, 4, false), 'long', 'np focus4 skip');
eq(NP('short', 2, 4, true), 'focus', 'np from short');
eq(NP('long', 4, 4, true), 'focus', 'np from long');

// dates
const now = new Date(2026, 11, 12, 12, 0, 0).getTime();
eq(MonoCore.dateKeyMinus(0, now), '2026-12-12', 'date 0');
eq(MonoCore.dateKeyMinus(1, now), '2026-12-11', 'date -1');
eq(MonoCore.dateKeyMinus(7, now), '2026-12-05', 'date -7');
eq(MonoCore.dateKeyMinus(1, new Date(2026, 2, 1).getTime()), '2026-02-28', 'date month boundary');

// clamp
eq(MonoCore.clamp(5, 1, 10), 5, 'clamp mid');
eq(MonoCore.clamp(0, 1, 10), 1, 'clamp low');
eq(MonoCore.clamp(99, 1, 10), 10, 'clamp high');

// haptics
assert(MonoCore.HAPTIC && MonoCore.HAPTIC.tick && MonoCore.HAPTIC.done, 'HAPTIC patterns exist'); passed++;
eq(MonoCore.scalePattern([0, 20, 40, 20], 1), [0, 20, 40, 20], 'scale identity');
eq(MonoCore.scalePattern([0, 20, 40, 20], 0.5), [0, 16, 40, 16], 'scale weak');
eq(MonoCore.scalePattern([0, 4], 0.5), [0, 4], 'scale min 4');
const src = [0, 20];
assert(MonoCore.scalePattern(src, 1) !== src, 'scale returns copy'); passed++;

// storage
function fakeBacking() {
  const m = new Map();
  return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), _m: m };
}
const store = MonoCore.makeStorage(fakeBacking());
store.setJSON('a', { x: 1 });
eq(store.getJSON('a'), { x: 1 }, 'storage roundtrip');
eq(store.getJSON('missing'), null, 'storage missing');
store.set('raw', 'hi');
eq(store.get('raw'), 'hi', 'storage raw');
store.set('bad', '{oops');
eq(store.getJSON('bad'), null, 'storage corrupt json');
const broken = MonoCore.makeStorage({ getItem() { throw new Error('no'); }, setItem() { throw new Error('no'); }, removeItem() {} });
eq(broken.getJSON('x'), null, 'broken storage getJSON');
broken.setJSON('x', 1); passed++; // must not throw

// ringTickInBounds (tick 0 maps to 60 minutes)
eq(MonoCore.ringTickInBounds(0, 5, 60), true, 'tick 0 focus (60m)');
eq(MonoCore.ringTickInBounds(1, 5, 60), false, 'tick 1 focus');
eq(MonoCore.ringTickInBounds(4, 5, 60), false, 'tick 4 focus');
eq(MonoCore.ringTickInBounds(5, 5, 60), true, 'tick 5 focus');
eq(MonoCore.ringTickInBounds(59, 5, 60), true, 'tick 59 focus');
eq(MonoCore.ringTickInBounds(0, 1, 20), false, 'tick 0 short');
eq(MonoCore.ringTickInBounds(1, 1, 20), true, 'tick 1 short');
eq(MonoCore.ringTickInBounds(20, 1, 20), true, 'tick 20 short');
eq(MonoCore.ringTickInBounds(21, 1, 20), false, 'tick 21 short');
eq(MonoCore.ringTickInBounds(0, 5, 40), false, 'tick 0 long');
eq(MonoCore.ringTickInBounds(5, 5, 40), true, 'tick 5 long');
eq(MonoCore.ringTickInBounds(40, 5, 40), true, 'tick 40 long');
eq(MonoCore.ringTickInBounds(41, 5, 40), false, 'tick 41 long');

// isValidSoundId
eq(MonoCore.isValidSoundId('chime'), true, 'sound chime');
eq(MonoCore.isValidSoundId('bell'), true, 'sound bell');
eq(MonoCore.isValidSoundId('marimba'), true, 'sound marimba');
eq(MonoCore.isValidSoundId('digital'), true, 'sound digital');
eq(MonoCore.isValidSoundId('gong'), true, 'sound gong');
eq(MonoCore.isValidSoundId('birds'), true, 'sound birds');
eq(MonoCore.isValidSoundId('custom'), true, 'sound custom');
eq(MonoCore.isValidSoundId('../bell'), false, 'sound path traversal');
eq(MonoCore.isValidSoundId(''), false, 'sound empty');
eq(MonoCore.isValidSoundId(null), false, 'sound null');
eq(MonoCore.isValidSoundId('unknown'), false, 'sound unknown');

// mergeHistoryRecord
{
  const hm = { '2026-12-20': { s: 2, m: 50, q: [4] } };
  const r1 = MonoCore.mergeHistoryRecord(hm, '2026-12-20', 1, 25, 5);
  eq(r1, { s: 3, m: 75, q: [4, 5] }, 'merge existing with quality');
  eq(hm['2026-12-20'], { s: 2, m: 50, q: [4] }, 'merge does not mutate input');
  const r2 = MonoCore.mergeHistoryRecord(hm, '2026-12-21', 1, 25, null);
  eq(r2, { s: 1, m: 25 }, 'merge new day without quality');
  const r3 = MonoCore.mergeHistoryRecord({ '2026-12-20': { s: 3, m: 75 } }, '2026-12-20', 0, 0, 3);
  eq(r3, { s: 3, m: 75, q: [3] }, 'merge quality only preserves s/m');
  const r4 = MonoCore.mergeHistoryRecord({ '2026-12-20': { s: 3, m: 75 } }, '2026-12-20', 0, 0, 9);
  eq(r4, { s: 3, m: 75 }, 'merge ignores out-of-range quality');
  const r5 = MonoCore.mergeHistoryRecord({ '2026-12-20': { s: 3, m: 75 } }, '2026-12-20', 0, 0, 0);
  eq(r5, { s: 3, m: 75 }, 'merge ignores 0 quality');
}

// computeRestoreOutcome
{
  eq(MonoCore.computeRestoreOutcome(null, 1000, 1500000), { status: 'none' }, 'restore null');
  eq(MonoCore.computeRestoreOutcome({ phase: 'bogus' }, 1000, 1500000), { status: 'none' }, 'restore invalid phase');
  eq(
    MonoCore.computeRestoreOutcome({ phase: 'focus', total: 1500000, remain: 60000, running: true, savedAt: 1000 }, 21000, 1500000),
    { status: 'running', phase: 'focus', total: 1500000, remain: 40000 },
    'restore running'
  );
  eq(
    MonoCore.computeRestoreOutcome({ phase: 'focus', total: 1500000, remain: 10000, running: true, savedAt: 1000 }, 20000, 1500000),
    { status: 'completed', phase: 'focus', total: 1500000, addedMinutes: 25 },
    'restore completed focus'
  );
  eq(
    MonoCore.computeRestoreOutcome({ phase: 'short', total: 300000, remain: 10000, running: true, savedAt: 1000 }, 20000, 300000),
    { status: 'completed', phase: 'short', total: 300000, addedMinutes: 0 },
    'restore completed short has 0 focus minutes'
  );
  eq(
    MonoCore.computeRestoreOutcome({ phase: 'focus', total: 1500000, remain: 0, running: false, finished: true }, 20000, 1500000),
    { status: 'finished', phase: 'focus', total: 1500000 },
    'restore finished'
  );
  eq(
    MonoCore.computeRestoreOutcome({ phase: 'long', total: 900000, remain: 400000, running: false, finished: false }, 20000, 900000),
    { status: 'paused', phase: 'long', total: 900000, remain: 400000 },
    'restore paused'
  );
}

// validateBackup
{
  eq(MonoCore.validateBackup(null).ok, false, 'backup null rejected');
  eq(MonoCore.validateBackup('str').ok, false, 'backup string rejected');
  eq(MonoCore.validateBackup({ app: 'Other' }).ok, false, 'backup wrong app rejected');
  const raw = {
    app: 'Limodoro',
    exportedAt: '2026-12-22',
    settings: {
      focusMin: 999,
      shortMin: 0,
      longMin: 20,
      interval: 10,
      goal: -5,
      theme: 'neon',
      flavor: 'mango',
      soundId: '../evil',
      vibPower: 0.5,
      ambience: 'rain',
      autoStart: 1,
      sound: false,
      haptics: true,
      breathing: 'yes'
    },
    stats: { date: '2026-12-22', sessions: 3, minutes: 75 },
    cycle: 2.7,
    history: {
      '2026-12-22': { s: 3, m: 75, q: [5, 4, 9, 0, 'x'] },
      'bad-key': { s: 1, m: 25 },
      '__proto__': { s: 99, m: 99 }
    }
  };
  Object.defineProperty(raw.history, '__proto__', { value: { s: 99, m: 99 }, enumerable: true });
  const res = MonoCore.validateBackup(raw);
  eq(res.ok, true, 'backup valid ok');
  eq(res.settings.focusMin, 60, 'backup clamps focusMin');
  eq(res.settings.shortMin, 1, 'backup clamps shortMin');
  eq(res.settings.longMin, 20, 'backup preserves longMin');
  eq(res.settings.interval, 8, 'backup clamps interval');
  eq(res.settings.goal, 1, 'backup clamps goal');
  eq(res.settings.theme, 'dark', 'backup sanitizes theme');
  eq(res.settings.flavor, 'mango', 'backup keeps valid flavor');
  eq(res.settings.soundId, 'chime', 'backup sanitizes soundId');
  eq(res.settings.vibPower, 0.5, 'backup keeps vibPower 0.5');
  eq(res.settings.ambience, 'rain', 'backup keeps ambience');
  eq(res.settings.autoStart, true, 'backup bool autoStart');
  eq(res.settings.sound, false, 'backup bool sound');
  eq(res.cycle, 2, 'backup floors cycle');
  eq(res.history['2026-12-22'], { s: 3, m: 75, q: [5, 4] }, 'backup sanitizes history record');
  eq('bad-key' in res.history, false, 'backup drops bad date key');
  eq(Object.prototype.hasOwnProperty.call(res.history, '__proto__'), false, 'backup drops __proto__ key');
}

// wordleFeedback
{
  eq(MonoCore.wordleFeedback('слово', 'слово'), ['exact', 'exact', 'exact', 'exact', 'exact'], 'wordle all exact');
  eq(MonoCore.wordleFeedback('сXXXX', 'слово'), ['exact', 'absent', 'absent', 'absent', 'absent'], 'wordle exact never overwritten');
  eq(MonoCore.wordleFeedback('оооос', 'слово'), ['present', 'absent', 'exact', 'absent', 'present'], 'wordle duplicates handled');
  eq(MonoCore.wordleFeedback('танец', 'рынок'), ['absent', 'absent', 'exact', 'absent', 'absent'], 'wordle single exact');
  eq(MonoCore.wordleFeedback('насос', 'рынок'), ['present', 'absent', 'absent', 'exact', 'absent'], 'wordle single present and exact');
  eq(MonoCore.wordleFeedback('пилот', 'котик'), ['absent', 'present', 'absent', 'present', 'present'], 'wordle mixed exact/present/absent');
}

// queensConflicts
{
  const single = { 0: true };
  eq(MonoCore.queensConflicts(single, 0, 8), [], 'queens single has no self conflict');
  const pair = { 0: true, 1: true };
  eq(MonoCore.queensConflicts(pair, 0, 8), [1], 'queens same row conflict');
  const diag = { 0: true, 9: true };
  eq(MonoCore.queensConflicts(diag, 0, 8), [9], 'queens diagonal conflict');
  const valid8 = {};
  [0, 4, 7, 5, 2, 6, 1, 3].forEach((c, r) => { valid8[r * 8 + c] = true; });
  Object.keys(valid8).forEach((k) => {
    eq(MonoCore.queensConflicts(valid8, parseInt(k, 10), 8), [], 'valid 8-queens cell ' + k);
  });
}

console.log('CORE TESTS PASSED (' + passed + ' assertions)');
