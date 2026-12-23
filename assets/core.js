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

    return { ok: true, settings: settings, stats: stats, cycle: cycle, history: history };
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
    wordleFeedback: wordleFeedback,
    queensConflicts: queensConflicts,
    VALID_SOUNDS: VALID_SOUNDS
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = MonoCore;
  global.MonoCore = MonoCore;
})(typeof window !== 'undefined' ? window : globalThis);
