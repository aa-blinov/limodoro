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

console.log('CORE TESTS PASSED (' + passed + ' assertions)');
