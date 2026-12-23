/* Limodoro core: pure logic + storage interface (no DOM, no timers).
   Loadable both as a browser script (window.MonoCore) and as NODE tests. */
(function (global) {
  'use strict';

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function fmt(ms) {
    var s = Math.max(0, Math.ceil(ms / 1000));
    return pad(Math.floor(s / 60)) + ':' + pad(s % 60);
  }

  function plural(n, one, few, many) {
    var n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return one;
    if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return few;
    return many;
  }

  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

  /* completed=true: cycle уже увеличен после завершённого фокуса. */
  function nextPhaseLogic(phase, cycle, interval, completed) {
    if (phase !== 'focus') return 'focus';
    var hit = completed ? (cycle % interval === 0) : (cycle > 0 && cycle % interval === 0);
    return hit ? 'long' : 'short';
  }

  function dateKeyMinus(daysAgo, nowMs) {
    var d = new Date(nowMs == null ? Date.now() : nowMs);
    d.setDate(d.getDate() - daysAgo);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  var HAPTIC = {
    tap: [0, 7],
    soft: [0, 38],
    tick: [0, 26],
    minute: [0, 16, 50, 16],
    last: [0, 22],
    double: [0, 12, 70, 12],
    confirm: [0, 14, 50, 26],
    warn: [0, 28, 70, 28],
    done: [0, 50, 90, 50, 90, 140]
  };

  function scalePattern(pattern, power) {
    var k = power === 0.5 ? 0.8 : 1;
    if (k === 1) return pattern.slice();
    return pattern.map(function (v, i) {
      return i % 2 === 0 ? v : Math.max(4, Math.round(v * k));
    });
  }

  function makeStorage(backing) {
    return {
      getJSON: function (k) {
        try {
          var v = backing ? backing.getItem(k) : null;
          return v ? JSON.parse(v) : null;
        } catch (e) { return null; }
      },
      setJSON: function (k, v) {
        try { if (backing) backing.setItem(k, JSON.stringify(v)); } catch (e) {}
      },
      get: function (k) {
        try { return backing ? backing.getItem(k) : null; } catch (e) { return null; }
      },
      set: function (k, v) {
        try { if (backing) backing.setItem(k, v); } catch (e) {}
      },
      remove: function (k) {
        try { if (backing) backing.removeItem(k); } catch (e) {}
      }
    };
  }

  var VALID_SOUNDS = ['chime', 'bell', 'marimba', 'digital', 'gong', 'birds', 'custom'];
  var VALID_THEMES = ['dark', 'light', 'system'];
  var VALID_FLAVORS = ['original', 'ultra-white', 'khaos', 'mango', 'vr46', 'ultra-black'];
  var VALID_AMBIENCE = ['off', 'rain', 'brown'];
  var VALID_PHASES = ['focus', 'short', 'long'];

  /* Tick 0 is at 12 o'clock and represents 60 minutes on the dial. */
  function ringTickInBounds(tickIndex, minMin, maxMin) {
    var minute = tickIndex === 0 ? 60 : tickIndex;
    return minute >= minMin && minute <= maxMin;
  }

  function isValidSoundId(id) {
    return typeof id === 'string' && VALID_SOUNDS.indexOf(id) !== -1;
  }

  function mergeHistoryRecord(historyMap, dateKey, addSessions, addMinutes, quality) {
    var prev = (historyMap && Object.prototype.hasOwnProperty.call(historyMap, dateKey) && historyMap[dateKey]) || null;
    var s = prev && typeof prev.s === 'number' && isFinite(prev.s) && prev.s > 0 ? Math.floor(prev.s) : 0;
    var m = prev && typeof prev.m === 'number' && isFinite(prev.m) && prev.m > 0 ? Math.floor(prev.m) : 0;
    var rec = {
      s: s + Math.max(0, Math.floor(addSessions || 0)),
      m: m + Math.max(0, Math.floor(addMinutes || 0))
    };
    var qList = prev && Array.isArray(prev.q) ? prev.q.slice() : null;
    var qVal = typeof quality === 'number' && isFinite(quality) ? Math.floor(quality) : null;
    if (qVal !== null && qVal >= 1 && qVal <= 5) {
      if (!qList) qList = [];
      qList.push(qVal);
    }
    if (qList && qList.length) rec.q = qList;
    return rec;
  }

  function computeRestoreOutcome(savedState, nowMs, fallbackTotalMs) {
    if (!savedState || typeof savedState !== 'object' || VALID_PHASES.indexOf(savedState.phase) === -1) {
      return { status: 'none' };
    }
    var phase = savedState.phase;
    var total = typeof savedState.total === 'number' && isFinite(savedState.total) && savedState.total > 0
      ? savedState.total
      : Math.max(1, fallbackTotalMs || 1500000);
    var rem = typeof savedState.remain === 'number' && isFinite(savedState.remain) ? savedState.remain : total;
    if (savedState.running && typeof savedState.savedAt === 'number' && isFinite(savedState.savedAt)) {
      rem -= (nowMs - savedState.savedAt);
    }
    rem = clamp(rem, 0, total);
    if (savedState.running && rem > 0) {
      return { status: 'running', phase: phase, total: total, remain: rem };
    }
    if (savedState.running) {
      return {
        status: 'completed',
        phase: phase,
        total: total,
        addedMinutes: phase === 'focus' ? Math.round(total / 60000) : 0
      };
    }
    if (savedState.finished) {
      return { status: 'finished', phase: phase, total: total };
    }
    return { status: 'paused', phase: phase, total: total, remain: rem };
  }

  function toClampedInt(val, min, max, fallback) {
    var n = typeof val === 'number' && isFinite(val) ? Math.round(val) : fallback;
    return clamp(n, min, max);
  }

  function isSafeDateKey(k) {
    return typeof k === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(k);
  }

  function validateBackup(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return { ok: false, error: 'not an object' };
    }
    if (data.app !== 'Limodoro') {
      return { ok: false, error: 'unexpected app id' };
    }
    var rs = (data.settings && typeof data.settings === 'object' && !Array.isArray(data.settings)) ? data.settings : {};
    var settings = {
      focusMin: toClampedInt(rs.focusMin, 5, 60, 25),
      shortMin: toClampedInt(rs.shortMin, 1, 20, 5),
      longMin: toClampedInt(rs.longMin, 5, 40, 15),
      interval: toClampedInt(rs.interval, 2, 8, 4),
      autoStart: Boolean(rs.autoStart),
      sound: rs.sound === undefined ? true : Boolean(rs.sound),
      haptics: rs.haptics === undefined ? true : Boolean(rs.haptics),
      breathing: rs.breathing === undefined ? true : Boolean(rs.breathing),
      theme: VALID_THEMES.indexOf(rs.theme) !== -1 ? rs.theme : 'dark',
      soundId: isValidSoundId(rs.soundId) ? rs.soundId : 'chime',
      customName: typeof rs.customName === 'string' ? rs.customName.slice(0, 80) : '',
      flavor: VALID_FLAVORS.indexOf(rs.flavor) !== -1 ? rs.flavor : 'original',
      vibPower: rs.vibPower === 0.5 ? 0.5 : 1,
      task: typeof rs.task === 'string' ? rs.task.slice(0, 80) : '',
      goal: toClampedInt(rs.goal, 1, 16, 8),
      ambience: VALID_AMBIENCE.indexOf(rs.ambience) !== -1 ? rs.ambience : 'off'
    };

    var rawStats = (data.stats && typeof data.stats === 'object' && !Array.isArray(data.stats)) ? data.stats : {};
    var stats = {
      date: isSafeDateKey(rawStats.date) ? rawStats.date : dateKeyMinus(0),
      sessions: typeof rawStats.sessions === 'number' && isFinite(rawStats.sessions) && rawStats.sessions >= 0 ? Math.floor(rawStats.sessions) : 0,
      minutes: typeof rawStats.minutes === 'number' && isFinite(rawStats.minutes) && rawStats.minutes >= 0 ? Math.floor(rawStats.minutes) : 0
    };

    var cycle = typeof data.cycle === 'number' && isFinite(data.cycle) && data.cycle >= 0 ? Math.floor(data.cycle) : 0;

    var history = {};
    if (data.history && typeof data.history === 'object' && !Array.isArray(data.history)) {
      var keys = Object.keys(data.history);
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
        if (!isSafeDateKey(k)) continue;
        var item = data.history[k];
        if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
        var rec = {
          s: typeof item.s === 'number' && isFinite(item.s) && item.s >= 0 ? Math.floor(item.s) : 0,
          m: typeof item.m === 'number' && isFinite(item.m) && item.m >= 0 ? Math.floor(item.m) : 0
        };
        if (Array.isArray(item.q)) {
          var qClean = [];
          for (var j = 0; j < item.q.length; j++) {
            var qv = item.q[j];
            if (typeof qv === 'number' && isFinite(qv) && Math.floor(qv) === qv && qv >= 1 && qv <= 5) {
              qClean.push(qv);
            }
          }
          if (qClean.length) rec.q = qClean;
        }
        history[k] = rec;
      }
    }

    return {
      ok: true,
      settings: settings,
      stats: stats,
      cycle: cycle,
      history: history,
      gameProgress: sanitizeGameProgress(data.gameProgress)
    };
  }

  var VALID_DIRS = ['high', 'low', 'win'];

  function isSafeGameId(id) {
    return typeof id === 'string' && id !== '__proto__' && id !== 'constructor' && id !== 'prototype' && /^[a-z0-9_-]{1,32}$/.test(id);
  }

  function sanitizeBoard(rawBoard, dir) {
    if (!Array.isArray(rawBoard)) return [];
    var out = [];
    for (var i = 0; i < rawBoard.length; i++) {
      var item = rawBoard[i];
      if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
      if (typeof item.v !== 'number' || !isFinite(item.v)) continue;
      out.push({
        v: Math.round(item.v * 100) / 100,
        label: typeof item.label === 'string' ? item.label.slice(0, 24) : String(item.v),
        mode: typeof item.mode === 'string' ? item.mode.slice(0, 24) : '',
        date: isSafeDateKey(item.date) ? item.date : '',
        won: Boolean(item.won)
      });
    }
    out.sort(function (a, b) {
      return dir === 'low' ? a.v - b.v : b.v - a.v;
    });
    return out.slice(0, 5);
  }

  function sanitizeGameProgress(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    var out = {};
    var keys = Object.keys(raw);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (!isSafeGameId(k)) continue;
      var rec = raw[k];
      if (!rec || typeof rec !== 'object' || Array.isArray(rec)) continue;
      var dir = VALID_DIRS.indexOf(rec.dir) !== -1 ? rec.dir : 'high';
      out[k] = {
        plays: typeof rec.plays === 'number' && isFinite(rec.plays) && rec.plays >= 0 ? Math.floor(rec.plays) : 0,
        wins: typeof rec.wins === 'number' && isFinite(rec.wins) && rec.wins >= 0 ? Math.floor(rec.wins) : 0,
        streak: typeof rec.streak === 'number' && isFinite(rec.streak) && rec.streak >= 0 ? Math.floor(rec.streak) : 0,
        bestStreak: typeof rec.bestStreak === 'number' && isFinite(rec.bestStreak) && rec.bestStreak >= 0 ? Math.floor(rec.bestStreak) : 0,
        best: typeof rec.best === 'number' && isFinite(rec.best) ? Math.round(rec.best * 100) / 100 : null,
        unit: typeof rec.unit === 'string' ? rec.unit.slice(0, 16) : '',
        dir: dir,
        stars: clamp(typeof rec.stars === 'number' && isFinite(rec.stars) ? Math.floor(rec.stars) : 0, 0, 3),
        level: typeof rec.level === 'number' && isFinite(rec.level) && rec.level >= 0 ? Math.floor(rec.level) : 0,
        lastPlayed: isSafeDateKey(rec.lastPlayed) ? rec.lastPlayed : '',
        board: sanitizeBoard(rec.board, dir)
      };
    }
    return out;
  }

  function computeGameStars(record, thresholds) {
    if (!record || !Array.isArray(thresholds) || thresholds.length < 3) return 0;
    if (typeof record.best !== 'number' || !isFinite(record.best)) return 0;
    var stars = 0;
    if (record.dir === 'low') {
      if (!record.wins || record.wins <= 0) return 0;
      for (var i = 0; i < 3; i++) {
        if (record.best <= thresholds[i]) stars++;
      }
    } else {
      for (var j = 0; j < 3; j++) {
        if (record.best >= thresholds[j]) stars++;
      }
    }
    return stars;
  }

  function recordGameResult(progressMap, gameId, entry) {
    var out = {};
    if (progressMap && typeof progressMap === 'object' && !Array.isArray(progressMap)) {
      var keys = Object.keys(progressMap);
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        if (!isSafeGameId(k)) continue;
        var srcRec = progressMap[k];
        if (!srcRec || typeof srcRec !== 'object') continue;
        out[k] = {
          plays: srcRec.plays || 0,
          wins: srcRec.wins || 0,
          streak: srcRec.streak || 0,
          bestStreak: srcRec.bestStreak || 0,
          best: typeof srcRec.best === 'number' && isFinite(srcRec.best) ? srcRec.best : null,
          unit: srcRec.unit || '',
          dir: VALID_DIRS.indexOf(srcRec.dir) !== -1 ? srcRec.dir : 'high',
          stars: clamp(srcRec.stars || 0, 0, 3),
          level: srcRec.level || 0,
          lastPlayed: srcRec.lastPlayed || '',
          board: Array.isArray(srcRec.board) ? srcRec.board.slice(0, 5) : []
        };
      }
    }
    if (!isSafeGameId(gameId) || !entry || typeof entry !== 'object') {
      return { progress: out, record: null, isNewBest: false, prevBest: null, stars: 0 };
    }

    var dir = VALID_DIRS.indexOf(entry.dir) !== -1 ? entry.dir : 'high';
    var prev = Object.prototype.hasOwnProperty.call(out, gameId) ? out[gameId] : null;
    var prevBest = prev && prev.dir === dir && typeof prev.best === 'number' && isFinite(prev.best) ? prev.best : null;
    var prevBoard = prev && prev.dir === dir && Array.isArray(prev.board) ? prev.board.slice() : [];
    var won = Boolean(entry.won);
    var score = typeof entry.score === 'number' && isFinite(entry.score) ? Math.round(entry.score * 100) / 100 : 0;
    var label = typeof entry.label === 'string' && entry.label ? entry.label.slice(0, 24) : String(score);
    var mode = typeof entry.mode === 'string' ? entry.mode.slice(0, 24) : '';
    var unit = typeof entry.unit === 'string' ? entry.unit.slice(0, 16) : (prev ? prev.unit : '');
    var date = isSafeDateKey(entry.date) ? entry.date : dateKeyMinus(0);

    var plays = (prev ? prev.plays : 0) + 1;
    var wins = (prev ? prev.wins : 0) + (won ? 1 : 0);
    var streak = won ? (prev ? prev.streak : 0) + 1 : 0;
    var bestStreak = Math.max(prev ? prev.bestStreak : 0, streak);
    var level = Math.max(prev ? prev.level : 0, typeof entry.level === 'number' && isFinite(entry.level) ? Math.floor(entry.level) : 0);

    var best = prevBest;
    var isNewBest = false;
    var board = prevBoard;

    if (dir === 'high') {
      if (score > 0 && (prevBest === null || score > prevBest)) {
        best = score;
        isNewBest = true;
      }
      if (score > 0 || won || board.length === 0) {
        board.push({ v: score, label: label, mode: mode, date: date, won: won });
        board.sort(function (a, b) { return b.v - a.v; });
        board = board.slice(0, 5);
      }
    } else if (dir === 'low') {
      if (won && score >= 0) {
        if (prevBest === null || score < prevBest) {
          best = score;
          isNewBest = true;
        }
        board.push({ v: score, label: label, mode: mode, date: date, won: true });
        board.sort(function (a, b) { return a.v - b.v; });
        board = board.slice(0, 5);
      }
    } else {
      if (won && (prevBest === null || bestStreak > prevBest)) {
        best = bestStreak;
        isNewBest = true;
      }
      if (won) {
        board.push({ v: streak, label: label, mode: mode, date: date, won: true });
        board.sort(function (a, b) { return b.v - a.v; });
        board = board.slice(0, 5);
      }
    }

    var record = {
      plays: plays,
      wins: wins,
      streak: streak,
      bestStreak: bestStreak,
      best: best,
      unit: unit,
      dir: dir,
      stars: prev ? prev.stars : 0,
      level: level,
      lastPlayed: date,
      board: board
    };
    var computedStars = computeGameStars(record, entry.starsThresholds);
    record.stars = Math.max(prev ? prev.stars : 0, computedStars);
    out[gameId] = record;

    return {
      progress: out,
      record: record,
      isNewBest: isNewBest,
      prevBest: prevBest,
      stars: record.stars
    };
  }

  function summarizeGameProgress(progressMap, totalGames) {
    var tg = typeof totalGames === 'number' && totalGames > 0 ? Math.floor(totalGames) : 0;
    var playedGames = 0, totalPlays = 0, totalWins = 0, totalStars = 0;
    if (progressMap && typeof progressMap === 'object') {
      var keys = Object.keys(progressMap);
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        if (!isSafeGameId(k)) continue;
        var rec = progressMap[k];
        if (!rec || typeof rec !== 'object') continue;
        if ((rec.plays || 0) > 0) playedGames++;
        totalPlays += Math.max(0, Math.floor(rec.plays || 0));
        totalWins += Math.max(0, Math.floor(rec.wins || 0));
        totalStars += clamp(Math.floor(rec.stars || 0), 0, 3);
      }
    }
    var maxStars = tg * 3;
    var masteryPct = maxStars > 0 ? Math.round((totalStars / maxStars) * 100) : 0;
    return {
      playedGames: playedGames,
      totalGames: tg,
      totalPlays: totalPlays,
      totalWins: totalWins,
      totalStars: totalStars,
      maxStars: maxStars,
      masteryPct: masteryPct
    };
  }

  /* Pure game engine: Block Blast (8x8 grid) */
  function blockBlastCanPlace(grid, cells, r, c) {
    if (!Array.isArray(grid) || !Array.isArray(cells) || !cells.length) return false;
    var H = grid.length, W = grid[0].length;
    for (var i = 0; i < cells.length; i++) {
      var rr = r + cells[i][0], cc = c + cells[i][1];
      if (rr < 0 || cc < 0 || rr >= H || cc >= W) return false;
      if (grid[rr][cc]) return false;
    }
    return true;
  }

  function blockBlastPlace(grid, cells, r, c, colorVal) {
    var H = grid.length, W = grid[0].length;
    var next = [];
    for (var y = 0; y < H; y++) next.push(grid[y].slice());
    var fill = colorVal || 1;
    for (var i = 0; i < cells.length; i++) {
      next[r + cells[i][0]][c + cells[i][1]] = fill;
    }
    var clearedRows = [], clearedCols = [];
    for (var ry = 0; ry < H; ry++) {
      var fullR = true;
      for (var rx = 0; rx < W; rx++) if (!next[ry][rx]) { fullR = false; break; }
      if (fullR) clearedRows.push(ry);
    }
    for (var cx = 0; cx < W; cx++) {
      var fullC = true;
      for (var cy = 0; cy < H; cy++) if (!next[cy][cx]) { fullC = false; break; }
      if (fullC) clearedCols.push(cx);
    }
    for (var ri = 0; ri < clearedRows.length; ri++) {
      var rowIdx = clearedRows[ri];
      for (var x = 0; x < W; x++) next[rowIdx][x] = 0;
    }
    for (var ci = 0; ci < clearedCols.length; ci++) {
      var colIdx = clearedCols[ci];
      for (var y2 = 0; y2 < H; y2++) next[y2][colIdx] = 0;
    }
    return {
      grid: next,
      clearedRows: clearedRows,
      clearedCols: clearedCols,
      clearedLines: clearedRows.length + clearedCols.length,
      placedCount: cells.length
    };
  }

  function blockBlastBestAnchor(grid, cells, rowFloat, colFloat, maxSnapDist) {
    if (!Array.isArray(grid) || !Array.isArray(cells) || !cells.length) return null;
    if (!grid.length || !Array.isArray(grid[0])) return null;
    if (typeof rowFloat !== 'number' || typeof colFloat !== 'number' || !isFinite(rowFloat) || !isFinite(colFloat)) return null;
    var H = grid.length, W = grid[0].length;
    var r0 = Math.round(rowFloat), c0 = Math.round(colFloat);
    if (r0 < -2 || c0 < -2 || r0 >= H + 1 || c0 >= W + 1) return null;
    if (blockBlastCanPlace(grid, cells, r0, c0)) return { r: r0, c: c0, ok: true };
    var snap = typeof maxSnapDist === 'number' && maxSnapDist >= 0 ? maxSnapDist : 0.9;
    var rMin = Math.max(0, Math.floor(rowFloat) - 1);
    var rMax = Math.min(H - 1, Math.ceil(rowFloat) + 1);
    var cMin = Math.max(0, Math.floor(colFloat) - 1);
    var cMax = Math.min(W - 1, Math.ceil(colFloat) + 1);
    var best = null, bestDist = Infinity;
    for (var r = rMin; r <= rMax; r++) {
      for (var c = cMin; c <= cMax; c++) {
        if (!blockBlastCanPlace(grid, cells, r, c)) continue;
        var dist = Math.hypot(r - rowFloat, c - colFloat);
        if (dist <= snap && dist < bestDist) {
          bestDist = dist;
          best = { r: r, c: c, ok: true };
        }
      }
    }
    return best || { r: r0, c: c0, ok: false };
  }

  /* Pure game engine: Water Sort */
  function waterSortCanPour(srcTube, dstTube, cap) {
    if (!Array.isArray(srcTube) || !Array.isArray(dstTube) || !srcTube.length) return false;
    if (dstTube.length >= cap) return false;
    if (!dstTube.length) return true;
    return srcTube[srcTube.length - 1] === dstTube[dstTube.length - 1];
  }

  function waterSortPour(srcTube, dstTube, cap) {
    var src = srcTube.slice();
    var dst = dstTube.slice();
    if (!waterSortCanPour(src, dst, cap)) return { src: src, dst: dst, moved: 0 };
    var top = src[src.length - 1];
    var moved = 0;
    while (src.length && src[src.length - 1] === top && dst.length < cap) {
      dst.push(src.pop());
      moved++;
    }
    return { src: src, dst: dst, moved: moved };
  }

  function waterSortIsSolved(tubes, cap) {
    if (!Array.isArray(tubes)) return false;
    for (var i = 0; i < tubes.length; i++) {
      var t = tubes[i];
      if (!t.length) continue;
      if (t.length !== cap) return false;
      var c0 = t[0];
      for (var j = 1; j < t.length; j++) if (t[j] !== c0) return false;
    }
    return true;
  }

  /* Pure AI: Tic-Tac-Toe minimax */
  var TTT_LINES = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];
  function tttWinner(b) {
    for (var i = 0; i < TTT_LINES.length; i++) {
      var l = TTT_LINES[i];
      if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[1]] === b[l[2]]) return b[l[0]];
    }
    return '';
  }
  function ticTacToeBestMove(board, aiMark, humanMark, smartProb) {
    var b = board.slice();
    var empties = [];
    for (var i = 0; i < 9; i++) if (!b[i]) empties.push(i);
    if (!empties.length) return -1;
    var prob = smartProb === undefined ? 1 : smartProb;
    if (prob < 1 && Math.random() > prob) {
      return empties[Math.floor(Math.random() * empties.length)];
    }
    function minimax(isAi, depth) {
      var w = tttWinner(b);
      if (w === aiMark) return 10 - depth;
      if (w === humanMark) return depth - 10;
      var best = isAi ? -99 : 99;
      var moved = false;
      for (var idx = 0; idx < 9; idx++) {
        if (b[idx]) continue;
        moved = true;
        b[idx] = isAi ? aiMark : humanMark;
        var val = minimax(!isAi, depth + 1);
        b[idx] = '';
        if (isAi ? val > best : val < best) best = val;
      }
      return moved ? best : 0;
    }
    var bestScore = -999, bestMove = empties[0];
    for (var m = 0; m < empties.length; m++) {
      var pos = empties[m];
      b[pos] = aiMark;
      var sc = minimax(false, 0);
      b[pos] = '';
      if (sc > bestScore) { bestScore = sc; bestMove = pos; }
    }
    return bestMove;
  }

  /* Pure AI: Connect-4 alpha-beta minimax */
  function c4CheckWin(b, rows, cols, mark) {
    var dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        if (b[r * cols + c] !== mark) continue;
        for (var d = 0; d < 4; d++) {
          var dr = dirs[d][0], dc = dirs[d][1], ok = true;
          for (var k = 1; k < 4; k++) {
            var nr = r + dr * k, nc = c + dc * k;
            if (nr < 0 || nc < 0 || nr >= rows || nc >= cols || b[nr * cols + nc] !== mark) { ok = false; break; }
          }
          if (ok) return true;
        }
      }
    }
    return false;
  }
  function c4DropRow(b, rows, cols, col) {
    for (var r = rows - 1; r >= 0; r--) {
      if (!b[r * cols + col]) return r;
    }
    return -1;
  }
  function c4ScoreWindow(w, ai, hum) {
    var ca = 0, ch = 0, ce = 0;
    for (var i = 0; i < 4; i++) {
      if (w[i] === ai) ca++;
      else if (w[i] === hum) ch++;
      else ce++;
    }
    if (ca === 4) return 10000;
    if (ch === 4) return -10000;
    if (ca === 3 && ce === 1) return 10;
    if (ca === 2 && ce === 2) return 3;
    if (ch === 3 && ce === 1) return -12;
    if (ch === 2 && ce === 2) return -3;
    return 0;
  }
  function c4Eval(b, rows, cols, ai, hum) {
    var score = 0;
    var mid = Math.floor(cols / 2);
    for (var r = 0; r < rows; r++) {
      if (b[r * cols + mid] === ai) score += 4;
    }
    var r2, c2;
    for (r2 = 0; r2 < rows; r2++) {
      for (c2 = 0; c2 <= cols - 4; c2++) {
        score += c4ScoreWindow([b[r2 * cols + c2], b[r2 * cols + c2 + 1], b[r2 * cols + c2 + 2], b[r2 * cols + c2 + 3]], ai, hum);
      }
    }
    for (c2 = 0; c2 < cols; c2++) {
      for (r2 = 0; r2 <= rows - 4; r2++) {
        score += c4ScoreWindow([b[r2 * cols + c2], b[(r2 + 1) * cols + c2], b[(r2 + 2) * cols + c2], b[(r2 + 3) * cols + c2]], ai, hum);
      }
    }
    for (r2 = 0; r2 <= rows - 4; r2++) {
      for (c2 = 0; c2 <= cols - 4; c2++) {
        score += c4ScoreWindow([b[r2 * cols + c2], b[(r2 + 1) * cols + c2 + 1], b[(r2 + 2) * cols + c2 + 2], b[(r2 + 3) * cols + c2 + 3]], ai, hum);
        score += c4ScoreWindow([b[(r2 + 3) * cols + c2], b[(r2 + 2) * cols + c2 + 1], b[(r2 + 1) * cols + c2 + 2], b[r2 * cols + c2 + 3]], ai, hum);
      }
    }
    return score;
  }
  function connect4BestMove(board, rows, cols, aiMark, humanMark, depth) {
    var b = board.slice();
    var maxD = clamp(depth || 3, 1, 5);
    var order = [];
    var mid = Math.floor(cols / 2);
    order.push(mid);
    for (var o = 1; o <= mid; o++) {
      if (mid - o >= 0) order.push(mid - o);
      if (mid + o < cols) order.push(mid + o);
    }
    var valid = order.filter(function (c) { return c4DropRow(b, rows, cols, c) >= 0; });
    if (!valid.length) return -1;

    // Immediate win or block shortcut
    for (var i = 0; i < valid.length; i++) {
      var col = valid[i], r = c4DropRow(b, rows, cols, col);
      b[r * cols + col] = aiMark;
      var aiWin = c4CheckWin(b, rows, cols, aiMark);
      b[r * cols + col] = 0;
      if (aiWin) return col;
    }
    for (var j = 0; j < valid.length; j++) {
      var col2 = valid[j], r2 = c4DropRow(b, rows, cols, col2);
      b[r2 * cols + col2] = humanMark;
      var huWin = c4CheckWin(b, rows, cols, humanMark);
      b[r2 * cols + col2] = 0;
      if (huWin) return col2;
    }

    function ab(d, alpha, beta, maxing) {
      if (c4CheckWin(b, rows, cols, aiMark)) return 100000 + d;
      if (c4CheckWin(b, rows, cols, humanMark)) return -100000 - d;
      var colsOk = [];
      for (var k = 0; k < order.length; k++) if (c4DropRow(b, rows, cols, order[k]) >= 0) colsOk.push(order[k]);
      if (!colsOk.length || d === 0) return c4Eval(b, rows, cols, aiMark, humanMark);
      if (maxing) {
        var best = -1e9;
        for (var m = 0; m < colsOk.length; m++) {
          var cc = colsOk[m], rr = c4DropRow(b, rows, cols, cc);
          b[rr * cols + cc] = aiMark;
          var val = ab(d - 1, alpha, beta, false);
          b[rr * cols + cc] = 0;
          if (val > best) best = val;
          if (val > alpha) alpha = val;
          if (alpha >= beta) break;
        }
        return best;
      } else {
        var bestMin = 1e9;
        for (var m2 = 0; m2 < colsOk.length; m2++) {
          var cc2 = colsOk[m2], rr2 = c4DropRow(b, rows, cols, cc2);
          b[rr2 * cols + cc2] = humanMark;
          var val2 = ab(d - 1, alpha, beta, true);
          b[rr2 * cols + cc2] = 0;
          if (val2 < bestMin) bestMin = val2;
          if (val2 < beta) beta = val2;
          if (alpha >= beta) break;
        }
        return bestMin;
      }
    }

    var bestCol = valid[0], bestVal = -1e9;
    for (var vi = 0; vi < valid.length; vi++) {
      var vc = valid[vi], vr = c4DropRow(b, rows, cols, vc);
      b[vr * cols + vc] = aiMark;
      var v = ab(maxD - 1, -1e9, 1e9, false);
      b[vr * cols + vc] = 0;
      if (v > bestVal) { bestVal = v; bestCol = vc; }
    }
    return bestCol;
  }

  /* Pure AI: Reversi positional + alpha-beta */
  var REV_DIRS = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
  var REV_W = [
    120, -25, 20,  5,  5, 20, -25, 120,
    -25, -45, -5, -5, -5, -5, -45, -25,
     20,  -5, 15,  3,  3, 15,  -5,  20,
      5,  -5,  3,  3,  3,  3,  -5,   5,
      5,  -5,  3,  3,  3,  3,  -5,   5,
     20,  -5, 15,  3,  3, 15,  -5,  20,
    -25, -45, -5, -5, -5, -5, -45, -25,
    120, -25, 20,  5,  5, 20, -25, 120
  ];
  function revFlips(b, idx, mark) {
    if (b[idx]) return [];
    var opp = mark === 1 ? 2 : 1;
    var r0 = Math.floor(idx / 8), c0 = idx % 8, all = [];
    for (var d = 0; d < 8; d++) {
      var dr = REV_DIRS[d][0], dc = REV_DIRS[d][1];
      var r = r0 + dr, c = c0 + dc, line = [];
      while (r >= 0 && r < 8 && c >= 0 && c < 8 && b[r * 8 + c] === opp) {
        line.push(r * 8 + c);
        r += dr; c += dc;
      }
      if (line.length && r >= 0 && r < 8 && c >= 0 && c < 8 && b[r * 8 + c] === mark) {
        for (var k = 0; k < line.length; k++) all.push(line[k]);
      }
    }
    return all;
  }
  function revMoves(b, mark) {
    var out = [];
    for (var i = 0; i < 64; i++) {
      if (!b[i] && revFlips(b, i, mark).length) out.push(i);
    }
    return out;
  }
  function revEval(b, ai, hum) {
    var s = 0, ca = 0, ch = 0;
    for (var i = 0; i < 64; i++) {
      if (b[i] === ai) { s += REV_W[i]; ca++; }
      else if (b[i] === hum) { s -= REV_W[i]; ch++; }
    }
    var ma = revMoves(b, ai).length, mh = revMoves(b, hum).length;
    if (ca + ch >= 54) return (ca - ch) * 20 + s * 0.2;
    return s + (ma - mh) * 8;
  }
  function reversiBestMove(board, aiMark, humanMark, depth) {
    var b = board.slice();
    var moves = revMoves(b, aiMark);
    if (!moves.length) return -1;
    var maxD = clamp(depth || 2, 1, 3);
    function ab(state, d, alpha, beta, mark) {
      var list = revMoves(state, mark);
      var other = mark === aiMark ? humanMark : aiMark;
      if (d === 0 || (!list.length && !revMoves(state, other).length)) {
        return revEval(state, aiMark, humanMark);
      }
      if (!list.length) return ab(state, d - 1, alpha, beta, other);
      var maxing = mark === aiMark;
      var best = maxing ? -1e9 : 1e9;
      for (var i = 0; i < list.length; i++) {
        var mv = list[i], flips = revFlips(state, mv, mark);
        var next = state.slice();
        next[mv] = mark;
        for (var k = 0; k < flips.length; k++) next[flips[k]] = mark;
        var val = ab(next, d - 1, alpha, beta, other);
        if (maxing) {
          if (val > best) best = val;
          if (val > alpha) alpha = val;
        } else {
          if (val < best) best = val;
          if (val < beta) beta = val;
        }
        if (alpha >= beta) break;
      }
      return best;
    }
    var bestMv = moves[0], bestScore = -1e9;
    for (var i = 0; i < moves.length; i++) {
      var mv = moves[i], flips = revFlips(b, mv, aiMark);
      var next = b.slice();
      next[mv] = aiMark;
      for (var k = 0; k < flips.length; k++) next[flips[k]] = aiMark;
      var sc = ab(next, maxD - 1, -1e9, 1e9, humanMark);
      if (sc > bestScore) { bestScore = sc; bestMv = mv; }
    }
    return bestMv;
  }

  function wordleFeedback(guess, secret) {
    var len = secret.length;
    var res = new Array(len);
    var scopy = secret.split('');
    var gcopy = guess.split('');
    for (var i = 0; i < len; i++) {
      if (gcopy[i] === scopy[i]) {
        res[i] = 'exact';
        scopy[i] = '';
        gcopy[i] = '';
      }
    }
    for (var j = 0; j < len; j++) {
      if (res[j] === 'exact') continue;
      var k = scopy.indexOf(gcopy[j]);
      if (gcopy[j] && k >= 0) {
        res[j] = 'present';
        scopy[k] = '';
      } else {
        res[j] = 'absent';
      }
    }
    return res;
  }

  function queensConflicts(queensMap, cell, n) {
    var x = cell % n, y = Math.floor(cell / n), out = [];
    var keys = Object.keys(queensMap || {});
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (!queensMap[k]) continue;
      var qi = parseInt(k, 10);
      if (qi === cell || isNaN(qi)) continue;
      var qx = qi % n, qy = Math.floor(qi / n);
      if (qx === x || qy === y || Math.abs(qx - x) === Math.abs(qy - y)) out.push(qi);
    }
    return out;
  }

  var MonoCore = {
    pad: pad,
    fmt: fmt,
    plural: plural,
    clamp: clamp,
    nextPhaseLogic: nextPhaseLogic,
    dateKeyMinus: dateKeyMinus,
    HAPTIC: HAPTIC,
    scalePattern: scalePattern,
    makeStorage: makeStorage,
    ringTickInBounds: ringTickInBounds,
    isValidSoundId: isValidSoundId,
    mergeHistoryRecord: mergeHistoryRecord,
    computeRestoreOutcome: computeRestoreOutcome,
    validateBackup: validateBackup,
    sanitizeGameProgress: sanitizeGameProgress,
    computeGameStars: computeGameStars,
    recordGameResult: recordGameResult,
    summarizeGameProgress: summarizeGameProgress,
    blockBlastCanPlace: blockBlastCanPlace,
    blockBlastPlace: blockBlastPlace,
    blockBlastBestAnchor: blockBlastBestAnchor,
    waterSortCanPour: waterSortCanPour,
    waterSortPour: waterSortPour,
    waterSortIsSolved: waterSortIsSolved,
    ticTacToeBestMove: ticTacToeBestMove,
    connect4BestMove: connect4BestMove,
    reversiBestMove: reversiBestMove,
    wordleFeedback: wordleFeedback,
    queensConflicts: queensConflicts,
    VALID_SOUNDS: VALID_SOUNDS
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = MonoCore;
  global.MonoCore = MonoCore;
})(typeof window !== 'undefined' ? window : globalThis);
