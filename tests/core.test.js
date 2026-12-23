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

// recordGameResult, computeGameStars, summarizeGameProgress
{
  const p0 = {};
  const r1 = MonoCore.recordGameResult(p0, 'tetris', {
    score: 120, label: '120', unit: 'очков', dir: 'high', won: true,
    mode: 'классика', date: '2026-12-23', starsThresholds: [100, 300, 800]
  });
  eq(Object.keys(p0).length, 0, 'recordGameResult does not mutate caller map');
  eq(r1.isNewBest, true, 'first high score is new best');
  eq(r1.prevBest, null, 'first prevBest is null');
  eq(r1.stars, 1, 'score 120 earns 1 star');
  eq(r1.record.plays, 1, 'plays incremented');
  eq(r1.record.wins, 1, 'wins incremented');
  eq(r1.record.streak, 1, 'streak incremented');
  eq(r1.record.bestStreak, 1, 'bestStreak updated');
  eq(r1.record.best, 120, 'best saved');
  eq(r1.record.board.length, 1, 'board has 1 entry');

  const r2 = MonoCore.recordGameResult(r1.progress, 'tetris', {
    score: 50, label: '50', unit: 'очков', dir: 'high', won: false,
    mode: 'классика', date: '2026-12-23', starsThresholds: [100, 300, 800]
  });
  eq(r2.isNewBest, false, 'lower high score is not new best');
  eq(r2.record.best, 120, 'best preserved');
  eq(r2.record.streak, 0, 'loss resets streak');
  eq(r2.record.bestStreak, 1, 'bestStreak preserved');
  eq(r2.record.board.map((x) => x.v), [120, 50], 'board sorted desc');

  // Cap Top-5
  let pm = r2.progress;
  [200, 400, 900, 150, 500].forEach((sc) => {
    pm = MonoCore.recordGameResult(pm, 'tetris', {
      score: sc, label: String(sc), unit: 'очков', dir: 'high', won: true,
      mode: 'классика', date: '2026-12-23', starsThresholds: [100, 300, 800]
    }).progress;
  });
  eq(pm.tetris.best, 900, 'best updated to 900');
  eq(pm.tetris.stars, 3, '900 earns 3 stars');
  eq(pm.tetris.board.map((x) => x.v), [900, 500, 400, 200, 150], 'board capped at top 5 desc');

  // Low-score mode: losses must NOT set a best record!
  const l1 = MonoCore.recordGameResult({}, 'mines', {
    score: 0, label: '0', unit: 'с', dir: 'low', won: false,
    mode: '8×8', date: '2026-12-23', starsThresholds: [90, 45, 25]
  });
  eq(l1.isNewBest, false, 'low loss is not new best');
  eq(l1.record.best, null, 'low loss leaves best null');
  eq(l1.stars, 0, 'low loss earns 0 stars');

  const l2 = MonoCore.recordGameResult(l1.progress, 'mines', {
    score: 40, label: '40.0', unit: 'с', dir: 'low', won: true,
    mode: '8×8', date: '2026-12-23', starsThresholds: [90, 45, 25]
  });
  eq(l2.isNewBest, true, 'first low win sets best');
  eq(l2.record.best, 40, 'low best is 40');
  eq(l2.stars, 2, 'low 40s earns 2 stars');

  const l3 = MonoCore.recordGameResult(l2.progress, 'mines', {
    score: 20, label: '20.0', unit: 'с', dir: 'low', won: true,
    mode: '8×8', date: '2026-12-23', starsThresholds: [90, 45, 25]
  });
  eq(l3.isNewBest, true, 'faster low win beats best');
  eq(l3.prevBest, 40, 'prevBest is 40');
  eq(l3.stars, 3, 'low 20s earns 3 stars');
  eq(l3.record.board.map((x) => x.v), [20, 40], 'low board sorted asc wins only');

  // Low-score mode: 0-mistake win MUST record best=0 and 3 stars (Crossword), while 0 loss stays ignored
  const cwWin = MonoCore.recordGameResult({}, 'crossword', {
    score: 0, label: '0 ош.', unit: 'ош.', dir: 'low', won: true,
    mode: '', date: '2026-12-23', starsThresholds: [5, 2, 0]
  });
  eq(cwWin.isNewBest, true, 'low zero-score win is new best');
  eq(cwWin.record.best, 0, 'low zero-score win sets best to 0');
  eq(cwWin.record.board.length, 1, 'low zero-score win records board entry');
  eq(cwWin.stars, 3, 'low zero-score win earns 3 stars');

  const cwLoss = MonoCore.recordGameResult({}, 'crossword', {
    score: 0, label: '0 ош.', unit: 'ош.', dir: 'low', won: false,
    mode: '', date: '2026-12-23', starsThresholds: [5, 2, 0]
  });
  eq(cwLoss.isNewBest, false, 'low zero-score loss is not new best');
  eq(cwLoss.record.best, null, 'low zero-score loss leaves best null');
  eq(cwLoss.record.board.length, 0, 'low zero-score loss adds no board entry');
  eq(cwLoss.stars, 0, 'low zero-score loss earns 0 stars');

  // Win/streak mode + level persistence
  const w1 = MonoCore.recordGameResult({}, 'watersort', {
    score: 1, label: 'ур. 2', unit: 'побед', dir: 'win', won: true,
    mode: 'ур. 2', date: '2026-12-23', level: 2, starsThresholds: [1, 3, 5]
  });
  const w2 = MonoCore.recordGameResult(w1.progress, 'watersort', {
    score: 1, label: 'ур. 3', unit: 'побед', dir: 'win', won: true,
    mode: 'ур. 3', date: '2026-12-23', level: 3, starsThresholds: [1, 3, 5]
  });
  eq(w2.record.level, 3, 'level keeps max');
  eq(w2.record.streak, 2, 'win streak increments');
  eq(w2.record.bestStreak, 2, 'bestStreak increments');
  eq(w2.record.best, 2, 'win best stores bestStreak');
  eq(w2.stars, 1, 'win streak 2 earns 1 star');

  // Prototype pollution guard
  const pp = MonoCore.recordGameResult({}, '__proto__', {
    score: 99, label: '99', unit: '', dir: 'high', won: true, mode: '', date: '2026-12-23'
  });
  eq(Object.prototype.hasOwnProperty.call(pp.progress, '__proto__'), false, 'recordGameResult rejects __proto__');

  // summarizeGameProgress
  const merged = Object.assign({}, pm, l3.progress, w2.progress);
  const sum = MonoCore.summarizeGameProgress(merged, 80);
  eq(sum.playedGames, 3, 'summary playedGames');
  eq(sum.totalGames, 80, 'summary totalGames');
  eq(sum.totalStars, 7, 'summary totalStars (3+3+1)');
  eq(sum.maxStars, 240, 'summary maxStars');
  eq(sum.totalPlays, 12, 'summary totalPlays (7+3+2)');
  eq(sum.totalWins, 10, 'summary totalWins (6+2+2)');

  // validateBackup gameProgress backward compatibility & sanitization
  const bNoGp = MonoCore.validateBackup({ app: 'Limodoro', settings: {}, stats: {}, history: {} });
  eq(bNoGp.gameProgress, null, 'backup without gameProgress returns null');

  const gpRaw = {
    tetris: {
      plays: 5, wins: 3, streak: 1, bestStreak: 2, best: 450, unit: 'очков', dir: 'high',
      stars: 9, level: 2.8, lastPlayed: '2026-12-23',
      board: [
        { v: 450, label: '450', mode: 'к', date: '2026-12-23', won: true },
        { v: 300, label: '300', mode: 'к', date: '2026-12-22', won: true },
        { v: 200, label: '200', mode: 'к', date: '2026-12-22', won: true },
        { v: 150, label: '150', mode: 'к', date: '2026-12-22', won: true },
        { v: 100, label: '100', mode: 'к', date: '2026-12-22', won: true },
        { v: 50, label: '50', mode: 'к', date: '2026-12-22', won: false }
      ]
    },
    'bad id!': { plays: 1, best: 1 }
  };
  Object.defineProperty(gpRaw, '__proto__', { value: { plays: 99 }, enumerable: true });
  const bGp = MonoCore.validateBackup({ app: 'Limodoro', gameProgress: gpRaw });
  eq(bGp.ok, true, 'backup with gameProgress ok');
  eq(bGp.gameProgress.tetris.stars, 3, 'backup clamps stars to 3');
  eq(bGp.gameProgress.tetris.level, 2, 'backup floors level');
  eq(bGp.gameProgress.tetris.board.length, 5, 'backup caps board to 5');
  eq('bad id!' in bGp.gameProgress, false, 'backup drops unsafe game id');
  eq(Object.prototype.hasOwnProperty.call(bGp.gameProgress, '__proto__'), false, 'backup drops __proto__ in gameProgress');
}

// blockBlastCanPlace & blockBlastPlace
{
  const empty = () => Array.from({ length: 8 }, () => new Array(8).fill(0));
  const g0 = empty();
  eq(MonoCore.blockBlastCanPlace(g0, [[0, 0], [0, 1]], 0, 6), true, 'bb fits at edge');
  eq(MonoCore.blockBlastCanPlace(g0, [[0, 0], [0, 1]], 0, 7), false, 'bb out of bounds');
  const g1 = empty();
  // Fill row 0 except (0,0) and col 0 except (0,0)
  for (let i = 1; i < 8; i++) { g1[0][i] = 1; g1[i][0] = 1; }
  eq(MonoCore.blockBlastCanPlace(g1, [[0, 0]], 0, 1), false, 'bb collision blocked');
  const pl = MonoCore.blockBlastPlace(g1, [[0, 0]], 0, 0);
  eq(pl.clearedRows, [0], 'bb cleared row 0');
  eq(pl.clearedCols, [0], 'bb cleared col 0');
  eq(pl.clearedLines, 2, 'bb cleared 2 lines simultaneously');
  eq(pl.placedCount, 1, 'bb placed count 1');
  eq(pl.grid[0][0], 0, 'bb cleared intersection is empty');
  eq(g1[0][0], 0, 'bb does not mutate input grid');
}

// blockBlastBestAnchor
{
  const empty = () => Array.from({ length: 8 }, () => new Array(8).fill(0));
  const g0 = empty();
  const sq3 = [[0,0],[0,1],[0,2],[1,0],[1,1],[1,2],[2,0],[2,1],[2,2]];
  // Exact valid float coordinates
  eq(MonoCore.blockBlastBestAnchor(g0, [[0, 0]], 2.1, 3.2, 0.9), { r: 2, c: 3, ok: true }, 'bbBest exact valid');
  // Slightly off bottom-right edge with 3x3: round gives (6,6) OOB, snaps to (5,5) (dist ~0.81 <= 0.9)
  eq(MonoCore.blockBlastBestAnchor(g0, sq3, 5.6, 5.55, 0.9), { r: 5, c: 5, ok: true }, 'bbBest snaps 3x3 inside edge');
  // Slightly off blocked cell: (2,2) occupied, (3,2) free (dist 0.6 <= 0.9)
  const gBlk = empty();
  gBlk[2][2] = 1;
  eq(MonoCore.blockBlastBestAnchor(gBlk, [[0, 0]], 2.4, 2.0, 0.9), { r: 3, c: 2, ok: true }, 'bbBest snaps around obstacle');
  // Far outside board returns null
  eq(MonoCore.blockBlastBestAnchor(g0, [[0, 0]], -4, 2, 0.9), null, 'bbBest null far above');
  eq(MonoCore.blockBlastBestAnchor(g0, [[0, 0]], 10, 2, 0.9), null, 'bbBest null far below');
  // Completely blocked within maxSnapDist returns ok: false
  const gFull = empty();
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) gFull[y][x] = 1;
  eq(MonoCore.blockBlastBestAnchor(gFull, [[0, 0]], 2.4, 2.0, 0.9), { r: 2, c: 2, ok: false }, 'bbBest ok:false when blocked');
  // Respects maxSnapDist when nearest free cell is farther than threshold
  gFull[3][2] = 0;
  eq(MonoCore.blockBlastBestAnchor(gFull, [[0, 0]], 2.4, 2.0, 0.4), { r: 2, c: 2, ok: false }, 'bbBest rejects snap past maxSnapDist');
  // Larger snap radius for tap-to-place finds nearest free anchor
  eq(MonoCore.blockBlastBestAnchor(gFull, [[0, 0]], 2.4, 2.0, 1.5), { r: 3, c: 2, ok: true }, 'bbBest larger snap finds free cell');
}

// waterSortCanPour, waterSortPour, waterSortIsSolved
{
  eq(MonoCore.waterSortCanPour([1, 1], [], 4), true, 'ws pour to empty');
  eq(MonoCore.waterSortCanPour([], [1], 4), false, 'ws cannot pour empty src');
  eq(MonoCore.waterSortCanPour([1, 2], [1, 1], 4), false, 'ws cannot pour mismatch');
  eq(MonoCore.waterSortCanPour([1, 2], [2, 2, 2, 2], 4), false, 'ws cannot pour full');
  eq(MonoCore.waterSortCanPour([1, 2, 2], [2, 2], 4), true, 'ws can pour match');
  const p = MonoCore.waterSortPour([3, 2, 2, 2], [2, 2], 4);
  eq(p.moved, 2, 'ws pours only what fits');
  eq(p.src, [3, 2], 'ws src remaining');
  eq(p.dst, [2, 2, 2, 2], 'ws dst filled');
  eq(MonoCore.waterSortIsSolved([[1, 1, 1, 1], [2, 2, 2, 2], []], 4), true, 'ws solved');
  eq(MonoCore.waterSortIsSolved([[1, 1, 1], [1], []], 4), false, 'ws partial not solved');
  eq(MonoCore.waterSortIsSolved([[1, 2, 1, 2], []], 4), false, 'ws mixed not solved');
}

// ticTacToeBestMove
{
  // AI wins immediately at 2
  eq(MonoCore.ticTacToeBestMove(['O', 'O', '', 'X', 'X', '', '', '', ''], 'O', 'X', 1), 2, 'ttt takes win');
  // AI blocks human win at 2
  eq(MonoCore.ticTacToeBestMove(['X', 'X', '', '', 'O', '', '', '', ''], 'O', 'X', 1), 2, 'ttt blocks threat');
  // Always returns empty legal index
  const bm = MonoCore.ticTacToeBestMove(['X', '', '', '', '', '', '', '', ''], 'O', 'X', 1);
  eq(bm, 4, 'ttt optimal response to corner is center');
}

// connect4BestMove
{
  const makeBoard = () => new Array(42).fill(0);
  // Empty board prefers center col 3
  eq(MonoCore.connect4BestMove(makeBoard(), 6, 7, 2, 1, 3), 3, 'c4 prefers center');
  // Immediate AI win in col 3
  const bWin = makeBoard();
  bWin[5 * 7 + 0] = 2; bWin[5 * 7 + 1] = 2; bWin[5 * 7 + 2] = 2;
  eq(MonoCore.connect4BestMove(bWin, 6, 7, 2, 1, 2), 3, 'c4 takes winning col');
  // Block human immediate win in col 4
  const bBlk = makeBoard();
  bBlk[5 * 7 + 1] = 1; bBlk[5 * 7 + 2] = 1; bBlk[5 * 7 + 3] = 1;
  eq(MonoCore.connect4BestMove(bBlk, 6, 7, 2, 1, 2), 4, 'c4 blocks human threat');
}

// reversiBestMove
{
  const rb = new Array(64).fill(0);
  rb[3 * 8 + 3] = 2; rb[3 * 8 + 4] = 1;
  rb[4 * 8 + 3] = 1; rb[4 * 8 + 4] = 2;
  const mv = MonoCore.reversiBestMove(rb, 2, 1, 2);
  assert([2 * 8 + 4, 3 * 8 + 5, 4 * 8 + 2, 5 * 8 + 3].indexOf(mv) !== -1, 'reversi opening move legal: ' + mv); passed++;
  // Corner priority test
  const rc = new Array(64).fill(0);
  rc[0 * 8 + 1] = 1; rc[0 * 8 + 2] = 2; // AI can capture corner 0
  rc[5 * 8 + 5] = 1; rc[5 * 8 + 6] = 2;
  eq(MonoCore.reversiBestMove(rc, 2, 1, 2), 0, 'reversi grabs corner 0');
  // No legal moves returns -1
  eq(MonoCore.reversiBestMove(new Array(64).fill(1), 2, 1, 2), -1, 'reversi returns -1 when stuck');
}

console.log('CORE TESTS PASSED (' + passed + ' assertions)');
