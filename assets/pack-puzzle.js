/* ============================================================
   pack-puzzle.js — 20 classic logic & paper puzzles for Limodoro
   Lazy-loaded classic script; shares global scope with games.js
   ============================================================ */
(function () {
  'use strict';

  var D4 = [[-1, 0], [0, 1], [1, 0], [0, -1]];
  var D8 = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  var BIT = [1, 2, 4, 8]; // N, E, S, W
  var OPP = [4, 8, 1, 2]; // S, W, N, E

  /* ---------- Scoped CSS injected once ---------- */
  function ensureCss() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('ppPackCss')) return;
    var st = document.createElement('style');
    st.id = 'ppPackCss';
    st.textContent = [
      '.pp-grid{width:min(100%,356px);max-width:100%;aspect-ratio:1;margin:0 auto;display:grid;gap:3px;background:var(--surface);padding:5px;border:1px solid var(--border-strong);border-radius:var(--r);touch-action:none;user-select:none;-webkit-user-select:none;position:relative;box-sizing:border-box}',
      '.pp-cell{display:grid;place-items:center;border:1px solid var(--border);border-radius:5px;background:var(--surface-2);color:var(--strong);font-family:var(--mono);font-weight:700;font-size:clamp(14px,4.2vw,20px);min-width:0;min-height:0;padding:0;cursor:pointer;position:relative;user-select:none;-webkit-user-select:none;box-sizing:border-box;line-height:1}',
      '.pp-cell.sel{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 20%,var(--surface-2));box-shadow:inset 0 0 0 2px var(--accent)}',
      '.pp-cell.ok{border-color:var(--ok);background:color-mix(in srgb,var(--ok) 18%,var(--surface));color:var(--strong)}',
      '.pp-cell.bad{border-color:var(--danger);background:color-mix(in srgb,var(--danger) 22%,var(--surface));color:var(--danger)}',
      '.pp-cell.fixed{background:color-mix(in srgb,var(--strong) 10%,var(--surface));color:var(--strong);font-weight:800}',
      '.pp-cell.shaded{background:var(--strong);color:var(--bg);border-color:var(--strong)}',
      '.pp-cell.lit{background:var(--accent);color:var(--on-accent);border-color:var(--accent)}',
      '.pp-cell.block{background:color-mix(in srgb,var(--strong) 16%,var(--surface-3));border-color:var(--border-strong);cursor:default}',
      '.pp-cell.clue{background:color-mix(in srgb,var(--strong) 14%,var(--surface));border-color:var(--border-strong);cursor:default;overflow:hidden}',
      '.pp-cell.clue.diag{background:linear-gradient(to top right,color-mix(in srgb,var(--strong) 14%,var(--surface)) 48.5%,var(--border-strong) 49.5%,var(--border-strong) 50.5%,color-mix(in srgb,var(--strong) 14%,var(--surface)) 51.5%)}',
      '.pp-k-a{position:absolute;top:4px;right:5px;font-size:12px;font-weight:700;color:var(--strong);line-height:1}',
      '.pp-k-d{position:absolute;bottom:4px;left:5px;font-size:12px;font-weight:700;color:var(--strong);line-height:1}',
      '.pp-k-a.ok,.pp-k-d.ok{color:var(--ok)}',
      '.pp-k-a.bad,.pp-k-d.bad{color:var(--danger)}',
      '.pp-numpad{display:grid;gap:6px;width:min(100%,356px);margin:0 auto}',
      '.pp-numpad button{min-height:44px;min-width:0;padding:6px 4px;border:1px solid var(--border-strong);border-radius:var(--r-sm);background:var(--surface);color:var(--strong);font-family:var(--mono);font-size:16px;font-weight:700;cursor:pointer}',
      '.pp-numpad button:active{background:color-mix(in srgb,var(--accent) 20%,var(--surface));border-color:var(--accent)}',
      '.pp-lvl{display:flex;align-items:center;justify-content:space-between;gap:8px;width:min(100%,356px);font-family:var(--mono);font-size:12px;color:var(--muted)}',
      '.pp-lvl button{min-width:44px;min-height:44px;border:1px solid var(--border-strong);border-radius:var(--r-sm);background:var(--surface);color:var(--strong);font-family:var(--mono);font-size:16px;font-weight:700;cursor:pointer}',
      '.pp-lvl button:disabled{opacity:.38;cursor:default}',
      '.pp-futo-ineq{display:grid;place-items:center;color:var(--muted);font-family:var(--mono);font-weight:800;font-size:13px;line-height:1;min-width:0;min-height:0}',
      '.pp-futo-ineq.bad{color:var(--danger)}',
      '.pp-futo-ineq.ok{color:var(--ok)}',
      '.pp-kk-lbl{position:absolute;top:2px;left:4px;font-size:12px;font-weight:700;color:var(--muted);line-height:1;pointer-events:none}',
      '.pp-kk-lbl.ok{color:var(--ok)}.pp-kk-lbl.bad{color:var(--danger)}',
      '.pp-kk-val{padding-top:11px;font-size:clamp(15px,4.5vw,21px);font-weight:800;line-height:1}',
      '.pp-sky-clue{display:grid;place-items:center;font-family:var(--mono);font-size:13px;font-weight:700;color:var(--muted);min-width:0;min-height:0}',
      '.pp-sky-clue.ok{color:var(--ok)}.pp-sky-clue.bad{color:var(--danger)}',
      '.pp-svg-board{width:min(100%,356px);max-width:100%;aspect-ratio:1;display:block;margin:0 auto;background:var(--surface);border:1px solid var(--border-strong);border-radius:var(--r);touch-action:none;user-select:none;-webkit-user-select:none}',
      '.pp-pipe-btn{padding:0;overflow:hidden;border-radius:4px;background:var(--surface-2)}',
      '.pp-pipe-btn svg{width:100%;height:100%;display:block;transition:transform .14s ease}',
      '.pp-rh{width:min(100%,356px);max-width:100%;aspect-ratio:1;margin:0 auto;position:relative;background:var(--surface);border:2px solid var(--border-strong);border-radius:var(--r);touch-action:none;user-select:none;-webkit-user-select:none;box-sizing:border-box}',
      '.pp-rh-grid{position:absolute;inset:0;display:grid;grid-template-columns:repeat(6,1fr);grid-template-rows:repeat(6,1fr);pointer-events:none}',
      '.pp-rh-bgcell{border:1px solid var(--border);box-sizing:border-box}',
      '.pp-rh-exit{position:absolute;right:-3px;top:33.333%;height:16.666%;width:10px;background:var(--bg);border-top:2px solid var(--accent);border-bottom:2px solid var(--accent);display:grid;place-items:center;color:var(--accent);font-size:12px;font-weight:800;pointer-events:none}',
      '.pp-rh-car{position:absolute;box-sizing:border-box;padding:4px;touch-action:none;cursor:grab;z-index:2;transition:left .08s ease,top .08s ease}',
      '.pp-rh-car.drag{transition:none;z-index:5;cursor:grabbing}',
      '.pp-rh-body{width:100%;height:100%;border-radius:7px;display:flex;align-items:center;justify-content:center;font-family:var(--mono);font-size:12px;font-weight:800;box-shadow:inset 0 2px 0 rgba(255,255,255,.22),inset 0 -2px 0 rgba(0,0,0,.22);border:1px solid rgba(0,0,0,.22);color:#fff}',
      '.pp-flood-bar{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;width:min(100%,356px);margin:0 auto}',
      '.pp-flood-btn{min-height:48px;min-width:0;border-radius:var(--r-sm);border:2px solid rgba(0,0,0,.18);color:#fff;font-family:var(--mono);font-size:16px;font-weight:800;cursor:pointer;text-shadow:0 1px 2px rgba(0,0,0,.45)}',
      '.pp-flood-btn.cur{outline:2px solid var(--strong);outline-offset:2px}',
      '.pp-tile-color{border:1px solid rgba(0,0,0,.18);color:#fff;font-weight:800;text-shadow:0 1px 2px rgba(0,0,0,.42)}',
      '.pp-sg-sel{outline:2px solid var(--strong);outline-offset:-2px;transform:scale(0.92);z-index:2}',
      '.pp-gem{transition:transform .12s ease,opacity .12s ease;border:1px solid rgba(0,0,0,.15);color:#fff;font-weight:800;text-shadow:0 1px 2px rgba(0,0,0,.35)}',
      '.pp-gem.sel{outline:2.5px solid var(--strong);outline-offset:-2px;transform:scale(1.06);z-index:2}',
      '.pp-gem.bad{outline:2.5px solid var(--danger);transform:scale(0.9)}',
      '.pp-th-tile{border-radius:7px;font-family:var(--mono);font-weight:800;display:grid;place-items:center;border:1px solid rgba(0,0,0,.14);box-shadow:inset 0 -2px 0 rgba(0,0,0,.14)}',
      '.pp-th-next{display:inline-flex;align-items:center;justify-content:center;min-width:34px;height:28px;padding:0 6px;border-radius:6px;font-family:var(--mono);font-weight:800;font-size:13px;border:1px solid rgba(0,0,0,.18)}',
      '.pp-dpad{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;width:min(100%,356px);margin:0 auto}',
      '.pp-dpad button{min-height:44px;border:1px solid var(--border-strong);border-radius:var(--r-sm);background:var(--surface);color:var(--strong);font-family:var(--mono);font-size:18px;font-weight:800;cursor:pointer}',
      '.pp-mirror-wrap{position:relative;width:min(100%,356px);max-width:100%;aspect-ratio:1;margin:0 auto}',
      '.pp-mirror-wrap .pp-grid{width:100%;height:100%}',
      '.pp-mirror-svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3}',
      '.pp-amaze-ball{width:68%;height:68%;border-radius:50%;background:var(--strong);border:2px solid var(--bg);box-shadow:0 2px 6px rgba(0,0,0,.35);pointer-events:none}',
      '.pp-dot-mark{width:10px;height:10px;border-radius:50%;background:var(--accent);display:block}',
      '.pp-circle-mark{width:76%;height:76%;border-radius:50%;border:2px solid var(--accent);display:grid;place-items:center}'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* ---------- Common helpers ---------- */
  function makeGrid(r, c, val) {
    var g = [];
    for (var i = 0; i < r; i++) {
      var row = [];
      for (var j = 0; j < c; j++) row.push(typeof val === 'function' ? val(i, j) : val);
      g.push(row);
    }
    return g;
  }
  function cloneGrid(g) { return g.map(function (r) { return r.slice(); }); }
  function inB(n, r, c) { return r >= 0 && r < n && c >= 0 && c < n; }
  function fmtSec(s) { return Math.max(1, Math.round(s)); }
  function bindKey(fn) {
    document.addEventListener('keydown', fn);
    return function () { document.removeEventListener('keydown', fn); };
  }

  function genLatin(n) {
    var g = makeGrid(n, n, 0);
    function dfs(idx) {
      if (idx === n * n) return true;
      var r = Math.floor(idx / n), c = idx % n;
      var cands = [];
      for (var v = 1; v <= n; v++) cands.push(v);
      shuffleArr(cands);
      for (var i = 0; i < cands.length; i++) {
        var val = cands[i], ok = true;
        for (var k = 0; k < c; k++) if (g[r][k] === val) { ok = false; break; }
        if (!ok) continue;
        for (var k2 = 0; k2 < r; k2++) if (g[k2][c] === val) { ok = false; break; }
        if (!ok) continue;
        g[r][c] = val;
        if (dfs(idx + 1)) return true;
        g[r][c] = 0;
      }
      return false;
    }
    dfs(0);
    return g;
  }

  function countVisible(line) {
    var maxH = 0, vis = 0;
    for (var i = 0; i < line.length; i++) {
      if (line[i] > maxH) { maxH = line[i]; vis++; }
    }
    return vis;
  }

  function checkSingleComp(grid, isOpenFn) {
    var n = grid.length, total = 0, sr = -1, sc = -1;
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
      if (isOpenFn(grid[r][c], r, c)) { total++; if (sr < 0) { sr = r; sc = c; } }
    }
    if (total === 0) return false;
    var vis = makeGrid(n, n, false);
    var q = [[sr, sc]]; vis[sr][sc] = true; var cnt = 0, head = 0;
    while (head < q.length) {
      var cur = q[head++]; cnt++;
      for (var d = 0; d < 4; d++) {
        var nr = cur[0] + D4[d][0], nc = cur[1] + D4[d][1];
        if (inB(n, nr, nc) && !vis[nr][nc] && isOpenFn(grid[nr][nc], nr, nc)) {
          vis[nr][nc] = true; q.push([nr, nc]);
        }
      }
    }
    return cnt === total;
  }

  function attachSwipe(el, onDir) {
    var sx = 0, sy = 0, pid = null, active = false, fired = false;
    function onDown(e) {
      if (active) return;
      active = true; fired = false; pid = e.pointerId;
      sx = e.clientX; sy = e.clientY;
      try { if (el.setPointerCapture) el.setPointerCapture(pid); } catch (err) {}
    }
    function onMove(e) {
      if (!active || e.pointerId !== pid || fired) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) < 26 && Math.abs(dy) < 26) return;
      fired = true;
      if (Math.abs(dx) >= Math.abs(dy)) onDir(dx > 0 ? 1 : -1, 0);
      else onDir(0, dy > 0 ? 1 : -1);
    }
    function onEnd(e) {
      if (!active || e.pointerId !== pid) return;
      active = false;
      try { if (el.releasePointerCapture) el.releasePointerCapture(pid); } catch (err) {}
    }
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onEnd);
    el.addEventListener('pointercancel', onEnd);
    return function () {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onEnd);
      el.removeEventListener('pointercancel', onEnd);
    };
  }

  function pipeSvg(mask, color, isSource, isGoal) {
    var parts = ['<svg viewBox="0 0 100 100" aria-hidden="true">'];
    var sw = 24;
    var stroke = 'stroke="' + color + '" stroke-width="' + sw + '" stroke-linecap="round" fill="none"';
    if (mask & 1) parts.push('<line x1="50" y1="0" x2="50" y2="50" ' + stroke + '/>');
    if (mask & 2) parts.push('<line x1="50" y1="50" x2="100" y2="50" ' + stroke + '/>');
    if (mask & 4) parts.push('<line x1="50" y1="50" x2="50" y2="100" ' + stroke + '/>');
    if (mask & 8) parts.push('<line x1="0" y1="50" x2="50" y2="50" ' + stroke + '/>');
    if (mask) parts.push('<circle cx="50" cy="50" r="12" fill="' + color + '"/>');
    if (isSource) {
      parts.push('<circle cx="50" cy="50" r="24" fill="var(--bg)" stroke="' + color + '" stroke-width="6"/>');
      parts.push('<circle cx="50" cy="50" r="10" fill="' + color + '"/>');
    } else if (isGoal) {
      parts.push('<circle cx="50" cy="50" r="22" fill="var(--bg)" stroke="var(--ok)" stroke-width="6"/>');
      parts.push('<circle cx="50" cy="50" r="9" fill="var(--ok)"/>');
    }
    parts.push('</svg>');
    return parts.join('');
  }

  /* ---------- Verified puzzle datasets (populated by build verifier) ---------- */
  var KAKURO_DATA = [{"size":4,"sol":[[0,0,0,0],[0,4,3,0],[0,6,1,3],[0,0,2,9]],"clues":[[1,0,"a",7,2],[2,0,"a",10,3],[3,1,"a",11,2],[0,1,"d",10,2],[0,2,"d",6,3],[1,3,"d",12,2]]},{"size":4,"sol":[[0,0,0,0],[0,1,8,2],[0,7,9,8],[0,0,7,1]],"clues":[[1,0,"a",11,3],[2,0,"a",24,3],[3,1,"a",8,2],[0,1,"d",8,2],[0,2,"d",24,3],[0,3,"d",11,3]]},{"size":4,"sol":[[0,0,0,0],[0,1,4,0],[0,3,2,1],[0,4,9,8]],"clues":[[1,0,"a",5,2],[2,0,"a",6,3],[3,0,"a",21,3],[0,1,"d",8,3],[0,2,"d",15,3],[1,3,"d",9,2]]},{"size":4,"sol":[[0,0,0,0],[0,2,6,1],[0,9,8,2],[0,7,9,4]],"clues":[[1,0,"a",9,3],[2,0,"a",19,3],[3,0,"a",20,3],[0,1,"d",18,3],[0,2,"d",23,3],[0,3,"d",7,3]]},{"size":5,"sol":[[0,0,0,0,0],[0,1,7,0,0],[0,3,9,7,0],[0,0,3,4,8],[0,0,0,6,9]],"clues":[[1,0,"a",8,2],[2,0,"a",19,3],[3,1,"a",15,3],[4,2,"a",15,2],[0,1,"d",4,2],[0,2,"d",19,3],[1,3,"d",17,3],[2,4,"d",17,2]]},{"size":5,"sol":[[0,0,0,0,0],[0,8,7,6,4],[0,6,3,1,2],[0,9,6,0,0],[0,7,1,0,0]],"clues":[[1,0,"a",25,4],[2,0,"a",12,4],[3,0,"a",15,2],[4,0,"a",8,2],[0,1,"d",30,4],[0,2,"d",17,4],[0,3,"d",7,2],[0,4,"d",6,2]]},{"size":5,"sol":[[0,0,0,0,0],[0,4,9,0,0],[0,3,8,9,4],[0,1,4,8,2],[0,0,0,4,1]],"clues":[[1,0,"a",13,2],[2,0,"a",24,4],[3,0,"a",15,4],[4,2,"a",5,2],[0,1,"d",8,3],[0,2,"d",21,3],[1,3,"d",21,3],[1,4,"d",7,3]]},{"size":5,"sol":[[0,0,0,0,0],[0,3,9,8,0],[0,1,8,7,9],[0,0,2,1,3],[0,0,7,3,0]],"clues":[[1,0,"a",20,3],[2,0,"a",25,4],[3,1,"a",6,3],[4,1,"a",10,2],[0,1,"d",4,2],[0,2,"d",26,4],[0,3,"d",19,4],[1,4,"d",12,2]]},{"size":5,"sol":[[0,0,0,0,0],[0,8,9,7,2],[0,6,2,9,1],[0,0,4,8,0],[0,0,3,2,0]],"clues":[[1,0,"a",26,4],[2,0,"a",18,4],[3,1,"a",12,2],[4,1,"a",5,2],[0,1,"d",14,2],[0,2,"d",18,4],[0,3,"d",26,4],[0,4,"d",3,2]]},{"size":5,"sol":[[0,0,0,0,0],[0,7,9,8,0],[0,2,3,1,0],[0,1,8,3,9],[0,0,7,2,1]],"clues":[[1,0,"a",24,3],[2,0,"a",6,3],[3,0,"a",21,4],[4,1,"a",10,3],[0,1,"d",10,3],[0,2,"d",27,4],[0,3,"d",14,4],[2,4,"d",10,2]]}];
  var BRIDGES_DATA = [{"size":7,"islands":[[4,4,5],[4,1,4],[4,6,2],[6,4,2],[1,1,3],[1,4,2],[6,1,2]],"sol":[[0,1,1],[0,2,2],[0,3,1],[1,4,2],[4,5,1],[1,6,1],[0,5,1],[3,6,1]]},{"size":7,"islands":[[2,4,6],[2,1,4],[5,1,2],[5,4,4],[5,6,3],[0,6,3],[0,1,3],[0,4,5]],"sol":[[0,1,2],[1,2,1],[2,3,1],[3,4,1],[4,5,2],[1,6,1],[5,7,1],[0,3,2],[6,7,2],[0,7,2]]},{"size":7,"islands":[[2,4,6],[0,4,2],[2,1,6],[0,1,3],[2,6,2],[4,6,2],[4,1,4],[4,4,5]],"sol":[[0,1,1],[0,2,2],[1,3,1],[0,4,1],[4,5,1],[2,6,2],[5,7,1],[6,7,2],[2,3,2],[0,7,2]]},{"size":7,"islands":[[2,2,7],[5,2,4],[5,5,2],[2,5,4],[2,0,4],[5,0,3],[0,5,4],[0,2,6],[0,0,2]],"sol":[[0,1,2],[1,2,1],[2,3,1],[0,4,2],[1,5,1],[3,6,2],[0,7,2],[7,8,2],[6,7,2],[0,3,1],[4,5,2]]},{"size":7,"islands":[[4,4,6],[0,4,4],[4,6,4],[0,2,2],[2,6,3],[5,2,1],[0,6,3],[6,4,3],[6,6,2]],"sol":[[0,1,2],[0,2,2],[1,3,1],[2,4,1],[3,5,1],[1,6,1],[0,7,2],[7,8,1],[2,8,1],[4,6,2]]},{"size":7,"islands":[[2,4,5],[2,6,3],[2,2,5],[6,2,3],[6,6,2],[6,4,3],[0,2,5],[0,4,3],[0,6,1],[0,0,2]],"sol":[[0,1,1],[0,2,2],[2,3,2],[1,4,1],[0,5,1],[2,6,1],[0,7,1],[1,8,1],[6,9,2],[3,5,1],[4,5,1],[6,7,2]]},{"size":7,"islands":[[2,2,5],[4,2,6],[4,6,2],[6,2,2],[6,6,1],[0,2,4],[2,6,3],[0,6,4],[4,0,3],[2,0,2]],"sol":[[0,1,2],[1,2,1],[1,3,1],[3,4,1],[0,5,2],[2,6,1],[5,7,2],[1,8,2],[0,9,1],[6,7,2],[8,9,1]]},{"size":7,"islands":[[4,4,5],[2,4,6],[4,0,2],[0,4,4],[2,0,2],[2,6,3],[6,4,3],[4,6,3],[6,2,2],[6,0,1],[0,0,3]],"sol":[[0,1,1],[0,2,1],[1,3,2],[1,4,1],[1,5,2],[0,6,1],[5,7,1],[6,8,2],[2,9,1],[3,10,2],[4,10,1],[0,7,2]]},{"size":7,"islands":[[2,4,4],[5,4,3],[2,1,5],[0,1,3],[0,6,3],[5,2,5],[2,6,4],[5,0,3],[3,2,2],[5,6,2],[3,0,1],[4,1,1]],"sol":[[0,1,1],[0,2,2],[2,3,2],[3,4,1],[1,5,1],[4,6,2],[5,7,2],[5,8,2],[6,9,1],[7,10,1],[2,11,1],[1,9,1],[0,6,1]]},{"size":7,"islands":[[4,2,6],[6,2,5],[6,4,3],[4,4,3],[2,2,5],[2,5,4],[6,0,2],[4,0,2],[2,0,4],[0,0,3],[5,5,2],[0,2,1]],"sol":[[0,1,2],[1,2,1],[0,3,1],[0,4,2],[4,5,2],[1,6,2],[0,7,1],[4,8,1],[8,9,2],[5,10,2],[9,11,1],[7,8,1],[2,3,2]]}];
  var SLITHER_DATA = [{"size":4,"clues":[[-1,1,2,-1],[-1,1,1,-1],[1,-1,1,2],[1,2,-1,3]],"solH":[[1,1,1,0],[1,0,0,0],[0,0,0,0],[0,0,0,1],[0,1,1,1]],"solV":[[1,0,0,1,0],[0,1,0,1,0],[0,1,0,1,0],[0,1,0,0,1]]},{"size":4,"clues":[[2,2,-1,-1],[2,-1,-1,2],[2,2,0,2],[-1,-1,2,2]],"solH":[[1,1,0,0],[0,0,1,0],[1,0,0,1],[0,1,0,0],[0,0,1,1]],"solV":[[1,0,1,0,0],[1,0,0,1,0],[0,1,0,0,1],[0,0,1,0,1]]},{"size":4,"clues":[[-1,2,-1,2],[-1,1,-1,2],[2,1,-1,1],[2,2,1,-1]],"solH":[[0,1,1,1],[0,0,0,0],[1,0,1,1],[0,0,0,0],[1,1,0,0]],"solV":[[0,1,0,0,1],[0,1,0,0,1],[1,0,1,0,0],[1,0,1,0,0]]},{"size":4,"clues":[[-1,2,2,2],[3,0,0,3],[-1,1,-1,-1],[-1,2,-1,1]],"solH":[[0,1,1,0],[1,0,0,1],[1,0,0,1],[0,0,0,0],[0,1,1,0]],"solV":[[0,1,0,1,0],[1,0,0,0,1],[0,1,0,1,0],[0,1,0,1,0]]},{"size":4,"clues":[[2,3,2,1],[-1,-1,1,-1],[-1,-1,-1,1],[1,2,2,2]],"solH":[[0,1,0,0],[1,0,1,1],[0,0,0,0],[1,1,0,0],[0,0,1,1]],"solV":[[0,1,1,0,0],[1,0,0,0,1],[1,0,0,0,1],[0,0,1,0,1]]},{"size":4,"clues":[[3,-1,1,2],[1,-1,1,-1],[-1,-1,1,2],[3,1,2,-1]],"solH":[[1,1,1,1],[1,1,0,0],[0,1,0,1],[1,0,0,0],[1,1,1,0]],"solV":[[1,0,0,0,1],[0,0,1,0,1],[0,1,0,1,0],[1,0,0,1,0]]},{"size":4,"clues":[[-1,-1,-1,0],[2,1,2,1],[3,-1,-1,2],[3,1,-1,2]],"solH":[[1,1,0,0],[0,0,0,0],[1,0,1,1],[1,0,0,0],[1,1,1,1]],"solV":[[1,0,1,0,0],[1,0,1,0,0],[0,1,0,0,1],[1,0,0,0,1]]},{"size":4,"clues":[[-1,2,-1,1],[3,1,1,-1],[-1,-1,-1,2],[2,1,2,2]],"solH":[[1,1,0,0],[1,0,1,1],[1,0,0,0],[0,0,0,1],[1,1,1,0]],"solV":[[1,0,1,0,0],[0,1,0,0,1],[1,0,0,0,1],[1,0,0,1,0]]}];
  var NURIKABE_DATA = [{"size":5,"clues":[[0,0,0,0,0],[0,0,0,0,3],[3,0,0,0,0],[0,0,0,0,0],[1,0,4,0,1]],"sol":[[0,1,1,1,0],[0,1,0,1,0],[0,1,0,1,0],[1,1,0,1,1],[0,1,0,1,0]]},{"size":5,"clues":[[0,0,0,0,0],[1,0,3,0,0],[0,0,0,0,0],[1,0,1,0,0],[0,0,0,0,1]],"sol":[[1,1,1,1,1],[0,1,0,0,1],[1,1,1,0,1],[0,1,0,1,1],[1,1,1,1,0]]},{"size":5,"clues":[[0,0,0,0,4],[3,0,0,0,0],[0,0,0,0,0],[1,0,0,0,2],[0,0,2,0,0]],"sol":[[0,1,1,0,0],[0,0,1,0,0],[1,1,1,1,1],[0,1,0,1,0],[1,1,0,1,0]]},{"size":5,"clues":[[2,0,0,2,0],[0,0,0,0,0],[2,0,0,0,3],[0,0,0,0,0],[0,0,0,3,0]],"sol":[[0,0,1,0,0],[1,1,1,1,1],[0,1,0,0,0],[0,1,1,1,1],[1,1,0,0,0]]},{"size":5,"clues":[[0,0,0,0,4],[0,0,0,0,0],[0,1,0,1,0],[4,0,0,0,0],[0,0,0,0,2]],"sol":[[1,0,0,0,0],[1,1,1,1,1],[1,0,1,0,1],[0,1,1,1,0],[0,0,0,1,0]]},{"size":5,"clues":[[0,0,0,0,1],[0,0,0,0,0],[3,0,0,3,0],[0,0,0,0,0],[2,0,0,1,0]],"sol":[[0,1,1,1,0],[0,1,0,1,1],[0,1,0,0,1],[1,1,1,1,1],[0,0,1,0,1]]},{"size":5,"clues":[[0,3,0,0,0],[0,0,0,0,3],[0,0,0,0,0],[1,0,2,0,0],[0,0,0,0,3]],"sol":[[0,0,1,0,0],[0,1,1,1,0],[1,1,0,1,1],[0,1,0,1,0],[1,1,1,0,0]]},{"size":5,"clues":[[0,0,2,0,2],[0,0,0,0,0],[0,2,0,0,0],[0,0,0,0,0],[0,4,0,0,0]],"sol":[[1,0,0,1,0],[1,1,1,1,0],[1,0,0,1,1],[1,1,1,0,1],[1,0,0,0,1]]},{"size":5,"clues":[[0,0,0,0,0],[0,1,0,0,0],[0,0,0,0,4],[0,0,0,0,0],[2,0,1,0,1]],"sol":[[1,1,1,1,1],[1,0,1,0,1],[1,1,0,0,0],[0,1,1,1,1],[0,1,0,1,0]]},{"size":5,"clues":[[1,0,3,0,0],[0,0,0,0,0],[0,0,3,0,0],[3,0,0,0,0],[0,0,1,0,0]],"sol":[[0,1,0,0,0],[1,1,1,1,1],[0,1,0,0,1],[0,1,1,0,1],[0,1,0,1,1]]}];
  var RUSH_DATA = [{"cars":[[2,0,2,"h"],[1,2,2,"v"],[3,2,3,"h"],[4,4,2,"v"],[0,2,2,"h"],[2,5,2,"v"],[4,1,2,"h"],[1,4,2,"h"]],"min":4},{"cars":[[2,1,2,"h"],[2,3,2,"v"],[2,4,3,"v"],[3,1,2,"v"],[5,4,2,"h"],[0,4,2,"v"],[1,0,2,"v"],[0,2,2,"v"],[0,1,2,"v"],[3,5,2,"v"],[5,0,2,"h"]],"min":4},{"cars":[[2,1,2,"h"],[2,3,2,"v"],[5,3,3,"h"],[1,2,2,"h"],[1,0,2,"h"],[0,2,3,"h"],[1,5,2,"v"],[2,4,2,"v"],[3,2,2,"v"],[2,0,2,"v"],[3,1,2,"v"]],"min":4},{"cars":[[2,0,2,"h"],[2,3,2,"v"],[0,2,2,"h"],[3,4,2,"h"],[1,0,3,"h"],[4,1,3,"h"],[0,4,2,"v"],[5,2,2,"h"],[0,5,3,"v"],[5,4,2,"h"]],"min":7},{"cars":[[2,0,2,"h"],[2,2,2,"v"],[1,4,2,"h"],[5,2,2,"h"],[4,1,2,"v"],[4,3,2,"h"],[1,3,3,"v"],[4,0,2,"v"],[3,5,2,"v"],[1,1,2,"h"]],"min":8},{"cars":[[2,0,2,"h"],[2,2,2,"v"],[0,0,3,"h"],[0,5,2,"v"],[3,0,2,"v"],[1,1,2,"h"],[3,3,2,"h"],[2,5,3,"v"],[5,1,3,"h"],[0,4,3,"v"]],"min":8},{"cars":[[2,1,2,"h"],[1,3,2,"v"],[0,0,3,"h"],[4,0,2,"v"],[4,2,3,"h"],[5,2,3,"h"],[0,4,2,"h"],[2,4,2,"v"],[4,5,2,"v"],[3,0,3,"h"],[2,5,2,"v"]],"min":9},{"cars":[[2,0,2,"h"],[2,3,2,"v"],[1,2,3,"v"],[5,0,3,"h"],[1,4,2,"h"],[0,0,2,"h"],[3,0,2,"h"],[2,4,2,"v"],[3,5,3,"v"]],"min":10},{"cars":[[2,0,2,"h"],[1,2,2,"v"],[3,0,2,"v"],[2,3,2,"v"],[1,5,2,"v"],[0,0,2,"h"],[2,4,2,"v"],[5,1,3,"h"],[0,2,3,"h"],[4,5,2,"v"],[4,2,2,"h"]],"min":10},{"cars":[[2,0,2,"h"],[0,2,3,"v"],[2,3,2,"v"],[4,5,2,"v"],[4,2,3,"h"],[1,3,2,"h"],[2,4,2,"v"],[3,1,3,"v"],[0,0,2,"h"],[0,5,2,"v"]],"min":11},{"cars":[[2,0,2,"h"],[2,2,3,"v"],[3,4,2,"h"],[5,1,3,"h"],[1,3,2,"v"],[4,4,2,"v"],[4,0,2,"v"],[0,0,2,"v"],[0,1,3,"h"],[4,5,2,"v"],[1,5,2,"v"]],"min":11},{"cars":[[2,0,2,"h"],[0,2,3,"v"],[0,0,2,"h"],[4,2,3,"h"],[5,0,2,"h"],[1,4,2,"v"],[3,2,2,"h"],[4,5,2,"v"],[0,4,2,"h"],[1,5,2,"v"],[4,0,2,"h"]],"min":13},{"cars":[[2,0,2,"h"],[0,3,3,"v"],[0,4,2,"v"],[1,2,2,"v"],[4,2,2,"h"],[3,0,3,"v"],[0,1,2,"h"],[3,1,2,"v"],[1,5,3,"v"],[5,4,2,"h"]],"min":15},{"cars":[[2,0,2,"h"],[2,3,3,"v"],[1,2,2,"v"],[5,4,2,"h"],[4,1,2,"v"],[4,2,2,"v"],[0,2,2,"h"],[0,5,3,"v"],[0,4,3,"v"],[4,4,2,"h"]],"min":16},{"cars":[[2,0,2,"h"],[1,3,3,"v"],[1,2,2,"v"],[0,2,2,"h"],[3,5,3,"v"],[4,3,2,"h"],[4,1,2,"v"],[3,0,2,"v"],[3,2,2,"v"]],"min":16}];
  var UNROLL_DATA = [{"tiles":["p9","p3","e0","p9","g4","p12","p5","p9","p5","p6","p3","p12","p3","p9","p3","s8"],"min":3},{"tiles":["p5","p3","p6","p12","p6","s4","p9","g8","e0","p9","p3","p6","p10","p5","p12","p6"],"min":4},{"tiles":["p6","p12","p3","s4","p5","g1","p3","p9","p12","p10","e0","p6","p12","p12","p10","p10"],"min":4},{"tiles":["b0","p10","p12","p5","s2","p12","p10","p6","e0","p9","p6","p9","b0","g1","p9","p10"],"min":7},{"tiles":["p6","p3","g8","p12","p6","p5","p3","p9","p9","e0","p5","p10","p3","s8","p3","p3"],"min":8},{"tiles":["p9","p9","p3","g4","p12","p5","p5","p5","p5","b0","p9","p10","s2","p10","e0","p12"],"min":8},{"tiles":["p9","p6","p3","b0","p9","s4","g4","p6","b0","p10","p12","p9","e0","p3","p3","p5"],"min":8},{"tiles":["p12","p9","e0","s4","p10","p5","p3","p9","p9","g2","p9","p3","b0","p3","p6","p6"],"min":9},{"tiles":["b0","p9","p12","p3","p10","p6","s4","p3","p3","p10","p12","b0","p3","p9","e0","g8"],"min":9},{"tiles":["p10","p6","p3","p5","b0","g1","p12","p6","p3","p12","s1","p9","e0","p12","p3","p3"],"min":9},{"tiles":["p6","p12","p3","p10","p3","p9","p5","g8","s2","p5","b0","e0","p12","p5","p10","p5"],"min":9},{"tiles":["p6","s4","p10","e0","p5","p12","p10","b0","p9","p9","p10","b0","p3","p6","p3","g8"],"min":13}];
  var MIRROR_DATA = [{"size":6,"emitter":[0,3,2],"receiver":[3,5],"walls":[[4,2],[2,4],[2,0],[5,0]],"crystals":[[2,2],[3,4]],"sol":[[1,3,"/"],[1,2,"/"],[3,2,"\\"]]},{"size":6,"emitter":[5,1,0],"receiver":[5,0],"walls":[[0,2],[0,5],[0,3]],"crystals":[[3,1],[4,2]],"sol":[[1,1,"/"],[1,2,"\\"],[5,2,"/"]]},{"size":6,"emitter":[1,0,1],"receiver":[0,1],"walls":[[5,2],[5,5],[4,0],[5,1]],"crystals":[[3,2],[2,1]],"sol":[[1,2,"\\"],[4,2,"/"],[4,1,"\\"]]},{"size":6,"emitter":[5,3,0],"receiver":[3,5],"walls":[[0,4],[1,1],[5,0]],"crystals":[[3,2],[3,4]],"sol":[[2,3,"\\"],[2,1,"/"],[3,1,"\\"]]},{"size":6,"emitter":[5,2,0],"receiver":[0,1],"walls":[[5,4],[5,5],[4,3],[0,2]],"crystals":[[4,1],[3,0],[1,1]],"sol":[[4,2,"\\"],[4,0,"\\"],[2,0,"/"],[2,1,"/"]]},{"size":6,"emitter":[0,1,2],"receiver":[5,5],"walls":[[3,2],[0,0],[4,2],[0,3]],"crystals":[[1,2],[3,4],[2,4]],"sol":[[1,1,"\\"],[1,4,"\\"],[4,4,"\\"],[4,5,"\\"]]},{"size":6,"emitter":[0,2,2],"receiver":[0,1],"walls":[[1,3],[5,4],[5,1]],"crystals":[[2,1],[2,0],[1,1]],"sol":[[1,2,"/"],[1,0,"/"],[3,0,"\\"],[3,1,"/"]]},{"size":6,"emitter":[1,5,3],"receiver":[0,0],"walls":[[1,3],[5,2],[4,3],[5,1]],"crystals":[[0,4],[2,5],[0,3]],"sol":[[1,4,"/"],[3,4,"\\"],[3,5,"/"],[0,5,"\\"]]},{"size":6,"emitter":[5,3,0],"receiver":[2,0],"walls":[[4,4],[0,4],[1,5]],"crystals":[[2,1],[3,2],[4,3]],"sol":[[3,3,"\\"],[3,1,"\\"],[0,1,"/"],[0,2,"\\"],[2,2,"/"]]},{"size":6,"emitter":[2,5,3],"receiver":[0,2],"walls":[[3,5],[3,0],[4,1],[1,4]],"crystals":[[2,2],[4,3],[3,4]],"sol":[[2,4,"/"],[5,4,"/"],[5,3,"\\"],[3,3,"\\"],[3,2,"\\"]]},{"size":6,"emitter":[0,2,2],"receiver":[4,5],"walls":[[0,5],[0,4],[1,5]],"crystals":[[4,4],[4,3],[1,2]],"sol":[[3,2,"/"],[3,0,"/"],[5,0,"\\"],[5,2,"/"],[4,2,"/"]]},{"size":6,"emitter":[5,2,0],"receiver":[2,0],"walls":[[5,5],[1,2],[2,5],[4,1]],"crystals":[[2,1],[2,2],[4,3]],"sol":[[4,2,"/"],[4,4,"/"],[3,4,"\\"],[3,3,"\\"],[2,3,"\\"]]}];
  var AMAZE_DATA = [{"map":["#######","###..##","#....##","#.#.#.#","#S....#","###...#","#######"],"min":9},{"map":["#######","#S.#..#","#..#.##","#..#..#","##.##.#","#.....#","#######"],"min":10},{"map":["#######","#.....#","#.##..#","##.S..#","#.....#","####..#","#######"],"min":10},{"map":["#######","####..#","##.#S.#","##....#","#.....#","#...###","#######"],"min":10},{"map":["#######","#.#..##","#....##","#.....#","#S.#.##","#....##","#######"],"min":10},{"map":["#######","##....#","##..###","#...###","#.#...#","#..#.S#","#######"],"min":11},{"map":["#######","##...##","#.....#","#S.#..#","#.###.#","#..#..#","#######"],"min":12},{"map":["#######","#..####","#.#..##","#....##","#.....#","#S.#..#","#######"],"min":12},{"map":["#######","##....#","#..#.##","###S..#","##.#..#","##...##","#######"],"min":13},{"map":["#######","#.#.###","#...#.#","#.....#","#....##","##S...#","#######"],"min":14},{"map":["#######","#...#.#","#.S#..#","#....##","##.#..#","#..#..#","#######"],"min":15},{"map":["#######","#.#..##","#...#.#","#.....#","##S..##","####..#","#######"],"min":16}];

  /* ============================================================
     1. KAKURO (10 verified 4x4/5x5 cross-sum puzzles)
     ============================================================ */
  function startKakuro() {
    ensureCss();
    var bag = timerBag();
    var lvl = 0;
    var unKey = null;

    function play(idx) {
      bag.clear();
      if (unKey) { unKey(); unKey = null; }
      lvl = (idx + KAKURO_DATA.length) % KAKURO_DATA.length;
      var p = KAKURO_DATA[lvl];
      var N = p.size;
      var vals = makeGrid(N, N, 0);
      var sel = null, undo = [], hints = 0, t0 = Date.now(), won = false;
      var clueMap = makeGrid(N, N, function () { return { a: null, d: null }; });
      var runs = [];
      for (var ci = 0; ci < p.clues.length; ci++) {
        var cl = p.clues[ci];
        var cells = [];
        for (var k = 1; k <= cl[4]; k++) {
          cells.push(cl[2] === 'a' ? [cl[0], cl[1] + k] : [cl[0] + k, cl[1]]);
        }
        var runObj = { r: cl[0], c: cl[1], dir: cl[2], sum: cl[3], cells: cells };
        runs.push(runObj);
        clueMap[cl[0]][cl[1]][cl[2]] = runObj;
      }

      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pp-lvl"><button type="button" id="kkPrev" aria-label="Предыдущий">‹</button><span>Какуро ' + (lvl + 1) + ' / ' + KAKURO_DATA.length + ' (' + N + '×' + N + ')</span><button type="button" id="kkNext" aria-label="Следующий">›</button></div>' +
          '<div class="pk-hud"><span>Время: <b id="kkTime">0 с</b></span><span>Подсказок: <b id="kkHint">0</b></span></div>' +
          '<div class="pp-grid" id="kkGrid" style="grid-template-columns:repeat(' + N + ',1fr);grid-template-rows:repeat(' + N + ',1fr)"></div>' +
          '<div class="pp-numpad" id="kkPad" style="grid-template-columns:repeat(5,1fr)"></div>' +
          '<div class="mini-actions"><button type="button" class="mini-act" id="kkUndo">' + ICONS.undo + 'Отмена</button><button type="button" class="mini-act" id="kkHBtn">' + ICONS.hint + 'Подсказка</button><button type="button" class="mini-act" id="kkReset">Сброс</button></div>' +
          '<div class="pk-note" id="kkNote">Выберите белую клетку и введите цифру 1–9 без повторов в сумме.</div>' +
        '</div>';

      var gridEl = $('#kkGrid'), padEl = $('#kkPad'), timeEl = $('#kkTime'), hintEl = $('#kkHint'), noteEl = $('#kkNote');
      var padHtml = '';
      for (var d = 1; d <= 9; d++) padHtml += '<button type="button" data-d="' + d + '">' + d + '</button>';
      padHtml += '<button type="button" data-d="0">×</button>';
      padEl.innerHTML = padHtml;

      var cellEls = makeGrid(N, N, null);
      for (var r = 0; r < N; r++) {
        for (var c = 0; c < N; c++) {
          var cm = clueMap[r][c];
          if (p.sol[r][c] === 0) {
            var div = document.createElement('div');
            div.className = 'pp-cell clue' + ((cm.a || cm.d) ? ' diag' : '');
            if (cm.a) div.innerHTML += '<span class="pp-k-a" id="kka_' + r + '_' + c + '">' + cm.a.sum + '</span>';
            if (cm.d) div.innerHTML += '<span class="pp-k-d" id="kkd_' + r + '_' + c + '">' + cm.d.sum + '</span>';
            gridEl.appendChild(div);
            cellEls[r][c] = div;
          } else {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'pp-cell';
            (function (rr, cc) {
              btn.addEventListener('click', function () {
                if (won) return;
                sel = [rr, cc]; sfx('tap'); haptic(3); refresh();
              });
            })(r, c);
            gridEl.appendChild(btn);
            cellEls[r][c] = btn;
            if (!sel) sel = [r, c];
          }
        }
      }

      function refresh() {
        var bad = makeGrid(N, N, false);
        var ok = makeGrid(N, N, false);
        var allFilled = true, anyBad = false;
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) if (p.sol[r][c] > 0 && !vals[r][c]) allFilled = false;
        for (var ri = 0; ri < runs.length; ri++) {
          var run = runs[ri], sum = 0, full = true, seen = {}, dup = false;
          for (var i = 0; i < run.cells.length; i++) {
            var cr = run.cells[i][0], cc = run.cells[i][1], v = vals[cr][cc];
            if (!v) full = false;
            else {
              sum += v;
              if (seen[v]) dup = true;
              else seen[v] = [];
              seen[v].push([cr, cc]);
            }
          }
          var lbl = $('#kk' + run.dir + '_' + run.r + '_' + run.c);
          if (dup) {
            anyBad = true;
            for (var k in seen) if (seen[k].length > 1) seen[k].forEach(function (pt) { bad[pt[0]][pt[1]] = true; });
          }
          if (full && sum !== run.sum) {
            anyBad = true;
            run.cells.forEach(function (pt) { bad[pt[0]][pt[1]] = true; });
            if (lbl) lbl.className = 'pp-k-' + run.dir + ' bad';
          } else if (sum > run.sum || dup) {
            anyBad = true;
            if (lbl) lbl.className = 'pp-k-' + run.dir + ' bad';
          } else if (full && sum === run.sum && !dup) {
            run.cells.forEach(function (pt) { ok[pt[0]][pt[1]] = true; });
            if (lbl) lbl.className = 'pp-k-' + run.dir + ' ok';
          } else if (lbl) {
            lbl.className = 'pp-k-' + run.dir;
          }
        }
        for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
          if (p.sol[r2][c2] === 0) continue;
          var el = cellEls[r2][c2];
          el.textContent = vals[r2][c2] ? String(vals[r2][c2]) : '';
          el.className = 'pp-cell' +
            (sel && sel[0] === r2 && sel[1] === c2 ? ' sel' : '') +
            (bad[r2][c2] ? ' bad' : (ok[r2][c2] ? ' ok' : ''));
        }
        if (allFilled && !anyBad && !won) {
          won = true;
          var sec = fmtSec((Date.now() - t0) / 1000);
          bag.clear();
          bag.after(function () {
            gameFinish({
              icon: 'calc', score: sec, numScore: sec, unit: 'с', won: true,
              mode: N + '×' + N,
              rank: sec <= 45 ? 'мастер сумм' : sec <= 90 ? 'отлично' : 'решено',
              stats: 'Уровень ' + (lvl + 1) + ' • подсказок: ' + hints,
              share: 'Какуро (' + N + '×' + N + '): ' + sec + ' с',
              againLabel: 'Следующий уровень',
              again: function () { play(lvl + 1); }
            });
          }, 300);
        }
      }

      function setVal(d) {
        if (!sel || won) return;
        var r = sel[0], c = sel[1];
        if (vals[r][c] === d) return;
        undo.push([r, c, vals[r][c]]);
        vals[r][c] = d;
        sfx(d ? 'tap' : 'good', d);
        haptic(4);
        refresh();
      }

      padEl.addEventListener('click', function (e) {
        var btn = e.target.closest('button[data-d]');
        if (btn) setVal(parseInt(btn.dataset.d, 10));
      });
      $('#kkPrev').onclick = function () { play(lvl - 1); };
      $('#kkNext').onclick = function () { play(lvl + 1); };
      $('#kkUndo').onclick = function () {
        if (!undo.length || won) return;
        var u = undo.pop(); vals[u[0]][u[1]] = u[2]; sel = [u[0], u[1]]; sfx('tap'); refresh();
      };
      $('#kkReset').onclick = function () { play(lvl); };
      $('#kkHBtn').onclick = function () {
        if (won) return;
        var cands = [];
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          if (p.sol[r][c] > 0 && vals[r][c] !== p.sol[r][c]) cands.push([r, c]);
        }
        if (!cands.length) return;
        var pick = cands[rnd(cands.length)];
        undo.push([pick[0], pick[1], vals[pick[0]][pick[1]]]);
        vals[pick[0]][pick[1]] = p.sol[pick[0]][pick[1]];
        sel = pick; hints++; hintEl.textContent = String(hints);
        noteEl.textContent = 'Подсказка открыла цифру ' + vals[pick[0]][pick[1]] + '.';
        sfx('good'); refresh();
      };
      bag.every(function () {
        if (!won && timeEl) timeEl.textContent = Math.floor((Date.now() - t0) / 1000) + ' с';
      }, 500);
      unKey = bindKey(function (e) {
        if (!gameAlive || won) return;
        if (e.key >= '1' && e.key <= '9') setVal(parseInt(e.key, 10));
        else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') setVal(0);
      });
      gameCleanup = function () { bag.clear(); if (unKey) { unKey(); unKey = null; } };
      refresh();
    }
    function lobby() {
      gameLobby('calc', 'Какуро', 'Числовой кроссворд: заполните белые клетки цифрами 1–9 так, чтобы суммы совпадали с подсказками без повторов внутри ряда. 10 проверенных полей.', 'Играть', function () { play(0); });
    }
    lobby();
  }

  /* ============================================================
     2. FUTOSHIKI (4x4 & 5x5 procedural Latin square + inequalities)
     ============================================================ */
  function startFutoshiki() {
    ensureCss();
    var bag = timerBag();
    var mode = 4;
    var unKey = null;

    function play() {
      bag.clear();
      if (unKey) { unKey(); unKey = null; }
      var N = mode;
      var sol = genLatin(N);
      var fixed = makeGrid(N, N, false);
      var vals = makeGrid(N, N, 0);
      var givenCount = N === 4 ? 2 : 4;
      var allC = [];
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) allC.push([r, c]);
      shuffleArr(allC);
      for (var i = 0; i < givenCount; i++) {
        fixed[allC[i][0]][allC[i][1]] = true;
        vals[allC[i][0]][allC[i][1]] = sol[allC[i][0]][allC[i][1]];
      }
      // Inequalities between adjacent cells
      var hIneq = makeGrid(N, N - 1, ''); // '<' or '>'
      var vIneq = makeGrid(N - 1, N, ''); // '^' or 'v'
      var hAll = [], vAll = [];
      for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N - 1; c2++) hAll.push([r2, c2]);
      for (var r3 = 0; r3 < N - 1; r3++) for (var c3 = 0; c3 < N; c3++) vAll.push([r3, c3]);
      shuffleArr(hAll); shuffleArr(vAll);
      var hCnt = N === 4 ? 4 : 7, vCnt = N === 4 ? 4 : 6;
      for (var hi = 0; hi < hCnt; hi++) {
        var hr = hAll[hi][0], hc = hAll[hi][1];
        hIneq[hr][hc] = sol[hr][hc] < sol[hr][hc + 1] ? '<' : '>';
      }
      for (var vi = 0; vi < vCnt; vi++) {
        var vr = vAll[vi][0], vc = vAll[vi][1];
        vIneq[vr][vc] = sol[vr][vc] < sol[vr + 1][vc] ? '^' : 'v';
      }

      var sel = null, undo = [], hints = 0, t0 = Date.now(), won = false;
      var tracks = [];
      for (var k = 0; k < N; k++) { tracks.push('1fr'); if (k < N - 1) tracks.push('16px'); }
      var tpl = tracks.join(' ');

      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span>Размер: <b>' + N + '×' + N + '</b></span><span>Время: <b id="fuTime">0 с</b></span><span>Подск.: <b id="fuHint">0</b></span></div>' +
          '<div class="pp-grid" id="fuGrid" style="grid-template-columns:' + tpl + ';grid-template-rows:' + tpl + ';gap:2px"></div>' +
          '<div class="pp-numpad" id="fuPad" style="grid-template-columns:repeat(' + (N + 1) + ',1fr)"></div>' +
          '<div class="mini-actions"><button type="button" class="mini-act" id="fuUndo">' + ICONS.undo + 'Отмена</button><button type="button" class="mini-act" id="fuHBtn">' + ICONS.hint + 'Подсказка</button><button type="button" class="mini-act" id="fuNew">Новое поле</button></div>' +
          '<div class="pk-note">Цифры 1–' + N + ' без повторов в строках и столбцах. Соблюдайте знаки &lt;, &gt;, ∧, ∨.</div>' +
        '</div>';

      var gridEl = $('#fuGrid'), padEl = $('#fuPad'), timeEl = $('#fuTime'), hintEl = $('#fuHint');
      var padHtml = '';
      for (var d = 1; d <= N; d++) padHtml += '<button type="button" data-d="' + d + '">' + d + '</button>';
      padHtml += '<button type="button" data-d="0">×</button>';
      padEl.innerHTML = padHtml;

      var cellEls = makeGrid(N, N, null), hEls = makeGrid(N, N - 1, null), vEls = makeGrid(N - 1, N, null);
      function chevSvg(dir) {
        var pts = dir === '<' ? '11,3 5,8 11,13' : dir === '>' ? '5,3 11,8 5,13' : dir === '^' ? '3,11 8,5 13,11' : '3,5 8,11 13,5';
        return '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><polyline points="' + pts + '" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      }
      for (var gr = 0; gr < 2 * N - 1; gr++) {
        for (var gc = 0; gc < 2 * N - 1; gc++) {
          if (gr % 2 === 0 && gc % 2 === 0) {
            var rr = gr / 2, cc = gc / 2;
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'pp-cell' + (fixed[rr][cc] ? ' fixed' : '');
            (function (r0, c0) {
              btn.addEventListener('click', function () {
                if (won || fixed[r0][c0]) return;
                sel = [r0, c0]; sfx('tap'); haptic(3); refresh();
              });
            })(rr, cc);
            gridEl.appendChild(btn);
            cellEls[rr][cc] = btn;
            if (!fixed[rr][cc] && !sel) sel = [rr, cc];
          } else if (gr % 2 === 0 && gc % 2 === 1) {
            var hr0 = gr / 2, hc0 = (gc - 1) / 2;
            var hEl = document.createElement('div');
            hEl.className = 'pp-futo-ineq';
            if (hIneq[hr0][hc0]) hEl.innerHTML = chevSvg(hIneq[hr0][hc0]);
            gridEl.appendChild(hEl);
            hEls[hr0][hc0] = hEl;
          } else if (gr % 2 === 1 && gc % 2 === 0) {
            var vr0 = (gr - 1) / 2, vc0 = gc / 2;
            var vEl = document.createElement('div');
            vEl.className = 'pp-futo-ineq';
            if (vIneq[vr0][vc0]) vEl.innerHTML = chevSvg(vIneq[vr0][vc0]);
            gridEl.appendChild(vEl);
            vEls[vr0][vc0] = vEl;
          } else {
            gridEl.appendChild(document.createElement('div'));
          }
        }
      }

      function refresh() {
        var bad = makeGrid(N, N, false), full = true, anyBad = false;
        for (var r = 0; r < N; r++) {
          for (var c = 0; c < N; c++) {
            var v = vals[r][c];
            if (!v) { full = false; continue; }
            for (var k = 0; k < N; k++) {
              if (k !== c && vals[r][k] === v) { bad[r][c] = true; bad[r][k] = true; anyBad = true; }
              if (k !== r && vals[k][c] === v) { bad[r][c] = true; bad[k][c] = true; anyBad = true; }
            }
          }
        }
        for (var hr = 0; hr < N; hr++) for (var hc = 0; hc < N - 1; hc++) {
          var s = hIneq[hr][hc];
          if (!s) continue;
          var a = vals[hr][hc], b = vals[hr][hc + 1];
          if (a && b) {
            var ok = (s === '<' ? a < b : a > b);
            hEls[hr][hc].className = 'pp-futo-ineq ' + (ok ? 'ok' : 'bad');
            if (!ok) { anyBad = true; bad[hr][hc] = true; bad[hr][hc + 1] = true; }
          } else hEls[hr][hc].className = 'pp-futo-ineq';
        }
        for (var vr = 0; vr < N - 1; vr++) for (var vc = 0; vc < N; vc++) {
          var vs = vIneq[vr][vc];
          if (!vs) continue;
          var va = vals[vr][vc], vb = vals[vr + 1][vc];
          if (va && vb) {
            var vok = (vs === '^' ? va < vb : va > vb);
            vEls[vr][vc].className = 'pp-futo-ineq ' + (vok ? 'ok' : 'bad');
            if (!vok) { anyBad = true; bad[vr][vc] = true; bad[vr + 1][vc] = true; }
          } else vEls[vr][vc].className = 'pp-futo-ineq';
        }
        for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
          var el = cellEls[r2][c2];
          el.textContent = vals[r2][c2] ? String(vals[r2][c2]) : '';
          el.className = 'pp-cell' +
            (fixed[r2][c2] ? ' fixed' : '') +
            (sel && sel[0] === r2 && sel[1] === c2 ? ' sel' : '') +
            (bad[r2][c2] ? ' bad' : (full && !anyBad ? ' ok' : ''));
        }
        if (full && !anyBad && !won) {
          won = true;
          var sec = fmtSec((Date.now() - t0) / 1000);
          bag.clear();
          bag.after(function () {
            gameFinish({
              icon: 'grid', score: sec, numScore: sec, unit: 'с', won: true, mode: N + '×' + N,
              rank: sec <= 35 ? 'блестяще' : sec <= 75 ? 'отлично' : 'решено',
              stats: 'Размер ' + N + '×' + N + ' • подсказок: ' + hints,
              share: 'Футосики (' + N + '×' + N + '): ' + sec + ' с',
              again: play
            });
          }, 300);
        }
      }

      function setVal(d) {
        if (!sel || won || fixed[sel[0]][sel[1]]) return;
        var r = sel[0], c = sel[1];
        if (vals[r][c] === d) return;
        undo.push([r, c, vals[r][c]]);
        vals[r][c] = d;
        sfx(d ? 'tap' : 'good', d); haptic(4); refresh();
      }
      padEl.addEventListener('click', function (e) {
        var b = e.target.closest('button[data-d]');
        if (b) setVal(parseInt(b.dataset.d, 10));
      });
      $('#fuUndo').onclick = function () {
        if (!undo.length || won) return;
        var u = undo.pop(); vals[u[0]][u[1]] = u[2]; sel = [u[0], u[1]]; sfx('tap'); refresh();
      };
      $('#fuNew').onclick = play;
      $('#fuHBtn').onclick = function () {
        if (won) return;
        var cands = [];
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) if (!fixed[r][c] && vals[r][c] !== sol[r][c]) cands.push([r, c]);
        if (!cands.length) return;
        var pk = cands[rnd(cands.length)];
        undo.push([pk[0], pk[1], vals[pk[0]][pk[1]]]);
        vals[pk[0]][pk[1]] = sol[pk[0]][pk[1]];
        sel = pk; hints++; hintEl.textContent = String(hints); sfx('good'); refresh();
      };
      bag.every(function () { if (!won && timeEl) timeEl.textContent = Math.floor((Date.now() - t0) / 1000) + ' с'; }, 500);
      unKey = bindKey(function (e) {
        if (!gameAlive || won) return;
        if (e.key >= '1' && e.key <= String(N)) setVal(parseInt(e.key, 10));
        else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') setVal(0);
      });
      gameCleanup = function () { bag.clear(); if (unKey) { unKey(); unKey = null; } };
      refresh();
    }
    gameLobby('grid', 'Футосики', 'Латинский квадрат со знаками неравенства между соседними клетками. Каждая строка и столбец содержат цифры от 1 до N без повторов.', 'Играть', play, {
      modes: [{ id: 4, label: '4×4' }, { id: 5, label: '5×5' }],
      current: mode,
      onMode: function (m) { mode = m; }
    });
  }

  /* ============================================================
     3. BINARY / TAKUZU (6x6 & 8x8)
     ============================================================ */
  function startBinary() {
    ensureCss();
    var bag = timerBag();
    var mode = 6;

    function validBinaryRows(n) {
      var res = [];
      function dfs(row, c0, c1) {
        if (row.length === n) { res.push(row.slice()); return; }
        var len = row.length;
        for (var bit = 0; bit <= 1; bit++) {
          if (bit === 0 && c0 >= n / 2) continue;
          if (bit === 1 && c1 >= n / 2) continue;
          if (len >= 2 && row[len - 1] === bit && row[len - 2] === bit) continue;
          row.push(bit);
          dfs(row, c0 + (bit === 0 ? 1 : 0), c1 + (bit === 1 ? 1 : 0));
          row.pop();
        }
      }
      dfs([], 0, 0);
      return res;
    }

    function genBinaryGrid(n) {
      var rows = validBinaryRows(n);
      var half = n / 2;
      var grid = [], usedRow = {}, colC0 = [], colC1 = [];
      for (var c = 0; c < n; c++) { colC0.push(0); colC1.push(0); }
      function dfs(r) {
        if (r === n) {
          var seenCol = {};
          for (var c = 0; c < n; c++) {
            var s = '';
            for (var rr = 0; rr < n; rr++) s += grid[rr][c];
            if (seenCol[s]) return false;
            seenCol[s] = true;
          }
          return true;
        }
        var order = shuffleArr(rows.slice());
        for (var i = 0; i < order.length; i++) {
          var row = order[i];
          var key = row.join('');
          if (usedRow[key]) continue;
          var ok = true;
          for (var c = 0; c < n; c++) {
            var b = row[c];
            if ((b === 0 ? colC0[c] : colC1[c]) >= half) { ok = false; break; }
            if (r >= 2 && grid[r - 1][c] === b && grid[r - 2][c] === b) { ok = false; break; }
          }
          if (!ok) continue;
          usedRow[key] = true;
          grid.push(row);
          for (var c2 = 0; c2 < n; c2++) { if (row[c2] === 0) colC0[c2]++; else colC1[c2]++; }
          if (dfs(r + 1)) return true;
          for (var c3 = 0; c3 < n; c3++) { if (row[c3] === 0) colC0[c3]--; else colC1[c3]--; }
          grid.pop();
          delete usedRow[key];
        }
        return false;
      }
      dfs(0);
      return grid;
    }

    function play() {
      bag.clear();
      var N = mode;
      var sol = genBinaryGrid(N);
      var grid = makeGrid(N, N, -1);
      var fixed = makeGrid(N, N, false);
      var keep = N === 6 ? 15 : 28;
      var coords = [];
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) coords.push([r, c]);
      shuffleArr(coords);
      for (var i = 0; i < keep; i++) {
        var rr = coords[i][0], cc = coords[i][1];
        fixed[rr][cc] = true; grid[rr][cc] = sol[rr][cc];
      }

      var hints = 0, t0 = Date.now(), won = false;
      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span>Поле: <b>' + N + '×' + N + '</b></span><span>Время: <b id="biTime">0 с</b></span><span>Подск.: <b id="biHint">0</b></span></div>' +
          '<div class="pp-grid" id="biGrid" style="grid-template-columns:repeat(' + N + ',1fr);grid-template-rows:repeat(' + N + ',1fr)"></div>' +
          '<div class="mini-actions"><button type="button" class="mini-act" id="biHBtn">' + ICONS.hint + 'Подсказка</button><button type="button" class="mini-act" id="biNew">Новое поле</button></div>' +
          '<div class="pk-note" id="biNote">Тап: пусто → 0 → 1. Нельзя 3 одинаковых подряд, поровну 0 и 1, все строки и столбцы уникальны.</div>' +
        '</div>';

      var gridEl = $('#biGrid'), timeEl = $('#biTime'), hintEl = $('#biHint'), noteEl = $('#biNote');
      var cellEls = makeGrid(N, N, null);
      for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'pp-cell';
        (function (r0, c0) {
          b.addEventListener('click', function () {
            if (won || fixed[r0][c0]) return;
            grid[r0][c0] = grid[r0][c0] === -1 ? 0 : (grid[r0][c0] === 0 ? 1 : -1);
            sfx('tap', grid[r0][c0] + 2); haptic(4); refresh();
          });
        })(r2, c2);
        gridEl.appendChild(b);
        cellEls[r2][c2] = b;
      }

      function refresh() {
        var bad = makeGrid(N, N, false), full = true, anyBad = false, half = N / 2;
        var rowStr = {}, colStr = {};
        for (var r = 0; r < N; r++) {
          var c0 = 0, c1 = 0, rFull = true;
          for (var c = 0; c < N; c++) {
            var v = grid[r][c];
            if (v === -1) { full = false; rFull = false; }
            else if (v === 0) c0++; else c1++;
            if (c >= 2 && v !== -1 && grid[r][c - 1] === v && grid[r][c - 2] === v) {
              bad[r][c] = bad[r][c - 1] = bad[r][c - 2] = true; anyBad = true;
            }
          }
          if (c0 > half || c1 > half) {
            anyBad = true;
            for (var cx = 0; cx < N; cx++) if ((c0 > half && grid[r][cx] === 0) || (c1 > half && grid[r][cx] === 1)) bad[r][cx] = true;
          }
          if (rFull) {
            var rs = grid[r].join('');
            if (rowStr[rs] !== undefined) {
              anyBad = true;
              for (var cx2 = 0; cx2 < N; cx2++) { bad[r][cx2] = true; bad[rowStr[rs]][cx2] = true; }
            } else rowStr[rs] = r;
          }
        }
        for (var c2 = 0; c2 < N; c2++) {
          var d0 = 0, d1 = 0, cFull = true, s = '';
          for (var r2 = 0; r2 < N; r2++) {
            var val = grid[r2][c2];
            if (val === -1) cFull = false;
            else if (val === 0) d0++; else d1++;
            s += val;
            if (r2 >= 2 && val !== -1 && grid[r2 - 1][c2] === val && grid[r2 - 2][c2] === val) {
              bad[r2][c2] = bad[r2 - 1][c2] = bad[r2 - 2][c2] = true; anyBad = true;
            }
          }
          if (d0 > half || d1 > half) {
            anyBad = true;
            for (var rx = 0; rx < N; rx++) if ((d0 > half && grid[rx][c2] === 0) || (d1 > half && grid[rx][c2] === 1)) bad[rx][c2] = true;
          }
          if (cFull) {
            if (colStr[s] !== undefined) {
              anyBad = true;
              for (var rx2 = 0; rx2 < N; rx2++) { bad[rx2][c2] = true; bad[rx2][colStr[s]] = true; }
            } else colStr[s] = c2;
          }
        }
        for (var r3 = 0; r3 < N; r3++) for (var c3 = 0; c3 < N; c3++) {
          var el = cellEls[r3][c3], cv = grid[r3][c3];
          el.textContent = cv === -1 ? '' : String(cv);
          el.className = 'pp-cell' +
            (fixed[r3][c3] ? ' fixed' : '') +
            (bad[r3][c3] ? ' bad' : (cv === 1 && !fixed[r3][c3] ? ' lit' : (full && !anyBad ? ' ok' : '')));
        }
        noteEl.textContent = anyBad ? 'Есть нарушение правил (выделено красным).' : 'Тап: пусто → 0 → 1. Поровну 0 и 1, без троек подряд.';
        if (full && !anyBad && !won) {
          won = true;
          var sec = fmtSec((Date.now() - t0) / 1000);
          bag.clear();
          bag.after(function () {
            gameFinish({
              icon: 'grid', score: sec, numScore: sec, unit: 'с', won: true, mode: N + '×' + N,
              rank: sec <= 35 ? 'бинарный гений' : sec <= 75 ? 'отлично' : 'решено',
              stats: 'Размер ' + N + '×' + N + ' • подсказок: ' + hints,
              share: 'Бинари (' + N + '×' + N + '): ' + sec + ' с',
              again: play
            });
          }, 300);
        }
      }
      $('#biNew').onclick = play;
      $('#biHBtn').onclick = function () {
        if (won) return;
        var cands = [];
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) if (!fixed[r][c] && grid[r][c] !== sol[r][c]) cands.push([r, c]);
        if (!cands.length) return;
        var pk = cands[rnd(cands.length)];
        grid[pk[0]][pk[1]] = sol[pk[0]][pk[1]];
        hints++; hintEl.textContent = String(hints); sfx('good'); refresh();
      };
      bag.every(function () { if (!won && timeEl) timeEl.textContent = Math.floor((Date.now() - t0) / 1000) + ' с'; }, 500);
      gameCleanup = function () { bag.clear(); };
      refresh();
    }
    gameLobby('grid', 'Бинари', 'Такузу: расставьте нули и единицы без трёх одинаковых подряд, поровну в каждой линии и без повторяющихся строк или столбцов.', 'Играть', play, {
      modes: [{ id: 6, label: '6×6' }, { id: 8, label: '8×8' }],
      current: mode,
      onMode: function (m) { mode = m; }
    });
  }

  /* ============================================================
     4. HITORI (5x5 & 6x6)
     ============================================================ */
  function startHitori() {
    ensureCss();
    var bag = timerBag();
    var mode = 5;

    function play() {
      bag.clear();
      var N = mode;
      var nums = genLatin(N);
      var shouldShade = makeGrid(N, N, false);
      var targetSh = N === 5 ? 6 : 8;
      var coords = [];
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) coords.push([r, c]);
      shuffleArr(coords);
      var shCnt = 0;
      for (var i = 0; i < coords.length && shCnt < targetSh; i++) {
        var cr = coords[i][0], cc = coords[i][1];
        var adj = false;
        for (var d = 0; d < 4; d++) {
          var nr = cr + D4[d][0], nc = cc + D4[d][1];
          if (inB(N, nr, nc) && shouldShade[nr][nc]) adj = true;
        }
        if (adj) continue;
        shouldShade[cr][cc] = true;
        if (checkSingleComp(shouldShade, function (v) { return !v; })) shCnt++;
        else shouldShade[cr][cc] = false;
      }
      // Inject duplicates from unshaded cell in same row or col
      for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
        if (!shouldShade[r2][c2]) continue;
        var opts = [];
        for (var k = 0; k < N; k++) {
          if (k !== c2 && !shouldShade[r2][k]) opts.push(nums[r2][k]);
          if (k !== r2 && !shouldShade[k][c2]) opts.push(nums[k][c2]);
        }
        if (opts.length) nums[r2][c2] = opts[rnd(opts.length)];
      }

      var state = makeGrid(N, N, 0); // 0 empty, 1 shaded, 2 marked circle
      var hints = 0, t0 = Date.now(), won = false;
      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span>Размер: <b>' + N + '×' + N + '</b></span><span>Время: <b id="hiTime">0 с</b></span><span>Подск.: <b id="hiHint">0</b></span></div>' +
          '<div class="pp-grid" id="hiGrid" style="grid-template-columns:repeat(' + N + ',1fr);grid-template-rows:repeat(' + N + ',1fr)"></div>' +
          '<div class="mini-actions"><button type="button" class="mini-act" id="hiHBtn">' + ICONS.hint + 'Подсказка</button><button type="button" class="mini-act" id="hiNew">Новое поле</button></div>' +
          '<div class="pk-note" id="hiNote">Тап: пусто → закрашено → кружок. Без повторов среди светлых, без соседних тёмных, светлые клетки связны.</div>' +
        '</div>';

      var gridEl = $('#hiGrid'), timeEl = $('#hiTime'), hintEl = $('#hiHint'), noteEl = $('#hiNote');
      var cellEls = makeGrid(N, N, null);
      for (var r3 = 0; r3 < N; r3++) for (var c3 = 0; c3 < N; c3++) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'pp-cell';
        (function (r0, c0) {
          b.addEventListener('click', function () {
            if (won) return;
            state[r0][c0] = (state[r0][c0] + 1) % 3;
            sfx('tap', state[r0][c0]); haptic(4); refresh();
          });
        })(r3, c3);
        gridEl.appendChild(b); cellEls[r3][c3] = b;
      }

      function refresh() {
        var bad = makeGrid(N, N, false), dupCnt = 0, adjBad = false;
        for (var r = 0; r < N; r++) {
          for (var c = 0; c < N; c++) {
            if (state[r][c] === 1) {
              for (var d = 0; d < 4; d++) {
                var nr = r + D4[d][0], nc = c + D4[d][1];
                if (inB(N, nr, nc) && state[nr][nc] === 1) { bad[r][c] = true; bad[nr][nc] = true; adjBad = true; }
              }
            } else {
              var v = nums[r][c];
              for (var k = 0; k < N; k++) {
                if (k !== c && state[r][k] !== 1 && nums[r][k] === v) { bad[r][c] = bad[r][k] = true; dupCnt++; }
                if (k !== r && state[k][c] !== 1 && nums[k][c] === v) { bad[r][c] = bad[k][c] = true; dupCnt++; }
              }
            }
          }
        }
        var connected = checkSingleComp(state, function (s) { return s !== 1; });
        for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
          var el = cellEls[r2][c2], s = state[r2][c2];
          if (s === 2) el.innerHTML = '<span class="pp-circle-mark">' + nums[r2][c2] + '</span>';
          else el.textContent = String(nums[r2][c2]);
          el.className = 'pp-cell' + (s === 1 ? ' shaded' : '') + (bad[r2][c2] ? ' bad' : '');
        }
        if (adjBad) noteEl.textContent = 'Закрашенные клетки не должны касаться сторонами.';
        else if (!connected) noteEl.textContent = 'Светлые клетки разорваны — они должны быть связны.';
        else if (dupCnt > 0) noteEl.textContent = 'Закрасьте лишние повторы (подсвечены красным).';
        else noteEl.textContent = 'Отлично! Все правила соблюдены.';

        if (!adjBad && connected && dupCnt === 0 && !won) {
          won = true;
          var sec = fmtSec((Date.now() - t0) / 1000);
          bag.clear();
          bag.after(function () {
            gameFinish({
              icon: 'block', score: sec, numScore: sec, unit: 'с', won: true, mode: N + '×' + N,
              rank: sec <= 35 ? 'молниеносно' : sec <= 75 ? 'отлично' : 'решено',
              stats: 'Размер ' + N + '×' + N + ' • подсказок: ' + hints,
              share: 'Хитори (' + N + '×' + N + '): ' + sec + ' с',
              again: play
            });
          }, 300);
        }
      }
      $('#hiNew').onclick = play;
      $('#hiHBtn').onclick = function () {
        if (won) return;
        var cands = [];
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          if (shouldShade[r][c] && state[r][c] !== 1) cands.push([r, c, 1]);
          else if (!shouldShade[r][c] && state[r][c] === 1) cands.push([r, c, 2]);
        }
        if (!cands.length) return;
        var pk = cands[rnd(cands.length)];
        state[pk[0]][pk[1]] = pk[2]; hints++; hintEl.textContent = String(hints); sfx('good'); refresh();
      };
      bag.every(function () { if (!won && timeEl) timeEl.textContent = Math.floor((Date.now() - t0) / 1000) + ' с'; }, 500);
      gameCleanup = function () { bag.clear(); };
      refresh();
    }
    gameLobby('block', 'Хитори', 'Закрасьте повторяющиеся цифры в строках и столбцах. Тёмные клетки не касаются сторонами, а все светлые образуют единую область.', 'Играть', play, {
      modes: [{ id: 5, label: '5×5' }, { id: 6, label: '6×6' }],
      current: mode,
      onMode: function (m) { mode = m; }
    });
  }

  /* ============================================================
     5. BRIDGES / HASHIWOKAKERO (10 verified 7x7 layouts)
     ============================================================ */
  function startBridges() {
    ensureCss();
    var bag = timerBag();
    var lvl = 0;

    function segCross(a, b, c, d) {
      if (a[0] === b[0] && c[1] === d[1]) {
        return c[1] > Math.min(a[1], b[1]) && c[1] < Math.max(a[1], b[1]) &&
               a[0] > Math.min(c[0], d[0]) && a[0] < Math.max(c[0], d[0]);
      }
      if (a[1] === b[1] && c[0] === d[0]) return segCross(c, d, a, b);
      return false;
    }

    function play(idx) {
      bag.clear();
      lvl = (idx + BRIDGES_DATA.length) % BRIDGES_DATA.length;
      var p = BRIDGES_DATA[lvl];
      var N = p.size, isl = p.islands, bridges = {}, sel = -1, hints = 0, t0 = Date.now(), won = false;
      var step = 350 / N;

      function eKey(a, b) { return a < b ? a + '-' + b : b + '-' + a; }
      function pt(i) { return [isl[i][1] * step + step / 2, isl[i][0] * step + step / 2]; }

      function aligned(a, b) {
        if (a === b) return false;
        var p1 = isl[a], p2 = isl[b];
        if (p1[0] !== p2[0] && p1[1] !== p2[1]) return false;
        var dr = p2[0] === p1[0] ? 0 : (p2[0] > p1[0] ? 1 : -1);
        var dc = p2[1] === p1[1] ? 0 : (p2[1] > p1[1] ? 1 : -1);
        var r = p1[0] + dr, c = p1[1] + dc;
        while (r !== p2[0] || c !== p2[1]) {
          for (var i = 0; i < isl.length; i++) if (isl[i][0] === r && isl[i][1] === c) return false;
          r += dr; c += dc;
        }
        return true;
      }
      function wouldCross(a, b) {
        for (var k in bridges) {
          if (!bridges[k]) continue;
          var parts = k.split('-'), u = +parts[0], v = +parts[1];
          if (segCross(isl[a], isl[b], isl[u], isl[v])) return true;
        }
        return false;
      }

      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pp-lvl"><button type="button" id="brPrev" aria-label="Предыдущий">‹</button><span>Мосты ' + (lvl + 1) + ' / ' + BRIDGES_DATA.length + ' (' + isl.length + ' остр.)</span><button type="button" id="brNext" aria-label="Следующий">›</button></div>' +
          '<div class="pk-hud"><span>Время: <b id="brTime">0 с</b></span><span>Подск.: <b id="brHint">0</b></span></div>' +
          '<svg class="pp-svg-board" id="brSvg" viewBox="0 0 350 350" role="application" aria-label="Поле мостов"></svg>' +
          '<div class="mini-actions"><button type="button" class="mini-act" id="brHBtn">' + ICONS.hint + 'Подсказка</button><button type="button" class="mini-act" id="brReset">Сброс</button></div>' +
          '<div class="pk-note" id="brNote">Тап по первому острову, затем по соседнему на одной линии (0→1→2 моста).</div>' +
        '</div>';

      var svg = $('#brSvg'), timeEl = $('#brTime'), hintEl = $('#brHint'), noteEl = $('#brNote');

      function degOf(i) {
        var s = 0;
        for (var k in bridges) {
          var parts = k.split('-');
          if (+parts[0] === i || +parts[1] === i) s += bridges[k];
        }
        return s;
      }
      function toggleEdge(a, b) {
        if (won || !aligned(a, b)) return;
        var k = eKey(a, b), cur = bridges[k] || 0;
        if (cur === 0 && wouldCross(a, b)) {
          noteEl.textContent = 'Мосты не могут пересекаться.';
          sfx('bad'); haptic(10); return;
        }
        var nx = (cur + 1) % 3;
        if (nx === 0) delete bridges[k]; else bridges[k] = nx;
        sfx('tap', nx + 1); haptic(5); sel = -1; render();
      }

      function render() {
        var h = [];
        // Subtle water grid
        for (var g = 0; g < N; g++) {
          var pos = g * step + step / 2;
          h.push('<line x1="' + pos + '" y1="12" x2="' + pos + '" y2="338" stroke="var(--border)" stroke-width="1" stroke-dasharray="3 5"/>');
          h.push('<line x1="12" y1="' + pos + '" x2="338" y2="' + pos + '" stroke="var(--border)" stroke-width="1" stroke-dasharray="3 5"/>');
        }
        // Bridges
        for (var k in bridges) {
          var cnt = bridges[k], ps = k.split('-'), a = +ps[0], b = +ps[1];
          var pa = pt(a), pb = pt(b), horiz = isl[a][0] === isl[b][0];
          var ox = horiz ? 0 : 4.5, oy = horiz ? 4.5 : 0;
          if (cnt === 1) {
            h.push('<line x1="' + pa[0] + '" y1="' + pa[1] + '" x2="' + pb[0] + '" y2="' + pb[1] + '" stroke="var(--strong)" stroke-width="5" stroke-linecap="round"/>');
          } else {
            h.push('<line x1="' + (pa[0] - ox) + '" y1="' + (pa[1] - oy) + '" x2="' + (pb[0] - ox) + '" y2="' + (pb[1] - oy) + '" stroke="var(--strong)" stroke-width="4" stroke-linecap="round"/>');
            h.push('<line x1="' + (pa[0] + ox) + '" y1="' + (pa[1] + oy) + '" x2="' + (pb[0] + ox) + '" y2="' + (pb[1] + oy) + '" stroke="var(--strong)" stroke-width="4" stroke-linecap="round"/>');
          }
          h.push('<line data-edge="' + k + '" x1="' + pa[0] + '" y1="' + pa[1] + '" x2="' + pb[0] + '" y2="' + pb[1] + '" stroke="transparent" stroke-width="26" style="cursor:pointer"/>');
        }
        // Islands
        var allOk = true;
        for (var i = 0; i < isl.length; i++) {
          var p0 = pt(i), d = degOf(i), tgt = isl[i][2];
          var fill = d === tgt ? 'var(--ok)' : (d > tgt ? 'var(--danger)' : 'var(--surface-2)');
          var stroke = sel === i ? 'var(--accent)' : (d === tgt ? 'var(--ok)' : (d > tgt ? 'var(--danger)' : 'var(--strong)'));
          var tx = (d === tgt || d > tgt) ? '#fff' : 'var(--strong)';
          if (d !== tgt) allOk = false;
          h.push('<g data-isl="' + i + '" style="cursor:pointer">');
          h.push('<circle cx="' + p0[0] + '" cy="' + p0[1] + '" r="' + (sel === i ? 20 : 18) + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + (sel === i ? 3.5 : 2.5) + '"/>');
          h.push('<text x="' + p0[0] + '" y="' + (p0[1] + 5.5) + '" text-anchor="middle" fill="' + tx + '" font-family="var(--mono)" font-size="16" font-weight="800" pointer-events="none">' + tgt + '</text>');
          h.push('</g>');
        }
        svg.innerHTML = h.join('');

        // Check connectivity when all degrees match
        if (allOk && !won) {
          var adj = isl.map(function () { return []; });
          for (var ek in bridges) {
            var ep = ek.split('-');
            adj[+ep[0]].push(+ep[1]); adj[+ep[1]].push(+ep[0]);
          }
          var vis = { 0: true }, q = [0], seen = 1;
          while (q.length) {
            var u = q.shift();
            adj[u].forEach(function (v) { if (!vis[v]) { vis[v] = true; seen++; q.push(v); } });
          }
          if (seen === isl.length) {
            won = true;
            var sec = fmtSec((Date.now() - t0) / 1000);
            bag.clear();
            noteEl.textContent = 'Все острова соединены в единую сеть!';
            bag.after(function () {
              gameFinish({
                icon: 'link', score: sec, numScore: sec, unit: 'с', won: true,
                mode: 'ур. ' + (lvl + 1),
                rank: sec <= 45 ? 'архитектор' : sec <= 90 ? 'отлично' : 'построено',
                stats: 'Островов: ' + isl.length + ' • подсказок: ' + hints,
                share: 'Мосты (ур. ' + (lvl + 1) + '): ' + sec + ' с',
                againLabel: 'Следующий уровень',
                again: function () { play(lvl + 1); }
              });
            }, 300);
          } else {
            noteEl.textContent = 'Степени верны, но острова не объединены в одну сеть!';
          }
        }
      }

      svg.addEventListener('click', function (e) {
        if (won) return;
        var g = e.target.closest('[data-isl]');
        if (g) {
          var id = +g.getAttribute('data-isl');
          if (sel === -1) { sel = id; sfx('tap'); haptic(3); render(); }
          else if (sel === id) { sel = -1; render(); }
          else if (aligned(sel, id)) { toggleEdge(sel, id); }
          else { sel = id; noteEl.textContent = 'Выберите остров на той же строке или столбце.'; sfx('tap'); render(); }
          return;
        }
        var ln = e.target.closest('[data-edge]');
        if (ln) {
          var ps = ln.getAttribute('data-edge').split('-');
          toggleEdge(+ps[0], +ps[1]);
        }
      });
      $('#brPrev').onclick = function () { play(lvl - 1); };
      $('#brNext').onclick = function () { play(lvl + 1); };
      $('#brReset').onclick = function () { play(lvl); };
      $('#brHBtn').onclick = function () {
        if (won) return;
        var solMap = {};
        p.sol.forEach(function (e) { solMap[eKey(e[0], e[1])] = e[2]; });
        for (var k in bridges) {
          if (!solMap[k]) { delete bridges[k]; hints++; hintEl.textContent = String(hints); sfx('good'); noteEl.textContent = 'Убран лишний мост.'; render(); return; }
        }
        for (var i = 0; i < p.sol.length; i++) {
          var e = p.sol[i], ek = eKey(e[0], e[1]);
          if ((bridges[ek] || 0) !== e[2]) {
            bridges[ek] = e[2]; hints++; hintEl.textContent = String(hints); sfx('good'); noteEl.textContent = 'Подсказка построила мост.'; render(); return;
          }
        }
      };
      bag.every(function () { if (!won && timeEl) timeEl.textContent = Math.floor((Date.now() - t0) / 1000) + ' с'; }, 500);
      gameCleanup = function () { bag.clear(); };
      render();
    }
    gameLobby('link', 'Мосты', 'Хасивокакеро: соедините все острова горизонтальными и вертикальными мостами (1 или 2 между парой) без пересечений в единую сеть.', 'Играть', function () { play(0); });
  }

  /* ============================================================
     6. PIPES / NETWALK (5x5 & 6x6 spanning tree)
     ============================================================ */
  function startPipes() {
    ensureCss();
    var bag = timerBag();
    var mode = 5;

    function rotCW(m) { return ((m << 1) & 15) | (m >> 3); }

    function play() {
      bag.clear();
      var N = mode, sr = Math.floor(N / 2), sc = Math.floor(N / 2);
      var mask = makeGrid(N, N, 0), vis = makeGrid(N, N, false);
      function carve(r, c) {
        vis[r][c] = true;
        var dirs = shuffleArr([0, 1, 2, 3]);
        for (var i = 0; i < 4; i++) {
          var d = dirs[i], nr = r + D4[d][0], nc = c + D4[d][1];
          if (inB(N, nr, nc) && !vis[nr][nc]) {
            mask[r][c] |= BIT[d];
            mask[nr][nc] |= OPP[d];
            carve(nr, nc);
          }
        }
      }
      carve(sr, sc);
      var curMask = cloneGrid(mask);
      var rotDeg = makeGrid(N, N, 0);
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
        var turns = rnd(4);
        for (var t = 0; t < turns; t++) curMask[r][c] = rotCW(curMask[r][c]);
        rotDeg[r][c] = turns * 90;
      }
      // Guarantee unsolved start
      if (curMask[sr][sc] === mask[sr][sc]) { curMask[sr][sc] = rotCW(curMask[sr][sc]); rotDeg[sr][sc] += 90; }

      var moves = 0, won = false;
      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span>Сеть: <b>' + N + '×' + N + '</b></span><span>Ходы: <b id="piMoves">0</b></span><span>Запитано: <b id="piPow">1/' + (N * N) + '</b></span></div>' +
          '<div class="pp-grid" id="piGrid" style="grid-template-columns:repeat(' + N + ',1fr);grid-template-rows:repeat(' + N + ',1fr);gap:2px"></div>' +
          '<div class="mini-actions"><button type="button" class="mini-act" id="piNew">Новое поле</button></div>' +
          '<div class="pk-note">Нажимайте на плитки, чтобы поворачивать трубы на 90° и запитать все узлы от центра.</div>' +
        '</div>';

      var gridEl = $('#piGrid'), mEl = $('#piMoves'), pEl = $('#piPow');
      var cellEls = makeGrid(N, N, null);
      for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pp-cell pp-pipe-btn';
        btn.setAttribute('aria-label', 'Труба ' + (r2 + 1) + ',' + (c2 + 1));
        btn.innerHTML = pipeSvg(mask[r2][c2], 'var(--muted)', r2 === sr && c2 === sc, false);
        (function (rr, cc) {
          btn.addEventListener('click', function () {
            if (won) return;
            curMask[rr][cc] = rotCW(curMask[rr][cc]);
            rotDeg[rr][cc] += 90;
            moves++; mEl.textContent = String(moves);
            sfx('tap'); haptic(3); refresh();
          });
        })(r2, c2);
        gridEl.appendChild(btn);
        cellEls[r2][c2] = btn;
      }

      function refresh() {
        var pow = makeGrid(N, N, false), q = [[sr, sc]], cnt = 0;
        pow[sr][sc] = true;
        while (q.length) {
          var cur = q.shift(), r = cur[0], c = cur[1]; cnt++;
          for (var d = 0; d < 4; d++) {
            if (!(curMask[r][c] & BIT[d])) continue;
            var nr = r + D4[d][0], nc = c + D4[d][1];
            if (inB(N, nr, nc) && !pow[nr][nc] && (curMask[nr][nc] & OPP[d])) {
              pow[nr][nc] = true; q.push([nr, nc]);
            }
          }
        }
        pEl.textContent = cnt + '/' + (N * N);
        var leaks = 0;
        for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
          var el = cellEls[r2][c2], col = pow[r2][c2] ? 'var(--accent)' : 'var(--muted)';
          var sv = el.querySelector('svg');
          if (sv) {
            sv.style.transform = 'rotate(' + rotDeg[r2][c2] + 'deg)';
            var lines = sv.querySelectorAll('line');
            for (var li = 0; li < lines.length; li++) lines[li].setAttribute('stroke', col);
            var circs = sv.querySelectorAll('circle');
            for (var ci = 0; ci < circs.length; ci++) {
              if (circs[ci].getAttribute('stroke')) circs[ci].setAttribute('stroke', col);
              else if (circs[ci].getAttribute('fill') !== 'var(--bg)') circs[ci].setAttribute('fill', col);
            }
          }
          for (var d2 = 0; d2 < 4; d2++) {
            if (curMask[r2][c2] & BIT[d2]) {
              var nr2 = r2 + D4[d2][0], nc2 = c2 + D4[d2][1];
              if (!inB(N, nr2, nc2) || !(curMask[nr2][nc2] & OPP[d2])) leaks++;
            }
          }
        }
        if (cnt === N * N && leaks === 0 && !won) {
          won = true;
          bag.clear();
          bag.after(function () {
            gameFinish({
              icon: 'route', score: moves, numScore: moves, unit: 'ход', won: true, mode: N + '×' + N,
              rank: moves <= 18 ? 'главный инженер' : moves <= 30 ? 'отлично' : 'запитано',
              stats: 'Сеть ' + N + '×' + N + ' полностью подключена',
              share: 'Трубы (' + N + '×' + N + '): ' + moves + ' ходов',
              again: play
            });
          }, 320);
        }
      }
      $('#piNew').onclick = play;
      gameCleanup = function () { bag.clear(); };
      refresh();
    }
    gameLobby('route', 'Трубы', 'Поворачивайте сегменты трубы, чтобы собрать замкнутую сеть без открытых концов и запитать все клетки от центра.', 'Играть', play, {
      modes: [{ id: 5, label: '5×5' }, { id: 6, label: '6×6' }],
      current: mode,
      onMode: function (m) { mode = m; }
    });
  }

  /* ============================================================
     7. SLITHERLINK-MINI 4x4 (8 verified unique-loop puzzles)
     ============================================================ */
  function startSlither() {
    ensureCss();
    var bag = timerBag();
    var lvl = 0;

    function play(idx) {
      bag.clear();
      lvl = (idx + SLITHER_DATA.length) % SLITHER_DATA.length;
      var p = SLITHER_DATA[lvl];
      var N = 4, M = 28, S = 66;
      var hE = makeGrid(N + 1, N, 0); // 0 empty, 1 line, 2 X
      var vE = makeGrid(N, N + 1, 0);
      var hints = 0, t0 = Date.now(), won = false;

      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pp-lvl"><button type="button" id="slPrev" aria-label="Предыдущий">‹</button><span>Петля ' + (lvl + 1) + ' / ' + SLITHER_DATA.length + ' (4×4)</span><button type="button" id="slNext" aria-label="Следующий">›</button></div>' +
          '<div class="pk-hud"><span>Время: <b id="slTime">0 с</b></span><span>Подск.: <b id="slHint">0</b></span></div>' +
          '<svg class="pp-svg-board" id="slSvg" viewBox="0 0 320 320" role="application" aria-label="Поле Петля"></svg>' +
          '<div class="mini-actions"><button type="button" class="mini-act" id="slHBtn">' + ICONS.hint + 'Подсказка</button><button type="button" class="mini-act" id="slReset">Сброс</button></div>' +
          '<div class="pk-note" id="slNote">Тап по ребру: пусто → линия → ×. Проведите одну замкнутую петлю по подсказкам.</div>' +
        '</div>';

      var svg = $('#slSvg'), timeEl = $('#slTime'), hintEl = $('#slHint'), noteEl = $('#slNote');

      function checkWin() {
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          if (p.clues[r][c] < 0) continue;
          var cnt = (hE[r][c] === 1 ? 1 : 0) + (hE[r + 1][c] === 1 ? 1 : 0) + (vE[r][c] === 1 ? 1 : 0) + (vE[r][c + 1] === 1 ? 1 : 0);
          if (cnt !== p.clues[r][c]) return false;
        }
        var total = 0, sr = -1, sc = -1;
        for (var dr = 0; dr <= N; dr++) for (var dc = 0; dc <= N; dc++) {
          var deg = (dc > 0 && hE[dr][dc - 1] === 1 ? 1 : 0) + (dc < N && hE[dr][dc] === 1 ? 1 : 0) +
                    (dr > 0 && vE[dr - 1][dc] === 1 ? 1 : 0) + (dr < N && vE[dr][dc] === 1 ? 1 : 0);
          if (deg !== 0 && deg !== 2) return false;
          if (deg === 2 && sr < 0) { sr = dr; sc = dc; }
        }
        for (var hr = 0; hr <= N; hr++) for (var hc = 0; hc < N; hc++) if (hE[hr][hc] === 1) total++;
        for (var vr = 0; vr < N; vr++) for (var vc = 0; vc <= N; vc++) if (vE[vr][vc] === 1) total++;
        if (total === 0) return false;
        var vis = {}, q = [[sr, sc]], sumDeg = 0;
        vis[sr + ',' + sc] = true;
        while (q.length) {
          var u = q.shift(), ur = u[0], uc = u[1], nbs = [];
          if (uc > 0 && hE[ur][uc - 1] === 1) nbs.push([ur, uc - 1]);
          if (uc < N && hE[ur][uc] === 1) nbs.push([ur, uc + 1]);
          if (ur > 0 && vE[ur - 1][uc] === 1) nbs.push([ur - 1, uc]);
          if (ur < N && vE[ur][uc] === 1) nbs.push([ur + 1, uc]);
          sumDeg += nbs.length;
          nbs.forEach(function (nb) {
            var k = nb[0] + ',' + nb[1];
            if (!vis[k]) { vis[k] = true; q.push(nb); }
          });
        }
        return sumDeg / 2 === total;
      }

      function render() {
        var out = [];
        // Cell clues
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var cl = p.clues[r][c];
          if (cl < 0) continue;
          var cnt = (hE[r][c] === 1 ? 1 : 0) + (hE[r + 1][c] === 1 ? 1 : 0) + (vE[r][c] === 1 ? 1 : 0) + (vE[r][c + 1] === 1 ? 1 : 0);
          var col = cnt === cl ? 'var(--ok)' : (cnt > cl ? 'var(--danger)' : 'var(--strong)');
          out.push('<text x="' + (M + c * S + S / 2) + '" y="' + (M + r * S + S / 2 + 8) + '" text-anchor="middle" fill="' + col + '" font-family="var(--mono)" font-size="24" font-weight="800">' + cl + '</text>');
        }
        // Horizontal edges
        for (var hr = 0; hr <= N; hr++) for (var hc = 0; hc < N; hc++) {
          var x1 = M + hc * S, y1 = M + hr * S, x2 = x1 + S, st = hE[hr][hc];
          out.push('<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y1 + '" stroke="' + (st === 1 ? 'var(--accent)' : 'var(--border)') + '" stroke-width="' + (st === 1 ? 6 : 2) + '" stroke-linecap="round"/>');
          if (st === 2) {
            var mx = (x1 + x2) / 2;
            out.push('<path d="M' + (mx - 6) + ' ' + (y1 - 6) + 'L' + (mx + 6) + ' ' + (y1 + 6) + 'M' + (mx + 6) + ' ' + (y1 - 6) + 'L' + (mx - 6) + ' ' + (y1 + 6) + '" stroke="var(--danger)" stroke-width="2.5" stroke-linecap="round"/>');
          }
          out.push('<rect data-e="h,' + hr + ',' + hc + '" x="' + (x1 + 10) + '" y="' + (y1 - 18) + '" width="' + (S - 20) + '" height="36" fill="transparent" style="cursor:pointer"/>');
        }
        // Vertical edges
        for (var vr = 0; vr < N; vr++) for (var vc = 0; vc <= N; vc++) {
          var vx = M + vc * S, vy1 = M + vr * S, vy2 = vy1 + S, vst = vE[vr][vc];
          out.push('<line x1="' + vx + '" y1="' + vy1 + '" x2="' + vx + '" y2="' + vy2 + '" stroke="' + (vst === 1 ? 'var(--accent)' : 'var(--border)') + '" stroke-width="' + (vst === 1 ? 6 : 2) + '" stroke-linecap="round"/>');
          if (vst === 2) {
            var my = (vy1 + vy2) / 2;
            out.push('<path d="M' + (vx - 6) + ' ' + (my - 6) + 'L' + (vx + 6) + ' ' + (my + 6) + 'M' + (vx + 6) + ' ' + (my - 6) + 'L' + (vx - 6) + ' ' + (my + 6) + '" stroke="var(--danger)" stroke-width="2.5" stroke-linecap="round"/>');
          }
          out.push('<rect data-e="v,' + vr + ',' + vc + '" x="' + (vx - 18) + '" y="' + (vy1 + 10) + '" width="36" height="' + (S - 20) + '" fill="transparent" style="cursor:pointer"/>');
        }
        // Dots
        for (var dr = 0; dr <= N; dr++) for (var dc = 0; dc <= N; dc++) {
          out.push('<circle cx="' + (M + dc * S) + '" cy="' + (M + dr * S) + '" r="5" fill="var(--strong)"/>');
        }
        svg.innerHTML = out.join('');

        if (checkWin() && !won) {
          won = true;
          var sec = fmtSec((Date.now() - t0) / 1000);
          bag.clear();
          noteEl.textContent = 'Единая замкнутая петля найдена!';
          bag.after(function () {
            gameFinish({
              icon: 'route', score: sec, numScore: sec, unit: 'с', won: true,
              mode: 'ур. ' + (lvl + 1),
              rank: sec <= 45 ? 'виртуоз петель' : sec <= 90 ? 'отлично' : 'замкнуто',
              stats: 'Уровень ' + (lvl + 1) + ' • подсказок: ' + hints,
              share: 'Петля (ур. ' + (lvl + 1) + '): ' + sec + ' с',
              againLabel: 'Следующий уровень',
              again: function () { play(lvl + 1); }
            });
          }, 300);
        }
      }
      svg.addEventListener('click', function (e) {
        if (won) return;
        var el = e.target.closest('[data-e]');
        if (!el) return;
        var ps = el.getAttribute('data-e').split(','), t = ps[0], r = +ps[1], c = +ps[2];
        if (t === 'h') hE[r][c] = (hE[r][c] + 1) % 3;
        else vE[r][c] = (vE[r][c] + 1) % 3;
        sfx('tap', t === 'h' ? hE[r][c] : vE[r][c]); haptic(4); render();
      });
      $('#slPrev').onclick = function () { play(lvl - 1); };
      $('#slNext').onclick = function () { play(lvl + 1); };
      $('#slReset').onclick = function () { play(lvl); };
      $('#slHBtn').onclick = function () {
        if (won) return;
        var cands = [];
        for (var r = 0; r <= N; r++) for (var c = 0; c < N; c++) {
          var want = p.solH[r][c] ? 1 : 2;
          if ((p.solH[r][c] && hE[r][c] !== 1) || (!p.solH[r][c] && hE[r][c] === 1)) cands.push(['h', r, c, want]);
        }
        for (var vr = 0; vr < N; vr++) for (var vc = 0; vc <= N; vc++) {
          var vwant = p.solV[vr][vc] ? 1 : 2;
          if ((p.solV[vr][vc] && vE[vr][vc] !== 1) || (!p.solV[vr][vc] && vE[vr][vc] === 1)) cands.push(['v', vr, vc, vwant]);
        }
        if (!cands.length) return;
        var pk = cands[rnd(cands.length)];
        if (pk[0] === 'h') hE[pk[1]][pk[2]] = pk[3]; else vE[pk[1]][pk[2]] = pk[3];
        hints++; hintEl.textContent = String(hints); sfx('good'); render();
      };
      bag.every(function () { if (!won && timeEl) timeEl.textContent = Math.floor((Date.now() - t0) / 1000) + ' с'; }, 500);
      gameCleanup = function () { bag.clear(); };
      render();
    }
    gameLobby('route', 'Петля', 'Слитерлинк 4×4: соедините точки в одну замкнутую линию без самопересечений так, чтобы вокруг каждой цифры было ровно столько рёбер.', 'Играть', function () { play(0); });
  }

  /* ============================================================
     8. KENKEN / CALCUDOKU (4x4 & 5x5)
     ============================================================ */
  function startKenken() {
    ensureCss();
    var bag = timerBag();
    var mode = 4;
    var unKey = null;

    function play() {
      bag.clear();
      if (unKey) { unKey(); unKey = null; }
      var N = mode, sol = genLatin(N);
      var cageId = makeGrid(N, N, -1), cages = [];
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
        if (cageId[r][c] !== -1) continue;
        var id = cages.length, cells = [[r, c]];
        cageId[r][c] = id;
        var want = rnd(10) < 2 ? 1 : (rnd(10) < 6 ? 2 : 3);
        for (var step = 1; step < want; step++) {
          var base = cells[rnd(cells.length)], opts = [];
          for (var d = 0; d < 4; d++) {
            var nr = base[0] + D4[d][0], nc = base[1] + D4[d][1];
            if (inB(N, nr, nc) && cageId[nr][nc] === -1) opts.push([nr, nc]);
          }
          if (!opts.length) break;
          var pk = opts[rnd(opts.length)];
          cageId[pk[0]][pk[1]] = id;
          cells.push(pk);
        }
        cells.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
        var nums = cells.map(function (pt) { return sol[pt[0]][pt[1]]; });
        var op = '', target = nums[0];
        if (cells.length === 2) {
          var mx = Math.max(nums[0], nums[1]), mn = Math.min(nums[0], nums[1]);
          var roll = rnd(10);
          if (mx % mn === 0 && roll < 3) { op = '÷'; target = mx / mn; }
          else if (roll < 6) { op = '−'; target = mx - mn; }
          else if (roll < 8) { op = '×'; target = mx * mn; }
          else { op = '+'; target = mx + mn; }
        } else if (cells.length === 3) {
          var prod = nums[0] * nums[1] * nums[2];
          if (prod <= 60 && rnd(10) < 4) { op = '×'; target = prod; }
          else { op = '+'; target = nums[0] + nums[1] + nums[2]; }
        }
        cages.push({ cells: cells, op: op, target: target });
      }

      var vals = makeGrid(N, N, 0), sel = [0, 0], undo = [], hints = 0, t0 = Date.now(), won = false;
      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span>Размер: <b>' + N + '×' + N + '</b></span><span>Время: <b id="keTime">0 с</b></span><span>Подск.: <b id="keHint">0</b></span></div>' +
          '<div class="pp-grid" id="keGrid" style="grid-template-columns:repeat(' + N + ',1fr);grid-template-rows:repeat(' + N + ',1fr);gap:0"></div>' +
          '<div class="pp-numpad" id="kePad" style="grid-template-columns:repeat(' + (N + 1) + ',1fr)"></div>' +
          '<div class="mini-actions"><button type="button" class="mini-act" id="keUndo">' + ICONS.undo + 'Отмена</button><button type="button" class="mini-act" id="keHBtn">' + ICONS.hint + 'Подсказка</button><button type="button" class="mini-act" id="keNew">Новое поле</button></div>' +
          '<div class="pk-note">Цифры 1–' + N + ' без повторов в строках и столбцах. Соблюдайте цели блоков (+, −, ×, ÷).</div>' +
        '</div>';

      var gridEl = $('#keGrid'), padEl = $('#kePad'), timeEl = $('#keTime'), hintEl = $('#keHint');
      var padHtml = '';
      for (var d = 1; d <= N; d++) padHtml += '<button type="button" data-d="' + d + '">' + d + '</button>';
      padHtml += '<button type="button" data-d="0">×</button>';
      padEl.innerHTML = padHtml;

      var cellEls = makeGrid(N, N, null), lblEls = [];
      for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
        var cid = cageId[r2][c2], cg = cages[cid];
        var isAnchor = cg.cells[0][0] === r2 && cg.cells[0][1] === c2;
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'pp-cell';
        b.style.borderRadius = '0';
        b.style.borderTopWidth = (!inB(N, r2 - 1, c2) || cageId[r2 - 1][c2] !== cid) ? '2.5px' : '1px';
        b.style.borderBottomWidth = (!inB(N, r2 + 1, c2) || cageId[r2 + 1][c2] !== cid) ? '2.5px' : '1px';
        b.style.borderLeftWidth = (!inB(N, r2, c2 - 1) || cageId[r2][c2 - 1] !== cid) ? '2.5px' : '1px';
        b.style.borderRightWidth = (!inB(N, r2, c2 + 1) || cageId[r2][c2 + 1] !== cid) ? '2.5px' : '1px';
        b.style.borderTopColor = (!inB(N, r2 - 1, c2) || cageId[r2 - 1][c2] !== cid) ? 'var(--strong)' : 'var(--border)';
        b.style.borderBottomColor = (!inB(N, r2 + 1, c2) || cageId[r2 + 1][c2] !== cid) ? 'var(--strong)' : 'var(--border)';
        b.style.borderLeftColor = (!inB(N, r2, c2 - 1) || cageId[r2][c2 - 1] !== cid) ? 'var(--strong)' : 'var(--border)';
        b.style.borderRightColor = (!inB(N, r2, c2 + 1) || cageId[r2][c2 + 1] !== cid) ? 'var(--strong)' : 'var(--border)';
        if (isAnchor) {
          var lbl = document.createElement('span');
          lbl.className = 'pp-kk-lbl';
          lbl.textContent = cg.target + cg.op;
          b.appendChild(lbl);
          lblEls[cid] = lbl;
        }
        var sp = document.createElement('span');
        sp.className = 'pp-kk-val';
        b.appendChild(sp);
        (function (rr, cc) {
          b.addEventListener('click', function () {
            if (won) return;
            sel = [rr, cc]; sfx('tap'); haptic(3); refresh();
          });
        })(r2, c2);
        gridEl.appendChild(b);
        cellEls[r2][c2] = { btn: b, val: sp };
      }

      function cageOk(cg) {
        var ns = cg.cells.map(function (pt) { return vals[pt[0]][pt[1]]; });
        if (cg.op === '') return ns[0] === cg.target;
        if (cg.op === '+') return ns.reduce(function (a, b) { return a + b; }, 0) === cg.target;
        if (cg.op === '×') return ns.reduce(function (a, b) { return a * b; }, 1) === cg.target;
        var mx = Math.max(ns[0], ns[1]), mn = Math.min(ns[0], ns[1]);
        if (cg.op === '−') return mx - mn === cg.target;
        if (cg.op === '÷') return mn > 0 && mx / mn === cg.target;
        return false;
      }

      function refresh() {
        var bad = makeGrid(N, N, false), full = true, anyBad = false;
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var v = vals[r][c];
          if (!v) { full = false; continue; }
          for (var k = 0; k < N; k++) {
            if (k !== c && vals[r][k] === v) { bad[r][c] = bad[r][k] = true; anyBad = true; }
            if (k !== r && vals[k][c] === v) { bad[r][c] = bad[k][c] = true; anyBad = true; }
          }
        }
        for (var ci = 0; ci < cages.length; ci++) {
          var cg = cages[ci], cFull = cg.cells.every(function (pt) { return vals[pt[0]][pt[1]] > 0; });
          if (cFull) {
            var ok = cageOk(cg);
            if (!ok) { anyBad = true; cg.cells.forEach(function (pt) { bad[pt[0]][pt[1]] = true; }); }
            if (lblEls[ci]) lblEls[ci].className = 'pp-kk-lbl ' + (ok ? 'ok' : 'bad');
          } else if (lblEls[ci]) lblEls[ci].className = 'pp-kk-lbl';
        }
        for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
          var o = cellEls[r2][c2];
          o.val.textContent = vals[r2][c2] ? String(vals[r2][c2]) : '';
          o.btn.className = 'pp-cell' +
            (sel && sel[0] === r2 && sel[1] === c2 ? ' sel' : '') +
            (bad[r2][c2] ? ' bad' : (full && !anyBad ? ' ok' : ''));
        }
        if (full && !anyBad && !won) {
          won = true;
          var sec = fmtSec((Date.now() - t0) / 1000);
          bag.clear();
          bag.after(function () {
            gameFinish({
              icon: 'calc', score: sec, numScore: sec, unit: 'с', won: true, mode: N + '×' + N,
              rank: sec <= 45 ? 'мастер КенКен' : sec <= 90 ? 'отлично' : 'решено',
              stats: 'Размер ' + N + '×' + N + ' • подсказок: ' + hints,
              share: 'КенКен (' + N + '×' + N + '): ' + sec + ' с',
              again: play
            });
          }, 300);
        }
      }
      function setVal(d) {
        if (!sel || won) return;
        var r = sel[0], c = sel[1];
        if (vals[r][c] === d) return;
        undo.push([r, c, vals[r][c]]); vals[r][c] = d;
        sfx(d ? 'tap' : 'good', d); haptic(4); refresh();
      }
      padEl.addEventListener('click', function (e) {
        var b = e.target.closest('button[data-d]');
        if (b) setVal(parseInt(b.dataset.d, 10));
      });
      $('#keUndo').onclick = function () {
        if (!undo.length || won) return;
        var u = undo.pop(); vals[u[0]][u[1]] = u[2]; sel = [u[0], u[1]]; sfx('tap'); refresh();
      };
      $('#keNew').onclick = play;
      $('#keHBtn').onclick = function () {
        if (won) return;
        var cands = [];
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) if (vals[r][c] !== sol[r][c]) cands.push([r, c]);
        if (!cands.length) return;
        var pk = cands[rnd(cands.length)];
        undo.push([pk[0], pk[1], vals[pk[0]][pk[1]]]);
        vals[pk[0]][pk[1]] = sol[pk[0]][pk[1]]; sel = pk; hints++; hintEl.textContent = String(hints); sfx('good'); refresh();
      };
      bag.every(function () { if (!won && timeEl) timeEl.textContent = Math.floor((Date.now() - t0) / 1000) + ' с'; }, 500);
      unKey = bindKey(function (e) {
        if (!gameAlive || won) return;
        if (e.key >= '1' && e.key <= String(N)) setVal(parseInt(e.key, 10));
        else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') setVal(0);
      });
      gameCleanup = function () { bag.clear(); if (unKey) { unKey(); unKey = null; } };
      refresh();
    }
    gameLobby('calc', 'КенКен', 'Арифметическая головоломка: заполните поле цифрами 1–N без повторов в линиях так, чтобы каждый выделенный блок давал целевой результат.', 'Играть', play, {
      modes: [{ id: 4, label: '4×4' }, { id: 5, label: '5×5' }],
      current: mode,
      onMode: function (m) { mode = m; }
    });
  }

  /* ============================================================
     9. TENTS & TREES (6x6, bipartite matching verification)
     ============================================================ */
  function startTents() {
    ensureCss();
    var bag = timerBag();

    var TREE_SVG = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M12 2L5 12h4l-3 6h12l-3-6h4z" fill="var(--ok)"/><rect x="10.5" y="18" width="3" height="4" fill="#7c5c3e"/></svg>';
    var TENT_SVG = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M12 4L3 19h18z" fill="var(--accent)" stroke="var(--strong)" stroke-width="1.3" stroke-linejoin="round"/><path d="M12 11l-3 8h6z" fill="var(--bg)"/></svg>';
    var GRASS_SVG = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M7 17c0-3 1-5 2-7M12 17V8M17 17c0-3-1-5-2-7" fill="none" stroke="var(--muted)" stroke-width="2" stroke-linecap="round"/></svg>';

    function genTents(N) {
      for (var attempt = 0; attempt < 200; attempt++) {
        var tents = [], trees = [], occ = makeGrid(N, N, 0); // 1 tent, 2 tree
        var tgt = 6 + rnd(2);
        var coords = [];
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) coords.push([r, c]);
        shuffleArr(coords);
        for (var i = 0; i < coords.length && tents.length < tgt; i++) {
          var tr = coords[i][0], tc = coords[i][1];
          if (occ[tr][tc]) continue;
          var near = false;
          for (var d = 0; d < 8; d++) {
            var nr = tr + D8[d][0], nc = tc + D8[d][1];
            if (inB(N, nr, nc) && occ[nr][nc] === 1) { near = true; break; }
          }
          if (near) continue;
          var freeT = [];
          for (var d2 = 0; d2 < 4; d2++) {
            var ar = tr + D4[d2][0], ac = tc + D4[d2][1];
            if (inB(N, ar, ac) && occ[ar][ac] === 0) freeT.push([ar, ac]);
          }
          if (!freeT.length) continue;
          var tp = freeT[rnd(freeT.length)];
          occ[tr][tc] = 1; occ[tp[0]][tp[1]] = 2;
          tents.push([tr, tc]); trees.push(tp);
        }
        if (tents.length >= 6) {
          var rowC = [], colC = [];
          for (var k = 0; k < N; k++) { rowC.push(0); colC.push(0); }
          tents.forEach(function (t) { rowC[t[0]]++; colC[t[1]]++; });
          return { tents: tents, trees: trees, rowC: rowC, colC: colC };
        }
      }
      return { tents: [[0,0],[0,3],[2,1],[2,5],[4,0],[4,3]], trees: [[0,1],[1,3],[2,0],[2,4],[4,1],[5,3]], rowC: [2,0,2,0,2,0], colC: [2,1,0,2,0,1] };
    }

    function hasPerfectMatching(trees, tents) {
      if (trees.length !== tents.length) return false;
      var m = trees.length, matchT = [];
      for (var i = 0; i < m; i++) matchT.push(-1);
      function adj(ti, pi) {
        return Math.abs(trees[ti][0] - tents[pi][0]) + Math.abs(trees[ti][1] - tents[pi][1]) === 1;
      }
      function dfs(u, seen) {
        for (var v = 0; v < m; v++) {
          if (!seen[v] && adj(u, v)) {
            seen[v] = true;
            if (matchT[v] === -1 || dfs(matchT[v], seen)) { matchT[v] = u; return true; }
          }
        }
        return false;
      }
      for (var u = 0; u < m; u++) {
        var seen = []; for (var k = 0; k < m; k++) seen.push(false);
        if (!dfs(u, seen)) return false;
      }
      return true;
    }

    function play() {
      bag.clear();
      var N = 6, data = genTents(N);
      var isTree = makeGrid(N, N, false), isSolTent = makeGrid(N, N, false);
      data.trees.forEach(function (t) { isTree[t[0]][t[1]] = true; });
      data.tents.forEach(function (t) { isSolTent[t[0]][t[1]] = true; });
      var state = makeGrid(N, N, 0); // 0 empty, 1 tent, 2 grass
      var hints = 0, t0 = Date.now(), won = false;

      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span>Палаток: <b id="teCnt">0/' + data.trees.length + '</b></span><span>Время: <b id="teTime">0 с</b></span><span>Подск.: <b id="teHint">0</b></span></div>' +
          '<div class="pp-grid" id="teGrid" style="grid-template-columns:28px repeat(6,1fr);grid-template-rows:28px repeat(6,1fr);gap:3px"></div>' +
          '<div class="mini-actions"><button type="button" class="mini-act" id="teHBtn">' + ICONS.hint + 'Подсказка</button><button type="button" class="mini-act" id="teNew">Новое поле</button></div>' +
          '<div class="pk-note" id="teNote">Тап: пусто → палатка → трава. У каждого дерева своя соседняя палатка; палатки не касаются даже по диагонали.</div>' +
        '</div>';

      var gridEl = $('#teGrid'), cntEl = $('#teCnt'), timeEl = $('#teTime'), hintEl = $('#teHint'), noteEl = $('#teNote');
      var cellEls = makeGrid(N, N, null), rClue = [], cClue = [];
      gridEl.appendChild(document.createElement('div'));
      for (var hc = 0; hc < N; hc++) {
        var ce = document.createElement('div'); ce.className = 'pp-sky-clue'; ce.textContent = String(data.colC[hc]);
        gridEl.appendChild(ce); cClue.push(ce);
      }
      for (var r = 0; r < N; r++) {
        var re = document.createElement('div'); re.className = 'pp-sky-clue'; re.textContent = String(data.rowC[r]);
        gridEl.appendChild(re); rClue.push(re);
        for (var c = 0; c < N; c++) {
          if (isTree[r][c]) {
            var td = document.createElement('div'); td.className = 'pp-cell fixed'; td.innerHTML = TREE_SVG;
            gridEl.appendChild(td); cellEls[r][c] = td;
          } else {
            var bt = document.createElement('button'); bt.type = 'button'; bt.className = 'pp-cell';
            (function (r0, c0) {
              bt.addEventListener('click', function () {
                if (won) return;
                state[r0][c0] = (state[r0][c0] + 1) % 3;
                sfx('tap', state[r0][c0]); haptic(4); refresh();
              });
            })(r, c);
            gridEl.appendChild(bt); cellEls[r][c] = bt;
          }
        }
      }

      function refresh() {
        var tents = [], bad = makeGrid(N, N, false), touchBad = false;
        var rCnt = [0, 0, 0, 0, 0, 0], cCnt = [0, 0, 0, 0, 0, 0];
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          if (state[r][c] === 1) {
            tents.push([r, c]); rCnt[r]++; cCnt[c]++;
            for (var d = 0; d < 8; d++) {
              var nr = r + D8[d][0], nc = c + D8[d][1];
              if (inB(N, nr, nc) && state[nr][nc] === 1) { bad[r][c] = bad[nr][nc] = true; touchBad = true; }
            }
          }
        }
        cntEl.textContent = tents.length + '/' + data.trees.length;
        var countsOk = true;
        for (var k = 0; k < N; k++) {
          rClue[k].className = 'pp-sky-clue ' + (rCnt[k] === data.rowC[k] ? 'ok' : (rCnt[k] > data.rowC[k] ? 'bad' : ''));
          cClue[k].className = 'pp-sky-clue ' + (cCnt[k] === data.colC[k] ? 'ok' : (cCnt[k] > data.colC[k] ? 'bad' : ''));
          if (rCnt[k] !== data.rowC[k] || cCnt[k] !== data.colC[k]) countsOk = false;
        }
        for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
          if (isTree[r2][c2]) continue;
          var el = cellEls[r2][c2], s = state[r2][c2];
          el.innerHTML = s === 1 ? TENT_SVG : (s === 2 ? GRASS_SVG : '');
          el.className = 'pp-cell' + (bad[r2][c2] ? ' bad' : '');
        }
        if (touchBad) noteEl.textContent = 'Палатки не могут касаться друг друга даже по диагонали!';
        else if (countsOk && !won) {
          if (hasPerfectMatching(data.trees, tents)) {
            won = true;
            var sec = fmtSec((Date.now() - t0) / 1000);
            bag.clear();
            noteEl.textContent = 'Лагерь разбит верно!';
            bag.after(function () {
              gameFinish({
                icon: 'eco', score: sec, numScore: sec, unit: 'с', won: true, mode: '6×6',
                rank: sec <= 45 ? 'рейнджер' : sec <= 90 ? 'отлично' : 'решено',
                stats: 'Палаток: ' + tents.length + ' • подсказок: ' + hints,
                share: 'Палатки (6×6): ' + sec + ' с',
                again: play
              });
            }, 300);
          } else {
            noteEl.textContent = 'Числа совпали, но не каждой палатке нашлось своё дерево.';
          }
        } else {
          noteEl.textContent = 'Тап: пусто → палатка → трава.';
        }
      }
      $('#teNew').onclick = play;
      $('#teHBtn').onclick = function () {
        if (won) return;
        var cands = [];
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          if (isTree[r][c]) continue;
          if (isSolTent[r][c] && state[r][c] !== 1) cands.push([r, c, 1]);
          else if (!isSolTent[r][c] && state[r][c] === 1) cands.push([r, c, 2]);
        }
        if (!cands.length) return;
        var pk = cands[rnd(cands.length)];
        state[pk[0]][pk[1]] = pk[2]; hints++; hintEl.textContent = String(hints); sfx('good'); refresh();
      };
      bag.every(function () { if (!won && timeEl) timeEl.textContent = Math.floor((Date.now() - t0) / 1000) + ' с'; }, 500);
      gameCleanup = function () { bag.clear(); };
      refresh();
    }
    gameLobby('eco', 'Палатки', 'Поставьте по одной палатке рядом с каждым деревом (по вертикали или горизонтали). Палатки не касаются друг друга даже по диагонали.', 'Играть', play);
  }

  /* ============================================================
     10. NURIKABE 5x5 (10 verified unique puzzles)
     ============================================================ */
  function startNurikabe() {
    ensureCss();
    var bag = timerBag();
    var lvl = 0;

    function play(idx) {
      bag.clear();
      lvl = (idx + NURIKABE_DATA.length) % NURIKABE_DATA.length;
      var p = NURIKABE_DATA[lvl], N = 5;
      var state = makeGrid(N, N, 0); // 0 empty, 1 sea, 2 island dot
      var hints = 0, t0 = Date.now(), won = false;

      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pp-lvl"><button type="button" id="nuPrev" aria-label="Предыдущий">‹</button><span>Острова ' + (lvl + 1) + ' / ' + NURIKABE_DATA.length + ' (5×5)</span><button type="button" id="nuNext" aria-label="Следующий">›</button></div>' +
          '<div class="pk-hud"><span>Время: <b id="nuTime">0 с</b></span><span>Подск.: <b id="nuHint">0</b></span></div>' +
          '<div class="pp-grid" id="nuGrid" style="grid-template-columns:repeat(5,1fr);grid-template-rows:repeat(5,1fr)"></div>' +
          '<div class="mini-actions"><button type="button" class="mini-act" id="nuHBtn">' + ICONS.hint + 'Подсказка</button><button type="button" class="mini-act" id="nuReset">Сброс</button></div>' +
          '<div class="pk-note" id="nuNote">Тап: пусто → море → точка. Число = размер острова. Море связно и без квадратов 2×2.</div>' +
        '</div>';

      var gridEl = $('#nuGrid'), timeEl = $('#nuTime'), hintEl = $('#nuHint'), noteEl = $('#nuNote');
      var cellEls = makeGrid(N, N, null);
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
        if (p.clues[r][c] > 0) {
          var fd = document.createElement('div'); fd.className = 'pp-cell fixed'; fd.textContent = String(p.clues[r][c]);
          gridEl.appendChild(fd); cellEls[r][c] = fd;
        } else {
          var bt = document.createElement('button'); bt.type = 'button'; bt.className = 'pp-cell';
          (function (rr, cc) {
            bt.addEventListener('click', function () {
              if (won) return;
              state[rr][cc] = (state[rr][cc] + 1) % 3;
              sfx('tap', state[rr][cc]); haptic(4); refresh();
            });
          })(r, c);
          gridEl.appendChild(bt); cellEls[r][c] = bt;
        }
      }

      function validateFull() {
        // 2x2 sea check
        for (var r = 0; r < N - 1; r++) for (var c = 0; c < N - 1; c++) {
          if (state[r][c] === 1 && state[r + 1][c] === 1 && state[r][c + 1] === 1 && state[r + 1][c + 1] === 1) return { ok: false, msg: 'Запрещён квадрат 2×2 из моря.' };
        }
        // Single connected sea
        var seaCnt = 0;
        for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) if (state[r2][c2] === 1) seaCnt++;
        if (seaCnt === 0) return { ok: false, msg: '' };
        if (!checkSingleComp(state, function (v) { return v === 1; })) return { ok: false, msg: 'Море должно быть единой областью.' };
        // Islands check (non-sea cells)
        var vis = makeGrid(N, N, false), seenClues = 0, totalClues = 0;
        for (var rr = 0; rr < N; rr++) for (var cc = 0; cc < N; cc++) if (p.clues[rr][cc] > 0) totalClues++;
        for (var r3 = 0; r3 < N; r3++) for (var c3 = 0; c3 < N; c3++) {
          if (state[r3][c3] !== 1 && !vis[r3][c3]) {
            var q = [[r3, c3]], area = 0, clCnt = 0, clVal = 0; vis[r3][c3] = true;
            while (q.length) {
              var u = q.shift(); area++;
              if (p.clues[u[0]][u[1]] > 0) { clCnt++; clVal = p.clues[u[0]][u[1]]; seenClues++; }
              for (var d = 0; d < 4; d++) {
                var nr = u[0] + D4[d][0], nc = u[1] + D4[d][1];
                if (inB(N, nr, nc) && !vis[nr][nc] && state[nr][nc] !== 1) { vis[nr][nc] = true; q.push([nr, nc]); }
              }
            }
            if (clCnt !== 1 || area !== clVal) return { ok: false, msg: '' };
          }
        }
        return { ok: seenClues === totalClues, msg: '' };
      }

      function refresh() {
        var sqBad = makeGrid(N, N, false);
        for (var r = 0; r < N - 1; r++) for (var c = 0; c < N - 1; c++) {
          if (state[r][c] === 1 && state[r + 1][c] === 1 && state[r][c + 1] === 1 && state[r + 1][c + 1] === 1) {
            sqBad[r][c] = sqBad[r + 1][c] = sqBad[r][c + 1] = sqBad[r + 1][c + 1] = true;
          }
        }
        for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
          if (p.clues[r2][c2] > 0) continue;
          var el = cellEls[r2][c2], s = state[r2][c2];
          el.innerHTML = s === 2 ? '<span class="pp-dot-mark"></span>' : '';
          el.className = 'pp-cell' + (s === 1 ? ' shaded' : '') + (sqBad[r2][c2] ? ' bad' : '');
        }
        var res = validateFull();
        if (res.msg) noteEl.textContent = res.msg;
        else noteEl.textContent = 'Тап: пусто → море → точка. Число = размер острова.';
        if (res.ok && !won) {
          won = true;
          var sec = fmtSec((Date.now() - t0) / 1000);
          bag.clear();
          bag.after(function () {
            gameFinish({
              icon: 'terrain', score: sec, numScore: sec, unit: 'с', won: true,
              mode: 'ур. ' + (lvl + 1),
              rank: sec <= 45 ? 'картограф' : sec <= 90 ? 'отлично' : 'решено',
              stats: 'Уровень ' + (lvl + 1) + ' • подсказок: ' + hints,
              share: 'Острова (ур. ' + (lvl + 1) + '): ' + sec + ' с',
              againLabel: 'Следующий уровень',
              again: function () { play(lvl + 1); }
            });
          }, 300);
        }
      }
      $('#nuPrev').onclick = function () { play(lvl - 1); };
      $('#nuNext').onclick = function () { play(lvl + 1); };
      $('#nuReset').onclick = function () { play(lvl); };
      $('#nuHBtn').onclick = function () {
        if (won) return;
        var cands = [];
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          if (p.clues[r][c] > 0) continue;
          var want = p.sol[r][c] === 1 ? 1 : 2;
          if ((p.sol[r][c] === 1 && state[r][c] !== 1) || (p.sol[r][c] === 0 && state[r][c] !== 2)) cands.push([r, c, want]);
        }
        if (!cands.length) return;
        var pk = cands[rnd(cands.length)];
        state[pk[0]][pk[1]] = pk[2]; hints++; hintEl.textContent = String(hints); sfx('good'); refresh();
      };
      bag.every(function () { if (!won && timeEl) timeEl.textContent = Math.floor((Date.now() - t0) / 1000) + ' с'; }, 500);
      gameCleanup = function () { bag.clear(); };
      refresh();
    }
    gameLobby('terrain', 'Острова', 'Нурикабе 5×5: разделите море и острова. Каждая цифра задаёт площадь своего острова. Море связно и без квадратов 2×2.', 'Играть', function () { play(0); });
  }

  /* ============================================================
     11. SKYSCRAPERS (4x4 & 5x5)
     ============================================================ */
  function startSkyscrapers() {
    ensureCss();
    var bag = timerBag();
    var mode = 4;
    var unKey = null;

    function play() {
      bag.clear();
      if (unKey) { unKey(); unKey = null; }
      var N = mode, sol = genLatin(N);
      var top = [], bot = [], left = [], right = [];
      for (var i = 0; i < N; i++) {
        var col = [], row = sol[i].slice();
        for (var r = 0; r < N; r++) col.push(sol[r][i]);
        top.push(countVisible(col));
        bot.push(countVisible(col.slice().reverse()));
        left.push(countVisible(row));
        right.push(countVisible(row.slice().reverse()));
      }
      var fixed = makeGrid(N, N, false), vals = makeGrid(N, N, 0);
      var all = [];
      for (var rr = 0; rr < N; rr++) for (var cc = 0; cc < N; cc++) all.push([rr, cc]);
      shuffleArr(all);
      var gCnt = N === 4 ? 2 : 4;
      for (var gi = 0; gi < gCnt; gi++) {
        fixed[all[gi][0]][all[gi][1]] = true;
        vals[all[gi][0]][all[gi][1]] = sol[all[gi][0]][all[gi][1]];
      }

      var sel = null, undo = [], hints = 0, t0 = Date.now(), won = false;
      var tpl = '26px repeat(' + N + ',1fr) 26px';
      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span>Размер: <b>' + N + '×' + N + '</b></span><span>Время: <b id="skTime">0 с</b></span><span>Подск.: <b id="skHint">0</b></span></div>' +
          '<div class="pp-grid" id="skGrid" style="grid-template-columns:' + tpl + ';grid-template-rows:' + tpl + ';gap:3px"></div>' +
          '<div class="pp-numpad" id="skPad" style="grid-template-columns:repeat(' + (N + 1) + ',1fr)"></div>' +
          '<div class="mini-actions"><button type="button" class="mini-act" id="skUndo">' + ICONS.undo + 'Отмена</button><button type="button" class="mini-act" id="skHBtn">' + ICONS.hint + 'Подсказка</button><button type="button" class="mini-act" id="skNew">Новое поле</button></div>' +
          '<div class="pk-note">Числа по краям показывают, сколько башен видно с этой стороны. Высокие загораживают низкие.</div>' +
        '</div>';

      var gridEl = $('#skGrid'), padEl = $('#skPad'), timeEl = $('#skTime'), hintEl = $('#skHint');
      var padHtml = '';
      for (var d = 1; d <= N; d++) padHtml += '<button type="button" data-d="' + d + '">' + d + '</button>';
      padHtml += '<button type="button" data-d="0">×</button>';
      padEl.innerHTML = padHtml;

      var cellEls = makeGrid(N, N, null), cT = [], cB = [], cL = [], cR = [];
      gridEl.appendChild(document.createElement('div'));
      for (var ti = 0; ti < N; ti++) { var te = document.createElement('div'); te.className = 'pp-sky-clue'; te.textContent = String(top[ti]); gridEl.appendChild(te); cT.push(te); }
      gridEl.appendChild(document.createElement('div'));
      for (var r2 = 0; r2 < N; r2++) {
        var le = document.createElement('div'); le.className = 'pp-sky-clue'; le.textContent = String(left[r2]); gridEl.appendChild(le); cL.push(le);
        for (var c2 = 0; c2 < N; c2++) {
          var bt = document.createElement('button'); bt.type = 'button'; bt.className = 'pp-cell';
          (function (r0, c0) {
            bt.addEventListener('click', function () {
              if (won || fixed[r0][c0]) return;
              sel = [r0, c0]; sfx('tap'); haptic(3); refresh();
            });
          })(r2, c2);
          gridEl.appendChild(bt); cellEls[r2][c2] = bt;
          if (!fixed[r2][c2] && !sel) sel = [r2, c2];
        }
        var re = document.createElement('div'); re.className = 'pp-sky-clue'; re.textContent = String(right[r2]); gridEl.appendChild(re); cR.push(re);
      }
      gridEl.appendChild(document.createElement('div'));
      for (var bi = 0; bi < N; bi++) { var be = document.createElement('div'); be.className = 'pp-sky-clue'; be.textContent = String(bot[bi]); gridEl.appendChild(be); cB.push(be); }
      gridEl.appendChild(document.createElement('div'));

      function refresh() {
        var bad = makeGrid(N, N, false), full = true, anyBad = false;
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var v = vals[r][c];
          if (!v) { full = false; continue; }
          for (var k = 0; k < N; k++) {
            if (k !== c && vals[r][k] === v) { bad[r][c] = bad[r][k] = true; anyBad = true; }
            if (k !== r && vals[k][c] === v) { bad[r][c] = bad[k][c] = true; anyBad = true; }
          }
        }
        for (var i = 0; i < N; i++) {
          var row = vals[i], rFull = row.every(function (x) { return x > 0; });
          if (rFull) {
            var okL = countVisible(row) === left[i], okR = countVisible(row.slice().reverse()) === right[i];
            cL[i].className = 'pp-sky-clue ' + (okL ? 'ok' : 'bad');
            cR[i].className = 'pp-sky-clue ' + (okR ? 'ok' : 'bad');
            if (!okL || !okR) anyBad = true;
          } else { cL[i].className = 'pp-sky-clue'; cR[i].className = 'pp-sky-clue'; }
          var col = [];
          for (var rr = 0; rr < N; rr++) col.push(vals[rr][i]);
          var cFull = col.every(function (x) { return x > 0; });
          if (cFull) {
            var okT = countVisible(col) === top[i], okB = countVisible(col.slice().reverse()) === bot[i];
            cT[i].className = 'pp-sky-clue ' + (okT ? 'ok' : 'bad');
            cB[i].className = 'pp-sky-clue ' + (okB ? 'ok' : 'bad');
            if (!okT || !okB) anyBad = true;
          } else { cT[i].className = 'pp-sky-clue'; cB[i].className = 'pp-sky-clue'; }
        }
        for (var r3 = 0; r3 < N; r3++) for (var c3 = 0; c3 < N; c3++) {
          var el = cellEls[r3][c3];
          el.textContent = vals[r3][c3] ? String(vals[r3][c3]) : '';
          el.className = 'pp-cell' + (fixed[r3][c3] ? ' fixed' : '') + (sel && sel[0] === r3 && sel[1] === c3 ? ' sel' : '') + (bad[r3][c3] ? ' bad' : (full && !anyBad ? ' ok' : ''));
        }
        if (full && !anyBad && !won) {
          won = true;
          var sec = fmtSec((Date.now() - t0) / 1000);
          bag.clear();
          bag.after(function () {
            gameFinish({
              icon: 'layers', score: sec, numScore: sec, unit: 'с', won: true, mode: N + '×' + N,
              rank: sec <= 35 ? 'архитектор' : sec <= 75 ? 'отлично' : 'построено',
              stats: 'Размер ' + N + '×' + N + ' • подсказок: ' + hints,
              share: 'Небоскрёбы (' + N + '×' + N + '): ' + sec + ' с',
              again: play
            });
          }, 300);
        }
      }
      function setVal(d) {
        if (!sel || won || fixed[sel[0]][sel[1]]) return;
        var r = sel[0], c = sel[1];
        if (vals[r][c] === d) return;
        undo.push([r, c, vals[r][c]]); vals[r][c] = d;
        sfx(d ? 'tap' : 'good', d); haptic(4); refresh();
      }
      padEl.addEventListener('click', function (e) {
        var b = e.target.closest('button[data-d]');
        if (b) setVal(parseInt(b.dataset.d, 10));
      });
      $('#skUndo').onclick = function () {
        if (!undo.length || won) return;
        var u = undo.pop(); vals[u[0]][u[1]] = u[2]; sel = [u[0], u[1]]; sfx('tap'); refresh();
      };
      $('#skNew').onclick = play;
      $('#skHBtn').onclick = function () {
        if (won) return;
        var cands = [];
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) if (!fixed[r][c] && vals[r][c] !== sol[r][c]) cands.push([r, c]);
        if (!cands.length) return;
        var pk = cands[rnd(cands.length)];
        undo.push([pk[0], pk[1], vals[pk[0]][pk[1]]]);
        vals[pk[0]][pk[1]] = sol[pk[0]][pk[1]]; sel = pk; hints++; hintEl.textContent = String(hints); sfx('good'); refresh();
      };
      bag.every(function () { if (!won && timeEl) timeEl.textContent = Math.floor((Date.now() - t0) / 1000) + ' с'; }, 500);
      unKey = bindKey(function (e) {
        if (!gameAlive || won) return;
        if (e.key >= '1' && e.key <= String(N)) setVal(parseInt(e.key, 10));
        else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') setVal(0);
      });
      gameCleanup = function () { bag.clear(); if (unKey) { unKey(); unKey = null; } };
      refresh();
    }
    gameLobby('layers', 'Небоскрёбы', 'Расставьте высоты зданий от 1 до N без повторов в строках и столбцах, ориентируясь на видимость с четырёх сторон.', 'Играть', play, {
      modes: [{ id: 4, label: '4×4' }, { id: 5, label: '5×5' }],
      current: mode,
      onMode: function (m) { mode = m; }
    });
  }

  /* ============================================================
     12. RUSH HOUR (15 verified BFS-solved 6x6 traffic puzzles)
     ============================================================ */
  function startRushHour() {
    ensureCss();
    var bag = timerBag();
    var lvl = 0;
    var COLORS = ['#3b82f6', '#f59e0b', '#ec4899', '#14b8a6', '#8b5cf6', '#f97316', '#06b6d4', '#64748b', '#ef4444', '#6366f1', '#10b981'];

    function play(idx) {
      bag.clear();
      lvl = (idx + RUSH_DATA.length) % RUSH_DATA.length;
      var p = RUSH_DATA[lvl];
      var cars = p.cars.map(function (v, i) { return { id: i, r: v[0], c: v[1], len: v[2], dir: v[3] }; });
      var moves = 0, undo = [], won = false;

      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pp-lvl"><button type="button" id="rhPrev" aria-label="Предыдущий">‹</button><span>Парковка ' + (lvl + 1) + ' / ' + RUSH_DATA.length + ' • цель ' + p.min + ' х.</span><button type="button" id="rhNext" aria-label="Следующий">›</button></div>' +
          '<div class="pk-hud"><span>Ходы: <b id="rhMoves">0</b></span><span>Минимум: <b>' + p.min + '</b></span></div>' +
          '<div class="pp-rh" id="rhBoard"><div class="pp-rh-grid" id="rhBg"></div><div class="pp-rh-exit">›</div></div>' +
          '<div class="mini-actions"><button type="button" class="mini-act" id="rhUndo">' + ICONS.undo + 'Отмена</button><button type="button" class="mini-act" id="rhReset">Сброс</button></div>' +
          '<div class="pk-note">Двигайте машины вдоль их оси, чтобы вывезти лаймовый автомобиль к выходу справа.</div>' +
        '</div>';

      var board = $('#rhBoard'), bg = $('#rhBg'), mEl = $('#rhMoves');
      for (var bi = 0; bi < 36; bi++) { var bc = document.createElement('div'); bc.className = 'pp-rh-bgcell'; bg.appendChild(bc); }

      function gridMap(skipId) {
        var b = [];
        for (var i = 0; i < 36; i++) b.push(-1);
        cars.forEach(function (car) {
          if (car.id === skipId) return;
          for (var k = 0; k < car.len; k++) {
            var idx2 = car.dir === 'h' ? car.r * 6 + car.c + k : (car.r + k) * 6 + car.c;
            b[idx2] = car.id;
          }
        });
        return b;
      }
      function boundsOf(car) {
        var b = gridMap(car.id), minP, maxP;
        if (car.dir === 'h') {
          minP = car.c; while (minP > 0 && b[car.r * 6 + minP - 1] === -1) minP--;
          maxP = car.c; while (maxP + car.len < 6 && b[car.r * 6 + maxP + car.len] === -1) maxP++;
        } else {
          minP = car.r; while (minP > 0 && b[(minP - 1) * 6 + car.c] === -1) minP--;
          maxP = car.r; while (maxP + car.len < 6 && b[(maxP + car.len) * 6 + car.c] === -1) maxP++;
        }
        return [minP, maxP];
      }

      var carEls = [];
      function placeEl(car, el) {
        el.style.left = (car.c / 6 * 100) + '%';
        el.style.top = (car.r / 6 * 100) + '%';
        el.style.width = ((car.dir === 'h' ? car.len : 1) / 6 * 100) + '%';
        el.style.height = ((car.dir === 'v' ? car.len : 1) / 6 * 100) + '%';
      }

      function checkWin() {
        if (cars[0].c === 4 && !won) {
          won = true;
          carEls[0].style.left = (4.35 / 6 * 100) + '%';
          sfx('win');
          bag.clear();
          bag.after(function () {
            gameFinish({
              icon: 'car', score: moves, numScore: moves, unit: 'ход', won: true,
              mode: 'ур. ' + (lvl + 1),
              rank: moves <= p.min ? 'идеальный выезд!' : moves <= p.min + 5 ? 'отлично' : 'свободен',
              stats: 'Уровень ' + (lvl + 1) + ' • минимум: ' + p.min + ' ходов',
              share: 'Парковка (ур. ' + (lvl + 1) + '): ' + moves + ' ходов (мин. ' + p.min + ')',
              againLabel: 'Следующий уровень',
              again: function () { play(lvl + 1); }
            });
          }, 380);
        }
      }

      cars.forEach(function (car, i) {
        var el = document.createElement('div');
        el.className = 'pp-rh-car';
        var body = document.createElement('div');
        body.className = 'pp-rh-body';
        body.style.background = i === 0 ? 'var(--accent)' : COLORS[(i - 1) % COLORS.length];
        if (i === 0) { body.style.color = 'var(--on-accent)'; body.textContent = '▶'; }
        else { body.textContent = car.dir === 'h' ? '═' : '║'; body.style.opacity = '0.94'; }
        el.appendChild(body);
        placeEl(car, el);
        board.appendChild(el);
        carEls.push(el);

        var drag = null;
        el.addEventListener('pointerdown', function (e) {
          if (won || drag) return;
          var rect = board.getBoundingClientRect();
          if (!rect.width) return;
          var cellPx = rect.width / 6;
          var bnd = boundsOf(car);
          drag = {
            pid: e.pointerId, startX: e.clientX, startY: e.clientY, cellPx: cellPx,
            orig: car.dir === 'h' ? car.c : car.r, minP: bnd[0], maxP: bnd[1], moved: false
          };
          el.classList.add('drag');
          try { if (el.setPointerCapture) el.setPointerCapture(drag.pid); } catch (err) {}
        });
        el.addEventListener('pointermove', function (e) {
          if (!drag || e.pointerId !== drag.pid) return;
          var delta = car.dir === 'h' ? (e.clientX - drag.startX) : (e.clientY - drag.startY);
          if (Math.abs(delta) > 5) drag.moved = true;
          var pFloat = Math.max(drag.minP, Math.min(drag.maxP, drag.orig + delta / drag.cellPx));
          if (car.dir === 'h') el.style.left = (pFloat / 6 * 100) + '%';
          else el.style.top = (pFloat / 6 * 100) + '%';
        });
        function finishDrag(e) {
          if (!drag || e.pointerId !== drag.pid) return;
          el.classList.remove('drag');
          try { if (el.releasePointerCapture) el.releasePointerCapture(drag.pid); } catch (err) {}
          var delta = car.dir === 'h' ? (e.clientX - drag.startX) : (e.clientY - drag.startY);
          var np = Math.round(drag.orig + delta / drag.cellPx);
          np = Math.max(drag.minP, Math.min(drag.maxP, np));
          if (!drag.moved) {
            // Simple tap slides 1 cell toward clicked half if possible
            var er = el.getBoundingClientRect();
            var rel = car.dir === 'h' ? (e.clientX - (er.left + er.width / 2)) : (e.clientY - (er.top + er.height / 2));
            if (rel >= 0 && drag.orig < drag.maxP) np = drag.orig + 1;
            else if (rel < 0 && drag.orig > drag.minP) np = drag.orig - 1;
            else if (drag.orig < drag.maxP) np = drag.orig + 1;
            else if (drag.orig > drag.minP) np = drag.orig - 1;
          }
          if (np !== drag.orig) {
            undo.push([car.id, drag.orig]);
            if (car.dir === 'h') car.c = np; else car.r = np;
            moves++; mEl.textContent = String(moves); sfx('tap', 2); haptic(4);
          }
          placeEl(car, el);
          drag = null;
          checkWin();
        }
        el.addEventListener('pointerup', finishDrag);
        el.addEventListener('pointercancel', finishDrag);
      });

      $('#rhPrev').onclick = function () { play(lvl - 1); };
      $('#rhNext').onclick = function () { play(lvl + 1); };
      $('#rhReset').onclick = function () { play(lvl); };
      $('#rhUndo').onclick = function () {
        if (!undo.length || won) return;
        var u = undo.pop(), car = cars[u[0]];
        if (car.dir === 'h') car.c = u[1]; else car.r = u[1];
        placeEl(car, carEls[u[0]]); moves = Math.max(0, moves - 1); mEl.textContent = String(moves); sfx('tap');
      };
      gameCleanup = function () { bag.clear(); };
    }
    gameLobby('car', 'Парковка', 'Раш-Аур: освободите выезд для лаймовой машины, сдвигая другие автомобили вперёд и назад. 15 проверенных уровней.', 'Играть', function () { play(0); });
  }

  /* ============================================================
     13. FLOOD-IT (10x10 / 22 moves & 12x12 / 25 moves)
     ============================================================ */
  function startFlood() {
    ensureCss();
    var bag = timerBag();
    var mode = 10;
    var COLORS = ['#e11d48', '#2563eb', '#16a34a', '#d97706', '#7c3aed', '#0891b2'];

    function play() {
      bag.clear();
      var N = mode, maxMoves = N === 10 ? 22 : 25;
      var grid = makeGrid(N, N, function () { return rnd(6); });
      var moves = 0, ended = false;

      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span>Ходы: <b id="flM">0/' + maxMoves + '</b></span><span>Залито: <b id="flP">1%</b></span></div>' +
          '<div class="pp-grid" id="flGrid" style="grid-template-columns:repeat(' + N + ',1fr);grid-template-rows:repeat(' + N + ',1fr);gap:1px;padding:4px"></div>' +
          '<div class="pp-flood-bar" id="flBar"></div>' +
          '<div class="mini-actions"><button type="button" class="mini-act" id="flNew">Новое поле</button></div>' +
          '<div class="pk-note">Заполните всё поле одним цветом от левого верхнего угла за ' + maxMoves + ' ходов.</div>' +
        '</div>';

      var gridEl = $('#flGrid'), barEl = $('#flBar'), mEl = $('#flM'), pEl = $('#flP');
      var cellEls = makeGrid(N, N, null);
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
        var b = document.createElement('button'); b.type = 'button';
        b.className = 'pp-cell pp-tile-color';
        b.style.borderRadius = '2px';
        b.style.fontSize = '12px';
        (function (r0, c0) { b.addEventListener('click', function () { flood(grid[r0][c0]); }); })(r, c);
        gridEl.appendChild(b); cellEls[r][c] = b;
      }
      var btns = [];
      for (var k = 0; k < 6; k++) {
        var fb = document.createElement('button'); fb.type = 'button';
        fb.className = 'pp-flood-btn'; fb.style.background = COLORS[k]; fb.textContent = String(k + 1);
        (function (ci) { fb.addEventListener('click', function () { flood(ci); }); })(k);
        barEl.appendChild(fb); btns.push(fb);
      }

      function countFromOrigin() {
        var col = grid[0][0], vis = makeGrid(N, N, false), q = [[0, 0]], cnt = 0; vis[0][0] = true;
        while (q.length) {
          var u = q.shift(); cnt++;
          for (var d = 0; d < 4; d++) {
            var nr = u[0] + D4[d][0], nc = u[1] + D4[d][1];
            if (inB(N, nr, nc) && !vis[nr][nc] && grid[nr][nc] === col) { vis[nr][nc] = true; q.push([nr, nc]); }
          }
        }
        return cnt;
      }

      function render() {
        var cur = grid[0][0];
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var v = grid[r][c], el = cellEls[r][c];
          el.style.background = COLORS[v];
          el.textContent = String(v + 1);
        }
        for (var i = 0; i < 6; i++) btns[i].className = 'pp-flood-btn' + (i === cur ? ' cur' : '');
        var filled = countFromOrigin(), pct = Math.round(filled / (N * N) * 100);
        mEl.textContent = moves + '/' + maxMoves;
        pEl.textContent = pct + '%';
        if (filled === N * N && !ended) {
          ended = true; bag.clear();
          bag.after(function () {
            gameFinish({
              icon: 'palette', score: 'Победа', scoreLabel: moves + ' ходов', numScore: 1, won: true,
              mode: N + '×' + N,
              rank: moves <= maxMoves - 4 ? 'мастер заливки' : 'залито!',
              stats: 'Ходов: ' + moves + ' из ' + maxMoves + ' • 100%',
              share: 'Заливка (' + N + '×' + N + '): победа за ' + moves + '/' + maxMoves + ' ходов',
              again: play
            });
          }, 300);
        } else if (moves >= maxMoves && !ended) {
          ended = true; bag.clear();
          bag.after(function () {
            gameFinish({
              icon: 'palette', score: pct + '%', numScore: 0, won: false,
              mode: N + '×' + N,
              rank: 'ходы закончились',
              stats: 'Залито ' + pct + '% поля за ' + maxMoves + ' ходов',
              share: 'Заливка (' + N + '×' + N + '): ' + pct + '%',
              again: play
            });
          }, 300);
        }
      }

      function flood(nextCol) {
        if (ended) return;
        var oldCol = grid[0][0];
        if (nextCol === oldCol) return;
        var q = [[0, 0]], vis = makeGrid(N, N, false); vis[0][0] = true;
        while (q.length) {
          var u = q.shift(); grid[u[0]][u[1]] = nextCol;
          for (var d = 0; d < 4; d++) {
            var nr = u[0] + D4[d][0], nc = u[1] + D4[d][1];
            if (inB(N, nr, nc) && !vis[nr][nc] && grid[nr][nc] === oldCol) { vis[nr][nc] = true; q.push([nr, nc]); }
          }
        }
        moves++; sfx('tap', nextCol); haptic(4); render();
      }
      $('#flNew').onclick = play;
      gameCleanup = function () { bag.clear(); };
      render();
    }
    gameLobby('palette', 'Заливка', 'Меняйте цвет области, начиная с верхнего левого угла, чтобы закрасить всё поле одним цветом за лимит ходов.', 'Играть', play, {
      modes: [{ id: 10, label: '10×10 (22 х.)' }, { id: 12, label: '12×12 (25 х.)' }],
      current: mode,
      onMode: function (m) { mode = m; }
    });
  }

  /* ============================================================
     14. SAMEGAME / КЛИК-МАНИЯ (10x10)
     ============================================================ */
  function startSameGame() {
    ensureCss();
    var bag = timerBag();
    var N = 10;
    var COLS = ['#e11d48', '#2563eb', '#16a34a', '#d97706', '#7c3aed'];
    var SYMS = ['●', '▲', '■', '◆', '★'];

    function play() {
      bag.clear();
      var grid = makeGrid(N, N, function () { return rnd(5); });
      var score = 0, selSet = {}, selList = [], undo = [], ended = false;

      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span>Очки: <b id="sgScore">0</b></span><span>Осталось: <b id="sgRem">100</b></span></div>' +
          '<div class="pp-grid" id="sgGrid" style="grid-template-columns:repeat(10,1fr);grid-template-rows:repeat(10,1fr);gap:2px;padding:4px"></div>' +
          '<div class="mini-actions"><button type="button" class="mini-act" id="sgUndo">' + ICONS.undo + 'Отмена</button><button type="button" class="mini-act" id="sgNew">Заново</button></div>' +
          '<div class="pk-note" id="sgNote">Тап по группе выделяет её и показывает очки; второй тап убирает.</div>' +
        '</div>';

      var gridEl = $('#sgGrid'), sEl = $('#sgScore'), rEl = $('#sgRem'), noteEl = $('#sgNote');
      var cellEls = makeGrid(N, N, null);
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
        var b = document.createElement('button'); b.type = 'button';
        b.className = 'pp-cell pp-tile-color'; b.style.borderRadius = '3px'; b.style.fontSize = '13px';
        (function (r0, c0) { b.addEventListener('click', function () { tap(r0, c0); }); })(r, c);
        gridEl.appendChild(b); cellEls[r][c] = b;
      }

      function groupAt(r, c) {
        var col = grid[r][c];
        if (col < 0) return [];
        var vis = makeGrid(N, N, false), q = [[r, c]], out = []; vis[r][c] = true;
        while (q.length) {
          var u = q.shift(); out.push(u);
          for (var d = 0; d < 4; d++) {
            var nr = u[0] + D4[d][0], nc = u[1] + D4[d][1];
            if (inB(N, nr, nc) && !vis[nr][nc] && grid[nr][nc] === col) { vis[nr][nc] = true; q.push([nr, nc]); }
          }
        }
        return out;
      }
      function hasMoves() {
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var v = grid[r][c]; if (v < 0) continue;
          if (c + 1 < N && grid[r][c + 1] === v) return true;
          if (r + 1 < N && grid[r + 1][c] === v) return true;
        }
        return false;
      }
      function collapse() {
        for (var c = 0; c < N; c++) {
          var wr = N - 1;
          for (var r = N - 1; r >= 0; r--) {
            if (grid[r][c] >= 0) { grid[wr][c] = grid[r][c]; if (wr !== r) grid[r][c] = -1; wr--; }
          }
        }
        var wc = 0;
        for (var c2 = 0; c2 < N; c2++) {
          if (grid[N - 1][c2] >= 0) {
            if (wc !== c2) {
              for (var r2 = 0; r2 < N; r2++) { grid[r2][wc] = grid[r2][c2]; grid[r2][c2] = -1; }
            }
            wc++;
          }
        }
      }
      function render() {
        var rem = 0;
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var v = grid[r][c], el = cellEls[r][c];
          if (v < 0) {
            el.style.background = 'transparent'; el.style.borderColor = 'transparent'; el.textContent = ''; el.className = 'pp-cell';
          } else {
            rem++;
            el.style.background = COLS[v]; el.style.borderColor = 'rgba(0,0,0,.18)';
            el.textContent = SYMS[v];
            el.className = 'pp-cell pp-tile-color' + (selSet[r + ',' + c] ? ' pp-sg-sel' : '');
          }
        }
        sEl.textContent = String(score); rEl.textContent = String(rem);
        if (!hasMoves() && !ended) {
          ended = true;
          if (rem === 0) { score += 200; sEl.textContent = String(score); }
          bag.clear();
          bag.after(function () {
            gameFinish({
              icon: 'block', score: score, numScore: score, unit: 'очк', won: score >= 250,
              rank: score >= 1400 ? 'легенда' : score >= 700 ? 'отлично' : rem === 0 ? 'чистое поле!' : 'финиш',
              stats: rem === 0 ? 'Поле очищено! Бонус +200' : 'Осталось блоков: ' + rem,
              share: 'Клик-мания: ' + score + ' очков',
              again: play
            });
          }, 400);
        }
      }
      function tap(r, c) {
        if (ended || grid[r][c] < 0) return;
        if (selSet[r + ',' + c] && selList.length >= 2) {
          undo.push({ grid: cloneGrid(grid), score: score });
          var n = selList.length, pts = n * (n - 1);
          selList.forEach(function (pt) { grid[pt[0]][pt[1]] = -1; });
          score += pts; selSet = {}; selList = [];
          collapse();
          noteEl.textContent = '+' + pts + ' очков (' + n + ' шт.)';
          sfx('clear', Math.min(10, n)); haptic(6); render();
        } else {
          var grp = groupAt(r, c);
          selSet = {}; selList = [];
          if (grp.length >= 2) {
            selList = grp;
            grp.forEach(function (pt) { selSet[pt[0] + ',' + pt[1]] = true; });
            noteEl.textContent = 'Группа ' + grp.length + ' шт. → +' + (grp.length * (grp.length - 1)) + ' очк. Нажмите ещё раз.';
            sfx('tap'); haptic(3);
          } else {
            noteEl.textContent = 'Нужна группа минимум из 2 одинаковых блоков.';
          }
          render();
        }
      }
      $('#sgNew').onclick = play;
      $('#sgUndo').onclick = function () {
        if (!undo.length || ended) return;
        var u = undo.pop(); grid = u.grid; score = u.score; selSet = {}; selList = []; sfx('tap'); render();
      };
      gameCleanup = function () { bag.clear(); };
      render();
    }
    gameLobby('block', 'Клик-мания', 'SameGame 10×10: убирайте группы из 2+ одинаковых блоков за n×(n−1) очков. Полная очистка даёт бонус +200.', 'Играть', play);
  }

  /* ============================================================
     15. MATCH-3 / ТРИ В РЯД (8x8 gem swapper, 25 moves)
     ============================================================ */
  function startMatch3() {
    ensureCss();
    var bag = timerBag();
    var N = 8;
    var COLS = ['#e11d48', '#2563eb', '#16a34a', '#d97706', '#7c3aed'];
    var SYMS = ['●', '▲', '■', '◆', '★'];

    function findMatches(g) {
      var hits = makeGrid(N, N, false), clearRows = {}, clearCols = {}, any = false;
      for (var r = 0; r < N; r++) {
        var run = 1;
        for (var c = 1; c <= N; c++) {
          if (c < N && g[r][c] >= 0 && g[r][c] === g[r][c - 1]) run++;
          else {
            if (run >= 3) {
              any = true;
              for (var k = c - run; k < c; k++) hits[r][k] = true;
              if (run >= 4) clearRows[r] = true;
            }
            run = 1;
          }
        }
      }
      for (var c2 = 0; c2 < N; c2++) {
        var run2 = 1;
        for (var r2 = 1; r2 <= N; r2++) {
          if (r2 < N && g[r2][c2] >= 0 && g[r2][c2] === g[r2 - 1][c2]) run2++;
          else {
            if (run2 >= 3) {
              any = true;
              for (var k2 = r2 - run2; k2 < r2; k2++) hits[k2][c2] = true;
              if (run2 >= 4) clearCols[c2] = true;
            }
            run2 = 1;
          }
        }
      }
      for (var cr in clearRows) for (var cx = 0; cx < N; cx++) hits[+cr][cx] = true;
      for (var cc in clearCols) for (var rx = 0; rx < N; rx++) hits[rx][+cc] = true;
      var lineBonus = Object.keys(clearRows).length + Object.keys(clearCols).length;
      return { any: any, hits: hits, lineBonus: lineBonus };
    }

    function hasValidMove(g) {
      function test(r1, c1, r2, c2) {
        var t = g[r1][c1]; g[r1][c1] = g[r2][c2]; g[r2][c2] = t;
        var ok = findMatches(g).any;
        t = g[r1][c1]; g[r1][c1] = g[r2][c2]; g[r2][c2] = t;
        return ok;
      }
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
        if (c + 1 < N && test(r, c, r, c + 1)) return true;
        if (r + 1 < N && test(r, c, r + 1, c)) return true;
      }
      return false;
    }

    function makeBoard() {
      var g = makeGrid(N, N, 0);
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
        var v;
        do { v = rnd(5); }
        while ((c >= 2 && g[r][c - 1] === v && g[r][c - 2] === v) || (r >= 2 && g[r - 1][c] === v && g[r - 2][c] === v));
        g[r][c] = v;
      }
      if (!hasValidMove(g)) return makeBoard();
      return g;
    }

    function play() {
      bag.clear();
      var grid = makeBoard(), score = 0, moves = 25, sel = null, busy = false, ended = false, badPair = null;

      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span>Очки: <b id="m3Score">0</b></span><span>Ходы: <b id="m3Moves">25</b></span><span id="m3Combo"></span></div>' +
          '<div class="pp-grid" id="m3Grid" style="grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(8,1fr);gap:2px;padding:4px"></div>' +
          '<div class="mini-actions"><button type="button" class="mini-act" id="m3New">Заново</button></div>' +
          '<div class="pk-note" id="m3Note">Меняйте соседние кристаллы тапом или свайпом. 4 в ряд очищают всю линию!</div>' +
        '</div>';

      var gridEl = $('#m3Grid'), sEl = $('#m3Score'), mEl = $('#m3Moves'), cEl = $('#m3Combo'), noteEl = $('#m3Note');
      var cellEls = makeGrid(N, N, null);

      var drag = null;
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
        var b = document.createElement('button'); b.type = 'button';
        b.className = 'pp-cell pp-gem'; b.style.borderRadius = '6px'; b.style.fontSize = '17px';
        (function (r0, c0) {
          b.addEventListener('pointerdown', function (e) {
            if (busy || ended) return;
            drag = { r: r0, c: c0, x: e.clientX, y: e.clientY, pid: e.pointerId, swiped: false };
            try { if (b.setPointerCapture) b.setPointerCapture(drag.pid); } catch (err) {}
          });
          b.addEventListener('pointermove', function (e) {
            if (!drag || e.pointerId !== drag.pid || drag.swiped || busy || ended) return;
            var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
            if (Math.abs(dx) < 18 && Math.abs(dy) < 18) return;
            drag.swiped = true;
            var tr = drag.r, tc = drag.c;
            if (Math.abs(dx) >= Math.abs(dy)) tc += dx > 0 ? 1 : -1;
            else tr += dy > 0 ? 1 : -1;
            if (inB(N, tr, tc)) { sel = null; trySwap(drag.r, drag.c, tr, tc); }
          });
          function pEnd(e) {
            if (!drag || e.pointerId !== drag.pid) return;
            try { if (b.releasePointerCapture) b.releasePointerCapture(drag.pid); } catch (err) {}
            var wasSwiped = drag.swiped;
            drag = null;
            if (!wasSwiped && !busy && !ended) tapCell(r0, c0);
          }
          b.addEventListener('pointerup', pEnd);
          b.addEventListener('pointercancel', pEnd);
        })(r, c);
        gridEl.appendChild(b); cellEls[r][c] = b;
      }

      function render() {
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var v = grid[r][c], el = cellEls[r][c];
          if (v < 0) {
            el.style.background = 'var(--surface-3)'; el.textContent = ''; el.className = 'pp-cell';
          } else {
            el.style.background = COLS[v]; el.textContent = SYMS[v];
            var isBad = badPair && ((badPair[0][0] === r && badPair[0][1] === c) || (badPair[1][0] === r && badPair[1][1] === c));
            el.className = 'pp-cell pp-gem' + (sel && sel[0] === r && sel[1] === c ? ' sel' : '') + (isBad ? ' bad' : '');
          }
        }
        sEl.textContent = String(score); mEl.textContent = String(moves);
      }

      function tapCell(r, c) {
        if (!sel) { sel = [r, c]; sfx('tap'); render(); return; }
        if (sel[0] === r && sel[1] === c) { sel = null; render(); return; }
        if (Math.abs(sel[0] - r) + Math.abs(sel[1] - c) === 1) {
          var a = sel; sel = null; trySwap(a[0], a[1], r, c);
        } else { sel = [r, c]; sfx('tap'); render(); }
      }

      function resolveCascade(combo) {
        var res = findMatches(grid);
        if (!res.any) {
          cEl.textContent = '';
          busy = false;
          if (!hasValidMove(grid)) {
            grid = makeBoard();
            noteEl.textContent = 'Нет ходов — поле перемешано!';
          }
          render();
          if (moves <= 0 && !ended) {
            ended = true; bag.clear();
            bag.after(function () {
              gameFinish({
                icon: 'spark', score: score, numScore: score, unit: 'очк', won: score >= 350,
                rank: score >= 1600 ? 'мастер комбо' : score >= 900 ? 'отлично' : 'финиш',
                stats: '25 ходов сыграно',
                share: 'Три в ряд: ' + score + ' очков',
                again: play
              });
            }, 350);
          }
          return;
        }
        var popped = 0;
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          if (res.hits[r][c]) { grid[r][c] = -1; popped++; }
        }
        var pts = popped * 10 * combo + res.lineBonus * 40;
        score += pts;
        cEl.textContent = combo > 1 ? '×' + combo : '';
        noteEl.textContent = res.lineBonus ? ('Линия очищена! +' + pts + ' очк.') : ('+' + pts + ' очк.');
        sfx(combo > 1 ? 'merge' : 'clear', combo); haptic(5);
        render();

        bag.after(function () {
          // Gravity & refill
          for (var c2 = 0; c2 < N; c2++) {
            var wr = N - 1;
            for (var r2 = N - 1; r2 >= 0; r2--) {
              if (grid[r2][c2] >= 0) { grid[wr][c2] = grid[r2][c2]; if (wr !== r2) grid[r2][c2] = -1; wr--; }
            }
            for (var r3 = wr; r3 >= 0; r3--) grid[r3][c2] = rnd(5);
          }
          render();
          bag.after(function () { resolveCascade(combo + 1); }, 160);
        }, 160);
      }

      function trySwap(r1, c1, r2, c2) {
        if (busy || ended || moves <= 0) return;
        var t = grid[r1][c1]; grid[r1][c1] = grid[r2][c2]; grid[r2][c2] = t;
        if (!findMatches(grid).any) {
          // Reject invalid swap
          t = grid[r1][c1]; grid[r1][c1] = grid[r2][c2]; grid[r2][c2] = t;
          badPair = [[r1, c1], [r2, c2]]; sfx('bad'); haptic(8); render();
          bag.after(function () { badPair = null; render(); }, 220);
          return;
        }
        moves--; busy = true; render();
        resolveCascade(1);
      }
      $('#m3New').onclick = play;
      gameCleanup = function () { bag.clear(); };
      render();
    }
    gameLobby('spark', 'Три в ряд', 'Меняйте местами соседние кристаллы за 25 ходов. 4+ в ряд сжигают всю строку или столбец. Каскады дают комбо-множитель.', 'Играть', play);
  }

  /* ============================================================
     16. THREES! / ТРОЙКИ (Authentic 4x4, 1-cell shift)
     ============================================================ */
  function startThrees() {
    ensureCss();
    var bag = timerBag();
    var unKey = null;

    function tileStyle(v) {
      if (v === 1) return { bg: '#3b82f6', fg: '#ffffff' };
      if (v === 2) return { bg: '#ef4444', fg: '#ffffff' };
      if (v === 0) return { bg: 'var(--surface-3)', fg: 'transparent' };
      return { bg: 'var(--surface-2)', fg: v >= 48 ? 'var(--accent)' : 'var(--strong)' };
    }
    function calcScore(g) {
      var s = 0;
      for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) {
        var v = g[r][c];
        if (v >= 3) s += Math.pow(3, Math.round(Math.log2(v / 3)) + 1);
      }
      return s;
    }
    function canCombine(a, b) {
      if (a === 0 || b === 0) return false;
      if ((a === 1 && b === 2) || (a === 2 && b === 1)) return true;
      return a >= 3 && a === b;
    }

    function play() {
      bag.clear();
      if (unKey) { unKey(); unKey = null; }
      var deck = [];
      function drawCard(g) {
        var maxV = 0;
        for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) if (g[r][c] > maxV) maxV = g[r][c];
        if (maxV >= 48 && rnd(18) === 0) {
          var bonuses = [];
          for (var b = 6; b <= maxV / 8; b *= 2) bonuses.push(b);
          if (bonuses.length) return bonuses[rnd(bonuses.length)];
        }
        if (!deck.length) deck = shuffleArr([1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3]);
        return deck.pop();
      }
      var grid = makeGrid(4, 4, 0);
      var spots = shuffleArr([[0,0],[0,1],[0,2],[0,3],[1,0],[1,1],[1,2],[1,3],[2,0],[2,1],[2,2],[2,3],[3,0],[3,1],[3,2],[3,3]]);
      for (var i = 0; i < 9; i++) grid[spots[i][0]][spots[i][1]] = drawCard(grid);
      var nextCard = drawCard(grid), prev = null, ended = false;

      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span>Очки: <b id="thScore">0</b></span><span>Далее: <span class="pp-th-next" id="thNext"></span></span></div>' +
          '<div class="pp-grid" id="thGrid" style="grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(4,1fr);gap:6px;padding:8px"></div>' +
          '<div class="pp-dpad"><button type="button" data-d="l" aria-label="Влево">‹</button><button type="button" data-d="u" aria-label="Вверх">∧</button><button type="button" data-d="d" aria-label="Вниз">∨</button><button type="button" data-d="r" aria-label="Вправо">›</button></div>' +
          '<div class="mini-actions"><button type="button" class="mini-act" id="thUndo">' + ICONS.undo + 'Отмена</button><button type="button" class="mini-act" id="thNew">Заново</button></div>' +
          '<div class="pk-note">Сдвиг строго на 1 клетку: 1+2=3, 3+3=6, 6+6=12…</div>' +
        '</div>';

      var gridEl = $('#thGrid'), sEl = $('#thScore'), nEl = $('#thNext');
      var cellEls = makeGrid(4, 4, null);
      for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) {
        var el = document.createElement('div'); el.className = 'pp-th-tile';
        el.style.fontSize = 'clamp(22px, 6.5vw, 30px)';
        gridEl.appendChild(el); cellEls[r][c] = el;
      }

      function tryShift(g, dx, dy) {
        var ng = cloneGrid(g), movedLines = [], merged = false;
        if (dx === -1) {
          for (var r = 0; r < 4; r++) {
            var mv = false;
            for (var c = 1; c < 4; c++) {
              if (ng[r][c] === 0) continue;
              if (ng[r][c - 1] === 0) { ng[r][c - 1] = ng[r][c]; ng[r][c] = 0; mv = true; }
              else if (canCombine(ng[r][c - 1], ng[r][c])) { ng[r][c - 1] += ng[r][c]; ng[r][c] = 0; mv = true; merged = true; }
            }
            if (mv) movedLines.push([r, 3]);
          }
        } else if (dx === 1) {
          for (var r2 = 0; r2 < 4; r2++) {
            var mv2 = false;
            for (var c2 = 2; c2 >= 0; c2--) {
              if (ng[r2][c2] === 0) continue;
              if (ng[r2][c2 + 1] === 0) { ng[r2][c2 + 1] = ng[r2][c2]; ng[r2][c2] = 0; mv2 = true; }
              else if (canCombine(ng[r2][c2 + 1], ng[r2][c2])) { ng[r2][c2 + 1] += ng[r2][c2]; ng[r2][c2] = 0; mv2 = true; merged = true; }
            }
            if (mv2) movedLines.push([r2, 0]);
          }
        } else if (dy === -1) {
          for (var c3 = 0; c3 < 4; c3++) {
            var mv3 = false;
            for (var r3 = 1; r3 < 4; r3++) {
              if (ng[r3][c3] === 0) continue;
              if (ng[r3 - 1][c3] === 0) { ng[r3 - 1][c3] = ng[r3][c3]; ng[r3][c3] = 0; mv3 = true; }
              else if (canCombine(ng[r3 - 1][c3], ng[r3][c3])) { ng[r3 - 1][c3] += ng[r3][c3]; ng[r3][c3] = 0; mv3 = true; merged = true; }
            }
            if (mv3) movedLines.push([3, c3]);
          }
        } else if (dy === 1) {
          for (var c4 = 0; c4 < 4; c4++) {
            var mv4 = false;
            for (var r4 = 2; r4 >= 0; r4--) {
              if (ng[r4][c4] === 0) continue;
              if (ng[r4 + 1][c4] === 0) { ng[r4 + 1][c4] = ng[r4][c4]; ng[r4][c4] = 0; mv4 = true; }
              else if (canCombine(ng[r4 + 1][c4], ng[r4][c4])) { ng[r4 + 1][c4] += ng[r4][c4]; ng[r4][c4] = 0; mv4 = true; merged = true; }
            }
            if (mv4) movedLines.push([0, c4]);
          }
        }
        return { moved: movedLines.length > 0, grid: ng, spawns: movedLines, merged: merged };
      }
      function anyMove() {
        return tryShift(grid, -1, 0).moved || tryShift(grid, 1, 0).moved || tryShift(grid, 0, -1).moved || tryShift(grid, 0, 1).moved;
      }

      function render() {
        for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) {
          var v = grid[r][c], st = tileStyle(v), el = cellEls[r][c];
          el.style.background = st.bg; el.style.color = st.fg;
          el.textContent = v ? String(v) : '';
          el.style.borderColor = v >= 48 ? 'var(--accent)' : 'rgba(0,0,0,.14)';
        }
        var ns = tileStyle(nextCard);
        nEl.style.background = ns.bg; nEl.style.color = ns.fg;
        nEl.textContent = nextCard >= 6 ? String(nextCard) : (nextCard === 3 ? '3' : String(nextCard));
        var sc = calcScore(grid);
        sEl.textContent = String(sc);
        if (!anyMove() && !ended) {
          ended = true; bag.clear();
          bag.after(function () {
            gameFinish({
              icon: 'merge', score: sc, numScore: sc, unit: 'очк', won: sc >= 250,
              rank: sc >= 2200 ? 'гроссмейстер' : sc >= 900 ? 'отлично' : 'финиш',
              stats: 'Итоговый счёт (по формуле Threes!)',
              share: 'Тройки: ' + sc + ' очков',
              again: play
            });
          }, 400);
        }
      }

      function move(dx, dy) {
        if (ended) return;
        var res = tryShift(grid, dx, dy);
        if (!res.moved) { sfx('bad'); return; }
        prev = { grid: cloneGrid(grid), next: nextCard, deck: deck.slice() };
        grid = res.grid;
        var sp = res.spawns[rnd(res.spawns.length)];
        grid[sp[0]][sp[1]] = nextCard;
        nextCard = drawCard(grid);
        sfx(res.merged ? 'merge' : 'tap', res.merged ? 3 : 0); haptic(4); render();
      }
      var unSwipe = attachSwipe(gridEl, move);
      unKey = bindKey(function (e) {
        if (!gameAlive || ended) return;
        if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1, 0); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); move(1, 0); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); move(0, -1); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); move(0, 1); }
      });
      $$('.pp-dpad button', gameBody).forEach(function (bt) {
        bt.addEventListener('click', function () {
          var d = bt.dataset.d;
          if (d === 'l') move(-1, 0); else if (d === 'r') move(1, 0); else if (d === 'u') move(0, -1); else move(0, 1);
        });
      });
      $('#thUndo').onclick = function () {
        if (!prev || ended) return;
        grid = prev.grid; nextCard = prev.next; deck = prev.deck; prev = null; sfx('tap'); render();
      };
      $('#thNew').onclick = play;
      gameCleanup = function () { bag.clear(); unSwipe(); if (unKey) { unKey(); unKey = null; } };
      render();
    }
    gameLobby('merge', 'Тройки', 'Подлинные Threes! 4×4: сдвигайте все плитки на 1 клетку. Соединяйте 1+2 в 3, а дальше равные числа (3+3, 6+6, 12+12…).', 'Играть', play);
  }

  /* ============================================================
     17. UNROLL / ROLL THE BALL 4x4 (12 verified puzzles)
     ============================================================ */
  function startUnroll() {
    ensureCss();
    var bag = timerBag();
    var lvl = 0;

    function play(idx) {
      bag.clear();
      lvl = (idx + UNROLL_DATA.length) % UNROLL_DATA.length;
      var p = UNROLL_DATA[lvl];
      var tiles = p.tiles.map(function (s) {
        var t = s[0], m = parseInt(s.slice(1), 10);
        return { t: t, m: m, f: t === 's' || t === 'g' || t === 'b' };
      });
      var moves = 0, undo = [], won = false;

      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pp-lvl"><button type="button" id="unPrev" aria-label="Предыдущий">‹</button><span>Шар в пути ' + (lvl + 1) + ' / ' + UNROLL_DATA.length + ' • цель ' + p.min + ' х.</span><button type="button" id="unNext" aria-label="Следующий">›</button></div>' +
          '<div class="pk-hud"><span>Ходы: <b id="unMoves">0</b></span><span>Минимум: <b>' + p.min + '</b></span></div>' +
          '<div class="pp-grid" id="unGrid" style="grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(4,1fr);gap:4px"></div>' +
          '<div class="mini-actions"><button type="button" class="mini-act" id="unUndo">' + ICONS.undo + 'Отмена</button><button type="button" class="mini-act" id="unReset">Сброс</button></div>' +
          '<div class="pk-note">Нажимайте на плитку рядом с пустым слотом, чтобы соединить старт и финиш трубой.</div>' +
        '</div>';

      var gridEl = $('#unGrid'), mEl = $('#unMoves');

      function tracePath() {
        var si = -1, gi = -1;
        for (var i = 0; i < 16; i++) { if (tiles[i].t === 's') si = i; if (tiles[i].t === 'g') gi = i; }
        var lit = {}, cur = si, prev = -1; lit[si] = true;
        for (var step = 0; step < 20; step++) {
          if (cur === gi) return { lit: lit, solved: true };
          var r = Math.floor(cur / 4), c = cur % 4, m = tiles[cur].m, moved = false;
          for (var d = 0; d < 4; d++) {
            if (!(m & BIT[d])) continue;
            var nr = r + D4[d][0], nc = c + D4[d][1];
            if (!inB(4, nr, nc)) continue;
            var ni = nr * 4 + nc;
            if (ni === prev) continue;
            if (tiles[ni].m & OPP[d]) { prev = cur; cur = ni; lit[ni] = true; moved = true; break; }
          }
          if (!moved) break;
        }
        return { lit: lit, solved: false };
      }

      var cellEls = [];
      for (var i = 0; i < 16; i++) {
        var bt = document.createElement('button'); bt.type = 'button'; bt.className = 'pp-cell pp-pipe-btn';
        (function (pos) {
          bt.addEventListener('click', function () {
            if (won || tiles[pos].f || tiles[pos].t === 'e') return;
            var ei = -1;
            for (var k = 0; k < 16; k++) if (tiles[k].t === 'e') { ei = k; break; }
            var dr = Math.abs(Math.floor(pos / 4) - Math.floor(ei / 4));
            var dc = Math.abs((pos % 4) - (ei % 4));
            if (dr + dc !== 1) return;
            undo.push([pos, ei]);
            var tmp = tiles[ei]; tiles[ei] = tiles[pos]; tiles[pos] = tmp;
            moves++; mEl.textContent = String(moves); sfx('tap', 2); haptic(4); render();
          });
        })(i);
        gridEl.appendChild(bt); cellEls.push(bt);
      }

      function render() {
        var tr = tracePath();
        for (var i = 0; i < 16; i++) {
          var ti = tiles[i], el = cellEls[i];
          if (ti.t === 'e') {
            el.className = 'pp-cell'; el.style.background = 'var(--bg)'; el.style.borderStyle = 'dashed'; el.innerHTML = '';
          } else if (ti.t === 'b') {
            el.className = 'pp-cell block'; el.style.background = ''; el.style.borderStyle = 'solid';
            el.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="var(--muted)" stroke-width="2.5" stroke-linecap="round"/></svg>';
          } else {
            el.className = 'pp-cell pp-pipe-btn' + (ti.f ? ' fixed' : '');
            el.style.background = ''; el.style.borderStyle = 'solid';
            var col = tr.lit[i] ? 'var(--accent)' : 'var(--muted)';
            el.innerHTML = pipeSvg(ti.m, col, ti.t === 's', ti.t === 'g');
          }
        }
        if (tr.solved && !won) {
          won = true; bag.clear();
          bag.after(function () {
            gameFinish({
              icon: 'puzzle', score: moves, numScore: moves, unit: 'ход', won: true,
              mode: 'ур. ' + (lvl + 1),
              rank: moves <= p.min ? 'идеально!' : moves <= p.min + 5 ? 'отлично' : 'путь открыт',
              stats: 'Уровень ' + (lvl + 1) + ' • минимум: ' + p.min + ' ходов',
              share: 'Шар в пути (ур. ' + (lvl + 1) + '): ' + moves + ' ходов',
              againLabel: 'Следующий уровень',
              again: function () { play(lvl + 1); }
            });
          }, 360);
        }
      }
      $('#unPrev').onclick = function () { play(lvl - 1); };
      $('#unNext').onclick = function () { play(lvl + 1); };
      $('#unReset').onclick = function () { play(lvl); };
      $('#unUndo').onclick = function () {
        if (!undo.length || won) return;
        var u = undo.pop();
        var tmp = tiles[u[0]]; tiles[u[0]] = tiles[u[1]]; tiles[u[1]] = tmp;
        moves = Math.max(0, moves - 1); mEl.textContent = String(moves); sfx('tap'); render();
      };
      gameCleanup = function () { bag.clear(); };
      render();
    }
    gameLobby('puzzle', 'Шар в пути', 'Передвигайте плитки с трубами, чтобы соединить старт и финиш непрерывным каналом. 12 проверенных уровней.', 'Играть', function () { play(0); });
  }

  /* ============================================================
     18. KNIGHT'S TOUR (5x5 & 6x6 with Warnsdorff hint)
     ============================================================ */
  function startKnight() {
    ensureCss();
    var bag = timerBag();
    var mode = 5;
    var JUMPS = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
    var KNIGHT_SVG = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M19 21H5v-2h14v2zM17.5 17H7l1-5.5-2.5-1L7 6l2-2h3l1 2 4 1.5-1.5 3.5-2.5-.5V13l4.5 4z" fill="currentColor"/></svg>';

    function play() {
      bag.clear();
      var N = mode, visited = makeGrid(N, N, 0), path = [], hintCell = null, ended = false;

      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span>Размер: <b>' + N + '×' + N + '</b></span><span>Клеток: <b id="knCnt">0/' + (N * N) + '</b></span></div>' +
          '<div class="pp-grid" id="knGrid" style="grid-template-columns:repeat(' + N + ',1fr);grid-template-rows:repeat(' + N + ',1fr);gap:2px"></div>' +
          '<div class="mini-actions"><button type="button" class="mini-act" id="knUndo">' + ICONS.undo + 'Отмена</button><button type="button" class="mini-act" id="knHint">' + ICONS.hint + 'Подсказка</button><button type="button" class="mini-act" id="knNew">Заново</button></div>' +
          '<div class="pk-note" id="knNote">Выберите любую стартовую клетку и обойдите доску ходом коня.</div>' +
        '</div>';

      var gridEl = $('#knGrid'), cntEl = $('#knCnt'), noteEl = $('#knNote');
      var cellEls = makeGrid(N, N, null);
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'pp-cell';
        (function (r0, c0) { b.addEventListener('click', function () { tap(r0, c0); }); })(r, c);
        gridEl.appendChild(b); cellEls[r][c] = b;
      }

      function legalFrom(r, c) {
        var res = [];
        for (var i = 0; i < 8; i++) {
          var nr = r + JUMPS[i][0], nc = c + JUMPS[i][1];
          if (inB(N, nr, nc) && !visited[nr][nc]) res.push([nr, nc]);
        }
        return res;
      }

      function render() {
        var cur = path.length ? path[path.length - 1] : null;
        var legals = cur ? legalFrom(cur[0], cur[1]) : [];
        var legalMap = {};
        legals.forEach(function (pt) { legalMap[pt[0] + ',' + pt[1]] = true; });
        cntEl.textContent = path.length + '/' + (N * N);

        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var el = cellEls[r][c], v = visited[r][c];
          var dark = (r + c) % 2 === 1;
          var isCur = cur && cur[0] === r && cur[1] === c;
          var isLeg = legalMap[r + ',' + c];
          var isHint = hintCell && hintCell[0] === r && hintCell[1] === c;
          el.className = 'pp-cell' + (dark ? ' dark' : '') + (isCur ? ' lit' : (isHint ? ' ok' : (isLeg ? ' sel' : (v ? ' fixed' : ''))));
          if (isCur) el.innerHTML = KNIGHT_SVG;
          else if (v) el.textContent = String(v);
          else if (isLeg) el.innerHTML = '<span class="pp-dot-mark"></span>';
          else el.textContent = '';
        }

        if (cur && legals.length === 0 && !ended) {
          ended = true;
          var target = N * N - 2;
          bag.clear();
          bag.after(function () {
            gameFinish({
              icon: 'crown', score: path.length, numScore: path.length, unit: 'кл.', won: path.length >= target,
              mode: N + '×' + N,
              rank: path.length === N * N ? 'полный обход!' : path.length >= target ? 'мастер коня' : 'тупик',
              stats: 'Пройдено ' + path.length + ' из ' + (N * N) + ' клеток',
              share: 'Ход конём (' + N + '×' + N + '): ' + path.length + '/' + (N * N) + ' клеток',
              again: play
            });
          }, 350);
        }
      }

      function tap(r, c) {
        if (ended) return;
        if (!path.length) {
          path.push([r, c]); visited[r][c] = 1; hintCell = null;
          noteEl.textContent = 'Нажмите на подсвеченную клетку для следующего хода.';
          sfx('tap'); haptic(4); render(); return;
        }
        var cur = path[path.length - 1];
        var dr = Math.abs(cur[0] - r), dc = Math.abs(cur[1] - c);
        if (!visited[r][c] && ((dr === 2 && dc === 1) || (dr === 1 && dc === 2))) {
          path.push([r, c]); visited[r][c] = path.length; hintCell = null;
          sfx('tap', path.length % 10); haptic(4); render();
        }
      }
      $('#knUndo').onclick = function () {
        if (!path.length || ended) return;
        var p0 = path.pop(); visited[p0[0]][p0[1]] = 0; hintCell = null; sfx('tap'); render();
      };
      $('#knHint').onclick = function () {
        if (ended || !path.length) return;
        var cur = path[path.length - 1], leg = legalFrom(cur[0], cur[1]);
        if (!leg.length) return;
        // Warnsdorff's rule: pick move with fewest onward legal moves
        leg.sort(function (a, b) {
          return legalFrom(a[0], a[1]).length - legalFrom(b[0], b[1]).length;
        });
        hintCell = leg[0];
        noteEl.textContent = 'Подсказка (правило Варнсдорфа) выделена зелёным.';
        sfx('good'); render();
      };
      $('#knNew').onclick = play;
      gameCleanup = function () { bag.clear(); };
      render();
    }
    gameLobby('crown', 'Ход конём', 'Постарайтесь обойти всю шахматную доску ходом коня без повторов. Доступна подсказка по правилу Варнсдорфа.', 'Играть', play, {
      modes: [{ id: 5, label: '5×5' }, { id: 6, label: '6×6' }],
      current: mode,
      onMode: function (m) { mode = m; }
    });
  }

  /* ============================================================
     19. MIRROR / LASER & MIRRORS 6x6 (12 verified puzzles)
     ============================================================ */
  function startMirror() {
    ensureCss();
    var bag = timerBag();
    var lvl = 0;

    function play(idx) {
      bag.clear();
      lvl = (idx + MIRROR_DATA.length) % MIRROR_DATA.length;
      var p = MIRROR_DATA[lvl], N = p.size;
      var walls = {}, crystals = {}, mirrors = {};
      p.walls.forEach(function (w) { walls[w[0] + ',' + w[1]] = true; });
      p.crystals.forEach(function (c) { crystals[c[0] + ',' + c[1]] = true; });
      var er = p.emitter[0], ec = p.emitter[1], edir = p.emitter[2];
      var rr = p.receiver[0], rc = p.receiver[1];
      var moves = 0, won = false;

      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pp-lvl"><button type="button" id="miPrev" aria-label="Предыдущий">‹</button><span>Зеркала ' + (lvl + 1) + ' / ' + MIRROR_DATA.length + ' • ~' + p.sol.length + ' зерк.</span><button type="button" id="miNext" aria-label="Следующий">›</button></div>' +
          '<div class="pk-hud"><span>Ходы: <b id="miMoves">0</b></span><span>Кристаллы: <b id="miCry">0/' + p.crystals.length + '</b></span></div>' +
          '<div class="pp-mirror-wrap"><div class="pp-grid" id="miGrid" style="grid-template-columns:repeat(6,1fr);grid-template-rows:repeat(6,1fr);gap:2px"></div><svg class="pp-mirror-svg" id="miSvg" viewBox="0 0 360 360" aria-hidden="true"></svg></div>' +
          '<div class="mini-actions"><button type="button" class="mini-act" id="miHBtn">' + ICONS.hint + 'Подсказка</button><button type="button" class="mini-act" id="miReset">Сброс</button></div>' +
          '<div class="pk-note" id="miNote">Тап по пустой клетке: пусто → / → \\. Проведите луч через все кристаллы в приёмник.</div>' +
        '</div>';

      var gridEl = $('#miGrid'), svg = $('#miSvg'), mEl = $('#miMoves'), cEl = $('#miCry');
      var cellEls = makeGrid(N, N, null);
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
        var key = r + ',' + c;
        var isEm = r === er && c === ec, isRec = r === rr && c === rc;
        var isW = !!walls[key], isCr = !!crystals[key];
        if (isW || isEm || isRec || isCr) {
          var div = document.createElement('div');
          div.className = 'pp-cell' + (isW ? ' block' : ' fixed');
          if (isEm) {
            var arrow = ['∧', '›', '∨', '‹'][edir];
            div.innerHTML = '<span style="color:var(--accent);font-size:20px">' + arrow + '</span>';
          } else if (isRec) {
            div.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="var(--strong)" stroke-width="2.5"/><circle cx="12" cy="12" r="3" fill="var(--muted)"/></svg>';
          } else if (isCr) {
            div.innerHTML = '<span style="font-size:18px;color:var(--muted)">◆</span>';
          } else {
            div.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2" fill="var(--muted)" opacity="0.4"/></svg>';
          }
          gridEl.appendChild(div); cellEls[r][c] = div;
        } else {
          var bt = document.createElement('button'); bt.type = 'button'; bt.className = 'pp-cell';
          (function (r0, c0, k0) {
            bt.addEventListener('click', function () {
              if (won) return;
              var cur = mirrors[k0] || '';
              var nx = cur === '' ? '/' : (cur === '/' ? '\\' : '');
              if (nx) mirrors[k0] = nx; else delete mirrors[k0];
              moves++; mEl.textContent = String(moves); sfx('tap', nx ? 2 : 0); haptic(4); render();
            });
          })(r, c, key);
          gridEl.appendChild(bt); cellEls[r][c] = bt;
        }
      }

      function trace() {
        var r = er, c = ec, d = edir, seen = {}, hitC = {}, pts = [];
        var reached = false;
        // Start slightly behind emitter edge
        var cx = c * 60 + 30 - D4[d][1] * 26, cy = r * 60 + 30 - D4[d][0] * 26;
        pts.push([cx, cy]);
        for (var step = 0; step < 90; step++) {
          if (!inB(N, r, c)) {
            pts.push([c * 60 + 30 - D4[d][1] * 30, r * 60 + 30 - D4[d][0] * 30]);
            break;
          }
          var sk = r + ',' + c + ',' + d;
          if (seen[sk]) break;
          seen[sk] = true;
          var key = r + ',' + c;
          if (walls[key]) {
            pts.push([c * 60 + 30 - D4[d][1] * 28, r * 60 + 30 - D4[d][0] * 28]);
            break;
          }
          pts.push([c * 60 + 30, r * 60 + 30]);
          if (crystals[key]) hitC[key] = true;
          if (r === rr && c === rc) { reached = true; break; }
          var m = mirrors[key];
          if (m === '/') d = d ^ 1;
          else if (m === '\\') d = 3 - d;
          r += D4[d][0]; c += D4[d][1];
        }
        return { pts: pts, hitC: hitC, reached: reached };
      }

      function render() {
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var key = r + ',' + c;
          if (walls[key] || crystals[key] || (r === er && c === ec) || (r === rr && c === rc)) continue;
          var m = mirrors[key], el = cellEls[r][c];
          if (m === '/') el.innerHTML = '<svg viewBox="0 0 60 60" width="100%" height="100%" aria-hidden="true"><line x1="12" y1="48" x2="48" y2="12" stroke="var(--strong)" stroke-width="5" stroke-linecap="round"/></svg>';
          else if (m === '\\') el.innerHTML = '<svg viewBox="0 0 60 60" width="100%" height="100%" aria-hidden="true"><line x1="12" y1="12" x2="48" y2="48" stroke="var(--strong)" stroke-width="5" stroke-linecap="round"/></svg>';
          else el.innerHTML = '';
        }
        var tr = trace();
        var hitCount = Object.keys(tr.hitC).length;
        cEl.textContent = hitCount + '/' + p.crystals.length;
        p.crystals.forEach(function (cr) {
          var ck = cr[0] + ',' + cr[1];
          cellEls[cr[0]][cr[1]].innerHTML = '<span style="font-size:20px;color:' + (tr.hitC[ck] ? 'var(--accent)' : 'var(--muted)') + '">◆</span>';
        });
        var solved = tr.reached && hitCount === p.crystals.length;
        cellEls[rr][rc].innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="' + (solved ? 'var(--ok)' : 'var(--strong)') + '" stroke-width="2.5"/><circle cx="12" cy="12" r="3.5" fill="' + (solved ? 'var(--ok)' : 'var(--muted)') + '"/></svg>';
        var poly = tr.pts.map(function (q) { return q[0] + ',' + q[1]; }).join(' ');
        svg.innerHTML =
          '<polyline points="' + poly + '" fill="none" stroke="' + (solved ? 'var(--ok)' : 'var(--accent)') + '" stroke-width="7" stroke-linejoin="round" stroke-linecap="round" opacity="0.28"/>' +
          '<polyline points="' + poly + '" fill="none" stroke="' + (solved ? 'var(--ok)' : 'var(--accent)') + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>';

        if (solved && !won) {
          won = true; bag.clear();
          bag.after(function () {
            gameFinish({
              icon: 'bolt', score: moves, numScore: moves, unit: 'ход', won: true,
              mode: 'ур. ' + (lvl + 1),
              rank: moves <= p.sol.length + 2 ? 'лазерный снайпер!' : moves <= 10 ? 'отлично' : 'решено',
              stats: 'Уровень ' + (lvl + 1) + ' • оптимально зеркал: ' + p.sol.length,
              share: 'Зеркала (ур. ' + (lvl + 1) + '): ' + moves + ' ходов',
              againLabel: 'Следующий уровень',
              again: function () { play(lvl + 1); }
            });
          }, 380);
        }
      }
      $('#miPrev').onclick = function () { play(lvl - 1); };
      $('#miNext').onclick = function () { play(lvl + 1); };
      $('#miReset').onclick = function () { play(lvl); };
      $('#miHBtn').onclick = function () {
        if (won) return;
        for (var i = 0; i < p.sol.length; i++) {
          var s = p.sol[i], k = s[0] + ',' + s[1];
          if (mirrors[k] !== s[2]) {
            mirrors[k] = s[2]; moves++; mEl.textContent = String(moves); sfx('good'); render(); return;
          }
        }
      };
      gameCleanup = function () { bag.clear(); };
      render();
    }
    gameLobby('bolt', 'Зеркала', 'Расставляйте диагональные зеркала / и \\, чтобы провести лазерный луч через все кристаллы в приёмник. 12 уровней.', 'Играть', function () { play(0); });
  }

  /* ============================================================
     20. AMAZE / ONE-STROKE SLIDE-PAINT 7x7 (12 verified mazes)
     ============================================================ */
  function startAmaze() {
    ensureCss();
    var bag = timerBag();
    var lvl = 0;
    var unKey = null, killStick = null;

    function play(idx) {
      bag.clear();
      if (unKey) { unKey(); unKey = null; }
      if (killStick) { killStick(); killStick = null; }
      lvl = (idx + AMAZE_DATA.length) % AMAZE_DATA.length;
      var p = AMAZE_DATA[lvl], rows = p.map, N = 7;
      var br = 0, bc = 0, painted = makeGrid(N, N, false), totalFloor = 0, paintedCount = 0;
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
        if (rows[r][c] !== '#') {
          totalFloor++;
          if (rows[r][c] === 'S') { br = r; bc = c; painted[r][c] = true; paintedCount++; }
        }
      }
      var moves = 0, won = false;

      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pp-lvl"><button type="button" id="amPrev" aria-label="Предыдущий">‹</button><span>Краска ' + (lvl + 1) + ' / ' + AMAZE_DATA.length + ' • цель ' + p.min + ' х.</span><button type="button" id="amNext" aria-label="Следующий">›</button></div>' +
          '<div class="pk-hud"><span>Ходы: <b id="amMoves">0</b></span><span>Закрашено: <b id="amPct">' + Math.round(paintedCount / totalFloor * 100) + '%</b></span></div>' +
          '<div class="pp-grid" id="amGrid" style="grid-template-columns:repeat(7,1fr);grid-template-rows:repeat(7,1fr);gap:2px"></div>' +
          makeStickHtml('amazeStick') +
          '<div class="mini-actions"><button type="button" class="mini-act" id="amReset">Сброс</button></div>' +
          '<div class="pk-note">Свайп или джойстик: шар катится до стены и красит пол. Закрасьте 100% клеток!</div>' +
        '</div>';

      var gridEl = $('#amGrid'), mEl = $('#amMoves'), pEl = $('#amPct');
      var cellEls = makeGrid(N, N, null);
      for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
        var dv = document.createElement('div');
        dv.className = 'pp-cell' + (rows[r2][c2] === '#' ? ' block' : '');
        dv.style.cursor = 'default';
        gridEl.appendChild(dv); cellEls[r2][c2] = dv;
      }

      function render() {
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          if (rows[r][c] === '#') continue;
          var el = cellEls[r][c];
          el.className = 'pp-cell' + (painted[r][c] ? ' lit' : '');
          el.innerHTML = (r === br && c === bc) ? '<div class="pp-amaze-ball"></div>' : '';
        }
        mEl.textContent = String(moves);
        pEl.textContent = Math.round(paintedCount / totalFloor * 100) + '%';
      }

      function slide(dx, dy) {
        if (won) return;
        var nr = br, nc = bc, moved = false;
        while (inB(N, nr + dy, nc + dx) && rows[nr + dy][nc + dx] !== '#') {
          nr += dy; nc += dx; moved = true;
          if (!painted[nr][nc]) { painted[nr][nc] = true; paintedCount++; }
        }
        if (!moved) return;
        br = nr; bc = nc; moves++;
        sfx('tap', Math.min(10, Math.floor(paintedCount / 2))); haptic(4); render();
        if (paintedCount === totalFloor && !won) {
          won = true; bag.clear();
          bag.after(function () {
            gameFinish({
              icon: 'palette', score: moves, numScore: moves, unit: 'ход', won: true,
              mode: 'ур. ' + (lvl + 1),
              rank: moves <= p.min ? 'идеальный маршрут!' : moves <= p.min + 4 ? 'отлично' : 'закрашено!',
              stats: 'Уровень ' + (lvl + 1) + ' • минимум: ' + p.min + ' ходов',
              share: 'Краска (ур. ' + (lvl + 1) + '): ' + moves + ' ходов (мин. ' + p.min + ')',
              againLabel: 'Следующий уровень',
              again: function () { play(lvl + 1); }
            });
          }, 340);
        }
      }

      var unSwipe = attachSwipe(gridEl, slide);
      killStick = mountStick($('#amazeStick'), function (dx, dy) { slide(dx, dy); });
      unKey = bindKey(function (e) {
        if (!gameAlive || won) return;
        if (e.key === 'ArrowLeft') { e.preventDefault(); slide(-1, 0); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); slide(1, 0); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); slide(0, -1); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); slide(0, 1); }
      });
      $('#amPrev').onclick = function () { play(lvl - 1); };
      $('#amNext').onclick = function () { play(lvl + 1); };
      $('#amReset').onclick = function () { play(lvl); };
      gameCleanup = function () { bag.clear(); unSwipe(); if (unKey) { unKey(); unKey = null; } if (killStick) { killStick(); killStick = null; } };
      render();
    }
    gameLobby('palette', 'Краска', 'Катите шар от стены к стене свайпами или джойстиком, чтобы закрасить весь пол лабиринта. 12 проверенных уровней.', 'Играть', function () { play(0); });
  }

  /* ============================================================
     Register all 20 logic & paper puzzles
     ============================================================ */
  registerGame({
    id: 'kakuro', title: 'Какуро', icon: 'calc', tag: 'логика',
    meta: { dir: 'low', unit: 'с', stars: [180, 90, 45] },
    info: 'Числовой кроссворд: заполните белые клетки цифрами 1–9 без повторов в ряду, чтобы совпали суммы. 10 проверенных уровней 4×4 и 5×5 с отменой и подсказками.',
    enter: startKakuro
  });
  registerGame({
    id: 'futoshiki', title: 'Футосики', icon: 'grid', tag: 'логика',
    meta: { dir: 'low', unit: 'с', stars: [150, 75, 35] },
    info: 'Латинский квадрат 4×4 или 5×5 со знаками неравенства (<, >, ∧, ∨) между соседними клетками. Подсвечиваются повторы и ошибки неравенств.',
    enter: startFutoshiki
  });
  registerGame({
    id: 'binary', title: 'Бинари', icon: 'grid', tag: 'логика',
    meta: { dir: 'low', unit: 'с', stars: [150, 75, 35] },
    info: 'Такузу 6×6 и 8×8: заполните сетку нулями и единицами без трёх одинаковых подряд, поровну в каждой линии и без дублей строк/столбцов.',
    enter: startBinary
  });
  registerGame({
    id: 'hitori', title: 'Хитори', icon: 'block', tag: 'логика',
    meta: { dir: 'low', unit: 'с', stars: [150, 75, 35] },
    info: 'Закрасьте повторяющиеся цифры 5×5 или 6×6 так, чтобы тёмные клетки не касались сторонами, а все светлые образовывали единую связную область.',
    enter: startHitori
  });
  registerGame({
    id: 'bridges', title: 'Мосты', icon: 'link', tag: 'логика',
    meta: { dir: 'low', unit: 'с', stars: [180, 90, 45] },
    info: 'Хасивокакеро: соедините все острова 1 или 2 мостами без пересечений в одну сеть, строго соблюдая число на каждом острове. 10 уровней 7×7.',
    enter: startBridges
  });
  registerGame({
    id: 'pipes', title: 'Трубы', icon: 'route', tag: 'логика',
    meta: { dir: 'low', unit: 'ход', stars: [50, 30, 18] },
    info: 'Нетворк 5×5 и 6×6: поворачивайте сегменты труб на 90°, чтобы запитать все узлы от центра без открытых концов.',
    enter: startPipes
  });
  registerGame({
    id: 'slither', title: 'Петля', icon: 'route', tag: 'логика',
    meta: { dir: 'low', unit: 'с', stars: [180, 90, 45] },
    info: 'Слитерлинк 4×4: проведите одну замкнутую петлю по сетке точек так, чтобы рядом с каждой цифрой проходило ровно столько линий. 8 уровней.',
    enter: startSlither
  });
  registerGame({
    id: 'kenken', title: 'КенКен', icon: 'calc', tag: 'логика',
    meta: { dir: 'low', unit: 'с', stars: [180, 90, 45] },
    info: 'Калькудоку 4×4 и 5×5: заполните латинский квадрат так, чтобы клетки внутри каждого выделенного блока давали указанный результат (+, −, ×, ÷).',
    enter: startKenken
  });
  registerGame({
    id: 'tents', title: 'Палатки', icon: 'eco', tag: 'логика',
    meta: { dir: 'low', unit: 'с', stars: [180, 90, 45] },
    info: 'Поставьте по палатке рядом с каждым деревом на поле 6×6, соблюдая счётчики строк и столбцов. Палатки не касаются даже по диагонали.',
    enter: startTents
  });
  registerGame({
    id: 'nurikabe', title: 'Острова', icon: 'terrain', tag: 'логика',
    meta: { dir: 'low', unit: 'с', stars: [180, 90, 45] },
    info: 'Нурикабе 5×5: постройте связное море без квадратов 2×2, чтобы каждая цифра принадлежала отдельному острову нужной площади. 10 уровней.',
    enter: startNurikabe
  });
  registerGame({
    id: 'skyscrapers', title: 'Небоскрёбы', icon: 'layers', tag: 'логика',
    meta: { dir: 'low', unit: 'с', stars: [150, 75, 35] },
    info: 'Расставьте здания высотой 1–N на поле 4×4 или 5×5 без повторов в линиях так, чтобы с каждой стороны было видно ровно указанное число башен.',
    enter: startSkyscrapers
  });
  registerGame({
    id: 'rushhour', title: 'Парковка', icon: 'car', tag: 'логика',
    meta: { dir: 'low', unit: 'ход', stars: [30, 18, 10] },
    info: 'Классическая головоломка 6×6: сдвигайте машины по их осям, чтобы вывезти лаймовый автомобиль к выходу справа. 15 проверенных уровней.',
    enter: startRushHour
  });
  registerGame({
    id: 'flood', title: 'Заливка', icon: 'palette', tag: 'логика',
    meta: { dir: 'win', unit: 'сер.', stars: [1, 3, 6] },
    info: 'Перекрашивайте область от верхнего левого угла, чтобы залить всё поле 10×10 (22 хода) или 12×12 (25 ходов) одним цветом.',
    enter: startFlood
  });
  registerGame({
    id: 'samegame', title: 'Клик-мания', icon: 'block', tag: 'логика',
    meta: { dir: 'high', unit: 'очк', stars: [300, 700, 1400] },
    info: 'SameGame 10×10: убирайте группы одинаковых блоков за n×(n−1) очков с гравитацией и сдвигом столбцов. За полную очистку +200 бонус.',
    enter: startSameGame
  });
  registerGame({
    id: 'match3', title: 'Три в ряд', icon: 'spark', tag: 'логика',
    meta: { dir: 'high', unit: 'очк', stars: [400, 900, 1600] },
    info: 'Обменивайте соседние кристаллы за 25 ходов. Комбинации 4+ очищают целую линию, каскады дают множитель комбо, при тупике поле перемешивается.',
    enter: startMatch3
  });
  registerGame({
    id: 'threes', title: 'Тройки', icon: 'merge', tag: 'логика',
    meta: { dir: 'high', unit: 'очк', stars: [300, 900, 2200] },
    info: 'Аутентичная игра Threes! 4×4: каждый ход сдвигает плитки на 1 клетку. Складывайте 1+2 в 3 и пары равных чисел с предпросмотром следующей плитки.',
    enter: startThrees
  });
  registerGame({
    id: 'unroll', title: 'Шар в пути', icon: 'puzzle', tag: 'логика',
    meta: { dir: 'low', unit: 'ход', stars: [25, 14, 8] },
    info: 'Передвигайте плитки с трубами на поле 4×4, чтобы проложить непрерывный путь от старта до финиша. 12 проверенных уровней.',
    enter: startUnroll
  });
  registerGame({
    id: 'knight', title: 'Ход конём', icon: 'crown', tag: 'логика',
    meta: { dir: 'high', unit: 'кл.', stars: [18, 23, 25] },
    info: 'Обойдите доску 5×5 или 6×6 ходом коня без повторов. Есть отмена хода и подсказка по правилу Варнсдорфа.',
    enter: startKnight
  });
  registerGame({
    id: 'mirror', title: 'Зеркала', icon: 'bolt', tag: 'логика',
    meta: { dir: 'low', unit: 'ход', stars: [18, 10, 5] },
    info: 'Устанавливайте зеркала / и \\ на поле 6×6, чтобы направить лазер через все кристаллы в приёмник. 12 проверенных уровней.',
    enter: startMirror
  });
  registerGame({
    id: 'amaze', title: 'Краска', icon: 'palette', tag: 'логика',
    meta: { dir: 'low', unit: 'ход', stars: [24, 15, 9] },
    info: 'Слайд-головоломка 7×7: катите шар от стены к стене свайпами или джойстиком, чтобы закрасить 100% пола лабиринта. 12 уровней.',
    enter: startAmaze
  });
})();
