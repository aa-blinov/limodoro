(function () {
  'use strict';

  /* ============================================================
     Shared Styles & Utilities for Board Pack (20 games)
     ============================================================ */
  function ensureStyles() {
    if (document.getElementById('pbStyles')) return;
    var st = document.createElement('style');
    st.id = 'pbStyles';
    st.textContent = [
      '.pb-board{width:min(92vw,356px);margin:0 auto;position:relative;touch-action:manipulation;user-select:none;-webkit-user-select:none;}',
      '.pb-grid{display:grid;width:min(92vw,356px);aspect-ratio:1;background:var(--surface);border:1.5px solid var(--border-strong);border-radius:8px;overflow:hidden;margin:0 auto;touch-action:manipulation;user-select:none;-webkit-user-select:none;}',
      '.pb-sq{display:grid;place-items:center;padding:0;margin:0;border:0;background:var(--surface-2);color:var(--strong);font-family:var(--mono);font-weight:700;cursor:pointer;position:relative;min-width:0;min-height:0;line-height:1;}',
      '.pb-sq.dk{background:color-mix(in srgb,var(--strong) 13%,var(--surface));}',
      '.pb-sq.sel{box-shadow:inset 0 0 0 2.5px var(--accent);background:color-mix(in srgb,var(--accent) 22%,var(--surface-2));}',
      '.pb-sq.lm{box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--accent) 65%,transparent);}',
      '.pb-sq.chk{background:color-mix(in srgb,var(--danger) 35%,var(--surface));box-shadow:inset 0 0 0 2px var(--danger);}',
      '.pb-sq.dot::after{content:"";width:28%;height:28%;border-radius:50%;background:var(--accent);opacity:.85;position:absolute;pointer-events:none;}',
      '.pb-sq.cap::after{content:"";width:82%;height:82%;border-radius:50%;border:2.5px solid var(--danger);position:absolute;pointer-events:none;box-sizing:border-box;}',
      '.pb-sq.jmp::after{content:"";width:42%;height:42%;border-radius:50%;border:2.5px solid var(--accent);background:color-mix(in srgb,var(--accent) 24%,transparent);position:absolute;pointer-events:none;box-sizing:border-box;}',
      '.pb-ch{display:inline-grid;place-items:center;width:82%;height:82%;border-radius:50%;font-size:clamp(18px,5.8vw,34px);line-height:1;font-family:"DejaVu Sans","Noto Sans Symbols","Segoe UI Symbol",sans-serif;}',
      '.pb-ch.w{color:#15181d;background:radial-gradient(circle at 35% 30%,#ffffff,#dfe5ec);border:1.5px solid rgba(0,0,0,.35);box-shadow:0 1px 2px rgba(0,0,0,.28);}',
      '.pb-ch.b{color:#f8fafc;background:radial-gradient(circle at 35% 30%,#3d4658,#1a1f28);border:1.5px solid rgba(255,255,255,.32);box-shadow:0 1px 2px rgba(0,0,0,.38);}',
      '.pb-ch-sm{font-size:clamp(14px,4.2vw,24px);}',
      '.pb-svg{display:block;width:min(92vw,356px);height:auto;margin:0 auto;background:var(--surface);border:1.5px solid var(--border-strong);border-radius:8px;touch-action:manipulation;}',
      '.pb-disc{width:76%;height:76%;border-radius:50%;display:grid;place-items:center;font-size:12px;font-weight:800;box-sizing:border-box;transition:transform .08s;}',
      '.pb-disc.p1{background:var(--accent);color:var(--on-accent);border:2px solid color-mix(in srgb,var(--strong) 25%,transparent);box-shadow:0 2px 4px rgba(0,0,0,.25);}',
      '.pb-disc.p2{background:var(--danger);color:#ffffff;border:2px solid rgba(0,0,0,.25);box-shadow:0 2px 4px rgba(0,0,0,.25);}',
      '.pb-stone{width:84%;height:84%;border-radius:50%;display:grid;place-items:center;font-size:12px;font-weight:800;box-sizing:border-box;}',
      '.pb-stone.p1{background:radial-gradient(circle at 32% 28%,color-mix(in srgb,var(--accent) 70%,#ffffff),var(--accent));color:var(--on-accent);border:1.5px solid rgba(0,0,0,.28);}',
      '.pb-stone.p2{background:radial-gradient(circle at 32% 28%,#ff9aa2,var(--danger));color:#fff;border:1.5px solid rgba(0,0,0,.28);}',
      '.pb-dom-chain{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;align-items:center;width:min(92vw,364px);min-height:92px;max-height:190px;overflow-y:auto;padding:8px;background:var(--surface);border:1px solid var(--border-strong);border-radius:8px;}',
      '.pb-dom-hand{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;width:min(92vw,364px);}',
      '.pb-dom{display:inline-flex;align-items:center;justify-content:center;background:var(--surface-2);border:1.5px solid var(--border-strong);border-radius:6px;padding:3px;cursor:pointer;min-height:44px;color:var(--strong);}',
      '.pb-dom.sel{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 18%,var(--surface));box-shadow:0 0 0 1px var(--accent);}',
      '.pb-dom.dim{opacity:.5;}',
      '.pb-dom.end-l{border-color:var(--accent);}',
      '.pb-dom.end-r{border-color:var(--danger);}',
      '.pb-dom-half{width:26px;height:26px;display:grid;place-items:center;}',
      '.pb-dom-half svg{width:24px;height:24px;fill:currentColor;}',
      '.pb-dom-sep{width:1.5px;height:22px;background:var(--border-strong);margin:0 1px;}',
      '.pb-bg-board{width:min(92vw,356px);display:flex;flex-direction:column;gap:6px;background:var(--surface);border:1.5px solid var(--border-strong);border-radius:8px;padding:8px;margin:0 auto;}',
      '.pb-bg-row{display:grid;grid-template-columns:repeat(6,1fr);gap:4px;}',
      '.pb-bg-pt{min-height:84px;border:1px solid var(--border);border-radius:6px;background:var(--surface-2);display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:2px;padding:3px 2px;cursor:pointer;color:var(--strong);font-family:var(--mono);font-size:12px;position:relative;}',
      '.pb-bg-pt.bot{justify-content:flex-end;}',
      '.pb-bg-pt.sel{border-color:var(--accent);box-shadow:inset 0 0 0 1.5px var(--accent);background:color-mix(in srgb,var(--accent) 16%,var(--surface-2));}',
      '.pb-bg-pt.tgt{border-color:var(--ok);background:color-mix(in srgb,var(--ok) 18%,var(--surface-2));}',
      '.pb-bg-chk{width:20px;height:14px;border-radius:50%;font-size:10px;line-height:14px;text-align:center;font-weight:800;}',
      '.pb-bg-chk.p1{background:var(--accent);color:var(--on-accent);border:1px solid rgba(0,0,0,.3);}',
      '.pb-bg-chk.p2{background:var(--danger);color:#fff;border:1px solid rgba(0,0,0,.3);}',
      '.pb-bg-idx{font-size:10px;color:var(--muted);line-height:1;}',
      '.pb-sh-tile{width:88%;height:88%;display:flex;flex-direction:column;align-items:center;justify-content:center;border:1.5px solid var(--border-strong);font-family:var(--mono);font-weight:800;font-size:clamp(13px,3.8vw,17px);line-height:1;clip-path:polygon(50% 4%,94% 26%,88% 96%,12% 96%,6% 26%);}',
      '.pb-sh-tile.p1{background:color-mix(in srgb,var(--accent) 26%,var(--surface-2));color:var(--strong);}',
      '.pb-sh-tile.p2{background:color-mix(in srgb,var(--danger) 28%,var(--surface-2));color:var(--strong);transform:rotate(180deg);}',
      '.pb-sh-tile.promo{color:var(--danger);}',
      '.pb-sh-tile.p2.promo{color:var(--accent);}',
      '.pb-tray{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;width:min(92vw,356px);min-height:46px;padding:4px 6px;border:1px dashed var(--border-strong);border-radius:8px;background:var(--surface);align-items:center;}',
      '.pb-tray-btn{min-width:44px;min-height:44px;border:1px solid var(--border-strong);border-radius:6px;background:var(--surface-2);color:var(--strong);font-family:var(--mono);font-weight:800;font-size:13px;cursor:pointer;padding:2px 8px;}',
      '.pb-tray-btn.sel{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 22%,var(--surface));color:var(--accent);}',
      '.pb-blk-tray{display:flex;gap:6px;overflow-x:auto;width:min(92vw,364px);padding:6px 4px;scrollbar-width:thin;}',
      '.pb-blk-btn{flex:0 0 auto;min-width:52px;min-height:52px;border:1.5px solid var(--border-strong);border-radius:6px;background:var(--surface);display:grid;place-items:center;cursor:pointer;padding:4px;}',
      '.pb-blk-btn.sel{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 18%,var(--surface));}',
      '.pb-uttt{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;width:min(92vw,356px);aspect-ratio:1;background:var(--border-strong);padding:5px;border-radius:8px;margin:0 auto;}',
      '.pb-uttt-sub{display:grid;grid-template-columns:repeat(3,1fr);gap:2px;background:var(--surface);padding:3px;border-radius:5px;position:relative;border:2px solid transparent;}',
      '.pb-uttt-sub.act{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 10%,var(--surface));}',
      '.pb-uttt-sub.won1::after,.pb-uttt-sub.won2::after,.pb-uttt-sub.draw::after{position:absolute;inset:0;display:grid;place-items:center;font-family:var(--mono);font-size:48px;font-weight:900;border-radius:4px;pointer-events:none;}',
      '.pb-uttt-sub.won1::after{content:"X";background:color-mix(in srgb,var(--accent) 72%,var(--surface));color:var(--on-accent);}',
      '.pb-uttt-sub.won2::after{content:"O";background:color-mix(in srgb,var(--danger) 72%,var(--surface));color:#fff;}',
      '.pb-uttt-sub.draw::after{content:"\\2212";background:color-mix(in srgb,var(--surface-3) 82%,transparent);color:var(--muted);}',
      '.pb-uttt-c{border:1px solid var(--border);border-radius:3px;background:var(--surface-2);color:var(--strong);font-family:var(--mono);font-size:clamp(14px,4.5vw,20px);font-weight:800;display:grid;place-items:center;padding:0;cursor:pointer;min-width:0;min-height:0;}',
      '.pb-uttt-c.p1{color:var(--accent);}',
      '.pb-uttt-c.p2{color:var(--danger);}',
      '.pb-uttt-c.lm{box-shadow:inset 0 0 0 1.5px var(--accent);}',
      '.pb-str-pc{width:88%;height:88%;border-radius:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:var(--mono);font-weight:800;font-size:clamp(15px,4.8vw,22px);line-height:1;border:1.5px solid rgba(0,0,0,.28);}',
      '.pb-str-pc.p1{background:color-mix(in srgb,var(--accent) 82%,var(--surface));color:var(--on-accent);}',
      '.pb-str-pc.p2{background:color-mix(in srgb,var(--danger) 85%,var(--surface));color:#fff;}',
      '.pb-str-pc.p2.hid{background:var(--surface-3);color:var(--danger);border-color:var(--danger);}',
      '.pb-str-pc.p2.rev{box-shadow:inset 0 0 0 2px #fff;}',
      '.pb-str-pc small{font-size:10px;opacity:.85;margin-top:2px;font-weight:600;}',
      '.pb-dpad{display:grid;grid-template-columns:repeat(3,56px);grid-template-rows:repeat(2,48px);gap:6px;justify-content:center;}',
      '.pb-dpad button{border:1px solid var(--border-strong);border-radius:6px;background:var(--surface);color:var(--strong);font-size:20px;font-weight:800;cursor:pointer;min-height:48px;}',
      '.pb-dpad button:active{background:var(--accent);color:var(--on-accent);}',
      '.pb-badge{display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:999px;font-family:var(--mono);font-size:12px;font-weight:700;background:var(--surface-2);border:1px solid var(--border-strong);color:var(--strong);}',
      '.pb-badge.p1{border-color:var(--accent);color:var(--accent);}',
      '.pb-badge.p2{border-color:var(--danger);color:var(--danger);}',
      '.pb-ball{width:78%;height:78%;border-radius:50%;display:grid;place-items:center;font-family:var(--mono);font-size:12px;font-weight:900;color:#fff;box-shadow:inset 0 -3px 5px rgba(0,0,0,.3),0 1px 2px rgba(0,0,0,.35);}',
      '.pb-next3{display:flex;gap:6px;align-items:center;}',
      '.pb-next3 .pb-ball{width:24px;height:24px;font-size:11px;}'
    ].join('');
    document.head.appendChild(st);
  }

  function finishWin(icon, won, draw, rank, stats, share, again, mode) {
    gameFinish({
      icon: icon,
      score: draw ? 'Ничья' : (won ? 'Победа' : 'Поражение'),
      numScore: won ? 1 : 0,
      won: !!won,
      rank: rank,
      stats: stats,
      share: share,
      again: again,
      mode: mode
    });
  }

  function cloneGrid(g) {
    var out = [];
    for (var i = 0; i < g.length; i++) out.push(g[i].slice());
    return out;
  }

  function inB(r, c, R, C) { return r >= 0 && r < R && c >= 0 && c < C; }

  /* ============================================================
     Shared Chess Engine (used by chessmini 5x5 & chessmate 8x8)
     Piece chars: uppercase = White, lowercase = Black
     ============================================================ */
  var CH_GLYPH = {
    K: '\u2654', Q: '\u2655', R: '\u2656', B: '\u2657', N: '\u2658', P: '\u2659',
    k: '\u265A', q: '\u265B', r: '\u265C', b: '\u265D', n: '\u265E', p: '\u265F'
  };
  var CH_VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };

  function chSide(p) {
    if (!p) return 0;
    return p === p.toUpperCase() ? 1 : -1;
  }

  function chFindKing(bd, side) {
    var k = side === 1 ? 'K' : 'k';
    for (var r = 0; r < bd.length; r++) {
      for (var c = 0; c < bd[0].length; c++) {
        if (bd[r][c] === k) return [r, c];
      }
    }
    return null;
  }

  function chIsAttacked(bd, tr, tc, bySide) {
    var R = bd.length, C = bd[0].length;
    var r, c, p, d, i, dr, dc;
    // Pawns
    var pr = tr + (bySide === 1 ? 1 : -1);
    var pawn = bySide === 1 ? 'P' : 'p';
    if (pr >= 0 && pr < R) {
      if (tc - 1 >= 0 && bd[pr][tc - 1] === pawn) return true;
      if (tc + 1 < C && bd[pr][tc + 1] === pawn) return true;
    }
    // Knights
    var kn = bySide === 1 ? 'N' : 'n';
    var knD = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
    for (i = 0; i < 8; i++) {
      r = tr + knD[i][0]; c = tc + knD[i][1];
      if (inB(r, c, R, C) && bd[r][c] === kn) return true;
    }
    // King
    var kg = bySide === 1 ? 'K' : 'k';
    for (dr = -1; dr <= 1; dr++) {
      for (dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        r = tr + dr; c = tc + dc;
        if (inB(r, c, R, C) && bd[r][c] === kg) return true;
      }
    }
    // Sliders: R/Q orthogonal, B/Q diagonal
    var dirs = [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]];
    var rook = bySide === 1 ? 'R' : 'r';
    var bish = bySide === 1 ? 'B' : 'b';
    var queen = bySide === 1 ? 'Q' : 'q';
    for (d = 0; d < 8; d++) {
      dr = dirs[d][0]; dc = dirs[d][1];
      r = tr + dr; c = tc + dc;
      while (inB(r, c, R, C)) {
        p = bd[r][c];
        if (p) {
          if (p === queen || (d < 4 && p === rook) || (d >= 4 && p === bish)) return true;
          break;
        }
        r += dr; c += dc;
      }
    }
    return false;
  }

  function chInCheck(bd, side) {
    var kp = chFindKing(bd, side);
    if (!kp) return true;
    return chIsAttacked(bd, kp[0], kp[1], -side);
  }

  function chApply(bd, m) {
    var nb = cloneGrid(bd);
    var p = nb[m.r1][m.c1];
    nb[m.r1][m.c1] = '';
    if (p === 'P' && m.r2 === 0) p = 'Q';
    if (p === 'p' && m.r2 === nb.length - 1) p = 'q';
    nb[m.r2][m.c2] = p;
    return nb;
  }

  function chLegalMoves(bd, side) {
    var R = bd.length, C = bd[0].length;
    var raw = [];
    var r, c, p, t, dr, dc, nr, nc, d, dirs, i;
    for (r = 0; r < R; r++) {
      for (c = 0; c < C; c++) {
        p = bd[r][c];
        if (!p || chSide(p) !== side) continue;
        t = p.toLowerCase();
        if (t === 'p') {
          var dir = side === 1 ? -1 : 1;
          var startR = R === 8 ? (side === 1 ? 6 : 1) : -1;
          nr = r + dir;
          if (inB(nr, c, R, C) && !bd[nr][c]) {
            raw.push({ r1: r, c1: c, r2: nr, c2: c });
            if (r === startR && inB(r + 2 * dir, c, R, C) && !bd[r + 2 * dir][c]) {
              raw.push({ r1: r, c1: c, r2: r + 2 * dir, c2: c });
            }
          }
          for (i = -1; i <= 1; i += 2) {
            nc = c + i;
            if (inB(nr, nc, R, C) && bd[nr][nc] && chSide(bd[nr][nc]) === -side) {
              raw.push({ r1: r, c1: c, r2: nr, c2: nc });
            }
          }
        } else if (t === 'n') {
          var knD = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
          for (i = 0; i < 8; i++) {
            nr = r + knD[i][0]; nc = c + knD[i][1];
            if (inB(nr, nc, R, C) && chSide(bd[nr][nc]) !== side) {
              raw.push({ r1: r, c1: c, r2: nr, c2: nc });
            }
          }
        } else if (t === 'k') {
          for (dr = -1; dr <= 1; dr++) {
            for (dc = -1; dc <= 1; dc++) {
              if (!dr && !dc) continue;
              nr = r + dr; nc = c + dc;
              if (inB(nr, nc, R, C) && chSide(bd[nr][nc]) !== side) {
                raw.push({ r1: r, c1: c, r2: nr, c2: nc });
              }
            }
          }
        } else {
          dirs = t === 'r' ? [[-1,0],[1,0],[0,-1],[0,1]]
               : t === 'b' ? [[-1,-1],[-1,1],[1,-1],[1,1]]
               : [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]];
          for (d = 0; d < dirs.length; d++) {
            nr = r + dirs[d][0]; nc = c + dirs[d][1];
            while (inB(nr, nc, R, C)) {
              if (!bd[nr][nc]) {
                raw.push({ r1: r, c1: c, r2: nr, c2: nc });
              } else {
                if (chSide(bd[nr][nc]) === -side) raw.push({ r1: r, c1: c, r2: nr, c2: nc });
                break;
              }
              nr += dirs[d][0]; nc += dirs[d][1];
            }
          }
        }
      }
    }
    var legal = [];
    for (i = 0; i < raw.length; i++) {
      var nb = chApply(bd, raw[i]);
      if (!chInCheck(nb, side)) legal.push(raw[i]);
    }
    return legal;
  }

  function chParseFen(fen) {
    var rows = fen.split('/');
    var bd = [];
    for (var r = 0; r < rows.length; r++) {
      var row = [];
      for (var i = 0; i < rows[r].length; i++) {
        var ch = rows[r][i];
        if (ch >= '1' && ch <= '8') {
          var n = parseInt(ch, 10);
          for (var k = 0; k < n; k++) row.push('');
        } else row.push(ch);
      }
      bd.push(row);
    }
    return bd;
  }

  function chPieceHtml(p, sm) {
    if (!p) return '';
    var cls = chSide(p) === 1 ? 'w' : 'b';
    return '<span class="pb-ch ' + cls + (sm ? ' pb-ch-sm' : '') + '">' + CH_GLYPH[p] + '</span>';
  }

  /* ============================================================
     1. Мини-шахматы (Gardner 5x5 Chess)
     ============================================================ */
  function startChessMini() {
    ensureStyles();
    var bag = timerBag();
    var bd, turn, sel, targets, lastMv, busy, over, plies;

    function evalBd(b) {
      var sc = 0;
      for (var r = 0; r < 5; r++) {
        for (var c = 0; c < 5; c++) {
          var p = b[r][c];
          if (!p) continue;
          var s = chSide(p);
          var t = p.toLowerCase();
          var v = CH_VAL[t] || 0;
          // Center control & pawn advance bonus
          v += (2 - Math.abs(r - 2)) * 8 + (2 - Math.abs(c - 2)) * 10;
          if (t === 'p') v += (s === 1 ? (4 - r) : r) * 28;
          sc += s * v;
        }
      }
      return sc;
    }

    function aiPick() {
      var moves = chLegalMoves(bd, -1);
      if (!moves.length) return null;
      // Score each move with 2-ply minimax (AI minimizes)
      var bestVal = 1e9, bestList = [];
      for (var i = 0; i < moves.length; i++) {
        var m = moves[i];
        var nb = chApply(bd, m);
        var wMoves = chLegalMoves(nb, 1);
        var val;
        if (!wMoves.length) {
          val = chInCheck(nb, 1) ? -99999 : 0;
        } else {
          val = -1e9;
          for (var j = 0; j < wMoves.length; j++) {
            var nb2 = chApply(nb, wMoves[j]);
            var bMoves2 = chLegalMoves(nb2, -1);
            var v2;
            if (!bMoves2.length) {
              v2 = chInCheck(nb2, -1) ? 99999 : 0;
            } else {
              v2 = evalBd(nb2);
            }
            if (v2 > val) val = v2;
          }
        }
        if (val < bestVal - 4) { bestVal = val; bestList = [m]; }
        else if (Math.abs(val - bestVal) <= 4) bestList.push(m);
      }
      return bestList[rnd(bestList.length)];
    }

    function checkEnd() {
      var mvs = chLegalMoves(bd, turn);
      if (!mvs.length) {
        over = true;
        var chk = chInCheck(bd, turn);
        if (!chk) {
          bag.after(function () {
            finishWin('crown', false, true, 'пат', 'Партия закончилась патом', 'Мини-шахматы: пат за ' + Math.ceil(plies / 2) + ' ход.', begin);
          }, 650);
          return 'Пат — ничья!';
        }
        var won = turn === -1;
        bag.after(function () {
          finishWin('crown', won, false, won ? 'мат!' : 'мат', 'Ходов: ' + Math.ceil(plies / 2), 'Мини-шахматы: ' + (won ? 'победа' : 'поражение') + ' (' + Math.ceil(plies / 2) + ' ход.)', begin);
        }, 700);
        return won ? 'Мат! Вы победили!' : 'Мат! Победа ИИ.';
      }
      if (plies >= 120) {
        over = true;
        bag.after(function () {
          finishWin('crown', false, true, 'ничья', 'Превышен лимит 60 ходов', 'Мини-шахматы: ничья', begin);
        }, 600);
        return 'Ничья по лимиту ходов.';
      }
      return '';
    }

    function render(note) {
      var wChk = chInCheck(bd, 1), bChk = chInCheck(bd, -1);
      var wk = wChk ? chFindKing(bd, 1) : null;
      var bk = bChk ? chFindKing(bd, -1) : null;
      var tMap = {};
      for (var i = 0; i < targets.length; i++) tMap[targets[i].r2 + ',' + targets[i].c2] = true;
      var html = '';
      for (var r = 0; r < 5; r++) {
        for (var c = 0; c < 5; c++) {
          var dk = (r + c) % 2 === 1;
          var cls = 'pb-sq' + (dk ? ' dk' : '');
          if (sel && sel[0] === r && sel[1] === c) cls += ' sel';
          if (lastMv && ((lastMv.r1 === r && lastMv.c1 === c) || (lastMv.r2 === r && lastMv.c2 === c))) cls += ' lm';
          if ((wk && wk[0] === r && wk[1] === c) || (bk && bk[0] === r && bk[1] === c)) cls += ' chk';
          if (tMap[r + ',' + c]) cls += bd[r][c] ? ' cap' : ' dot';
          html += '<button type="button" class="' + cls + '" data-r="' + r + '" data-c="' + c + '" aria-label="Клетка ' + (r + 1) + '-' + (c + 1) + '">' + chPieceHtml(bd[r][c], false) + '</button>';
        }
      }
      var status = note || (over ? 'Партия окончена' : (turn === 1 ? (wChk ? 'Шах вашему королю!' : 'Ваш ход (белые)') : 'Ход ИИ...'));
      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span>Ход: <b>' + (Math.floor(plies / 2) + 1) + '</b></span><span class="pb-badge ' + (turn === 1 ? 'p1' : 'p2') + '">' + (turn === 1 ? 'Белые' : 'Чёрные') + '</span></div>' +
          '<div class="pb-grid" style="grid-template-columns:repeat(5,1fr)">' + html + '</div>' +
          '<div class="pk-note">' + escHtml(status) + '</div>' +
          '<div class="mini-actions"><button type="button" class="mini-act" id="cmNew">Заново</button></div>' +
        '</div>';
      $('#cmNew').onclick = function () { sfx('tap'); begin(); };
      $$('.pb-sq', gameBody).forEach(function (el) {
        el.onclick = function () {
          if (busy || over || turn !== 1) return;
          var r = +el.dataset.r, c = +el.dataset.c;
          var mv = null;
          for (var i = 0; i < targets.length; i++) {
            if (targets[i].r2 === r && targets[i].c2 === c) { mv = targets[i]; break; }
          }
          if (mv) {
            var cap = !!bd[mv.r2][mv.c2];
            var promo = bd[mv.r1][mv.c1] === 'P' && mv.r2 === 0;
            bd = chApply(bd, mv);
            lastMv = mv; sel = null; targets = []; plies++; turn = -1;
            haptic(cap ? 14 : 6);
            sfx(cap || promo ? 'good' : 'tap');
            var endMsg = checkEnd();
            render(endMsg);
            if (!over) {
              busy = true;
              bag.after(function () {
                busy = false;
                if (!gameAlive || over) return;
                var am = aiPick();
                if (!am) { checkEnd(); render(); return; }
                var acap = !!bd[am.r2][am.c2];
                bd = chApply(bd, am);
                lastMv = am; plies++; turn = 1;
                sfx(acap ? 'bad' : 'tap');
                render(checkEnd());
              }, 380);
            }
            return;
          }
          if (chSide(bd[r][c]) === 1) {
            sel = [r, c];
            var all = chLegalMoves(bd, 1);
            targets = all.filter(function (m) { return m.r1 === r && m.c1 === c; });
            sfx('tap');
            render();
          } else {
            sel = null; targets = [];
            render();
          }
        };
      });
    }

    function begin() {
      bag.clear();
      bd = chParseFen('rnbqk/ppppp/5/PPPPP/RNBQK');
      turn = 1; sel = null; targets = []; lastMv = null; busy = false; over = false; plies = 0;
      render();
    }

    gameCleanup = function () { bag.clear(); };
    gameLobby('crown', 'Мини-шахматы', 'Гарднер 5×5 против 2-ходового ИИ. Полные правила, превращение пешек в ферзя, шах, мат и пат.', 'Играть', begin);
  }

  /* ============================================================
     2. Мат в 1 ход (16 verified 8x8 mate-in-1 puzzles)
     ============================================================ */
  var MATE_PUZZLES = [
    { fen: '6k1/5ppp/8/8/8/8/8/R5K1', h: [7,0], name: 'Линейный мат по 8-й' },
    { fen: '5rk1/8/6K1/8/8/8/1Q6/8', h: [6,1], name: 'Ферзь под защитой короля' },
    { fen: '6k1/5ppp/8/8/8/8/3Q4/6K1', h: [6,3], name: 'Слабая последняя горизонталь' },
    { fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR', h: [3,7], name: 'Детский мат' },
    { fen: '7k/R7/5N2/8/8/8/8/6K1', h: [1,0], name: 'Арабский мат' },
    { fen: '6rk/6pp/8/4N3/8/8/8/6K1', h: [3,4], name: 'Спёртый мат' },
    { fen: '7k/1R6/8/8/8/8/R7/6K1', h: [6,0], name: 'Лестница из ладей' },
    { fen: '7k/4N1p1/8/R7/8/8/8/6K1', h: [3,0], name: 'Мат Анастасии' },
    { fen: '4kb2/4p3/4B3/8/8/8/8/R5K1', h: [7,0], name: 'Оперный мат' },
    { fen: 'rnbqkbnr/ppppp2p/5p2/6p1/4P3/8/PPPP1PPP/RNBQKBNR', h: [7,3], name: 'Диагональный мат' },
    { fen: '6bk/8/6K1/8/8/8/8/2B5', h: [7,2], name: 'Слон по большой диагонали' },
    { fen: '7k/6p1/5N2/8/8/8/3Q4/6K1', h: [6,3], name: 'Угловой капкан' },
    { fen: '6k1/4Pppp/8/8/8/8/8/4R1K1', h: [1,4], name: 'Превращение с матом' },
    { fen: '3rkr2/8/8/8/8/8/Q7/6K1', h: [6,0], name: 'Эполетный мат' },
    { fen: '1k6/8/1K6/8/8/8/7R/8', h: [6,7], name: 'Ладья в оппозиции' },
    { fen: '5r1k/6pp/8/4B3/8/8/5Q2/6K1', h: [6,5], name: 'Взятие с матом' }
  ];

  function startChessMate() {
    ensureStyles();
    var bag = timerBag();
    var deck, idx, score, streak, bestStreak, bd, sel, targets, busy, hintOn, tried;
    var TOTAL = 15;

    function loadPuzzle() {
      var pz = deck[idx];
      bd = chParseFen(pz.fen);
      sel = null; targets = []; hintOn = false; tried = false; busy = false;
      render();
    }

    function render(note) {
      var pz = deck[idx];
      var tMap = {};
      for (var i = 0; i < targets.length; i++) tMap[targets[i].r2 + ',' + targets[i].c2] = true;
      var html = '';
      for (var r = 0; r < 8; r++) {
        for (var c = 0; c < 8; c++) {
          var dk = (r + c) % 2 === 1;
          var cls = 'pb-sq' + (dk ? ' dk' : '');
          if (sel && sel[0] === r && sel[1] === c) cls += ' sel';
          if (hintOn && pz.h[0] === r && pz.h[1] === c) cls += ' lm';
          if (tMap[r + ',' + c]) cls += bd[r][c] ? ' cap' : ' dot';
          html += '<button type="button" class="' + cls + '" data-r="' + r + '" data-c="' + c + '">' + chPieceHtml(bd[r][c], true) + '</button>';
        }
      }
      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span>Задача: <b>' + (idx + 1) + '/' + TOTAL + '</b></span><span>Решено: <b>' + score + '</b></span><span>Серия: <b>' + streak + '</b></span></div>' +
          '<div class="pb-grid" style="grid-template-columns:repeat(8,1fr)">' + html + '</div>' +
          '<div class="pk-note">' + escHtml(note || ('Белые ходят — поставь мат в 1 ход · ' + pz.name)) + '</div>' +
          '<div class="mini-actions">' +
            '<button type="button" class="mini-act" id="cmHint">Подсказка</button>' +
            '<button type="button" class="mini-act" id="cmSkip">Пропустить</button>' +
          '</div>' +
        '</div>';
      $('#cmHint').onclick = function () {
        if (busy) return;
        hintOn = true; sel = [pz.h[0], pz.h[1]];
        targets = chLegalMoves(bd, 1).filter(function (m) { return m.r1 === pz.h[0] && m.c1 === pz.h[1]; });
        sfx('tap'); render('Подсвечена нужная фигура');
      };
      $('#cmSkip').onclick = function () {
        if (busy) return;
        streak = 0; next();
      };
      $$('.pb-sq', gameBody).forEach(function (el) {
        el.onclick = function () {
          if (busy) return;
          var r = +el.dataset.r, c = +el.dataset.c;
          var mv = null;
          for (var i = 0; i < targets.length; i++) {
            if (targets[i].r2 === r && targets[i].c2 === c) { mv = targets[i]; break; }
          }
          if (mv) {
            var nb = chApply(bd, mv);
            var isMate = chInCheck(nb, -1) && chLegalMoves(nb, -1).length === 0;
            if (isMate) {
              bd = nb; sel = null; targets = []; busy = true;
              if (!tried) { score++; streak++; if (streak > bestStreak) bestStreak = streak; }
              haptic(14); sfx('clear');
              render('Мат! Отличный ход.');
              bag.after(next, 680);
            } else {
              tried = true; streak = 0; sel = null; targets = [];
              haptic(8); sfx('bad');
              render('Это не мат — попробуй ещё раз.');
            }
            return;
          }
          if (chSide(bd[r][c]) === 1) {
            sel = [r, c];
            targets = chLegalMoves(bd, 1).filter(function (m) { return m.r1 === r && m.c1 === c; });
            sfx('tap'); render();
          } else { sel = null; targets = []; render(); }
        };
      });
    }

    function next() {
      if (!gameAlive) return;
      idx++;
      if (idx >= TOTAL) {
        gameFinish({
          icon: 'crown', score: score, numScore: score, won: score >= 8, unit: 'зад.',
          rank: score >= 14 ? 'гроссмейстер' : score >= 10 ? 'тактик' : score >= 8 ? 'уверенно' : 'тренировка',
          stats: 'Решено с 1-й попытки: ' + score + ' из ' + TOTAL + ' · макс. серия: ' + bestStreak,
          share: 'Мат в 1 ход: ' + score + '/' + TOTAL + ' (серия ' + bestStreak + ')',
          again: begin
        });
        return;
      }
      loadPuzzle();
    }

    function begin() {
      bag.clear();
      deck = shuffleArr(MATE_PUZZLES.slice()).slice(0, TOTAL);
      idx = 0; score = 0; streak = 0; bestStreak = 0;
      loadPuzzle();
    }

    gameCleanup = function () { bag.clear(); };
    gameLobby('crown', 'Мат в 1 ход', '15 проверенных тактических задач на доске 8×8. Выбери белую фигуру и поставь законный мат в один ход.', 'Начать', begin);
  }

  /* ============================================================
     3. Мельница (Nine Men's Morris)
     ============================================================ */
  function startMill() {
    ensureStyles();
    var bag = timerBag();
    var COORDS = [
      [30,30],[150,30],[270,30],[70,70],[150,70],[230,70],[110,110],[150,110],[190,110],
      [30,150],[70,150],[110,150],[190,150],[230,150],[270,150],
      [110,190],[150,190],[190,190],[70,230],[150,230],[230,230],[30,270],[150,270],[270,270]
    ];
    var EDGES = [
      [0,1],[1,2],[3,4],[4,5],[6,7],[7,8],[9,10],[10,11],[12,13],[13,14],
      [15,16],[16,17],[18,19],[19,20],[21,22],[22,23],
      [0,9],[9,21],[3,10],[10,18],[6,11],[11,15],[1,4],[4,7],[16,19],[19,22],
      [8,12],[12,17],[5,13],[13,20],[2,14],[14,23]
    ];
    var MILLS = [
      [0,1,2],[3,4,5],[6,7,8],[9,10,11],[12,13,14],[15,16,17],[18,19,20],[21,22,23],
      [0,9,21],[3,10,18],[6,11,15],[1,4,7],[16,19,22],[8,12,17],[5,13,20],[2,14,23]
    ];
    var ADJ = [];
    for (var i = 0; i < 24; i++) ADJ.push([]);
    EDGES.forEach(function (e) { ADJ[e[0]].push(e[1]); ADJ[e[1]].push(e[0]); });

    var bd, turn, toPlace, sel, mustRemove, busy, over;

    function countP(b, p) { var n = 0; for (var k = 0; k < 24; k++) if (b[k] === p) n++; return n; }
    function inMill(b, idx, p) {
      for (var k = 0; k < MILLS.length; k++) {
        var m = MILLS[k];
        if ((m[0] === idx || m[1] === idx || m[2] === idx) && b[m[0]] === p && b[m[1]] === p && b[m[2]] === p) return true;
      }
      return false;
    }
    function removable(b, enemy) {
      var free = [], all = [];
      for (var k = 0; k < 24; k++) {
        if (b[k] === enemy) {
          all.push(k);
          if (!inMill(b, k, enemy)) free.push(k);
        }
      }
      return free.length ? free : all;
    }
    function legalMoves(b, p, remPlace) {
      var out = [];
      if (remPlace > 0) {
        for (var k = 0; k < 24; k++) if (!b[k]) out.push({ from: -1, to: k });
        return out;
      }
      var fly = countP(b, p) === 3;
      for (var k = 0; k < 24; k++) {
        if (b[k] !== p) continue;
        if (fly) {
          for (var j = 0; j < 24; j++) if (!b[j]) out.push({ from: k, to: j });
        } else {
          for (var a = 0; a < ADJ[k].length; a++) {
            var t = ADJ[k][a];
            if (!b[t]) out.push({ from: k, to: t });
          }
        }
      }
      return out;
    }
    function checkWin() {
      var e = turn === 1 ? 2 : 1;
      if (toPlace[e] === 0 && countP(bd, e) < 3) { finishGame(turn === 1, 'У соперника осталось менее 3 фишек'); return true; }
      if (toPlace[e] === 0 && legalMoves(bd, e, 0).length === 0) { finishGame(turn === 1, 'Соперник заблокирован'); return true; }
      return false;
    }
    function finishGame(won, msg) {
      over = true;
      bag.after(function () {
        finishWin('grid', won, false, won ? 'победа' : 'поражение', msg, 'Мельница: ' + (won ? 'победа' : 'поражение'), begin);
      }, 650);
    }

    function aiRemoveChoice(b) {
      var cands = removable(b, 1);
      var best = cands[0], bestSc = -1;
      for (var i = 0; i < cands.length; i++) {
        var idx = cands[i];
        var sc = ADJ[idx].length * 2;
        for (var m = 0; m < MILLS.length; m++) {
          var ml = MILLS[m];
          if (ml[0] === idx || ml[1] === idx || ml[2] === idx) {
            var cnt = (b[ml[0]] === 1) + (b[ml[1]] === 1) + (b[ml[2]] === 1);
            if (cnt === 2) sc += 10;
          }
        }
        if (sc > bestSc) { bestSc = sc; best = idx; }
      }
      return best;
    }

    function aiTurn() {
      if (!gameAlive || over) return;
      var mvs = legalMoves(bd, 2, toPlace[2]);
      if (!mvs.length) { finishGame(true, 'ИИ не может ходить'); render(); return; }
      var bestSc = -1e9, best = [];
      for (var i = 0; i < mvs.length; i++) {
        var mv = mvs[i];
        var nb = bd.slice();
        if (mv.from >= 0) nb[mv.from] = 0;
        nb[mv.to] = 2;
        var sc = ADJ[mv.to].length * 3;
        if (inMill(nb, mv.to, 2)) sc += 120;
        // Block player mill
        var tmp = bd.slice();
        if (mv.from >= 0) tmp[mv.from] = 0;
        tmp[mv.to] = 1;
        if (inMill(tmp, mv.to, 1)) sc += 75;
        // 2-in-a-row potential
        for (var m = 0; m < MILLS.length; m++) {
          var ml = MILLS[m];
          if (ml[0] !== mv.to && ml[1] !== mv.to && ml[2] !== mv.to) continue;
          var c2 = (nb[ml[0]] === 2) + (nb[ml[1]] === 2) + (nb[ml[2]] === 2);
          var c1 = (nb[ml[0]] === 1) + (nb[ml[1]] === 1) + (nb[ml[2]] === 1);
          if (c2 === 2 && c1 === 0) sc += 18;
          if (c1 === 1 && c2 === 1) sc += 6;
        }
        sc += rnd(4);
        if (sc > bestSc) { bestSc = sc; best = [mv]; }
        else if (sc === bestSc) best.push(mv);
      }
      var ch = best[rnd(best.length)];
      if (ch.from >= 0) bd[ch.from] = 0;
      else toPlace[2]--;
      bd[ch.to] = 2;
      if (inMill(bd, ch.to, 2)) {
        var rem = aiRemoveChoice(bd);
        bd[rem] = 0;
        sfx('bad');
      } else sfx('tap');
      if (!checkWin()) { turn = 1; }
      render();
    }

    function render(note) {
      var remSet = {};
      if (mustRemove) removable(bd, 2).forEach(function (k) { remSet[k] = true; });
      var tSet = {};
      if (sel !== null && !mustRemove) {
        var fly = countP(bd, 1) === 3;
        for (var k = 0; k < 24; k++) {
          if (!bd[k] && (fly || ADJ[sel].indexOf(k) >= 0)) tSet[k] = true;
        }
      }
      var svg = '<svg class="pb-svg" viewBox="0 0 300 300">';
      EDGES.forEach(function (e) {
        svg += '<line x1="' + COORDS[e[0]][0] + '" y1="' + COORDS[e[0]][1] + '" x2="' + COORDS[e[1]][0] + '" y2="' + COORDS[e[1]][1] + '" stroke="var(--border-strong)" stroke-width="2.5"/>';
      });
      for (var k = 0; k < 24; k++) {
        var cx = COORDS[k][0], cy = COORDS[k][1], v = bd[k];
        var fill = v === 1 ? 'var(--accent)' : v === 2 ? 'var(--danger)' : (tSet[k] ? 'color-mix(in srgb,var(--accent) 35%,var(--surface))' : 'var(--surface-2)');
        var r = v ? 13 : (tSet[k] ? 9 : 6);
        var stroke = (sel === k) ? 'var(--strong)' : (remSet[k] ? 'var(--accent)' : (v ? 'rgba(0,0,0,.35)' : 'var(--border-strong)'));
        var sw = (sel === k || remSet[k]) ? 3 : 1.5;
        svg += '<g class="ml-n" data-i="' + k + '" style="cursor:pointer">';
        svg += '<circle cx="' + cx + '" cy="' + cy + '" r="19" fill="transparent"/>';
        svg += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + sw + '"/>';
        if (remSet[k]) svg += '<circle cx="' + cx + '" cy="' + cy + '" r="17" fill="none" stroke="var(--accent)" stroke-width="1.5" stroke-dasharray="3 2"/>';
        svg += '</g>';
      }
      svg += '</svg>';
      var phase = toPlace[1] > 0 ? 'Ставьте (' + toPlace[1] + ')' : (countP(bd, 1) === 3 ? 'Полёт' : 'Двигайте');
      var msg = note || (over ? 'Партия окончена' : (mustRemove ? 'Мельница! Снимите фишку ИИ.' : (turn === 1 ? 'Ваш ход · ' + phase : 'Ход ИИ...')));
      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span class="pb-badge p1">Вы: ' + countP(bd, 1) + ' (+' + toPlace[1] + ')</span><span class="pb-badge p2">ИИ: ' + countP(bd, 2) + ' (+' + toPlace[2] + ')</span></div>' +
          svg +
          '<div class="pk-note">' + escHtml(msg) + '</div>' +
          '<div class="mini-actions"><button type="button" class="mini-act" id="mlNew">Заново</button></div>' +
        '</div>';
      $('#mlNew').onclick = function () { sfx('tap'); begin(); };
      $$('.ml-n', gameBody).forEach(function (g) {
        g.onclick = function () {
          if (busy || over || turn !== 1) return;
          var idx = +g.dataset.i;
          if (mustRemove) {
            if (removable(bd, 2).indexOf(idx) >= 0) {
              bd[idx] = 0; mustRemove = false; haptic(14); sfx('clear');
              if (!checkWin()) { turn = 2; busy = true; render(); bag.after(function () { busy = false; aiTurn(); }, 420); }
              else render();
            }
            return;
          }
          if (toPlace[1] > 0) {
            if (bd[idx]) return;
            bd[idx] = 1; toPlace[1]--; haptic(6); sfx('tap');
            if (inMill(bd, idx, 1)) { mustRemove = true; render(); return; }
            if (!checkWin()) { turn = 2; busy = true; render(); bag.after(function () { busy = false; aiTurn(); }, 420); }
            else render();
          } else {
            if (bd[idx] === 1) { sel = (sel === idx ? null : idx); sfx('tap'); render(); return; }
            var fly = countP(bd, 1) === 3;
            if (sel !== null && !bd[idx] && (fly || ADJ[sel].indexOf(idx) >= 0)) {
              bd[sel] = 0; bd[idx] = 1; sel = null; haptic(6); sfx('tap');
              if (inMill(bd, idx, 1)) { mustRemove = true; render(); return; }
              if (!checkWin()) { turn = 2; busy = true; render(); bag.after(function () { busy = false; aiTurn(); }, 420); }
              else render();
            }
          }
        };
      });
    }

    function begin() {
      bag.clear();
      bd = new Array(24); for (var i = 0; i < 24; i++) bd[i] = 0;
      turn = 1; toPlace = { 1: 9, 2: 9 }; sel = null; mustRemove = false; busy = false; over = false;
      render();
    }

    gameCleanup = function () { bag.clear(); };
    gameLobby('grid', 'Мельница', 'Классическая доска на 24 точки. Собери 3 в ряд, чтобы снять фишку соперника. При 3 фишках доступен полёт.', 'Играть', begin);
  }

  /* ============================================================
     4. Гекс (7x7 Hex with 0-1 BFS Shortest-Path AI)
     ============================================================ */
  function startHex() {
    ensureStyles();
    var bag = timerBag();
    var N = 7, bd, turn, busy, over, lastMv;
    var HDIRS = [[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0]];

    function checkWin(p) {
      var vis = [], q = [], r, c;
      for (r = 0; r < N; r++) {
        vis.push(new Array(N));
        if (p === 1 && bd[0][r] === 1) { q.push([0, r]); vis[0][r] = true; }
        if (p === 2 && bd[r][0] === 2) { q.push([r, 0]); vis[r][0] = true; }
      }
      var head = 0;
      while (head < q.length) {
        var cur = q[head++];
        if ((p === 1 && cur[0] === N - 1) || (p === 2 && cur[1] === N - 1)) return true;
        for (var i = 0; i < 6; i++) {
          var nr = cur[0] + HDIRS[i][0], nc = cur[1] + HDIRS[i][1];
          if (inB(nr, nc, N, N) && !vis[nr][nc] && bd[nr][nc] === p) {
            vis[nr][nc] = true; q.push([nr, nc]);
          }
        }
      }
      return false;
    }

    // 0-1 BFS shortest connection cost (0 own, 1 empty, blocked enemy)
    function dist01(b, p) {
      var INF = 999, dist = [], r, c;
      for (r = 0; r < N; r++) {
        var row = [];
        for (c = 0; c < N; c++) row.push(INF);
        dist.push(row);
      }
      var dq = [];
      for (var i = 0; i < N; i++) {
        var sr = p === 1 ? 0 : i, sc = p === 1 ? i : 0;
        var v = b[sr][sc];
        if (v === p) { dist[sr][sc] = 0; dq.unshift([sr, sc]); }
        else if (v === 0) { dist[sr][sc] = 1; dq.push([sr, sc]); }
      }
      while (dq.length) {
        var cur = dq.shift();
        var d0 = dist[cur[0]][cur[1]];
        if ((p === 1 && cur[0] === N - 1) || (p === 2 && cur[1] === N - 1)) return d0;
        for (var k = 0; k < 6; k++) {
          var nr = cur[0] + HDIRS[k][0], nc = cur[1] + HDIRS[k][1];
          if (!inB(nr, nc, N, N)) continue;
          var cv = b[nr][nc];
          if (cv !== 0 && cv !== p) continue;
          var w = cv === p ? 0 : 1;
          if (d0 + w < dist[nr][nc]) {
            dist[nr][nc] = d0 + w;
            if (w === 0) dq.unshift([nr, nc]); else dq.push([nr, nc]);
          }
        }
      }
      return INF;
    }

    function aiTurn() {
      if (!gameAlive || over) return;
      var best = [], bestSc = -1e9;
      for (var r = 0; r < N; r++) {
        for (var c = 0; c < N; c++) {
          if (bd[r][c]) continue;
          bd[r][c] = 2;
          var d2 = dist01(bd, 2), d1 = dist01(bd, 1);
          var winNow = d2 === 0;
          var sc = (d1 - d2) * 20 + (winNow ? 5000 : 0);
          bd[r][c] = 1;
          if (dist01(bd, 1) === 0) sc += 2000;
          bd[r][c] = 0;
          // Slight center + bridge adjacency bias
          sc += (6 - Math.abs(r - 3) - Math.abs(c - 3)) * 1.5 + rnd(3);
          if (sc > bestSc) { bestSc = sc; best = [[r, c]]; }
          else if (sc === bestSc) best.push([r, c]);
        }
      }
      if (!best.length) return;
      var mv = best[rnd(best.length)];
      bd[mv[0]][mv[1]] = 2; lastMv = mv;
      sfx('tap');
      if (checkWin(2)) {
        over = true;
        render('ИИ соединил левый и правый края!');
        bag.after(function () { finishWin('gomoku', false, false, 'поражение', 'ИИ построил мост слева направо', 'Гекс 7×7: поражение', begin); }, 650);
      } else { turn = 1; render(); }
    }

    function render(note) {
      var R = 17.5, W = Math.sqrt(3) * R, padX = 24, padY = 26;
      var svgW = Math.round(padX * 2 + (N - 1) * W + (N - 1) * W * 0.5 + 16);
      var svgH = Math.round(padY * 2 + (N - 1) * 1.5 * R + R);
      function center(r, c) { return [padX + c * W + r * W * 0.5 + 8, padY + r * 1.5 * R + 6]; }
      var svg = '<svg class="pb-svg" viewBox="0 0 ' + svgW + ' ' + svgH + '">';
      // Border goal rails: Top/Bottom (accent) vs Left/Right (danger)
      var tl = center(0, 0), tr = center(0, N - 1), bl = center(N - 1, 0), br = center(N - 1, N - 1);
      svg += '<line x1="' + (tl[0] - 8) + '" y1="' + (tl[1] - 20) + '" x2="' + (tr[0] + 8) + '" y2="' + (tr[1] - 20) + '" stroke="var(--accent)" stroke-width="5" stroke-linecap="round"/>';
      svg += '<line x1="' + (bl[0] - 8) + '" y1="' + (bl[1] + 20) + '" x2="' + (br[0] + 8) + '" y2="' + (br[1] + 20) + '" stroke="var(--accent)" stroke-width="5" stroke-linecap="round"/>';
      svg += '<line x1="' + (tl[0] - 20) + '" y1="' + (tl[1] - 6) + '" x2="' + (bl[0] - 20) + '" y2="' + (bl[1] + 6) + '" stroke="var(--danger)" stroke-width="5" stroke-linecap="round"/>';
      svg += '<line x1="' + (tr[0] + 20) + '" y1="' + (tr[1] - 6) + '" x2="' + (br[0] + 20) + '" y2="' + (br[1] + 6) + '" stroke="var(--danger)" stroke-width="5" stroke-linecap="round"/>';
      for (var r = 0; r < N; r++) {
        for (var c = 0; c < N; c++) {
          var ct = center(r, c), pts = [];
          for (var i = 0; i < 6; i++) {
            var ang = (Math.PI / 180) * (60 * i - 30);
            pts.push((ct[0] + (R - 1) * Math.cos(ang)).toFixed(1) + ',' + (ct[1] + (R - 1) * Math.sin(ang)).toFixed(1));
          }
          var v = bd[r][c];
          var fill = v === 1 ? 'var(--accent)' : v === 2 ? 'var(--danger)' : 'var(--surface-2)';
          var isLm = lastMv && lastMv[0] === r && lastMv[1] === c;
          svg += '<polygon class="hx-c" data-r="' + r + '" data-c="' + c + '" points="' + pts.join(' ') + '" fill="' + fill + '" stroke="' + (isLm ? 'var(--strong)' : 'var(--border-strong)') + '" stroke-width="' + (isLm ? 2.5 : 1.2) + '" style="cursor:pointer"/>';
        }
      }
      svg += '</svg>';
      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span class="pb-badge p1">Вы: Верх ↔ Низ</span><span class="pb-badge p2">ИИ: Лево ↔ Право</span></div>' +
          svg +
          '<div class="pk-note">' + escHtml(note || (over ? 'Партия окончена' : (turn === 1 ? 'Ваш ход — ставьте гекс' : 'ИИ считает путь...'))) + '</div>' +
          '<div class="mini-actions"><button type="button" class="mini-act" id="hxNew">Заново</button></div>' +
        '</div>';
      $('#hxNew').onclick = function () { sfx('tap'); begin(); };
      $$('.hx-c', gameBody).forEach(function (el) {
        el.onclick = function () {
          if (busy || over || turn !== 1) return;
          var r = +el.dataset.r, c = +el.dataset.c;
          if (bd[r][c]) return;
          bd[r][c] = 1; lastMv = [r, c]; haptic(6); sfx('tap');
          if (checkWin(1)) {
            over = true;
            render('Мост построен! Победа!');
            bag.after(function () { finishWin('gomoku', true, false, 'победа', 'Соединили верх и низ', 'Гекс 7×7: победа', begin); }, 650);
          } else {
            turn = 2; busy = true; render();
            bag.after(function () { busy = false; aiTurn(); }, 340);
          }
        };
      });
    }

    function begin() {
      bag.clear(); bd = [];
      for (var r = 0; r < N; r++) bd.push(new Array(N).fill(0));
      turn = 1; busy = false; over = false; lastMv = null;
      render();
    }

    gameCleanup = function () { bag.clear(); };
    gameLobby('gomoku', 'Гекс', 'Соедини верхний и нижний края поля раньше ИИ (он идёт слева направо). Ничьей в Гексе не бывает.', 'Играть', begin);
  }

  /* ============================================================
     5. Коридор (7x7 Quoridor with BFS Wall Validation & AI)
     ============================================================ */
  function startQuoridor() {
    ensureStyles();
    var bag = timerBag();
    var N = 7, p1, p2, walls, hWalls, vWalls, mode, turn, busy, over;

    function blocked(r1, c1, r2, c2, hW, vW) {
      if (r2 === r1 + 1 && c2 === c1) return !!hW[r1 + ',' + c1] || !!hW[r1 + ',' + (c1 - 1)];
      if (r2 === r1 - 1 && c2 === c1) return !!hW[r2 + ',' + c1] || !!hW[r2 + ',' + (c1 - 1)];
      if (c2 === c1 + 1 && r2 === r1) return !!vW[r1 + ',' + c1] || !!vW[(r1 - 1) + ',' + c1];
      if (c2 === c1 - 1 && r2 === r1) return !!vW[r1 + ',' + c2] || !!vW[(r1 - 1) + ',' + c2];
      return true;
    }

    function bfsDist(pos, goalR, hW, vW) {
      var q = [[pos[0], pos[1], 0]], vis = {};
      vis[pos[0] + ',' + pos[1]] = true;
      var dirs = [[-1,0],[1,0],[0,-1],[0,1]];
      var head = 0;
      while (head < q.length) {
        var cur = q[head++];
        if (cur[0] === goalR) return cur[2];
        for (var i = 0; i < 4; i++) {
          var nr = cur[0] + dirs[i][0], nc = cur[1] + dirs[i][1];
          if (!inB(nr, nc, N, N)) continue;
          var key = nr + ',' + nc;
          if (!vis[key] && !blocked(cur[0], cur[1], nr, nc, hW, vW)) {
            vis[key] = true; q.push([nr, nc, cur[2] + 1]);
          }
        }
      }
      return 999;
    }

    function pawnMoves(me, opp, hW, vW) {
      var out = [], seen = {};
      function add(r, c) { var k = r + ',' + c; if (!seen[k]) { seen[k] = true; out.push([r, c]); } }
      var dirs = [[-1,0],[1,0],[0,-1],[0,1]];
      for (var i = 0; i < 4; i++) {
        var dr = dirs[i][0], dc = dirs[i][1];
        var nr = me[0] + dr, nc = me[1] + dc;
        if (!inB(nr, nc, N, N) || blocked(me[0], me[1], nr, nc, hW, vW)) continue;
        if (nr === opp[0] && nc === opp[1]) {
          var jr = nr + dr, jc = nc + dc;
          if (inB(jr, jc, N, N) && !blocked(nr, nc, jr, jc, hW, vW)) {
            add(jr, jc);
          } else {
            // Sidestep perpendicular
            var sides = dr !== 0 ? [[0,-1],[0,1]] : [[-1,0],[1,0]];
            for (var s = 0; s < 2; s++) {
              var sr = nr + sides[s][0], sc = nc + sides[s][1];
              if (inB(sr, sc, N, N) && !blocked(nr, nc, sr, sc, hW, vW)) add(sr, sc);
            }
          }
        } else add(nr, nc);
      }
      return out;
    }

    function canPlaceWall(kind, r, c) {
      if (r < 0 || r >= N - 1 || c < 0 || c >= N - 1) return false;
      var k = r + ',' + c;
      if (kind === 'h') {
        if (hWalls[k] || vWalls[k] || hWalls[r + ',' + (c - 1)] || hWalls[r + ',' + (c + 1)]) return false;
        hWalls[k] = true;
        var ok = bfsDist(p1, 0, hWalls, vWalls) < 999 && bfsDist(p2, N - 1, hWalls, vWalls) < 999;
        delete hWalls[k];
        return ok;
      } else {
        if (vWalls[k] || hWalls[k] || vWalls[(r - 1) + ',' + c] || vWalls[(r + 1) + ',' + c]) return false;
        vWalls[k] = true;
        var ok = bfsDist(p1, 0, hWalls, vWalls) < 999 && bfsDist(p2, N - 1, hWalls, vWalls) < 999;
        delete vWalls[k];
        return ok;
      }
    }

    function aiTurn() {
      if (!gameAlive || over) return;
      var mvs = pawnMoves(p2, p1, hWalls, vWalls);
      var d1Now = bfsDist(p1, 0, hWalls, vWalls);
      var d2Now = bfsDist(p2, N - 1, hWalls, vWalls);
      var bestMove = mvs[0], bestMoveDist = 999;
      for (var i = 0; i < mvs.length; i++) {
        var dd = bfsDist(mvs[i], N - 1, hWalls, vWalls);
        if (dd < bestMoveDist || (dd === bestMoveDist && rnd(2) === 0)) { bestMoveDist = dd; bestMove = mvs[i]; }
      }
      // Consider blocking wall if human is close or ahead
      var bestWall = null, bestGain = 1;
      if (walls[2] > 0 && bestMoveDist > 0 && d1Now <= d2Now + 1) {
        for (var r = Math.max(0, p1[0] - 2); r <= Math.min(N - 2, p1[0] + 1); r++) {
          for (var c = Math.max(0, p1[1] - 2); c <= Math.min(N - 2, p1[1] + 1); c++) {
            var kinds = ['h', 'v'];
            for (var ki = 0; ki < 2; ki++) {
              var kd = kinds[ki];
              if (!canPlaceWall(kd, r, c)) continue;
              var map = kd === 'h' ? hWalls : vWalls;
              map[r + ',' + c] = true;
              var nd1 = bfsDist(p1, 0, hWalls, vWalls);
              var nd2 = bfsDist(p2, N - 1, hWalls, vWalls);
              delete map[r + ',' + c];
              var gain = (nd1 - d1Now) - (nd2 - d2Now);
              if (gain > bestGain) { bestGain = gain; bestWall = { k: kd, r: r, c: c }; }
            }
          }
        }
      }
      if (bestWall && bestGain >= 2) {
        (bestWall.k === 'h' ? hWalls : vWalls)[bestWall.r + ',' + bestWall.c] = true;
        walls[2]--; sfx('tap');
      } else if (bestMove) {
        p2 = bestMove; sfx('tap');
      }
      if (p2[0] === N - 1) {
        over = true;
        render('ИИ добрался до финиша!');
        bag.after(function () { finishWin('route', false, false, 'поражение', 'ИИ пересёк поле первым', 'Коридор 7×7: поражение', begin); }, 650);
      } else { turn = 1; render(); }
    }

    function render(note) {
      var S = 44, PAD = 12, W = N * S + PAD * 2;
      var moves = (turn === 1 && mode === 'move' && !over) ? pawnMoves(p1, p2, hWalls, vWalls) : [];
      var mMap = {}; moves.forEach(function (m) { mMap[m[0] + ',' + m[1]] = true; });
      var svg = '<svg class="pb-svg" viewBox="0 0 ' + W + ' ' + W + '">';
      // Goal bars
      svg += '<rect x="' + PAD + '" y="4" width="' + (N * S) + '" height="5" rx="2" fill="var(--accent)"/>';
      svg += '<rect x="' + PAD + '" y="' + (W - 9) + '" width="' + (N * S) + '" height="5" rx="2" fill="var(--danger)"/>';
      for (var r = 0; r < N; r++) {
        for (var c = 0; c < N; c++) {
          var x = PAD + c * S, y = PAD + r * S;
          var isT = !!mMap[r + ',' + c];
          svg += '<rect class="qr-c" data-r="' + r + '" data-c="' + c + '" x="' + (x + 2) + '" y="' + (y + 2) + '" width="' + (S - 4) + '" height="' + (S - 4) + '" rx="6" fill="' + (isT ? 'color-mix(in srgb,var(--accent) 26%,var(--surface-2))' : 'var(--surface-2)') + '" stroke="' + (isT ? 'var(--accent)' : 'var(--border)') + '" stroke-width="' + (isT ? 2 : 1) + '" style="cursor:pointer"/>';
        }
      }
      // Walls
      Object.keys(hWalls).forEach(function (k) {
        var rc = k.split(',');
        var wr = +rc[0], wc = +rc[1];
        svg += '<rect x="' + (PAD + wc * S + 1) + '" y="' + (PAD + (wr + 1) * S - 3) + '" width="' + (S * 2 - 2) + '" height="6" rx="3" fill="var(--strong)"/>';
      });
      Object.keys(vWalls).forEach(function (k) {
        var rc = k.split(',');
        var wr = +rc[0], wc = +rc[1];
        svg += '<rect x="' + (PAD + (wc + 1) * S - 3) + '" y="' + (PAD + wr * S + 1) + '" width="6" height="' + (S * 2 - 2) + '" rx="3" fill="var(--strong)"/>';
      });
      // Wall mode anchors
      if (mode !== 'move' && turn === 1 && !over && walls[1] > 0) {
        for (var r = 0; r < N - 1; r++) {
          for (var c = 0; c < N - 1; c++) {
            if (!canPlaceWall(mode, r, c)) continue;
            var ax = PAD + (c + 1) * S, ay = PAD + (r + 1) * S;
            svg += '<circle cx="' + ax + '" cy="' + ay + '" r="5" fill="var(--accent)" opacity="0.65" pointer-events="none"/>';
          }
        }
      }
      // Pawns
      svg += '<circle cx="' + (PAD + p1[1] * S + S / 2) + '" cy="' + (PAD + p1[0] * S + S / 2) + '" r="14" fill="var(--accent)" stroke="var(--on-accent)" stroke-width="2" pointer-events="none"/>';
      svg += '<circle cx="' + (PAD + p2[1] * S + S / 2) + '" cy="' + (PAD + p2[0] * S + S / 2) + '" r="14" fill="var(--danger)" stroke="#fff" stroke-width="2" pointer-events="none"/>';
      svg += '</svg>';
      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span class="pb-badge p1">Вы · стен ' + walls[1] + '</span><span class="pb-badge p2">ИИ · стен ' + walls[2] + '</span></div>' +
          svg +
          '<div class="mini-actions">' +
            '<button type="button" class="mini-act' + (mode === 'move' ? ' on' : '') + '" id="qrM">Ход</button>' +
            '<button type="button" class="mini-act' + (mode === 'h' ? ' on' : '') + '" id="qrH">Стена ─</button>' +
            '<button type="button" class="mini-act' + (mode === 'v' ? ' on' : '') + '" id="qrV">Стена │</button>' +
          '</div>' +
          '<div class="pk-note">' + escHtml(note || (over ? 'Партия окончена' : (turn === 1 ? (mode === 'move' ? 'Иди к верхнему краю' : 'Тапни у пересечения (правый-нижний угол клетки)') : 'Ход ИИ...'))) + '</div>' +
          '<div class="mini-actions"><button type="button" class="mini-act" id="qrNew">Заново</button></div>' +
        '</div>';
      $('#qrM').onclick = function () { mode = 'move'; sfx('tap'); render(); };
      $('#qrH').onclick = function () { mode = 'h'; sfx('tap'); render(); };
      $('#qrV').onclick = function () { mode = 'v'; sfx('tap'); render(); };
      $('#qrNew').onclick = function () { sfx('tap'); begin(); };
      $$('.qr-c', gameBody).forEach(function (el) {
        el.onclick = function () {
          if (busy || over || turn !== 1) return;
          var r = +el.dataset.r, c = +el.dataset.c;
          if (mode === 'move') {
            var ok = moves.some(function (m) { return m[0] === r && m[1] === c; });
            if (!ok) return;
            p1 = [r, c]; haptic(6); sfx('tap');
            if (p1[0] === 0) {
              over = true;
              render('Вы достигли верхнего края!');
              bag.after(function () { finishWin('route', true, false, 'победа', 'Стен осталось: ' + walls[1], 'Коридор 7×7: победа', begin); }, 650);
              return;
            }
          } else {
            if (walls[1] <= 0) { render('Стены закончились'); return; }
            var wr = Math.min(r, N - 2), wc = Math.min(c, N - 2);
            if (!canPlaceWall(mode, wr, wc)) { sfx('bad'); render('Сюда стену ставить нельзя'); return; }
            (mode === 'h' ? hWalls : vWalls)[wr + ',' + wc] = true;
            walls[1]--; mode = 'move'; haptic(10); sfx('good');
          }
          turn = 2; busy = true; render();
          bag.after(function () { busy = false; aiTurn(); }, 360);
        };
      });
    }

    function begin() {
      bag.clear();
      p1 = [N - 1, 3]; p2 = [0, 3]; walls = { 1: 6, 2: 6 };
      hWalls = {}; vWalls = {}; mode = 'move'; turn = 1; busy = false; over = false;
      render();
    }

    gameCleanup = function () { bag.clear(); };
    gameLobby('route', 'Коридор', 'Дойди до противоположного края поля 7×7 раньше ИИ или перекрывай путь стенами (по 6 стен). Полностью запирать соперника нельзя.', 'Играть', begin);
  }

  /* ============================================================
     6. Толкай-шар (6x6 Abalone Push-Off Arena)
     ============================================================ */
  function startAbalone() {
    ensureStyles();
    var bag = timerBag();
    var N = 6, bd, sel, off, turn, busy, over;

    function sameLine(a, b) {
      return (a[0] === b[0] && Math.abs(a[1] - b[1]) === 1) || (a[1] === b[1] && Math.abs(a[0] - b[0]) === 1);
    }

    function tryMove(b, group, dr, dc, side) {
      var opp = side === 1 ? 2 : 1;
      // Check inline vs broadside
      var inline = false;
      if (group.length === 2) {
        var lr = group[1][0] - group[0][0], lc = group[1][1] - group[0][1];
        inline = (Math.abs(dr) === Math.abs(lr) && Math.abs(dc) === Math.abs(lc));
      }
      var nb = cloneGrid(b), pushedOut = 0;
      if (group.length === 1 || !inline) {
        // Every marble must land on empty in-bounds square
        for (var i = 0; i < group.length; i++) {
          var nr = group[i][0] + dr, nc = group[i][1] + dc;
          if (!inB(nr, nc, N, N) || b[nr][nc] !== 0) return null;
        }
        for (var i = 0; i < group.length; i++) nb[group[i][0]][group[i][1]] = 0;
        for (var i = 0; i < group.length; i++) nb[group[i][0] + dr][group[i][1] + dc] = side;
        return { bd: nb, pushed: 0 };
      }
      // Inline of 2 marbles
      var front = group[0], back = group[1];
      if ((group[1][0] - group[0][0]) * dr + (group[1][1] - group[0][1]) * dc > 0) {
        front = group[1]; back = group[0];
      }
      var fr = front[0] + dr, fc = front[1] + dc;
      if (!inB(fr, fc, N, N)) return null; // Never push own marble off
      if (b[fr][fc] === 0) {
        nb[back[0]][back[1]] = 0;
        nb[fr][fc] = side;
        return { bd: nb, pushed: 0 };
      }
      if (b[fr][fc] === opp) {
        var pr = fr + dr, pc = fc + dc;
        if (!inB(pr, pc, N, N)) {
          nb[back[0]][back[1]] = 0;
          nb[fr][fc] = side;
          pushedOut = 1;
          return { bd: nb, pushed: pushedOut };
        }
        if (b[pr][pc] === 0) {
          nb[back[0]][back[1]] = 0;
          nb[fr][fc] = side;
          nb[pr][pc] = opp;
          return { bd: nb, pushed: 0 };
        }
      }
      return null;
    }

    function allMoves(b, side) {
      var groups = [];
      for (var r = 0; r < N; r++) {
        for (var c = 0; c < N; c++) {
          if (b[r][c] !== side) continue;
          groups.push([[r, c]]);
          if (c + 1 < N && b[r][c + 1] === side) groups.push([[r, c], [r, c + 1]]);
          if (r + 1 < N && b[r + 1][c] === side) groups.push([[r, c], [r + 1, c]]);
        }
      }
      var dirs = [[-1,0],[1,0],[0,-1],[0,1]], out = [];
      groups.forEach(function (g) {
        dirs.forEach(function (d) {
          var res = tryMove(b, g, d[0], d[1], side);
          if (res) out.push(res);
        });
      });
      return out;
    }

    function evalAb(b, pushed) {
      var sc = pushed * 500;
      for (var r = 0; r < N; r++) {
        for (var c = 0; c < N; c++) {
          var v = b[r][c];
          if (!v) continue;
          var distCenter = Math.abs(r - 2.5) + Math.abs(c - 2.5);
          if (v === 2) sc += (5 - distCenter) * 8;
          else sc -= (5 - distCenter) * 10;
        }
      }
      return sc + rnd(5);
    }

    function aiTurn() {
      if (!gameAlive || over) return;
      var mvs = allMoves(bd, 2);
      if (!mvs.length) { finishGame(true); return; }
      var best = mvs[0], bestSc = -1e9;
      for (var i = 0; i < mvs.length; i++) {
        var sc = evalAb(mvs[i].bd, mvs[i].pushed);
        if (sc > bestSc) { bestSc = sc; best = mvs[i]; }
      }
      bd = best.bd;
      if (best.pushed) { off[2] += best.pushed; sfx('bad'); } else sfx('tap');
      if (off[2] >= 4) { finishGame(false); return; }
      turn = 1; render();
    }

    function finishGame(won) {
      over = true;
      render(won ? '4 шара соперника вытолкнуты!' : 'ИИ вытолкнул 4 ваших шара!');
      bag.after(function () {
        finishWin('circle', won, false, won ? 'победа' : 'поражение', 'Счёт вытолкнутых: ' + off[1] + ' : ' + off[2], 'Толкай-шар: ' + off[1] + ':' + off[2], begin);
      }, 650);
    }

    function moveSelected(dr, dc) {
      if (busy || over || turn !== 1 || !sel.length) return;
      var res = tryMove(bd, sel, dr, dc, 1);
      if (!res) { sfx('bad'); render('Сюда двигать нельзя'); return; }
      bd = res.bd; sel = [];
      if (res.pushed) { off[1] += res.pushed; haptic(14); sfx('clear'); } else { haptic(6); sfx('tap'); }
      if (off[1] >= 4) { finishGame(true); return; }
      turn = 2; busy = true; render();
      bag.after(function () { busy = false; aiTurn(); }, 380);
    }

    function render(note) {
      var sMap = {}; sel.forEach(function (p) { sMap[p[0] + ',' + p[1]] = true; });
      var html = '';
      for (var r = 0; r < N; r++) {
        for (var c = 0; c < N; c++) {
          var v = bd[r][c];
          var cls = 'pb-sq' + ((r + c) % 2 ? ' dk' : '') + (sMap[r + ',' + c] ? ' sel' : '');
          var inner = v ? '<div class="pb-disc p' + v + '"></div>' : '';
          html += '<button type="button" class="' + cls + '" data-r="' + r + '" data-c="' + c + '">' + inner + '</button>';
        }
      }
      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span class="pb-badge p1">Вы: ' + off[1] + '/4</span><span class="pb-badge p2">ИИ: ' + off[2] + '/4</span></div>' +
          '<div class="pb-grid" style="grid-template-columns:repeat(6,1fr)">' + html + '</div>' +
          '<div class="pb-dpad">' +
            '<span></span><button type="button" data-d="-1,0">↑</button><span></span>' +
            '<button type="button" data-d="0,-1">←</button><button type="button" data-d="1,0">↓</button><button type="button" data-d="0,1">→</button>' +
          '</div>' +
          '<div class="pk-note">' + escHtml(note || (over ? 'Партия окончена' : (turn === 1 ? 'Выбери 1 или 2 соседних шара и жми стрелку' : 'Ход ИИ...'))) + '</div>' +
          '<div class="mini-actions"><button type="button" class="mini-act" id="abNew">Заново</button></div>' +
        '</div>';
      $('#abNew').onclick = function () { sfx('tap'); begin(); };
      $$('.pb-dpad button', gameBody).forEach(function (b) {
        b.onclick = function () {
          var d = b.dataset.d.split(',');
          moveSelected(+d[0], +d[1]);
        };
      });
      $$('.pb-sq', gameBody).forEach(function (el) {
        el.onclick = function () {
          if (busy || over || turn !== 1) return;
          var r = +el.dataset.r, c = +el.dataset.c;
          if (bd[r][c] !== 1) { sel = []; render(); return; }
          var idx = -1;
          for (var i = 0; i < sel.length; i++) if (sel[i][0] === r && sel[i][1] === c) idx = i;
          if (idx >= 0) sel.splice(idx, 1);
          else if (sel.length === 1 && sameLine(sel[0], [r, c])) sel.push([r, c]);
          else sel = [[r, c]];
          sfx('tap'); render();
        };
      });
    }

    function begin() {
      bag.clear(); bd = [];
      for (var r = 0; r < N; r++) bd.push(new Array(N).fill(0));
      for (var c = 1; c <= 4; c++) { bd[0][c] = 2; bd[1][c] = 2; bd[4][c] = 1; bd[5][c] = 1; }
      sel = []; off = { 1: 0, 2: 0 }; turn = 1; busy = false; over = false;
      render();
    }

    gameCleanup = function () { bag.clear(); };
    gameLobby('circle', 'Толкай-шар', 'Выбери 1 или 2 соседних шара и двигай стрелками. Два шара могут вытолкнуть один шар ИИ за край. Первый к 4 побеждает!', 'Играть', begin);
  }

  /* ============================================================
     7. Домино (Double-Six Dominoes)
     ============================================================ */
  function startDomino() {
    ensureStyles();
    var bag = timerBag();
    var yard, h1, h2, chain, turn, sel, passes, busy, over;

    function makeTile(a, b) { return [a, b]; }
    function pipSum(hand) { var s = 0; hand.forEach(function (t) { s += t[0] + t[1]; }); return s; }
    function ends() { return chain.length ? [chain[0][0], chain[chain.length - 1][1]] : null; }
    function fits(t, e) { return !e || t[0] === e[0] || t[1] === e[0] || t[0] === e[1] || t[1] === e[1]; }
    function canPlay(hand) { var e = ends(); return hand.some(function (t) { return fits(t, e); }); }
    function placeTile(t, side) {
      if (!chain.length) { chain.push([t[0], t[1]]); return; }
      var e = ends();
      if (side === 'L') {
        if (t[1] === e[0]) chain.unshift([t[0], t[1]]);
        else chain.unshift([t[1], t[0]]);
      } else {
        if (t[0] === e[1]) chain.push([t[0], t[1]]);
        else chain.push([t[1], t[0]]);
      }
    }
    function zeroDieSvg(v) {
      if (v === 0) return '<svg viewBox="0 0 24 24" aria-hidden="true"></svg>';
      return dieSvg(v);
    }
    function domHtmlSafe(t, cls) {
      return '<span class="pb-dom ' + (cls || '') + '"><span class="pb-dom-half">' + zeroDieSvg(t[0]) + '</span><span class="pb-dom-sep"></span><span class="pb-dom-half">' + zeroDieSvg(t[1]) + '</span></span>';
    }

    function finishGame(reason) {
      over = true;
      var s1 = pipSum(h1), s2 = pipSum(h2);
      var won = h1.length === 0 || (h2.length > 0 && s1 < s2);
      var draw = h1.length > 0 && h2.length > 0 && s1 === s2;
      render(reason);
      bag.after(function () {
        finishWin('dice', won, draw, draw ? 'ничья' : (won ? 'победа' : 'поражение'),
          reason + ' · ваши очки: ' + s1 + ', ИИ: ' + s2,
          'Домино: ' + s1 + ' vs ' + s2, begin);
      }, 750);
    }

    function aiTurn() {
      if (!gameAlive || over) return;
      var e = ends();
      while (!canPlay(h2) && yard.length) h2.push(yard.pop());
      var playable = [];
      for (var i = 0; i < h2.length; i++) {
        var t = h2[i];
        if (!e || t[0] === e[0] || t[1] === e[0]) playable.push({ idx: i, side: 'L', sc: t[0] + t[1] + (t[0] === t[1] ? 4 : 0) });
        if (e && e[0] !== e[1] && (t[0] === e[1] || t[1] === e[1])) playable.push({ idx: i, side: 'R', sc: t[0] + t[1] + (t[0] === t[1] ? 4 : 0) });
      }
      if (!playable.length) {
        passes++;
        if (passes >= 2) { finishGame('Рыба (блокировка)'); return; }
        turn = 1; render('ИИ пасует — ваш ход');
        return;
      }
      playable.sort(function (a, b) { return b.sc - a.sc; });
      var ch = playable[0];
      var tile = h2.splice(ch.idx, 1)[0];
      placeTile(tile, ch.side); passes = 0; sfx('tap');
      if (h2.length === 0) { finishGame('ИИ выложил все костяшки'); return; }
      turn = 1; render();
    }

    function render(note) {
      var e = ends();
      var chainHtml = chain.length ? chain.map(function (t, i) {
        var c = i === 0 ? 'end-l' : (i === chain.length - 1 ? 'end-r' : '');
        return domHtmlSafe(t, c);
      }).join('') : '<span class="pk-note">Стол пуст — выложи любую костяшку</span>';
      var handHtml = h1.map(function (t, i) {
        var ok = turn === 1 && !over && fits(t, e);
        var cls = (sel === i ? 'sel' : '') + (ok ? '' : ' dim');
        return '<button type="button" class="pb-dom ' + cls + '" data-i="' + i + '" aria-label="' + t[0] + '-' + t[1] + '"><span class="pb-dom-half">' + zeroDieSvg(t[0]) + '</span><span class="pb-dom-sep"></span><span class="pb-dom-half">' + zeroDieSvg(t[1]) + '</span></button>';
      }).join('');
      var chooseHtml = '';
      if (sel !== null && e && e[0] !== e[1]) {
        chooseHtml = '<div class="pk-row">' +
          '<button type="button" class="pk-opt" id="dmL">← Слева [' + e[0] + ']</button>' +
          '<button type="button" class="pk-opt" id="dmR">Справа [' + e[1] + '] →</button>' +
        '</div>';
      }
      var hasPlay = canPlay(h1);
      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span>ИИ: <b>' + h2.length + '</b></span><span>Базар: <b>' + yard.length + '</b></span><span>Очков: <b>' + pipSum(h1) + '</b></span></div>' +
          '<div class="pb-dom-chain">' + chainHtml + '</div>' +
          (e ? '<div class="pk-hud"><span class="pb-badge p1">Лево: ' + e[0] + '</span><span class="pb-badge p2">Право: ' + e[1] + '</span></div>' : '') +
          chooseHtml +
          '<div class="pb-dom-hand">' + handHtml + '</div>' +
          '<div class="mini-actions">' +
            '<button type="button" class="mini-act" id="dmDraw"' + (turn !== 1 || over || !yard.length || hasPlay ? ' disabled' : '') + '>Взять (' + yard.length + ')</button>' +
            '<button type="button" class="mini-act" id="dmPass"' + (turn !== 1 || over || yard.length || hasPlay ? ' disabled' : '') + '>Пас</button>' +
            '<button type="button" class="mini-act" id="dmNew">Заново</button>' +
          '</div>' +
          '<div class="pk-note">' + escHtml(note || (over ? 'Партия окончена' : (turn === 1 ? 'Выбери костяшку' : 'Ход ИИ...'))) + '</div>' +
        '</div>';
      $('#dmNew').onclick = function () { sfx('tap'); begin(); };
      var btnD = $('#dmDraw'); if (btnD) btnD.onclick = function () {
        if (busy || over || turn !== 1 || !yard.length || hasPlay) return;
        h1.push(yard.pop()); sel = null; sfx('tap'); render();
      };
      var btnP = $('#dmPass'); if (btnP) btnP.onclick = function () {
        if (busy || over || turn !== 1 || yard.length || hasPlay) return;
        passes++; sel = null; sfx('tap');
        if (passes >= 2) { finishGame('Рыба (блокировка)'); return; }
        turn = 2; busy = true; render('Вы пасуете');
        bag.after(function () { busy = false; aiTurn(); }, 450);
      };
      function commit(i, side) {
        var tile = h1.splice(i, 1)[0];
        placeTile(tile, side); sel = null; passes = 0; haptic(6); sfx('good');
        if (h1.length === 0) { finishGame('Вы выложили все костяшки!'); return; }
        turn = 2; busy = true; render();
        bag.after(function () { busy = false; aiTurn(); }, 450);
      }
      if ($('#dmL')) $('#dmL').onclick = function () { if (!busy && sel !== null) commit(sel, 'L'); };
      if ($('#dmR')) $('#dmR').onclick = function () { if (!busy && sel !== null) commit(sel, 'R'); };
      $$('.pb-dom-hand .pb-dom', gameBody).forEach(function (el) {
        el.onclick = function () {
          if (busy || over || turn !== 1) return;
          var i = +el.dataset.i, t = h1[i];
          if (!e) { commit(i, 'R'); return; }
          var fitL = t[0] === e[0] || t[1] === e[0];
          var fitR = t[0] === e[1] || t[1] === e[1];
          if (!fitL && !fitR) { sfx('bad'); render('Не подходит к краям [' + e[0] + ' / ' + e[1] + ']'); return; }
          if (fitL && fitR && e[0] !== e[1]) { sel = (sel === i ? null : i); sfx('tap'); render('Выбери край для костяшки'); }
          else commit(i, fitL ? 'L' : 'R');
        };
      });
    }

    function begin() {
      bag.clear();
      yard = [];
      for (var a = 0; a <= 6; a++) for (var b = a; b <= 6; b++) yard.push(makeTile(a, b));
      shuffleArr(yard);
      h1 = yard.splice(0, 7); h2 = yard.splice(0, 7);
      chain = []; turn = 1; sel = null; passes = 0; busy = false; over = false;
      render();
    }

    gameCleanup = function () { bag.clear(); };
    gameLobby('dice', 'Домино', 'Классическое домино до 6. Бери с базара, если нечего положить. При рыбе побеждает тот, у кого меньше очков.', 'Играть', begin);
  }

  /* ============================================================
     8. Нарды-блиц (12-point Sprint Backgammon)
     ============================================================ */
  function startBackgammon() {
    ensureStyles();
    var bag = timerBag();
    var pts, bar, off, dice, selDie, selPt, turn, busy, over;

    // pts[i] > 0 human checkers (0 -> 11), < 0 AI checkers (11 -> 0)
    function allInHome(p) {
      if (bar[p] > 0) return false;
      if (p === 1) {
        for (var i = 0; i < 8; i++) if (pts[i] > 0) return false;
      } else {
        for (var i = 4; i < 12; i++) if (pts[i] < 0) return false;
      }
      return true;
    }

    function canLand(pt, p) {
      if (p === 1) return pts[pt] >= -1;
      return pts[pt] <= 1;
    }

    function legalTargets(from, d, p) {
      if (bar[p] > 0) {
        if (from !== 'bar') return null;
        var ent = p === 1 ? d - 1 : 12 - d;
        return canLand(ent, p) ? ent : null;
      }
      if (from === 'bar' || from < 0 || from >= 12) return null;
      if (p === 1 && pts[from] <= 0) return null;
      if (p === 2 && pts[from] >= 0) return null;
      var to = p === 1 ? from + d : from - d;
      if (to >= 0 && to < 12) return canLand(to, p) ? to : null;
      if (allInHome(p)) {
        if (p === 1 && to === 12) return 'off';
        if (p === 2 && to === -1) return 'off';
        if (p === 1 && to > 12) {
          for (var i = 8; i < from; i++) if (pts[i] > 0) return null;
          return 'off';
        }
        if (p === 2 && to < -1) {
          for (var i = from + 1; i <= 3; i++) if (pts[i] < 0) return null;
          return 'off';
        }
      }
      return null;
    }

    function anyMoveForDie(d, p) {
      if (bar[p] > 0) return legalTargets('bar', d, p) !== null;
      for (var i = 0; i < 12; i++) if (legalTargets(i, d, p) !== null) return true;
      return false;
    }

    function applyMove(from, to, p) {
      if (from === 'bar') bar[p]--;
      else pts[from] += (p === 1 ? -1 : 1);
      if (to === 'off') { off[p]++; return false; }
      var hit = false;
      if (p === 1 && pts[to] === -1) { pts[to] = 1; bar[2]++; hit = true; }
      else if (p === 2 && pts[to] === 1) { pts[to] = -1; bar[1]++; hit = true; }
      else pts[to] += (p === 1 ? 1 : -1);
      return hit;
    }

    function rollDice() {
      var a = 1 + rnd(6), b = 1 + rnd(6);
      dice = a === b ? [a, a, a, a] : [a, b];
      selDie = 0; selPt = null;
    }

    function finishGame(won) {
      over = true;
      render(won ? 'Вы вывели все шашки!' : 'ИИ вывел все шашки!');
      bag.after(function () {
        finishWin('dice', won, false, won ? 'победа' : 'поражение', 'Выведено: ' + off[1] + '/6 vs ' + off[2] + '/6', 'Нарды-блиц: ' + (won ? 'победа' : 'поражение'), begin);
      }, 650);
    }

    function aiStep() {
      if (!gameAlive || over) return;
      if (!dice.length) { turn = 1; rollDice(); render('Ваш бросок!'); checkNoMovesHuman(); return; }
      // Pick best single legal move across all remaining dice
      var best = null, bestSc = -1e9;
      for (var di = 0; di < dice.length; di++) {
        var d = dice[di];
        var srcs = bar[2] > 0 ? ['bar'] : [0,1,2,3,4,5,6,7,8,9,10,11];
        for (var si = 0; si < srcs.length; si++) {
          var fr = srcs[si], to = legalTargets(fr, d, 2);
          if (to === null) continue;
          var sc = 0;
          if (to === 'off') sc += 200;
          else {
            if (pts[to] === 1) sc += 90; // hit
            if (pts[to] === -1) sc += 40; // make safe point
            if (pts[to] === 0 && to < 8) sc -= 12; // blot
            sc += (11 - to) * 4;
          }
          if (fr !== 'bar' && pts[fr] === -2) sc -= 18;
          sc += rnd(6);
          if (sc > bestSc) { bestSc = sc; best = { di: di, fr: fr, to: to }; }
        }
      }
      if (!best) { dice = []; turn = 1; rollDice(); render('У ИИ нет ходов — ваш ход!'); checkNoMovesHuman(); return; }
      dice.splice(best.di, 1);
      var hit = applyMove(best.fr, best.to, 2);
      sfx(hit ? 'bad' : 'tap');
      if (off[2] >= 6) { finishGame(false); return; }
      render('ИИ сделал ход');
      bag.after(aiStep, 420);
    }

    function checkNoMovesHuman() {
      if (turn !== 1 || over) return;
      var ok = dice.some(function (d) { return anyMoveForDie(d, 1); });
      if (!ok) {
        busy = true;
        render('Нет доступных ходов — переход хода');
        bag.after(function () {
          busy = false; turn = 2; rollDice(); render('Ход ИИ...');
          bag.after(aiStep, 450);
        }, 800);
      }
    }

    function render(note) {
      var dVal = dice[selDie];
      var validSrc = {};
      if (turn === 1 && !over && dVal) {
        if (bar[1] > 0) {
          if (legalTargets('bar', dVal, 1) !== null) validSrc['bar'] = true;
        } else {
          for (var i = 0; i < 12; i++) if (legalTargets(i, dVal, 1) !== null) validSrc[i] = true;
        }
      }
      function ptHtml(idx, bot) {
        var v = pts[idx], cnt = Math.abs(v), cls = v > 0 ? 'p1' : 'p2';
        var chips = '';
        for (var k = 0; k < Math.min(cnt, 4); k++) chips += '<span class="pb-bg-chk ' + cls + '">' + (k === 3 && cnt > 4 ? cnt : '') + '</span>';
        var extra = (validSrc[idx] ? ' tgt' : '') + (selPt === idx ? ' sel' : '');
        return '<button type="button" class="pb-bg-pt' + (bot ? ' bot' : '') + extra + '" data-p="' + idx + '">' +
          (bot ? chips + '<span class="pb-bg-idx">' + (idx + 1) + '</span>' : '<span class="pb-bg-idx">' + (idx + 1) + '</span>' + chips) +
        '</button>';
      }
      var topRow = '', botRow = '';
      for (var c = 0; c < 6; c++) topRow += ptHtml(c, false);
      for (var c = 11; c >= 6; c--) botRow += ptHtml(c, true);
      var diceHtml = dice.map(function (v, i) {
        return '<button type="button" class="dice-btn' + (i === selDie && turn === 1 ? ' held' : '') + '" data-di="' + i + '" style="width:48px;height:48px">' + dieSvg(v) + '</button>';
      }).join('');
      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span class="pb-badge p1">Вы: ' + off[1] + '/6 · бар ' + bar[1] + '</span><span class="pb-badge p2">ИИ: ' + off[2] + '/6 · бар ' + bar[2] + '</span></div>' +
          '<div class="pb-bg-board">' +
            '<div class="pb-bg-row">' + topRow + '</div>' +
            '<div class="pk-hud" style="font-size:12px"><span>1→6→</span><span>12←7← вывод →</span></div>' +
            '<div class="pb-bg-row">' + botRow + '</div>' +
          '</div>' +
          '<div class="pk-row">' + diceHtml + '</div>' +
          '<div class="pk-note">' + escHtml(note || (over ? 'Партия окончена' : (turn === 1 ? (bar[1] > 0 ? 'Сначала введите шашку с бара (тапните «Вход с бара»)' : 'Тапни подсвеченный пункт (ваш путь 1→12→вывод)') : 'Ход ИИ...'))) + '</div>' +
          '<div class="mini-actions">' +
            (turn === 1 && bar[1] > 0 && validSrc['bar'] ? '<button type="button" class="mini-act on" id="bgBar">Вход с бара</button>' : '') +
            '<button type="button" class="mini-act" id="bgNew">Заново</button>' +
          '</div>' +
        '</div>';
      $('#bgNew').onclick = function () { sfx('tap'); begin(); };
      if ($('#bgBar')) $('#bgBar').onclick = function () {
        if (busy || over || turn !== 1) return;
        var d = dice[selDie], to = legalTargets('bar', d, 1);
        if (to === null) return;
        dice.splice(selDie, 1); selDie = 0;
        var hit = applyMove('bar', to, 1);
        haptic(hit ? 14 : 6); sfx(hit ? 'good' : 'tap');
        afterHumanMove();
      };
      $$('.dice-btn', gameBody).forEach(function (b) {
        b.onclick = function () {
          if (busy || over || turn !== 1) return;
          selDie = +b.dataset.di; sfx('tap'); render();
        };
      });
      $$('.pb-bg-pt', gameBody).forEach(function (b) {
        b.onclick = function () {
          if (busy || over || turn !== 1 || bar[1] > 0) return;
          var p = +b.dataset.p, d = dice[selDie];
          if (!d) return;
          var to = legalTargets(p, d, 1);
          if (to === null) { sfx('bad'); return; }
          dice.splice(selDie, 1); selDie = 0;
          var hit = applyMove(p, to, 1);
          haptic(hit || to === 'off' ? 14 : 6); sfx(hit || to === 'off' ? 'good' : 'tap');
          afterHumanMove();
        };
      });
    }

    function afterHumanMove() {
      if (off[1] >= 6) { finishGame(true); return; }
      if (!dice.length) {
        turn = 2; busy = true; rollDice(); render('Ход ИИ...');
        bag.after(function () { busy = false; aiStep(); }, 460);
      } else {
        render();
        checkNoMovesHuman();
      }
    }

    function begin() {
      bag.clear();
      pts = [4,0,0,2,0,0,0,0,-2,0,0,-4];
      bar = { 1: 0, 2: 0 }; off = { 1: 0, 2: 0 };
      turn = 1; busy = false; over = false;
      rollDice();
      render();
      checkNoMovesHuman();
    }

    gameCleanup = function () { bag.clear(); };
    gameLobby('dice', 'Нарды-блиц', 'Быстрые нарды на 12 пунктов по 6 шашек. Дубли дают 4 хода. Сбивай одиночные шашки соперника на бар и выводи свои первым!', 'Играть', begin);
  }

  /* ============================================================
     9. Лудо (2-Player Ludo: 24-tile track + 3 home stretch)
     ============================================================ */
  function startLudo() {
    ensureStyles();
    var bag = timerBag();
    // 7x7 outer ring = 24 tiles clockwise starting bottom-left(6,0) going up -> top -> right -> bottom
    var RING = [
      [6,0],[5,0],[4,0],[3,0],[2,0],[1,0],[0,0],
      [0,1],[0,2],[0,3],[0,4],[0,5],[0,6],
      [1,6],[2,6],[3,6],[4,6],[5,6],[6,6],
      [6,5],[6,4],[6,3],[6,2],[6,1]
    ];
    var SAFE = { 0: true, 6: true, 12: true, 18: true };
    var HOME1 = [[5,1],[4,1],[3,1]]; // enters track at 0, home from 23 -> 24,25,26 -> 27
    var HOME2 = [[1,5],[2,5],[3,5]]; // enters track at 12, home from 23 -> 24,25,26 -> 27
    var t1, t2, die, rolled, turn, busy, over;

    function coordOf(p, prog) {
      if (prog < 0 || prog >= 27) return null;
      if (prog < 24) return RING[((p === 1 ? 0 : 12) + prog) % 24];
      return (p === 1 ? HOME1 : HOME2)[prog - 24];
    }
    function legalIndices(arr, d) {
      var out = [];
      for (var i = 0; i < 4; i++) {
        var v = arr[i];
        if (v === 27) continue;
        if (v === -1 && d === 6) out.push(i);
        else if (v >= 0 && v + d <= 27) out.push(i);
      }
      return out;
    }
    function moveToken(p, idx, d) {
      var arr = p === 1 ? t1 : t2, opp = p === 1 ? t2 : t1;
      var captured = false;
      if (arr[idx] === -1) arr[idx] = 0;
      else arr[idx] += d;
      if (arr[idx] < 24) {
        var ringIdx = ((p === 1 ? 0 : 12) + arr[idx]) % 24;
        if (!SAFE[ringIdx]) {
          for (var j = 0; j < 4; j++) {
            if (opp[j] >= 0 && opp[j] < 24) {
              var oppRing = ((p === 1 ? 12 : 0) + opp[j]) % 24;
              if (oppRing === ringIdx) { opp[j] = -1; captured = true; }
            }
          }
        }
      }
      return captured;
    }
    function countDone(arr) { return arr.filter(function (v) { return v === 27; }).length; }

    function aiTurn() {
      if (!gameAlive || over) return;
      var d = 1 + rnd(6); die = d;
      var leg = legalIndices(t2, d);
      if (!leg.length) {
        render('ИИ выбросил ' + d + ' — нет ходов');
        bag.after(function () { turn = 1; rolled = false; die = 0; render(); }, 650);
        return;
      }
      var best = leg[0], bestSc = -1e9;
      leg.forEach(function (idx) {
        var cur = t2[idx], sc = cur;
        var nxt = cur === -1 ? 0 : cur + d;
        if (nxt === 27) sc += 300;
        if (cur === -1) sc += 150;
        if (nxt < 24) {
          var ri = (12 + nxt) % 24;
          if (SAFE[ri]) sc += 55;
          for (var j = 0; j < 4; j++) {
            if (t1[j] >= 0 && t1[j] < 24 && t1[j] === ri && !SAFE[ri]) sc += 180;
          }
        } else sc += 80;
        if (sc > bestSc) { bestSc = sc; best = idx; }
      });
      var cap = moveToken(2, best, d);
      sfx(cap ? 'bad' : 'tap');
      if (countDone(t2) === 4) {
        over = true;
        render('ИИ довёл все 4 фишки!');
        bag.after(function () { finishWin('flag', false, false, 'поражение', 'ИИ выбросил ' + d + ' и финишировал', 'Лудо: поражение', begin); }, 650);
        return;
      }
      render('ИИ выбросил ' + d + (cap ? ' и сбил фишку!' : '') + (d === 6 ? ' (бонус!)' : ''));
      if (d === 6) bag.after(aiTurn, 620);
      else bag.after(function () { turn = 1; rolled = false; die = 0; render(); }, 600);
    }

    function render(note) {
      var S = 44, PAD = 16, W = 7 * S + PAD * 2;
      var svg = '<svg class="pb-svg" viewBox="0 0 ' + W + ' ' + W + '">';
      // Ring tiles
      RING.forEach(function (rc, idx) {
        var x = PAD + rc[1] * S, y = PAD + rc[0] * S;
        var fill = idx === 0 ? 'color-mix(in srgb,var(--accent) 28%,var(--surface))' : idx === 12 ? 'color-mix(in srgb,var(--danger) 28%,var(--surface))' : 'var(--surface-2)';
        svg += '<rect x="' + (x + 2) + '" y="' + (y + 2) + '" width="' + (S - 4) + '" height="' + (S - 4) + '" rx="6" fill="' + fill + '" stroke="var(--border-strong)" stroke-width="1"/>';
        if (SAFE[idx]) svg += '<text x="' + (x + S / 2) + '" y="' + (y + S / 2 + 5) + '" text-anchor="middle" font-size="14" fill="var(--muted)">★</text>';
      });
      HOME1.forEach(function (rc) {
        svg += '<rect x="' + (PAD + rc[1] * S + 3) + '" y="' + (PAD + rc[0] * S + 3) + '" width="' + (S - 6) + '" height="' + (S - 6) + '" rx="6" fill="color-mix(in srgb,var(--accent) 18%,var(--surface))" stroke="var(--accent)" stroke-width="1.2"/>';
      });
      HOME2.forEach(function (rc) {
        svg += '<rect x="' + (PAD + rc[1] * S + 3) + '" y="' + (PAD + rc[0] * S + 3) + '" width="' + (S - 6) + '" height="' + (S - 6) + '" rx="6" fill="color-mix(in srgb,var(--danger) 18%,var(--surface))" stroke="var(--danger)" stroke-width="1.2"/>';
      });
      // Center goal
      svg += '<rect x="' + (PAD + 2 * S + 6) + '" y="' + (PAD + 2 * S + 6) + '" width="' + (S * 3 - 12) + '" height="' + (S * 3 - 12) + '" rx="12" fill="var(--surface-2)" stroke="var(--border-strong)"/>';
      svg += '<text x="' + (W / 2) + '" y="' + (W / 2 - 4) + '" text-anchor="middle" font-size="12" font-family="var(--mono)" fill="var(--muted)">ФИНИШ</text>';
      svg += '<text x="' + (W / 2) + '" y="' + (W / 2 + 16) + '" text-anchor="middle" font-size="14" font-family="var(--mono)" font-weight="800" fill="var(--strong)">' + countDone(t1) + ' : ' + countDone(t2) + '</text>';
      // Draw tokens grouped visually by offset
      function drawSet(arr, p) {
        var fill = p === 1 ? 'var(--accent)' : 'var(--danger)';
        var txt = p === 1 ? 'var(--on-accent)' : '#fff';
        arr.forEach(function (prog, i) {
          var rc = coordOf(p, prog);
          if (!rc) return;
          var ox = (i % 2 === 0 ? -7 : 7), oy = (i < 2 ? -6 : 6);
          var cx = PAD + rc[1] * S + S / 2 + ox, cy = PAD + rc[0] * S + S / 2 + oy;
          svg += '<circle cx="' + cx + '" cy="' + cy + '" r="9" fill="' + fill + '" stroke="rgba(0,0,0,.4)" stroke-width="1.5"/>';
          svg += '<text x="' + cx + '" y="' + (cy + 3.5) + '" text-anchor="middle" font-size="10" font-weight="800" font-family="var(--mono)" fill="' + txt + '">' + (i + 1) + '</text>';
        });
      }
      drawSet(t1, 1); drawSet(t2, 2);
      svg += '</svg>';
      var leg = (turn === 1 && rolled && !over) ? legalIndices(t1, die) : [];
      var tokBtns = t1.map(function (v, i) {
        var ok = leg.indexOf(i) >= 0;
        var lbl = v === -1 ? 'база' : (v === 27 ? 'финиш' : (v < 24 ? 'кл.' + (v + 1) : 'дом ' + (v - 23)));
        return '<button type="button" class="mini-act' + (ok ? ' on' : '') + '" data-ti="' + i + '"' + (ok ? '' : ' disabled') + '>#' + (i + 1) + ' ' + lbl + '</button>';
      }).join('');
      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span class="pb-badge p1">Вы: ' + countDone(t1) + '/4</span><span class="pb-badge p2">ИИ: ' + countDone(t2) + '/4</span></div>' +
          svg +
          '<div class="pk-row">' +
            '<button type="button" class="dice-btn' + (turn === 1 && !rolled && !over ? ' held' : '') + '" id="ldRoll"' + (turn !== 1 || rolled || over ? ' disabled' : '') + '>' + dieSvg(die || 1) + '</button>' +
            '<span class="pk-note" style="margin:0">' + (turn === 1 ? (rolled ? 'Выпало ' + die : 'Нажми кубик') : 'Ход ИИ...') + '</span>' +
          '</div>' +
          '<div class="mini-actions">' + tokBtns + '</div>' +
          '<div class="pk-note">' + escHtml(note || '6 — выход с базы и бонусный бросок') + '</div>' +
          '<div class="mini-actions"><button type="button" class="mini-act" id="ldNew">Заново</button></div>' +
        '</div>';
      $('#ldNew').onclick = function () { sfx('tap'); begin(); };
      $('#ldRoll').onclick = function () {
        if (busy || over || turn !== 1 || rolled) return;
        die = 1 + rnd(6); rolled = true; sfx('tap'); haptic(6);
        var l = legalIndices(t1, die);
        if (!l.length) {
          busy = true; render('Выпало ' + die + ' — нет ходов');
          bag.after(function () { busy = false; turn = 2; rolled = false; render('Ход ИИ...'); bag.after(aiTurn, 420); }, 700);
          return;
        }
        render('Выбери фишку #' + l.map(function (x) { return x + 1; }).join(', #'));
      };
      $$('[data-ti]', gameBody).forEach(function (b) {
        b.onclick = function () {
          if (busy || over || turn !== 1 || !rolled) return;
          var i = +b.dataset.ti;
          var cap = moveToken(1, i, die);
          haptic(cap ? 14 : 6); sfx(cap ? 'clear' : 'good');
          if (countDone(t1) === 4) {
            over = true;
            render('Все 4 фишки на финише!');
            bag.after(function () { finishWin('flag', true, false, 'победа', 'Вы провели все 4 фишки раньше ИИ', 'Лудо: победа', begin); }, 650);
            return;
          }
          if (die === 6) { rolled = false; render('Бонусный бросок за 6!'); }
          else { turn = 2; rolled = false; busy = true; render('Ход ИИ...'); bag.after(function () { busy = false; aiTurn(); }, 460); }
        };
      });
    }

    function begin() {
      bag.clear();
      t1 = [-1,-1,-1,-1]; t2 = [-1,-1,-1,-1];
      die = 0; rolled = false; turn = 1; busy = false; over = false;
      render();
    }

    gameCleanup = function () { bag.clear(); };
    gameLobby('flag', 'Лудо', '4 фишки на круге из 24 клеток. Выход с базы на 6 (бонусный бросок), звёзды защищают, сбитые возвращаются на базу.', 'Играть', begin);
  }

  /* ============================================================
     10. Сапёр-дуэль (7x7 Minesweeper Flag-Hunt, 15 mines)
     ============================================================ */
  function startMineDuel() {
    ensureStyles();
    var bag = timerBag();
    var N = 7, MINES = 15, mines, rev, score, turn, busy, over;

    function nbrs(r, c) {
      var out = [];
      for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) {
        if ((dr || dc) && inB(r + dr, c + dc, N, N)) out.push([r + dr, c + dc]);
      }
      return out;
    }
    function adjCount(r, c) {
      var n = 0; nbrs(r, c).forEach(function (p) { if (mines[p[0]][p[1]]) n++; }); return n;
    }
    function revealSafe(sr, sc) {
      var q = [[sr, sc]];
      while (q.length) {
        var cur = q.shift(), r = cur[0], c = cur[1];
        if (rev[r][c]) continue;
        rev[r][c] = 1; // 1 = safe open
        if (adjCount(r, c) === 0) {
          nbrs(r, c).forEach(function (p) { if (!rev[p[0]][p[1]] && !mines[p[0]][p[1]]) q.push(p); });
        }
      }
    }

    function pickMineCellAI() {
      var guaranteed = [], prob = [];
      for (var r = 0; r < N; r++) {
        for (var c = 0; c < N; c++) {
          if (rev[r][c] !== 1) continue;
          var ns = nbrs(r, c), unk = [], found = 0;
          ns.forEach(function (p) {
            if (rev[p[0]][p[1]] === 0) unk.push(p);
            else if (rev[p[0]][p[1]] >= 2) found++;
          });
          var need = adjCount(r, c) - found;
          if (unk.length && need === unk.length) guaranteed.push(unk[0]);
          else if (unk.length && need > 0) {
            var rate = need / unk.length;
            unk.forEach(function (u) { prob.push({ p: u, r: rate }); });
          }
        }
      }
      if (guaranteed.length) return guaranteed[rnd(guaranteed.length)];
      if (prob.length) {
        prob.sort(function (a, b) { return a.r - b.r; });
        return prob[0].p;
      }
      var all = [];
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) if (!rev[r][c]) all.push([r, c]);
      return all.length ? all[rnd(all.length)] : null;
    }

    function aiTurn() {
      if (!gameAlive || over) return;
      var pick = pickMineCellAI();
      if (!pick) return;
      var r = pick[0], c = pick[1];
      if (mines[r][c]) {
        rev[r][c] = 3; score[2]++; sfx('bad');
        if (score[2] >= 8) {
          over = true; render('ИИ нашёл 8 мин!');
          bag.after(function () { finishWin('bomb', false, false, 'поражение', 'Счёт мин: ' + score[1] + ' : ' + score[2], 'Сапёр-дуэль: ' + score[1] + ':' + score[2], begin); }, 650);
          return;
        }
        render('ИИ нашёл мину — ещё ход!');
        busy = true;
        bag.after(function () { busy = false; aiTurn(); }, 520);
      } else {
        revealSafe(r, c); sfx('tap'); turn = 1; render('Мимо! Ваш ход.');
      }
    }

    function render(note) {
      var html = '';
      for (var r = 0; r < N; r++) {
        for (var c = 0; c < N; c++) {
          var v = rev[r][c], cls = 'pb-sq', txt = '';
          if (v === 0) { cls += ' dk'; }
          else if (v === 1) {
            var n = adjCount(r, c);
            txt = n ? '<span style="color:var(--strong);font-size:15px">' + n + '</span>' : '';
          } else if (v === 2) {
            cls += ' sel'; txt = '<span style="color:var(--accent);font-size:18px">▲</span>';
          } else if (v === 3) {
            cls += ' chk'; txt = '<span style="color:var(--danger);font-size:18px">◆</span>';
          }
          html += '<button type="button" class="' + cls + '" data-r="' + r + '" data-c="' + c + '">' + txt + '</button>';
        }
      }
      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span class="pb-badge p1">Вы: ' + score[1] + '/8</span><span class="pb-badge p2">ИИ: ' + score[2] + '/8</span></div>' +
          '<div class="pb-grid" style="grid-template-columns:repeat(7,1fr);gap:2px;background:var(--border-strong);padding:2px">' + html + '</div>' +
          '<div class="pk-note">' + escHtml(note || (over ? 'Игра окончена' : (turn === 1 ? 'Найди мину — получи +1 и ещё ход!' : 'ИИ ищет мину...'))) + '</div>' +
          '<div class="mini-actions"><button type="button" class="mini-act" id="mdNew">Заново</button></div>' +
        '</div>';
      $('#mdNew').onclick = function () { sfx('tap'); begin(); };
      $$('.pb-sq', gameBody).forEach(function (el) {
        el.onclick = function () {
          if (busy || over || turn !== 1) return;
          var r = +el.dataset.r, c = +el.dataset.c;
          if (rev[r][c]) return;
          if (mines[r][c]) {
            rev[r][c] = 2; score[1]++; haptic(14); sfx('clear');
            if (score[1] >= 8) {
              over = true; render('Вы нашли 8 мин! Победа!');
              bag.after(function () { finishWin('bomb', true, false, 'победа', 'Счёт мин: ' + score[1] + ' : ' + score[2], 'Сапёр-дуэль: ' + score[1] + ':' + score[2], begin); }, 650);
              return;
            }
            render('Есть мина! +1 и ваш доп. ход!');
          } else {
            revealSafe(r, c); haptic(5); sfx('tap'); turn = 2; busy = true; render('Пусто — ход ИИ');
            bag.after(function () { busy = false; aiTurn(); }, 500);
          }
        };
      });
    }

    function begin() {
      bag.clear(); mines = []; rev = [];
      var coords = [];
      for (var r = 0; r < N; r++) { mines.push(new Array(N).fill(false)); rev.push(new Array(N).fill(0)); for (var c = 0; c < N; c++) coords.push([r, c]); }
      shuffleArr(coords);
      for (var i = 0; i < MINES; i++) mines[coords[i][0]][coords[i][1]] = true;
      score = { 1: 0, 2: 0 }; turn = 1; busy = false; over = false;
      render();
    }

    gameCleanup = function () { bag.clear(); };
    gameLobby('bomb', 'Сапёр-дуэль', 'На поле 7×7 спрятано 15 мин. Открывая мину, получаешь +1 очко и дополнительный ход. Первый к 8 минам побеждает!', 'Играть', begin);
  }

  /* ============================================================
     11. Лиса и гончие (8x8 Fox & Hounds)
     ============================================================ */
  function startFox() {
    ensureStyles();
    var bag = timerBag();
    var role = 'hounds'; // 'hounds' | 'fox'
    var fox, hounds, turn, sel, busy, over;

    function occupied(r, c, f, hs) {
      if (f[0] === r && f[1] === c) return 'f';
      for (var i = 0; i < hs.length; i++) if (hs[i][0] === r && hs[i][1] === c) return 'h';
      return '';
    }
    function foxMoves(f, hs) {
      var ds = [[-1,-1],[-1,1],[1,-1],[1,1]], out = [];
      ds.forEach(function (d) {
        var nr = f[0] + d[0], nc = f[1] + d[1];
        if (inB(nr, nc, 8, 8) && !occupied(nr, nc, f, hs)) out.push([nr, nc]);
      });
      return out;
    }
    function houndMoves(idx, f, hs) {
      var h = hs[idx], ds = [[1,-1],[1,1]], out = [];
      ds.forEach(function (d) {
        var nr = h[0] + d[0], nc = h[1] + d[1];
        if (inB(nr, nc, 8, 8) && !occupied(nr, nc, f, hs)) out.push([nr, nc]);
      });
      return out;
    }
    function allHoundMoves(f, hs) {
      var out = [];
      for (var i = 0; i < hs.length; i++) houndMoves(i, f, hs).forEach(function (m) { out.push({ i: i, to: m }); });
      return out;
    }
    function evalFox(f, hs) {
      if (f[0] === 0) return 10000;
      var fm = foxMoves(f, hs).length;
      if (!fm) return -10000;
      var minH = 9; hs.forEach(function (h) { if (h[0] < minH) minH = h[0]; });
      var bonus = f[0] <= minH ? 2000 : 0;
      var sumDist = 0; hs.forEach(function (h) { sumDist += Math.abs(h[0] - f[0]) + Math.abs(h[1] - f[1]); });
      return bonus + (7 - f[0]) * 80 + fm * 35 + sumDist * 4;
    }
    function minimax(f, hs, depth, isFox, alpha, beta) {
      if (f[0] === 0) return 10000 + depth;
      if (depth === 0) return evalFox(f, hs);
      if (isFox) {
        var mvs = foxMoves(f, hs);
        if (!mvs.length) return -10000 - depth;
        var best = -1e9;
        for (var i = 0; i < mvs.length; i++) {
          var v = minimax(mvs[i], hs, depth - 1, false, alpha, beta);
          if (v > best) best = v;
          if (v > alpha) alpha = v;
          if (beta <= alpha) break;
        }
        return best;
      } else {
        var hm = allHoundMoves(f, hs);
        if (!hm.length) return 10000 + depth;
        var best = 1e9;
        for (var i = 0; i < hm.length; i++) {
          var nh = hs.map(function (x) { return x.slice(); });
          nh[hm[i].i] = hm[i].to;
          var v = minimax(f, nh, depth - 1, true, alpha, beta);
          if (v < best) best = v;
          if (v < beta) beta = v;
          if (beta <= alpha) break;
        }
        return best;
      }
    }

    function checkEnd() {
      if (fox[0] === 0) {
        over = true; var won = role === 'fox';
        bag.after(function () { finishWin('pets', won, false, won ? 'лиса сбежала!' : 'прорыв лисы', 'Лиса достигла верхнего края', 'Лиса и гончие: ' + (won ? 'победа' : 'поражение'), begin, role); }, 650);
        return 'Лиса прорвалась!';
      }
      if (!foxMoves(fox, hounds).length) {
        over = true; var won = role === 'hounds';
        bag.after(function () { finishWin('pets', won, false, won ? 'капкан!' : 'заперта', 'Лисе некуда ходить', 'Лиса и гончие: ' + (won ? 'победа' : 'поражение'), begin, role); }, 650);
        return 'Лиса загнана в угол!';
      }
      if (!allHoundMoves(fox, hounds).length) {
        over = true; var won = role === 'fox';
        bag.after(function () { finishWin('pets', won, false, won ? 'победа!' : 'поражение', 'У гончих нет ходов', 'Лиса и гончие: ' + (won ? 'победа' : 'поражение'), begin, role); }, 650);
        return 'Гончие заблокированы!';
      }
      return '';
    }

    function aiTurn() {
      if (!gameAlive || over) return;
      if (role === 'hounds') {
        var mvs = foxMoves(fox, hounds);
        var best = mvs[0], bestV = -1e9;
        mvs.forEach(function (m) {
          var v = minimax(m, hounds, 4, false, -1e9, 1e9) + rnd(3);
          if (v > bestV) { bestV = v; best = m; }
        });
        fox = best;
      } else {
        var hm = allHoundMoves(fox, hounds);
        var best = hm[0], bestV = 1e9;
        hm.forEach(function (m) {
          var nh = hounds.map(function (x) { return x.slice(); });
          nh[m.i] = m.to;
          var v = minimax(fox, nh, 4, true, -1e9, 1e9) - rnd(3);
          if (v < bestV) { bestV = v; best = m; }
        });
        hounds[best.i] = best.to;
      }
      sfx('tap'); turn = role;
      render(checkEnd());
    }

    function render(note) {
      var tMap = {};
      if (turn === role && !over) {
        if (role === 'fox') foxMoves(fox, hounds).forEach(function (m) { tMap[m[0] + ',' + m[1]] = true; });
        else if (sel !== null) houndMoves(sel, fox, hounds).forEach(function (m) { tMap[m[0] + ',' + m[1]] = true; });
      }
      var html = '';
      for (var r = 0; r < 8; r++) {
        for (var c = 0; c < 8; c++) {
          var dk = (r + c) % 2 === 1;
          var occ = occupied(r, c, fox, hounds);
          var hIdx = -1;
          if (occ === 'h') for (var i = 0; i < 4; i++) if (hounds[i][0] === r && hounds[i][1] === c) hIdx = i;
          var cls = 'pb-sq' + (dk ? ' dk' : '');
          if (role === 'hounds' && sel === hIdx && hIdx >= 0) cls += ' sel';
          if (tMap[r + ',' + c]) cls += ' dot';
          var inner = occ === 'f' ? '<div class="pb-disc p2">Л</div>' : (occ === 'h' ? '<div class="pb-disc p1">Г</div>' : '');
          html += '<button type="button" class="' + cls + '" data-r="' + r + '" data-c="' + c + '">' + inner + '</button>';
        }
      }
      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span class="pb-badge ' + (role === 'hounds' ? 'p1' : 'p2') + '">Вы: ' + (role === 'hounds' ? 'Гончие (Г)' : 'Лиса (Л)') + '</span><span>Лиса на строке <b>' + (8 - fox[0]) + '</b></span></div>' +
          '<div class="pb-grid" style="grid-template-columns:repeat(8,1fr)">' + html + '</div>' +
          '<div class="pk-note">' + escHtml(note || (over ? 'Партия окончена' : (turn === role ? (role === 'hounds' ? 'Зажмите лису вниз — гончие ходят только вперёд' : 'Прорвитесь на самый верх!') : 'Ход ИИ...'))) + '</div>' +
          '<div class="mini-actions"><button type="button" class="mini-act" id="fxNew">Заново</button></div>' +
        '</div>';
      $('#fxNew').onclick = function () { sfx('tap'); begin(); };
      $$('.pb-sq', gameBody).forEach(function (el) {
        el.onclick = function () {
          if (busy || over || turn !== role) return;
          var r = +el.dataset.r, c = +el.dataset.c;
          if (tMap[r + ',' + c]) {
            if (role === 'fox') fox = [r, c];
            else { hounds[sel] = [r, c]; sel = null; }
            haptic(6); sfx('tap');
            var em = checkEnd();
            if (em) { render(em); return; }
            turn = role === 'fox' ? 'hounds' : 'fox'; busy = true; render();
            bag.after(function () { busy = false; aiTurn(); }, 340);
            return;
          }
          if (role === 'hounds') {
            for (var i = 0; i < 4; i++) if (hounds[i][0] === r && hounds[i][1] === c) { sel = i; sfx('tap'); render(); return; }
            sel = null; render();
          }
        };
      });
    }

    function begin() {
      bag.clear();
      hounds = [[0,1],[0,3],[0,5],[0,7]];
      fox = [7,4]; // dark square (7+4=11)
      turn = 'fox'; sel = null; busy = false; over = false;
      render();
      if (role === 'hounds') {
        busy = true;
        bag.after(function () { busy = false; aiTurn(); }, 450);
      }
    }

    gameCleanup = function () { bag.clear(); };
    gameLobby('pets', 'Лиса и гончие', 'Гончие идут только по диагонали вниз и ловят лису. Лиса ходит в любую сторону, чтобы дойти до верхнего края.', 'Играть', begin, {
      modes: [{ id: 'hounds', label: 'За гончих' }, { id: 'fox', label: 'За лису' }],
      current: role,
      onMode: function (m) { role = m; }
    });
  }

  /* ============================================================
     12. Линии 98 (9x9 Color Lines)
     ============================================================ */
  function startLines98() {
    ensureStyles();
    var bag = timerBag();
    var N = 9, bd, next3, score, sel, over;
    var COLS = ['#ef4444','#3b82f6','#22c55e','#f59e0b','#a855f7','#06b6d4'];
    var SYMS = ['●','◆','▲','■','★','✦'];

    function emptyCells() {
      var out = [];
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) if (!bd[r][c]) out.push([r, c]);
      return out;
    }
    function rollNext() { next3 = [1 + rnd(6), 1 + rnd(6), 1 + rnd(6)]; }
    function hasPath(sr, sc, tr, tc) {
      var vis = {}, q = [[sr, sc]]; vis[sr + ',' + sc] = true;
      var ds = [[-1,0],[1,0],[0,-1],[0,1]];
      while (q.length) {
        var cur = q.shift();
        if (cur[0] === tr && cur[1] === tc) return true;
        for (var i = 0; i < 4; i++) {
          var nr = cur[0] + ds[i][0], nc = cur[1] + ds[i][1];
          if (inB(nr, nc, N, N) && !bd[nr][nc] && !vis[nr + ',' + nc]) {
            vis[nr + ',' + nc] = true; q.push([nr, nc]);
          }
        }
      }
      return false;
    }
    function clearLines() {
      var rem = {}, ds = [[0,1],[1,0],[1,1],[1,-1]];
      for (var r = 0; r < N; r++) {
        for (var c = 0; c < N; c++) {
          var col = bd[r][c];
          if (!col) continue;
          for (var d = 0; d < 4; d++) {
            var line = [[r, c]], nr = r + ds[d][0], nc = c + ds[d][1];
            while (inB(nr, nc, N, N) && bd[nr][nc] === col) {
              line.push([nr, nc]); nr += ds[d][0]; nc += ds[d][1];
            }
            if (line.length >= 5) line.forEach(function (p) { rem[p[0] + ',' + p[1]] = true; });
          }
        }
      }
      var keys = Object.keys(rem);
      if (keys.length) {
        keys.forEach(function (k) { var rc = k.split(','); bd[+rc[0]][+rc[1]] = 0; });
        score += 10 + Math.max(0, keys.length - 5) * 4;
        return keys.length;
      }
      return 0;
    }
    function spawn(cols) {
      var em = emptyCells(); shuffleArr(em);
      var cnt = Math.min(cols.length, em.length);
      for (var i = 0; i < cnt; i++) bd[em[i][0]][em[i][1]] = cols[i];
      clearLines();
      if (!emptyCells().length) {
        over = true;
        bag.after(function () {
          gameFinish({
            icon: 'circle', score: score, numScore: score, won: score >= 40, unit: 'очк',
            rank: score >= 350 ? 'легенда' : score >= 150 ? 'отлично' : score >= 40 ? 'хорошо' : 'начало',
            stats: 'Поле заполнено', share: 'Линии 98: ' + score + ' очк.', again: begin
          });
        }, 650);
      }
    }
    function ballHtml(v) {
      return '<span class="pb-ball" style="background:' + COLS[v - 1] + '">' + SYMS[v - 1] + '</span>';
    }
    function render(note) {
      var html = '';
      for (var r = 0; r < N; r++) {
        for (var c = 0; c < N; c++) {
          var v = bd[r][c];
          var cls = 'pb-sq' + ((r + c) % 2 ? ' dk' : '') + (sel && sel[0] === r && sel[1] === c ? ' sel' : '');
          html += '<button type="button" class="' + cls + '" data-r="' + r + '" data-c="' + c + '">' + (v ? ballHtml(v) : '') + '</button>';
        }
      }
      var nx = next3.map(ballHtml).join('');
      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span>Очки: <b>' + score + '</b></span><div class="pb-next3"><span>Далее:</span>' + nx + '</div></div>' +
          '<div class="pb-grid" style="grid-template-columns:repeat(9,1fr)">' + html + '</div>' +
          '<div class="pk-note">' + escHtml(note || 'Собери 5+ одного цвета в ряд (без появления новых шаров)') + '</div>' +
          '<div class="mini-actions"><button type="button" class="mini-act" id="lnNew">Заново</button></div>' +
        '</div>';
      $('#lnNew').onclick = function () { sfx('tap'); begin(); };
      $$('.pb-sq', gameBody).forEach(function (el) {
        el.onclick = function () {
          if (over) return;
          var r = +el.dataset.r, c = +el.dataset.c;
          if (bd[r][c]) { sel = (sel && sel[0] === r && sel[1] === c) ? null : [r, c]; sfx('tap'); render(); return; }
          if (sel) {
            if (!hasPath(sel[0], sel[1], r, c)) { sfx('bad'); render('Путь закрыт!'); return; }
            bd[r][c] = bd[sel[0]][sel[1]]; bd[sel[0]][sel[1]] = 0; sel = null;
            var cleared = clearLines();
            if (cleared) { haptic(14); sfx('clear'); render('Линия! +' + (10 + Math.max(0, cleared - 5) * 4)); }
            else { haptic(4); sfx('tap'); spawn(next3); rollNext(); render(); }
          }
        };
      });
    }
    function begin() {
      bag.clear(); bd = [];
      for (var r = 0; r < N; r++) bd.push(new Array(N).fill(0));
      score = 0; sel = null; over = false;
      spawn([1 + rnd(6), 1 + rnd(6), 1 + rnd(6), 1 + rnd(6), 1 + rnd(6)]);
      rollNext();
      render();
    }

    gameCleanup = function () { bag.clear(); };
    gameLobby('circle', 'Линии 98', 'Ставь 5 или более шаров одного цвета в линию (гор., верт., диаг.). Свободный ход только по открытому пути.', 'Играть', begin);
  }

  /* ============================================================
     13. Халма (6x6 Halma Jump Race)
     ============================================================ */
  function startHalma() {
    ensureStyles();
    var bag = timerBag();
    var N = 6, bd, sel, targets, turn, busy, over;
    var GOAL1 = [[0,5],[0,4],[0,3],[1,5],[1,4],[2,5]];
    var GOAL2 = [[5,0],[5,1],[5,2],[4,0],[4,1],[3,0]];

    function reachables(b, sr, sc) {
      var out = [], stepMap = {}, vis = {};
      vis[sr + ',' + sc] = true;
      var ds = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
      ds.forEach(function (d) {
        var nr = sr + d[0], nc = sc + d[1];
        if (inB(nr, nc, N, N) && !b[nr][nc]) {
          out.push({ r: nr, c: nc, jmp: false }); vis[nr + ',' + nc] = true; stepMap[nr + ',' + nc] = true;
        }
      });
      var q = [[sr, sc]];
      while (q.length) {
        var cur = q.shift();
        ds.forEach(function (d) {
          var mr = cur[0] + d[0], mc = cur[1] + d[1];
          var jr = cur[0] + 2 * d[0], jc = cur[1] + 2 * d[1];
          if (inB(jr, jc, N, N) && b[mr][mc] && !b[jr][jc] && !vis[jr + ',' + jc]) {
            vis[jr + ',' + jc] = true; out.push({ r: jr, c: jc, jmp: true }); q.push([jr, jc]);
          }
        });
      }
      return out;
    }
    function isGoal(b, p, g) { return g.every(function (rc) { return b[rc[0]][rc[1]] === p; }); }
    function evalAi(b) {
      var sc = 0;
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
        if (b[r][c] === 2) sc -= Math.max(5 - r, c) + (5 - r + c) * 0.6;
      }
      return sc;
    }
    function aiTurn() {
      if (!gameAlive || over) return;
      var best = null, bestSc = -1e9;
      for (var r = 0; r < N; r++) {
        for (var c = 0; c < N; c++) {
          if (bd[r][c] !== 2) continue;
          var rs = reachables(bd, r, c);
          for (var i = 0; i < rs.length; i++) {
            var nb = cloneGrid(bd); nb[r][c] = 0; nb[rs[i].r][rs[i].c] = 2;
            var sc = evalAi(nb) + (isGoal(nb, 2, GOAL2) ? 900 : 0) + rnd(2) * 0.1;
            if (sc > bestSc) { bestSc = sc; best = { r1: r, c1: c, r2: rs[i].r, c2: rs[i].c }; }
          }
        }
      }
      if (best) { bd[best.r1][best.c1] = 0; bd[best.r2][best.c2] = 2; sfx('tap'); }
      if (isGoal(bd, 2, GOAL2)) {
        over = true; render('ИИ занял ваш угол!');
        bag.after(function () { finishWin('checkers', false, false, 'поражение', 'ИИ перевёл все 6 фишек первым', 'Халма 6×6: поражение', begin); }, 650);
      } else { turn = 1; render(); }
    }
    function render(note) {
      var g1 = {}, g2 = {}, tMap = {};
      GOAL1.forEach(function (x) { g1[x[0] + ',' + x[1]] = true; });
      GOAL2.forEach(function (x) { g2[x[0] + ',' + x[1]] = true; });
      targets.forEach(function (t) { tMap[t.r + ',' + t.c] = t; });
      var html = '';
      for (var r = 0; r < N; r++) {
        for (var c = 0; c < N; c++) {
          var v = bd[r][c], key = r + ',' + c;
          var cls = 'pb-sq' + ((r + c) % 2 ? ' dk' : '');
          if (sel && sel[0] === r && sel[1] === c) cls += ' sel';
          var tg = tMap[key];
          if (tg) cls += tg.jmp ? ' jmp' : ' dot';
          var st = g1[key] ? 'border:1px solid color-mix(in srgb,var(--accent) 45%,transparent);' : (g2[key] ? 'border:1px solid color-mix(in srgb,var(--danger) 40%,transparent);' : '');
          html += '<button type="button" class="' + cls + '" style="' + st + '" data-r="' + r + '" data-c="' + c + '">' + (v ? '<div class="pb-disc p' + v + '"></div>' : '') + '</button>';
        }
      }
      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span class="pb-badge p1">Цель: верх-право</span><span class="pb-badge p2">ИИ: низ-лево</span></div>' +
          '<div class="pb-grid" style="grid-template-columns:repeat(6,1fr)">' + html + '</div>' +
          '<div class="pk-note">' + escHtml(note || (over ? 'Партия окончена' : (turn === 1 ? 'Шаг или цепочка прыжков в 8 направлениях' : 'Ход ИИ...'))) + '</div>' +
          '<div class="mini-actions"><button type="button" class="mini-act" id="hlNew">Заново</button></div>' +
        '</div>';
      $('#hlNew').onclick = function () { sfx('tap'); begin(); };
      $$('.pb-sq', gameBody).forEach(function (el) {
        el.onclick = function () {
          if (busy || over || turn !== 1) return;
          var r = +el.dataset.r, c = +el.dataset.c;
          var tg = tMap[r + ',' + c];
          if (tg && sel) {
            bd[sel[0]][sel[1]] = 0; bd[r][c] = 1; sel = null; targets = [];
            haptic(tg.jmp ? 10 : 5); sfx(tg.jmp ? 'good' : 'tap');
            if (isGoal(bd, 1, GOAL1)) {
              over = true; render('Все 6 фишек в доме ИИ! Победа!');
              bag.after(function () { finishWin('checkers', true, false, 'победа', 'Угол заполнен первым', 'Халма 6×6: победа', begin); }, 650);
              return;
            }
            turn = 2; busy = true; render();
            bag.after(function () { busy = false; aiTurn(); }, 360);
            return;
          }
          if (bd[r][c] === 1) { sel = [r, c]; targets = reachables(bd, r, c); sfx('tap'); render(); }
          else { sel = null; targets = []; render(); }
        };
      });
    }
    function begin() {
      bag.clear(); bd = [];
      for (var r = 0; r < N; r++) bd.push(new Array(N).fill(0));
      GOAL2.forEach(function (x) { bd[x[0]][x[1]] = 1; });
      GOAL1.forEach(function (x) { bd[x[0]][x[1]] = 2; });
      sel = null; targets = []; turn = 1; busy = false; over = false;
      render();
    }

    gameCleanup = function () { bag.clear(); };
    gameLobby('checkers', 'Халма', 'Первым переведи свои 6 шашек в противоположный угол. Разрешён шаг или серия прыжков в 8 направлениях.', 'Играть', begin);
  }

  /* ============================================================
     14. Блокус-мини (10x10 Corner-Touch Polyomino Territory)
     ============================================================ */
  function startBlokus() {
    ensureStyles();
    var bag = timerBag();
    var N = 10;
    var PIECES = [
      [[0,0]],
      [[0,0],[0,1]],
      [[0,0],[0,1],[0,2]],
      [[0,0],[1,0],[1,1]],
      [[0,0],[0,1],[0,2],[0,3]],
      [[0,0],[0,1],[1,0],[1,1]],
      [[0,0],[0,1],[0,2],[1,1]],
      [[0,0],[1,0],[2,0],[2,1]],
      [[0,1],[0,2],[1,0],[1,1]],
      [[0,1],[0,2],[1,0],[1,1],[2,1]],
      [[0,0],[1,0],[2,0],[3,0],[3,1]],
      [[0,0],[0,1],[0,2],[1,1],[2,1]]
    ];
    var bd, avail, first, passed, selIdx, rot, flip, turn, busy, over;

    function norm(cells) {
      var minR = 99, minC = 99;
      cells.forEach(function (p) { if (p[0] < minR) minR = p[0]; if (p[1] < minC) minC = p[1]; });
      var out = cells.map(function (p) { return [p[0] - minR, p[1] - minC]; });
      out.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
      return out;
    }
    function transform(cells, r, fl) {
      var out = cells.map(function (p) { return [p[0], fl ? -p[1] : p[1]]; });
      for (var i = 0; i < r % 4; i++) out = out.map(function (p) { return [p[1], -p[0]]; });
      return norm(out);
    }
    function validAt(cells, ar, ac, side) {
      var touchDiag = false, touchCorner = false;
      var startR = side === 1 ? N - 1 : 0, startC = side === 1 ? 0 : N - 1;
      for (var i = 0; i < cells.length; i++) {
        var r = ar + cells[i][0], c = ac + cells[i][1];
        if (!inB(r, c, N, N) || bd[r][c]) return false;
        if (r === startR && c === startC) touchCorner = true;
        var ort = [[-1,0],[1,0],[0,-1],[0,1]];
        for (var o = 0; o < 4; o++) {
          var nr = r + ort[o][0], nc = c + ort[o][1];
          if (inB(nr, nc, N, N) && bd[nr][nc] === side) return false;
        }
        var dgs = [[-1,-1],[-1,1],[1,-1],[1,1]];
        for (var d = 0; d < 4; d++) {
          var dr = r + dgs[d][0], dc = c + dgs[d][1];
          if (inB(dr, dc, N, N) && bd[dr][dc] === side) touchDiag = true;
        }
      }
      return first[side] ? touchCorner : touchDiag;
    }
    function sqCount(side) {
      var n = 0; for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) if (bd[r][c] === side) n++; return n;
    }
    function place(cells, ar, ac, side, idx) {
      cells.forEach(function (p) { bd[ar + p[0]][ac + p[1]] = side; });
      avail[side] = avail[side].filter(function (x) { return x !== idx; });
      first[side] = false; passed[side] = false;
    }
    function finishGame() {
      over = true;
      var s1 = sqCount(1), s2 = sqCount(2);
      render('Финал! Вы: ' + s1 + ' · ИИ: ' + s2);
      bag.after(function () {
        gameFinish({
          icon: 'block', score: s1, numScore: s1, won: s1 >= s2, unit: 'кл.',
          rank: s1 > s2 ? 'победа' : s1 === s2 ? 'ничья' : 'поражение',
          stats: 'Вы: ' + s1 + ' кл. · ИИ: ' + s2 + ' кл.',
          share: 'Блокус-мини: ' + s1 + ' vs ' + s2, again: begin
        });
      }, 650);
    }
    function aiTurn() {
      if (!gameAlive || over) return;
      var best = null, bestSc = -1e9;
      var list = avail[2].slice().sort(function (a, b) { return PIECES[b].length - PIECES[a].length; });
      for (var li = 0; li < list.length; li++) {
        var idx = list[li];
        var base = PIECES[idx];
        var seenO = {};
        for (var fl = 0; fl < 2; fl++) {
          for (var ro = 0; ro < 4; ro++) {
            var sh = transform(base, ro, fl);
            var key = JSON.stringify(sh);
            if (seenO[key]) continue;
            seenO[key] = true;
            for (var r = 0; r < N; r++) {
              for (var c = 0; c < N; c++) {
                if (!validAt(sh, r, c, 2)) continue;
                var sc = sh.length * 40 + (r - c) * 2 + rnd(4);
                if (sc > bestSc) { bestSc = sc; best = { sh: sh, r: r, c: c, idx: idx }; }
              }
            }
          }
        }
      }
      if (!best) {
        passed[2] = true;
        if (passed[1]) { finishGame(); return; }
        turn = 1; render('ИИ пасует — ваш ход'); return;
      }
      place(best.sh, best.r, best.c, 2, best.idx); sfx('tap');
      if (!avail[1].length && !avail[2].length) { finishGame(); return; }
      turn = 1; render();
    }
    function miniSvg(cells, color) {
      var mxR = 0, mxC = 0;
      cells.forEach(function (p) { if (p[0] > mxR) mxR = p[0]; if (p[1] > mxC) mxC = p[1]; });
      var w = (mxC + 1) * 9 + 4, h = (mxR + 1) * 9 + 4;
      var s = '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">';
      cells.forEach(function (p) { s += '<rect x="' + (p[1] * 9 + 2) + '" y="' + (p[0] * 9 + 2) + '" width="8" height="8" rx="1.5" fill="' + color + '"/>'; });
      return s + '</svg>';
    }
    function render(note) {
      var curSh = selIdx !== null ? transform(PIECES[selIdx], rot, flip) : null;
      var anchors = {};
      if (turn === 1 && !over && curSh) {
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) if (validAt(curSh, r, c, 1)) anchors[r + ',' + c] = true;
      }
      var html = '';
      for (var r = 0; r < N; r++) {
        for (var c = 0; c < N; c++) {
          var v = bd[r][c];
          var cls = 'pb-sq' + ((r + c) % 2 ? ' dk' : '') + (anchors[r + ',' + c] ? ' dot' : '');
          var bg = v === 1 ? 'background:var(--accent);' : (v === 2 ? 'background:var(--danger);' : '');
          var corner = (r === N - 1 && c === 0 && !v) ? 'box-shadow:inset 0 0 0 2px var(--accent);' : ((r === 0 && c === N - 1 && !v) ? 'box-shadow:inset 0 0 0 2px var(--danger);' : '');
          html += '<button type="button" class="' + cls + '" style="' + bg + corner + '" data-r="' + r + '" data-c="' + c + '"></button>';
        }
      }
      var tray = avail[1].map(function (idx) {
        var sh = idx === selIdx ? transform(PIECES[idx], rot, flip) : PIECES[idx];
        return '<button type="button" class="pb-blk-btn' + (idx === selIdx ? ' sel' : '') + '" data-pi="' + idx + '">' + miniSvg(sh, idx === selIdx ? 'var(--accent)' : 'var(--strong)') + '</button>';
      }).join('');
      var anchorCnt = Object.keys(anchors).length;
      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span class="pb-badge p1">Вы: ' + sqCount(1) + '</span><span class="pb-badge p2">ИИ: ' + sqCount(2) + '</span></div>' +
          '<div class="pb-grid" style="grid-template-columns:repeat(10,1fr);gap:1px;background:var(--border-strong);padding:1px">' + html + '</div>' +
          '<div class="mini-actions">' +
            '<button type="button" class="mini-act" id="bkRot">Поверн.</button>' +
            '<button type="button" class="mini-act" id="bkFlp">Отраз.</button>' +
            '<button type="button" class="mini-act" id="bkPass"' + (turn !== 1 || over ? ' disabled' : '') + '>Пас</button>' +
            '<button type="button" class="mini-act" id="bkNew">Заново</button>' +
          '</div>' +
          '<div class="pb-blk-tray">' + tray + '</div>' +
          '<div class="pk-note">' + escHtml(note || (over ? 'Конец игры' : (curSh ? 'Точек для левого-верхнего угла: ' + anchorCnt : 'Выбери фигуру снизу'))) + '</div>' +
        '</div>';
      $('#bkRot').onclick = function () { rot = (rot + 1) % 4; sfx('tap'); render(); };
      $('#bkFlp').onclick = function () { flip = !flip; sfx('tap'); render(); };
      $('#bkNew').onclick = function () { sfx('tap'); begin(); };
      $('#bkPass').onclick = function () {
        if (busy || over || turn !== 1) return;
        passed[1] = true;
        if (passed[2]) { finishGame(); return; }
        turn = 2; busy = true; render('Вы пасуете — ход ИИ');
        bag.after(function () { busy = false; aiTurn(); }, 400);
      };
      $$('.pb-blk-btn', gameBody).forEach(function (b) {
        b.onclick = function () { selIdx = +b.dataset.pi; rot = 0; flip = false; sfx('tap'); render(); };
      });
      $$('.pb-sq', gameBody).forEach(function (el) {
        el.onclick = function () {
          if (busy || over || turn !== 1 || !curSh) return;
          var r = +el.dataset.r, c = +el.dataset.c;
          if (!validAt(curSh, r, c, 1)) { sfx('bad'); render('Должна касаться своего угла (без общих сторон)'); return; }
          place(curSh, r, c, 1, selIdx);
          selIdx = avail[1].length ? avail[1][0] : null; rot = 0; flip = false;
          haptic(8); sfx('good');
          if (!avail[1].length && !avail[2].length) { finishGame(); return; }
          turn = 2; busy = true; render();
          bag.after(function () { busy = false; aiTurn(); }, 420);
        };
      });
    }
    function begin() {
      bag.clear(); bd = [];
      for (var r = 0; r < N; r++) bd.push(new Array(N).fill(0));
      var all = []; for (var i = 0; i < PIECES.length; i++) all.push(i);
      avail = { 1: all.slice(), 2: all.slice() };
      first = { 1: true, 2: true }; passed = { 1: false, 2: false };
      selIdx = 0; rot = 0; flip = false; turn = 1; busy = false; over = false;
      render();
    }

    gameCleanup = function () { bag.clear(); };
    gameLobby('block', 'Блокус-мини', '12 фигур на поле 10×10. Первая накрывает твой левый-нижний угол; следующие касаются своих только по диагонали.', 'Играть', begin);
  }

  /* ============================================================
     15. Го 7×7 (Atari / Capture Go with Ko & Liberty AI)
     ============================================================ */
  function startGo7() {
    ensureStyles();
    var bag = timerBag();
    var N = 7, bd, caps, prevHash, passes, turn, busy, over, lastMv;

    function hashBd(b) { return b.map(function (r) { return r.join(''); }).join('|'); }
    function getGroup(b, sr, sc) {
      var col = b[sr][sc], grp = [], libs = {}, vis = {}, q = [[sr, sc]];
      vis[sr + ',' + sc] = true;
      var ds = [[-1,0],[1,0],[0,-1],[0,1]];
      while (q.length) {
        var cur = q.shift(); grp.push(cur);
        for (var i = 0; i < 4; i++) {
          var nr = cur[0] + ds[i][0], nc = cur[1] + ds[i][1];
          if (!inB(nr, nc, N, N)) continue;
          if (!b[nr][nc]) libs[nr + ',' + nc] = true;
          else if (b[nr][nc] === col && !vis[nr + ',' + nc]) { vis[nr + ',' + nc] = true; q.push([nr, nc]); }
        }
      }
      return { grp: grp, libs: Object.keys(libs).length };
    }
    function tryPlay(b, r, c, side, koHash) {
      if (b[r][c]) return null;
      var nb = cloneGrid(b); nb[r][c] = side;
      var opp = side === 1 ? 2 : 1, taken = 0;
      var ds = [[-1,0],[1,0],[0,-1],[0,1]];
      for (var i = 0; i < 4; i++) {
        var nr = r + ds[i][0], nc = c + ds[i][1];
        if (inB(nr, nc, N, N) && nb[nr][nc] === opp) {
          var g = getGroup(nb, nr, nc);
          if (g.libs === 0) {
            g.grp.forEach(function (p) { nb[p[0]][p[1]] = 0; });
            taken += g.grp.length;
          }
        }
      }
      var myG = getGroup(nb, r, c);
      if (myG.libs === 0 && taken === 0) return null; // suicide
      var nh = hashBd(nb);
      if (koHash && nh === koHash) return null; // ko
      return { bd: nb, taken: taken, libs: myG.libs, hash: nh };
    }
    function areaScore(b) {
      var s1 = caps[1], s2 = caps[2], vis = {};
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
        if (b[r][c] === 1) s1++;
        else if (b[r][c] === 2) s2++;
        else if (!vis[r + ',' + c]) {
          var q = [[r, c]], reg = [], touch1 = false, touch2 = false;
          vis[r + ',' + c] = true;
          while (q.length) {
            var cur = q.shift(); reg.push(cur);
            [[-1,0],[1,0],[0,-1],[0,1]].forEach(function (d) {
              var nr = cur[0] + d[0], nc = cur[1] + d[1];
              if (!inB(nr, nc, N, N)) return;
              if (b[nr][nc] === 1) touch1 = true;
              else if (b[nr][nc] === 2) touch2 = true;
              else if (!vis[nr + ',' + nc]) { vis[nr + ',' + nc] = true; q.push([nr, nc]); }
            });
          }
          if (touch1 && !touch2) s1 += reg.length;
          else if (touch2 && !touch1) s2 += reg.length;
        }
      }
      return [s1, s2];
    }
    function finishGame(reason) {
      over = true;
      var sc = areaScore(bd);
      var won = caps[1] >= 5 || (caps[2] < 5 && sc[0] > sc[1]);
      var draw = caps[1] < 5 && caps[2] < 5 && sc[0] === sc[1];
      render(reason);
      bag.after(function () {
        finishWin('gomoku', won, draw, draw ? 'ничья' : (won ? 'победа' : 'поражение'),
          'Пленники: ' + caps[1] + ':' + caps[2] + ' · очки: ' + sc[0] + ':' + sc[1],
          'Го 7×7: пленники ' + caps[1] + ':' + caps[2], begin);
      }, 650);
    }
    function aiTurn() {
      if (!gameAlive || over) return;
      var curH = hashBd(bd), best = null, bestSc = -1e9;
      for (var r = 0; r < N; r++) {
        for (var c = 0; c < N; c++) {
          var res = tryPlay(bd, r, c, 2, prevHash);
          if (!res) continue;
          var sc = res.taken * 400 + (res.libs === 1 ? -180 : Math.min(res.libs, 4) * 18);
          // Atari / pressure on adjacent player groups
          [[-1,0],[1,0],[0,-1],[0,1]].forEach(function (d) {
            var nr = r + d[0], nc = c + d[1];
            if (inB(nr, nc, N, N) && res.bd[nr][nc] === 1) {
              var g1 = getGroup(res.bd, nr, nc);
              if (g1.libs === 1) sc += 140;
              else if (g1.libs === 2) sc += 30;
            }
          });
          // Save own group in atari?
          [[-1,0],[1,0],[0,-1],[0,1]].forEach(function (d) {
            var nr = r + d[0], nc = c + d[1];
            if (inB(nr, nc, N, N) && bd[nr][nc] === 2 && getGroup(bd, nr, nc).libs === 1 && res.libs > 1) sc += 200;
          });
          sc += (6 - Math.abs(r - 3) - Math.abs(c - 3)) * 5 + rnd(6);
          if (sc > bestSc) { bestSc = sc; best = { res: res, r: r, c: c }; }
        }
      }
      if (!best || bestSc < -120) {
        passes++;
        if (passes >= 2) { finishGame('Оба игрока спасовали'); return; }
        turn = 1; render('ИИ пасует — ваш ход'); return;
      }
      prevHash = curH; bd = best.res.bd; caps[2] += best.res.taken; lastMv = [best.r, best.c]; passes = 0;
      sfx(best.res.taken ? 'bad' : 'tap');
      if (caps[2] >= 5) { finishGame('ИИ захватил 5 камней!'); return; }
      turn = 1; render();
    }
    function render(note) {
      var S = 44, PAD = 22, W = (N - 1) * S + PAD * 2;
      var svg = '<svg class="pb-svg" viewBox="0 0 ' + W + ' ' + W + '">';
      for (var i = 0; i < N; i++) {
        var p = PAD + i * S;
        svg += '<line x1="' + PAD + '" y1="' + p + '" x2="' + (W - PAD) + '" y2="' + p + '" stroke="var(--border-strong)" stroke-width="1.4"/>';
        svg += '<line x1="' + p + '" y1="' + PAD + '" x2="' + p + '" y2="' + (W - PAD) + '" stroke="var(--border-strong)" stroke-width="1.4"/>';
      }
      [[1,1],[1,5],[3,3],[5,1],[5,5]].forEach(function (pt) {
        svg += '<circle cx="' + (PAD + pt[1] * S) + '" cy="' + (PAD + pt[0] * S) + '" r="3.2" fill="var(--muted)"/>';
      });
      for (var r = 0; r < N; r++) {
        for (var c = 0; c < N; c++) {
          var cx = PAD + c * S, cy = PAD + r * S, v = bd[r][c];
          svg += '<g class="go-n" data-r="' + r + '" data-c="' + c + '" style="cursor:pointer">';
          svg += '<circle cx="' + cx + '" cy="' + cy + '" r="20" fill="transparent"/>';
          if (v) {
            svg += '<circle cx="' + cx + '" cy="' + cy + '" r="16" fill="' + (v === 1 ? 'var(--accent)' : 'var(--danger)') + '" stroke="rgba(0,0,0,.35)" stroke-width="1.5"/>';
            if (lastMv && lastMv[0] === r && lastMv[1] === c) svg += '<circle cx="' + cx + '" cy="' + cy + '" r="5" fill="' + (v === 1 ? 'var(--on-accent)' : '#fff') + '"/>';
          }
          svg += '</g>';
        }
      }
      svg += '</svg>';
      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span class="pb-badge p1">Захват: ' + caps[1] + '/5</span><span class="pb-badge p2">ИИ: ' + caps[2] + '/5</span></div>' +
          svg +
          '<div class="pk-note">' + escHtml(note || (over ? 'Партия окончена' : (turn === 1 ? 'Окружи камни ИИ, лишив их дыханий (даме)' : 'Ход ИИ...'))) + '</div>' +
          '<div class="mini-actions"><button type="button" class="mini-act" id="goPass"' + (turn !== 1 || over ? ' disabled' : '') + '>Пас</button><button type="button" class="mini-act" id="goNew">Заново</button></div>' +
        '</div>';
      $('#goNew').onclick = function () { sfx('tap'); begin(); };
      $('#goPass').onclick = function () {
        if (busy || over || turn !== 1) return;
        passes++; sfx('tap');
        if (passes >= 2) { finishGame('Оба игрока спасовали'); return; }
        turn = 2; busy = true; render('Вы спасовали — ход ИИ');
        bag.after(function () { busy = false; aiTurn(); }, 380);
      };
      $$('.go-n', gameBody).forEach(function (g) {
        g.onclick = function () {
          if (busy || over || turn !== 1) return;
          var r = +g.dataset.r, c = +g.dataset.c;
          var curH = hashBd(bd);
          var res = tryPlay(bd, r, c, 1, prevHash);
          if (!res) { sfx('bad'); render('Самоубийство, ко или занято!'); return; }
          prevHash = curH; bd = res.bd; caps[1] += res.taken; lastMv = [r, c]; passes = 0;
          haptic(res.taken ? 14 : 5); sfx(res.taken ? 'clear' : 'tap');
          if (caps[1] >= 5) { finishGame('Вы захватили 5 камней!'); return; }
          turn = 2; busy = true; render();
          bag.after(function () { busy = false; aiTurn(); }, 380);
        };
      });
    }
    function begin() {
      bag.clear(); bd = [];
      for (var r = 0; r < N; r++) bd.push(new Array(N).fill(0));
      caps = { 1: 0, 2: 0 }; prevHash = ''; passes = 0; turn = 1; busy = false; over = false; lastMv = null;
      render();
    }

    gameCleanup = function () { bag.clear(); };
    gameLobby('gomoku', 'Го 7×7', 'Атари-Го: первый, кто захватит 5 камней соперника (окружив их без дыханий), побеждает. Запрещены самоубийство и правило ко.', 'Играть', begin);
  }

  /* ============================================================
     16. Мини-сёги (5x5 Minishogi with Promotions & Drops)
     ============================================================ */
  function startShogi5() {
    ensureStyles();
    var bag = timerBag();
    var N = 5, bd, hand, turn, sel, dropPiece, targets, busy, over;
    var NAMES = { K: 'Король', G: 'Золото', S: 'Серебро', B: 'Слон', R: 'Ладья', P: 'Пешка', '+S': '+Серебро', '+B': 'Лошадь', '+R': 'Дракон', '+P': 'Токин' };
    var VAL = { K: 20000, G: 400, S: 360, B: 600, R: 700, P: 120, '+S': 420, '+B': 800, '+R': 900, '+P': 390 };

    function baseType(t) { return t.replace('+', ''); }
    function canPromo(t) { return t === 'P' || t === 'S' || t === 'B' || t === 'R'; }
    function shDirs(t, side) {
      var fw = side === 1 ? -1 : 1;
      var gold = [[fw,-1],[fw,0],[fw,1],[0,-1],[0,1],[-fw,0]];
      if (t === 'P') return { step: [[fw,0]], slide: [] };
      if (t === 'G' || t === '+P' || t === '+S') return { step: gold, slide: [] };
      if (t === 'S') return { step: [[fw,-1],[fw,0],[fw,1],[-fw,-1],[-fw,1]], slide: [] };
      if (t === 'K') return { step: [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]], slide: [] };
      if (t === 'B') return { step: [], slide: [[-1,-1],[-1,1],[1,-1],[1,1]] };
      if (t === 'R') return { step: [], slide: [[-1,0],[1,0],[0,-1],[0,1]] };
      if (t === '+B') return { step: [[-1,0],[1,0],[0,-1],[0,1]], slide: [[-1,-1],[-1,1],[1,-1],[1,1]] };
      if (t === '+R') return { step: [[-1,-1],[-1,1],[1,-1],[1,1]], slide: [[-1,0],[1,0],[0,-1],[0,1]] };
      return { step: [], slide: [] };
    }
    function attacks(b, side) {
      var map = {};
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
        var pc = b[r][c]; if (!pc || pc.s !== side) continue;
        var df = shDirs(pc.t, side);
        df.step.forEach(function (d) {
          var nr = r + d[0], nc = c + d[1];
          if (inB(nr, nc, N, N)) map[nr + ',' + nc] = true;
        });
        df.slide.forEach(function (d) {
          var nr = r + d[0], nc = c + d[1];
          while (inB(nr, nc, N, N)) {
            map[nr + ',' + nc] = true;
            if (b[nr][nc]) break;
            nr += d[0]; nc += d[1];
          }
        });
      }
      return map;
    }
    function inCheck(b, side) {
      var att = attacks(b, side === 1 ? 2 : 1);
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
        if (b[r][c] && b[r][c].s === side && b[r][c].t === 'K') return !!att[r + ',' + c];
      }
      return true;
    }
    function applyMove(st, m) {
      var nb = st.bd.map(function (row) { return row.map(function (p) { return p ? { t: p.t, s: p.s } : null; }); });
      var nh = { 1: st.hand[1].slice(), 2: st.hand[2].slice() };
      if (m.drop) {
        nb[m.r2][m.c2] = { t: m.drop, s: m.side };
        var idx = nh[m.side].indexOf(m.drop);
        if (idx >= 0) nh[m.side].splice(idx, 1);
      } else {
        var pc = nb[m.r1][m.c1], tgt = nb[m.r2][m.c2];
        if (tgt) nh[m.side].push(baseType(tgt.t));
        var zone = m.side === 1 ? 0 : N - 1;
        var nt = (canPromo(pc.t) && (m.r1 === zone || m.r2 === zone)) ? '+' + pc.t : pc.t;
        nb[m.r1][m.c1] = null; nb[m.r2][m.c2] = { t: nt, s: m.side };
      }
      return { bd: nb, hand: nh };
    }
    function legalMoves(st, side) {
      var raw = [], b = st.bd;
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
        var pc = b[r][c]; if (!pc || pc.s !== side) continue;
        var df = shDirs(pc.t, side);
        df.step.forEach(function (d) {
          var nr = r + d[0], nc = c + d[1];
          if (inB(nr, nc, N, N) && (!b[nr][nc] || b[nr][nc].s !== side)) raw.push({ r1: r, c1: c, r2: nr, c2: nc, side: side });
        });
        df.slide.forEach(function (d) {
          var nr = r + d[0], nc = c + d[1];
          while (inB(nr, nc, N, N)) {
            if (!b[nr][nc]) raw.push({ r1: r, c1: c, r2: nr, c2: nc, side: side });
            else { if (b[nr][nc].s !== side) raw.push({ r1: r, c1: c, r2: nr, c2: nc, side: side }); break; }
            nr += d[0]; nc += d[1];
          }
        });
      }
      // Drops
      var seenD = {};
      st.hand[side].forEach(function (t) {
        if (seenD[t]) return; seenD[t] = true;
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          if (b[r][c]) continue;
          if (t === 'P') {
            if (r === (side === 1 ? 0 : N - 1)) continue; // cannot drop pawn on last rank
            var dup = false;
            for (var rr = 0; rr < N; rr++) if (b[rr][c] && b[rr][c].s === side && b[rr][c].t === 'P') dup = true;
            if (dup) continue; // nifu
          }
          raw.push({ drop: t, r2: r, c2: c, side: side });
        }
      });
      return raw.filter(function (m) {
        var nst = applyMove(st, m);
        return !inCheck(nst.bd, side);
      });
    }
    function evalSh(st) {
      var sc = 0;
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
        var p = st.bd[r][c]; if (!p) continue;
        sc += (p.s === 2 ? 1 : -1) * (VAL[p.t] || 100);
      }
      st.hand[2].forEach(function (t) { sc += (VAL[t] || 100) * 1.05; });
      st.hand[1].forEach(function (t) { sc -= (VAL[t] || 100) * 1.05; });
      return sc;
    }
    function aiTurn() {
      if (!gameAlive || over) return;
      var st = { bd: bd, hand: hand };
      var mvs = legalMoves(st, 2);
      if (!mvs.length) {
        over = true; render('Мат! У ИИ нет ходов!');
        bag.after(function () { finishWin('crown', true, false, 'мат!', 'Победа в мини-сёги', 'Мини-сёги: победа', begin); }, 650);
        return;
      }
      var best = [], bestSc = -1e9;
      for (var i = 0; i < mvs.length; i++) {
        var nst = applyMove(st, mvs[i]);
        var wMvs = legalMoves(nst, 1);
        var sc;
        if (!wMvs.length) sc = 99999;
        else {
          // 2-ply worst reply (capped for speed)
          sc = 1e9;
          for (var j = 0; j < wMvs.length; j++) {
            var nst2 = applyMove(nst, wMvs[j]);
            var v = evalSh(nst2);
            if (v < sc) sc = v;
          }
          if (inCheck(nst.bd, 1)) sc += 30;
        }
        if (sc > bestSc + 2) { bestSc = sc; best = [mvs[i]]; }
        else if (Math.abs(sc - bestSc) <= 2) best.push(mvs[i]);
      }
      var ch = best[rnd(best.length)];
      var nextSt = applyMove(st, ch);
      bd = nextSt.bd; hand = nextSt.hand; turn = 1; sfx('tap');
      if (!legalMoves({ bd: bd, hand: hand }, 1).length) {
        over = true; render('Мат! Вы проиграли.');
        bag.after(function () { finishWin('crown', false, false, 'мат', 'ИИ поставил мат', 'Мини-сёги: поражение', begin); }, 650);
        return;
      }
      render(inCheck(bd, 1) ? 'Шах вашему королю!' : '');
    }
    function render(note) {
      var tMap = {}; targets.forEach(function (m) { tMap[m.r2 + ',' + m.c2] = m; });
      var html = '';
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
        var p = bd[r][c];
        var cls = 'pb-sq' + ((r + c) % 2 ? ' dk' : '');
        if (sel && sel[0] === r && sel[1] === c) cls += ' sel';
        if (tMap[r + ',' + c]) cls += p ? ' cap' : ' dot';
        var inner = p ? '<div class="pb-sh-tile p' + p.s + (p.t.indexOf('+') === 0 ? ' promo' : '') + '">' + escHtml(p.t) + '</div>' : '';
        html += '<button type="button" class="' + cls + '" data-r="' + r + '" data-c="' + c + '">' + inner + '</button>';
      }
      var h2 = hand[2].length ? hand[2].map(function (t) { return '<span class="pb-badge p2">' + t + '</span>'; }).join(' ') : '<span style="font-size:12px;color:var(--muted)">пусто</span>';
      var h1 = hand[1].length ? hand[1].map(function (t) {
        return '<button type="button" class="pb-tray-btn' + (dropPiece === t ? ' sel' : '') + '" data-drp="' + t + '">' + t + ' (' + NAMES[t] + ')</button>';
      }).join('') : '<span style="font-size:12px;color:var(--muted)">сбитые фигуры для сброса</span>';
      var selName = sel && bd[sel[0]][sel[1]] ? NAMES[bd[sel[0]][sel[1]].t] : (dropPiece ? 'Сброс: ' + NAMES[dropPiece] : '');
      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span>Рука ИИ: ' + h2 + '</span><button type="button" class="mini-act" id="shNew">Заново</button></div>' +
          '<div class="pb-grid" style="grid-template-columns:repeat(5,1fr)">' + html + '</div>' +
          '<div class="pb-tray">' + h1 + '</div>' +
          '<div class="pk-note">' + escHtml(note || selName || (over ? 'Партия окончена' : (turn === 1 ? 'Ваш ход (K-король G-золото S-серебро B-слон R-ладья P-пешка)' : 'Ход ИИ...'))) + '</div>' +
        '</div>';
      $('#shNew').onclick = function () { sfx('tap'); begin(); };
      $$('[data-drp]', gameBody).forEach(function (b) {
        b.onclick = function () {
          if (busy || over || turn !== 1) return;
          var t = b.dataset.drp;
          sel = null; dropPiece = (dropPiece === t ? null : t);
          targets = dropPiece ? legalMoves({ bd: bd, hand: hand }, 1).filter(function (m) { return m.drop === dropPiece; }) : [];
          sfx('tap'); render();
        };
      });
      $$('.pb-sq', gameBody).forEach(function (el) {
        el.onclick = function () {
          if (busy || over || turn !== 1) return;
          var r = +el.dataset.r, c = +el.dataset.c;
          var mv = tMap[r + ',' + c];
          if (mv) {
            var nst = applyMove({ bd: bd, hand: hand }, mv);
            bd = nst.bd; hand = nst.hand; sel = null; dropPiece = null; targets = []; turn = 2;
            haptic(mv.drop ? 8 : 10); sfx('good');
            if (!legalMoves({ bd: bd, hand: hand }, 2).length) {
              over = true; render('Мат! Победа!');
              bag.after(function () { finishWin('crown', true, false, 'мат!', 'Победа в мини-сёги', 'Мини-сёги: победа', begin); }, 650);
              return;
            }
            busy = true; render(inCheck(bd, 2) ? 'Шах!' : '');
            bag.after(function () { busy = false; aiTurn(); }, 400);
            return;
          }
          if (bd[r][c] && bd[r][c].s === 1) {
            dropPiece = null; sel = [r, c];
            targets = legalMoves({ bd: bd, hand: hand }, 1).filter(function (m) { return !m.drop && m.r1 === r && m.c1 === c; });
            sfx('tap'); render();
          } else { sel = null; dropPiece = null; targets = []; render(); }
        };
      });
    }
    function begin() {
      bag.clear();
      bd = [];
      for (var r = 0; r < N; r++) bd.push([null,null,null,null,null]);
      ['R','B','S','G','K'].forEach(function (t, c) { bd[0][c] = { t: t, s: 2 }; });
      bd[1][4] = { t: 'P', s: 2 };
      ['K','G','S','B','R'].forEach(function (t, c) { bd[4][c] = { t: t, s: 1 }; });
      bd[3][0] = { t: 'P', s: 1 };
      hand = { 1: [], 2: [] };
      turn = 1; sel = null; dropPiece = null; targets = []; busy = false; over = false;
      render();
    }

    gameCleanup = function () { bag.clear(); };
    gameLobby('crown', 'Мини-сёги', 'Сёги 5×5: превращение фигур (+) в последней строке и сброс сбитых вражеских фигур из руки обратно на доску.', 'Играть', begin);
  }

  /* ============================================================
     17. Мега-крестики (9x9 Ultimate Tic-Tac-Toe)
     ============================================================ */
  function startUltimateTtt() {
    ensureStyles();
    var bag = timerBag();
    var subs, meta, active, turn, lastMv, busy, over;
    var LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];

    function winLine(arr) {
      for (var i = 0; i < 8; i++) {
        var l = LINES[i];
        if (arr[l[0]] > 0 && arr[l[0]] === arr[l[1]] && arr[l[1]] === arr[l[2]]) return arr[l[0]];
      }
      return 0;
    }
    function isFull(arr) { return arr.every(function (v) { return v !== 0; }); }
    function updateMeta(bi) {
      if (meta[bi]) return;
      var w = winLine(subs[bi]);
      if (w) meta[bi] = w;
      else if (isFull(subs[bi])) meta[bi] = -1;
    }
    function evalSubLine(arr, p) {
      var s = 0;
      for (var i = 0; i < 8; i++) {
        var l = LINES[i], cp = 0, co = 0;
        l.forEach(function (k) { if (arr[k] === p) cp++; else if (arr[k] > 0) co++; });
        if (cp === 2 && co === 0) s += 15;
        if (co === 2 && cp === 0) s -= 15;
      }
      return s;
    }
    function legalMoves() {
      var out = [];
      for (var b = 0; b < 9; b++) {
        if (meta[b]) continue;
        if (active !== -1 && active !== b) continue;
        for (var c = 0; c < 9; c++) if (!subs[b][c]) out.push([b, c]);
      }
      return out;
    }
    function checkGlobal() {
      var w = winLine(meta);
      if (w) {
        over = true; var won = w === 1;
        bag.after(function () { finishWin('ttt', won, false, won ? 'победа' : 'поражение', '3 поля в ряд!', 'Мега-крестики: ' + (won ? 'победа' : 'поражение'), begin); }, 650);
        return won ? 'Победа! 3 мини-поля в ряд!' : 'ИИ собрал 3 поля в ряд!';
      }
      if (meta.every(function (v) { return v !== 0; })) {
        over = true;
        var c1 = meta.filter(function (v) { return v === 1; }).length;
        var c2 = meta.filter(function (v) { return v === 2; }).length;
        var won = c1 > c2, draw = c1 === c2;
        bag.after(function () { finishWin('ttt', won, draw, draw ? 'ничья' : (won ? 'победа' : 'поражение'), 'Счёт полей: ' + c1 + ':' + c2, 'Мега-крестики: ' + c1 + ':' + c2, begin); }, 650);
        return draw ? 'Ничья (' + c1 + ':' + c2 + ')' : (won ? 'Победа по числу полей!' : 'ИИ взял больше полей.');
      }
      return '';
    }
    function aiTurn() {
      if (!gameAlive || over) return;
      var mvs = legalMoves(); if (!mvs.length) return;
      var best = [], bestSc = -1e9;
      mvs.forEach(function (m) {
        var b = m[0], c = m[1], sc = 0;
        subs[b][c] = 2;
        var wonB = winLine(subs[b]) === 2;
        if (wonB) {
          sc += 120;
          var oldM = meta[b]; meta[b] = 2;
          if (winLine(meta) === 2) sc += 5000;
          meta[b] = oldM;
        }
        sc += evalSubLine(subs[b], 2);
        // Check block
        subs[b][c] = 1;
        if (winLine(subs[b]) === 1) sc += 95;
        subs[b][c] = 0;
        // Center & corner bonus
        if (c === 4) sc += 10; else if (c === 0 || c === 2 || c === 6 || c === 8) sc += 5;
        if (b === 4) sc += 8;
        // Penalty for sending player to free choice or nearly-won board
        var nextB = c;
        if (meta[nextB] || (nextB === b && wonB)) sc -= 35;
        else {
          for (var cc = 0; cc < 9; cc++) {
            if (!subs[nextB][cc]) {
              subs[nextB][cc] = 1;
              if (winLine(subs[nextB]) === 1) sc -= 45;
              subs[nextB][cc] = 0;
            }
          }
        }
        sc += rnd(4);
        if (sc > bestSc) { bestSc = sc; best = [m]; }
        else if (sc === bestSc) best.push(m);
      });
      var ch = best[rnd(best.length)];
      subs[ch[0]][ch[1]] = 2; lastMv = ch; updateMeta(ch[0]);
      active = meta[ch[1]] ? -1 : ch[1];
      sfx('tap'); turn = 1;
      render(checkGlobal());
    }
    function render(note) {
      var html = '';
      for (var b = 0; b < 9; b++) {
        var isAct = !over && turn === 1 && !meta[b] && (active === -1 || active === b);
        var bCls = 'pb-uttt-sub' + (isAct ? ' act' : '') + (meta[b] === 1 ? ' won1' : meta[b] === 2 ? ' won2' : meta[b] === -1 ? ' draw' : '');
        html += '<div class="' + bCls + '">';
        for (var c = 0; c < 9; c++) {
          var v = subs[b][c];
          var cls = 'pb-uttt-c' + (v === 1 ? ' p1' : v === 2 ? ' p2' : '') + (lastMv && lastMv[0] === b && lastMv[1] === c ? ' lm' : '');
          html += '<button type="button" class="' + cls + '" data-b="' + b + '" data-c="' + c + '">' + (v === 1 ? 'X' : v === 2 ? 'O' : '') + '</button>';
        }
        html += '</div>';
      }
      var c1 = meta.filter(function (v) { return v === 1; }).length;
      var c2 = meta.filter(function (v) { return v === 2; }).length;
      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span class="pb-badge p1">X: ' + c1 + '</span><span class="pb-badge p2">O (ИИ): ' + c2 + '</span></div>' +
          '<div class="pb-uttt">' + html + '</div>' +
          '<div class="pk-note">' + escHtml(note || (over ? 'Партия окончена' : (turn === 1 ? (active === -1 ? 'Свободный ход в любом открытом поле' : 'Ход в подсвеченном мини-поле') : 'Ход ИИ...'))) + '</div>' +
          '<div class="mini-actions"><button type="button" class="mini-act" id="utNew">Заново</button></div>' +
        '</div>';
      $('#utNew').onclick = function () { sfx('tap'); begin(); };
      $$('.pb-uttt-c', gameBody).forEach(function (el) {
        el.onclick = function () {
          if (busy || over || turn !== 1) return;
          var b = +el.dataset.b, c = +el.dataset.c;
          if (meta[b] || subs[b][c]) return;
          if (active !== -1 && active !== b) return;
          subs[b][c] = 1; lastMv = [b, c]; updateMeta(b);
          active = meta[c] ? -1 : c;
          haptic(6); sfx('tap');
          var em = checkGlobal();
          if (em) { render(em); return; }
          turn = 2; busy = true; render();
          bag.after(function () { busy = false; aiTurn(); }, 340);
        };
      });
    }
    function begin() {
      bag.clear(); subs = [];
      for (var b = 0; b < 9; b++) subs.push(new Array(9).fill(0));
      meta = new Array(9).fill(0);
      active = -1; turn = 1; lastMv = null; busy = false; over = false;
      render();
    }

    gameCleanup = function () { bag.clear(); };
    gameLobby('ttt', 'Мега-крестики', '9×9: позиция хода указывает мини-поле для соперника. Выиграй 3 мини-поля в линию!', 'Играть', begin);
  }

  /* ============================================================
     18. Уголки (Russian 8x8 Ugolki)
     ============================================================ */
  function startUgolki() {
    ensureStyles();
    var bag = timerBag();
    var N = 8, bd, sel, targets, turn, busy, over;

    function reachables(b, sr, sc) {
      var out = [], vis = {}; vis[sr + ',' + sc] = true;
      var ds = [[-1,0],[1,0],[0,-1],[0,1]];
      ds.forEach(function (d) {
        var nr = sr + d[0], nc = sc + d[1];
        if (inB(nr, nc, N, N) && !b[nr][nc]) { out.push({ r: nr, c: nc, jmp: false }); vis[nr + ',' + nc] = true; }
      });
      var q = [[sr, sc]];
      while (q.length) {
        var cur = q.shift();
        ds.forEach(function (d) {
          var mr = cur[0] + d[0], mc = cur[1] + d[1];
          var jr = cur[0] + 2 * d[0], jc = cur[1] + 2 * d[1];
          if (inB(jr, jc, N, N) && b[mr][mc] && !b[jr][jc] && !vis[jr + ',' + jc]) {
            vis[jr + ',' + jc] = true; out.push({ r: jr, c: jc, jmp: true }); q.push([jr, jc]);
          }
        });
      }
      return out;
    }
    function countHome(b, p) {
      var n = 0;
      if (p === 1) { for (var r = 0; r < 3; r++) for (var c = 5; c < 8; c++) if (b[r][c] === 1) n++; }
      else { for (var r = 5; r < 8; r++) for (var c = 0; c < 3; c++) if (b[r][c] === 2) n++; }
      return n;
    }
    function evalAi(b) {
      var sc = 0;
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
        if (b[r][c] === 2) {
          var dist = Math.max(0, 5 - r) + Math.max(0, c - 2);
          var manh = (7 - r) + c;
          sc -= (dist * 1.4 + manh * 0.9);
          if (r < 3 && c >= 5) sc -= 3; // encourage vacating home
        }
      }
      return sc;
    }
    function aiTurn() {
      if (!gameAlive || over) return;
      var best = null, bestSc = -1e9;
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
        if (bd[r][c] !== 2) continue;
        var rs = reachables(bd, r, c);
        for (var i = 0; i < rs.length; i++) {
          var nb = cloneGrid(bd); nb[r][c] = 0; nb[rs[i].r][rs[i].c] = 2;
          var sc = evalAi(nb) + (countHome(nb, 2) === 9 ? 500 : 0) + rnd(2) * 0.15;
          if (sc > bestSc) { bestSc = sc; best = { r1: r, c1: c, r2: rs[i].r, c2: rs[i].c }; }
        }
      }
      if (best) { bd[best.r1][best.c1] = 0; bd[best.r2][best.c2] = 2; sfx('tap'); }
      if (countHome(bd, 2) === 9) {
        over = true; render('ИИ заполнил ваш угол!');
        bag.after(function () { finishWin('checkers', false, false, 'поражение', 'ИИ перевёл все 9 шашек', 'Уголки: поражение', begin); }, 650);
      } else { turn = 1; render(); }
    }
    function render(note) {
      var tMap = {}; targets.forEach(function (t) { tMap[t.r + ',' + t.c] = t; });
      var html = '';
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
        var v = bd[r][c], key = r + ',' + c;
        var cls = 'pb-sq' + ((r + c) % 2 ? ' dk' : '');
        if (sel && sel[0] === r && sel[1] === c) cls += ' sel';
        if (tMap[key]) cls += tMap[key].jmp ? ' jmp' : ' dot';
        var st = (r < 3 && c >= 5) ? 'background:color-mix(in srgb,var(--accent) 14%,var(--surface-2));' : ((r >= 5 && c < 3) ? 'background:color-mix(in srgb,var(--danger) 12%,var(--surface-2));' : '');
        html += '<button type="button" class="' + cls + '" style="' + st + '" data-r="' + r + '" data-c="' + c + '">' + (v ? '<div class="pb-disc p' + v + '"></div>' : '') + '</button>';
      }
      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span class="pb-badge p1">В доме: ' + countHome(bd, 1) + '/9</span><span class="pb-badge p2">ИИ: ' + countHome(bd, 2) + '/9</span></div>' +
          '<div class="pb-grid" style="grid-template-columns:repeat(8,1fr)">' + html + '</div>' +
          '<div class="pk-note">' + escHtml(note || (over ? 'Партия окончена' : (turn === 1 ? 'Шаг или цепочка прыжков по горизонтали/вертикали' : 'Ход ИИ...'))) + '</div>' +
          '<div class="mini-actions"><button type="button" class="mini-act" id="ugNew">Заново</button></div>' +
        '</div>';
      $('#ugNew').onclick = function () { sfx('tap'); begin(); };
      $$('.pb-sq', gameBody).forEach(function (el) {
        el.onclick = function () {
          if (busy || over || turn !== 1) return;
          var r = +el.dataset.r, c = +el.dataset.c;
          var tg = tMap[r + ',' + c];
          if (tg && sel) {
            bd[sel[0]][sel[1]] = 0; bd[r][c] = 1; sel = null; targets = [];
            haptic(tg.jmp ? 10 : 5); sfx(tg.jmp ? 'good' : 'tap');
            if (countHome(bd, 1) === 9) {
              over = true; render('Все 9 шашек в доме ИИ! Победа!');
              bag.after(function () { finishWin('checkers', true, false, 'победа', 'Угол заполнен первым', 'Уголки: победа', begin); }, 650);
              return;
            }
            turn = 2; busy = true; render();
            bag.after(function () { busy = false; aiTurn(); }, 340);
            return;
          }
          if (bd[r][c] === 1) { sel = [r, c]; targets = reachables(bd, r, c); sfx('tap'); render(); }
          else { sel = null; targets = []; render(); }
        };
      });
    }
    function begin() {
      bag.clear(); bd = [];
      for (var r = 0; r < N; r++) bd.push(new Array(N).fill(0));
      for (var r = 5; r < 8; r++) for (var c = 0; c < 3; c++) bd[r][c] = 1;
      for (var r = 0; r < 3; r++) for (var c = 5; c < 8; c++) bd[r][c] = 2;
      sel = null; targets = []; turn = 1; busy = false; over = false;
      render();
    }

    gameCleanup = function () { bag.clear(); };
    gameLobby('checkers', 'Уголки', 'Классические русские уголки 8×8. Прыжки только по вертикали и горизонтали, цепочки подсвечиваются. Займи дом соперника первым!', 'Играть', begin);
  }

  /* ============================================================
     19. Пенте (9x9 Pente: 5-in-a-row OR 5 captured pairs)
     ============================================================ */
  function startPente() {
    ensureStyles();
    var bag = timerBag();
    var N = 9, bd, pairs, turn, lastMv, busy, over;
    var D8 = [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]];

    function applyPente(b, r, c, side) {
      var nb = cloneGrid(b), opp = side === 1 ? 2 : 1, cap = 0;
      nb[r][c] = side;
      D8.forEach(function (d) {
        var r1 = r + d[0], c1 = c + d[1];
        var r2 = r + 2 * d[0], c2 = c + 2 * d[1];
        var r3 = r + 3 * d[0], c3 = c + 3 * d[1];
        if (inB(r3, c3, N, N) && nb[r1][c1] === opp && nb[r2][c2] === opp && nb[r3][c3] === side) {
          nb[r1][c1] = 0; nb[r2][c2] = 0; cap++;
        }
      });
      return { bd: nb, cap: cap };
    }
    function maxLine(b, r, c, side) {
      var best = 1, ds = [[0,1],[1,0],[1,1],[1,-1]];
      ds.forEach(function (d) {
        var cnt = 1;
        for (var s = -1; s <= 1; s += 2) {
          var nr = r + s * d[0], nc = c + s * d[1];
          while (inB(nr, nc, N, N) && b[nr][nc] === side) { cnt++; nr += s * d[0]; nc += s * d[1]; }
        }
        if (cnt > best) best = cnt;
      });
      return best;
    }
    function lineScore(b, r, c, side) {
      var sc = 0, ds = [[0,1],[1,0],[1,1],[1,-1]];
      ds.forEach(function (d) {
        var cnt = 1, open = 0;
        for (var s = -1; s <= 1; s += 2) {
          var nr = r + s * d[0], nc = c + s * d[1];
          while (inB(nr, nc, N, N) && b[nr][nc] === side) { cnt++; nr += s * d[0]; nc += s * d[1]; }
          if (inB(nr, nc, N, N) && !b[nr][nc]) open++;
        }
        if (cnt >= 5) sc += 50000;
        else if (cnt === 4) sc += open ? 4000 : 1200;
        else if (cnt === 3) sc += open === 2 ? 400 : (open === 1 ? 60 : 0);
        else if (cnt === 2 && open === 2) sc += 30;
      });
      return sc;
    }
    function aiTurn() {
      if (!gameAlive || over) return;
      var best = [], bestSc = -1e9;
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
        if (bd[r][c]) continue;
        var a2 = applyPente(bd, r, c, 2);
        var a1 = applyPente(bd, r, c, 1);
        var sc = lineScore(a2.bd, r, c, 2) + lineScore(a1.bd, r, c, 1) * 0.9;
        sc += a2.cap * 320 + a1.cap * 190;
        if (pairs[2] + a2.cap >= 5) sc += 50000;
        if (pairs[1] + a1.cap >= 5) sc += 25000;
        sc += (8 - Math.abs(r - 4) - Math.abs(c - 4)) * 3 + rnd(4);
        if (sc > bestSc) { bestSc = sc; best = [[r, c]]; }
        else if (sc === bestSc) best.push([r, c]);
      }
      var mv = best[rnd(best.length)];
      var res = applyPente(bd, mv[0], mv[1], 2);
      bd = res.bd; pairs[2] += res.cap; lastMv = mv;
      sfx(res.cap ? 'bad' : 'tap');
      if (maxLine(bd, mv[0], mv[1], 2) >= 5 || pairs[2] >= 5) {
        over = true; render(pairs[2] >= 5 ? 'ИИ захватил 5 пар!' : 'ИИ собрал 5 в ряд!');
        bag.after(function () { finishWin('gomoku', false, false, 'поражение', 'Захвачено пар: ' + pairs[1] + ':' + pairs[2], 'Пенте: поражение', begin); }, 650);
      } else { turn = 1; render(res.cap ? 'ИИ захватил пару!' : ''); }
    }
    function render(note) {
      var html = '';
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
        var v = bd[r][c];
        var cls = 'pb-sq' + (lastMv && lastMv[0] === r && lastMv[1] === c ? ' lm' : '');
        var inner = v ? '<div class="pb-stone p' + v + '"></div>' : '';
        html += '<button type="button" class="' + cls + '" style="border:0.5px solid var(--border)" data-r="' + r + '" data-c="' + c + '">' + inner + '</button>';
      }
      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span class="pb-badge p1">Пары: ' + pairs[1] + '/5</span><span class="pb-badge p2">ИИ: ' + pairs[2] + '/5</span></div>' +
          '<div class="pb-grid" style="grid-template-columns:repeat(9,1fr)">' + html + '</div>' +
          '<div class="pk-note">' + escHtml(note || (over ? 'Партия окончена' : (turn === 1 ? '5 в ряд ИЛИ зажми ровно 2 камня соперника (X O O X)' : 'Ход ИИ...'))) + '</div>' +
          '<div class="mini-actions"><button type="button" class="mini-act" id="pnNew">Заново</button></div>' +
        '</div>';
      $('#pnNew').onclick = function () { sfx('tap'); begin(); };
      $$('.pb-sq', gameBody).forEach(function (el) {
        el.onclick = function () {
          if (busy || over || turn !== 1) return;
          var r = +el.dataset.r, c = +el.dataset.c;
          if (bd[r][c]) return;
          var res = applyPente(bd, r, c, 1);
          bd = res.bd; pairs[1] += res.cap; lastMv = [r, c];
          haptic(res.cap ? 14 : 6); sfx(res.cap ? 'clear' : 'tap');
          if (maxLine(bd, r, c, 1) >= 5 || pairs[1] >= 5) {
            over = true; render(pairs[1] >= 5 ? '5 пар захвачено! Победа!' : '5 в ряд! Победа!');
            bag.after(function () { finishWin('gomoku', true, false, 'победа', 'Захвачено пар: ' + pairs[1] + ':' + pairs[2], 'Пенте: победа', begin); }, 650);
            return;
          }
          turn = 2; busy = true; render(res.cap ? 'Пара захвачена! +' + res.cap : '');
          bag.after(function () { busy = false; aiTurn(); }, 360);
        };
      });
    }
    function begin() {
      bag.clear(); bd = [];
      for (var r = 0; r < N; r++) bd.push(new Array(N).fill(0));
      pairs = { 1: 0, 2: 0 }; turn = 1; lastMv = null; busy = false; over = false;
      render();
    }

    gameCleanup = function () { bag.clear(); };
    gameLobby('gomoku', 'Пенте', 'На поле 9×9 собери 5 в ряд или захвати 5 пар камней соперника, зажимая ровно два вражеских камня с обеих сторон.', 'Играть', begin);
  }

  /* ============================================================
     20. Разведка (5x5 Micro-Stratego)
     ============================================================ */
  function startStratego() {
    ensureStyles();
    var bag = timerBag();
    var N = 5, bd, sel, targets, turn, busy, over, movedYet;
    var NAMES = { F: 'Флаг', B: 'Мина', '1': 'Шпион', '2': 'Скаут', '3': 'Сапёр', '4': 'Ранг 4', '5': 'Ранг 5', '7': 'Ранг 7', '9': 'Маршал' };

    function makeArmy(side) {
      var pool = ['1','2','3','4','5','7','9'];
      shuffleArr(pool);
      var bdRows = side === 1 ? [4, 3] : [0, 1];
      var back = [null, null, null, null, null], front = [null, null, null, null, null];
      var fc = 1 + rnd(3);
      back[fc] = { t: 'F', s: side, rev: false };
      // Protect flag with bombs on adjacent squares or nearby
      var bSpots = shuffleArr([0,1,2,3,4].filter(function (c) { return c !== fc; }));
      back[bSpots[0]] = { t: 'B', s: side, rev: false };
      front[fc] = { t: 'B', s: side, rev: false };
      var pi = 0;
      for (var c = 0; c < 5; c++) if (!back[c]) back[c] = { t: pool[pi++], s: side, rev: false };
      for (var c = 0; c < 5; c++) if (!front[c]) front[c] = { t: pool[pi++], s: side, rev: false };
      return [ { r: bdRows[0], row: back }, { r: bdRows[1], row: front } ];
    }
    function pieceMoves(b, r, c) {
      var p = b[r][c];
      if (!p || p.t === 'F' || p.t === 'B') return [];
      var out = [], ds = [[-1,0],[1,0],[0,-1],[0,1]];
      ds.forEach(function (d) {
        var nr = r + d[0], nc = c + d[1];
        if (p.t === '2') { // Scout slides
          while (inB(nr, nc, N, N)) {
            if (!b[nr][nc]) out.push([nr, nc]);
            else { if (b[nr][nc].s !== p.s) out.push([nr, nc]); break; }
            nr += d[0]; nc += d[1];
          }
        } else if (inB(nr, nc, N, N) && (!b[nr][nc] || b[nr][nc].s !== p.s)) {
          out.push([nr, nc]);
        }
      });
      return out;
    }
    function allMoves(b, side) {
      var out = [];
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
        if (b[r][c] && b[r][c].s === side) pieceMoves(b, r, c).forEach(function (t) { out.push({ r1: r, c1: c, r2: t[0], c2: t[1] }); });
      }
      return out;
    }
    function resolveBattle(att, def) {
      // returns: 'win', 'lose', 'tie', 'flag'
      if (def.t === 'F') return 'flag';
      if (def.t === 'B') return att.t === '3' ? 'win' : 'lose';
      if (att.t === '1' && def.t === '9') return 'win';
      var va = +att.t, vd = +def.t;
      if (va > vd) return 'win';
      if (va < vd) return 'lose';
      return 'tie';
    }
    function executeMove(m) {
      var att = bd[m.r1][m.c1], def = bd[m.r2][m.c2];
      if (!def) { bd[m.r2][m.c2] = att; bd[m.r1][m.c1] = null; return { msg: '', over: false }; }
      att.rev = true; def.rev = true;
      var out = resolveBattle(att, def);
      var msg = NAMES[att.t] + ' → ' + NAMES[def.t] + ': ';
      if (out === 'flag') {
        bd[m.r2][m.c2] = att; bd[m.r1][m.c1] = null;
        return { msg: msg + 'Флаг захвачен!', over: true, winner: att.s };
      }
      if (out === 'win') { bd[m.r2][m.c2] = att; bd[m.r1][m.c1] = null; msg += 'победил ' + NAMES[att.t]; }
      else if (out === 'lose') { bd[m.r1][m.c1] = null; msg += 'устоял ' + NAMES[def.t]; }
      else { bd[m.r1][m.c1] = null; bd[m.r2][m.c2] = null; msg += 'оба выбыли'; }
      return { msg: msg, over: false };
    }
    function finishGame(won, msg) {
      over = true; render(msg);
      bag.after(function () { finishWin('flag', won, false, won ? 'победа' : 'поражение', msg, 'Разведка 5×5: ' + (won ? 'победа' : 'поражение'), begin); }, 700);
    }
    function aiTurn() {
      if (!gameAlive || over) return;
      var mvs = allMoves(bd, 2);
      if (!mvs.length) { finishGame(true, 'У ИИ не осталось ходов!'); return; }
      var best = [], bestSc = -1e9;
      mvs.forEach(function (m) {
        var att = bd[m.r1][m.c1], def = bd[m.r2][m.c2], sc = m.r2 * 5 + rnd(6);
        if (def) {
          if (def.rev) {
            var res = resolveBattle(att, def);
            if (res === 'flag') sc += 5000;
            else if (res === 'win') sc += 150 + (def.t === 'B' ? 60 : (+def.t || 2) * 15);
            else if (res === 'lose') sc -= 200;
            else sc += 20;
          } else {
            // Probe hidden pieces with weaker units/scouts, protect Marshal
            sc += att.t === '2' ? 35 : (att.t === '9' ? -40 : 12);
          }
        }
        if (sc > bestSc) { bestSc = sc; best = [m]; }
        else if (sc === bestSc) best.push(m);
      });
      var mv = best[rnd(best.length)];
      var r = executeMove(mv);
      sfx(r.msg ? 'bad' : 'tap');
      if (r.over) { finishGame(r.winner === 1, r.msg); return; }
      if (!allMoves(bd, 1).length) { finishGame(false, 'У вас не осталось подвижных фигур!'); return; }
      turn = 1; render(r.msg);
    }
    function render(note) {
      var tMap = {}; targets.forEach(function (p) { tMap[p[0] + ',' + p[1]] = true; });
      var html = '';
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
        var p = bd[r][c];
        var cls = 'pb-sq' + ((r + c) % 2 ? ' dk' : '');
        if (sel && sel[0] === r && sel[1] === c) cls += ' sel';
        if (tMap[r + ',' + c]) cls += p ? ' cap' : ' dot';
        var inner = '';
        if (p) {
          if (p.s === 1) inner = '<div class="pb-str-pc p1">' + p.t + '<small>' + (p.t === 'F' ? 'флаг' : p.t === 'B' ? 'мина' : p.t === '1' ? 'шп.' : p.t === '2' ? 'ск.' : p.t === '3' ? 'сап.' : '') + '</small></div>';
          else if (p.rev) inner = '<div class="pb-str-pc p2 rev">' + p.t + '</div>';
          else inner = '<div class="pb-str-pc p2 hid">?</div>';
        }
        html += '<button type="button" class="' + cls + '" data-r="' + r + '" data-c="' + c + '">' + inner + '</button>';
      }
      var selP = sel ? bd[sel[0]][sel[1]] : null;
      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span class="pb-badge p1">Захвати флаг (F)</span><span class="pb-badge p2">1→9 · 3→B</span></div>' +
          '<div class="pb-grid" style="grid-template-columns:repeat(5,1fr)">' + html + '</div>' +
          '<div class="pk-note">' + escHtml(note || (selP ? NAMES[selP.t] : (over ? 'Бой завершён' : (turn === 1 ? 'Твой ход · 2-скаут скользит, F и B стоят' : 'Ход ИИ...')))) + '</div>' +
          '<div class="mini-actions">' +
            (!movedYet && !over ? '<button type="button" class="mini-act" id="stShuf">Перемешать</button>' : '') +
            '<button type="button" class="mini-act" id="stNew">Заново</button>' +
          '</div>' +
        '</div>';
      $('#stNew').onclick = function () { sfx('tap'); begin(); };
      if ($('#stShuf')) $('#stShuf').onclick = function () {
        if (busy || movedYet) return;
        makeArmy(1).forEach(function (rr) { bd[rr.r] = rr.row; });
        sfx('tap'); render('Расстановка перемешана');
      };
      $$('.pb-sq', gameBody).forEach(function (el) {
        el.onclick = function () {
          if (busy || over || turn !== 1) return;
          var r = +el.dataset.r, c = +el.dataset.c;
          if (sel && tMap[r + ',' + c]) {
            var res = executeMove({ r1: sel[0], c1: sel[1], r2: r, c2: c });
            movedYet = true; sel = null; targets = [];
            haptic(res.msg ? 14 : 6); sfx(res.msg ? 'good' : 'tap');
            if (res.over) { finishGame(res.winner === 1, res.msg); return; }
            if (!allMoves(bd, 2).length) { finishGame(true, 'У ИИ не осталось ходов!'); return; }
            turn = 2; busy = true; render(res.msg);
            bag.after(function () { busy = false; aiTurn(); }, 460);
            return;
          }
          if (bd[r][c] && bd[r][c].s === 1) {
            if (bd[r][c].t === 'F' || bd[r][c].t === 'B') { sfx('bad'); render('Флаг и мины не двигаются'); return; }
            sel = [r, c]; targets = pieceMoves(bd, r, c); sfx('tap'); render();
          } else { sel = null; targets = []; render(); }
        };
      });
    }
    function begin() {
      bag.clear(); bd = [];
      for (var r = 0; r < N; r++) bd.push([null,null,null,null,null]);
      makeArmy(2).forEach(function (rr) { bd[rr.r] = rr.row; });
      makeArmy(1).forEach(function (rr) { bd[rr.r] = rr.row; });
      sel = null; targets = []; turn = 1; busy = false; over = false; movedYet = false;
      render();
    }

    gameCleanup = function () { bag.clear(); };
    gameLobby('flag', 'Разведка', 'Микро-Стратего 5×5: найди и захвати флаг (F). Шпион (1) бьёт Маршала (9), Сапёр (3) обезвреживает мины (B), Скаут (2) бежит далеко.', 'Играть', begin);
  }

  /* ============================================================
     Register all 20 board & strategy games
     ============================================================ */
  registerGame({ id: 'chessmini', title: 'Мини-шахматы', icon: 'crown', tag: 'настолки', meta: { dir: 'win', unit: 'сер.', stars: [1, 2, 4] }, info: 'Шахматы Гарднера 5×5 против 2-ходового ИИ: полные правила легальности, превращение пешки в ферзя, шах, мат и пат.', enter: startChessMini });
  registerGame({ id: 'chessmate', title: 'Мат в 1 ход', icon: 'crown', tag: 'настолки', meta: { dir: 'high', unit: 'зад.', stars: [5, 10, 15] }, info: '16 проверенных тактических задач на доске 8×8. Найди законный мат в один ход; для победы реши минимум 8 из 15.', enter: startChessMate });
  registerGame({ id: 'mill', title: 'Мельница', icon: 'grid', tag: 'настолки', meta: { dir: 'win', unit: 'сер.', stars: [1, 2, 4] }, info: 'Классическая Мельница на 24 точках: фазы расстановки, ходов и полёта (при 3 фишках). Собери 3 в ряд и сними фишку ИИ.', enter: startMill });
  registerGame({ id: 'hex', title: 'Гекс', icon: 'gomoku', tag: 'настолки', meta: { dir: 'win', unit: 'сер.', stars: [1, 2, 4] }, info: 'Гекс 7×7: соедини верх и низ поля раньше ИИ (он идёт слева направо). ИИ строит кратчайший путь через 0-1 BFS.', enter: startHex });
  registerGame({ id: 'quoridor', title: 'Коридор', icon: 'route', tag: 'настолки', meta: { dir: 'win', unit: 'сер.', stars: [1, 2, 4] }, info: 'Коридор 7×7: дойди до противоположного края первым, ставя горизонтальные и вертикальные стены (по 6 стен). Полностью запирать соперника нельзя.', enter: startQuoridor });
  registerGame({ id: 'abalone', title: 'Толкай-шар', icon: 'circle', tag: 'настолки', meta: { dir: 'win', unit: 'сер.', stars: [1, 2, 4] }, info: 'Арена 6×6: выбирай 1 или 2 соседних шара и двигай стрелками. Два шара могут вытолкнуть шар ИИ за край. Первый к 4 побеждает.', enter: startAbalone });
  registerGame({ id: 'domino', title: 'Домино', icon: 'dice', tag: 'настолки', meta: { dir: 'win', unit: 'сер.', stars: [1, 2, 4] }, info: 'Домино до 6: добирай с базара при отсутствии хода, выбирай левый или правый край. При рыбе побеждает минимум очков.', enter: startDomino });
  registerGame({ id: 'backgammon', title: 'Нарды-блиц', icon: 'dice', tag: 'настолки', meta: { dir: 'win', unit: 'сер.', stars: [1, 2, 4] }, info: 'Быстрые нарды на 12 пунктов по 6 шашек. Дубли дают 4 хода, одиночные шашки сбиваются на бар. Выведи все 6 первым.', enter: startBackgammon });
  registerGame({ id: 'ludo', title: 'Лудо', icon: 'flag', tag: 'настолки', meta: { dir: 'win', unit: 'сер.', stars: [1, 2, 4] }, info: 'Дуэль Лудо: 24 клетки по кругу, по 4 фишки. Шестёрка выводит с базы и даёт бонус, звёзды безопасны, враги сбиваются.', enter: startLudo });
  registerGame({ id: 'mineduel', title: 'Сапёр-дуэль', icon: 'bomb', tag: 'настолки', meta: { dir: 'win', unit: 'сер.', stars: [1, 2, 4] }, info: 'Охота на мины 7×7 (15 мин). Попадание в мину даёт +1 очко и дополнительный ход. Первый, нашедший 8 мин, побеждает.', enter: startMineDuel });
  registerGame({ id: 'fox', title: 'Лиса и гончие', icon: 'pets', tag: 'настолки', meta: { dir: 'win', unit: 'сер.', stars: [1, 2, 4] }, info: 'Классика 8×8: играй за гончих (зажми лису, двигаясь вниз) или за лису (прорвись к верхнему краю) против минимакс-ИИ.', enter: startFox });
  registerGame({ id: 'lines98', title: 'Линии 98', icon: 'circle', tag: 'настолки', meta: { dir: 'high', unit: 'очк', stars: [50, 150, 350] }, info: 'Поле 9×9: двигай шары по открытому пути BFS и собирай 5+ одинаковых в ряд без появления новых. Для победы набери от 40 очков.', enter: startLines98 });
  registerGame({ id: 'halma', title: 'Халма', icon: 'checkers', tag: 'настолки', meta: { dir: 'win', unit: 'сер.', stars: [1, 2, 4] }, info: 'Гонка 6×6: переведи все 6 шашек в противоположный угол. Доступен шаг или серия прыжков в 8 направлениях.', enter: startHalma });
  registerGame({ id: 'blokus', title: 'Блокус-мини', icon: 'block', tag: 'настолки', meta: { dir: 'high', unit: 'кл.', stars: [20, 35, 50] }, info: 'Территория 10×10: 12 фигур с поворотом и отражением. Первая в углу, дальше касание своих только по диагонали. Победа по клеткам.', enter: startBlokus });
  registerGame({ id: 'go7', title: 'Го 7×7', icon: 'gomoku', tag: 'настолки', meta: { dir: 'win', unit: 'сер.', stars: [1, 2, 4] }, info: 'Атари-Го 7×7: захвати 5 камней ИИ раньше него. Проверяются дыхания групп, запрещены самоубийство и простое ко.', enter: startGo7 });
  registerGame({ id: 'shogi5', title: 'Мини-сёги', icon: 'crown', tag: 'настолки', meta: { dir: 'win', unit: 'сер.', stars: [1, 2, 4] }, info: 'Сёги 5×5 против 2-ходового ИИ: превращение фигур (+) в последнем ряду и сброс пленённых фигур из руки на пустые клетки.', enter: startShogi5 });
  registerGame({ id: 'ultimatettt', title: 'Мега-крестики', icon: 'ttt', tag: 'настолки', meta: { dir: 'win', unit: 'сер.', stars: [1, 2, 4] }, info: 'Крестики-нолики 9×9: клетка хода задаёт следующее активное мини-поле. Захвати 3 мини-поля в линию.', enter: startUltimateTtt });
  registerGame({ id: 'ugolki', title: 'Уголки', icon: 'checkers', tag: 'настолки', meta: { dir: 'win', unit: 'сер.', stars: [1, 2, 4] }, info: 'Русские уголки 8×8: по 9 шашек в домах 3×3. Разрешён шаг или серия ортогональных прыжков. Займи угол ИИ первым.', enter: startUgolki });
  registerGame({ id: 'pente', title: 'Пенте', icon: 'gomoku', tag: 'настолки', meta: { dir: 'win', unit: 'сер.', stars: [1, 2, 4] }, info: 'Пенте 9×9: выиграй линией из 5 камней или захвати 5 пар вражеских камней, фланкируя ровно два подряд.', enter: startPente });
  registerGame({ id: 'stratego', title: 'Разведка', icon: 'flag', tag: 'настолки', meta: { dir: 'win', unit: 'сер.', stars: [1, 2, 4] }, info: 'Микро-Стратего 5×5: захвати флаг (F). Шпион (1) бьёт Маршала (9), Сапёр (3) снимает мины (B), Скаут (2) ходит на любую дистанцию.', enter: startStratego });
})();
