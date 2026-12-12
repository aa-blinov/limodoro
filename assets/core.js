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

  var MonoCore = {
    pad: pad,
    fmt: fmt,
    plural: plural,
    clamp: clamp,
    nextPhaseLogic: nextPhaseLogic,
    dateKeyMinus: dateKeyMinus,
    HAPTIC: HAPTIC,
    scalePattern: scalePattern,
    makeStorage: makeStorage
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = MonoCore;
  global.MonoCore = MonoCore;
})(typeof window !== 'undefined' ? window : globalThis);
