(function () {
  'use strict';

  /* ---------- shared helpers ---------- */
  var ARC_COLORS = [
    '#3b82f6', '#ef4444', '#f59e0b', '#10b981',
    '#a855f7', '#06b6d4', '#ec4899', '#f97316'
  ];

  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function dist(ax, ay, bx, by) {
    var dx = bx - ax, dy = by - ay;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function distSq(ax, ay, bx, by) {
    var dx = bx - ax, dy = by - ay;
    return dx * dx + dy * dy;
  }

  function rrPath(ctx, x, y, w, h, r) {
    var rr = Math.min(r || 0, Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function fillRR(ctx, x, y, w, h, r) {
    rrPath(ctx, x, y, w, h, r);
    ctx.fill();
  }

  function strokeRR(ctx, x, y, w, h, r) {
    rrPath(ctx, x, y, w, h, r);
    ctx.stroke();
  }

  function segDistSq(px, py, ax, ay, bx, by) {
    var vx = bx - ax, vy = by - ay;
    var len2 = vx * vx + vy * vy;
    if (len2 < 0.0001) return distSq(px, py, ax, ay);
    var t = clamp(((px - ax) * vx + (py - ay) * vy) / len2, 0, 1);
    return distSq(px, py, ax + t * vx, ay + t * vy);
  }

  function getPtr(cv, e, W, H) {
    var r = cv.getBoundingClientRect ? cv.getBoundingClientRect() : { left: 0, top: 0, width: W, height: H };
    var rw = r.width || W, rh = r.height || H;
    return {
      x: (e.clientX - r.left) * (W / rw),
      y: (e.clientY - r.top) * (H / rh)
    };
  }

  function bindPtr(cv, W, H, h) {
    var activePid = null;
    function down(e) {
      e.preventDefault();
      if (activePid !== null) return;
      activePid = e.pointerId !== undefined ? e.pointerId : 0;
      try { if (cv.setPointerCapture && e.pointerId !== undefined) cv.setPointerCapture(e.pointerId); } catch (err) {}
      if (h.down) h.down(getPtr(cv, e, W, H), e);
    }
    function move(e) {
      var pid = e.pointerId !== undefined ? e.pointerId : 0;
      if (activePid === null || pid !== activePid) return;
      e.preventDefault();
      if (h.move) h.move(getPtr(cv, e, W, H), e);
    }
    function up(e) {
      var pid = e.pointerId !== undefined ? e.pointerId : 0;
      if (activePid === null || pid !== activePid) return;
      e.preventDefault();
      try { if (cv.releasePointerCapture && e.pointerId !== undefined) cv.releasePointerCapture(e.pointerId); } catch (err) {}
      activePid = null;
      if (h.up) h.up(getPtr(cv, e, W, H), e);
    }
    function cancel(e) {
      var pid = e.pointerId !== undefined ? e.pointerId : 0;
      if (activePid === null || pid !== activePid) return;
      try { if (cv.releasePointerCapture && e.pointerId !== undefined) cv.releasePointerCapture(e.pointerId); } catch (err) {}
      activePid = null;
      if (h.cancel) h.cancel(e);
      else if (h.up) h.up(getPtr(cv, e, W, H), e);
    }
    cv.addEventListener('pointerdown', down, { passive: false });
    cv.addEventListener('pointermove', move, { passive: false });
    cv.addEventListener('pointerup', up, { passive: false });
    cv.addEventListener('pointercancel', cancel);
    return function unbind() {
      activePid = null;
      cv.removeEventListener('pointerdown', down);
      cv.removeEventListener('pointermove', move);
      cv.removeEventListener('pointerup', up);
      cv.removeEventListener('pointercancel', cancel);
    };
  }

  function bindKeys(onDown, onUp) {
    function kd(e) { if (onDown) onDown(e); }
    function ku(e) { if (onUp) onUp(e); }
    document.addEventListener('keydown', kd);
    if (onUp) document.addEventListener('keyup', ku);
    return function unbind() {
      document.removeEventListener('keydown', kd);
      if (onUp) document.removeEventListener('keyup', ku);
    };
  }

  function makeFx() {
    var ps = [], rings = [], pops = [];
    return {
      burst: function (x, y, col, n, spd, life) {
        var count = n || 10, s = spd || 130, l = life || 0.45;
        for (var i = 0; i < count; i++) {
          var a = Math.random() * Math.PI * 2;
          var sp = s * (0.35 + Math.random() * 0.75);
          ps.push({
            x: x, y: y,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            r: 2 + Math.random() * 3,
            col: col,
            t: l * (0.65 + Math.random() * 0.45),
            max: l
          });
        }
      },
      ring: function (x, y, r0, r1, col, life) {
        rings.push({ x: x, y: y, r0: r0, r1: r1, col: col, t: life || 0.35, max: life || 0.35 });
      },
      pop: function (x, y, txt, col) {
        pops.push({ x: x, y: y, txt: txt, col: col, t: 0.75, max: 0.75 });
      },
      step: function (dt) {
        var i;
        for (i = ps.length - 1; i >= 0; i--) {
          var p = ps[i];
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 180 * dt;
          p.t -= dt;
          if (p.t <= 0) ps.splice(i, 1);
        }
        for (i = rings.length - 1; i >= 0; i--) {
          rings[i].t -= dt;
          if (rings[i].t <= 0) rings.splice(i, 1);
        }
        for (i = pops.length - 1; i >= 0; i--) {
          pops[i].y -= 36 * dt;
          pops[i].t -= dt;
          if (pops[i].t <= 0) pops.splice(i, 1);
        }
      },
      draw: function (ctx) {
        var i;
        for (i = 0; i < rings.length; i++) {
          var rg = rings[i];
          var k = 1 - rg.t / rg.max;
          ctx.save();
          ctx.globalAlpha = clamp(1 - k, 0, 1) * 0.8;
          ctx.strokeStyle = rg.col;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(rg.x, rg.y, lerp(rg.r0, rg.r1, k), 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        for (i = 0; i < ps.length; i++) {
          var p = ps[i];
          ctx.save();
          ctx.globalAlpha = clamp(p.t / p.max, 0, 1);
          ctx.fillStyle = p.col;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        for (i = 0; i < pops.length; i++) {
          var tx = pops[i];
          ctx.save();
          ctx.globalAlpha = clamp(tx.t / tx.max, 0, 1);
          ctx.fillStyle = tx.col;
          ctx.font = 'bold 14px ui-monospace, monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(tx.txt, tx.x, tx.y);
          ctx.restore();
        }
      },
      clear: function () { ps.length = 0; rings.length = 0; pops.length = 0; }
    };
  }

  function drawHud(ctx, th, W, left, mid, right) {
    ctx.save();
    ctx.fillStyle = th.light ? 'rgba(255,255,255,0.78)' : 'rgba(15,20,28,0.68)';
    ctx.fillRect(0, 0, W, 32);
    ctx.strokeStyle = th.border;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 32.5);
    ctx.lineTo(W, 32.5);
    ctx.stroke();
    ctx.font = '700 13px ui-monospace, monospace';
    ctx.textBaseline = 'middle';
    if (left !== undefined && left !== '') {
      ctx.fillStyle = th.strong;
      ctx.textAlign = 'left';
      ctx.fillText(String(left), 12, 16);
    }
    if (mid !== undefined && mid !== '') {
      ctx.fillStyle = th.accent;
      ctx.textAlign = 'center';
      ctx.fillText(String(mid), W / 2, 16);
    }
    if (right !== undefined && right !== '') {
      ctx.fillStyle = th.muted;
      ctx.textAlign = 'right';
      ctx.fillText(String(right), W - 12, 16);
    }
    ctx.restore();
  }

  function addUnderCanvas(sc, html) {
    var wrap = sc.cv.parentNode;
    if (!wrap) return null;
    var box = document.createElement('div');
    box.className = 'pk-row';
    box.style.maxWidth = sc.W + 'px';
    box.innerHTML = html;
    var hint = wrap.querySelector('.canvas-hint');
    if (hint) wrap.insertBefore(box, hint);
    else wrap.appendChild(box);
    return box;
  }

  function finishOnce(opts) {
    if (!gameAlive) return;
    gameFinish(opts);
  }

  /* =========================================================
     1. DOODLE JUMP — Прыгун вверх
     ========================================================= */
  function startDoodle() {
    var W = 360, H = 480;
    var stopFn = null, unPtr = null, unKey = null, bag = timerBag();
    var sc, ctx, fx = makeFx();
    var px, py, vx, vy, camY, maxClimb, score, plats, ended, keys, dragActive, lastDragX, faceDir;
    var starsBg = [];

    function cleanup() {
      if (stopFn) { stopFn(); stopFn = null; }
      if (unPtr) { unPtr(); unPtr = null; }
      if (unKey) { unKey(); unKey = null; }
      bag.clear();
    }
    gameCleanup = cleanup;

    function spawnPlat(y, forceSolid) {
      var h = Math.max(0, maxClimb / 10);
      var pw = clamp(68 - h * 0.012, 52, 68);
      var x = 10 + Math.random() * (W - pw - 20);
      var type = 'normal';
      var r = Math.random();
      if (!forceSolid) {
        if (r < clamp(0.14 + h * 0.00025, 0.14, 0.34)) type = 'move';
        else if (r < 0.44 && h > 15) type = 'spring';
      }
      var plat = {
        x: x, y: y, w: pw, h: 12,
        type: type,
        dir: Math.random() < 0.5 ? -1 : 1,
        spd: 48 + Math.random() * clamp(40 + h * 0.08, 40, 120),
        broken: false,
        bounceT: 0
      };
      plats.push(plat);
      if (!forceSolid && Math.random() < 0.28) {
        var bx = 12 + Math.random() * (W - 70);
        if (Math.abs(bx - x) > 58) {
          plats.push({
            x: bx, y: y - 16 + Math.random() * 32, w: 54, h: 10,
            type: 'break', dir: 0, spd: 0, broken: false, bounceT: 0
          });
        }
      }
    }

    function begin() {
      cleanup();
      sc = makeCanvas('Веди палец влево-вправо или жми стрелки', W, H);
      if (!sc) return;
      ctx = sc.ctx;
      fx.clear();
      ended = false;
      keys = {};
      dragActive = false;
      lastDragX = 0;
      faceDir = 1;
      px = W / 2;
      py = H - 108;
      vx = 0;
      vy = -560;
      camY = 0;
      maxClimb = 0;
      score = 0;
      plats = [];
      starsBg = [];
      for (var i = 0; i < 36; i++) {
        starsBg.push({ x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 1.6 });
      }
      plats.push({ x: W / 2 - 42, y: H - 62, w: 84, h: 12, type: 'normal', dir: 0, spd: 0, broken: false, bounceT: 0 });
      var y = H - 122;
      while (y > -120) {
        spawnPlat(y, y > H - 220);
        y -= 58 + Math.random() * 26;
      }

      unPtr = bindPtr(sc.cv, W, H, {
        down: function (p) { dragActive = true; lastDragX = p.x; },
        move: function (p) {
          if (!dragActive) return;
          var dx = (p.x - lastDragX) * 1.18;
          lastDragX = p.x;
          px += dx;
          if (Math.abs(dx) > 0.6) faceDir = dx > 0 ? 1 : -1;
        },
        up: function () { dragActive = false; }
      });

      unKey = bindKeys(
        function (e) {
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'a' || e.key === 'd') {
            e.preventDefault();
            keys[e.key] = true;
          }
        },
        function (e) { keys[e.key] = false; }
      );

      stopFn = startLoop(function (dt) {
        if (ended) return false;
        step(dt);
        draw();
        return !ended;
      });
    }

    function step(dt) {
      var prevY = py;
      var move = 0;
      if (keys.ArrowLeft || keys.a) move -= 1;
      if (keys.ArrowRight || keys.d) move += 1;
      if (move !== 0) {
        vx = lerp(vx, move * 290, clamp(dt * 12, 0, 1));
        faceDir = move;
      } else {
        vx *= Math.pow(0.08, dt);
      }
      px += vx * dt;
      if (px < 0) px += W;
      if (px > W) px -= W;

      vy += 1160 * dt;
      py += vy * dt;

      var i, p;
      for (i = 0; i < plats.length; i++) {
        p = plats[i];
        if (p.bounceT > 0) p.bounceT -= dt;
        if (p.type === 'move') {
          p.x += p.dir * p.spd * dt;
          if (p.x < 8) { p.x = 8; p.dir = 1; }
          if (p.x + p.w > W - 8) { p.x = W - 8 - p.w; p.dir = -1; }
        }
      }

      if (vy > 0) {
        for (i = 0; i < plats.length; i++) {
          p = plats[i];
          if (p.broken) continue;
          var overX = (px + 14 > p.x && px - 14 < p.x + p.w) ||
            (px - W + 14 > p.x && px - W - 14 < p.x + p.w) ||
            (px + W + 14 > p.x && px + W - 14 < p.x + p.w);
          if (overX && prevY + 16 <= p.y + 8 && py + 16 >= p.y) {
            if (p.type === 'break') {
              p.broken = true;
              fx.burst(p.x + p.w / 2, p.y, '#a855f7', 8, 110, 0.4);
              sfx('bad');
              continue;
            }
            if (p.type === 'spring') {
              vy = -880;
              p.bounceT = 0.25;
              fx.ring(p.x + p.w / 2, p.y, 6, 36, '#f59e0b', 0.35);
              fx.burst(px, p.y, '#f59e0b', 12, 160, 0.45);
              fx.pop(px, p.y - 12, 'ПРУЖИНА!', '#f59e0b');
              sfx('good', 4);
              haptic(12);
            } else {
              vy = -565;
              p.bounceT = 0.14;
              fx.burst(px, p.y, '#10b981', 5, 70, 0.28);
              sfx('tap');
            }
            py = p.y - 16;
            break;
          }
        }
      }

      var targetCam = py - H * 0.42;
      if (targetCam < camY) {
        camY = targetCam;
        var climb = -camY;
        if (climb > maxClimb) {
          maxClimb = climb;
          score = Math.floor(maxClimb / 10);
        }
      }

      var highestY = plats.length ? plats[plats.length - 1].y : camY;
      for (i = 0; i < plats.length; i++) {
        if (plats[i].type !== 'break' && plats[i].y < highestY) highestY = plats[i].y;
      }
      while (highestY > camY - 120) {
        var gap = 58 + Math.random() * clamp(28 + score * 0.03, 28, 36);
        highestY -= gap;
        spawnPlat(highestY, false);
      }

      for (i = plats.length - 1; i >= 0; i--) {
        if (plats[i].y - camY > H + 40) plats.splice(i, 1);
      }

      fx.step(dt);

      if (py - camY > H + 38) {
        ended = true;
        cleanup();
        finishOnce({
          icon: 'flight',
          score: score,
          numScore: score,
          won: score >= 150,
          unit: 'м',
          rank: score >= 1500 ? 'орбита' : score >= 700 ? 'высоко!' : score >= 250 ? 'отлично' : score >= 150 ? 'хорошо' : 'сорвался',
          stats: 'Высота подъёма: ' + score + ' м',
          share: 'Прыгун вверх: ' + score + ' м',
          again: begin
        });
      }
    }

    function drawJumper(cx, cy, th) {
      ctx.save();
      ctx.translate(cx, cy);
      var stretch = clamp(-vy / 1500, -0.18, 0.22);
      ctx.scale(1 - stretch * 0.5, 1 + stretch);
      ctx.fillStyle = th.accent;
      ctx.beginPath();
      ctx.arc(0, -4, 14, Math.PI, 0);
      ctx.lineTo(14, 10);
      ctx.lineTo(-14, 10);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = th.strong;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = th.strong;
      ctx.fillRect(-10, 10, 5, 6);
      ctx.fillRect(5, 10, 5, 6);
      var ex = faceDir * 4;
      ctx.fillStyle = th.light ? '#0f172a' : '#0b0f17';
      ctx.beginPath();
      ctx.arc(ex - 3, -4, 2.2, 0, Math.PI * 2);
      ctx.arc(ex + 5, -4, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function draw() {
      var th = canvasTheme();
      ctx.fillStyle = th.bg;
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = th.border;
      ctx.lineWidth = 1;
      var off = ((-camY * 0.35) % 40 + 40) % 40;
      ctx.globalAlpha = 0.28;
      for (var gy = off; gy < H; gy += 40) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
      }
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = th.muted;
      for (var s = 0; s < starsBg.length; s++) {
        var st = starsBg[s];
        var sy = ((st.y - camY * 0.18) % H + H) % H;
        ctx.beginPath();
        ctx.arc(st.x, sy, st.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.save();
      ctx.translate(0, -camY);

      for (var i = 0; i < plats.length; i++) {
        var p = plats[i];
        if (p.broken) continue;
        var dy = p.bounceT > 0 ? 4 : 0;
        if (p.type === 'move') {
          ctx.fillStyle = '#06b6d4';
          fillRR(ctx, p.x, p.y + dy, p.w, p.h, 6);
        } else if (p.type === 'break') {
          ctx.fillStyle = '#a855f7';
          ctx.globalAlpha = 0.72;
          fillRR(ctx, p.x, p.y, p.w, p.h, 4);
          ctx.strokeStyle = th.bg;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(p.x + p.w * 0.45, p.y);
          ctx.lineTo(p.x + p.w * 0.55, p.y + p.h * 0.55);
          ctx.lineTo(p.x + p.w * 0.42, p.y + p.h);
          ctx.stroke();
          ctx.globalAlpha = 1;
        } else {
          ctx.fillStyle = '#10b981';
          fillRR(ctx, p.x, p.y + dy, p.w, p.h, 6);
          if (p.type === 'spring') {
            var sx = p.x + p.w / 2;
            ctx.fillStyle = '#f59e0b';
            fillRR(ctx, sx - 11, p.y - 7 + dy, 22, 7, 3);
            ctx.strokeStyle = '#b45309';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(sx - 8, p.y - 3 + dy);
            ctx.lineTo(sx + 8, p.y - 3 + dy);
            ctx.stroke();
          }
        }
      }

      drawJumper(px, py, th);
      if (px < 22) drawJumper(px + W, py, th);
      if (px > W - 22) drawJumper(px - W, py, th);

      fx.draw(ctx);
      ctx.restore();

      drawHud(ctx, th, W, score + ' м', 'ЦЕЛЬ 150 м', vy < -600 ? 'БУСТ' : '');
    }

    gameLobby('flight', 'Прыгун вверх', 'Веди палец влево-вправо, прыгай по платформам и пружинам. Край экрана зациклен.', 'Начать', begin);
  }

  /* =========================================================
     2. HELIX DROP — Спираль
     ========================================================= */
  function startHelix() {
    var W = 360, H = 480;
    var SEGS = 12, FLOOR_GAP = 78, BALL_R = 11, CYL_W = 240;
    var stopFn = null, unPtr = null, unKey = null;
    var sc, ctx, fx = makeFx();
    var rot, dragActive, lastX, keys, ballY, ballVy, camY, floors, cleared, comboPass, smash, ended, nextFloorIdx, squash;

    function cleanup() {
      if (stopFn) { stopFn(); stopFn = null; }
      if (unPtr) { unPtr(); unPtr = null; }
      if (unKey) { unKey(); unKey = null; }
    }
    gameCleanup = cleanup;

    function makeFloor(idx) {
      var gapLen = idx < 5 ? 4 : 3;
      var gapStart = rnd(SEGS);
      var sec = [];
      for (var i = 0; i < SEGS; i++) sec.push('solid');
      for (var g = 0; g < gapLen; g++) sec[(gapStart + g) % SEGS] = 'gap';
      if (idx >= 2) {
        var hazards = idx < 8 ? 1 : idx < 18 ? 2 : 3;
        var tries = 0;
        while (hazards > 0 && tries < 40) {
          tries++;
          var hIdx = rnd(SEGS);
          if (sec[hIdx] === 'solid') {
            if (idx === 2 && hIdx === 0) continue;
            sec[hIdx] = 'danger';
            hazards--;
          }
        }
      }
      return { idx: idx, y: 150 + idx * FLOOR_GAP, sec: sec, broken: false, passed: false, breakT: 0 };
    }

    function begin() {
      cleanup();
      sc = makeCanvas('Веди палец влево-вправо, чтобы крутить башню', W, H);
      if (!sc) return;
      ctx = sc.ctx;
      fx.clear();
      ended = false;
      rot = 0;
      dragActive = false;
      lastX = 0;
      keys = {};
      ballY = 100;
      ballVy = 0;
      camY = 0;
      cleared = 0;
      comboPass = 0;
      smash = false;
      squash = 0;
      floors = [];
      nextFloorIdx = 0;
      // Guarantee sector 0 on floor 0 is solid so ball bounces safely on frame 1
      var f0 = makeFloor(0);
      f0.sec = [];
      for (var i = 0; i < SEGS; i++) f0.sec.push('solid');
      f0.sec[3] = 'gap'; f0.sec[4] = 'gap'; f0.sec[5] = 'gap'; f0.sec[6] = 'gap';
      floors.push(f0);
      nextFloorIdx = 1;
      for (var k = 1; k < 10; k++) {
        floors.push(makeFloor(nextFloorIdx++));
      }

      unPtr = bindPtr(sc.cv, W, H, {
        down: function (p) { dragActive = true; lastX = p.x; },
        move: function (p) {
          if (!dragActive) return;
          rot += (p.x - lastX) * 0.014;
          lastX = p.x;
        },
        up: function () { dragActive = false; }
      });

      unKey = bindKeys(
        function (e) {
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); keys[e.key] = true; }
        },
        function (e) { keys[e.key] = false; }
      );

      stopFn = startLoop(function (dt) {
        if (ended) return false;
        step(dt);
        draw();
        return !ended;
      });
    }

    function frontSector() {
      var a = ((-rot) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      return Math.floor(a / (Math.PI * 2 / SEGS)) % SEGS;
    }

    function step(dt) {
      if (keys.ArrowLeft) rot += 2.6 * dt;
      if (keys.ArrowRight) rot -= 2.6 * dt;
      if (squash > 0) squash = Math.max(0, squash - dt * 5);

      var prevY = ballY;
      ballVy += 1020 * dt;
      if (ballVy > 720) ballVy = 720;
      ballY += ballVy * dt;

      var secIdx = frontSector();
      for (var i = 0; i < floors.length; i++) {
        var fl = floors[i];
        if (fl.broken) { fl.breakT += dt; continue; }
        if (!fl.passed && ballVy > 0 && prevY + BALL_R <= fl.y + 8 && ballY + BALL_R >= fl.y) {
          var kind = fl.sec[secIdx];
          if (kind === 'gap') {
            fl.passed = true;
            cleared++;
            comboPass++;
            if (comboPass >= 2) {
              smash = true;
              fx.pop(W / 2, fl.y - camY - 12, 'ТАРАН!', '#f97316');
            }
            fx.ring(W / 2, fl.y - camY, 8, 38, smash ? '#f97316' : '#06b6d4', 0.3);
            sfx('good', Math.min(6, comboPass));
          } else if (smash) {
            fl.broken = true;
            fl.passed = true;
            cleared++;
            smash = false;
            comboPass = 0;
            ballVy = -335;
            ballY = fl.y - BALL_R;
            squash = 1;
            fx.burst(W / 2, fl.y - camY, '#f97316', 18, 190, 0.5);
            fx.pop(W / 2, fl.y - camY - 22, 'ПРОБИТО!', '#f97316');
            sfx('clear');
            haptic(16);
          } else if (kind === 'danger') {
            ended = true;
            fx.burst(W / 2, fl.y - camY, '#ef4444', 20, 170, 0.55);
            cleanup();
            finishOnce({
              icon: 'drop',
              score: cleared,
              numScore: cleared,
              won: cleared >= 8,
              unit: 'эт.',
              rank: cleared >= 50 ? 'мастер спирали' : cleared >= 25 ? 'отлично' : cleared >= 10 ? 'хорошо' : cleared >= 8 ? 'пройдено' : 'шипы!',
              stats: 'Пройдено этажей: ' + cleared,
              share: 'Спираль: ' + cleared + ' эт.',
              again: begin
            });
            return;
          } else {
            ballY = fl.y - BALL_R;
            ballVy = -355;
            comboPass = 0;
            squash = 1;
            fx.burst(W / 2, fl.y - camY, '#3b82f6', 6, 80, 0.28);
            sfx('tap');
          }
        }
      }

      var targetCam = ballY - 165;
      if (targetCam > camY) camY = lerp(camY, targetCam, clamp(dt * 9, 0, 1));

      while (floors[floors.length - 1].y < camY + H + 120) {
        floors.push(makeFloor(nextFloorIdx++));
      }
      while (floors.length && floors[0].y < camY - 120) {
        floors.shift();
      }
      fx.step(dt);
    }

    function draw() {
      var th = canvasTheme();
      ctx.fillStyle = th.bg;
      ctx.fillRect(0, 0, W, H);

      // Central column
      var colX = W / 2 - 36;
      ctx.fillStyle = th.light ? '#cbd5e1' : '#1e293b';
      ctx.fillRect(colX, 0, 72, H);
      ctx.strokeStyle = th.border;
      ctx.lineWidth = 1;
      ctx.strokeRect(colX, 0, 72, H);

      var segAng = Math.PI * 2 / SEGS;
      for (var i = floors.length - 1; i >= 0; i--) {
        var fl = floors[i];
        var sy = fl.y - camY;
        if (sy < -30 || sy > H + 30) continue;
        if (fl.broken) {
          ctx.globalAlpha = clamp(1 - fl.breakT * 2.6, 0, 1);
          sy += fl.breakT * 60;
        }
        // Draw back-half then front-half sectors
        for (var pass = 0; pass < 2; pass++) {
          for (var s = 0; s < SEGS; s++) {
            var kind = fl.sec[s];
            if (kind === 'gap') continue;
            var a0 = rot + s * segAng + Math.PI / 2 - segAng / 2;
            var a1 = a0 + segAng;
            var am = (a0 + a1) / 2;
            var front = Math.sin(am) >= 0;
            if ((pass === 0 && front) || (pass === 1 && !front)) continue;
            var x0 = W / 2 + Math.cos(a0) * (CYL_W / 2);
            var x1 = W / 2 + Math.cos(a1) * (CYL_W / 2);
            var yOff = Math.sin(am) * 14;
            var left = Math.min(x0, x1);
            var w = Math.abs(x1 - x0) + 1;
            var h = front ? 18 : 11;
            if (kind === 'danger') {
              ctx.fillStyle = front ? '#ef4444' : '#991b1b';
            } else {
              ctx.fillStyle = front ? (fl.idx % 2 === 0 ? '#3b82f6' : '#06b6d4') : (th.light ? '#94a3b8' : '#334155');
            }
            fillRR(ctx, left, sy + yOff, w, h, 3);
            if (front) {
              ctx.fillStyle = kind === 'danger' ? '#fca5a5' : 'rgba(255,255,255,0.22)';
              ctx.fillRect(left + 1, sy + yOff + 1, Math.max(0, w - 2), 3);
            }
          }
        }
        ctx.globalAlpha = 1;
      }

      // Ball shadow & body
      var by = ballY - camY;
      ctx.save();
      ctx.translate(W / 2, by);
      ctx.scale(1 + squash * 0.25, 1 - squash * 0.22);
      if (smash) {
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, BALL_R + 5, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = smash ? '#f97316' : th.accent;
      ctx.beginPath();
      ctx.arc(0, 0, BALL_R, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = th.strong;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(-3, -3, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      fx.draw(ctx);
      drawHud(ctx, th, W, cleared + ' эт.', smash ? 'ТАРАН ГОТОВ' : 'ЦЕЛЬ 8 эт.', comboPass > 0 ? 'x' + comboPass : '');
    }

    gameLobby('drop', 'Спираль', 'Крути башню, проваливайся в щели и избегай красных шипов. Два этажа подряд заряжают таран.', 'Начать', begin);
  }

  /* =========================================================
     3. BUBBLE SHOOTER — Пузыри
     ========================================================= */
  function startBubble() {
    var W = 360, H = 480;
    var R = 16, DIAM = 32, ROW_H = 27.5, MAX_COLS = 10, SHOOT_X = W / 2, SHOOT_Y = H - 46;
    var COLORS = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#a855f7'];
    var stopFn = null, unPtr = null, unKey = null;
    var sc, ctx, fx = makeFx();
    var grid, gridTop, shots, score, curCol, nextCol, shot, falling, aiming, aimAng, ended;

    function cleanup() {
      if (stopFn) { stopFn(); stopFn = null; }
      if (unPtr) { unPtr(); unPtr = null; }
      if (unKey) { unKey(); unKey = null; }
    }
    gameCleanup = cleanup;

    function colsForRow(r) { return r % 2 === 0 ? MAX_COLS : MAX_COLS - 1; }
    function cellPos(r, c) {
      var xOff = r % 2 === 0 ? 20 : 36;
      return { x: xOff + c * DIAM, y: gridTop + r * ROW_H + R };
    }

    function neighbors(r, c) {
      var odd = r % 2 === 1;
      var dirs = odd
        ? [[-1, 0], [-1, 1], [0, -1], [0, 1], [1, 0], [1, 1]]
        : [[-1, -1], [-1, 0], [0, -1], [0, 1], [1, -1], [1, 0]];
      var out = [];
      for (var i = 0; i < dirs.length; i++) {
        var nr = r + dirs[i][0], nc = c + dirs[i][1];
        if (nr >= 0 && nr < grid.length && nc >= 0 && nc < colsForRow(nr)) out.push([nr, nc]);
      }
      return out;
    }

    function pickColor() {
      var present = {}, list = [];
      for (var r = 0; r < grid.length; r++) {
        for (var c = 0; c < grid[r].length; c++) {
          var v = grid[r][c];
          if (v >= 0 && !present[v]) { present[v] = true; list.push(v); }
        }
      }
      if (list.length) return list[rnd(list.length)];
      return rnd(score > 150 ? 5 : 4);
    }

    function initRows() {
      grid = [];
      var maxC = score > 150 ? 5 : 4;
      for (var r = 0; r < 14; r++) {
        var row = [];
        for (var c = 0; c < colsForRow(r); c++) {
          row.push(r < 5 ? rnd(maxC) : -1);
        }
        grid.push(row);
      }
      gridTop = 36;
    }

    function begin() {
      cleanup();
      sc = makeCanvas('Тяни для прицела, отпусти — выстрел', W, H);
      if (!sc) return;
      ctx = sc.ctx;
      fx.clear();
      ended = false;
      score = 0;
      shots = 0;
      shot = null;
      falling = [];
      aiming = false;
      aimAng = -Math.PI / 2;
      initRows();
      curCol = pickColor();
      nextCol = pickColor();

      function updateAim(p) {
        var dx = p.x - SHOOT_X, dy = p.y - SHOOT_Y;
        if (dy > -16) return false;
        aimAng = clamp(Math.atan2(dy, dx), -Math.PI + 0.16, -0.16);
        return true;
      }

      unPtr = bindPtr(sc.cv, W, H, {
        down: function (p) {
          if (ended || shot) return;
          // Tap next bubble preview to swap colors
          if (dist(p.x, p.y, SHOOT_X - 78, SHOOT_Y + 4) < 28) {
            var tmp = curCol; curCol = nextCol; nextCol = tmp;
            sfx('tap');
            return;
          }
          if (updateAim(p)) aiming = true;
        },
        move: function (p) {
          if (!aiming || shot) return;
          updateAim(p);
        },
        up: function () {
          if (!aiming || shot || ended) { aiming = false; return; }
          aiming = false;
          fire();
        },
        cancel: function () { aiming = false; }
      });

      unKey = bindKeys(function (e) {
        if (ended || shot) return;
        if (e.key === 'ArrowLeft') { e.preventDefault(); aimAng = clamp(aimAng - 0.08, -Math.PI + 0.16, -0.16); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); aimAng = clamp(aimAng + 0.08, -Math.PI + 0.16, -0.16); }
        else if (e.key === ' ') { e.preventDefault(); fire(); }
      });

      stopFn = startLoop(function (dt) {
        if (ended) return false;
        step(dt);
        draw();
        return !ended;
      });
    }

    function fire() {
      var spd = 590;
      shot = {
        x: SHOOT_X, y: SHOOT_Y,
        vx: Math.cos(aimAng) * spd,
        vy: Math.sin(aimAng) * spd,
        col: curCol
      };
      curCol = nextCol;
      nextCol = pickColor();
      sfx('tap');
    }

    function snapAndResolve(x, y, col) {
      var bestR = 0, bestC = 0, bestD = 1e9;
      for (var r = 0; r < grid.length; r++) {
        for (var c = 0; c < grid[r].length; c++) {
          if (grid[r][c] !== -1) continue;
          var pos = cellPos(r, c);
          var d = distSq(x, y, pos.x, pos.y);
          if (d < bestD) { bestD = d; bestR = r; bestC = c; }
        }
      }
      grid[bestR][bestC] = col;

      // BFS match same color
      var visited = {}, queue = [[bestR, bestC]], group = [];
      visited[bestR + ',' + bestC] = true;
      while (queue.length) {
        var cur = queue.shift();
        group.push(cur);
        var nbs = neighbors(cur[0], cur[1]);
        for (var i = 0; i < nbs.length; i++) {
          var nr = nbs[i][0], nc = nbs[i][1];
          var key = nr + ',' + nc;
          if (!visited[key] && grid[nr][nc] === col) {
            visited[key] = true;
            queue.push([nr, nc]);
          }
        }
      }

      if (group.length >= 3) {
        for (var g = 0; g < group.length; g++) {
          var gr = group[g][0], gc = group[g][1];
          var gp = cellPos(gr, gc);
          fx.burst(gp.x, gp.y, COLORS[col], 7, 130, 0.42);
          grid[gr][gc] = -1;
        }
        var pts = group.length * 15;
        score += pts;
        var sp = cellPos(bestR, bestC);
        fx.pop(sp.x, sp.y, '+' + pts, COLORS[col]);
        sfx('clear');
        haptic(10);

        // Drop detached clusters
        var anch = {}, aq = [];
        for (var c0 = 0; c0 < grid[0].length; c0++) {
          if (grid[0][c0] !== -1) { anch['0,' + c0] = true; aq.push([0, c0]); }
        }
        while (aq.length) {
          var a = aq.shift();
          var an = neighbors(a[0], a[1]);
          for (var j = 0; j < an.length; j++) {
            var ar = an[j][0], ac = an[j][1];
            var ak = ar + ',' + ac;
            if (!anch[ak] && grid[ar][ac] !== -1) {
              anch[ak] = true;
              aq.push([ar, ac]);
            }
          }
        }
        var dropped = 0;
        for (var dr = 0; dr < grid.length; dr++) {
          for (var dc = 0; dc < grid[dr].length; dc++) {
            if (grid[dr][dc] !== -1 && !anch[dr + ',' + dc]) {
              var dp = cellPos(dr, dc);
              falling.push({ x: dp.x, y: dp.y, vx: (Math.random() - 0.5) * 90, vy: -80 - Math.random() * 60, col: grid[dr][dc] });
              grid[dr][dc] = -1;
              dropped++;
            }
          }
        }
        if (dropped > 0) {
          score += dropped * 25;
          fx.pop(W / 2, SHOOT_Y - 120, 'СБРОС +' + (dropped * 25), '#10b981');
          sfx('good', 4);
        }
      }

      shots++;
      if (shots % 6 === 0) {
        gridTop += ROW_H;
        fx.pop(W / 2, gridTop + 16, 'СДВИГ ВНИЗ', '#f59e0b');
      }

      // Check empty board clear bonus
      var any = false;
      for (var er = 0; er < grid.length; er++) {
        for (var ec = 0; ec < grid[er].length; ec++) {
          if (grid[er][ec] !== -1) { any = true; break; }
        }
        if (any) break;
      }
      if (!any) {
        score += 200;
        fx.pop(W / 2, 160, 'ПОЛЕ ЧИСТО +200', '#10b981');
        sfx('win');
        initRows();
      } else {
        // Ensure current/next colors exist
        if (shots > 0) curCol = pickColorIfEmpty(curCol);
      }

      // Check danger line
      for (var lr = 0; lr < grid.length; lr++) {
        for (var lc = 0; lc < grid[lr].length; lc++) {
          if (grid[lr][lc] !== -1 && cellPos(lr, lc).y + R >= SHOOT_Y - 38) {
            ended = true;
            cleanup();
            finishOnce({
              icon: 'circle',
              score: score,
              numScore: score,
              won: score >= 180,
              unit: 'очк',
              rank: score >= 1200 ? 'снайпер' : score >= 600 ? 'отлично' : score >= 200 ? 'хорошо' : score >= 180 ? 'пройдено' : 'переполнено',
              stats: 'Выстрелов: ' + shots,
              share: 'Пузыри: ' + score + ' очк.',
              again: begin
            });
          }
        }
      }
    }

    function pickColorIfEmpty(col) {
      for (var r = 0; r < grid.length; r++) {
        for (var c = 0; c < grid[r].length; c++) {
          if (grid[r][c] === col) return col;
        }
      }
      return pickColor();
    }

    function step(dt) {
      if (shot) {
        var sub = 3;
        for (var k = 0; k < sub; k++) {
          shot.x += (shot.vx * dt) / sub;
          shot.y += (shot.vy * dt) / sub;
          if (shot.x < 18) { shot.x = 18; shot.vx = Math.abs(shot.vx); }
          if (shot.x > W - 18) { shot.x = W - 18; shot.vx = -Math.abs(shot.vx); }
          var hit = shot.y <= gridTop + R;
          if (!hit) {
            for (var r = 0; r < grid.length && !hit; r++) {
              for (var c = 0; c < grid[r].length; c++) {
                if (grid[r][c] === -1) continue;
                var pos = cellPos(r, c);
                if (distSq(shot.x, shot.y, pos.x, pos.y) < 28 * 28) { hit = true; break; }
              }
            }
          }
          if (hit) {
            var sx = shot.x, sy = shot.y, scol = shot.col;
            shot = null;
            snapAndResolve(sx, sy, scol);
            break;
          }
        }
      }
      for (var i = falling.length - 1; i >= 0; i--) {
        var fb = falling[i];
        fb.vy += 680 * dt;
        fb.x += fb.vx * dt;
        fb.y += fb.vy * dt;
        if (fb.y > H + 30) falling.splice(i, 1);
      }
      fx.step(dt);
    }

    function drawBubble(x, y, col, radius) {
      var rad = radius || R - 1;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.22)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.42)';
      ctx.beginPath();
      ctx.arc(x - rad * 0.3, y - rad * 0.3, rad * 0.28, 0, Math.PI * 2);
      ctx.fill();
    }

    function drawAimDots(th) {
      var x = SHOOT_X, y = SHOOT_Y;
      var dx = Math.cos(aimAng) * 14, dy = Math.sin(aimAng) * 14;
      ctx.fillStyle = th.accent;
      for (var i = 1; i < 28; i++) {
        x += dx; y += dy;
        if (x < 18) { x = 18 + (18 - x); dx = -dx; }
        if (x > W - 18) { x = (W - 18) - (x - (W - 18)); dx = -dx; }
        if (y < gridTop + R) break;
        var stop = false;
        for (var r = 0; r < grid.length && !stop; r++) {
          for (var c = 0; c < grid[r].length; c++) {
            if (grid[r][c] === -1) continue;
            var pos = cellPos(r, c);
            if (distSq(x, y, pos.x, pos.y) < 27 * 27) { stop = true; break; }
          }
        }
        ctx.globalAlpha = clamp(1 - i / 30, 0.2, 0.9);
        ctx.beginPath();
        ctx.arc(x, y, 2.7, 0, Math.PI * 2);
        ctx.fill();
        if (stop) break;
      }
      ctx.globalAlpha = 1;
    }

    function draw() {
      var th = canvasTheme();
      ctx.fillStyle = th.bg;
      ctx.fillRect(0, 0, W, H);

      // Ceiling bar
      ctx.fillStyle = th.light ? '#e2e8f0' : '#1e293b';
      ctx.fillRect(0, 32, W, Math.max(4, gridTop - 32));
      ctx.strokeStyle = th.border;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, gridTop);
      ctx.lineTo(W, gridTop);
      ctx.stroke();

      // Danger line
      ctx.save();
      ctx.strokeStyle = th.danger;
      ctx.globalAlpha = 0.45;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(0, SHOOT_Y - 38);
      ctx.lineTo(W, SHOOT_Y - 38);
      ctx.stroke();
      ctx.restore();

      for (var r = 0; r < grid.length; r++) {
        for (var c = 0; c < grid[r].length; c++) {
          var v = grid[r][c];
          if (v === -1) continue;
          var pos = cellPos(r, c);
          drawBubble(pos.x, pos.y, COLORS[v], R - 1);
        }
      }

      for (var i = 0; i < falling.length; i++) {
        drawBubble(falling[i].x, falling[i].y, COLORS[falling[i].col], R - 2);
      }

      if (aiming || !shot) drawAimDots(th);
      if (shot) drawBubble(shot.x, shot.y, COLORS[shot.col], R - 1);

      // Shooter base + current bubble
      ctx.strokeStyle = th.strong;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(SHOOT_X, SHOOT_Y);
      ctx.lineTo(SHOOT_X + Math.cos(aimAng) * 34, SHOOT_Y + Math.sin(aimAng) * 34);
      ctx.stroke();
      drawBubble(SHOOT_X, SHOOT_Y, COLORS[curCol], R);

      // Next bubble swap circle
      ctx.strokeStyle = th.border;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(SHOOT_X - 78, SHOOT_Y + 4, 21, 0, Math.PI * 2);
      ctx.stroke();
      drawBubble(SHOOT_X - 78, SHOOT_Y + 4, COLORS[nextCol], 11);
      ctx.fillStyle = th.muted;
      ctx.font = '600 10px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('СМЕНА', SHOOT_X - 78, SHOOT_Y + 34);

      fx.draw(ctx);
      var leftToDrop = 6 - (shots % 6);
      drawHud(ctx, th, W, score + ' очк', 'СДВИГ ЧЕРЕЗ ' + leftToDrop, 'ЦЕЛЬ 180');
    }

    gameLobby('circle', 'Пузыри', 'Собирай группы от 3 шаров одного цвета. Оторванные гроздья падают с бонусом. Тап по запасному шару меняет его.', 'Начать', begin);
  }

  /* =========================================================
     4. MINI PINBALL — Пинбол
     ========================================================= */
  function startPinball() {
    var W = 360, H = 436;
    var stopFn = null, unPtr = null, unKey = null;
    var sc, ctx, fx = makeFx();
    var ball, ballsLeft, score, bumpers, targets, slings, flL, flR, inLane, launchPow, launchHeld, ended, btnBox;

    function cleanup() {
      if (stopFn) { stopFn(); stopFn = null; }
      if (unPtr) { unPtr(); unPtr = null; }
      if (unKey) { unKey(); unKey = null; }
    }
    gameCleanup = cleanup;

    function resetBall() {
      ball = { x: 339, y: 378, vx: 0, vy: 0, r: 9 };
      inLane = true;
      launchPow = 0;
    }

    function launchBall() {
      if (!inLane || ended) return;
      ball.vy = -(760 + Math.random() * 140 + launchPow * 120);
      ball.vx = -6 - Math.random() * 12;
      inLane = false;
      launchPow = 0;
      fx.burst(ball.x, ball.y + 10, '#f59e0b', 10, 120, 0.35);
      sfx('good', 2);
      haptic(10);
    }

    function flipperTip(fl) {
      var len = 52;
      return { x: fl.px + Math.cos(fl.ang) * len, y: fl.py + Math.sin(fl.ang) * len };
    }

    function begin() {
      cleanup();
      sc = makeCanvas('Тап слева/справа или кнопки ниже', W, H);
      if (!sc) return;
      ctx = sc.ctx;
      fx.clear();
      ended = false;
      score = 0;
      ballsLeft = 3;
      launchHeld = false;
      flL = { px: 96, py: 388, rest: 0.44, up: -0.52, ang: 0.44, held: false, omega: 0 };
      flR = { px: 230, py: 388, rest: Math.PI - 0.44, up: Math.PI + 0.52, ang: Math.PI - 0.44, held: false, omega: 0 };
      bumpers = [
        { x: 118, y: 128, r: 22, pts: 30, col: '#ef4444', lit: 0 },
        { x: 208, y: 128, r: 22, pts: 30, col: '#3b82f6', lit: 0 },
        { x: 163, y: 186, r: 24, pts: 50, col: '#f59e0b', lit: 0 },
        { x: 86, y: 228, r: 17, pts: 20, col: '#10b981', lit: 0 },
        { x: 240, y: 228, r: 17, pts: 20, col: '#a855f7', lit: 0 }
      ];
      targets = [
        { x: 24, y: 146, w: 10, h: 24, hit: false },
        { x: 24, y: 178, w: 10, h: 24, hit: false },
        { x: 24, y: 210, w: 10, h: 24, hit: false }
      ];
      slings = [
        { ax: 46, ay: 308, bx: 84, by: 360, lit: 0 },
        { ax: 280, ay: 308, bx: 242, by: 360, lit: 0 }
      ];
      resetBall();

      btnBox = addUnderCanvas(sc,
        '<button type="button" class="pk-opt" id="pbLeft" style="flex:1">← ЛЕВ</button>' +
        '<button type="button" class="pk-opt" id="pbLaunch" style="flex:1">ПУСК</button>' +
        '<button type="button" class="pk-opt" id="pbRight" style="flex:1">ПРАВ →</button>'
      );
      function holdBtn(id, onSet) {
        var el = $('#' + id, btnBox);
        if (!el) return;
        el.addEventListener('pointerdown', function (e) { e.preventDefault(); onSet(true); });
        el.addEventListener('pointerup', function () { onSet(false); });
        el.addEventListener('pointercancel', function () { onSet(false); });
        el.addEventListener('pointerleave', function () { onSet(false); });
      }
      holdBtn('pbLeft', function (v) { flL.held = v; });
      holdBtn('pbRight', function (v) { flR.held = v; });
      var lb = $('#pbLaunch', btnBox);
      if (lb) lb.addEventListener('click', function () { launchBall(); });

      unPtr = bindPtr(sc.cv, W, H, {
        down: function (p) {
          if (inLane) { launchBall(); return; }
          if (p.x < 164) flL.held = true;
          else flR.held = true;
        },
        up: function () { flL.held = false; flR.held = false; },
        cancel: function () { flL.held = false; flR.held = false; }
      });

      unKey = bindKeys(
        function (e) {
          if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'z') { e.preventDefault(); flL.held = true; }
          else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === '/') { e.preventDefault(); flR.held = true; }
          else if (e.key === ' ' || e.key === 'ArrowDown') { e.preventDefault(); launchHeld = true; if (inLane) launchBall(); }
        },
        function (e) {
          if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'z') flL.held = false;
          else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === '/') flR.held = false;
          else if (e.key === ' ' || e.key === 'ArrowDown') launchHeld = false;
        }
      );

      stopFn = startLoop(function (dt) {
        if (ended) return false;
        step(dt);
        draw();
        return !ended;
      });
    }

    function collideSegment(ax, ay, bx, by, boost, extraVx, extraVy) {
      var vx = bx - ax, vy = by - ay;
      var len2 = vx * vx + vy * vy;
      var t = clamp(((ball.x - ax) * vx + (ball.y - ay) * vy) / (len2 || 1), 0, 1);
      var cx = ax + t * vx, cy = ay + t * vy;
      var dx = ball.x - cx, dy = ball.y - cy;
      var d = Math.sqrt(dx * dx + dy * dy);
      var minD = ball.r + 5;
      if (d < minD) {
        var nx = d > 0.001 ? dx / d : 0;
        var ny = d > 0.001 ? dy / d : -1;
        ball.x = cx + nx * minD;
        ball.y = cy + ny * minD;
        var relVx = ball.vx - (extraVx || 0);
        var relVy = ball.vy - (extraVy || 0);
        var vn = relVx * nx + relVy * ny;
        if (vn < 0) {
          var rest = boost > 0 ? 1.05 : 0.72;
          ball.vx = ball.vx - (1 + rest) * vn * nx + nx * boost;
          ball.vy = ball.vy - (1 + rest) * vn * ny + ny * boost;
          if (extraVx || extraVy) {
            ball.vx += (extraVx || 0) * 0.55;
            ball.vy += (extraVy || 0) * 0.55;
          }
          return true;
        }
      }
      return false;
    }

    function step(dt) {
      var sub = 4, sdt = dt / sub;
      for (var s = 0; s < sub; s++) {
        // Flippers
        var lT = flL.held ? flL.up : flL.rest;
        var rT = flR.held ? flR.up : flR.rest;
        var lPrev = flL.ang, rPrev = flR.ang;
        flL.ang = clamp(flL.ang + clamp(lT - flL.ang, -18 * sdt, 18 * sdt), flL.up, flL.rest);
        flR.ang = clamp(flR.ang + clamp(rT - flR.ang, -18 * sdt, 18 * sdt), flR.rest, flR.up);
        flL.omega = (flL.ang - lPrev) / sdt;
        flR.omega = (flR.ang - rPrev) / sdt;

        if (inLane) {
          if (launchHeld) launchPow = Math.min(1, launchPow + sdt);
          continue;
        }

        ball.vy += 640 * sdt;
        ball.x += ball.vx * sdt;
        ball.y += ball.vy * sdt;

        // Top arch (semicircle centered at 180, 148 radius 168 approx -> smooth curved wall)
        if (ball.y < 148) {
          var archCx = 180, archCy = 152, archR = 166;
          var adx = ball.x - archCx, ady = ball.y - archCy;
          var ad = Math.sqrt(adx * adx + ady * ady);
          if (ad + ball.r > archR) {
            var anx = adx / ad, any = ady / ad;
            ball.x = archCx + anx * (archR - ball.r);
            ball.y = archCy + any * (archR - ball.r);
            var avn = ball.vx * anx + ball.vy * any;
            if (avn > 0) {
              ball.vx -= 1.72 * avn * anx;
              ball.vy -= 1.72 * avn * any;
            }
          }
        }

        // Side walls & lane divider
        if (ball.x - ball.r < 14) { ball.x = 14 + ball.r; ball.vx = Math.abs(ball.vx) * 0.8; }
        if (ball.x + ball.r > 352) { ball.x = 352 - ball.r; ball.vx = -Math.abs(ball.vx) * 0.8; }
        if (ball.y > 140 && ball.x < 328 && ball.x + ball.r > 322) {
          ball.x = 322 - ball.r; ball.vx = -Math.abs(ball.vx) * 0.78;
        }
        // Gutter guides feeding flippers
        collideSegment(14, 344, 96, 388, 0, 0, 0);
        collideSegment(322, 344, 230, 388, 0, 0, 0);
        // Slingshots
        for (var sl = 0; sl < slings.length; sl++) {
          var sg = slings[sl];
          if (collideSegment(sg.ax, sg.ay, sg.bx, sg.by, 240, 0, 0)) {
            sg.lit = 0.25;
            score += 10;
            fx.burst(ball.x, ball.y, '#06b6d4', 6, 120, 0.3);
            sfx('tap');
          }
        }

        // Flippers collision with angular impulse
        var lt = flipperTip(flL), rt = flipperTip(flR);
        var ldx = ball.x - flL.px, ldy = ball.y - flL.py;
        var lr = Math.sqrt(ldx * ldx + ldy * ldy);
        if (collideSegment(flL.px, flL.py, lt.x, lt.y, flL.omega < -1 ? 150 : 0, -flL.omega * ldy, flL.omega * ldx)) {
          if (flL.omega < -1) { ball.vy = Math.min(ball.vy, -460); sfx('good', 1); }
        }
        var rdx = ball.x - flR.px, rdy = ball.y - flR.py;
        if (collideSegment(flR.px, flR.py, rt.x, rt.y, flR.omega > 1 ? 150 : 0, -flR.omega * rdy, flR.omega * rdx)) {
          if (flR.omega > 1) { ball.vy = Math.min(ball.vy, -460); sfx('good', 1); }
        }

        // Bumpers
        for (var bi = 0; bi < bumpers.length; bi++) {
          var b = bumpers[bi];
          var bdx = ball.x - b.x, bdy = ball.y - b.y;
          var bd = Math.sqrt(bdx * bdx + bdy * bdy);
          if (bd < ball.r + b.r) {
            var bnx = bd > 0.001 ? bdx / bd : 0;
            var bny = bd > 0.001 ? bdy / bd : -1;
            ball.x = b.x + bnx * (ball.r + b.r);
            ball.y = b.y + bny * (ball.r + b.r);
            var kick = Math.max(360, Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy) * 1.08);
            ball.vx = bnx * kick;
            ball.vy = bny * kick;
            b.lit = 0.25;
            score += b.pts;
            fx.burst(ball.x, ball.y, b.col, 8, 130, 0.32);
            fx.pop(b.x, b.y - b.r - 4, '+' + b.pts, b.col);
            sfx('good', 3);
            haptic(8);
          }
        }

        // Drop targets
        for (var ti = 0; ti < targets.length; ti++) {
          var tg = targets[ti];
          if (tg.hit) continue;
          if (ball.x + ball.r > tg.x && ball.x - ball.r < tg.x + tg.w && ball.y + ball.r > tg.y && ball.y - ball.r < tg.y + tg.h) {
            tg.hit = true;
            ball.vx = Math.abs(ball.vx) * 0.9 + 90;
            score += 35;
            fx.burst(tg.x + tg.w, tg.y + tg.h / 2, '#f59e0b', 8, 110, 0.35);
            sfx('clear');
            var allDown = targets.every(function (z) { return z.hit; });
            if (allDown) {
              score += 150;
              fx.pop(160, 110, 'БОНУС +150', '#f59e0b');
              targets.forEach(function (z) { z.hit = false; });
              sfx('win');
            }
          }
        }

        // Clamp max speed
        var spd = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
        if (spd > 920) { ball.vx = (ball.vx / spd) * 920; ball.vy = (ball.vy / spd) * 920; }
      }

      for (var i = 0; i < bumpers.length; i++) if (bumpers[i].lit > 0) bumpers[i].lit -= dt;
      for (var j = 0; j < slings.length; j++) if (slings[j].lit > 0) slings[j].lit -= dt;
      fx.step(dt);

      // Drain
      if (ball.y > H + 18) {
        ballsLeft--;
        sfx('bad');
        if (ballsLeft <= 0) {
          ended = true;
          cleanup();
          finishOnce({
            icon: 'spark',
            score: score,
            numScore: score,
            won: score >= 250,
            unit: 'очк',
            rank: score >= 2000 ? 'чемпион' : score >= 900 ? 'отлично' : score >= 300 ? 'хорошо' : score >= 250 ? 'пройдено' : 'конец игры',
            stats: 'Использовано шаров: 3',
            share: 'Пинбол: ' + score + ' очк.',
            again: begin
          });
        } else {
          resetBall();
        }
      }
    }

    function draw() {
      var th = canvasTheme();
      ctx.fillStyle = th.bg;
      ctx.fillRect(0, 0, W, H);

      // Playfield frame
      ctx.strokeStyle = th.border;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(180, 152, 166, Math.PI, 0, false);
      ctx.lineTo(352, 412);
      ctx.moveTo(14, 152);
      ctx.lineTo(14, 412);
      ctx.stroke();

      // Shooter lane divider
      ctx.beginPath();
      ctx.moveTo(322, 140);
      ctx.lineTo(322, 412);
      ctx.stroke();

      // Gutters
      ctx.lineWidth = 4;
      ctx.strokeStyle = th.muted;
      ctx.beginPath();
      ctx.moveTo(14, 344); ctx.lineTo(96, 388);
      ctx.moveTo(322, 344); ctx.lineTo(230, 388);
      ctx.stroke();

      // Slingshots
      for (var sl = 0; sl < slings.length; sl++) {
        var sg = slings[sl];
        ctx.strokeStyle = sg.lit > 0 ? '#06b6d4' : th.accent;
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(sg.ax, sg.ay);
        ctx.lineTo(sg.bx, sg.by);
        ctx.stroke();
      }

      // Drop targets
      for (var ti = 0; ti < targets.length; ti++) {
        var tg = targets[ti];
        ctx.fillStyle = tg.hit ? th.border : '#f59e0b';
        fillRR(ctx, tg.x, tg.y, tg.w, tg.h, 3);
      }

      // Bumpers
      for (var bi = 0; bi < bumpers.length; bi++) {
        var b = bumpers[bi];
        var rr = b.r + (b.lit > 0 ? 4 : 0);
        ctx.fillStyle = b.lit > 0 ? '#facc15' : b.col;
        ctx.beginPath();
        ctx.arc(b.x, b.y, rr, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = th.strong;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = b.lit > 0 ? '#111827' : '#ffffff';
        ctx.font = '700 11px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(b.pts), b.x, b.y);
      }

      // Flippers
      var fls = [flL, flR];
      for (var fi = 0; fi < fls.length; fi++) {
        var fl = fls[fi], tp = flipperTip(fl);
        ctx.strokeStyle = th.accent;
        ctx.lineWidth = 11;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(fl.px, fl.py);
        ctx.lineTo(tp.x, tp.y);
        ctx.stroke();
        ctx.fillStyle = th.strong;
        ctx.beginPath();
        ctx.arc(fl.px, fl.py, 5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Plunger spring
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(337, 424);
      ctx.lineTo(337, 392);
      ctx.stroke();

      // Ball
      ctx.fillStyle = th.strong;
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = th.accent;
      ctx.lineWidth = 2;
      ctx.stroke();

      fx.draw(ctx);
      drawHud(ctx, th, W, score + ' очк', inLane ? 'ЖМИ ПУСК' : 'ШАРЫ: ' + ballsLeft, 'ЦЕЛЬ 250');
    }

    gameLobby('spark', 'Пинбол', '3 шара, 5 бамперов, слингшоты и 3 мишени (сброс даёт +150). Управляй флипперами тапом или кнопками.', 'Начать', begin);
  }

  /* =========================================================
     5. AIR HOCKEY — Аэрохоккей
     ========================================================= */
  var AH_AI = 'mid';
  function startAirHockey() {
    var W = 360, H = 480;
    var PR = 14, MR = 22, GOAL_W = 128, MAX_GOALS = 7;
    var stopFn = null, unPtr = null, unKey = null;
    var sc, ctx, fx = makeFx();
    var pMal, aMal, puck, pScore, aScore, pTarget, keys, ended, serveTimer, trail;

    function cleanup() {
      if (stopFn) { stopFn(); stopFn = null; }
      if (unPtr) { unPtr(); unPtr = null; }
      if (unKey) { unKey(); unKey = null; }
    }
    gameCleanup = cleanup;

    function resetPositions(whoServes) {
      pMal = { x: W / 2, y: H - 82, vx: 0, vy: 0 };
      aMal = { x: W / 2, y: 82, vx: 0, vy: 0 };
      pTarget = { x: W / 2, y: H - 82 };
      puck = { x: W / 2, y: H / 2 + (whoServes === 'p' ? 52 : -52), vx: 0, vy: 0 };
      trail = [];
      serveTimer = 0.55;
    }

    function lobby() {
      gameLobby('pong', 'Аэрохоккей', 'Первый до 7 голов! Веди биту в нижней половине стола.', 'Играть', begin, {
        modes: [{ id: 'easy', label: 'Легко' }, { id: 'mid', label: 'Норма' }, { id: 'hard', label: 'Про' }],
        current: AH_AI,
        onMode: function (m) { AH_AI = m; }
      });
    }

    function begin() {
      cleanup();
      sc = makeCanvas('Веди палец по нижней половине поля', W, H);
      if (!sc) return;
      ctx = sc.ctx;
      fx.clear();
      ended = false;
      pScore = 0;
      aScore = 0;
      keys = {};
      resetPositions('p');

      unPtr = bindPtr(sc.cv, W, H, {
        down: function (p) {
          pTarget.x = clamp(p.x, MR + 8, W - MR - 8);
          pTarget.y = clamp(p.y, H / 2 + MR + 2, H - MR - 10);
        },
        move: function (p) {
          pTarget.x = clamp(p.x, MR + 8, W - MR - 8);
          pTarget.y = clamp(p.y, H / 2 + MR + 2, H - MR - 10);
        }
      });

      unKey = bindKeys(
        function (e) {
          if (e.key.indexOf('Arrow') === 0) { e.preventDefault(); keys[e.key] = true; }
        },
        function (e) { keys[e.key] = false; }
      );

      stopFn = startLoop(function (dt) {
        if (ended) return false;
        step(dt);
        draw();
        return !ended;
      });
    }

    function resolveHit(mal) {
      var dx = puck.x - mal.x, dy = puck.y - mal.y;
      var d = Math.sqrt(dx * dx + dy * dy);
      var minD = PR + MR;
      if (d < minD) {
        var nx = d > 0.001 ? dx / d : 0;
        var ny = d > 0.001 ? dy / d : -1;
        puck.x = mal.x + nx * minD;
        puck.y = mal.y + ny * minD;
        var rvx = puck.vx - mal.vx, rvy = puck.vy - mal.vy;
        var vn = rvx * nx + rvy * ny;
        if (vn < 0) {
          var imp = -1.78 * vn;
          puck.vx += imp * nx + mal.vx * 0.28;
          puck.vy += imp * ny + mal.vy * 0.28;
        } else {
          puck.vx += mal.vx * 0.55 + nx * 80;
          puck.vy += mal.vy * 0.55 + ny * 80;
        }
        var sp = Math.sqrt(puck.vx * puck.vx + puck.vy * puck.vy);
        if (sp > 760) { puck.vx = puck.vx / sp * 760; puck.vy = puck.vy / sp * 760; }
        fx.ring(puck.x, puck.y, 10, 26, '#06b6d4', 0.22);
        sfx('tap');
        haptic(6);
      }
    }

    function step(dt) {
      if (serveTimer > 0) serveTimer -= dt;
      var kSpd = 340;
      if (keys.ArrowLeft) pTarget.x = clamp(pTarget.x - kSpd * dt, MR + 8, W - MR - 8);
      if (keys.ArrowRight) pTarget.x = clamp(pTarget.x + kSpd * dt, MR + 8, W - MR - 8);
      if (keys.ArrowUp) pTarget.y = clamp(pTarget.y - kSpd * dt, H / 2 + MR + 2, H - MR - 10);
      if (keys.ArrowDown) pTarget.y = clamp(pTarget.y + kSpd * dt, H / 2 + MR + 2, H - MR - 10);

      var prevPx = pMal.x, prevPy = pMal.y;
      pMal.x = lerp(pMal.x, pTarget.x, clamp(dt * 24, 0, 1));
      pMal.y = lerp(pMal.y, pTarget.y, clamp(dt * 24, 0, 1));
      pMal.vx = clamp((pMal.x - prevPx) / dt, -900, 900);
      pMal.vy = clamp((pMal.y - prevPy) / dt, -900, 900);

      // AI mallet
      var aiSpd = AH_AI === 'hard' ? 350 : AH_AI === 'mid' ? 240 : 165;
      var tx = W / 2, ty = 78;
      if (puck.y < H / 2 - 4 && serveTimer <= 0) {
        tx = puck.x + puck.vx * (AH_AI === 'hard' ? 0.14 : 0.05);
        ty = puck.y > 68 ? puck.y - 10 : Math.min(H / 2 - MR - 8, 92);
      } else {
        tx = clamp(puck.x, W / 2 - GOAL_W / 2 + 12, W / 2 + GOAL_W / 2 - 12);
        ty = AH_AI === 'hard' ? 62 : 76;
      }
      var adx = tx - aMal.x, ady = ty - aMal.y;
      var ad = Math.sqrt(adx * adx + ady * ady);
      var prevAx = aMal.x, prevAy = aMal.y;
      if (ad > 1) {
        var stepD = Math.min(ad, aiSpd * dt);
        aMal.x = clamp(aMal.x + (adx / ad) * stepD, MR + 8, W - MR - 8);
        aMal.y = clamp(aMal.y + (ady / ad) * stepD, MR + 12, H / 2 - MR - 4);
      }
      aMal.vx = (aMal.x - prevAx) / dt;
      aMal.vy = (aMal.y - prevAy) / dt;

      var sub = 2, sdt = dt / sub;
      for (var s = 0; s < sub; s++) {
        puck.x += puck.vx * sdt;
        puck.y += puck.vy * sdt;
        puck.vx *= Math.pow(0.84, sdt);
        puck.vy *= Math.pow(0.84, sdt);

        resolveHit(pMal);
        resolveHit(aMal);

        if (puck.x - PR < 8) { puck.x = 8 + PR; puck.vx = Math.abs(puck.vx) * 0.92; }
        if (puck.x + PR > W - 8) { puck.x = W - 8 - PR; puck.vx = -Math.abs(puck.vx) * 0.92; }

        var inGoal = puck.x > W / 2 - GOAL_W / 2 + 4 && puck.x < W / 2 + GOAL_W / 2 - 4;
        if (puck.y - PR < 34) {
          if (inGoal) {
            pScore++;
            fx.burst(puck.x, 38, '#10b981', 20, 200, 0.55);
            fx.pop(W / 2, 110, 'ГОЛ!', '#10b981');
            sfx('win');
            haptic(18);
            if (pScore >= MAX_GOALS) { finishGame(true); return; }
            resetPositions('a');
            break;
          } else { puck.y = 34 + PR; puck.vy = Math.abs(puck.vy) * 0.92; }
        }
        if (puck.y + PR > H - 8) {
          if (inGoal) {
            aScore++;
            fx.burst(puck.x, H - 14, '#ef4444', 20, 200, 0.55);
            fx.pop(W / 2, H - 110, 'ГОЛ ИИ', '#ef4444');
            sfx('bad');
            haptic(18);
            if (aScore >= MAX_GOALS) { finishGame(false); return; }
            resetPositions('p');
            break;
          } else { puck.y = H - 8 - PR; puck.vy = -Math.abs(puck.vy) * 0.92; }
        }
      }

      trail.push({ x: puck.x, y: puck.y });
      if (trail.length > 9) trail.shift();
      fx.step(dt);
    }

    function finishGame(won) {
      ended = true;
      cleanup();
      var ml = AH_AI === 'hard' ? 'Про' : AH_AI === 'mid' ? 'Норма' : 'Легко';
      finishOnce({
        icon: 'pong',
        score: pScore + ' : ' + aScore,
        numScore: won ? 1 : 0,
        won: won,
        unit: '',
        mode: ml,
        rank: won ? 'победа над ИИ (' + ml + ')' : 'поражение (' + ml + ')',
        stats: 'Сложность: ' + ml,
        share: 'Аэрохоккей (' + ml + '): ' + pScore + ':' + aScore,
        again: begin
      });
    }

    function draw() {
      var th = canvasTheme();
      ctx.fillStyle = th.bg;
      ctx.fillRect(0, 0, W, H);

      // Rink markings
      ctx.strokeStyle = th.border;
      ctx.lineWidth = 3;
      ctx.strokeRect(8, 34, W - 16, H - 42);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(8, H / 2); ctx.lineTo(W - 8, H / 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(W / 2, H / 2, 46, 0, Math.PI * 2);
      ctx.stroke();

      // Goal pockets
      var gx = W / 2 - GOAL_W / 2;
      ctx.fillStyle = '#ef4444';
      ctx.globalAlpha = 0.25;
      ctx.fillRect(gx, 32, GOAL_W, 10);
      ctx.fillStyle = '#10b981';
      ctx.fillRect(gx, H - 16, GOAL_W, 10);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = th.bg;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(gx, 34); ctx.lineTo(gx + GOAL_W, 34);
      ctx.moveTo(gx, H - 8); ctx.lineTo(gx + GOAL_W, H - 8);
      ctx.stroke();

      // Trail
      for (var t = 0; t < trail.length; t++) {
        ctx.globalAlpha = (t + 1) / (trail.length * 3);
        ctx.fillStyle = '#06b6d4';
        ctx.beginPath();
        ctx.arc(trail[t].x, trail[t].y, PR * 0.75, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Mallets
      function drawMallet(x, y, col) {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(x, y, MR, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = th.strong;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.beginPath();
        ctx.arc(x, y, MR * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
      drawMallet(aMal.x, aMal.y, '#ef4444');
      drawMallet(pMal.x, pMal.y, th.accent);

      // Puck
      ctx.fillStyle = th.strong;
      ctx.beginPath();
      ctx.arc(puck.x, puck.y, PR, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 3;
      ctx.stroke();

      fx.draw(ctx);
      drawHud(ctx, th, W, 'ВЫ: ' + pScore, 'ДО 7', 'ИИ: ' + aScore);
    }

    lobby();
  }

  /* =========================================================
     6. MISSILE COMMAND — ПВО
     ========================================================= */
  function startMissile() {
    var W = 360, H = 480, GND = 444;
    var stopFn = null, unPtr = null, bag = timerBag();
    var sc, ctx, fx = makeFx();
    var cities, turrets, enemies, inters, blasts, wave, toSpawn, spawnT, ammo, regenT, score, ended;

    function cleanup() {
      if (stopFn) { stopFn(); stopFn = null; }
      if (unPtr) { unPtr(); unPtr = null; }
      bag.clear();
    }
    gameCleanup = cleanup;

    function startWave(w) {
      wave = w;
      toSpawn = 7 + w * 3;
      spawnT = 0.5;
      ammo = 16 + w * 3;
      regenT = 0;
      if (w > 1) fx.pop(W / 2, 140, 'ВОЛНА ' + w, '#06b6d4');
    }

    function launchInterceptor(tx, ty) {
      if (ended || ammo <= 0) return;
      ty = clamp(ty, 40, GND - 32);
      var best = turrets[0];
      if (dist(tx, ty, turrets[1].x, turrets[1].y) < dist(tx, ty, turrets[0].x, turrets[0].y)) best = turrets[1];
      var dx = tx - best.x, dy = ty - best.y;
      var d = Math.sqrt(dx * dx + dy * dy) || 1;
      var spd = 520;
      inters.push({
        sx: best.x, sy: best.y,
        x: best.x, y: best.y,
        tx: tx, ty: ty,
        vx: (dx / d) * spd, vy: (dy / d) * spd
      });
      ammo--;
      sfx('tap');
    }

    function spawnEnemy() {
      var alive = cities.filter(function (c) { return c.alive; });
      if (!alive.length) return;
      var tgt = alive[rnd(alive.length)];
      var sx = 18 + Math.random() * (W - 36);
      var tx = tgt.x + (Math.random() - 0.5) * 26;
      var spd = 48 + wave * 9 + Math.random() * 20;
      var dx = tx - sx, dy = GND - 32;
      var d = Math.sqrt(dx * dx + dy * dy) || 1;
      enemies.push({
        sx: sx, sy: 32, x: sx, y: 32, tx: tx, ty: GND,
        vx: (dx / d) * spd, vy: (dy / d) * spd,
        split: wave >= 2 && Math.random() < 0.22
      });
    }

    function begin() {
      cleanup();
      sc = makeCanvas('Тапни по небу, чтобы выпустить перехватчик', W, H);
      if (!sc) return;
      ctx = sc.ctx;
      fx.clear();
      ended = false;
      score = 0;
      cities = [
        { x: 88, alive: true },
        { x: 180, alive: true },
        { x: 272, alive: true }
      ];
      turrets = [{ x: 26, y: GND - 6 }, { x: W - 26, y: GND - 6 }];
      enemies = [];
      inters = [];
      blasts = [];
      startWave(1);

      unPtr = bindPtr(sc.cv, W, H, {
        down: function (p) { launchInterceptor(p.x, p.y); }
      });

      stopFn = startLoop(function (dt) {
        if (ended) return false;
        step(dt);
        draw();
        return !ended;
      });
    }

    function step(dt) {
      if (toSpawn > 0) {
        spawnT -= dt;
        if (spawnT <= 0) {
          spawnEnemy();
          toSpawn--;
          spawnT = Math.max(0.45, 1.35 - wave * 0.08) + Math.random() * 0.4;
        }
      }
      if (ammo <= 0) {
        regenT += dt;
        if (regenT >= 1.2) { regenT = 0; ammo = 1; }
      }

      var i, j;
      for (i = inters.length - 1; i >= 0; i--) {
        var m = inters[i];
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (dist(m.x, m.y, m.tx, m.ty) < 12) {
          blasts.push({ x: m.tx, y: m.ty, r: 5, maxR: 44, phase: 1, col: '#06b6d4' });
          inters.splice(i, 1);
          sfx('good', 2);
          haptic(5);
        }
      }

      for (i = blasts.length - 1; i >= 0; i--) {
        var b = blasts[i];
        if (b.phase === 1) {
          b.r += 96 * dt;
          if (b.r >= b.maxR) b.phase = -1;
        } else {
          b.r -= 62 * dt;
          if (b.r <= 2) { blasts.splice(i, 1); continue; }
        }
      }

      for (i = enemies.length - 1; i >= 0; i--) {
        var en = enemies[i];
        en.x += en.vx * dt;
        en.y += en.vy * dt;
        if (en.split && en.y > 165) {
          en.split = false;
          var alive = cities.filter(function (c) { return c.alive; });
          if (alive.length) {
            var tg = alive[rnd(alive.length)];
            var sdx = tg.x - en.x, sdy = GND - en.y;
            var sd = Math.sqrt(sdx * sdx + sdy * sdy) || 1;
            var sp = 56 + wave * 9;
            enemies.push({ sx: en.x, sy: en.y, x: en.x, y: en.y, tx: tg.x, ty: GND, vx: (sdx / sd) * sp, vy: (sdy / sd) * sp, split: false });
          }
        }
        var hitBlast = false;
        for (j = 0; j < blasts.length; j++) {
          if (distSq(en.x, en.y, blasts[j].x, blasts[j].y) <= blasts[j].r * blasts[j].r) {
            hitBlast = true; break;
          }
        }
        if (hitBlast) {
          score += 25;
          blasts.push({ x: en.x, y: en.y, r: 4, maxR: 28, phase: 1, col: '#f59e0b' });
          fx.burst(en.x, en.y, '#f59e0b', 9, 120, 0.35);
          fx.pop(en.x, en.y - 8, '+25', '#f59e0b');
          enemies.splice(i, 1);
          sfx('clear');
          continue;
        }
        if (en.y >= GND) {
          fx.burst(en.x, GND, '#ef4444', 18, 170, 0.55);
          fx.ring(en.x, GND, 6, 38, '#ef4444', 0.4);
          enemies.splice(i, 1);
          sfx('bad');
          haptic(18);
          for (var c = 0; c < cities.length; c++) {
            if (cities[c].alive && Math.abs(cities[c].x - en.x) < 34) {
              cities[c].alive = false;
              fx.pop(cities[c].x, GND - 32, 'РАЗРУШЕН', '#ef4444');
            }
          }
          if (!cities.some(function (ct) { return ct.alive; })) {
            ended = true;
            cleanup();
            finishOnce({
              icon: 'aim',
              score: score,
              numScore: score,
              won: score >= 200,
              unit: 'очк',
              rank: score >= 1000 ? 'щит планеты' : score >= 500 ? 'отлично' : score >= 200 ? 'хорошо' : 'города пали',
              stats: 'Волна: ' + wave,
              share: 'ПВО: ' + score + ' очк. (волна ' + wave + ')',
              again: begin
            });
            return;
          }
        }
      }

      if (toSpawn === 0 && enemies.length === 0 && blasts.length === 0 && inters.length === 0) {
        var surv = cities.filter(function (c) { return c.alive; }).length;
        var bon = surv * 50;
        score += bon;
        fx.pop(W / 2, 200, 'БОНУС +' + bon, '#10b981');
        sfx('win');
        startWave(wave + 1);
      }

      fx.step(dt);
    }

    function draw() {
      var th = canvasTheme();
      ctx.fillStyle = th.bg;
      ctx.fillRect(0, 0, W, H);

      // Ground
      ctx.fillStyle = th.light ? '#cbd5e1' : '#1e293b';
      ctx.fillRect(0, GND, W, H - GND);
      ctx.strokeStyle = th.border;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, GND); ctx.lineTo(W, GND); ctx.stroke();

      // Cities
      for (var c = 0; c < cities.length; c++) {
        var ct = cities[c];
        if (!ct.alive) {
          ctx.fillStyle = th.danger;
          ctx.globalAlpha = 0.35;
          ctx.fillRect(ct.x - 18, GND - 4, 36, 4);
          ctx.globalAlpha = 1;
          continue;
        }
        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(ct.x - 20, GND - 18, 10, 18);
        ctx.fillRect(ct.x - 8, GND - 28, 12, 28);
        ctx.fillRect(ct.x + 6, GND - 21, 12, 21);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(ct.x - 5, GND - 22, 3, 3);
        ctx.fillRect(ct.x - 5, GND - 14, 3, 3);
        ctx.fillRect(ct.x + 10, GND - 15, 3, 3);
      }

      // Turrets
      for (var t = 0; t < turrets.length; t++) {
        var tr = turrets[t];
        ctx.fillStyle = th.accent;
        ctx.beginPath();
        ctx.arc(tr.x, GND, 14, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = th.strong;
        ctx.fillRect(tr.x - 3, GND - 20, 6, 10);
      }

      // Enemy missiles
      for (var i = 0; i < enemies.length; i++) {
        var en = enemies[i];
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.65;
        ctx.beginPath(); ctx.moveTo(en.sx, en.sy); ctx.lineTo(en.x, en.y); ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.arc(en.x, en.y, 4, 0, Math.PI * 2); ctx.fill();
      }

      // Interceptors
      for (i = 0; i < inters.length; i++) {
        var m = inters[i];
        ctx.strokeStyle = '#06b6d4';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(m.sx, m.sy); ctx.lineTo(m.x, m.y); ctx.stroke();
        ctx.strokeStyle = th.accent;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(m.tx - 5, m.ty - 5); ctx.lineTo(m.tx + 5, m.ty + 5);
        ctx.moveTo(m.tx + 5, m.ty - 5); ctx.lineTo(m.tx - 5, m.ty + 5);
        ctx.stroke();
      }

      // Blasts
      for (i = 0; i < blasts.length; i++) {
        var b = blasts[i];
        ctx.save();
        ctx.fillStyle = b.col;
        ctx.globalAlpha = 0.42;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = b.col;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }

      fx.draw(ctx);
      var aliveN = cities.filter(function (k) { return k.alive; }).length;
      drawHud(ctx, th, W, score + ' очк', 'В' + wave + ' • ГОРОДА: ' + aliveN, 'ЗАЛП: ' + ammo);
    }

    gameLobby('aim', 'ПВО', 'Тапай по небу, чтобы сбивать ракеты взрывной волной. Береги 3 города — за них даётся бонус между волнами.', 'Начать', begin);
  }

  /* =========================================================
     7. CENTIPEDE — Сороконожка
     ========================================================= */
  function startCentipede() {
    var W = 360, H = 480, CELL = 20, COLS = 18, TOP = 36, ROWS = 22;
    var stopFn = null, unPtr = null, unKey = null;
    var sc, ctx, fx = makeFx();
    var mush, chains, bullets, px, py, lives, invT, score, wave, fireT, moveT, stepInterval, ended, dragOn, lastPt, keys;

    function cleanup() {
      if (stopFn) { stopFn(); stopFn = null; }
      if (unPtr) { unPtr(); unPtr = null; }
      if (unKey) { unKey(); unKey = null; }
    }
    gameCleanup = cleanup;

    function keyRC(c, r) { return r + ',' + c; }

    function seedMushrooms() {
      mush = {};
      var count = 24;
      for (var i = 0; i < count; i++) {
        var r = 1 + rnd(15);
        var c = rnd(COLS);
        mush[keyRC(c, r)] = 3;
      }
    }

    function spawnWave(w) {
      wave = w;
      chains = [];
      var len = clamp(9 + w * 2, 10, 18);
      var segs = [];
      for (var i = 0; i < len; i++) {
        segs.push({ c: i, r: 0 });
      }
      // Head is segs[len-1] moving right
      chains.push({ segs: segs, dir: 1, vDir: 1 });
      stepInterval = clamp(0.145 - (w - 1) * 0.014, 0.068, 0.145);
      if (w > 1) fx.pop(W / 2, 200, 'ВОЛНА ' + w, '#10b981');
    }

    function begin() {
      cleanup();
      sc = makeCanvas('Веди палец внизу экрана (автоогонь)', W, H);
      if (!sc) return;
      ctx = sc.ctx;
      fx.clear();
      ended = false;
      score = 0;
      lives = 3;
      invT = 0;
      fireT = 0;
      moveT = 0;
      bullets = [];
      px = W / 2;
      py = TOP + (ROWS - 2) * CELL;
      dragOn = false;
      lastPt = { x: 0, y: 0 };
      keys = {};
      seedMushrooms();
      spawnWave(1);

      unPtr = bindPtr(sc.cv, W, H, {
        down: function (p) { dragOn = true; lastPt = p; },
        move: function (p) {
          if (!dragOn) return;
          px = clamp(px + (p.x - lastPt.x) * 1.15, 12, W - 12);
          py = clamp(py + (p.y - lastPt.y) * 1.15, TOP + 16 * CELL, H - 16);
          lastPt = p;
        },
        up: function () { dragOn = false; }
      });

      unKey = bindKeys(
        function (e) { if (e.key.indexOf('Arrow') === 0) { e.preventDefault(); keys[e.key] = true; } },
        function (e) { keys[e.key] = false; }
      );

      stopFn = startLoop(function (dt) {
        if (ended) return false;
        step(dt);
        draw();
        return !ended;
      });
    }

    function stepChains() {
      for (var ci = 0; ci < chains.length; ci++) {
        var ch = chains[ci];
        if (!ch.segs.length) continue;
        var head = ch.segs[ch.segs.length - 1];
        var nc = head.c + ch.dir;
        var nr = head.r;
        var blocked = nc < 0 || nc >= COLS || !!mush[keyRC(nc, nr)];
        if (blocked) {
          nc = head.c;
          nr = head.r + ch.vDir;
          if (nr >= ROWS) { ch.vDir = -1; nr = ROWS - 2; }
          if (nr < 15 && ch.vDir < 0) { ch.vDir = 1; nr = 16; }
          ch.dir = -ch.dir;
        }
        ch.segs.push({ c: nc, r: nr });
        ch.segs.shift();
      }
    }

    function step(dt) {
      if (invT > 0) invT -= dt;
      var kSpd = 240;
      if (keys.ArrowLeft) px = clamp(px - kSpd * dt, 12, W - 12);
      if (keys.ArrowRight) px = clamp(px + kSpd * dt, 12, W - 12);
      if (keys.ArrowUp) py = clamp(py - kSpd * dt, TOP + 16 * CELL, H - 16);
      if (keys.ArrowDown) py = clamp(py + kSpd * dt, TOP + 16 * CELL, H - 16);

      fireT -= dt;
      if (fireT <= 0) {
        bullets.push({ x: px, y: py - 10 });
        fireT = 0.16;
      }

      moveT += dt;
      while (moveT >= stepInterval) {
        moveT -= stepInterval;
        stepChains();
      }

      // Bullets
      for (var bi = bullets.length - 1; bi >= 0; bi--) {
        var b = bullets[bi];
        b.y -= 520 * dt;
        if (b.y < TOP) { bullets.splice(bi, 1); continue; }
        var bc = Math.floor(b.x / CELL);
        var br = Math.floor((b.y - TOP) / CELL);
        var mk = keyRC(bc, br);
        if (mush[mk]) {
          mush[mk]--;
          fx.burst(bc * CELL + CELL / 2, TOP + br * CELL + CELL / 2, '#f59e0b', 4, 70, 0.25);
          if (mush[mk] <= 0) { delete mush[mk]; score += 5; }
          bullets.splice(bi, 1);
          sfx('tap');
          continue;
        }
        var hit = false;
        for (var ci = chains.length - 1; ci >= 0 && !hit; ci--) {
          var ch = chains[ci];
          for (var si = 0; si < ch.segs.length; si++) {
            var sg = ch.segs[si];
            var sx = sg.c * CELL + CELL / 2, sy = TOP + sg.r * CELL + CELL / 2;
            if (distSq(b.x, b.y, sx, sy) < 13 * 13) {
              hit = true;
              var isHead = si === ch.segs.length - 1;
              score += isHead ? 25 : 15;
              fx.burst(sx, sy, '#ef4444', 7, 110, 0.35);
              sfx('good', isHead ? 3 : 1);
              if (sg.r > 0 && sg.r < ROWS - 3) mush[keyRC(sg.c, sg.r)] = 3;
              var leftPart = ch.segs.slice(0, si);
              var rightPart = ch.segs.slice(si + 1);
              chains.splice(ci, 1);
              if (rightPart.length) chains.push({ segs: rightPart, dir: ch.dir, vDir: ch.vDir });
              if (leftPart.length) chains.push({ segs: leftPart, dir: -ch.dir, vDir: ch.vDir });
              break;
            }
          }
        }
        if (hit) bullets.splice(bi, 1);
      }

      // Check player collision
      if (invT <= 0) {
        for (var c2 = 0; c2 < chains.length; c2++) {
          var sgs = chains[c2].segs;
          for (var s2 = 0; s2 < sgs.length; s2++) {
            var ex = sgs[s2].c * CELL + CELL / 2, ey = TOP + sgs[s2].r * CELL + CELL / 2;
            if (distSq(px, py, ex, ey) < 16 * 16) {
              lives--;
              invT = 2.0;
              fx.burst(px, py, '#ef4444', 18, 170, 0.55);
              sfx('bad');
              haptic(20);
              // Push segments up slightly for fair recovery
              for (var k = 0; k < chains.length; k++) {
                chains[k].segs.forEach(function (z) { z.r = Math.max(0, z.r - 4); });
              }
              if (lives <= 0) {
                ended = true;
                cleanup();
                finishOnce({
                  icon: 'bug',
                  score: score,
                  numScore: score,
                  won: score >= 200,
                  unit: 'очк',
                  rank: score >= 1200 ? 'истребитель' : score >= 600 ? 'отлично' : score >= 200 ? 'хорошо' : 'попадание',
                  stats: 'Волна: ' + wave,
                  share: 'Сороконожка: ' + score + ' очк.',
                  again: begin
                });
                return;
              }
              break;
            }
          }
          if (invT > 0) break;
        }
      }

      if (chains.length === 0) {
        score += 50;
        sfx('win');
        spawnWave(wave + 1);
      }
      fx.step(dt);
    }

    function draw() {
      var th = canvasTheme();
      ctx.fillStyle = th.bg;
      ctx.fillRect(0, 0, W, H);

      // Subtle zone line for player
      ctx.strokeStyle = th.border;
      ctx.globalAlpha = 0.35;
      ctx.setLineDash([4, 6]);
      ctx.beginPath(); ctx.moveTo(0, TOP + 16 * CELL); ctx.lineTo(W, TOP + 16 * CELL); ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;

      // Mushrooms
      var mkeys = Object.keys(mush);
      for (var i = 0; i < mkeys.length; i++) {
        var hp = mush[mkeys[i]];
        var rc = mkeys[i].split(',');
        var mr = parseInt(rc[0], 10), mc = parseInt(rc[1], 10);
        var mx = mc * CELL + CELL / 2, my = TOP + mr * CELL + CELL / 2;
        ctx.fillStyle = th.muted;
        ctx.fillRect(mx - 3, my, 6, 7);
        ctx.fillStyle = hp === 3 ? '#f59e0b' : hp === 2 ? '#f97316' : '#ef4444';
        ctx.beginPath();
        ctx.arc(mx, my + 1, 7.5, Math.PI, 0);
        ctx.fill();
      }

      // Centipede chains
      for (var ci = 0; ci < chains.length; ci++) {
        var segs = chains[ci].segs;
        for (var si = 0; si < segs.length; si++) {
          var sg = segs[si];
          var isHead = si === segs.length - 1;
          var sx = sg.c * CELL + CELL / 2, sy = TOP + sg.r * CELL + CELL / 2;
          ctx.fillStyle = isHead ? '#ef4444' : '#10b981';
          ctx.beginPath();
          ctx.arc(sx, sy, isHead ? 9 : 7.5, 0, Math.PI * 2);
          ctx.fill();
          if (isHead) {
            ctx.fillStyle = '#fde047';
            ctx.beginPath();
            ctx.arc(sx - 3, sy - 2, 2, 0, Math.PI * 2);
            ctx.arc(sx + 3, sy - 2, 2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Bullets
      ctx.fillStyle = th.accent;
      for (var bi = 0; bi < bullets.length; bi++) {
        ctx.fillRect(bullets[bi].x - 2, bullets[bi].y - 6, 4, 12);
      }

      // Ship
      if (invT <= 0 || Math.floor(invT * 10) % 2 === 0) {
        ctx.fillStyle = th.accent;
        ctx.beginPath();
        ctx.moveTo(px, py - 12);
        ctx.lineTo(px + 11, py + 9);
        ctx.lineTo(px - 11, py + 9);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = th.strong;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      fx.draw(ctx);
      drawHud(ctx, th, W, score + ' очк', 'В' + wave, 'HP: ' + lives);
    }

    gameLobby('bug', 'Сороконожка', 'Води корабль в нижней зоне. Выстрелы идут сами. Разбивай сороконожку — середина делится надвое.', 'Начать', begin);
  }

  /* =========================================================
     8. LUNAR LANDER — Луноход
     ========================================================= */
  function startLunar() {
    var W = 360, H = 414;
    var stopFn = null, unKey = null, bag = timerBag();
    var sc, ctx, fx = makeFx();
    var lvl, grav, terrain, padX, padW, padY, ship, fuel, score, input, phase, ended, btnBox;

    function cleanup() {
      if (stopFn) { stopFn(); stopFn = null; }
      if (unKey) { unKey(); unKey = null; }
      bag.clear();
    }
    gameCleanup = cleanup;

    function buildLevel(l) {
      lvl = l;
      grav = 44 + (l - 1) * 16;
      padW = Math.max(54, 82 - (l - 1) * 6);
      padX = 64 + rnd(W - 128 - padW);
      padY = 308 + rnd(62);
      terrain = [];
      var pts = 18;
      for (var i = 0; i <= pts; i++) {
        var x = (W / pts) * i;
        var y = 260 + Math.random() * 110;
        if (x >= padX - 8 && x <= padX + padW + 8) y = padY;
        terrain.push({ x: x, y: y });
      }
      // Snap exact pad vertices
      terrain.push({ x: padX, y: padY });
      terrain.push({ x: padX + padW, y: padY });
      terrain.sort(function (a, b) { return a.x - b.x; });
      ship = { x: 48 + Math.random() * (W - 96), y: 74, vx: (Math.random() - 0.5) * 28, vy: 0, ang: 0 };
      fuel = 100;
      phase = 'fly';
    }

    function terrainYAt(x) {
      for (var i = 0; i < terrain.length - 1; i++) {
        var a = terrain[i], b = terrain[i + 1];
        if (x >= a.x && x <= b.x) {
          if (b.x - a.x < 0.01) return a.y;
          var t = (x - a.x) / (b.x - a.x);
          return lerp(a.y, b.y, t);
        }
      }
      return H;
    }

    function begin() {
      cleanup();
      sc = makeCanvas('Управляй кнопками ниже или стрелками', W, H);
      if (!sc) return;
      ctx = sc.ctx;
      fx.clear();
      ended = false;
      score = 0;
      input = { left: false, right: false, up: false };
      buildLevel(1);

      btnBox = addUnderCanvas(sc,
        '<button type="button" class="pk-opt" id="lnL" style="flex:1">←</button>' +
        '<button type="button" class="pk-opt" id="lnT" style="flex:1.8">ТЯГА</button>' +
        '<button type="button" class="pk-opt" id="lnR" style="flex:1">→</button>'
      );
      function hold(id, key) {
        var el = $('#' + id, btnBox);
        if (!el) return;
        var set = function (v) { input[key] = v; el.classList.toggle('sel', v); };
        el.addEventListener('pointerdown', function (e) { e.preventDefault(); set(true); });
        el.addEventListener('pointerup', function () { set(false); });
        el.addEventListener('pointercancel', function () { set(false); });
        el.addEventListener('pointerleave', function () { set(false); });
      }
      hold('lnL', 'left');
      hold('lnT', 'up');
      hold('lnR', 'right');

      unKey = bindKeys(
        function (e) {
          if (e.key === 'ArrowLeft' || e.key === 'a') { e.preventDefault(); input.left = true; }
          if (e.key === 'ArrowRight' || e.key === 'd') { e.preventDefault(); input.right = true; }
          if (e.key === 'ArrowUp' || e.key === ' ' || e.key === 'w') { e.preventDefault(); input.up = true; }
        },
        function (e) {
          if (e.key === 'ArrowLeft' || e.key === 'a') input.left = false;
          if (e.key === 'ArrowRight' || e.key === 'd') input.right = false;
          if (e.key === 'ArrowUp' || e.key === ' ' || e.key === 'w') input.up = false;
        }
      );

      stopFn = startLoop(function (dt) {
        if (ended) return false;
        step(dt);
        draw();
        return !ended;
      });
    }

    function finishRun(clearedAll, msg) {
      ended = true;
      cleanup();
      finishOnce({
        icon: 'terrain',
        score: score,
        numScore: score,
        won: clearedAll || score >= 150,
        unit: 'очк',
        rank: clearedAll ? 'все 5 посадок!' : score >= 500 ? 'астронавт' : score >= 150 ? 'хорошо' : msg,
        stats: 'Достигнут уровень: ' + lvl + ' / 5',
        share: 'Луноход: ' + score + ' очк. (ур. ' + lvl + ')',
        again: begin
      });
    }

    function step(dt) {
      fx.step(dt);
      if (phase !== 'fly') return;

      var ax = 0, ay = grav;
      if (fuel > 0) {
        if (input.up) {
          ay -= 165;
          fuel = Math.max(0, fuel - 20 * dt);
          if (Math.random() < 0.7) fx.burst(ship.x, ship.y + 13, '#f59e0b', 1, 50, 0.22);
        }
        if (input.left) { ax -= 92; fuel = Math.max(0, fuel - 7 * dt); ship.ang = lerp(ship.ang, -0.24, dt * 8); }
        else if (input.right) { ax += 92; fuel = Math.max(0, fuel - 7 * dt); ship.ang = lerp(ship.ang, 0.24, dt * 8); }
        else ship.ang = lerp(ship.ang, 0, dt * 6);
      } else {
        ship.ang = lerp(ship.ang, 0, dt * 4);
      }

      ship.vx += ax * dt;
      ship.vy += ay * dt;
      ship.x += ship.vx * dt;
      ship.y += ship.vy * dt;
      if (ship.x < 12) { ship.x = 12; ship.vx = Math.abs(ship.vx) * 0.4; }
      if (ship.x > W - 12) { ship.x = W - 12; ship.vx = -Math.abs(ship.vx) * 0.4; }
      if (ship.y < 40) { ship.y = 40; ship.vy = Math.max(0, ship.vy); }

      var gy = terrainYAt(ship.x);
      if (ship.y + 13 >= gy) {
        ship.y = gy - 13;
        var onPad = ship.x >= padX + 4 && ship.x <= padX + padW - 4;
        var soft = Math.abs(ship.vy) < 58 && Math.abs(ship.vx) < 42;
        if (onPad && soft) {
          var pts = 100 + Math.round(fuel);
          score += pts;
          phase = 'wait';
          fx.burst(ship.x, gy, '#10b981', 16, 150, 0.5);
          fx.pop(ship.x, ship.y - 24, 'ПОСАДКА +' + pts, '#10b981');
          sfx('win');
          haptic(14);
          bag.after(function () {
            if (lvl >= 5) finishRun(true, 'все посадки');
            else buildLevel(lvl + 1);
          }, 950);
        } else {
          phase = 'wait';
          fx.burst(ship.x, gy, '#ef4444', 24, 190, 0.6);
          fx.pop(ship.x, ship.y - 24, onPad ? 'ЖЁСТКО!' : 'МИМО ПЛОЩАДКИ', '#ef4444');
          sfx('bad');
          haptic(24);
          bag.after(function () {
            finishRun(false, 'крушение');
          }, 750);
        }
      }
    }

    function draw() {
      var th = canvasTheme();
      ctx.fillStyle = th.bg;
      ctx.fillRect(0, 0, W, H);

      // Terrain
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (var i = 0; i < terrain.length; i++) ctx.lineTo(terrain[i].x, terrain[i].y);
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fillStyle = th.light ? '#cbd5e1' : '#1e293b';
      ctx.fill();
      ctx.strokeStyle = th.strong;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Highlighted flat pad
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(padX, padY); ctx.lineTo(padX + padW, padY); ctx.stroke();
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.arc(padX + 2, padY - 2, 3, 0, Math.PI * 2);
      ctx.arc(padX + padW - 2, padY - 2, 3, 0, Math.PI * 2);
      ctx.fill();

      // Ship
      ctx.save();
      ctx.translate(ship.x, ship.y);
      ctx.rotate(ship.ang);
      if (input.up && fuel > 0 && phase === 'fly') {
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.moveTo(-5, 9);
        ctx.lineTo(0, 18 + Math.random() * 10);
        ctx.lineTo(5, 9);
        ctx.closePath();
        ctx.fill();
      }
      ctx.strokeStyle = th.strong;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-7, 8); ctx.lineTo(-11, 13);
      ctx.moveTo(7, 8); ctx.lineTo(11, 13);
      ctx.stroke();
      ctx.fillStyle = th.accent;
      ctx.beginPath();
      ctx.arc(0, -2, 8, Math.PI, 0);
      ctx.lineTo(8, 8);
      ctx.lineTo(-8, 8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Velocity readout badges
      ctx.font = '700 11px ui-monospace, monospace';
      ctx.textAlign = 'left';
      ctx.fillStyle = Math.abs(ship.vy) < 58 ? '#10b981' : '#ef4444';
      ctx.fillText('VY ' + Math.round(ship.vy), 12, 50);
      ctx.fillStyle = Math.abs(ship.vx) < 42 ? '#10b981' : '#ef4444';
      ctx.fillText('VX ' + Math.round(ship.vx), 12, 66);

      // Fuel bar
      ctx.fillStyle = th.border;
      ctx.fillRect(W - 96, 44, 84, 8);
      ctx.fillStyle = fuel > 25 ? '#f59e0b' : '#ef4444';
      ctx.fillRect(W - 96, 44, 84 * (fuel / 100), 8);

      fx.draw(ctx);
      drawHud(ctx, th, W, score + ' очк', 'УР. ' + lvl + ' / 5', 'G=' + grav);
    }

    gameLobby('terrain', 'Луноход', 'Посади модуль на зелёную площадку за 5 уровней гравитации. Безопасно: |VY| < 58 и |VX| < 42.', 'Начать', begin);
  }

  /* =========================================================
     9. GRAVITY RUNNER — Грави-бег
     ========================================================= */
  function startGravRun() {
    var W = 360, H = 480, CEIL = 112, FLOOR = 368, PX = 86;
    var stopFn = null, unPtr = null, unKey = null;
    var sc, ctx, fx = makeFx();
    var py, vy, gDir, distM, bonus, score, speed, hazards, stars, gates, spawnT, gateT, starT, ended, onGround;

    function cleanup() {
      if (stopFn) { stopFn(); stopFn = null; }
      if (unPtr) { unPtr(); unPtr = null; }
      if (unKey) { unKey(); unKey = null; }
    }
    gameCleanup = cleanup;

    function flip() {
      if (ended) return;
      gDir = -gDir;
      onGround = false;
      vy = gDir * 120;
      fx.burst(PX, py, '#06b6d4', 6, 90, 0.25);
      sfx('tap');
      haptic(6);
    }

    function begin() {
      cleanup();
      sc = makeCanvas('Тапни по экрану, чтобы сменить гравитацию', W, H);
      if (!sc) return;
      ctx = sc.ctx;
      fx.clear();
      ended = false;
      py = FLOOR - 14;
      vy = 0;
      gDir = 1;
      onGround = true;
      distM = 0;
      bonus = 0;
      score = 0;
      speed = 225;
      hazards = [];
      stars = [];
      gates = [];
      spawnT = 0.7;
      gateT = 2.6;
      starT = 1.2;

      unPtr = bindPtr(sc.cv, W, H, {
        down: function () { flip(); }
      });
      unKey = bindKeys(function (e) {
        if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); flip(); }
      });

      stopFn = startLoop(function (dt) {
        if (ended) return false;
        step(dt);
        draw();
        return !ended;
      });
    }

    function step(dt) {
      speed = Math.min(390, 225 + distM * 0.42);
      distM += (speed * dt) / 18;
      score = Math.floor(distM) + bonus;

      vy += gDir * 1850 * dt;
      py += vy * dt;
      if (py + 14 >= FLOOR) {
        if (!onGround && gDir > 0) fx.burst(PX, FLOOR, '#3b82f6', 5, 70, 0.22);
        py = FLOOR - 14; vy = 0; onGround = true;
      }
      if (py - 14 <= CEIL) {
        if (!onGround && gDir < 0) fx.burst(PX, CEIL, '#3b82f6', 5, 70, 0.22);
        py = CEIL + 14; vy = 0; onGround = true;
      }

      spawnT -= dt;
      if (spawnT <= 0) {
        var top = Math.random() < 0.5;
        var w = 26 + rnd(26);
        hazards.push({ x: W + 24, w: w, top: top, h: 32 });
        spawnT = clamp(1.18 - speed * 0.0012, 0.62, 1.05) + Math.random() * 0.35;
      }

      gateT -= dt;
      if (gateT <= 0) {
        var midY = CEIL + 58 + Math.random() * (FLOOR - CEIL - 116);
        gates.push({ x: W + 30, y: midY, h: 68, hit: false });
        gateT = 3.2 + Math.random() * 1.4;
      }

      starT -= dt;
      if (starT <= 0) {
        stars.push({ x: W + 20, y: CEIL + 42 + Math.random() * (FLOOR - CEIL - 84) });
        starT = 1.4 + Math.random() * 1.2;
      }

      var i;
      for (i = hazards.length - 1; i >= 0; i--) {
        var hz = hazards[i];
        hz.x -= speed * dt;
        if (hz.x + hz.w < -20) { hazards.splice(i, 1); continue; }
        var hitX = PX + 9 > hz.x + 5 && PX - 9 < hz.x + hz.w - 5;
        var hitY = hz.top ? (py - 11 < CEIL + hz.h - 4) : (py + 11 > FLOOR - hz.h + 4);
        if (hitX && hitY) {
          ended = true;
          fx.burst(PX, py, '#ef4444', 20, 180, 0.55);
          cleanup();
          finishOnce({
            icon: 'bolt',
            score: score,
            numScore: score,
            won: score >= 120,
            unit: 'м',
            rank: score >= 800 ? 'скорость света' : score >= 400 ? 'отлично' : score >= 150 ? 'хорошо' : score >= 120 ? 'пройдено' : 'шипы!',
            stats: 'Бонус звёзд/ворот: +' + bonus,
            share: 'Грави-бег: ' + score + ' м',
            again: begin
          });
          return;
        }
      }

      for (i = gates.length - 1; i >= 0; i--) {
        var gt = gates[i];
        gt.x -= speed * dt;
        if (!gt.hit && gt.x < PX && Math.abs(py - gt.y) < gt.h / 2) {
          gt.hit = true;
          bonus += 5;
          fx.pop(PX, py - 22, '+5', '#06b6d4');
          sfx('good', 2);
        }
        if (gt.x < -30) gates.splice(i, 1);
      }

      for (i = stars.length - 1; i >= 0; i--) {
        var st = stars[i];
        st.x -= speed * dt;
        if (distSq(PX, py, st.x, st.y) < 22 * 22) {
          bonus += 10;
          fx.burst(st.x, st.y, '#f59e0b', 8, 110, 0.35);
          fx.pop(st.x, st.y - 14, '+10', '#f59e0b');
          stars.splice(i, 1);
          sfx('good', 5);
          continue;
        }
        if (st.x < -20) stars.splice(i, 1);
      }

      fx.step(dt);
    }

    function draw() {
      var th = canvasTheme();
      ctx.fillStyle = th.bg;
      ctx.fillRect(0, 0, W, H);

      // Floor & Ceiling rails
      ctx.fillStyle = th.light ? '#cbd5e1' : '#1e293b';
      ctx.fillRect(0, 32, W, CEIL - 32);
      ctx.fillRect(0, FLOOR, W, H - FLOOR);
      ctx.strokeStyle = th.accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, CEIL); ctx.lineTo(W, CEIL);
      ctx.moveTo(0, FLOOR); ctx.lineTo(W, FLOOR);
      ctx.stroke();

      // Gates
      for (var g = 0; g < gates.length; g++) {
        var gt = gates[g];
        ctx.strokeStyle = gt.hit ? th.border : '#06b6d4';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(gt.x, gt.y - gt.h / 2);
        ctx.lineTo(gt.x, gt.y + gt.h / 2);
        ctx.stroke();
      }

      // Spikes
      ctx.fillStyle = '#ef4444';
      for (var i = 0; i < hazards.length; i++) {
        var hz = hazards[i];
        var cnt = Math.max(2, Math.floor(hz.w / 14));
        var sw = hz.w / cnt;
        for (var k = 0; k < cnt; k++) {
          var sx = hz.x + k * sw;
          ctx.beginPath();
          if (hz.top) {
            ctx.moveTo(sx, CEIL);
            ctx.lineTo(sx + sw / 2, CEIL + hz.h);
            ctx.lineTo(sx + sw, CEIL);
          } else {
            ctx.moveTo(sx, FLOOR);
            ctx.lineTo(sx + sw / 2, FLOOR - hz.h);
            ctx.lineTo(sx + sw, FLOOR);
          }
          ctx.closePath();
          ctx.fill();
        }
      }

      // Stars
      ctx.fillStyle = '#f59e0b';
      for (var s = 0; s < stars.length; s++) {
        var st = stars[s];
        ctx.save();
        ctx.translate(st.x, st.y);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-7, -7, 14, 14);
        ctx.restore();
      }

      // Runner
      ctx.save();
      ctx.translate(PX, py);
      ctx.fillStyle = th.accent;
      fillRR(ctx, -13, -13, 26, 26, 6);
      ctx.strokeStyle = th.strong;
      ctx.lineWidth = 2;
      strokeRR(ctx, -13, -13, 26, 26, 6);
      ctx.fillStyle = th.strong;
      ctx.beginPath();
      ctx.arc(5, gDir > 0 ? 3 : -3, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      fx.draw(ctx);
      drawHud(ctx, th, W, score + ' м', 'ЦЕЛЬ 120 м', Math.round(speed) + ' ск');
    }

    gameLobby('bolt', 'Грави-бег', 'Тапай в любой момент, чтобы перевернуть гравитацию. Обходи шипы, проходи ворота и собирай кристаллы.', 'Начать', begin);
  }

  /* =========================================================
     10. ORBITAL SLINGSHOT — Орбита
     ========================================================= */
  function startOrbit() {
    var W = 360, H = 480;
    var stopFn = null, unPtr = null, unKey = null;
    var sc, ctx, fx = makeFx();
    var planets, curIdx, ang, dir, orbitR, probe, state, camY, jumps, ended, trail;

    function cleanup() {
      if (stopFn) { stopFn(); stopFn = null; }
      if (unPtr) { unPtr(); unPtr = null; }
      if (unKey) { unKey(); unKey = null; }
    }
    gameCleanup = cleanup;

    function addPlanet(prev) {
      var r = 20 + rnd(12);
      var capR = r + 38;
      var x = prev ? clamp(prev.x + (Math.random() < 0.5 ? -1 : 1) * (58 + Math.random() * 68), 64, W - 64) : W / 2;
      var y = prev ? prev.y - (168 + Math.random() * 44) : H - 120;
      planets.push({
        x: x, y: y, r: r, capR: capR,
        col: ARC_COLORS[planets.length % ARC_COLORS.length],
        dir: Math.random() < 0.5 ? 1 : -1,
        spd: 2.35 + Math.min(1.1, planets.length * 0.06)
      });
    }

    function launch() {
      if (ended || state !== 'orbit') return;
      var p = planets[curIdx];
      var spd = p.spd * orbitR + 40;
      var tx = -Math.sin(ang) * dir;
      var ty = Math.cos(ang) * dir;
      probe = {
        x: p.x + Math.cos(ang) * orbitR,
        y: p.y + Math.sin(ang) * orbitR,
        vx: tx * spd,
        vy: ty * spd
      };
      trail = [];
      state = 'fly';
      sfx('tap');
      haptic(6);
    }

    function begin() {
      cleanup();
      sc = makeCanvas('Тапни, когда зонд смотрит на следующую планету', W, H);
      if (!sc) return;
      ctx = sc.ctx;
      fx.clear();
      ended = false;
      jumps = 0;
      planets = [];
      for (var i = 0; i < 6; i++) addPlanet(planets[i - 1]);
      curIdx = 0;
      ang = -Math.PI / 2;
      dir = planets[0].dir;
      orbitR = planets[0].r + 18;
      state = 'orbit';
      probe = { x: planets[0].x, y: planets[0].y - orbitR, vx: 0, vy: 0 };
      camY = planets[0].y - (H - 120);
      trail = [];

      unPtr = bindPtr(sc.cv, W, H, {
        down: function () { launch(); }
      });
      unKey = bindKeys(function (e) {
        if (e.key === ' ') { e.preventDefault(); launch(); }
      });

      stopFn = startLoop(function (dt) {
        if (ended) return false;
        step(dt);
        draw();
        return !ended;
      });
    }

    function step(dt) {
      var curP = planets[curIdx];
      var targetCam = curP.y - (H - 125);
      camY = lerp(camY, targetCam, clamp(dt * 4.5, 0, 1));

      if (state === 'orbit') {
        ang += dir * curP.spd * dt;
        probe.x = curP.x + Math.cos(ang) * orbitR;
        probe.y = curP.y + Math.sin(ang) * orbitR;
        trail.push({ x: probe.x, y: probe.y });
        if (trail.length > 10) trail.shift();
      } else {
        // Gentle homing pull when near next planet halo
        var np = planets[curIdx + 1];
        if (np) {
          var dx = np.x - probe.x, dy = np.y - probe.y;
          var d = Math.sqrt(dx * dx + dy * dy);
          if (d < np.capR * 1.45 && d > 1) {
            probe.vx += (dx / d) * 140 * dt;
            probe.vy += (dy / d) * 140 * dt;
          }
          if (d <= np.capR) {
            curIdx++;
            jumps++;
            ang = Math.atan2(probe.y - np.y, probe.x - np.x);
            orbitR = np.r + 18;
            dir = np.dir;
            state = 'orbit';
            fx.ring(np.x, np.y, np.r, np.capR + 12, np.col, 0.4);
            fx.pop(np.x, np.y - np.r - 22, '+1', '#10b981');
            sfx('good', Math.min(6, jumps));
            haptic(10);
            while (planets.length < curIdx + 5) addPlanet(planets[planets.length - 1]);
          }
        }
        probe.x += probe.vx * dt;
        probe.y += probe.vy * dt;
        trail.push({ x: probe.x, y: probe.y });
        if (trail.length > 14) trail.shift();

        var sy = probe.y - camY;
        if (probe.x < -55 || probe.x > W + 55 || sy < -80 || sy > H + 80) {
          ended = true;
          cleanup();
          finishOnce({
            icon: 'album',
            score: jumps,
            numScore: jumps,
            won: jumps >= 4,
            unit: 'прыж',
            rank: jumps >= 22 ? 'властелин орбит' : jumps >= 12 ? 'отлично' : jumps >= 5 ? 'хорошо' : jumps >= 4 ? 'пройдено' : 'улетел',
            stats: 'Успешных перехватов: ' + jumps,
            share: 'Орбита: ' + jumps + ' прыжков',
            again: begin
          });
        }
      }
      fx.step(dt);
    }

    function draw() {
      var th = canvasTheme();
      ctx.fillStyle = th.bg;
      ctx.fillRect(0, 0, W, H);

      ctx.save();
      ctx.translate(0, -camY);

      // Faint guiding line to next planet
      var p0 = planets[curIdx], p1 = planets[curIdx + 1];
      if (p0 && p1) {
        ctx.save();
        ctx.strokeStyle = th.border;
        ctx.setLineDash([4, 8]);
        ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
        ctx.restore();
      }

      // Planets
      for (var i = Math.max(0, curIdx - 1); i < planets.length; i++) {
        var p = planets[i];
        var sy = p.y - camY;
        if (sy < -120 || sy > H + 120) continue;
        ctx.save();
        ctx.strokeStyle = i === curIdx + 1 ? th.accent : p.col;
        ctx.globalAlpha = i === curIdx + 1 ? 0.65 : 0.3;
        ctx.setLineDash([6, 5]);
        ctx.lineWidth = i === curIdx + 1 ? 2 : 1.2;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.capR, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();

        ctx.fillStyle = p.col;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.beginPath(); ctx.arc(p.x - p.r * 0.28, p.y - p.r * 0.28, p.r * 0.35, 0, Math.PI * 2); ctx.fill();
      }

      // Aim arrow on current planet
      if (state === 'orbit') {
        var tx = -Math.sin(ang) * dir, ty = Math.cos(ang) * dir;
        ctx.strokeStyle = th.accent;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(probe.x, probe.y);
        ctx.lineTo(probe.x + tx * 28, probe.y + ty * 28);
        ctx.stroke();
      }

      // Trail & probe
      for (var t = 0; t < trail.length; t++) {
        ctx.globalAlpha = (t + 1) / (trail.length * 1.5);
        ctx.fillStyle = th.accent;
        ctx.beginPath();
        ctx.arc(trail[t].x, trail[t].y, 2 + t * 0.25, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = th.strong;
      ctx.beginPath(); ctx.arc(probe.x, probe.y, 7, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = th.accent;
      ctx.lineWidth = 2;
      ctx.stroke();

      fx.draw(ctx);
      ctx.restore();
      drawHud(ctx, th, W, jumps + ' прыж', 'ЦЕЛЬ 4', state === 'orbit' ? 'ПУСК' : 'ПОЛЁТ');
    }

    gameLobby('album', 'Орбита', 'Зонд крутится вокруг планеты. Тапни, чтобы сорваться по касательной и попасть в кольцо следующей планеты.', 'Начать', begin);
  }

  /* =========================================================
     11. SIEGE CANNON — Катапульта
     ========================================================= */
  function startCannon() {
    var W = 360, H = 480, GND = 414, SLX = 68, SLY = 360, GRAV = 560;
    var stopFn = null, unPtr = null, bag = timerBag();
    var sc, ctx, fx = makeFx();
    var lvl, cleared, shots, blocks, ball, dragging, dragPt, settleT, ended, totalHits, phase;

    var LEVELS = [
      // 1: simple tower
      [
        { x: 240, y: 374, w: 18, h: 40, t: 'wood' },
        { x: 292, y: 374, w: 18, h: 40, t: 'wood' },
        { x: 236, y: 358, w: 78, h: 16, t: 'wood' },
        { x: 266, y: 334, w: 22, h: 22, t: 'core' }
      ],
      // 2: core inside box
      [
        { x: 220, y: 368, w: 18, h: 46, t: 'wood' },
        { x: 302, y: 368, w: 18, h: 46, t: 'wood' },
        { x: 218, y: 352, w: 104, h: 16, t: 'wood' },
        { x: 260, y: 386, w: 24, h: 24, t: 'core' },
        { x: 260, y: 326, w: 24, h: 24, t: 'core' }
      ],
      // 3: TNT chain
      [
        { x: 218, y: 382, w: 24, h: 32, t: 'tnt' },
        { x: 254, y: 364, w: 18, h: 50, t: 'stone' },
        { x: 286, y: 388, w: 22, h: 22, t: 'core' },
        { x: 318, y: 364, w: 18, h: 50, t: 'wood' },
        { x: 254, y: 348, w: 82, h: 16, t: 'wood' },
        { x: 286, y: 322, w: 22, h: 22, t: 'core' }
      ],
      // 4: twin pillars
      [
        { x: 204, y: 364, w: 18, h: 50, t: 'wood' },
        { x: 202, y: 338, w: 22, h: 22, t: 'core' },
        { x: 274, y: 340, w: 20, h: 74, t: 'stone' },
        { x: 320, y: 364, w: 18, h: 50, t: 'wood' },
        { x: 318, y: 338, w: 22, h: 22, t: 'core' }
      ],
      // 5: pyramid
      [
        { x: 210, y: 374, w: 18, h: 40, t: 'wood' },
        { x: 256, y: 374, w: 18, h: 40, t: 'wood' },
        { x: 302, y: 374, w: 18, h: 40, t: 'wood' },
        { x: 208, y: 358, w: 114, h: 16, t: 'wood' },
        { x: 230, y: 332, w: 22, h: 22, t: 'core' },
        { x: 268, y: 326, w: 24, h: 32, t: 'tnt' },
        { x: 226, y: 310, w: 72, h: 16, t: 'stone' },
        { x: 252, y: 284, w: 22, h: 22, t: 'core' }
      ],
      // 6: bunker
      [
        { x: 200, y: 348, w: 18, h: 66, t: 'stone' },
        { x: 246, y: 388, w: 22, h: 22, t: 'core' },
        { x: 294, y: 348, w: 18, h: 66, t: 'wood' },
        { x: 196, y: 332, w: 118, h: 16, t: 'wood' },
        { x: 244, y: 302, w: 24, h: 28, t: 'tnt' },
        { x: 324, y: 388, w: 22, h: 22, t: 'core' }
      ],
      // 7: elevated keep
      [
        { x: 214, y: 364, w: 18, h: 50, t: 'stone' },
        { x: 314, y: 364, w: 18, h: 50, t: 'stone' },
        { x: 212, y: 348, w: 122, h: 16, t: 'wood' },
        { x: 234, y: 322, w: 22, h: 22, t: 'core' },
        { x: 264, y: 318, w: 22, h: 28, t: 'tnt' },
        { x: 294, y: 322, w: 22, h: 22, t: 'core' },
        { x: 262, y: 290, w: 24, h: 24, t: 'core' }
      ],
      // 8: fortress finale
      [
        { x: 192, y: 356, w: 16, h: 58, t: 'stone' },
        { x: 238, y: 356, w: 16, h: 58, t: 'wood' },
        { x: 284, y: 356, w: 16, h: 58, t: 'wood' },
        { x: 330, y: 356, w: 16, h: 58, t: 'stone' },
        { x: 190, y: 340, w: 158, h: 16, t: 'wood' },
        { x: 212, y: 314, w: 22, h: 22, t: 'core' },
        { x: 256, y: 308, w: 24, h: 30, t: 'tnt' },
        { x: 302, y: 314, w: 22, h: 22, t: 'core' },
        { x: 232, y: 286, w: 72, h: 16, t: 'stone' },
        { x: 256, y: 260, w: 24, h: 24, t: 'core' }
      ]
    ];

    function cleanup() {
      if (stopFn) { stopFn(); stopFn = null; }
      if (unPtr) { unPtr(); unPtr = null; }
      bag.clear();
    }
    gameCleanup = cleanup;

    function loadLevel(i) {
      lvl = i;
      shots = 4;
      ball = null;
      dragging = false;
      settleT = 0;
      phase = 'aim';
      blocks = LEVELS[i - 1].map(function (b) {
        return {
          x: b.x, y: b.y, w: b.w, h: b.h, t: b.t,
          vx: 0, vy: 0,
          hp: b.t === 'stone' ? 2 : 1,
          alive: true, awake: false
        };
      });
    }

    function launchVel() {
      var dx = SLX - dragPt.x, dy = SLY - dragPt.y;
      var d = Math.sqrt(dx * dx + dy * dy);
      var maxD = 88;
      if (d > maxD) { dx = dx / d * maxD; dy = dy / d * maxD; }
      return { vx: dx * 7.2, vy: dy * 7.2 };
    }

    function begin() {
      cleanup();
      sc = makeCanvas('Оттяни снаряд назад и отпусти для выстрела', W, H);
      if (!sc) return;
      ctx = sc.ctx;
      fx.clear();
      ended = false;
      cleared = 0;
      totalHits = 0;
      dragPt = { x: SLX, y: SLY };
      loadLevel(1);

      unPtr = bindPtr(sc.cv, W, H, {
        down: function (p) {
          if (ended || phase !== 'aim' || shots <= 0) return;
          dragging = true;
          dragPt = { x: p.x, y: p.y };
        },
        move: function (p) {
          if (!dragging) return;
          dragPt = { x: p.x, y: p.y };
        },
        up: function () {
          if (!dragging) return;
          dragging = false;
          var v = launchVel();
          if (Math.sqrt(v.vx * v.vx + v.vy * v.vy) < 90) return;
          ball = { x: SLX, y: SLY, vx: v.vx, vy: v.vy, r: 9, t: 0 };
          shots--;
          phase = 'fly';
          settleT = 0;
          sfx('tap');
          haptic(6);
        },
        cancel: function () { dragging = false; }
      });

      stopFn = startLoop(function (dt) {
        if (ended) return false;
        step(dt);
        draw();
        return !ended;
      });
    }

    function explodeTnt(cx, cy) {
      fx.burst(cx, cy, '#f97316', 24, 220, 0.55);
      fx.ring(cx, cy, 8, 68, '#f97316', 0.35);
      sfx('clear');
      haptic(18);
      for (var i = 0; i < blocks.length; i++) {
        var b = blocks[i];
        if (!b.alive) continue;
        var bcx = b.x + b.w / 2, bcy = b.y + b.h / 2;
        var d = dist(cx, cy, bcx, bcy);
        if (d < 74) {
          b.awake = true;
          var ang = Math.atan2(bcy - cy, bcx - cx);
          b.vx += Math.cos(ang) * 260;
          b.vy += Math.sin(ang) * 260 - 110;
          b.hp -= (b.t === 'core' ? 2 : 1);
          if (b.hp <= 0) {
            b.alive = false;
            totalHits++;
            if (b.t === 'tnt') explodeTnt(bcx, bcy);
            else fx.burst(bcx, bcy, b.t === 'core' ? '#ef4444' : '#f59e0b', 10, 140, 0.4);
          }
        }
      }
    }

    function killBlock(b) {
      if (!b.alive) return;
      b.alive = false;
      totalHits++;
      var cx = b.x + b.w / 2, cy = b.y + b.h / 2;
      if (b.t === 'tnt') {
        explodeTnt(cx, cy);
      } else {
        fx.burst(cx, cy, b.t === 'core' ? '#ef4444' : b.t === 'stone' ? '#94a3b8' : '#d97706', 10, 140, 0.4);
        sfx(b.t === 'core' ? 'good' : 'tap', b.t === 'core' ? 4 : 0);
      }
    }

    function step(dt) {
      fx.step(dt);
      var i, j, b;
      if (ball) {
        ball.t += dt;
        ball.vy += GRAV * dt;
        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;
        if (ball.y + ball.r > GND) {
          ball.y = GND - ball.r;
          ball.vy = -ball.vy * 0.42;
          ball.vx *= 0.72;
        }
        // Hit blocks
        for (i = 0; i < blocks.length; i++) {
          b = blocks[i];
          if (!b.alive) continue;
          var cx = clamp(ball.x, b.x, b.x + b.w);
          var cy = clamp(ball.y, b.y, b.y + b.h);
          var dsq = distSq(ball.x, ball.y, cx, cy);
          if (dsq <= ball.r * ball.r) {
            var spd = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
            b.awake = true;
            // Wake nearby blocks
            for (j = 0; j < blocks.length; j++) {
              if (blocks[j].alive && Math.abs(blocks[j].x - b.x) < 60 && blocks[j].y <= b.y + 4) {
                blocks[j].awake = true;
              }
            }
            b.vx += ball.vx * 0.42;
            b.vy += ball.vy * 0.28 - 40;
            if (b.t === 'core' || b.t === 'tnt' || spd > 180) {
              b.hp--;
              if (b.hp <= 0) killBlock(b);
            }
            ball.vx *= 0.58;
            ball.vy *= 0.62;
            sfx('tap');
            haptic(8);
          }
        }
        if (ball.x > W + 40 || ball.x < -40 || ball.t > 3.6 || (Math.abs(ball.vx) < 18 && Math.abs(ball.vy) < 18 && ball.y + ball.r >= GND - 2)) {
          ball = null;
          settleT = 0.9;
        }
      }

      // Simple block gravity & crushing
      for (i = 0; i < blocks.length; i++) {
        b = blocks[i];
        if (!b.alive || !b.awake) continue;
        b.vy += GRAV * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.vx *= Math.pow(0.25, dt);
        if (b.y + b.h >= GND) {
          if (b.vy > 195 && b.t === 'core') killBlock(b);
          b.y = GND - b.h;
          b.vy = 0;
        }
        for (j = 0; j < blocks.length; j++) {
          if (i === j || !blocks[j].alive) continue;
          var o = blocks[j];
          if (b.x < o.x + o.w && b.x + b.w > o.x && b.y < o.y + o.h && b.y + b.h > o.y) {
            if (Math.abs(b.vy) > 150 || Math.abs(b.vx) > 140) {
              o.awake = true;
              if (o.t === 'core' || o.t === 'tnt') killBlock(o);
              if (b.t === 'core') killBlock(b);
            }
            if (b.y < o.y) { b.y = o.y - b.h; b.vy = 0; }
          }
        }
        if (b.x > W + 30 || b.x + b.w < -30) { if (b.t === 'core') killBlock(b); b.alive = false; }
      }

      var coresLeft = blocks.filter(function (k) { return k.alive && k.t === 'core'; }).length;
      if (phase === 'fly' && coresLeft === 0) {
        phase = 'winwait';
        cleared++;
        fx.pop(W / 2, 160, 'ЦЕЛИ УНИЧТОЖЕНЫ!', '#10b981');
        sfx('win');
        haptic(14);
        bag.after(function () {
          if (lvl >= LEVELS.length) {
            ended = true;
            cleanup();
            finishOnce({
              icon: 'bomb',
              score: cleared,
              numScore: cleared,
              won: cleared >= 2,
              unit: 'ур.',
              rank: 'все 8 крепостей взяты!',
              stats: 'Разрушений: ' + totalHits,
              share: 'Катапульта: ' + cleared + ' / 8 ур.',
              again: begin
            });
          } else {
            loadLevel(lvl + 1);
          }
        }, 900);
        return;
      }

      if (phase === 'fly' && !ball) {
        settleT -= dt;
        if (settleT <= 0) {
          if (shots <= 0 && coresLeft > 0) {
            ended = true;
            cleanup();
            finishOnce({
              icon: 'bomb',
              score: cleared,
              numScore: cleared,
              won: cleared >= 2,
              unit: 'ур.',
              rank: cleared >= 6 ? 'осадный мастер' : cleared >= 3 ? 'отлично' : cleared >= 2 ? 'пройдено' : 'закончились ядра',
              stats: 'Пройдено уровней: ' + cleared + ' / 8',
              share: 'Катапульта: ' + cleared + ' / 8 ур.',
              again: begin
            });
          } else {
            phase = 'aim';
          }
        }
      }
    }

    function draw() {
      var th = canvasTheme();
      ctx.fillStyle = th.bg;
      ctx.fillRect(0, 0, W, H);

      // Ground
      ctx.fillStyle = th.light ? '#cbd5e1' : '#1e293b';
      ctx.fillRect(0, GND, W, H - GND);
      ctx.strokeStyle = th.border;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, GND); ctx.lineTo(W, GND); ctx.stroke();

      // Slingshot fork
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(SLX, GND);
      ctx.lineTo(SLX, SLY + 8);
      ctx.lineTo(SLX - 10, SLY - 10);
      ctx.moveTo(SLX, SLY + 8);
      ctx.lineTo(SLX + 10, SLY - 10);
      ctx.stroke();

      // Aim preview
      if (dragging) {
        var v = launchVel();
        var px = SLX, py = SLY;
        ctx.strokeStyle = th.accent;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(SLX - 8, SLY - 8);
        ctx.lineTo(SLX - clamp(SLX - dragPt.x, -80, 80), SLY - clamp(SLY - dragPt.y, -80, 80));
        ctx.lineTo(SLX + 8, SLY - 8);
        ctx.stroke();
        ctx.fillStyle = th.accent;
        for (var k = 1; k <= 14; k++) {
          var t = k * 0.065;
          px = SLX + v.vx * t;
          py = SLY + v.vy * t + 0.5 * GRAV * t * t;
          if (py > GND) break;
          ctx.globalAlpha = clamp(1 - k / 15, 0.2, 0.9);
          ctx.beginPath(); ctx.arc(px, py, 3, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      // Blocks
      for (var i = 0; i < blocks.length; i++) {
        var b = blocks[i];
        if (!b.alive) continue;
        if (b.t === 'core') {
          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.arc(b.x + b.w / 2, b.y + b.h / 2, b.w * 0.48, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#fca5a5';
          ctx.lineWidth = 2;
          ctx.stroke();
        } else if (b.t === 'tnt') {
          ctx.fillStyle = '#f97316';
          fillRR(ctx, b.x, b.y, b.w, b.h, 3);
          ctx.fillStyle = '#ffffff';
          ctx.font = '700 9px ui-monospace, monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('TNT', b.x + b.w / 2, b.y + b.h / 2);
        } else {
          ctx.fillStyle = b.t === 'stone' ? (b.hp === 1 ? '#64748b' : '#94a3b8') : '#d97706';
          fillRR(ctx, b.x, b.y, b.w, b.h, 3);
          ctx.strokeStyle = 'rgba(0,0,0,0.28)';
          ctx.lineWidth = 1;
          strokeRR(ctx, b.x, b.y, b.w, b.h, 3);
        }
      }

      // Cannonball
      if (ball) {
        ctx.fillStyle = th.strong;
        ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = th.accent;
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (phase === 'aim' && shots > 0) {
        ctx.fillStyle = th.strong;
        ctx.beginPath(); ctx.arc(SLX, SLY, 9, 0, Math.PI * 2); ctx.fill();
      }

      fx.draw(ctx);
      var cores = blocks.filter(function (k) { return k.alive && k.t === 'core'; }).length;
      drawHud(ctx, th, W, 'УР. ' + lvl + '/8', 'ЯДРА: ' + shots, 'ЦЕЛИ: ' + cores);
    }

    gameLobby('bomb', 'Катапульта', '8 крепостей! Оттяни рогатку и разрушь все красные ядра за 4 выстрела. Бочки TNT взрываются.', 'Начать', begin);
  }

  /* =========================================================
     12. FRUIT / GEM SLICER — Срез
     ========================================================= */
  function startSlices() {
    var W = 360, H = 480;
    var stopFn = null, unPtr = null;
    var sc, ctx, fx = makeFx();
    var items, halves, trail, score, misses, spawnT, ended, slicing, lastPt, swipeHits;

    function cleanup() {
      if (stopFn) { stopFn(); stopFn = null; }
      if (unPtr) { unPtr(); unPtr = null; }
    }
    gameCleanup = cleanup;

    function tossWave() {
      var n = 1 + rnd(score > 25 ? 3 : 2);
      for (var i = 0; i < n; i++) {
        var bomb = Math.random() < clamp(0.14 + score * 0.002, 0.14, 0.28);
        var x = 52 + Math.random() * (W - 104);
        var vx = (W / 2 - x) * (0.45 + Math.random() * 0.65);
        items.push({
          x: x, y: H + 26,
          vx: vx, vy: -(520 + Math.random() * 140),
          r: bomb ? 21 : 20 + rnd(6),
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 4,
          bomb: bomb,
          shape: rnd(4),
          col: ARC_COLORS[rnd(ARC_COLORS.length)],
          sliced: false
        });
      }
    }

    function begin() {
      cleanup();
      sc = makeCanvas('Проводи пальцем по фигурам, избегай бомб', W, H);
      if (!sc) return;
      ctx = sc.ctx;
      fx.clear();
      ended = false;
      score = 0;
      misses = 0;
      items = [];
      halves = [];
      trail = [];
      spawnT = 0.2;
      slicing = false;
      lastPt = null;
      swipeHits = 0;
      tossWave();

      function checkSlice(a, b) {
        for (var i = items.length - 1; i >= 0; i--) {
          var it = items[i];
          if (it.sliced) continue;
          if (segDistSq(it.x, it.y, a.x, a.y, b.x, b.y) <= (it.r + 8) * (it.r + 8)) {
            it.sliced = true;
            if (it.bomb) {
              ended = true;
              fx.burst(it.x, it.y, '#ef4444', 28, 220, 0.6);
              sfx('bad');
              haptic(25);
              cleanup();
              finishOnce({
                icon: 'spark',
                score: score,
                numScore: score,
                won: score >= 12,
                unit: 'очк',
                rank: 'подорвался на бомбе',
                stats: 'Срезано: ' + score,
                share: 'Срез: ' + score + ' очк.',
                again: begin
              });
              return;
            }
            score++;
            swipeHits++;
            fx.burst(it.x, it.y, it.col, 12, 160, 0.45);
            if (swipeHits >= 3) {
              score += 1;
              fx.pop(it.x, it.y - 16, 'КОМБО +1!', '#f59e0b');
              sfx('good', 5);
            } else {
              sfx('tap');
            }
            haptic(7);
            halves.push({ x: it.x - 6, y: it.y, vx: it.vx - 85, vy: it.vy - 40, r: it.r, col: it.col, side: -1, rot: it.rot, vr: -5 });
            halves.push({ x: it.x + 6, y: it.y, vx: it.vx + 85, vy: it.vy - 40, r: it.r, col: it.col, side: 1, rot: it.rot, vr: 5 });
            items.splice(i, 1);
          }
        }
      }

      unPtr = bindPtr(sc.cv, W, H, {
        down: function (p) { slicing = true; lastPt = p; swipeHits = 0; trail.push({ x: p.x, y: p.y, t: 0.18 }); },
        move: function (p) {
          if (!slicing || ended) return;
          trail.push({ x: p.x, y: p.y, t: 0.18 });
          if (lastPt) checkSlice(lastPt, p);
          lastPt = p;
        },
        up: function () { slicing = false; lastPt = null; swipeHits = 0; },
        cancel: function () { slicing = false; lastPt = null; swipeHits = 0; }
      });

      stopFn = startLoop(function (dt) {
        if (ended) return false;
        step(dt);
        draw();
        return !ended;
      });
    }

    function step(dt) {
      spawnT -= dt;
      if (spawnT <= 0) {
        tossWave();
        spawnT = clamp(1.45 - score * 0.012, 0.72, 1.45) + Math.random() * 0.35;
      }

      var i;
      for (i = items.length - 1; i >= 0; i--) {
        var it = items[i];
        it.vy += 640 * dt;
        it.x += it.vx * dt;
        it.y += it.vy * dt;
        it.rot += it.vr * dt;
        if (it.vy > 0 && it.y > H + 38) {
          if (!it.bomb) {
            misses++;
            fx.pop(clamp(it.x, 40, W - 40), H - 24, 'МИМО!', '#ef4444');
            sfx('bad');
            if (misses >= 3) {
              ended = true;
              cleanup();
              finishOnce({
                icon: 'spark',
                score: score,
                numScore: score,
                won: score >= 12,
                unit: 'очк',
                rank: score >= 80 ? 'ниндзя' : score >= 40 ? 'отлично' : score >= 15 ? 'хорошо' : score >= 12 ? 'пройдено' : '3 пропуска',
                stats: 'Срезано: ' + score,
                share: 'Срез: ' + score + ' очк.',
                again: begin
              });
              return;
            }
          }
          items.splice(i, 1);
        }
      }

      for (i = halves.length - 1; i >= 0; i--) {
        var h = halves[i];
        h.vy += 760 * dt;
        h.x += h.vx * dt;
        h.y += h.vy * dt;
        h.rot += h.vr * dt;
        if (h.y > H + 40) halves.splice(i, 1);
      }

      for (i = trail.length - 1; i >= 0; i--) {
        trail[i].t -= dt;
        if (trail[i].t <= 0) trail.splice(i, 1);
      }
      fx.step(dt);
    }

    function draw() {
      var th = canvasTheme();
      ctx.fillStyle = th.bg;
      ctx.fillRect(0, 0, W, H);

      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        ctx.save();
        ctx.translate(it.x, it.y);
        ctx.rotate(it.rot);
        if (it.bomb) {
          ctx.fillStyle = '#1f2937';
          ctx.beginPath(); ctx.arc(0, 0, it.r, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 2.5;
          ctx.stroke();
          for (var sp = 0; sp < 6; sp++) {
            var a = sp * Math.PI / 3;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * (it.r - 2), Math.sin(a) * (it.r - 2));
            ctx.lineTo(Math.cos(a) * (it.r + 6), Math.sin(a) * (it.r + 6));
            ctx.stroke();
          }
          ctx.fillStyle = '#ef4444';
          ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.fillStyle = it.col;
          if (it.shape === 0) {
            ctx.beginPath(); ctx.arc(0, 0, it.r, 0, Math.PI * 2); ctx.fill();
          } else if (it.shape === 1) {
            ctx.beginPath();
            ctx.moveTo(0, -it.r); ctx.lineTo(it.r, 0); ctx.lineTo(0, it.r); ctx.lineTo(-it.r, 0);
            ctx.closePath(); ctx.fill();
          } else if (it.shape === 2) {
            fillRR(ctx, -it.r * 0.85, -it.r * 0.85, it.r * 1.7, it.r * 1.7, 8);
          } else {
            ctx.beginPath(); ctx.arc(0, 0, it.r, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.45)';
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(0, 0, it.r - 5, 0, Math.PI * 2); ctx.stroke();
          }
          ctx.fillStyle = 'rgba(255,255,255,0.35)';
          ctx.beginPath(); ctx.arc(-it.r * 0.3, -it.r * 0.3, it.r * 0.25, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      // Halves
      for (i = 0; i < halves.length; i++) {
        var hf = halves[i];
        ctx.save();
        ctx.translate(hf.x, hf.y);
        ctx.rotate(hf.rot);
        ctx.fillStyle = hf.col;
        ctx.beginPath();
        ctx.arc(0, 0, hf.r, hf.side < 0 ? Math.PI / 2 : -Math.PI / 2, hf.side < 0 ? Math.PI * 1.5 : Math.PI / 2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Slice trail
      for (i = 1; i < trail.length; i++) {
        var p0 = trail[i - 1], p1 = trail[i];
        ctx.save();
        ctx.strokeStyle = th.accent;
        ctx.globalAlpha = clamp(p1.t / 0.18, 0, 1);
        ctx.lineWidth = 6 * (p1.t / 0.18);
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
        ctx.restore();
      }

      fx.draw(ctx);
      drawHud(ctx, th, W, score + ' очк', 'ЦЕЛЬ 12', '× ' + (3 - misses));
    }

    gameLobby('spark', 'Срез', 'Свайпай по цветным фигурам, собирай комбо одним росчерком и не трогай шипастые бомбы. 3 пропуска — конец.', 'Начать', begin);
  }

  /* =========================================================
     13. NEON HIGHWAY RACER — Трасса
     ========================================================= */
  function startNeonRace() {
    var W = 360, H = 480, ROAD_L = 42, ROAD_W = 276, LANE_W = ROAD_W / 4, PY = H - 86;
    var stopFn = null, unPtr = null, unKey = null;
    var sc, ctx, fx = makeFx();
    var lane, px, speed, distM, cars, pickups, shield, turboT, stripeY, spawnT, pickT, ended, downPt;

    function cleanup() {
      if (stopFn) { stopFn(); stopFn = null; }
      if (unPtr) { unPtr(); unPtr = null; }
      if (unKey) { unKey(); unKey = null; }
    }
    gameCleanup = cleanup;

    function laneX(l) { return ROAD_L + l * LANE_W + LANE_W / 2; }
    function shiftLane(d) {
      if (ended) return;
      var nl = clamp(lane + d, 0, 3);
      if (nl !== lane) { lane = nl; sfx('tap'); }
    }

    function begin() {
      cleanup();
      sc = makeCanvas('Тап слева/справа или свайп для смены полосы', W, H);
      if (!sc) return;
      ctx = sc.ctx;
      fx.clear();
      ended = false;
      lane = 1;
      px = laneX(1);
      speed = 260;
      distM = 0;
      cars = [];
      pickups = [];
      shield = false;
      turboT = 0;
      stripeY = 0;
      spawnT = 0.6;
      pickT = 4.5;
      downPt = null;

      unPtr = bindPtr(sc.cv, W, H, {
        down: function (p) { downPt = p; },
        up: function (p) {
          if (!downPt) return;
          var dx = p.x - downPt.x;
          if (Math.abs(dx) > 22) shiftLane(dx > 0 ? 1 : -1);
          else shiftLane(p.x < W / 2 ? -1 : 1);
          downPt = null;
        },
        cancel: function () { downPt = null; }
      });

      unKey = bindKeys(function (e) {
        if (e.key === 'ArrowLeft' || e.key === 'a') { e.preventDefault(); shiftLane(-1); }
        else if (e.key === 'ArrowRight' || e.key === 'd') { e.preventDefault(); shiftLane(1); }
      });

      stopFn = startLoop(function (dt) {
        if (ended) return false;
        step(dt);
        draw();
        return !ended;
      });
    }

    function step(dt) {
      if (turboT > 0) turboT -= dt;
      var baseSpd = Math.min(480, 260 + distM * 0.12);
      speed = turboT > 0 ? baseSpd * 1.45 : baseSpd;
      distM += (speed * dt) / (turboT > 0 ? 10 : 16);
      stripeY = (stripeY + speed * dt) % 48;

      px = lerp(px, laneX(lane), clamp(dt * 16, 0, 1));

      spawnT -= dt;
      if (spawnT <= 0) {
        var openLane = rnd(4);
        var count = distM > 220 && Math.random() < 0.45 ? 3 : 2;
        var lanesPool = [0, 1, 2, 3].filter(function (l) { return l !== openLane; });
        shuffleArr(lanesPool);
        for (var k = 0; k < Math.min(count, lanesPool.length); k++) {
          cars.push({
            lane: lanesPool[k],
            y: -60 - k * 28,
            h: 54,
            spd: 75 + Math.random() * 55,
            col: ARC_COLORS[rnd(ARC_COLORS.length)]
          });
        }
        spawnT = clamp(1.32 - baseSpd * 0.0014, 0.56, 1.25);
      }

      pickT -= dt;
      if (pickT <= 0) {
        pickups.push({ lane: rnd(4), y: -24, kind: Math.random() < 0.55 ? 'shield' : 'turbo' });
        pickT = 5.5 + Math.random() * 3.5;
      }

      var i;
      for (i = pickups.length - 1; i >= 0; i--) {
        var pk = pickups[i];
        pk.y += speed * 0.72 * dt;
        if (Math.abs(laneX(pk.lane) - px) < 28 && Math.abs(pk.y - PY) < 34) {
          if (pk.kind === 'shield') {
            shield = true;
            fx.pop(px, PY - 30, 'ЩИТ!', '#06b6d4');
          } else {
            turboT = 3.2;
            fx.pop(px, PY - 30, 'ТУРБО!', '#f59e0b');
          }
          fx.burst(laneX(pk.lane), pk.y, pk.kind === 'shield' ? '#06b6d4' : '#f59e0b', 10, 130, 0.38);
          pickups.splice(i, 1);
          sfx('good', 4);
          haptic(10);
          continue;
        }
        if (pk.y > H + 30) pickups.splice(i, 1);
      }

      for (i = cars.length - 1; i >= 0; i--) {
        var c = cars[i];
        c.y += (speed - c.spd) * dt;
        var cx = laneX(c.lane);
        if (Math.abs(cx - px) < 32 && Math.abs(c.y - PY) < 42) {
          if (shield || turboT > 0) {
            if (shield) { shield = false; fx.pop(px, PY - 34, 'ЩИТ СПАС', '#06b6d4'); }
            fx.burst(cx, c.y, c.col, 14, 170, 0.45);
            cars.splice(i, 1);
            sfx('clear');
            haptic(14);
            continue;
          }
          ended = true;
          fx.burst(px, PY, '#ef4444', 22, 200, 0.6);
          cleanup();
          var scM = Math.floor(distM);
          finishOnce({
            icon: 'car',
            score: scM,
            numScore: scM,
            won: scM >= 250,
            unit: 'м',
            rank: scM >= 1600 ? 'гонщик профи' : scM >= 800 ? 'отлично' : scM >= 300 ? 'хорошо' : scM >= 250 ? 'пройдено' : 'авария!',
            stats: 'Дистанция: ' + scM + ' м',
            share: 'Трасса: ' + scM + ' м',
            again: begin
          });
          return;
        }
        if (c.y > H + 70) cars.splice(i, 1);
      }

      fx.step(dt);
    }

    function drawCar(cx, cy, col, isPlayer, th) {
      ctx.save();
      ctx.translate(cx, cy);
      if (isPlayer) {
        var tilt = clamp((laneX(lane) - px) * 0.008, -0.25, 0.25);
        ctx.rotate(tilt);
      }
      ctx.fillStyle = col;
      fillRR(ctx, -18, -26, 36, 52, 9);
      ctx.fillStyle = th.light ? 'rgba(15,23,42,0.55)' : 'rgba(255,255,255,0.28)';
      fillRR(ctx, -13, -12, 26, 15, 4);
      if (isPlayer) {
        ctx.fillStyle = '#fde047';
        ctx.fillRect(-13, -27, 7, 4);
        ctx.fillRect(6, -27, 7, 4);
      } else {
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(-13, 23, 7, 4);
        ctx.fillRect(6, 23, 7, 4);
      }
      ctx.restore();
    }

    function draw() {
      var th = canvasTheme();
      ctx.fillStyle = th.bg;
      ctx.fillRect(0, 0, W, H);

      // Road bed
      ctx.fillStyle = th.light ? '#e2e8f0' : '#0f172a';
      ctx.fillRect(ROAD_L, 32, ROAD_W, H - 32);
      ctx.strokeStyle = th.accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ROAD_L, 32); ctx.lineTo(ROAD_L, H);
      ctx.moveTo(ROAD_L + ROAD_W, 32); ctx.lineTo(ROAD_L + ROAD_W, H);
      ctx.stroke();

      // Dashed lanes
      ctx.strokeStyle = th.border;
      ctx.lineWidth = 2;
      for (var l = 1; l < 4; l++) {
        var lx = ROAD_L + l * LANE_W;
        for (var y = -48 + stripeY; y < H; y += 48) {
          ctx.beginPath(); ctx.moveTo(lx, y); ctx.lineTo(lx, y + 24); ctx.stroke();
        }
      }

      // Pickups
      for (var p = 0; p < pickups.length; p++) {
        var pk = pickups[p];
        var pkx = laneX(pk.lane);
        ctx.fillStyle = pk.kind === 'shield' ? '#06b6d4' : '#f59e0b';
        ctx.beginPath(); ctx.arc(pkx, pk.y, 13, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 13px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(pk.kind === 'shield' ? 'S' : 'T', pkx, pk.y);
      }

      // Traffic
      for (var i = 0; i < cars.length; i++) {
        drawCar(laneX(cars[i].lane), cars[i].y, cars[i].col, false, th);
      }

      // Player
      if (shield) {
        ctx.strokeStyle = '#06b6d4';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(px, PY, 32, 0, Math.PI * 2); ctx.stroke();
      }
      if (turboT > 0) {
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.moveTo(px - 8, PY + 26);
        ctx.lineTo(px, PY + 44 + Math.random() * 14);
        ctx.lineTo(px + 8, PY + 26);
        ctx.closePath(); ctx.fill();
      }
      drawCar(px, PY, th.accent, true, th);

      fx.draw(ctx);
      drawHud(ctx, th, W, Math.floor(distM) + ' м', turboT > 0 ? 'ТУРБО!' : (shield ? 'ЩИТ' : 'ЦЕЛЬ 250 м'), 'П' + (lane + 1));
    }

    gameLobby('car', 'Трасса', 'Меняй полосу тапом слева/справа или свайпом. Собирай щиты (S) и турбо (T).', 'Начать', begin);
  }

  /* =========================================================
     14. CAVE HELICOPTER — Вертолёт
     ========================================================= */
  function startCopter() {
    var W = 360, H = 480, PX = 82;
    var stopFn = null, unPtr = null, unKey = null;
    var sc, ctx, fx = makeFx();
    var py, vy, thrust, distM, bonus, score, cols, pillars, rings, caveTop, caveGap, slope, rotorT, pillarT, ringT, ended;

    function cleanup() {
      if (stopFn) { stopFn(); stopFn = null; }
      if (unPtr) { unPtr(); unPtr = null; }
      if (unKey) { unKey(); unKey = null; }
    }
    gameCleanup = cleanup;

    function pushCol() {
      slope = clamp(slope + (Math.random() - 0.5) * 10, -14, 14);
      caveGap = clamp(232 - distM * 0.24, 134, 232);
      caveTop = clamp(caveTop + slope, 44, H - caveGap - 28);
      cols.push({ top: caveTop, bot: caveTop + caveGap });
    }

    function begin() {
      cleanup();
      sc = makeCanvas('Удерживай экран для подъёма', W, H);
      if (!sc) return;
      ctx = sc.ctx;
      fx.clear();
      ended = false;
      py = H / 2;
      vy = 0;
      thrust = false;
      distM = 0;
      bonus = 0;
      score = 0;
      rotorT = 0;
      caveTop = 86;
      caveGap = 232;
      slope = 0;
      cols = [];
      pillars = [];
      rings = [];
      pillarT = 2.1;
      ringT = 1.6;
      for (var i = 0; i <= 26; i++) cols.push({ top: 86, bot: 318 });

      unPtr = bindPtr(sc.cv, W, H, {
        down: function () { thrust = true; },
        up: function () { thrust = false; },
        cancel: function () { thrust = false; }
      });
      unKey = bindKeys(
        function (e) { if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w') { e.preventDefault(); thrust = true; } },
        function (e) { if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w') thrust = false; }
      );

      stopFn = startLoop(function (dt) {
        if (ended) return false;
        step(dt);
        draw();
        return !ended;
      });
    }

    var scrollAcc = 0;
    function step(dt) {
      rotorT += dt * 32;
      var spd = Math.min(265, 165 + distM * 0.2);
      distM += (spd * dt) / 16;
      score = Math.floor(distM) + bonus;

      vy = clamp(vy + (thrust ? -660 : 620) * dt, -270, 290);
      py += vy * dt;

      if (thrust && Math.random() < 0.5) fx.burst(PX - 16, py + 2, '#94a3b8', 1, 35, 0.3);

      var segW = W / 24;
      scrollAcc += spd * dt;
      while (scrollAcc >= segW) {
        scrollAcc -= segW;
        cols.shift();
        pushCol();
      }

      // Cave collision at PX
      var idx = clamp(Math.round((PX + scrollAcc) / segW), 0, cols.length - 1);
      var cc = cols[idx];
      var crashed = (py - 11 < cc.top) || (py + 11 > cc.bot);

      pillarT -= dt;
      if (pillarT <= 0) {
        var right = cols[cols.length - 1];
        var ph = clamp((right.bot - right.top) * 0.34, 42, 74);
        var pTop = right.top + 18 + Math.random() * Math.max(10, right.bot - right.top - ph - 36);
        pillars.push({ x: W + 24, y: pTop, w: 20, h: ph });
        pillarT = clamp(2.1 - distM * 0.002, 1.15, 2.1);
      }

      ringT -= dt;
      if (ringT <= 0) {
        var rr = cols[cols.length - 1];
        rings.push({ x: W + 20, y: rr.top + 32 + Math.random() * Math.max(20, rr.bot - rr.top - 64) });
        ringT = 2.0 + Math.random() * 1.1;
      }

      var i;
      for (i = pillars.length - 1; i >= 0; i--) {
        var pl = pillars[i];
        pl.x -= spd * dt;
        if (PX + 13 > pl.x && PX - 13 < pl.x + pl.w && py + 9 > pl.y && py - 9 < pl.y + pl.h) crashed = true;
        if (pl.x + pl.w < -20) pillars.splice(i, 1);
      }

      for (i = rings.length - 1; i >= 0; i--) {
        var rg = rings[i];
        rg.x -= spd * dt;
        if (distSq(PX, py, rg.x, rg.y) < 22 * 22) {
          bonus += 15;
          fx.burst(rg.x, rg.y, '#f59e0b', 10, 130, 0.4);
          fx.pop(rg.x, rg.y - 16, '+15 м', '#f59e0b');
          rings.splice(i, 1);
          sfx('good', 4);
          continue;
        }
        if (rg.x < -30) rings.splice(i, 1);
      }

      fx.step(dt);

      if (crashed) {
        ended = true;
        fx.burst(PX, py, '#ef4444', 22, 190, 0.55);
        cleanup();
        finishOnce({
          icon: 'flight',
          score: score,
          numScore: score,
          won: score >= 150,
          unit: 'м',
          rank: score >= 1100 ? 'ас пещеры' : score >= 550 ? 'отлично' : score >= 200 ? 'хорошо' : score >= 150 ? 'пройдено' : 'крушение',
          stats: 'Бонус за кольца: +' + bonus + ' м',
          share: 'Вертолёт: ' + score + ' м',
          again: begin
        });
      }
    }

    function draw() {
      var th = canvasTheme();
      ctx.fillStyle = th.bg;
      ctx.fillRect(0, 0, W, H);

      var segW = W / 24;
      ctx.fillStyle = th.light ? '#cbd5e1' : '#1e293b';
      // Ceiling
      ctx.beginPath();
      ctx.moveTo(0, 0);
      for (var i = 0; i < cols.length; i++) ctx.lineTo(i * segW - scrollAcc, cols[i].top);
      ctx.lineTo(W + segW, 0);
      ctx.closePath();
      ctx.fill();
      // Floor
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (i = 0; i < cols.length; i++) ctx.lineTo(i * segW - scrollAcc, cols[i].bot);
      ctx.lineTo(W + segW, H);
      ctx.closePath();
      ctx.fill();

      // Pillars
      ctx.fillStyle = '#ef4444';
      for (i = 0; i < pillars.length; i++) fillRR(ctx, pillars[i].x, pillars[i].y, pillars[i].w, pillars[i].h, 4);

      // Rings
      for (i = 0; i < rings.length; i++) {
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(rings[i].x, rings[i].y, 13, 0, Math.PI * 2); ctx.stroke();
      }

      // Copter
      ctx.save();
      ctx.translate(PX, py);
      ctx.rotate(clamp(vy * 0.0014, -0.35, 0.35));
      ctx.fillStyle = th.accent;
      fillRR(ctx, -15, -8, 30, 16, 7);
      ctx.fillStyle = th.strong;
      ctx.fillRect(-24, -2, 11, 4);
      ctx.fillRect(-25, -7, 3, 12);
      var rw = 14 + Math.sin(rotorT) * 14;
      ctx.strokeStyle = th.strong;
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-rw, -12); ctx.lineTo(rw, -12); ctx.stroke();
      ctx.restore();

      fx.draw(ctx);
      drawHud(ctx, th, W, score + ' м', 'ЦЕЛЬ 150 м', bonus ? '+' + bonus : '');
    }

    gameLobby('flight', 'Вертолёт', 'Удерживай экран, чтобы набирать высоту. Пролетай сквозь сужающуюся пещеру и собирай золотые кольца (+15 м).', 'Начать', begin);
  }

  /* =========================================================
     15. BALLZ / BRICK BREAKER CHAIN — Шар-цепь
     ========================================================= */
  function startBrickDrop() {
    var W = 360, H = 434, COLS = 7, CELL = 48, PAD = 12, TOP = 42, FLOOR = 398;
    var stopFn = null, unPtr = null;
    var sc, ctx, fx = makeFx();
    var bricks, orbs, balls, launchX, nextX, ballCount, pendingAdd, wave, aiming, aimAng, firing, toFire, fireT, ended, recallBtn;

    function cleanup() {
      if (stopFn) { stopFn(); stopFn = null; }
      if (unPtr) { unPtr(); unPtr = null; }
    }
    gameCleanup = cleanup;

    function brickColor(hp) {
      var idx = Math.floor((hp - 1) / 3) % ARC_COLORS.length;
      return ARC_COLORS[idx];
    }

    function addRow() {
      wave++;
      var empty = rnd(COLS);
      var orbCol = rnd(COLS);
      if (orbCol === empty) orbCol = (orbCol + 1) % COLS;
      for (var c = 0; c < COLS; c++) {
        if (c === orbCol) {
          orbs.push({ c: c, r: 0 });
        } else if (c !== empty && Math.random() < 0.62) {
          var hp = wave * (Math.random() < 0.25 ? 2 : 1);
          bricks.push({ c: c, r: 0, hp: hp });
        }
      }
    }

    function shiftDown() {
      var i;
      for (i = 0; i < bricks.length; i++) bricks[i].r++;
      for (i = 0; i < orbs.length; i++) orbs[i].r++;
      for (i = 0; i < bricks.length; i++) {
        if (bricks[i].r >= 7) {
          ended = true;
          cleanup();
          finishOnce({
            icon: 'block',
            score: wave,
            numScore: wave,
            won: wave >= 5,
            unit: 'волн',
            rank: wave >= 30 ? 'легенда цепи' : wave >= 15 ? 'отлично' : wave >= 6 ? 'хорошо' : wave >= 5 ? 'пройдено' : 'линия прорвана',
            stats: 'Шаров в залпе: ' + (ballCount + pendingAdd),
            share: 'Шар-цепь: волна ' + wave,
            again: begin
          });
          return true;
        }
      }
      return false;
    }

    function recallAll() {
      if (!firing) return;
      toFire = 0;
      for (var i = 0; i < balls.length; i++) {
        if (nextX === null) nextX = clamp(balls[i].x, 22, W - 22);
      }
      balls = [];
      endTurn();
    }

    function endTurn() {
      firing = false;
      if (recallBtn) recallBtn.disabled = true;
      ballCount += pendingAdd;
      pendingAdd = 0;
      if (nextX !== null) launchX = nextX;
      nextX = null;
      if (!shiftDown()) addRow();
    }

    function begin() {
      cleanup();
      sc = makeCanvas('Тяни для прицела, отпусти — залп шаров', W, H);
      if (!sc) return;
      ctx = sc.ctx;
      fx.clear();
      ended = false;
      bricks = [];
      orbs = [];
      balls = [];
      launchX = W / 2;
      nextX = null;
      ballCount = 1;
      pendingAdd = 0;
      wave = 0;
      aiming = false;
      aimAng = -Math.PI / 2;
      firing = false;
      toFire = 0;
      fireT = 0;
      addRow();

      var box = addUnderCanvas(sc, '<button type="button" class="pk-opt" id="bdRecall" style="flex:1" disabled>Собрать шары</button>');
      recallBtn = $('#bdRecall', box);
      if (recallBtn) recallBtn.addEventListener('click', recallAll);

      function updateAim(p) {
        var dx = p.x - launchX, dy = p.y - (FLOOR - 8);
        if (dy > -16) return false;
        aimAng = clamp(Math.atan2(dy, dx), -Math.PI + 0.16, -0.16);
        return true;
      }

      unPtr = bindPtr(sc.cv, W, H, {
        down: function (p) { if (!firing && !ended && updateAim(p)) aiming = true; },
        move: function (p) { if (aiming && !firing) updateAim(p); },
        up: function () {
          if (!aiming || firing || ended) { aiming = false; return; }
          aiming = false;
          firing = true;
          toFire = ballCount;
          fireT = 0;
          nextX = null;
          if (recallBtn) recallBtn.disabled = false;
        },
        cancel: function () { aiming = false; }
      });

      stopFn = startLoop(function (dt) {
        if (ended) return false;
        step(dt);
        draw();
        return !ended;
      });
    }

    function step(dt) {
      if (firing && toFire > 0) {
        fireT -= dt;
        if (fireT <= 0) {
          var spd = 560;
          balls.push({
            x: launchX, y: FLOOR - 8,
            vx: Math.cos(aimAng) * spd, vy: Math.sin(aimAng) * spd
          });
          toFire--;
          fireT = 0.068;
          sfx('tap');
        }
      }

      var sub = 3, sdt = dt / sub, R = 6.5;
      for (var s = 0; s < sub; s++) {
        for (var i = balls.length - 1; i >= 0; i--) {
          var b = balls[i];
          b.x += b.vx * sdt;
          b.y += b.vy * sdt;
          if (b.x - R < 4) { b.x = 4 + R; b.vx = Math.abs(b.vx); }
          if (b.x + R > W - 4) { b.x = W - 4 - R; b.vx = -Math.abs(b.vx); }
          if (b.y - R < TOP - 10) { b.y = TOP - 10 + R; b.vy = Math.abs(b.vy); }
          if (Math.abs(b.vy) < 42) b.vy += (b.vy >= 0 ? 18 : -18) * sdt;

          // Collect +1 orbs
          for (var oi = orbs.length - 1; oi >= 0; oi--) {
            var ox = PAD + orbs[oi].c * CELL + CELL / 2;
            var oy = TOP + orbs[oi].r * CELL + CELL / 2;
            if (distSq(b.x, b.y, ox, oy) < 17 * 17) {
              pendingAdd++;
              fx.pop(ox, oy, '+1', '#10b981');
              orbs.splice(oi, 1);
              sfx('good', 3);
            }
          }

          // Brick collision
          for (var bi = bricks.length - 1; bi >= 0; bi--) {
            var br = bricks[bi];
            var bx = PAD + br.c * CELL + 2, by = TOP + br.r * CELL + 2, bw = CELL - 4, bh = CELL - 4;
            var cx = clamp(b.x, bx, bx + bw), cy = clamp(b.y, by, by + bh);
            var dx = b.x - cx, dy = b.y - cy;
            if (dx * dx + dy * dy <= R * R) {
              if (Math.abs(dx) > Math.abs(dy)) b.vx = dx > 0 ? Math.abs(b.vx) : -Math.abs(b.vx);
              else b.vy = dy > 0 ? Math.abs(b.vy) : -Math.abs(b.vy);
              br.hp--;
              if (br.hp <= 0) {
                fx.burst(bx + bw / 2, by + bh / 2, '#f59e0b', 6, 110, 0.3);
                bricks.splice(bi, 1);
              }
              break;
            }
          }

          if (b.y > FLOOR - 2) {
            if (nextX === null) nextX = clamp(b.x, 22, W - 22);
            balls.splice(i, 1);
          }
        }
      }

      if (firing && toFire === 0 && balls.length === 0) endTurn();
      fx.step(dt);
    }

    function draw() {
      var th = canvasTheme();
      ctx.fillStyle = th.bg;
      ctx.fillRect(0, 0, W, H);

      // Floor & danger line
      ctx.strokeStyle = th.border;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, FLOOR); ctx.lineTo(W, FLOOR); ctx.stroke();
      ctx.save();
      ctx.strokeStyle = th.danger;
      ctx.globalAlpha = 0.4;
      ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(0, TOP + 7 * CELL); ctx.lineTo(W, TOP + 7 * CELL); ctx.stroke();
      ctx.restore();

      // Bricks
      ctx.font = '700 14px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (var i = 0; i < bricks.length; i++) {
        var br = bricks[i];
        var bx = PAD + br.c * CELL + 2, by = TOP + br.r * CELL + 2;
        ctx.fillStyle = brickColor(br.hp);
        fillRR(ctx, bx, by, CELL - 4, CELL - 4, 6);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(String(br.hp), bx + (CELL - 4) / 2, by + (CELL - 4) / 2);
      }

      // Orbs
      for (var o = 0; o < orbs.length; o++) {
        var ox = PAD + orbs[o].c * CELL + CELL / 2;
        var oy = TOP + orbs[o].r * CELL + CELL / 2;
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(ox, oy, 10, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#10b981';
        ctx.font = '700 11px ui-monospace, monospace';
        ctx.fillText('+1', ox, oy);
      }

      // Aim dots
      if (!firing) {
        var x = launchX, y = FLOOR - 8, dx = Math.cos(aimAng) * 14, dy = Math.sin(aimAng) * 14;
        ctx.fillStyle = th.accent;
        for (var k = 1; k < 20; k++) {
          x += dx; y += dy;
          if (x < 10) { x = 10 + (10 - x); dx = -dx; }
          if (x > W - 10) { x = (W - 10) - (x - (W - 10)); dx = -dx; }
          if (y < TOP) break;
          ctx.globalAlpha = clamp(1 - k / 22, 0.2, 0.9);
          ctx.beginPath(); ctx.arc(x, y, 2.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = th.strong;
        ctx.beginPath(); ctx.arc(launchX, FLOOR - 8, 7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = th.accent;
        ctx.font = '700 11px ui-monospace, monospace';
        ctx.fillText('×' + ballCount, launchX, FLOOR + 18);
      }

      // Active balls
      ctx.fillStyle = th.strong;
      for (var bi = 0; bi < balls.length; bi++) {
        ctx.beginPath(); ctx.arc(balls[bi].x, balls[bi].y, 6.5, 0, Math.PI * 2); ctx.fill();
      }

      fx.draw(ctx);
      drawHud(ctx, th, W, 'ВОЛНА ' + wave, 'ШАРОВ: ' + (ballCount + pendingAdd), 'ЦЕЛЬ 5');
    }

    gameLobby('block', 'Шар-цепь', 'Прицелься и запусти цепочку шаров по пронумерованным блокам. Собирай зелёные +1 и не дай блокам дойти до низа.', 'Начать', begin);
  }

  /* =========================================================
     16. GRAPPLE SWING — Крюк
     ========================================================= */
  function startSwing() {
    var W = 360, H = 480;
    var stopFn = null, unPtr = null, unKey = null;
    var sc, ctx, fx = makeFx();
    var px, py, vx, vy, camX, anchors, hooked, ropeL, maxX, score, held, ended, trail;

    function cleanup() {
      if (stopFn) { stopFn(); stopFn = null; }
      if (unPtr) { unPtr(); unPtr = null; }
      if (unKey) { unKey(); unKey = null; }
    }
    gameCleanup = cleanup;

    function ensureAnchors() {
      var last = anchors[anchors.length - 1];
      while (last.x < camX + W + 300) {
        var nx = last.x + 128 + Math.random() * 44;
        var ny = 72 + Math.random() * 78;
        anchors.push({ x: nx, y: ny });
        last = anchors[anchors.length - 1];
      }
      while (anchors.length > 2 && anchors[0].x < camX - 180) anchors.shift();
    }

    function findAnchor() {
      var best = null, bestScore = 1e9;
      for (var i = 0; i < anchors.length; i++) {
        var a = anchors[i];
        if (a.y > py - 10) continue;
        var dx = a.x - px;
        if (dx < -45 || dx > 220) continue;
        var d = dist(px, py, a.x, a.y);
        if (d > 235) continue;
        var scVal = d - (dx > 0 ? 40 : 0);
        if (scVal < bestScore) { bestScore = scVal; best = a; }
      }
      return best;
    }

    function attach() {
      var a = findAnchor();
      if (!a) return;
      hooked = a;
      ropeL = clamp(dist(px, py, a.x, a.y), 68, 178);
      fx.ring(a.x - camX, a.y, 4, 24, '#06b6d4', 0.25);
      sfx('tap');
    }

    function release() {
      if (hooked) {
        hooked = null;
        // Slight crisp upward kick when releasing on forward swing
        if (vx > 60 && vy < 40) vy -= 38;
        sfx('good', 1);
      }
    }

    function begin() {
      cleanup();
      sc = makeCanvas('Удерживай экран, чтобы зацепить крюк', W, H);
      if (!sc) return;
      ctx = sc.ctx;
      fx.clear();
      ended = false;
      held = false;
      px = 60; py = 296; vx = 185; vy = -80;
      camX = 0;
      maxX = 60;
      score = 0;
      hooked = null;
      ropeL = 120;
      trail = [];
      anchors = [{ x: 168, y: 108 }, { x: 318, y: 92 }];
      ensureAnchors();

      unPtr = bindPtr(sc.cv, W, H, {
        down: function () { held = true; attach(); },
        up: function () { held = false; release(); },
        cancel: function () { held = false; release(); }
      });
      unKey = bindKeys(
        function (e) { if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); if (!held) { held = true; attach(); } } },
        function (e) { if (e.key === ' ' || e.key === 'ArrowUp') { held = false; release(); } }
      );

      stopFn = startLoop(function (dt) {
        if (ended) return false;
        step(dt);
        draw();
        return !ended;
      });
    }

    function step(dt) {
      if (held && !hooked) attach();
      var g = 690;

      if (hooked) {
        var rx = px - hooked.x, ry = py - hooked.y;
        var ang = Math.atan2(ry, rx); // angle from +x
        // Gravity + gentle forward pump on rope
        vy += g * dt;
        vx += 95 * dt;
        px += vx * dt;
        py += vy * dt;
        // Constrain to rope length & remove radial outward velocity
        var nx = px - hooked.x, ny = py - hooked.y;
        var nd = Math.sqrt(nx * nx + ny * ny) || 1;
        nx /= nd; ny /= nd;
        px = hooked.x + nx * ropeL;
        py = hooked.y + ny * ropeL;
        var vn = vx * nx + vy * ny;
        vx -= vn * nx;
        vy -= vn * ny;
        // Clamp speed
        var sp = Math.sqrt(vx * vx + vy * vy);
        if (sp > 490) { vx = vx / sp * 490; vy = vy / sp * 490; }
        // Keep angle sane
        if (ang < -Math.PI * 0.9 || py < hooked.y + 12) release();
      } else {
        vy += g * dt;
        px += vx * dt;
        py += vy * dt;
        // Safe starting ledge
        if (px >= 0 && px <= 118 && py >= 296 && py <= 320 && vy > 0) {
          py = 296;
          vy = -120;
          vx = Math.max(vx, 195);
        }
      }

      if (py < 38) { py = 38; vy = Math.abs(vy) * 0.3; }

      if (px > maxX) {
        maxX = px;
        score = Math.floor((maxX - 60) / 14);
      }
      camX = lerp(camX, px - 108, clamp(dt * 8, 0, 1));
      ensureAnchors();

      trail.push({ x: px, y: py });
      if (trail.length > 10) trail.shift();
      fx.step(dt);

      if (py > H + 42) {
        ended = true;
        cleanup();
        finishOnce({
          icon: 'route',
          score: score,
          numScore: score,
          won: score >= 120,
          unit: 'м',
          rank: score >= 800 ? 'мастер троса' : score >= 400 ? 'отлично' : score >= 150 ? 'хорошо' : score >= 120 ? 'пройдено' : 'сорвался',
          stats: 'Дистанция: ' + score + ' м',
          share: 'Крюк: ' + score + ' м',
          again: begin
        });
      }
    }

    function draw() {
      var th = canvasTheme();
      ctx.fillStyle = th.bg;
      ctx.fillRect(0, 0, W, H);

      // Abyss glow at bottom
      ctx.fillStyle = th.danger;
      ctx.globalAlpha = 0.14;
      ctx.fillRect(0, H - 24, W, 24);
      ctx.globalAlpha = 1;

      ctx.save();
      ctx.translate(-camX, 0);

      // Starting ledge
      if (camX < 140) {
        ctx.fillStyle = '#10b981';
        fillRR(ctx, 0, 310, 120, 16, 6);
      }

      // Anchors & ceiling beam
      var nextA = !hooked ? findAnchor() : null;
      for (var i = 0; i < anchors.length; i++) {
        var a = anchors[i];
        var sx = a.x - camX;
        if (sx < -40 || sx > W + 40) continue;
        ctx.strokeStyle = th.border;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(a.x, 32); ctx.lineTo(a.x, a.y); ctx.stroke();
        ctx.fillStyle = (a === hooked || a === nextA) ? '#f59e0b' : '#06b6d4';
        ctx.beginPath(); ctx.arc(a.x, a.y, a === nextA ? 10 : 7, 0, Math.PI * 2); ctx.fill();
        if (a === nextA) {
          ctx.strokeStyle = '#f59e0b';
          ctx.globalAlpha = 0.45;
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(a.x, a.y, 18, 0, Math.PI * 2); ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }

      // Rope
      if (hooked) {
        ctx.strokeStyle = th.accent;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(hooked.x, hooked.y); ctx.stroke();
      }

      // Trail
      for (var t = 0; t < trail.length; t++) {
        ctx.globalAlpha = (t + 1) / (trail.length * 2.2);
        ctx.fillStyle = th.accent;
        ctx.beginPath(); ctx.arc(trail[t].x, trail[t].y, 2 + t * 0.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Player
      ctx.fillStyle = th.accent;
      ctx.beginPath(); ctx.arc(px, py, 11, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = th.strong;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.restore();
      fx.draw(ctx);
      drawHud(ctx, th, W, score + ' м', 'ЦЕЛЬ 120 м', hooked ? 'ТРОС' : '');
    }

    gameLobby('route', 'Крюк', 'Удерживай экран, чтобы цепляться за точки сверху и раскачиваться. Отпускай для дальнего прыжка над пропастью.', 'Начать', begin);
  }

  /* =========================================================
     17. ARTILLERY TANK DUEL — Танки
     ========================================================= */
  function startTankDuel() {
    var W = 360, H = 336;
    var stopFn = null, bag = timerBag();
    var sc, ctx, fx = makeFx();
    var hmap, pTank, aTank, pHits, aHits, wind, angle, power, phase, proj, ended, angEl, powEl, angOut, powOut, fireBtn;

    function cleanup() {
      if (stopFn) { stopFn(); stopFn = null; }
      bag.clear();
    }
    gameCleanup = cleanup;

    function genTerrain() {
      hmap = [];
      var peak = 135 + Math.random() * 48;
      var peakX = W / 2 + (Math.random() - 0.5) * 44;
      var spread = 56 + Math.random() * 24;
      for (var x = 0; x < W; x++) {
        var hill = peak * Math.exp(-Math.pow((x - peakX) / spread, 2));
        var wave = Math.sin(x * 0.04) * 8 + Math.cos(x * 0.09) * 4;
        hmap.push(clamp(H - 52 - hill + wave, 96, H - 24));
      }
      pTank = { x: 52, y: hmap[52] };
      aTank = { x: W - 52, y: hmap[W - 52] };
    }

    function rollWind() {
      wind = Math.round((Math.random() - 0.5) * 84);
    }

    function syncControls() {
      var locked = phase !== 'player';
      if (fireBtn) fireBtn.disabled = locked;
      if (angEl) angEl.disabled = locked;
      if (powEl) powEl.disabled = locked;
    }

    function fireShell(fromPlayer, deg, pow) {
      var tank = fromPlayer ? pTank : aTank;
      var rad = (deg * Math.PI) / 180;
      var spd = 175 + pow * 3.1;
      var dir = fromPlayer ? 1 : -1;
      proj = {
        x: tank.x + dir * Math.cos(rad) * 18,
        y: tank.y - 12 - Math.sin(rad) * 18,
        vx: dir * Math.cos(rad) * spd,
        vy: -Math.sin(rad) * spd,
        fromPlayer: fromPlayer,
        trail: []
      };
      phase = fromPlayer ? 'proj' : 'aiProj';
      syncControls();
      sfx('tap');
      haptic(8);
    }

    function carveCrater(cx, cy, r) {
      for (var x = Math.max(0, Math.floor(cx - r)); x <= Math.min(W - 1, Math.ceil(cx + r)); x++) {
        var dx = x - cx;
        var dy = Math.sqrt(Math.max(0, r * r - dx * dx));
        var bottom = cy + dy;
        if (bottom > hmap[x]) hmap[x] = clamp(Math.max(hmap[x], Math.min(bottom, hmap[x] + dy * 1.15)), 80, H - 14);
      }
      pTank.y = hmap[Math.round(pTank.x)];
      aTank.y = hmap[Math.round(aTank.x)];
    }

    function planAiShot() {
      var bestA = 56, bestP = 68, bestErr = 1e9;
      for (var a = 38; a <= 74; a += 6) {
        for (var p = 44; p <= 96; p += 6) {
          var rad = (a * Math.PI) / 180;
          var spd = 175 + p * 3.1;
          var x = aTank.x - Math.cos(rad) * 18;
          var y = aTank.y - 12 - Math.sin(rad) * 18;
          var vx = -Math.cos(rad) * spd, vy = -Math.sin(rad) * spd;
          for (var t = 0; t < 50; t++) {
            var dt = 0.08;
            vx += wind * dt;
            vy += 265 * dt;
            x += vx * dt;
            y += vy * dt;
            var ix = clamp(Math.round(x), 0, W - 1);
            if (x < 0 || x >= W || y >= hmap[ix]) {
              var err = Math.abs(x - pTank.x);
              if (err < bestErr) { bestErr = err; bestA = a; bestP = p; }
              break;
            }
          }
        }
      }
      var spread = Math.max(4, 14 - (pHits + aHits) * 2);
      bestA = clamp(bestA + (Math.random() - 0.5) * spread, 15, 80);
      bestP = clamp(bestP + (Math.random() - 0.5) * spread * 1.2, 24, 100);
      fireShell(false, bestA, bestP);
    }

    function begin() {
      cleanup();
      sc = makeCanvas('', W, H);
      if (!sc) return;
      ctx = sc.ctx;
      fx.clear();
      ended = false;
      pHits = 0;
      aHits = 0;
      angle = 48;
      power = 66;
      proj = null;
      phase = 'player';
      genTerrain();
      rollWind();

      var ui = document.createElement('div');
      ui.style.width = '100%';
      ui.style.maxWidth = W + 'px';
      ui.style.display = 'flex';
      ui.style.flexDirection = 'column';
      ui.style.gap = '4px';
      ui.innerHTML =
        '<div class="pk-hud"><span>Угол: <b id="tdAngOut">48°</b></span><span>Сила: <b id="tdPowOut">66%</b></span></div>' +
        '<input type="range" class="pk-slider" id="tdAng" min="10" max="80" value="48">' +
        '<input type="range" class="pk-slider" id="tdPow" min="20" max="100" value="66">' +
        '<button type="button" class="g-btn" id="tdFire" style="width:100%;margin-top:2px">Огонь</button>';
      var wrap = sc.cv.parentNode;
      if (wrap) {
        var hint = wrap.querySelector('.canvas-hint');
        if (hint) hint.remove();
        wrap.appendChild(ui);
      }
      angEl = $('#tdAng', ui);
      powEl = $('#tdPow', ui);
      angOut = $('#tdAngOut', ui);
      powOut = $('#tdPowOut', ui);
      fireBtn = $('#tdFire', ui);
      if (angEl) angEl.addEventListener('input', function () { angle = parseInt(angEl.value, 10); if (angOut) angOut.textContent = angle + '°'; });
      if (powEl) powEl.addEventListener('input', function () { power = parseInt(powEl.value, 10); if (powOut) powOut.textContent = power + '%'; });
      if (fireBtn) fireBtn.addEventListener('click', function () {
        if (phase !== 'player' || ended) return;
        fireShell(true, angle, power);
      });
      syncControls();

      stopFn = startLoop(function (dt) {
        if (ended) return false;
        step(dt);
        draw();
        return !ended;
      });
    }

    function checkEnd() {
      if (pHits >= 3 || aHits >= 3) {
        ended = true;
        phase = 'done';
        var won = pHits >= 3;
        cleanup();
        finishOnce({
          icon: 'aim',
          score: pHits + ' : ' + aHits,
          numScore: won ? 1 : 0,
          won: won,
          unit: '',
          rank: won ? 'победа в дуэли!' : 'танк подбит',
          stats: 'Прямых попаданий: ' + pHits,
          share: 'Танки: ' + pHits + ':' + aHits,
          again: begin
        });
        return true;
      }
      return false;
    }

    function step(dt) {
      fx.step(dt);
      if (!proj) return;
      proj.vx += wind * dt;
      proj.vy += 265 * dt;
      proj.x += proj.vx * dt;
      proj.y += proj.vy * dt;
      proj.trail.push({ x: proj.x, y: proj.y });
      if (proj.trail.length > 18) proj.trail.shift();

      var out = proj.x < -16 || proj.x > W + 16 || proj.y > H + 16;
      var ix = clamp(Math.round(proj.x), 0, W - 1);
      var hitGnd = proj.x >= 0 && proj.x < W && proj.y >= hmap[ix];
      var hitP = distSq(proj.x, proj.y, pTank.x, pTank.y - 8) < 17 * 17;
      var hitA = distSq(proj.x, proj.y, aTank.x, aTank.y - 8) < 17 * 17;

      if (out || hitGnd || hitP || hitA) {
        var wasPlayer = proj.fromPlayer;
        var ex = proj.x, ey = proj.y;
        proj = null;
        if (!out) {
          fx.burst(ex, ey, '#f97316', 18, 170, 0.5);
          fx.ring(ex, ey, 6, 30, '#f97316', 0.35);
          carveCrater(ex, ey, 18);
          var hitTarget = (wasPlayer && (hitA || dist(ex, ey, aTank.x, aTank.y - 6) < 22)) ||
            (!wasPlayer && (hitP || dist(ex, ey, pTank.x, pTank.y - 6) < 22));
          if (hitTarget) {
            if (wasPlayer) { pHits++; fx.pop(aTank.x, aTank.y - 30, 'ПОПАЛ!', '#10b981'); sfx('win'); }
            else { aHits++; fx.pop(pTank.x, pTank.y - 30, 'ПРОБИТ!', '#ef4444'); sfx('bad'); }
            haptic(18);
            if (checkEnd()) return;
          } else {
            sfx('tap');
          }
        }
        rollWind();
        if (wasPlayer) {
          phase = 'aiWait';
          syncControls();
          bag.after(function () { if (!ended) planAiShot(); }, 650);
        } else {
          phase = 'player';
          syncControls();
        }
      }
    }

    function drawTank(t, col, dir, angDeg, th) {
      ctx.save();
      ctx.translate(t.x, t.y);
      ctx.fillStyle = col;
      fillRR(ctx, -14, -10, 28, 10, 4);
      ctx.beginPath(); ctx.arc(0, -10, 8, Math.PI, 0); ctx.fill();
      var rad = (angDeg * Math.PI) / 180;
      ctx.strokeStyle = th.strong;
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.lineTo(dir * Math.cos(rad) * 19, -12 - Math.sin(rad) * 19);
      ctx.stroke();
      ctx.restore();
    }

    function draw() {
      var th = canvasTheme();
      ctx.fillStyle = th.bg;
      ctx.fillRect(0, 0, W, H);

      // Terrain
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (var x = 0; x < W; x += 2) ctx.lineTo(x, hmap[x]);
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fillStyle = th.light ? '#cbd5e1' : '#1e293b';
      ctx.fill();
      ctx.strokeStyle = th.border;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      drawTank(pTank, th.accent, 1, angle, th);
      drawTank(aTank, '#ef4444', -1, 52, th);

      if (proj) {
        for (var i = 0; i < proj.trail.length; i++) {
          ctx.globalAlpha = (i + 1) / (proj.trail.length * 1.6);
          ctx.fillStyle = proj.fromPlayer ? th.accent : '#ef4444';
          ctx.beginPath(); ctx.arc(proj.trail[i].x, proj.trail[i].y, 2.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = th.strong;
        ctx.beginPath(); ctx.arc(proj.x, proj.y, 4.5, 0, Math.PI * 2); ctx.fill();
      }

      fx.draw(ctx);
      var wStr = wind === 0 ? 'ШТИЛЬ' : (wind > 0 ? 'ВЕТЕР → ' + wind : '← ' + (-wind) + ' ВЕТЕР');
      drawHud(ctx, th, W, 'ВЫ ' + pHits + '/3', wStr, 'ИИ ' + aHits + '/3');
    }

    gameLobby('aim', 'Танки', 'Дуэль через гору с ветром и разрушаемым рельефом. Настрой угол и силу. Первый до 3 попаданий!', 'В бой', begin);
  }

  /* =========================================================
     18. CIRCULAR SHIELD DEFLECTOR — Щит 360
     ========================================================= */
  function startLaserDef() {
    var W = 360, H = 480, CX = W / 2, CY = H / 2 + 12, SHIELD_R = 58, ARC_HALF = 0.655; // ~75 deg total
    var stopFn = null, unPtr = null, unKey = null;
    var sc, ctx, fx = makeFx();
    var shieldAng, hp, score, projectiles, spawnT, keys, ended, shakeT;

    function cleanup() {
      if (stopFn) { stopFn(); stopFn = null; }
      if (unPtr) { unPtr(); unPtr = null; }
      if (unKey) { unKey(); unKey = null; }
    }
    gameCleanup = cleanup;

    function angDiff(a, b) {
      var d = (a - b) % (Math.PI * 2);
      if (d > Math.PI) d -= Math.PI * 2;
      if (d < -Math.PI) d += Math.PI * 2;
      return Math.abs(d);
    }

    function begin() {
      cleanup();
      sc = makeCanvas('Веди палец по кругу, чтобы вращать щит', W, H);
      if (!sc) return;
      ctx = sc.ctx;
      fx.clear();
      ended = false;
      shieldAng = -Math.PI / 2;
      hp = 3;
      score = 0;
      projectiles = [];
      spawnT = 0.45;
      keys = {};
      shakeT = 0;

      function aimAt(p) {
        var dx = p.x - CX, dy = p.y - CY;
        if (dx * dx + dy * dy > 16) shieldAng = Math.atan2(dy, dx);
      }
      unPtr = bindPtr(sc.cv, W, H, {
        down: aimAt,
        move: aimAt
      });
      unKey = bindKeys(
        function (e) { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); keys[e.key] = true; } },
        function (e) { keys[e.key] = false; }
      );

      stopFn = startLoop(function (dt) {
        if (ended) return false;
        step(dt);
        draw();
        return !ended;
      });
    }

    function step(dt) {
      if (keys.ArrowLeft) shieldAng -= 4.2 * dt;
      if (keys.ArrowRight) shieldAng += 4.2 * dt;
      if (shakeT > 0) shakeT -= dt;

      spawnT -= dt;
      if (spawnT <= 0) {
        var a = Math.random() * Math.PI * 2;
        var green = Math.random() < 0.34;
        var rStart = 215;
        var spd = 92 + Math.min(115, score * 2.2) + Math.random() * 28;
        projectiles.push({
          a: a, r: rStart, spd: spd, green: green, hit: false
        });
        spawnT = clamp(1.18 - score * 0.014, 0.46, 1.18);
      }

      for (var i = projectiles.length - 1; i >= 0; i--) {
        var p = projectiles[i];
        p.r -= p.spd * dt;
        var px = CX + Math.cos(p.a) * p.r;
        var py = CY + Math.sin(p.a) * p.r;
        if (p.r <= SHIELD_R + 7 && p.r >= SHIELD_R - 8) {
          if (angDiff(p.a, shieldAng) <= ARC_HALF + 0.08) {
            if (!p.green) {
              score += 1;
              fx.burst(px, py, '#ef4444', 8, 120, 0.3);
              fx.pop(px, py, '+1', '#ef4444');
              sfx('good', 2);
              haptic(6);
            } else {
              fx.burst(px, py, '#10b981', 5, 70, 0.25);
              sfx('tap');
            }
            projectiles.splice(i, 1);
            continue;
          }
        }
        if (p.r <= 24) {
          if (p.green) {
            score += 2;
            fx.ring(CX, CY, 18, 44, '#10b981', 0.3);
            fx.pop(CX, CY - 34, '+2', '#10b981');
            sfx('good', 5);
          } else {
            hp--;
            shakeT = 0.25;
            fx.burst(CX, CY, '#ef4444', 18, 180, 0.45);
            sfx('bad');
            haptic(20);
            if (hp <= 0) {
              ended = true;
              cleanup();
              finishOnce({
                icon: 'circle',
                score: score,
                numScore: score,
                won: score >= 12,
                unit: 'очк',
                rank: score >= 70 ? 'непробиваемый' : score >= 35 ? 'отлично' : score >= 15 ? 'хорошо' : score >= 12 ? 'пройдено' : 'ядро разбито',
                stats: 'Отражений и зарядов: ' + score,
                share: 'Щит 360: ' + score + ' очк.',
                again: begin
              });
              return;
            }
          }
          projectiles.splice(i, 1);
        }
      }
      fx.step(dt);
    }

    function draw() {
      var th = canvasTheme();
      ctx.fillStyle = th.bg;
      ctx.fillRect(0, 0, W, H);

      ctx.save();
      if (shakeT > 0) ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);

      // Orbit guide
      ctx.strokeStyle = th.border;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(CX, CY, SHIELD_R, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;

      // Shield arc
      ctx.strokeStyle = th.accent;
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(CX, CY, SHIELD_R, shieldAng - ARC_HALF, shieldAng + ARC_HALF);
      ctx.stroke();

      // Core reactor
      ctx.fillStyle = '#06b6d4';
      ctx.beginPath(); ctx.arc(CX, CY, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = th.bg;
      ctx.font = '700 13px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(hp), CX, CY);

      // Projectiles
      for (var i = 0; i < projectiles.length; i++) {
        var p = projectiles[i];
        var px = CX + Math.cos(p.a) * p.r;
        var py = CY + Math.sin(p.a) * p.r;
        ctx.fillStyle = p.green ? '#10b981' : '#ef4444';
        ctx.beginPath(); ctx.arc(px, py, p.green ? 9 : 8, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = th.strong;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      fx.draw(ctx);
      ctx.restore();
      drawHud(ctx, th, W, score + ' очк', 'ЦЕЛЬ 12', 'HP: ' + hp);
    }

    gameLobby('circle', 'Щит 360', 'Вращай дугу щита вокруг ядра: отбивай красные импульсы (+1) и пропускай зелёную энергию внутрь (+2).', 'Начать', begin);
  }

  /* =========================================================
     19. DOWNHILL SLALOM — Слалом
     ========================================================= */
  function startSki() {
    var W = 360, H = 480, PY = 132;
    var stopFn = null, unPtr = null, unKey = null;
    var sc, ctx, fx = makeFx();
    var px, targetX, speed, gates, trees, tracks, passed, lives, invT, spawnGateT, spawnTreeT, nextSide, ended, dragOn, lastX, keys;

    function cleanup() {
      if (stopFn) { stopFn(); stopFn = null; }
      if (unPtr) { unPtr(); unPtr = null; }
      if (unKey) { unKey(); unKey = null; }
    }
    gameCleanup = cleanup;

    function spawnGate() {
      var gw = Math.max(82, 108 - passed * 0.6);
      var cx = clamp(W / 2 + nextSide * (48 + Math.random() * 52), gw / 2 + 24, W - gw / 2 - 24);
      nextSide = -nextSide;
      gates.push({ y: H + 30, cx: cx, w: gw, red: nextSide > 0, done: false });
    }

    function spawnTree() {
      var x = 22 + Math.random() * (W - 44);
      // Avoid blocking nearest incoming gate corridor
      for (var i = 0; i < gates.length; i++) {
        var g = gates[i];
        if (Math.abs(g.y - (H + 26)) < 75 && Math.abs(x - g.cx) < g.w * 0.72) return;
      }
      trees.push({ x: x, y: H + 32, r: 13 });
    }

    function begin() {
      cleanup();
      sc = makeCanvas('Веди палец влево-вправо, проходи между флажками', W, H);
      if (!sc) return;
      ctx = sc.ctx;
      fx.clear();
      ended = false;
      px = W / 2;
      targetX = W / 2;
      speed = 190;
      gates = [];
      trees = [];
      tracks = [];
      passed = 0;
      lives = 3;
      invT = 0;
      spawnGateT = 0.4;
      spawnTreeT = 0.7;
      nextSide = 1;
      dragOn = false;
      lastX = 0;
      keys = {};
      spawnGate();

      unPtr = bindPtr(sc.cv, W, H, {
        down: function (p) { dragOn = true; lastX = p.x; },
        move: function (p) {
          if (!dragOn) return;
          targetX = clamp(targetX + (p.x - lastX) * 1.2, 22, W - 22);
          lastX = p.x;
        },
        up: function () { dragOn = false; }
      });
      unKey = bindKeys(
        function (e) { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); keys[e.key] = true; } },
        function (e) { keys[e.key] = false; }
      );

      stopFn = startLoop(function (dt) {
        if (ended) return false;
        step(dt);
        draw();
        return !ended;
      });
    }

    function loseLife(msg) {
      lives--;
      invT = 1.2;
      fx.pop(px, PY - 18, msg, '#ef4444');
      sfx('bad');
      haptic(18);
      if (lives <= 0) {
        ended = true;
        cleanup();
        finishOnce({
          icon: 'flag',
          score: passed,
          numScore: passed,
          won: passed >= 8,
          unit: 'вор.',
          rank: passed >= 45 ? 'олимпийский спуск' : passed >= 25 ? 'отлично' : passed >= 10 ? 'хорошо' : passed >= 8 ? 'пройдено' : 'сход с трассы',
          stats: 'Пройдено ворот: ' + passed,
          share: 'Слалом: ' + passed + ' ворот',
          again: begin
        });
        return true;
      }
      return false;
    }

    function step(dt) {
      if (invT > 0) invT -= dt;
      if (keys.ArrowLeft) targetX = clamp(targetX - 270 * dt, 22, W - 22);
      if (keys.ArrowRight) targetX = clamp(targetX + 270 * dt, 22, W - 22);
      px = lerp(px, targetX, clamp(dt * 12, 0, 1));
      speed = Math.min(310, 190 + passed * 3.2);

      tracks.push({ x: px, y: PY });
      if (tracks.length > 26) tracks.shift();
      for (var t = 0; t < tracks.length; t++) tracks[t].y -= speed * dt;

      spawnGateT -= dt;
      if (spawnGateT <= 0) {
        spawnGate();
        spawnGateT = clamp(1.38 - passed * 0.012, 0.85, 1.38);
      }
      spawnTreeT -= dt;
      if (spawnTreeT <= 0) {
        spawnTree();
        spawnTreeT = 0.7 + Math.random() * 0.45;
      }

      var i;
      for (i = gates.length - 1; i >= 0; i--) {
        var g = gates[i];
        g.y -= speed * dt;
        if (!g.done && g.y < PY) {
          g.done = true;
          if (Math.abs(px - g.cx) <= g.w / 2 + 8) {
            passed++;
            fx.burst(px, PY, g.red ? '#ef4444' : '#3b82f6', 7, 100, 0.32);
            fx.pop(px, PY + 20, '+1', '#10b981');
            sfx('good', Math.min(5, passed));
          } else {
            if (loseLife('МИМО ВОРОТ')) return;
          }
        }
        if (g.y < -30) gates.splice(i, 1);
      }

      for (i = trees.length - 1; i >= 0; i--) {
        var tr = trees[i];
        tr.y -= speed * dt;
        if (invT <= 0 && distSq(px, PY, tr.x, tr.y) < 19 * 19) {
          fx.burst(tr.x, tr.y, '#10b981', 12, 130, 0.4);
          trees.splice(i, 1);
          if (loseLife('ЁЛКА!')) return;
          continue;
        }
        if (tr.y < -30) trees.splice(i, 1);
      }
      fx.step(dt);
    }

    function draw() {
      var th = canvasTheme();
      ctx.fillStyle = th.bg;
      ctx.fillRect(0, 0, W, H);

      // Twin ski tracks
      if (tracks.length > 1) {
        ctx.strokeStyle = th.border;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (var t = 0; t < tracks.length; t++) {
          if (t === 0) ctx.moveTo(tracks[t].x - 5, tracks[t].y);
          else ctx.lineTo(tracks[t].x - 5, tracks[t].y);
        }
        ctx.stroke();
        ctx.beginPath();
        for (t = 0; t < tracks.length; t++) {
          if (t === 0) ctx.moveTo(tracks[t].x + 5, tracks[t].y);
          else ctx.lineTo(tracks[t].x + 5, tracks[t].y);
        }
        ctx.stroke();
      }

      // Gates
      for (var i = 0; i < gates.length; i++) {
        var g = gates[i];
        var col = g.red ? '#ef4444' : '#3b82f6';
        var lx = g.cx - g.w / 2, rx = g.cx + g.w / 2;
        ctx.save();
        ctx.strokeStyle = col;
        ctx.globalAlpha = 0.35;
        ctx.setLineDash([5, 5]);
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(lx, g.y); ctx.lineTo(rx, g.y); ctx.stroke();
        ctx.restore();
        ctx.fillStyle = col;
        ctx.fillRect(lx - 2, g.y - 22, 4, 24);
        ctx.fillRect(rx - 2, g.y - 22, 4, 24);
        ctx.fillRect(lx + 2, g.y - 22, 12, 9);
        ctx.fillRect(rx - 14, g.y - 22, 12, 9);
      }

      // Pine trees
      for (i = 0; i < trees.length; i++) {
        var tr = trees[i];
        ctx.fillStyle = '#059669';
        ctx.beginPath();
        ctx.moveTo(tr.x, tr.y - 18);
        ctx.lineTo(tr.x + 14, tr.y + 8);
        ctx.lineTo(tr.x - 14, tr.y + 8);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#78350f';
        ctx.fillRect(tr.x - 3, tr.y + 8, 6, 6);
      }

      // Skier
      if (invT <= 0 || Math.floor(invT * 10) % 2 === 0) {
        ctx.save();
        ctx.translate(px, PY);
        var tilt = clamp((targetX - px) * 0.015, -0.45, 0.45);
        ctx.rotate(tilt);
        ctx.strokeStyle = th.strong;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-5, -10); ctx.lineTo(-5, 14);
        ctx.moveTo(5, -10); ctx.lineTo(5, 14);
        ctx.stroke();
        ctx.fillStyle = th.accent;
        ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      fx.draw(ctx);
      drawHud(ctx, th, W, passed + ' вор.', 'ЦЕЛЬ 8', 'HP: ' + lives);
    }

    gameLobby('flag', 'Слалом', 'Карвь между красными и синими флажками и объезжай ёлки. 3 жизни — пропуск ворот или удар отнимают жизнь.', 'Начать', begin);
  }

  /* =========================================================
     20. GOLD MINER / CLAW — Кран-захват
     ========================================================= */
  function startClaw() {
    var W = 360, H = 480, WX = W / 2, WY = 74;
    var stopFn = null, unPtr = null, unKey = null;
    var sc, ctx, fx = makeFx();
    var ang, swingDir, state, len, items, grabbed, score, timeLeft, ended;

    function cleanup() {
      if (stopFn) { stopFn(); stopFn = null; }
      if (unPtr) { unPtr(); unPtr = null; }
      if (unKey) { unKey(); unKey = null; }
    }
    gameCleanup = cleanup;

    function spawnItems() {
      items = [];
      var defs = [
        { k: 'gem', r: 12, val: 110, spd: 320, col: '#06b6d4' },
        { k: 'gem', r: 12, val: 95, spd: 320, col: '#ec4899' },
        { k: 'gold', r: 16, val: 85, spd: 210, col: '#f59e0b' },
        { k: 'gold', r: 12, val: 50, spd: 270, col: '#eab308' },
        { k: 'gold', r: 16, val: 90, spd: 205, col: '#f59e0b' },
        { k: 'bag', r: 15, val: 0, spd: 260, col: '#a855f7' },
        { k: 'rock', r: 20, val: 15, spd: 115, col: '#64748b' },
        { k: 'rock', r: 18, val: 15, spd: 125, col: '#64748b' },
        { k: 'gem', r: 11, val: 120, spd: 340, col: '#10b981' },
        { k: 'gold', r: 13, val: 55, spd: 260, col: '#eab308' }
      ];
      for (var i = 0; i < defs.length; i++) {
        var d = defs[i], tries = 0, x = 0, y = 0;
        do {
          tries++;
          x = 34 + Math.random() * (W - 68);
          y = 158 + Math.random() * (H - 196);
        } while (tries < 30 && items.some(function (o) { return dist(x, y, o.x, o.y) < d.r + o.r + 14; }));
        items.push({ k: d.k, x: x, y: y, r: d.r, val: d.val, spd: d.spd, col: d.col });
      }
    }

    function shoot() {
      if (ended || state !== 'swing') return;
      state = 'extend';
      sfx('tap');
    }

    function begin() {
      cleanup();
      sc = makeCanvas('Тапни, чтобы выпустить захват', W, H);
      if (!sc) return;
      ctx = sc.ctx;
      fx.clear();
      ended = false;
      ang = 0;
      swingDir = 1;
      state = 'swing';
      len = 26;
      grabbed = null;
      score = 0;
      timeLeft = 60;
      spawnItems();

      unPtr = bindPtr(sc.cv, W, H, {
        down: function () { shoot(); }
      });
      unKey = bindKeys(function (e) {
        if (e.key === ' ' || e.key === 'ArrowDown') { e.preventDefault(); shoot(); }
      });

      stopFn = startLoop(function (dt) {
        if (ended) return false;
        step(dt);
        draw();
        return !ended;
      });
    }

    function step(dt) {
      timeLeft -= dt;
      if (timeLeft <= 0) {
        timeLeft = 0;
        ended = true;
        cleanup();
        finishOnce({
          icon: 'archive',
          score: score,
          numScore: score,
          won: score >= 250,
          unit: 'очк',
          rank: score >= 1400 ? 'золотой магнат' : score >= 750 ? 'отлично' : score >= 300 ? 'хорошо' : score >= 250 ? 'пройдено' : 'время вышло',
          stats: 'Время: 60 с',
          share: 'Кран-захват: ' + score + ' очк.',
          again: begin
        });
        return;
      }

      if (state === 'swing') {
        ang += swingDir * 1.48 * dt;
        if (ang > 1.2) { ang = 1.2; swingDir = -1; }
        if (ang < -1.2) { ang = -1.2; swingDir = 1; }
      } else if (state === 'extend') {
        len += 380 * dt;
        var hx = WX + Math.sin(ang) * len;
        var hy = WY + Math.cos(ang) * len;
        if (hx < 10 || hx > W - 10 || hy > H - 10) {
          state = 'retract';
        } else {
          for (var i = 0; i < items.length; i++) {
            var it = items[i];
            if (distSq(hx, hy, it.x, it.y) <= (it.r + 9) * (it.r + 9)) {
              grabbed = it;
              items.splice(i, 1);
              state = 'retract';
              sfx('tap');
              haptic(8);
              break;
            }
          }
        }
      } else if (state === 'retract') {
        var rSpd = grabbed ? grabbed.spd : 430;
        len -= rSpd * dt;
        if (len <= 26) {
          len = 26;
          if (grabbed) {
            var pts = grabbed.k === 'bag' ? (60 + rnd(9) * 10) : grabbed.val;
            score += pts;
            fx.burst(WX, WY + 26, grabbed.col, 10, 120, 0.4);
            fx.pop(WX, WY + 18, '+' + pts, grabbed.col);
            sfx(grabbed.k === 'rock' ? 'tap' : 'good', grabbed.k === 'gem' ? 5 : 2);
            grabbed = null;
          }
          state = 'swing';
          // Regenerate wave when treasures cleared
          var valuable = items.filter(function (o) { return o.k !== 'rock'; }).length;
          if (valuable === 0) {
            score += 50;
            fx.pop(W / 2, 140, 'НОВАЯ ЖИЛА +50', '#10b981');
            sfx('win');
            spawnItems();
          }
        }
      }
      fx.step(dt);
    }

    function drawItem(it, x, y) {
      if (it.k === 'gem') {
        ctx.fillStyle = it.col;
        ctx.beginPath();
        ctx.moveTo(x, y - it.r);
        ctx.lineTo(x + it.r, y);
        ctx.lineTo(x, y + it.r);
        ctx.lineTo(x - it.r, y);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath(); ctx.arc(x - 2, y - 3, 3, 0, Math.PI * 2); ctx.fill();
      } else if (it.k === 'gold') {
        ctx.fillStyle = it.col;
        ctx.beginPath(); ctx.arc(x, y, it.r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (it.k === 'bag') {
        ctx.fillStyle = it.col;
        fillRR(ctx, x - it.r + 2, y - it.r + 2, it.r * 2 - 4, it.r * 2 - 4, 6);
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 14px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('?', x, y);
      } else {
        ctx.fillStyle = it.col;
        ctx.beginPath();
        ctx.moveTo(x - it.r, y + 4);
        ctx.lineTo(x - it.r * 0.5, y - it.r + 2);
        ctx.lineTo(x + it.r * 0.6, y - it.r + 5);
        ctx.lineTo(x + it.r, y + 6);
        ctx.lineTo(x + 4, y + it.r - 2);
        ctx.lineTo(x - 8, y + it.r - 4);
        ctx.closePath();
        ctx.fill();
      }
    }

    function draw() {
      var th = canvasTheme();
      ctx.fillStyle = th.bg;
      ctx.fillRect(0, 0, W, H);

      // Ground layer
      ctx.fillStyle = th.light ? 'rgba(203,213,225,0.42)' : 'rgba(30,41,59,0.55)';
      ctx.fillRect(0, 114, W, H - 114);
      ctx.strokeStyle = th.border;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, 114); ctx.lineTo(W, 114); ctx.stroke();

      // Items
      for (var i = 0; i < items.length; i++) drawItem(items[i], items[i].x, items[i].y);

      // Winch
      ctx.fillStyle = th.accent;
      fillRR(ctx, WX - 22, WY - 24, 44, 24, 8);
      ctx.fillStyle = th.strong;
      ctx.beginPath(); ctx.arc(WX, WY, 8, 0, Math.PI * 2); ctx.fill();

      // Rope & hook
      var hx = WX + Math.sin(ang) * len;
      var hy = WY + Math.cos(ang) * len;
      ctx.strokeStyle = th.strong;
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(WX, WY); ctx.lineTo(hx, hy); ctx.stroke();

      if (grabbed) {
        drawItem(grabbed, hx + Math.sin(ang) * (grabbed.r * 0.7), hy + Math.cos(ang) * (grabbed.r * 0.7));
      }

      ctx.save();
      ctx.translate(hx, hy);
      ctx.rotate(-ang);
      ctx.strokeStyle = th.accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-10, 6); ctx.lineTo(0, -2); ctx.lineTo(10, 6);
      ctx.stroke();
      ctx.restore();

      fx.draw(ctx);
      drawHud(ctx, th, W, score + ' очк', 'ЦЕЛЬ 250', Math.ceil(timeLeft) + ' с');
    }

    gameLobby('archive', 'Кран-захват', '60 секунд на добычу! Лови самоцветы и золото, избегай тяжёлых серых камней.', 'Начать', begin);
  }

  /* ---------- register all 20 arcade games ---------- */
  registerGame({
    id: 'doodle',
    title: 'Прыгун вверх',
    icon: 'flight',
    tag: 'аркады',
    meta: { dir: 'high', unit: 'м', stars: [250, 700, 1500] },
    info: 'Бесконечный вертикальный прыгун: обычные, движущиеся, ломкие платформы и пружины. Края экрана зациклены.',
    enter: startDoodle
  });
  registerGame({
    id: 'helix',
    title: 'Спираль',
    icon: 'drop',
    tag: 'аркады',
    meta: { dir: 'high', unit: 'эт.', stars: [10, 25, 50] },
    info: 'Крути башню влево-вправо, чтобы мяч падал в щели мимо красных шипов. Два этажа подряд включают таран.',
    enter: startHelix
  });
  registerGame({
    id: 'bubble',
    title: 'Пузыри',
    icon: 'circle',
    tag: 'аркады',
    meta: { dir: 'high', unit: 'очк', stars: [200, 600, 1200] },
    info: 'Шутер пузырей с рикошетом от стен. Группы от 3 лопаются, а оторванные гроздья падают с бонусом.',
    enter: startBubble
  });
  registerGame({
    id: 'pinball',
    title: 'Пинбол',
    icon: 'spark',
    tag: 'аркады',
    meta: { dir: 'high', unit: 'очк', stars: [300, 900, 2000] },
    info: 'Мини-пинбол на 3 шара: 5 бамперов, слингшоты, мишени со сбросом (+150) и флипперы.',
    enter: startPinball
  });
  registerGame({
    id: 'airhockey',
    title: 'Аэрохоккей',
    icon: 'pong',
    tag: 'аркады',
    meta: { dir: 'win', unit: 'сер.', stars: [1, 2, 4] },
    info: 'Аэрохоккей против трёх уровней ИИ. Реалистичный отскок шайбы, игра до 7 голов.',
    enter: startAirHockey
  });
  registerGame({
    id: 'missile',
    title: 'ПВО',
    icon: 'aim',
    tag: 'аркады',
    meta: { dir: 'high', unit: 'очк', stars: [200, 500, 1000] },
    info: 'Перехватывай падающие ракеты взрывной волной. Защити 3 города и получай бонусы между волнами.',
    enter: startMissile
  });
  registerGame({
    id: 'centipede',
    title: 'Сороконожка',
    icon: 'bug',
    tag: 'аркады',
    meta: { dir: 'high', unit: 'очк', stars: [200, 600, 1200] },
    info: 'Води корабль внизу с автоогнём. Попадание в середину делит сороконожку на две и оставляет гриб.',
    enter: startCentipede
  });
  registerGame({
    id: 'lunar',
    title: 'Луноход',
    icon: 'terrain',
    tag: 'аркады',
    meta: { dir: 'high', unit: 'очк', stars: [200, 500, 900] },
    info: '5 уровней посадки с растущей гравитацией и ограниченным топливом. Садись мягко: |VY| < 58, |VX| < 42.',
    enter: startLunar
  });
  registerGame({
    id: 'gravrun',
    title: 'Грави-бег',
    icon: 'bolt',
    tag: 'аркады',
    meta: { dir: 'high', unit: 'м', stars: [150, 400, 800] },
    info: 'Тапай для переворота гравитации между полом и потолком. Уклоняйся от шипов, собирай кристаллы и ворота.',
    enter: startGravRun
  });
  registerGame({
    id: 'orbit',
    title: 'Орбита',
    icon: 'album',
    tag: 'аркады',
    meta: { dir: 'high', unit: 'прыж', stars: [5, 12, 22] },
    info: 'Орбитальная рогатка: тапни в нужный момент, чтобы сорваться по касательной к следующей планете.',
    enter: startOrbit
  });
  registerGame({
    id: 'cannon',
    title: 'Катапульта',
    icon: 'bomb',
    tag: 'аркады',
    meta: { dir: 'high', unit: 'ур.', stars: [3, 6, 8] },
    info: '8 осадных уровней. Оттяни рогатку и разрушь все красные ядра за 4 выстрела. Бочки TNT взрывают блоки рядом.',
    enter: startCannon
  });
  registerGame({
    id: 'slices',
    title: 'Срез',
    icon: 'spark',
    tag: 'аркады',
    meta: { dir: 'high', unit: 'очк', stars: [15, 40, 80] },
    info: 'Разрезай подлетающие фигуры свайпом и собирай комбо. Избегай бомб; 3 пропуска завершают игру.',
    enter: startSlices
  });
  registerGame({
    id: 'neonrace',
    title: 'Трасса',
    icon: 'car',
    tag: 'аркады',
    meta: { dir: 'high', unit: 'м', stars: [300, 800, 1600] },
    info: '4-полосная ночная трасса: объезжай поток тапом или свайпом, подбирай щит и турбо-ускорение.',
    enter: startNeonRace
  });
  registerGame({
    id: 'copter',
    title: 'Вертолёт',
    icon: 'flight',
    tag: 'аркады',
    meta: { dir: 'high', unit: 'м', stars: [200, 550, 1100] },
    info: 'Удерживай экран для подъёма. Пролетай сквозь сужающуюся пещеру мимо колонн и лови золотые кольца.',
    enter: startCopter
  });
  registerGame({
    id: 'brickdrop',
    title: 'Шар-цепь',
    icon: 'block',
    tag: 'аркады',
    meta: { dir: 'high', unit: 'волн', stars: [6, 15, 30] },
    info: 'Запускай растущую цепь шаров по пронумерованным блокам. Собирай +1 и используй кнопку сбора при затяжном отскоке.',
    enter: startBrickDrop
  });
  registerGame({
    id: 'swing',
    title: 'Крюк',
    icon: 'route',
    tag: 'аркады',
    meta: { dir: 'high', unit: 'м', stars: [150, 400, 800] },
    info: 'Удерживай экран для зацепа за верхние якоря и раскачки на маятнике. Отпускай для прыжка через пропасть.',
    enter: startSwing
  });
  registerGame({
    id: 'tankduel',
    title: 'Танки',
    icon: 'aim',
    tag: 'аркады',
    meta: { dir: 'win', unit: 'сер.', stars: [1, 2, 4] },
    info: 'Артиллерийская дуэль против ИИ с ветром и разрушаемой горой. Настраивай угол и силу. До 3 попаданий.',
    enter: startTankDuel
  });
  registerGame({
    id: 'laserdef',
    title: 'Щит 360',
    icon: 'circle',
    tag: 'аркады',
    meta: { dir: 'high', unit: 'очк', stars: [15, 35, 70] },
    info: 'Вращай щит вокруг ядра: блокируй красные импульсы (+1) и впускай зелёные сферы энергии (+2).',
    enter: startLaserDef
  });
  registerGame({
    id: 'ski',
    title: 'Слалом',
    icon: 'flag',
    tag: 'аркады',
    meta: { dir: 'high', unit: 'вор.', stars: [10, 25, 45] },
    info: 'Скоростной спуск между красными и синими флажками мимо ёлок. 3 жизни.',
    enter: startSki
  });
  registerGame({
    id: 'claw',
    title: 'Кран-захват',
    icon: 'archive',
    tag: 'аркады',
    meta: { dir: 'high', unit: 'очк', stars: [300, 750, 1400] },
    info: 'За 60 секунд вытаскивай самоцветы, золото и мешочки «?», стараясь не задевать тяжёлые камни.',
    enter: startClaw
  });
})();
