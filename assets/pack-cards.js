/* pack-cards.js — 20 card, solitaire, dice & casino games */
(function () {
  'use strict';

  var SUITS = ['♠', '♥', '♦', '♣'];
  var SUIT_NAMES = ['пики', 'червы', 'бубны', 'трефы'];
  var RANK_MAP = { 1: 'A', 11: 'J', 12: 'Q', 13: 'K', 14: 'A' };

  function rLbl(r) {
    return RANK_MAP[r] || String(r);
  }
  function isRedCard(c) {
    return c.s === 1 || c.s === 2;
  }
  function cStr(c) {
    return rLbl(c.r) + SUITS[c.s];
  }
  function makeDeck(minR, maxR, suits) {
    var list = [];
    var sArr = suits || [0, 1, 2, 3];
    var uid = 0;
    for (var si = 0; si < sArr.length; si++) {
      for (var r = minR; r <= maxR; r++) {
        list.push({ r: r, s: sArr[si], id: uid++ });
      }
    }
    return shuffleArr(list);
  }
  function snap(obj) {
    return JSON.parse(JSON.stringify(obj));
  }
  function cBtnStyle(opts) {
    var st = [];
    if (opts.w) st.push('width:' + opts.w);
    if (opts.h) st.push('height:' + opts.h);
    if (opts.top !== undefined) st.push('top:' + opts.top + 'px');
    if (opts.left !== undefined) st.push('left:' + opts.left);
    if (opts.z !== undefined) st.push('z-index:' + opts.z);
    if (opts.pos) st.push('position:' + opts.pos);
    if (opts.op !== undefined) st.push('opacity:' + opts.op);
    if (opts.extra) st.push(opts.extra);
    return st.length ? ' style="' + st.join(';') + '"' : '';
  }
  function miniCardHtml(c, cls, attrs, styleOpts) {
    if (!c) return '<div class="sol-slot"' + (attrs || '') + cBtnStyle(styleOpts || {}) + '></div>';
    var down = !!c.down;
    var classes = 'sol-card' + (down ? ' back' : (isRedCard(c) ? ' red' : '')) + (cls ? ' ' + cls : '');
    var inner = down
      ? ''
      : '<span class="sol-c-top" style="font-size:12px;line-height:1.05">' + escHtml(rLbl(c.r)) + SUITS[c.s] + '</span>' +
        '<span class="sol-c-mid" style="font-size:16px;line-height:1">' + SUITS[c.s] + '</span>';
    return '<button type="button" class="' + classes + '"' + (attrs || '') + cBtnStyle(styleOpts || {}) +
      ' aria-label="' + (down ? 'Закрытая карта' : escHtml(cStr(c))) + '">' + inner + '</button>';
  }
  function compactFaceBtn(c, cls, attrs, styleStr) {
    var red = isRedCard(c);
    var st = 'min-width:44px;width:48px;height:66px;padding:3px;border-radius:7px;border:1px solid var(--border-strong);' +
      'background:#f8fafc;color:' + (red ? '#dc2626' : '#111827') + ';font-family:var(--mono);font-weight:700;' +
      'display:flex;flex-direction:column;justify-content:space-between;align-items:center;cursor:pointer;box-shadow:0 1px 4px rgba(0,0,0,.22);';
    if (styleStr) st += styleStr;
    return '<button type="button" class="' + (cls || '') + '"' + (attrs || '') + ' style="' + st + '" aria-label="' + escHtml(cStr(c)) + '">' +
      '<span style="font-size:13px;align-self:flex-start;line-height:1">' + escHtml(rLbl(c.r)) + SUITS[c.s] + '</span>' +
      '<span style="font-size:19px;line-height:1">' + SUITS[c.s] + '</span>' +
      '</button>';
  }
  function actBtn(id, label, disabled, cls) {
    return '<button type="button" class="mini-act' + (cls ? ' ' + cls : '') + '" id="' + id + '"' + (disabled ? ' disabled' : '') + '>' + label + '</button>';
  }
  function dieBtnHtml(val, idx, held, extraCls, disabled) {
    return '<button type="button" class="dice-btn' + (held ? ' held' : '') + (extraCls ? ' ' + extraCls : '') +
      '" data-die="' + idx + '"' + (disabled ? ' disabled' : '') + ' aria-pressed="' + (held ? 'true' : 'false') +
      '" aria-label="Кость ' + val + (held ? ', выбрана' : '') + '">' + dieSvg(val) + '</button>';
  }

  /* =====================================================================
     1. SPIDER SOLITAIRE (1 SUIT)
     ===================================================================== */
  function startSpider() {
    var bag = timerBag();
    var cols, stock, done, moves, hist, sel, hint, note;
    gameCleanup = function () { bag.clear(); };

    function saveUndo() {
      hist.push(snap({ cols: cols, stock: stock, done: done, moves: moves }));
      if (hist.length > 60) hist.shift();
    }
    function isRun(col, idx) {
      if (idx < 0 || idx >= col.length || col[idx].down) return false;
      for (var i = idx; i < col.length - 1; i++) {
        if (col[i + 1].down || col[i].r !== col[i + 1].r + 1) return false;
      }
      return true;
    }
    function flipTop(col) {
      if (col.length && col[col.length - 1].down) col[col.length - 1].down = false;
    }
    function checkComplete(ci) {
      var col = cols[ci];
      if (col.length < 13) return false;
      var start = col.length - 13;
      if (col[start].down || col[start].r !== 13) return false;
      for (var i = start; i < col.length - 1; i++) {
        if (col[i + 1].down || col[i].r !== col[i + 1].r + 1) return false;
      }
      col.splice(start, 13);
      flipTop(col);
      done++;
      sfx('clear', done);
      haptic(14);
      note = 'Серия K→A собрана (' + done + '/4)!';
      return true;
    }
    function tryMove(sc, si, dc) {
      if (sc === dc) return false;
      var src = cols[sc], dst = cols[dc];
      if (!isRun(src, si)) return false;
      var lead = src[si];
      if (dst.length && dst[dst.length - 1].r !== lead.r + 1) return false;
      saveUndo();
      var moved = src.splice(si);
      for (var i = 0; i < moved.length; i++) dst.push(moved[i]);
      flipTop(src);
      moves++;
      hint = null;
      sel = null;
      if (!checkComplete(dc)) {
        sfx('tap');
        haptic(5);
        note = 'Ход: ' + rLbl(lead.r) + '♠ → кол. ' + (dc + 1);
      }
      if (done >= 4) {
        render();
        bag.after(function () {
          gameFinish({
            icon: 'cards', score: '4/4', numScore: 1, won: true, unit: 'сер.',
            rank: 'Паук побеждён!', stats: 'ходов: ' + moves + ' · серий: 4/4',
            share: 'Limodoro · Паук (1 масть): победа за ' + moves + ' ходов',
            again: begin
          });
        }, 420);
        return true;
      }
      render();
      return true;
    }
    function smartMove(sc, si) {
      var lead = cols[sc][si];
      var matchCol = -1, emptyCol = -1;
      for (var dc = 0; dc < 8; dc++) {
        if (dc === sc) continue;
        var col = cols[dc];
        if (!col.length) {
          if (emptyCol === -1) emptyCol = dc;
        } else if (col[col.length - 1].r === lead.r + 1) {
          if (matchCol === -1 || col.length > cols[matchCol].length) matchCol = dc;
        }
      }
      if (matchCol !== -1) return tryMove(sc, si, matchCol);
      if (emptyCol !== -1 && si > 0) return tryMove(sc, si, emptyCol);
      return false;
    }
    function findHint() {
      var best = null;
      for (var sc = 0; sc < 8; sc++) {
        var col = cols[sc];
        var topRun = col.length - 1;
        while (topRun > 0 && !col[topRun - 1].down && col[topRun - 1].r === col[topRun].r + 1) topRun--;
        if (topRun < 0) continue;
        var lead = col[topRun];
        for (var dc = 0; dc < 8; dc++) {
          if (dc === sc) continue;
          var dst = cols[dc];
          if (dst.length && dst[dst.length - 1].r === lead.r + 1) {
            var alreadyJoined = topRun > 0 && !col[topRun - 1].down && col[topRun - 1].r === lead.r + 1;
            if (!alreadyJoined) {
              if (!best || (topRun > 0 && col[topRun - 1].down)) best = { sc: sc, si: topRun, dc: dc };
            }
          }
        }
      }
      if (best) return best;
      for (var sc2 = 0; sc2 < 8; sc2++) {
        var c2 = cols[sc2];
        var tr = c2.length - 1;
        while (tr > 0 && !c2[tr - 1].down && c2[tr - 1].r === c2[tr].r + 1) tr--;
        if (tr > 0) {
          for (var dc2 = 0; dc2 < 8; dc2++) {
            if (!cols[dc2].length) return { sc: sc2, si: tr, dc: dc2 };
          }
        }
      }
      return null;
    }
    function dealRow() {
      if (!stock.length) return;
      saveUndo();
      for (var ci = 0; ci < 8 && stock.length; ci++) {
        var c = stock.pop();
        c.down = false;
        cols[ci].push(c);
        checkComplete(ci);
      }
      sel = null;
      hint = null;
      moves++;
      sfx('good');
      haptic(8);
      if (done >= 4) {
        render();
        bag.after(function () {
          gameFinish({
            icon: 'cards', score: '4/4', numScore: 1, won: true, unit: 'сер.',
            rank: 'Паук побеждён!', stats: 'ходов: ' + moves + ' · серий: 4/4',
            share: 'Limodoro · Паук (1 масть): победа за ' + moves + ' ходов',
            again: begin
          });
        }, 420);
        return;
      }
      note = stock.length ? 'Раздан ряд. В колоде: ' + stock.length : 'Последний ряд раздан!';
      render();
    }
    function begin() {
      bag.clear();
      var deck = makeDeck(1, 13, [0, 0, 0, 0]);
      cols = [[], [], [], [], [], [], [], []];
      for (var ci = 0; ci < 8; ci++) {
        var cnt = ci < 4 ? 4 : 3;
        for (var j = 0; j < cnt; j++) {
          var card = deck.pop();
          card.down = j < cnt - 1;
          cols[ci].push(card);
        }
      }
      stock = deck;
      done = 0;
      moves = 0;
      hist = [];
      sel = null;
      hint = null;
      note = 'Выбери нисходящую серию и столбец назначения.';
      render();
    }
    function render() {
      var setsHtml = '';
      for (var s = 0; s < 4; s++) {
        setsHtml += '<span class="pk-chip" style="padding:3px 7px;font-size:12px;' +
          (s < done ? 'border-color:var(--accent);color:var(--accent)' : 'opacity:.45') + '">' +
          (s < done ? '♠✓' : '♠') + '</span>';
      }
      var maxH = 220;
      var colsHtml = cols.map(function (col, ci) {
        var y = 0;
        var openCnt = col.filter(function (x) { return !x.down; }).length;
        var openStep = openCnt > 11 ? 17 : 21;
        var inner = '';
        if (!col.length) {
          var hEmpty = hint && hint.dc === ci ? 'outline:2px dashed var(--accent);' : '';
          inner = '<button type="button" class="sol-slot" data-scol="' + ci + '" style="height:56px;width:100%;' + hEmpty + '" aria-label="Пустой столбец ' + (ci + 1) + '">·</button>';
          y = 56;
        } else {
          for (var i = 0; i < col.length; i++) {
            var c = col[i];
            var isSel = sel && sel.c === ci && i >= sel.i;
            var isHintSrc = hint && hint.sc === ci && i >= hint.si;
            var isHintDst = hint && hint.dc === ci && i === col.length - 1;
            var extra = '';
            if (isHintSrc) extra += 'outline:2px solid var(--ok);';
            if (isHintDst) extra += 'outline:2px dashed var(--accent);';
            inner += miniCardHtml(
              c,
              isSel ? 'sel' : '',
              ' data-scol="' + ci + '" data-si="' + i + '"',
              { pos: 'absolute', left: '0', w: '100%', h: '52px', top: y, z: i + 1, extra: 'padding:2px;' + extra }
            );
            y += c.down ? 8 : openStep;
          }
          y += 40;
        }
        if (y > maxH) maxH = y;
        return '<div class="sol-col" style="min-height:' + y + 'px">' + inner + '</div>';
      }).join('');

      gameBody.innerHTML =
        '<div class="pk-wrap" style="max-width:392px;gap:8px">' +
          '<div class="pk-hud"><span>Собрано: <b>' + done + '/4</b></span><span>Ходы: <b>' + moves + '</b></span><span>Колода: <b>' + Math.floor(stock.length / 8) + '</b></span></div>' +
          '<div class="pk-row" style="justify-content:space-between">' +
            '<div style="display:flex;gap:4px">' + setsHtml + '</div>' +
            '<button type="button" class="mini-act" id="spDeal"' + (stock.length ? '' : ' disabled') + '>Раздать ряд (' + stock.length + ')</button>' +
          '</div>' +
          '<div style="display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:2px;width:100%;min-height:' + Math.min(maxH, 420) + 'px;align-items:start">' + colsHtml + '</div>' +
          '<div class="pk-note">' + escHtml(note) + '</div>' +
          '<div class="mini-actions">' +
            actBtn('spUndo', (ICONS.undo || '') + 'Назад', !hist.length) +
            actBtn('spHint', (ICONS.hint || '') + 'Подсказка', false) +
            actBtn('spNew', 'Заново', false) +
            actBtn('spGive', 'Сдаться', false) +
          '</div>' +
        '</div>';

      $$('[data-scol]', gameBody).forEach(function (el) {
        el.onclick = function () {
          var ci = parseInt(el.dataset.scol, 10);
          var hasSi = el.dataset.si !== undefined;
          var si = hasSi ? parseInt(el.dataset.si, 10) : -1;
          if (sel) {
            if (sel.c === ci && (!hasSi || si === sel.i)) {
              if (!smartMove(sel.c, sel.i)) { sel = null; note = 'Для этой серии нет авто-хода.'; sfx('bad'); render(); }
              return;
            }
            if (tryMove(sel.c, sel.i, ci)) return;
            if (hasSi && isRun(cols[ci], si)) {
              sel = { c: ci, i: si };
              sfx('tap');
              note = 'Выбрана серия от ' + rLbl(cols[ci][si].r) + '♠. Тап по ней — авто-ход.';
              render();
              return;
            }
            sel = null;
            sfx('bad');
            note = 'Сюда нельзя положить эту серию.';
            render();
            return;
          }
          if (hasSi && isRun(cols[ci], si)) {
            sel = { c: ci, i: si };
            sfx('tap');
            note = 'Выбрана серия от ' + rLbl(cols[ci][si].r) + '♠. Выбери цель или тапни снова.';
            render();
          } else if (hasSi && !cols[ci][si].down) {
            sfx('bad');
            note = 'Подвигать можно только непрерывную убывающую серию.';
            render();
          }
        };
      });
      $('#spDeal').onclick = dealRow;
      $('#spUndo').onclick = function () {
        if (!hist.length) return;
        var st = hist.pop();
        cols = st.cols; stock = st.stock; done = st.done; moves = st.moves;
        sel = null; hint = null; note = 'Ход отменён.'; sfx('tap'); render();
      };
      $('#spHint').onclick = function () {
        hint = findHint();
        if (hint) {
          note = 'Перенеси серию из кол. ' + (hint.sc + 1) + ' в кол. ' + (hint.dc + 1) + '.';
          sfx('tap');
        } else if (stock.length) {
          note = 'Хороших ходов нет — нажми «Раздать ряд».';
          sfx('tap');
        } else {
          note = 'Подсказок больше нет.';
          sfx('bad');
        }
        render();
      };
      $('#spNew').onclick = begin;
      $('#spGive').onclick = function () {
        gameFinish({
          icon: 'cards', score: done + '/4', numScore: 0, won: false, unit: 'сер.',
          rank: 'Партия завершена', stats: 'собрано серий: ' + done + '/4 · ходов: ' + moves,
          share: 'Limodoro · Паук (1 масть): ' + done + '/4 серий',
          again: begin
        });
      };
    }

    gameLobby('cards', 'Паук (1 масть)', 'Собери 4 полные серии от K до A (все пики) на 8 столбцах. Тап по серии и столбцу, двойной тап — авто-ход.', 'Играть', begin);
  }

  /* =====================================================================
     2. FREECELL MINI (32 CARDS: A..8 x 4 SUITS)
     ===================================================================== */
  function startFreecell() {
    var bag = timerBag();
    var cols, free, found, moves, hist, sel, note, autoBusy;
    gameCleanup = function () { bag.clear(); autoBusy = false; };

    function saveUndo() {
      hist.push(snap({ cols: cols, free: free, found: found, moves: moves }));
      if (hist.length > 60) hist.shift();
    }
    function isAltDescRun(col, idx) {
      if (idx < 0 || idx >= col.length) return false;
      for (var i = idx; i < col.length - 1; i++) {
        if (isRedCard(col[i]) === isRedCard(col[i + 1]) || col[i].r !== col[i + 1].r + 1) return false;
      }
      return true;
    }
    function maxSupermove(dstEmpty) {
      var ef = 0, ec = 0;
      for (var i = 0; i < 4; i++) if (!free[i]) ef++;
      for (var j = 0; j < 6; j++) if (!cols[j].length) ec++;
      if (dstEmpty && ec > 0) ec--;
      return (ef + 1) * Math.pow(2, ec);
    }
    function totalFound() {
      var t = 0;
      for (var i = 0; i < 4; i++) t += found[i].length;
      return t;
    }
    function canGoFound(c) {
      return found[c.s].length + 1 === c.r;
    }
    function getSelCards() {
      if (!sel) return null;
      if (sel.zone === 'free') return free[sel.i] ? [free[sel.i]] : null;
      if (sel.zone === 'col') return cols[sel.c].slice(sel.i);
      return null;
    }
    function popSel() {
      if (sel.zone === 'free') {
        var c = free[sel.i];
        free[sel.i] = null;
        return [c];
      }
      return cols[sel.c].splice(sel.i);
    }
    function checkWin() {
      if (totalFound() >= 32) {
        autoBusy = false;
        render();
        bag.after(function () {
          gameFinish({
            icon: 'cards', score: '32/32', numScore: 1, won: true, unit: 'сер.',
            rank: 'Свободная ячейка собрана!', stats: 'ходов: ' + moves + ' · все 4 масти до 8',
            share: 'Limodoro · Свободная ячейка: победа за ' + moves + ' ходов',
            again: begin
          });
        }, 360);
        return true;
      }
      return false;
    }
    function tryToFound() {
      var cards = getSelCards();
      if (!cards || cards.length !== 1) return false;
      var c = cards[0];
      if (!canGoFound(c)) return false;
      saveUndo();
      popSel();
      found[c.s].push(c);
      moves++;
      sel = null;
      sfx('good', c.r);
      haptic(6);
      note = cStr(c) + ' → база!';
      if (!checkWin()) render();
      return true;
    }
    function tryToFree(fi) {
      var cards = getSelCards();
      if (!cards || cards.length !== 1 || free[fi]) return false;
      saveUndo();
      popSel();
      free[fi] = cards[0];
      moves++;
      sel = null;
      sfx('tap');
      note = cStr(cards[0]) + ' → ячейка ' + (fi + 1);
      render();
      return true;
    }
    function tryToCol(dc) {
      if (sel.zone === 'col' && sel.c === dc) return false;
      var cards = getSelCards();
      if (!cards || !cards.length) return false;
      var dst = cols[dc];
      var lead = cards[0];
      if (cards.length > maxSupermove(!dst.length)) {
        note = 'Слишком длинная стопка (лимит ' + maxSupermove(!dst.length) + ').';
        return false;
      }
      if (dst.length) {
        var top = dst[dst.length - 1];
        if (isRedCard(top) === isRedCard(lead) || top.r !== lead.r + 1) return false;
      }
      saveUndo();
      popSel();
      for (var i = 0; i < cards.length; i++) dst.push(cards[i]);
      moves++;
      sel = null;
      sfx('tap');
      haptic(5);
      note = cStr(lead) + (cards.length > 1 ? ' (' + cards.length + ')' : '') + ' → кол. ' + (dc + 1);
      render();
      return true;
    }
    function smartMove() {
      if (tryToFound()) return true;
      var cards = getSelCards();
      if (!cards || !cards.length) return false;
      var lead = cards[0];
      for (var dc = 0; dc < 6; dc++) {
        if (sel.zone === 'col' && sel.c === dc) continue;
        var dst = cols[dc];
        if (dst.length && isRedCard(dst[dst.length - 1]) !== isRedCard(lead) && dst[dst.length - 1].r === lead.r + 1) {
          if (cards.length <= maxSupermove(false)) return tryToCol(dc);
        }
      }
      if (cards.length === 1) {
        for (var fi = 0; fi < 4; fi++) {
          if (!free[fi]) return tryToFree(fi);
        }
      }
      for (var ec = 0; ec < 6; ec++) {
        if (!cols[ec].length && cards.length <= maxSupermove(true)) return tryToCol(ec);
      }
      return false;
    }
    function runAutoFinish() {
      if (autoBusy) return;
      autoBusy = true;
      sel = null;
      function step() {
        if (!autoBusy || !gameAlive) return;
        for (var fi = 0; fi < 4; fi++) {
          if (free[fi] && canGoFound(free[fi])) {
            saveUndo();
            var fc = free[fi]; free[fi] = null; found[fc.s].push(fc); moves++;
            sfx('good', fc.r);
            if (!checkWin()) { render(); bag.after(step, 120); }
            return;
          }
        }
        for (var ci = 0; ci < 6; ci++) {
          var col = cols[ci];
          if (col.length && canGoFound(col[col.length - 1])) {
            saveUndo();
            var cc = col.pop(); found[cc.s].push(cc); moves++;
            sfx('good', cc.r);
            if (!checkWin()) { render(); bag.after(step, 120); }
            return;
          }
        }
        autoBusy = false;
        note = 'Авто-сборка остановлена: нет очевидных карт на базу.';
        render();
      }
      step();
    }
    function begin() {
      bag.clear();
      autoBusy = false;
      var deck = makeDeck(1, 8, [0, 1, 2, 3]);
      cols = [[], [], [], [], [], []];
      for (var i = 0; i < deck.length; i++) cols[i % 6].push(deck[i]);
      free = [null, null, null, null];
      found = [[], [], [], []];
      moves = 0;
      hist = [];
      sel = null;
      note = 'Перенеси все карты от A до 8 на базы справа. Двойной тап — авто-ход.';
      render();
    }
    function render() {
      var topHtml = '';
      for (var fi = 0; fi < 4; fi++) {
        var fc = free[fi];
        var fSel = sel && sel.zone === 'free' && sel.i === fi;
        topHtml += fc
          ? miniCardHtml(fc, fSel ? 'sel' : '', ' data-fcfree="' + fi + '"', { h: '52px', extra: 'padding:2px;' })
          : '<button type="button" class="sol-slot" data-fcfree="' + fi + '" style="height:52px;font-size:12px" aria-label="Свободная ячейка ' + (fi + 1) + '">□</button>';
      }
      for (var si = 0; si < 4; si++) {
        var topF = found[si].length ? found[si][found[si].length - 1] : null;
        var sRed = si === 1 || si === 2;
        topHtml += topF
          ? miniCardHtml(topF, '', ' data-fcfound="' + si + '"', { h: '52px', extra: 'padding:2px;border-color:var(--ok);' })
          : '<button type="button" class="sol-slot" data-fcfound="' + si + '" style="height:52px;font-size:16px;' + (sRed ? 'color:#dc2626' : '') + '" aria-label="База ' + SUIT_NAMES[si] + '">' + SUITS[si] + '</button>';
      }
      var maxH = 190;
      var colsHtml = cols.map(function (col, ci) {
        var y = 0;
        var inner = '';
        if (!col.length) {
          inner = '<button type="button" class="sol-slot" data-fccol="' + ci + '" style="height:58px;width:100%" aria-label="Пустой столбец ' + (ci + 1) + '">·</button>';
          y = 58;
        } else {
          for (var i = 0; i < col.length; i++) {
            var isSel = sel && sel.zone === 'col' && sel.c === ci && i >= sel.i;
            inner += miniCardHtml(
              col[i],
              isSel ? 'sel' : '',
              ' data-fccol="' + ci + '" data-fci="' + i + '"',
              { pos: 'absolute', left: '0', w: '100%', h: '58px', top: y, z: i + 1, extra: 'padding:3px;' }
            );
            y += 23;
          }
          y += 38;
        }
        if (y > maxH) maxH = y;
        return '<div class="sol-col" style="min-height:' + y + 'px">' + inner + '</div>';
      }).join('');

      gameBody.innerHTML =
        '<div class="pk-wrap" style="max-width:392px;gap:8px">' +
          '<div class="pk-hud"><span>База: <b>' + totalFound() + '/32</b></span><span>Лимит стопки: <b>' + maxSupermove(false) + '</b></span><span>Ходы: <b>' + moves + '</b></span></div>' +
          '<div style="display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:3px;width:100%">' + topHtml + '</div>' +
          '<div style="display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px;width:100%;min-height:' + Math.min(maxH, 360) + 'px;align-items:start">' + colsHtml + '</div>' +
          '<div class="pk-note">' + escHtml(note) + '</div>' +
          '<div class="mini-actions">' +
            actBtn('fcUndo', (ICONS.undo || '') + 'Назад', !hist.length || autoBusy) +
            actBtn('fcAuto', 'Авто-сборка', autoBusy) +
            actBtn('fcNew', 'Заново', false) +
            actBtn('fcGive', 'Сдаться', false) +
          '</div>' +
        '</div>';

      $$('[data-fcfree]', gameBody).forEach(function (el) {
        el.onclick = function () {
          if (autoBusy) return;
          var fi = parseInt(el.dataset.fcfree, 10);
          if (sel) {
            if (sel.zone === 'free' && sel.i === fi) {
              if (!smartMove()) { sel = null; render(); }
              return;
            }
            if (!free[fi] && tryToFree(fi)) return;
            if (free[fi]) { sel = { zone: 'free', i: fi }; sfx('tap'); render(); return; }
            sel = null; sfx('bad'); render(); return;
          }
          if (free[fi]) { sel = { zone: 'free', i: fi }; sfx('tap'); note = 'Выбрана ' + cStr(free[fi]); render(); }
        };
      });
      $$('[data-fcfound]', gameBody).forEach(function (el) {
        el.onclick = function () {
          if (autoBusy || !sel) return;
          if (!tryToFound()) { sfx('bad'); note = 'Эта карта пока не подходит на базу.'; render(); }
        };
      });
      $$('[data-fccol]', gameBody).forEach(function (el) {
        el.onclick = function () {
          if (autoBusy) return;
          var ci = parseInt(el.dataset.fccol, 10);
          var hasI = el.dataset.fci !== undefined;
          var idx = hasI ? parseInt(el.dataset.fci, 10) : -1;
          if (sel) {
            if (sel.zone === 'col' && sel.c === ci && (!hasI || idx === sel.i)) {
              if (!smartMove()) { sel = null; note = 'Нет авто-хода для этой карты.'; sfx('bad'); render(); }
              return;
            }
            if (tryToCol(ci)) return;
            if (hasI && isAltDescRun(cols[ci], idx)) {
              sel = { zone: 'col', c: ci, i: idx }; sfx('tap');
              note = 'Выбрана стопка от ' + cStr(cols[ci][idx]);
              render();
              return;
            }
            sel = null; sfx('bad'); render(); return;
          }
          if (hasI && isAltDescRun(cols[ci], idx)) {
            sel = { zone: 'col', c: ci, i: idx }; sfx('tap');
            note = 'Выбрана стопка от ' + cStr(cols[ci][idx]) + '. Повторный тап — авто-ход.';
            render();
          } else if (hasI) {
            sfx('bad');
            note = 'Переносить можно только чередующуюся убывающую стопку.';
            render();
          }
        };
      });
      $('#fcUndo').onclick = function () {
        if (!hist.length || autoBusy) return;
        var st = hist.pop();
        cols = st.cols; free = st.free; found = st.found; moves = st.moves;
        sel = null; note = 'Ход отменён.'; sfx('tap'); render();
      };
      $('#fcAuto').onclick = runAutoFinish;
      $('#fcNew').onclick = begin;
      $('#fcGive').onclick = function () {
        autoBusy = false;
        gameFinish({
          icon: 'cards', score: totalFound() + '/32', numScore: 0, won: false, unit: 'сер.',
          rank: 'Партия завершена', stats: 'на базе: ' + totalFound() + '/32 · ходов: ' + moves,
          share: 'Limodoro · Свободная ячейка: ' + totalFound() + '/32',
          again: begin
        });
      };
    }

    gameLobby('cards', 'Свободная ячейка', 'Компактная версия (A–8, 4 масти, 6 столбцов). Переноси карты и упорядоченные стопки, используя 4 свободные ячейки.', 'Играть', begin);
  }

  /* =====================================================================
     3. PYRAMID SOLITAIRE
     ===================================================================== */
  function startPyramid() {
    var bag = timerBag();
    var pyr, stock, waste, passes, cleared, score, sel, hintPair, hist, note;
    gameCleanup = function () { bag.clear(); };

    function saveUndo() {
      hist.push(snap({ pyr: pyr, stock: stock, waste: waste, passes: passes, cleared: cleared, score: score }));
      if (hist.length > 50) hist.shift();
    }
    function isExposed(r, c) {
      if (!pyr[r][c]) return false;
      if (r === 6) return true;
      return !pyr[r + 1][c] && !pyr[r + 1][c + 1];
    }
    function listAvailable() {
      var list = [];
      for (var r = 0; r < 7; r++) {
        for (var c = 0; c <= r; c++) {
          if (isExposed(r, c)) list.push({ src: 'p', r: r, c: c, card: pyr[r][c] });
        }
      }
      if (waste.length) list.push({ src: 'w', card: waste[waste.length - 1] });
      return list;
    }
    function findPair() {
      var avail = listAvailable();
      for (var i = 0; i < avail.length; i++) {
        if (avail[i].card.r === 13) return [avail[i]];
      }
      for (var a = 0; a < avail.length; a++) {
        for (var b = a + 1; b < avail.length; b++) {
          if (avail[a].card.r + avail[b].card.r === 13) return [avail[a], avail[b]];
        }
      }
      return null;
    }
    function removeItem(it) {
      if (it.src === 'p') { pyr[it.r][it.c] = null; cleared++; }
      else waste.pop();
    }
    function finish(forced) {
      var bonus = cleared === 28 ? (100 + Math.max(0, 3 - passes) * 10) : 0;
      var total = score + bonus;
      var won = cleared >= 14;
      gameFinish({
        icon: 'cards', score: total, numScore: total, won: won, unit: 'очк',
        rank: cleared === 28 ? 'Пирамида очищена!' : (won ? 'Отличный разбор!' : 'Попробуй ещё'),
        stats: 'убрано из пирамиды: ' + cleared + '/28' + (bonus ? ' · бонус +' + bonus : ''),
        share: 'Limodoro · Пирамида: ' + total + ' очк (' + cleared + '/28)',
        again: begin
      });
    }
    function checkAutoEnd() {
      if (cleared === 28) {
        render();
        bag.after(function () { finish(false); }, 420);
        return true;
      }
      if (!stock.length && passes >= 3 && !findPair()) {
        render();
        bag.after(function () { finish(true); }, 650);
        return true;
      }
      return false;
    }
    function tapItem(it) {
      hintPair = null;
      if (it.card.r === 13) {
        saveUndo();
        removeItem(it);
        score += 10;
        sel = null;
        sfx('clear');
        haptic(8);
        note = 'Король ' + cStr(it.card) + ' убран (+10).';
        if (!checkAutoEnd()) render();
        return;
      }
      if (!sel) {
        sel = it;
        sfx('tap');
        note = 'Выбрана ' + cStr(it.card) + ' — нужна сумма 13 (ранг ' + rLbl(13 - it.card.r) + ').';
        render();
        return;
      }
      if (sel.src === it.src && sel.r === it.r && sel.c === it.c) {
        sel = null; sfx('tap'); note = 'Выбор снят.'; render(); return;
      }
      if (sel.card.r + it.card.r === 13) {
        saveUndo();
        removeItem(sel);
        removeItem(it);
        score += 20;
        sfx('good');
        haptic(8);
        note = cStr(sel.card) + ' + ' + cStr(it.card) + ' = 13 (+20)!';
        sel = null;
        if (!checkAutoEnd()) render();
        return;
      }
      sel = it;
      sfx('bad');
      note = 'Не 13. Выбрана ' + cStr(it.card) + ' — нужна карта ' + rLbl(13 - it.card.r) + '.';
      render();
    }
    function drawStock() {
      hintPair = null;
      sel = null;
      if (stock.length) {
        saveUndo();
        waste.push(stock.pop());
        sfx('tap');
        note = 'Открыта ' + cStr(waste[waste.length - 1]);
      } else if (passes < 3 && waste.length) {
        saveUndo();
        stock = waste.reverse();
        waste = [];
        passes++;
        sfx('tap');
        note = 'Колода пересдана (' + passes + '/3).';
      } else {
        sfx('bad');
        note = 'Прокрутки закончились.';
      }
      if (!checkAutoEnd()) render();
    }
    function begin() {
      bag.clear();
      var deck = makeDeck(1, 13);
      pyr = [];
      for (var r = 0; r < 7; r++) {
        var row = [];
        for (var c = 0; c <= r; c++) row.push(deck.pop());
        pyr.push(row);
      }
      stock = deck;
      waste = [];
      passes = 0;
      cleared = 0;
      score = 0;
      sel = null;
      hintPair = null;
      hist = [];
      note = 'Убирай пары открытых карт в сумме 13 (K — одним тапом).';
      render();
    }
    function isHinted(src, r, c) {
      if (!hintPair) return false;
      for (var i = 0; i < hintPair.length; i++) {
        if (hintPair[i].src === src && (src === 'w' || (hintPair[i].r === r && hintPair[i].c === c))) return true;
      }
      return false;
    }
    function render() {
      var rowsHtml = '';
      for (var r = 0; r < 7; r++) {
        var rInner = '';
        for (var c = 0; c <= r; c++) {
          var card = pyr[r][c];
          if (!card) {
            rInner += '<div style="width:calc((100% - 18px)/7);max-width:48px;height:48px;flex:0 0 auto"></div>';
          } else {
            var exp = isExposed(r, c);
            var isSel = sel && sel.src === 'p' && sel.r === r && sel.c === c;
            var h = isHinted('p', r, c);
            rInner += miniCardHtml(
              card,
              isSel ? 'sel' : '',
              ' data-pyr="' + r + ':' + c + '"' + (exp ? '' : ' disabled'),
              {
                w: 'calc((100% - 18px)/7)', h: '48px', z: r + 1,
                extra: 'max-width:48px;flex:0 0 auto;padding:2px;' +
                  (exp ? 'cursor:pointer;' : 'opacity:.68;filter:brightness(.9);cursor:default;') +
                  (h ? 'outline:2px solid var(--ok);' : '')
              }
            );
          }
        }
        rowsHtml += '<div style="display:flex;justify-content:center;gap:3px;width:100%;margin-top:' + (r === 0 ? '0' : '-20px') + '">' + rInner + '</div>';
      }
      var topW = waste.length ? waste[waste.length - 1] : null;
      var wSel = sel && sel.src === 'w';
      var wHint = isHinted('w');
      var stockHtml = stock.length
        ? '<button type="button" class="sol-card back" id="pyStock" style="width:52px;height:68px;align-items:center;justify-content:center;color:var(--strong);font-size:13px">' + stock.length + '</button>'
        : (passes < 3 && waste.length
          ? '<button type="button" class="sol-slot" id="pyStock" style="width:52px;height:68px;font-size:18px;border-color:var(--accent);color:var(--accent)">↻</button>'
          : '<div class="sol-slot" style="width:52px;height:68px">·</div>');
      var wasteHtml = topW
        ? miniCardHtml(topW, wSel ? 'sel' : '', ' id="pyWaste"', { w: '52px', h: '68px', extra: 'padding:3px;' + (wHint ? 'outline:2px solid var(--ok);' : '') })
        : '<div class="sol-slot" style="width:52px;height:68px">·</div>';

      gameBody.innerHTML =
        '<div class="pk-wrap" style="max-width:392px;gap:8px">' +
          '<div class="pk-hud"><span>Очки: <b>' + score + '</b></span><span>Убрано: <b>' + cleared + '/28</b></span><span>Круги: <b>' + passes + '/3</b></span></div>' +
          '<div style="display:flex;flex-direction:column;align-items:center;width:100%;padding:4px 0">' + rowsHtml + '</div>' +
          '<div class="pk-row" style="gap:14px;margin-top:4px">' + stockHtml + wasteHtml + '</div>' +
          '<div class="pk-note">' + escHtml(note) + '</div>' +
          '<div class="mini-actions">' +
            actBtn('pyUndo', (ICONS.undo || '') + 'Назад', !hist.length) +
            actBtn('pyHint', (ICONS.hint || '') + 'Подсказка', false) +
            actBtn('pyNew', 'Заново', false) +
            actBtn('pyEnd', 'Завершить', false) +
          '</div>' +
        '</div>';

      $$('[data-pyr]', gameBody).forEach(function (el) {
        el.onclick = function () {
          var p = el.dataset.pyr.split(':');
          var r = parseInt(p[0], 10), c = parseInt(p[1], 10);
          if (!isExposed(r, c)) return;
          tapItem({ src: 'p', r: r, c: c, card: pyr[r][c] });
        };
      });
      var stBtn = $('#pyStock');
      if (stBtn) stBtn.onclick = drawStock;
      var wsBtn = $('#pyWaste');
      if (wsBtn) wsBtn.onclick = function () { if (waste.length) tapItem({ src: 'w', card: waste[waste.length - 1] }); };
      $('#pyUndo').onclick = function () {
        if (!hist.length) return;
        var st = hist.pop();
        pyr = st.pyr; stock = st.stock; waste = st.waste; passes = st.passes; cleared = st.cleared; score = st.score;
        sel = null; hintPair = null; note = 'Ход отменён.'; sfx('tap'); render();
      };
      $('#pyHint').onclick = function () {
        hintPair = findPair();
        note = hintPair
          ? (hintPair.length === 1 ? 'Убери короля ' + cStr(hintPair[0].card) : 'Пара: ' + cStr(hintPair[0].card) + ' + ' + cStr(hintPair[1].card))
          : (stock.length || (passes < 3 && waste.length) ? 'Открой карту из колоды.' : 'Пар не осталось — можно завершить.');
        sfx(hintPair ? 'tap' : 'bad');
        render();
      };
      $('#pyNew').onclick = begin;
      $('#pyEnd').onclick = function () { finish(true); };
    }

    gameLobby('cards', 'Пирамида', 'Убирай открытые пары карт, дающих в сумме 13 (A=1, J=11, Q=12, K=13). Сброс можно использовать вместе с пирамидой.', 'Играть', begin);
  }

  /* =====================================================================
     4. TRIPEAKS SOLITAIRE
     ===================================================================== */
  function startTripeaks() {
    var bag = timerBag();
    var nodes, stock, waste, score, streak, hist, hintIdx, note;
    gameCleanup = function () { bag.clear(); };

    var LAYOUT = [];
    (function buildLayout() {
      // 3 peaks: row 0 (0..2), row 1 (3..8), row 2 (9..17), row 3 (18..27)
      var r0 = [1.5, 4.5, 7.5];
      var r1 = [1, 2, 4, 5, 7, 8];
      var r2 = [0.5, 1.5, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5, 8.5];
      var i;
      for (i = 0; i < 3; i++) LAYOUT.push({ row: 0, x: r0[i], cov: [3 + 2 * i, 3 + 2 * i + 1] });
      for (i = 0; i < 6; i++) {
        var p = Math.floor(i / 2), j = i % 2;
        LAYOUT.push({ row: 1, x: r1[i], cov: [9 + p * 3 + j, 9 + p * 3 + j + 1] });
      }
      for (i = 0; i < 9; i++) LAYOUT.push({ row: 2, x: r2[i], cov: [18 + i, 18 + i + 1] });
      for (i = 0; i < 10; i++) LAYOUT.push({ row: 3, x: i, cov: [] });
    })();

    function isOpen(i) {
      if (!nodes[i].card) return false;
      var cov = LAYOUT[i].cov;
      for (var k = 0; k < cov.length; k++) {
        if (nodes[cov[k]].card) return false;
      }
      return true;
    }
    function isAdj(a, b) {
      var d = Math.abs(a - b);
      return d === 1 || d === 12;
    }
    function peakLeft() {
      var c = 0;
      for (var i = 0; i < nodes.length; i++) if (nodes[i].card) c++;
      return c;
    }
    function findMove() {
      var top = waste[waste.length - 1];
      for (var i = 0; i < nodes.length; i++) {
        if (isOpen(i) && isAdj(nodes[i].card.r, top.r)) return i;
      }
      return -1;
    }
    function finish() {
      var left = peakLeft();
      var bonus = left === 0 ? (150 + stock.length * 15) : 0;
      var total = score + bonus;
      var won = left === 0 || total >= 150;
      gameFinish({
        icon: 'cards', score: total, numScore: total, won: won, unit: 'очк',
        rank: left === 0 ? 'Все три пика пройдены!' : (won ? 'Хорошая серия!' : 'Попробуй ещё'),
        stats: 'осталось на пиках: ' + left + '/28' + (bonus ? ' · бонус +' + bonus : ''),
        share: 'Limodoro · Три пика: ' + total + ' очк',
        again: begin
      });
    }
    function checkEnd() {
      if (peakLeft() === 0) { render(); bag.after(finish, 420); return true; }
      if (!stock.length && findMove() === -1) { render(); bag.after(finish, 700); return true; }
      return false;
    }
    function playNode(i) {
      if (!isOpen(i)) return;
      var top = waste[waste.length - 1];
      if (!isAdj(nodes[i].card.r, top.r)) {
        sfx('bad');
        note = 'Нужна карта соседнего ранга с ' + rLbl(top.r) + ' (K–A).';
        render();
        return;
      }
      hist.push(snap({ nodes: nodes, stock: stock, waste: waste, score: score, streak: streak }));
      var card = nodes[i].card;
      nodes[i].card = null;
      waste.push(card);
      streak++;
      var pts = streak * 10 + (LAYOUT[i].row === 0 ? 50 : 0);
      score += pts;
      hintIdx = -1;
      sfx('good', Math.min(streak, 8));
      haptic(6);
      note = (LAYOUT[i].row === 0 ? 'Вершина! ' : '') + 'Серия ×' + streak + ' (+' + pts + ')';
      if (!checkEnd()) render();
    }
    function draw() {
      if (!stock.length) return;
      hist.push(snap({ nodes: nodes, stock: stock, waste: waste, score: score, streak: streak }));
      waste.push(stock.pop());
      streak = 0;
      hintIdx = -1;
      sfx('tap');
      note = 'Открыта ' + cStr(waste[waste.length - 1]) + '. Серия сброшена.';
      if (!checkEnd()) render();
    }
    function begin() {
      bag.clear();
      var deck = makeDeck(1, 13);
      nodes = [];
      for (var i = 0; i < 28; i++) nodes.push({ card: deck.pop() });
      waste = [deck.pop()];
      stock = deck;
      score = 0;
      streak = 0;
      hist = [];
      hintIdx = -1;
      note = 'Снимай открытые карты ±1 ранг к верхней карте сброса (K–A).';
      render();
    }
    function render() {
      var boardHtml = '';
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        if (!n.card) continue;
        var lay = LAYOUT[i];
        var op = isOpen(i);
        var topW = waste[waste.length - 1];
        var ok = op && isAdj(n.card.r, topW.r);
        var extra = 'padding:1px 2px;font-size:12px;' +
          (ok ? 'border-color:var(--accent);box-shadow:0 0 0 1px var(--accent);' : '') +
          (hintIdx === i ? 'outline:2px solid var(--ok);transform:translateY(-2px);' : '');
        boardHtml += miniCardHtml(
          { r: n.card.r, s: n.card.s, down: !op },
          '',
          ' data-tp="' + i + '"' + (op ? '' : ' disabled'),
          { pos: 'absolute', left: (lay.x * 9.85).toFixed(2) + '%', top: lay.row * 30, w: '10.8%', h: '50px', z: lay.row + 1, extra: extra }
        );
      }
      var topW = waste[waste.length - 1];
      gameBody.innerHTML =
        '<div class="pk-wrap" style="max-width:392px;gap:8px">' +
          '<div class="pk-hud"><span>Очки: <b>' + score + '</b></span><span>Серия: <b>×' + streak + '</b></span><span>Пики: <b>' + peakLeft() + '</b></span></div>' +
          '<div style="position:relative;width:100%;height:146px;margin:2px 0">' + boardHtml + '</div>' +
          '<div class="pk-row" style="gap:16px">' +
            (stock.length
              ? '<button type="button" class="sol-card back" id="tpStock" style="width:52px;height:68px;align-items:center;justify-content:center;color:var(--strong);font-size:13px">' + stock.length + '</button>'
              : '<div class="sol-slot" style="width:52px;height:68px">0</div>') +
            miniCardHtml(topW, '', '', { w: '52px', h: '68px', extra: 'padding:3px;border-color:var(--accent);' }) +
          '</div>' +
          '<div class="pk-note">' + escHtml(note) + '</div>' +
          '<div class="mini-actions">' +
            actBtn('tpUndo', (ICONS.undo || '') + 'Назад', !hist.length) +
            actBtn('tpHint', (ICONS.hint || '') + 'Подсказка', false) +
            actBtn('tpNew', 'Заново', false) +
            actBtn('tpEnd', 'Завершить', false) +
          '</div>' +
        '</div>';

      $$('[data-tp]', gameBody).forEach(function (el) {
        el.onclick = function () { playNode(parseInt(el.dataset.tp, 10)); };
      });
      var stBtn = $('#tpStock');
      if (stBtn) stBtn.onclick = draw;
      $('#tpUndo').onclick = function () {
        if (!hist.length) return;
        var st = hist.pop();
        nodes = st.nodes; stock = st.stock; waste = st.waste; score = st.score; streak = st.streak;
        hintIdx = -1; note = 'Ход отменён.'; sfx('tap'); render();
      };
      $('#tpHint').onclick = function () {
        hintIdx = findMove();
        note = hintIdx !== -1 ? 'Подходит карта ' + cStr(nodes[hintIdx].card) : (stock.length ? 'Бери карту из колоды.' : 'Ходов больше нет.');
        sfx(hintIdx !== -1 ? 'tap' : 'bad');
        render();
      };
      $('#tpNew').onclick = begin;
      $('#tpEnd').onclick = finish;
    }

    gameLobby('cards', 'Три пика', 'Разбери 3 вершины, снимая открытые карты на ±1 ранг к верхней карте сброса (с переходом K–A). Серии умножают очки.', 'Играть', begin);
  }

  /* =====================================================================
     5. GOLF SOLITAIRE
     ===================================================================== */
  function startGolfCard() {
    var bag = timerBag();
    var mode = 'wrap';
    var cols, stock, waste, hist, hintCol, note;
    gameCleanup = function () { bag.clear(); };

    function isAdj(a, b) {
      var d = Math.abs(a - b);
      return d === 1 || (mode === 'wrap' && d === 12);
    }
    function leftCount() {
      var t = 0;
      for (var i = 0; i < 7; i++) t += cols[i].length;
      return t;
    }
    function findMove() {
      var top = waste[waste.length - 1];
      for (var ci = 0; ci < 7; ci++) {
        var col = cols[ci];
        if (col.length && isAdj(col[col.length - 1].r, top.r)) return ci;
      }
      return -1;
    }
    function finish() {
      var left = leftCount();
      var won = left <= 12;
      gameFinish({
        icon: 'cards', score: left, numScore: left, won: won, unit: 'ост.', mode: mode === 'wrap' ? 'K–A' : 'строго',
        rank: left === 0 ? 'Идеальное поле!' : (left <= 5 ? 'Отличный счёт!' : (won ? 'Зачёт пройден' : 'Много осталось')),
        stats: 'осталось карт: ' + left + '/35 · режим: ' + (mode === 'wrap' ? 'с переходом K–A' : 'строгий'),
        share: 'Limodoro · Карточный гольф: осталось ' + left,
        again: begin
      });
    }
    function checkEnd() {
      if (leftCount() === 0) { render(); bag.after(finish, 400); return true; }
      if (!stock.length && findMove() === -1) { render(); bag.after(finish, 680); return true; }
      return false;
    }
    function playCol(ci) {
      var col = cols[ci];
      if (!col.length) return;
      var card = col[col.length - 1];
      var top = waste[waste.length - 1];
      if (!isAdj(card.r, top.r)) {
        sfx('bad');
        note = 'Нужен ранг ±1 от ' + rLbl(top.r) + (mode === 'wrap' ? ' (K–A).' : ' (без перехода).');
        render();
        return;
      }
      hist.push(snap({ cols: cols, stock: stock, waste: waste }));
      waste.push(col.pop());
      hintCol = -1;
      sfx('good');
      haptic(5);
      note = 'Снята ' + cStr(card) + '. Осталось: ' + leftCount();
      if (!checkEnd()) render();
    }
    function draw() {
      if (!stock.length) return;
      hist.push(snap({ cols: cols, stock: stock, waste: waste }));
      waste.push(stock.pop());
      hintCol = -1;
      sfx('tap');
      note = 'Открыта ' + cStr(waste[waste.length - 1]);
      if (!checkEnd()) render();
    }
    function begin() {
      bag.clear();
      var deck = makeDeck(1, 13);
      cols = [[], [], [], [], [], [], []];
      for (var r = 0; r < 5; r++) {
        for (var ci = 0; ci < 7; ci++) cols[ci].push(deck.pop());
      }
      waste = [deck.pop()];
      stock = deck;
      hist = [];
      hintCol = -1;
      note = 'Убирай нижние карты столбцов ±1 ранг к сбросу. Цель: 0 карт!';
      render();
    }
    function render() {
      var maxH = 160;
      var colsHtml = cols.map(function (col, ci) {
        var inner = '';
        var y = 0;
        if (!col.length) {
          inner = '<div class="sol-slot" style="height:54px">·</div>';
        } else {
          for (var i = 0; i < col.length; i++) {
            var isTop = i === col.length - 1;
            var ok = isTop && isAdj(col[i].r, waste[waste.length - 1].r);
            var extra = 'padding:2px;' +
              (isTop ? (ok ? 'border-color:var(--accent);box-shadow:0 0 0 1px var(--accent);' : '') : 'cursor:default;') +
              (isTop && hintCol === ci ? 'outline:2px solid var(--ok);' : '');
            inner += miniCardHtml(
              col[i], '',
              isTop ? ' data-gc="' + ci + '"' : ' disabled',
              { pos: 'absolute', left: '0', w: '100%', h: '52px', top: y, z: i + 1, extra: extra }
            );
            y += 23;
          }
        }
        var h = col.length ? y + 32 : 54;
        if (h > maxH) maxH = h;
        return '<div class="sol-col" style="min-height:' + h + 'px">' + inner + '</div>';
      }).join('');

      var topW = waste[waste.length - 1];
      gameBody.innerHTML =
        '<div class="pk-wrap" style="max-width:392px;gap:8px">' +
          '<div class="pk-hud"><span>Осталось: <b>' + leftCount() + '</b></span><span>Колода: <b>' + stock.length + '</b></span><span>' + (mode === 'wrap' ? 'K–A' : 'Строго') + '</span></div>' +
          '<div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px;width:100%;min-height:' + maxH + 'px;align-items:start">' + colsHtml + '</div>' +
          '<div class="pk-row" style="gap:16px">' +
            (stock.length
              ? '<button type="button" class="sol-card back" id="gcStock" style="width:52px;height:68px;align-items:center;justify-content:center;color:var(--strong);font-size:13px">' + stock.length + '</button>'
              : '<div class="sol-slot" style="width:52px;height:68px">0</div>') +
            miniCardHtml(topW, '', '', { w: '52px', h: '68px', extra: 'padding:3px;border-color:var(--accent);' }) +
          '</div>' +
          '<div class="pk-note">' + escHtml(note) + '</div>' +
          '<div class="mini-actions">' +
            actBtn('gcUndo', (ICONS.undo || '') + 'Назад', !hist.length) +
            actBtn('gcHint', (ICONS.hint || '') + 'Подсказка', false) +
            actBtn('gcNew', 'Заново', false) +
            actBtn('gcEnd', 'Завершить', false) +
          '</div>' +
        '</div>';

      $$('[data-gc]', gameBody).forEach(function (el) {
        el.onclick = function () { playCol(parseInt(el.dataset.gc, 10)); };
      });
      var stBtn = $('#gcStock');
      if (stBtn) stBtn.onclick = draw;
      $('#gcUndo').onclick = function () {
        if (!hist.length) return;
        var st = hist.pop();
        cols = st.cols; stock = st.stock; waste = st.waste;
        hintCol = -1; note = 'Ход отменён.'; sfx('tap'); render();
      };
      $('#gcHint').onclick = function () {
        hintCol = findMove();
        note = hintCol !== -1 ? 'Сними карту из столбца ' + (hintCol + 1) + '.' : (stock.length ? 'Бери карту из колоды.' : 'Ходов нет.');
        sfx(hintCol !== -1 ? 'tap' : 'bad');
        render();
      };
      $('#gcNew').onclick = begin;
      $('#gcEnd').onclick = finish;
    }

    gameLobby('cards', 'Карточный гольф', '7 столбцов по 5 карт. Снимай нижние карты на ±1 ранг к верхней карте сброса. Чем меньше карт останется, тем лучше!', 'Играть', begin, {
      modes: [{ id: 'wrap', label: 'С переходом K–A' }, { id: 'nowrap', label: 'Строго' }],
      current: mode,
      onMode: function (m) { mode = m; }
    });
  }

  /* =====================================================================
     6. ACES UP SOLITAIRE
     ===================================================================== */
  function startAcesUp() {
    var bag = timerBag();
    var piles, stock, discarded, hist, hintP, note;
    gameCleanup = function () { bag.clear(); };

    function aVal(r) { return r === 1 ? 14 : r; }
    function canDiscard(pi) {
      var p = piles[pi];
      if (!p.length) return false;
      var c = p[p.length - 1];
      for (var j = 0; j < 4; j++) {
        if (j === pi || !piles[j].length) continue;
        var o = piles[j][piles[j].length - 1];
        if (o.s === c.s && aVal(o.r) > aVal(c.r)) return true;
      }
      return false;
    }
    function findHint() {
      for (var i = 0; i < 4; i++) if (canDiscard(i)) return i;
      var hasEmpty = piles.some(function (p) { return !p.length; });
      if (hasEmpty) {
        for (var j = 0; j < 4; j++) if (piles[j].length > 1) return j;
      }
      return -1;
    }
    function finish() {
      var won = discarded >= 24;
      gameFinish({
        icon: 'cards', score: discarded, numScore: discarded, won: won, unit: 'убр.',
        rank: discarded === 48 ? 'Остались только тузы!' : (won ? 'Хорошая партия!' : 'Попробуй ещё'),
        stats: 'убрано карт: ' + discarded + '/48',
        share: 'Limodoro · Тузы вверх: ' + discarded + '/48',
        again: begin
      });
    }
    function checkEnd() {
      if (discarded >= 48) { render(); bag.after(finish, 400); return true; }
      if (!stock.length && findHint() === -1) { render(); bag.after(finish, 750); return true; }
      return false;
    }
    function deal4() {
      if (!stock.length) return;
      hist.push(snap({ piles: piles, stock: stock, discarded: discarded }));
      for (var i = 0; i < 4 && stock.length; i++) piles[i].push(stock.pop());
      hintP = -1;
      sfx('tap');
      haptic(6);
      note = stock.length ? 'Разданы 4 карты. В колоде: ' + stock.length : 'Последняя раздача!';
      if (!checkEnd()) render();
    }
    function tapPile(pi) {
      if (!piles[pi].length) return;
      hintP = -1;
      if (canDiscard(pi)) {
        hist.push(snap({ piles: piles, stock: stock, discarded: discarded }));
        var c = piles[pi].pop();
        discarded++;
        sfx('good');
        haptic(6);
        note = 'Убрана ' + cStr(c) + ' (' + discarded + '/48).';
        if (!checkEnd()) render();
        return;
      }
      var emptyIdx = -1;
      for (var j = 0; j < 4; j++) if (!piles[j].length) { emptyIdx = j; break; }
      if (emptyIdx !== -1 && piles[pi].length > 1) {
        hist.push(snap({ piles: piles, stock: stock, discarded: discarded }));
        var mv = piles[pi].pop();
        piles[emptyIdx].push(mv);
        sfx('tap');
        note = cStr(mv) + ' → пустая стопка ' + (emptyIdx + 1) + '.';
        if (!checkEnd()) render();
        return;
      }
      sfx('bad');
      note = 'Нельзя убрать: нет более старшей карты этой же масти.';
      render();
    }
    function begin() {
      bag.clear();
      var deck = makeDeck(1, 13);
      piles = [[], [], [], []];
      for (var i = 0; i < 4; i++) piles[i].push(deck.pop());
      stock = deck;
      discarded = 0;
      hist = [];
      hintP = -1;
      note = 'Тапни карту, если в другой стопке есть старше той же масти (A — старший).';
      render();
    }
    function render() {
      var colsHtml = piles.map(function (p, pi) {
        var top = p.length ? p[p.length - 1] : null;
        var disc = canDiscard(pi);
        var inner = '';
        if (!top) {
          inner = '<div class="sol-slot" style="height:94px">·</div>';
        } else {
          var backLayers = Math.min(p.length - 1, 5);
          for (var b = 0; b < backLayers; b++) {
            inner += '<div class="sol-card back" style="position:absolute;left:0;right:0;top:' + (b * 6) + 'px;height:90px;z-index:' + (b + 1) + '"></div>';
          }
          var y = backLayers * 6;
          var extra = 'padding:5px;' +
            (disc ? 'border-color:var(--accent);box-shadow:0 0 0 1px var(--accent);' : '') +
            (hintP === pi ? 'outline:2px solid var(--ok);' : '');
          inner += miniCardHtml(top, '', ' data-au="' + pi + '"', { pos: 'absolute', left: '0', w: '100%', h: '90px', top: y, z: 10, extra: extra });
          inner += '<div style="position:absolute;left:0;right:0;top:' + (y + 94) + 'px;text-align:center;font-family:var(--mono);font-size:12px;color:var(--muted)">' + p.length + ' шт</div>';
        }
        return '<div style="position:relative;min-height:165px">' + inner + '</div>';
      }).join('');

      gameBody.innerHTML =
        '<div class="pk-wrap" style="max-width:392px;gap:10px">' +
          '<div class="pk-hud"><span>Убрано: <b>' + discarded + '/48</b></span><span>Колода: <b>' + stock.length + '</b></span></div>' +
          '<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;width:100%;margin-top:4px">' + colsHtml + '</div>' +
          '<div class="pk-row">' +
            '<button type="button" class="g-btn" id="auDeal" style="margin:0;width:100%;max-width:260px"' + (stock.length ? '' : ' disabled') + '>Раздать 4 (' + stock.length + ')</button>' +
          '</div>' +
          '<div class="pk-note">' + escHtml(note) + '</div>' +
          '<div class="mini-actions">' +
            actBtn('auUndo', (ICONS.undo || '') + 'Назад', !hist.length) +
            actBtn('auHint', (ICONS.hint || '') + 'Подсказка', false) +
            actBtn('auNew', 'Заново', false) +
            actBtn('auEnd', 'Завершить', false) +
          '</div>' +
        '</div>';

      $$('[data-au]', gameBody).forEach(function (el) {
        el.onclick = function () { tapPile(parseInt(el.dataset.au, 10)); };
      });
      $('#auDeal').onclick = deal4;
      $('#auUndo').onclick = function () {
        if (!hist.length) return;
        var st = hist.pop();
        piles = st.piles; stock = st.stock; discarded = st.discarded;
        hintP = -1; note = 'Ход отменён.'; sfx('tap'); render();
      };
      $('#auHint').onclick = function () {
        hintP = findHint();
        note = hintP !== -1 ? 'Попробуй стопку ' + (hintP + 1) + '.' : (stock.length ? 'Раздай новые 4 карты.' : 'Ходов нет.');
        sfx(hintP !== -1 ? 'tap' : 'bad');
        render();
      };
      $('#auNew').onclick = begin;
      $('#auEnd').onclick = finish;
    }

    gameLobby('cards', 'Тузы вверх', 'Убирай верхнюю карту, если в другой стопке видна карта той же масти старше (туз — самый старший). В пустую стопку можно переложить любую карту.', 'Играть', begin);
  }

  /* =====================================================================
     7. CLOCK SOLITAIRE
     ===================================================================== */
  function startClockSol() {
    var bag = timerBag();
    var piles, cur, revealed, kings, showHint, autoOn, note, done, closing;
    gameCleanup = function () { bag.clear(); autoOn = false; closing = false; };

    var HOURS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
    function finish() {
      if (done) return;
      done = true;
      closing = false;
      autoOn = false;
      bag.clear();
      var won = revealed >= 52;
      gameFinish({
        icon: 'timer', score: revealed, numScore: revealed, won: won, unit: 'откр',
        rank: won ? 'Часы сошлись! 52/52!' : 'Четвёртый король закрыл часы',
        stats: 'открыто карт: ' + revealed + '/52 · королей: ' + kings + '/4',
        share: 'Limodoro · Пасьянс Часы: ' + revealed + '/52',
        again: begin
      });
    }
    function stepPile(idx) {
      if (done || closing || !cur) return;
      var target = cur.r - 1;
      if (idx !== target) {
        sfx('bad');
        haptic(10);
        note = 'Карту ' + cStr(cur) + ' нужно класть на циферблат «' + HOURS[target] + '».';
        render();
        return;
      }
      showHint = false;
      var p = piles[target];
      p.tucked.push(cur);
      if (kings === 4 && revealed >= 52) {
        finish();
        return;
      }
      if (!p.down.length) {
        finish();
        return;
      }
      cur = p.down.pop();
      revealed++;
      if (cur.r === 13) kings++;
      sfx(cur.r === 13 ? 'bad' : 'tap');
      haptic(4);
      if (kings === 4) {
        autoOn = false;
        closing = true;
        note = revealed >= 52 ? 'Все 52 карты открыты!' : 'Четвёртый король! Часы закрыты.';
        render();
        bag.after(finish, 680);
        return;
      }
      note = 'Открыта ' + cStr(cur) + ' — положи на «' + HOURS[cur.r - 1] + '».';
      render();
    }
    function toggleAuto() {
      if (done || closing) return;
      autoOn = !autoOn;
      if (autoOn) {
        function tick() {
          if (!autoOn || done || closing || !gameAlive || !cur) return;
          stepPile(cur.r - 1);
          if (autoOn && !done && !closing) bag.after(tick, 220);
        }
        tick();
      } else {
        render();
      }
    }
    function begin() {
      bag.clear();
      autoOn = false;
      done = false;
      closing = false;
      showHint = false;
      var deck = makeDeck(1, 13);
      piles = [];
      for (var i = 0; i < 13; i++) {
        piles.push({ down: deck.splice(0, 4), tucked: [] });
      }
      cur = piles[12].down.pop();
      revealed = 1;
      kings = cur.r === 13 ? 1 : 0;
      note = 'Текущая карта: ' + cStr(cur) + '. Нажми на сектор «' + HOURS[cur.r - 1] + '».';
      render();
    }
    function render() {
      var S = 326, R = 132, cx = S / 2, cy = S / 2;
      var slotsHtml = '';
      for (var i = 0; i < 13; i++) {
        var px, py;
        if (i === 12) { px = cx; py = cy; }
        else {
          var hr = i + 1; // A=1 o'clock .. Q=12 o'clock
          var ang = (hr * 30 - 90) * Math.PI / 180;
          px = cx + R * Math.cos(ang);
          py = cy + R * Math.sin(ang);
        }
        var p = piles[i];
        var isTarget = showHint && cur && cur.r - 1 === i;
        var hasFace = p.tucked.length > 0;
        var allDone = !p.down.length && p.tucked.length === 4;
        var bg = allDone ? 'background:color-mix(in srgb,var(--ok) 22%,var(--surface));border-color:var(--ok);' :
          (p.down.length ? 'background:var(--surface-2);' : 'background:var(--surface);');
        var st = 'position:absolute;left:' + Math.round(px - 23) + 'px;top:' + Math.round(py - 23) + 'px;' +
          'width:46px;height:46px;border-radius:8px;border:1.5px solid ' + (isTarget ? 'var(--accent)' : 'var(--border-strong)') + ';' +
          bg + 'color:var(--strong);font-family:var(--mono);font-size:12px;font-weight:700;cursor:pointer;' +
          'display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.1;padding:0;' +
          (isTarget ? 'box-shadow:0 0 0 2px var(--accent);' : '');
        slotsHtml += '<button type="button" data-cl="' + i + '" style="' + st + '" aria-label="Сектор ' + HOURS[i] + '">' +
          '<span>' + HOURS[i] + '</span>' +
          '<span style="font-size:12px;color:' + (hasFace ? 'var(--accent)' : 'var(--muted)') + '">' + p.tucked.length + '/4</span>' +
          '</button>';
      }
      gameBody.innerHTML =
        '<div class="pk-wrap" style="max-width:360px;gap:8px">' +
          '<div class="pk-hud"><span>Открыто: <b>' + revealed + '/52</b></span><span>Короли: <b>' + kings + '/4</b></span></div>' +
          '<div class="pk-row" style="gap:12px;align-items:center">' +
            '<span style="font-family:var(--mono);font-size:13px;color:var(--muted)">На руках:</span>' +
            (cur ? compactFaceBtn(cur, '', '', 'cursor:default;border-color:var(--accent);width:52px;height:66px') : '') +
          '</div>' +
          '<div style="position:relative;width:' + S + 'px;height:' + S + 'px;margin:0 auto">' + slotsHtml + '</div>' +
          '<div class="pk-note">' + escHtml(note) + '</div>' +
          '<div class="mini-actions">' +
            actBtn('clHint', (ICONS.hint || '') + 'Где класть?', false) +
            actBtn('clAuto', autoOn ? 'Стоп авто' : 'Авто-ход', done, autoOn ? 'on' : '') +
            actBtn('clNew', 'Заново', false) +
          '</div>' +
        '</div>';

      $$('[data-cl]', gameBody).forEach(function (el) {
        el.onclick = function () { autoOn = false; stepPile(parseInt(el.dataset.cl, 10)); };
      });
      $('#clHint').onclick = function () { showHint = true; sfx('tap'); render(); };
      $('#clAuto').onclick = toggleAuto;
      $('#clNew').onclick = begin;
    }

    gameLobby('timer', 'Пасьянс Часы', 'Открывай карты по циферблату (A=1 … Q=12, K=центр). Клади текущую карту на свой сектор и открывай следующую. Цель: все 52 карты до 4-го короля.', 'Играть', begin);
  }

  /* =====================================================================
     8. DURAK MINI (PODKIDNOY, 24 CARDS: 9..A)
     ===================================================================== */
  function startDurak() {
    var bag = timerBag();
    var deck, trumpCard, trumpSuit, myHand, aiHand, table;
    var attacker, phase, aiTaking, selAtk, busy, note;
    // phase: 'atk' | 'def' | 'over'
    gameCleanup = function () { bag.clear(); busy = false; };

    function beats(atk, def) {
      if (def.s === atk.s && def.r > atk.r) return true;
      if (def.s === trumpSuit && atk.s !== trumpSuit) return true;
      return false;
    }
    function tableRanks() {
      var m = {};
      for (var i = 0; i < table.length; i++) {
        m[table[i].atk.r] = true;
        if (table[i].def) m[table[i].def.r] = true;
      }
      return m;
    }
    function unbeatenCount() {
      var c = 0;
      for (var i = 0; i < table.length; i++) if (!table[i].def) c++;
      return c;
    }
    function sortHand(h) {
      h.sort(function (a, b) {
        var ta = a.s === trumpSuit ? 1 : 0, tb = b.s === trumpSuit ? 1 : 0;
        if (ta !== tb) return ta - tb;
        if (a.r !== b.r) return a.r - b.r;
        return a.s - b.s;
      });
    }
    function drawTo6(h) {
      while (h.length < 6 && deck.length) h.push(deck.pop());
      sortHand(h);
    }
    function refill(firstIsMe) {
      if (firstIsMe) { drawTo6(myHand); drawTo6(aiHand); }
      else { drawTo6(aiHand); drawTo6(myHand); }
    }
    function checkWinner() {
      if (deck.length) return false;
      if (!myHand.length && !aiHand.length) {
        phase = 'over';
        render();
        bag.after(function () {
          gameFinish({
            icon: 'cards', score: 'Ничья', numScore: 0, won: false, unit: 'сер.',
            rank: 'Ничья!', stats: 'козырь был: ' + SUITS[trumpSuit],
            share: 'Limodoro · Дурак-мини: ничья', again: begin
          });
        }, 480);
        return true;
      }
      if (!myHand.length || !aiHand.length) {
        var won = !myHand.length;
        phase = 'over';
        render();
        bag.after(function () {
          gameFinish({
            icon: 'cards', score: won ? 'Победа' : 'Поражение', numScore: won ? 1 : 0, won: won, unit: 'сер.',
            rank: won ? 'Ты победил!' : 'Ты остался в дураках',
            stats: 'осталось у тебя: ' + myHand.length + ' · у ИИ: ' + aiHand.length,
            share: 'Limodoro · Дурак-мини: ' + (won ? 'победа' : 'поражение'), again: begin
          });
        }, 480);
        return true;
      }
      return false;
    }
    function canThrowIn(card, defenderHandLen) {
      if (!table.length) return true;
      if (table.length >= 6) return false;
      if (unbeatenCount() >= defenderHandLen) return false;
      return !!tableRanks()[card.r];
    }
    function firstOpenIdx() {
      for (var i = 0; i < table.length; i++) if (!table[i].def) return i;
      return -1;
    }
    function endBout(defTook) {
      var all = [];
      for (var i = 0; i < table.length; i++) {
        all.push(table[i].atk);
        if (table[i].def) all.push(table[i].def);
      }
      table = [];
      selAtk = -1;
      aiTaking = false;
      if (defTook) {
        var defHand = attacker === 'me' ? aiHand : myHand;
        for (var j = 0; j < all.length; j++) defHand.push(all[j]);
        sortHand(defHand);
        refill(attacker === 'me');
        // Attacker stays the same!
      } else {
        refill(attacker === 'me');
        attacker = attacker === 'me' ? 'ai' : 'me';
      }
      if (checkWinner()) return;
      phase = attacker === 'me' ? 'atk' : 'def';
      note = attacker === 'me' ? 'Твой ход: атакуй любой картой.' : 'Ход ИИ...';
      render();
      if (attacker === 'ai') {
        busy = true;
        bag.after(aiAttack, 600);
      } else {
        busy = false;
      }
    }
    function pickLowest(cards, allowTrump) {
      var pool = cards.filter(function (c) { return allowTrump || c.s !== trumpSuit; });
      if (!pool.length) pool = cards.slice();
      pool.sort(function (a, b) {
        var ta = a.s === trumpSuit ? 1 : 0, tb = b.s === trumpSuit ? 1 : 0;
        if (ta !== tb) return ta - tb;
        return a.r - b.r;
      });
      return pool[0];
    }
    function aiAttack() {
      if (!gameAlive || phase === 'over') return;
      if (!table.length) {
        if (!aiHand.length) { busy = false; checkWinner(); return; }
        var c = pickLowest(aiHand, false);
        aiHand.splice(aiHand.indexOf(c), 1);
        table.push({ atk: c, def: null });
        selAtk = 0;
        busy = false;
        sfx('tap');
        note = 'ИИ атакует ' + cStr(c) + '. Отбейся или возьми!';
        render();
        return;
      }
      // Throw in matching rank (save trumps unless deck empty)
      var cand = aiHand.filter(function (c) {
        if (!canThrowIn(c, myHand.length)) return false;
        return c.s !== trumpSuit || (!deck.length && aiHand.length <= 2);
      });
      if (cand.length) {
        cand.sort(function (a, b) { return a.r - b.r; });
        var tc = cand[0];
        aiHand.splice(aiHand.indexOf(tc), 1);
        table.push({ atk: tc, def: null });
        if (selAtk === -1) selAtk = table.length - 1;
        busy = false;
        sfx('tap');
        note = 'ИИ подкинул ' + cStr(tc) + '.';
        render();
      } else {
        note = 'Бита! Твой ход.';
        sfx('good');
        bag.after(function () { endBout(false); }, 420);
      }
    }
    function aiDefend() {
      if (!gameAlive || phase === 'over') return;
      var oi = firstOpenIdx();
      if (oi === -1) {
        busy = false;
        note = 'ИИ отбился! Подкинь карту или нажми «Бита».';
        render();
        return;
      }
      var atk = table[oi].atk;
      var opts = aiHand.filter(function (c) { return beats(atk, c); });
      opts.sort(function (a, b) {
        var ta = a.s === trumpSuit ? 1 : 0, tb = b.s === trumpSuit ? 1 : 0;
        if (ta !== tb) return ta - tb;
        return a.r - b.r;
      });
      // Don't waste high trump early if table is small
      if (!opts.length || (opts[0].s === trumpSuit && opts[0].r >= 13 && deck.length > 4 && table.length === 1)) {
        aiTaking = true;
        busy = false;
        sfx('good');
        note = 'ИИ забирает! Можешь подкинуть или нажать «Отдать».';
        render();
        return;
      }
      var dc = opts[0];
      aiHand.splice(aiHand.indexOf(dc), 1);
      table[oi].def = dc;
      sfx('tap');
      if (firstOpenIdx() !== -1) {
        bag.after(aiDefend, 420);
      } else if (!deck.length && !myHand.length) {
        busy = true;
        note = 'ИИ отбился ' + cStr(dc) + ', но у тебя закончились карты!';
        render();
        bag.after(function () { endBout(false); }, 520);
        return;
      } else {
        busy = false;
        note = 'ИИ отбился ' + cStr(dc) + '! Подкинь ещё или нажми «Бита».';
      }
      render();
    }
    function playMyCard(idx) {
      if (busy || phase === 'over') return;
      var c = myHand[idx];
      if (!c) return;
      if (phase === 'atk') {
        if (!canThrowIn(c, aiHand.length)) {
          sfx('bad');
          note = 'Можно подкидывать только карты тех же рангов, что на столе.';
          render();
          return;
        }
        myHand.splice(idx, 1);
        table.push({ atk: c, def: null });
        sfx('tap');
        haptic(5);
        if (aiTaking) {
          note = 'Подкинута ' + cStr(c) + '. Ещё или «Отдать».';
          render();
          return;
        }
        busy = true;
        note = 'ИИ думает...';
        render();
        bag.after(aiDefend, 520);
        return;
      }
      if (phase === 'def') {
        var oi = selAtk;
        if (oi < 0 || oi >= table.length || table[oi].def) oi = firstOpenIdx();
        if (oi === -1) return;
        if (!beats(table[oi].atk, c)) {
          sfx('bad');
          note = cStr(c) + ' не бьёт ' + cStr(table[oi].atk) + '.';
          render();
          return;
        }
        myHand.splice(idx, 1);
        table[oi].def = c;
        selAtk = firstOpenIdx();
        sfx('good');
        haptic(5);
        if (selAtk === -1) {
          busy = true;
          note = 'Отбито! ИИ проверяет подкиды...';
          render();
          bag.after(aiAttack, 580);
        } else {
          note = 'Отбита одна карта. Отбей следующую!';
          render();
        }
      }
    }
    function begin() {
      bag.clear();
      deck = makeDeck(9, 14);
      trumpCard = deck[0];
      trumpSuit = trumpCard.s;
      myHand = []; aiHand = []; table = [];
      aiTaking = false; selAtk = -1; busy = false;
      refill(true);
      // Lowest trump goes first
      var myMin = 99, aiMin = 99;
      myHand.forEach(function (c) { if (c.s === trumpSuit && c.r < myMin) myMin = c.r; });
      aiHand.forEach(function (c) { if (c.s === trumpSuit && c.r < aiMin) aiMin = c.r; });
      attacker = myMin <= aiMin ? 'me' : 'ai';
      phase = attacker === 'me' ? 'atk' : 'def';
      note = attacker === 'me' ? 'Козырь ' + SUITS[trumpSuit] + '. Твой первый ход!' : 'Козырь ' + SUITS[trumpSuit] + '. Первым ходит ИИ...';
      render();
      if (attacker === 'ai') {
        busy = true;
        bag.after(aiAttack, 650);
      }
    }
    function render() {
      var aiBacks = '';
      for (var b = 0; b < aiHand.length; b++) {
        aiBacks += '<div class="sol-card back" style="width:28px;height:40px;margin-left:' + (b ? '-10px' : '0') + ';display:inline-block"></div>';
      }
      var tableHtml = '';
      if (!table.length) {
        tableHtml = '<span style="font-family:var(--mono);font-size:12px;color:var(--muted)">Стол пуст</span>';
      } else {
        tableHtml = table.map(function (pair, pi) {
          var isSel = phase === 'def' && !pair.def && pi === selAtk;
          var aHtml = compactFaceBtn(pair.atk, '', ' data-datk="' + pi + '"', 'width:44px;height:60px;' + (isSel ? 'outline:2px solid var(--accent);' : ''));
          var dHtml = pair.def
            ? compactFaceBtn(pair.def, '', ' disabled', 'width:44px;height:60px;margin-left:-24px;margin-top:12px;cursor:default;z-index:2;border-color:var(--ok)')
            : '';
          return '<div style="display:flex;align-items:flex-start;min-width:52px">' + aHtml + dHtml + '</div>';
        }).join('');
      }
      var myRanks = tableRanks();
      var myHtml = myHand.map(function (c, i) {
        var usable = !busy && (phase === 'atk'
          ? (!table.length || (canThrowIn(c, aiHand.length) && !!myRanks[c.r]))
          : (phase === 'def' && firstOpenIdx() !== -1 && beats(table[selAtk >= 0 && !table[selAtk].def ? selAtk : firstOpenIdx()].atk, c)));
        return compactFaceBtn(c, '', ' data-dme="' + i + '"', 'width:46px;height:66px;' + (usable ? 'border-color:var(--accent);' : 'opacity:.52;'));
      }).join('');

      var actions = '';
      if (phase === 'atk' && table.length && !busy) {
        if (aiTaking) actions += '<button type="button" class="g-btn" id="dGive" style="margin:0;height:44px;padding:0 18px">Отдать</button>';
        else if (unbeatenCount() === 0) actions += '<button type="button" class="g-btn" id="dBita" style="margin:0;height:44px;padding:0 18px">Бита</button>';
      }
      if (phase === 'def' && unbeatenCount() > 0 && !busy) {
        actions += '<button type="button" class="g-tonal" id="dTake" style="margin:0;height:44px;padding:0 18px">Взять</button>';
      }
      var trumpColor = (trumpSuit === 1 || trumpSuit === 2) ? '#dc2626' : 'var(--strong)';
      gameBody.innerHTML =
        '<div class="pk-wrap" style="max-width:392px;gap:8px">' +
          '<div class="pk-hud">' +
            '<span>ИИ: <b>' + aiHand.length + '</b></span>' +
            '<span>Козырь: <b style="font-size:16px;color:' + trumpColor + '">' + SUITS[trumpSuit] + '</b></span>' +
            '<span>Колода: <b>' + deck.length + '</b></span>' +
          '</div>' +
          '<div style="display:flex;justify-content:center;align-items:center;min-height:42px">' + aiBacks + '</div>' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px;min-height:90px;width:100%;padding:8px;border:1px solid var(--border);border-radius:var(--r);background:var(--surface)">' + tableHtml + '</div>' +
          '<div class="pk-note">' + escHtml(note) + '</div>' +
          '<div class="pk-row">' + actions + '</div>' +
          '<div class="pk-cards" style="gap:4px">' + myHtml + '</div>' +
          '<div class="mini-actions">' + actBtn('dNew', 'Заново', false) + '</div>' +
        '</div>';

      $$('[data-datk]', gameBody).forEach(function (el) {
        el.onclick = function () {
          var pi = parseInt(el.dataset.datk, 10);
          if (phase === 'def' && !table[pi].def && !busy) { selAtk = pi; sfx('tap'); render(); }
        };
      });
      $$('[data-dme]', gameBody).forEach(function (el) {
        el.onclick = function () { playMyCard(parseInt(el.dataset.dme, 10)); };
      });
      var bita = $('#dBita');
      if (bita) bita.onclick = function () { sfx('good'); endBout(false); };
      var give = $('#dGive');
      if (give) give.onclick = function () { sfx('good'); endBout(true); };
      var take = $('#dTake');
      if (take) take.onclick = function () { sfx('bad'); endBout(true); };
      $('#dNew').onclick = begin;
    }

    gameLobby('cards', 'Дурак-мини', 'Подкидной дурак против ИИ на колоде из 24 карт (9–A). Козырь виден вверху. Отбивайся, подкидывай по рангу и останься без карт первым!', 'Играть', begin);
  }

  /* =====================================================================
     9. UNO-LITE
     ===================================================================== */
  function startUnoMini() {
    var bag = timerBag();
    var COLORS = [
      { code: 'К', name: 'Красный', bg: '#dc2626', fg: '#ffffff' },
      { code: 'Ж', name: 'Жёлтый', bg: '#facc15', fg: '#111827' },
      { code: 'З', name: 'Зелёный', bg: '#15803d', fg: '#ffffff' },
      { code: 'С', name: 'Синий', bg: '#2563eb', fg: '#ffffff' }
    ];
    var deck, discard, myHand, aiHand, curColor, drawnCard, pickingWild, busy, turn, note, over;
    gameCleanup = function () { bag.clear(); busy = false; };

    function buildDeck() {
      var list = [];
      for (var c = 0; c < 4; c++) {
        list.push({ c: c, v: '0' });
        for (var n = 1; n <= 9; n++) list.push({ c: c, v: String(n) });
        list.push({ c: c, v: 'Ø' });
        list.push({ c: c, v: 'Ø' });
        list.push({ c: c, v: '+2' });
        list.push({ c: c, v: '+2' });
      }
      for (var w = 0; w < 4; w++) list.push({ c: -1, v: 'W' });
      return shuffleArr(list);
    }
    function pull() {
      if (!deck.length) {
        if (discard.length <= 1) return null;
        var top = discard.pop();
        deck = shuffleArr(discard);
        discard = [top];
      }
      return deck.pop();
    }
    function canPlay(card) {
      var top = discard[discard.length - 1];
      if (card.v === 'W') return true;
      if (card.c === curColor) return true;
      return card.v === top.v;
    }
    function unoCardHtml(card, cls, attrs, extraStyle) {
      var bg = card.c === -1 ? '#111827' : COLORS[card.c].bg;
      var fg = card.c === -1 ? '#ffffff' : COLORS[card.c].fg;
      var bd = card.c === -1 ? '2px solid var(--accent)' : '1px solid rgba(0,0,0,.22)';
      var sub = card.c === -1 ? 'W' : COLORS[card.c].code;
      var st = 'width:46px;height:66px;border-radius:8px;border:' + bd + ';background:' + bg + ';color:' + fg + ';' +
        'font-family:var(--mono);font-weight:800;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;cursor:pointer;padding:2px;' + (extraStyle || '');
      return '<button type="button" class="' + (cls || '') + '"' + (attrs || '') + ' style="' + st + '" aria-label="' + escHtml((card.c === -1 ? 'Джокер' : COLORS[card.c].name) + ' ' + card.v) + '">' +
        '<span style="font-size:18px;line-height:1">' + escHtml(card.v) + '</span>' +
        '<span style="font-size:12px;opacity:.9">' + escHtml(sub) + '</span>' +
        '</button>';
    }
    function checkWin() {
      if (!myHand.length || !aiHand.length) {
        over = true; busy = true;
        var won = !myHand.length;
        render();
        bag.after(function () {
          gameFinish({
            icon: 'cards', score: won ? 'Победа' : 'Поражение', numScore: won ? 1 : 0, won: won, unit: 'сер.',
            rank: won ? 'Уно! Ты первый!' : 'ИИ сбросил все карты',
            stats: 'осталось у тебя: ' + myHand.length + ' · у ИИ: ' + aiHand.length,
            share: 'Limodoro · Уно-лайт: ' + (won ? 'победа' : 'поражение'), again: begin
          });
        }, 480);
        return true;
      }
      return false;
    }
    function applyCard(who, card, chosenColor) {
      discard.push(card);
      curColor = card.v === 'W' ? chosenColor : card.c;
      var opp = who === 'me' ? aiHand : myHand;
      if (card.v === '+2') {
        for (var i = 0; i < 2; i++) { var d = pull(); if (d) opp.push(d); }
        note = (who === 'me' ? 'Ты' : 'ИИ') + ' положил +2! Пропуск хода.';
        sfx('clear');
        return true; // keeps turn
      }
      if (card.v === 'Ø') {
        note = (who === 'me' ? 'Ты' : 'ИИ') + ' положил пропуск Ø!';
        sfx('good');
        return true; // keeps turn
      }
      if (card.v === 'W') {
        note = (who === 'me' ? 'Ты выбрал ' : 'ИИ выбрал ') + COLORS[curColor].name.toLowerCase() + '!';
        sfx('good');
        return false;
      }
      note = (who === 'me' ? 'Твой ход: ' : 'ИИ сыграл: ') + COLORS[curColor].code + ' ' + card.v;
      sfx('tap');
      return false;
    }
    function runAiTurn() {
      if (!gameAlive || over) return;
      var playable = [];
      for (var i = 0; i < aiHand.length; i++) if (canPlay(aiHand[i])) playable.push(i);
      if (!playable.length) {
        var dc = pull();
        if (dc) aiHand.push(dc);
        if (dc && canPlay(dc)) {
          aiHand.pop();
          var colPick = dc.v === 'W' ? bestAiColor() : dc.c;
          var keep = applyCard('ai', dc, colPick);
          if (checkWin()) return;
          if (keep) { render(); bag.after(runAiTurn, 650); return; }
        } else {
          note = 'ИИ взял карту и пропустил ход.';
          sfx('tap');
        }
        turn = 'me'; busy = false; render(); return;
      }
      // Prefer specials or matching color
      playable.sort(function (a, b) {
        var ca = aiHand[a], cb = aiHand[b];
        var sa = ca.v === '+2' ? 3 : (ca.v === 'Ø' ? 2 : (ca.v === 'W' ? 0 : 1));
        var sb = cb.v === '+2' ? 3 : (cb.v === 'Ø' ? 2 : (cb.v === 'W' ? 0 : 1));
        return sb - sa;
      });
      var idx = playable[0];
      var card = aiHand.splice(idx, 1)[0];
      var keepTurn = applyCard('ai', card, card.v === 'W' ? bestAiColor() : card.c);
      if (checkWin()) return;
      if (keepTurn) { render(); bag.after(runAiTurn, 680); return; }
      turn = 'me'; busy = false; render();
    }
    function bestAiColor() {
      var cnt = [0, 0, 0, 0];
      aiHand.forEach(function (c) { if (c.c >= 0) cnt[c.c]++; });
      var bi = 0;
      for (var i = 1; i < 4; i++) if (cnt[i] > cnt[bi]) bi = i;
      return bi;
    }
    function playMyCard(idx) {
      if (busy || over || turn !== 'me' || pickingWild) return;
      var card = myHand[idx];
      if (!card || !canPlay(card)) { sfx('bad'); note = 'Эта карта не подходит по цвету или значению.'; render(); return; }
      if (card.v === 'W') {
        pickingWild = idx;
        sfx('tap');
        note = 'Выбери цвет для джокера W:';
        render();
        return;
      }
      myHand.splice(idx, 1);
      drawnCard = null;
      var keep = applyCard('me', card, card.c);
      if (checkWin()) return;
      if (keep) { note += ' Ходи ещё!'; render(); return; }
      turn = 'ai'; busy = true; render();
      bag.after(runAiTurn, 600);
    }
    function pickWildColor(colIdx) {
      if (pickingWild === null || busy || over) return;
      var card = myHand.splice(pickingWild, 1)[0];
      pickingWild = null;
      drawnCard = null;
      applyCard('me', card, colIdx);
      if (checkWin()) return;
      turn = 'ai'; busy = true; render();
      bag.after(runAiTurn, 600);
    }
    function drawMine() {
      if (busy || over || turn !== 'me' || pickingWild !== null) return;
      if (drawnCard) {
        drawnCard = null;
        turn = 'ai'; busy = true;
        note = 'Пас. Ход ИИ...';
        render();
        bag.after(runAiTurn, 520);
        return;
      }
      var d = pull();
      if (!d) { turn = 'ai'; busy = true; bag.after(runAiTurn, 420); return; }
      myHand.push(d);
      if (canPlay(d)) {
        drawnCard = d;
        sfx('good');
        note = 'Выпала подходящая карта! Сыграй её или нажми «Пас».';
        render();
      } else {
        sfx('tap');
        turn = 'ai'; busy = true;
        note = 'Взята ' + (d.c === -1 ? 'W' : COLORS[d.c].code + ' ' + d.v) + '. Ход ИИ...';
        render();
        bag.after(runAiTurn, 650);
      }
    }
    function begin() {
      bag.clear();
      deck = buildDeck();
      myHand = []; aiHand = []; discard = [];
      for (var i = 0; i < 7; i++) { myHand.push(pull()); aiHand.push(pull()); }
      var start = pull();
      while (start.v === 'W' || start.v === 'Ø' || start.v === '+2') {
        deck.unshift(start);
        start = pull();
      }
      discard.push(start);
      curColor = start.c;
      drawnCard = null; pickingWild = null; busy = false; turn = 'me'; over = false;
      note = 'Клади карту того же цвета, числа/знака или джокер W.';
      render();
    }
    function render() {
      var top = discard[discard.length - 1];
      var aiBacks = '';
      for (var i = 0; i < aiHand.length; i++) {
        aiBacks += '<div class="sol-card back" style="width:26px;height:38px;margin-left:' + (i ? '-8px' : '0') + ';display:inline-block"></div>';
      }
      var wildHtml = '';
      if (pickingWild !== null) {
        wildHtml = '<div class="pk-row" style="gap:8px">' + COLORS.map(function (col, ci) {
          return '<button type="button" data-uw="' + ci + '" style="min-height:48px;min-width:68px;border-radius:8px;border:2px solid var(--border-strong);background:' + col.bg + ';color:' + col.fg + ';font-family:var(--mono);font-size:14px;font-weight:800;cursor:pointer">' + col.code + '</button>';
        }).join('') + '</div>';
      }
      var handHtml = myHand.map(function (c, i) {
        var ok = !busy && turn === 'me' && pickingWild === null && canPlay(c);
        return unoCardHtml(c, '', ' data-um="' + i + '"', ok ? 'box-shadow:0 0 0 2px var(--accent);transform:translateY(-2px);' : 'opacity:.48;');
      }).join('');

      gameBody.innerHTML =
        '<div class="pk-wrap" style="max-width:392px;gap:10px">' +
          '<div class="pk-hud">' +
            '<span>ИИ: <b>' + aiHand.length + '</b>' + (aiHand.length === 1 ? ' (УНО!)' : '') + '</span>' +
            '<span>Цвет: <b style="background:' + COLORS[curColor].bg + ';color:' + COLORS[curColor].fg + ';padding:1px 7px;border-radius:4px">' + COLORS[curColor].code + '</b></span>' +
            '<span>Колода: <b>' + deck.length + '</b></span>' +
          '</div>' +
          '<div style="display:flex;justify-content:center;min-height:40px">' + aiBacks + '</div>' +
          '<div class="pk-row" style="gap:18px;padding:6px 0">' +
            '<button type="button" class="sol-card back" id="uDraw" style="width:54px;height:74px;align-items:center;justify-content:center;color:var(--strong);font-size:12px;font-weight:700"' + (busy || pickingWild !== null ? ' disabled' : '') + '>' + (drawnCard ? 'Пас' : 'Взять') + '</button>' +
            unoCardHtml(top, '', ' disabled', 'width:58px;height:78px;cursor:default;box-shadow:0 3px 10px rgba(0,0,0,.28);') +
          '</div>' +
          wildHtml +
          '<div class="pk-note">' + escHtml(note) + (myHand.length === 1 ? ' · УНО!' : '') + '</div>' +
          '<div class="pk-cards" style="gap:5px">' + handHtml + '</div>' +
          '<div class="mini-actions">' + actBtn('uNew', 'Заново', false) + '</div>' +
        '</div>';

      $$('[data-um]', gameBody).forEach(function (el) {
        el.onclick = function () { playMyCard(parseInt(el.dataset.um, 10)); };
      });
      $$('[data-uw]', gameBody).forEach(function (el) {
        el.onclick = function () { pickWildColor(parseInt(el.dataset.uw, 10)); };
      });
      $('#uDraw').onclick = drawMine;
      $('#uNew').onclick = begin;
    }

    gameLobby('cards', 'Уно-лайт', '4 контрастных цвета (К/Ж/З/С), пропуск Ø, +2 и джокер W с выбором цвета. Сбрось все карты раньше ИИ!', 'Играть', begin);
  }

  /* =====================================================================
     10. WAR CARD (3-CARD TACTICAL BATTLE, 12 ROUNDS)
     ===================================================================== */
  function startWarCard() {
    var bag = timerBag();
    var deck, myHand, aiHand, round, myScore, aiScore, trumpSuit, clash, busy, note;
    gameCleanup = function () { bag.clear(); busy = false; };

    function beats(a, b) {
      var ta = a.s === trumpSuit ? 1 : 0, tb = b.s === trumpSuit ? 1 : 0;
      if (ta !== tb) return ta - tb;
      return a.r - b.r;
    }
    function pickAiCard(myPlayed) {
      // Tactical guess without peeking unfairly: weighted toward higher/trump mid-game
      var idx = 0, best = -1;
      for (var i = 0; i < aiHand.length; i++) {
        var sc = aiHand[i].r + (aiHand[i].s === trumpSuit ? 8 : 0) + rnd(6);
        if (sc > best) { best = sc; idx = i; }
      }
      return aiHand.splice(idx, 1)[0];
    }
    function play(idx) {
      if (busy || !myHand[idx]) return;
      busy = true;
      var mine = myHand.splice(idx, 1)[0];
      var his = pickAiCard(mine);
      var cmp = beats(mine, his);
      if (cmp > 0) { myScore++; sfx('good'); note = 'Раунд твой! ' + cStr(mine) + ' сильнее ' + cStr(his) + '.'; }
      else if (cmp < 0) { aiScore++; sfx('bad'); note = 'Раунд за ИИ: ' + cStr(his) + ' бьёт ' + cStr(mine) + '.'; }
      else { sfx('tap'); note = 'Ничья в раунде (' + cStr(mine) + ' = ' + cStr(his) + ').'; }
      clash = { mine: mine, his: his, cmp: cmp };
      haptic(6);
      render();
      bag.after(function () {
        clash = null;
        if (deck.length >= 2) { myHand.push(deck.pop()); aiHand.push(deck.pop()); }
        if (round >= 12) {
          var won = myScore > aiScore;
          gameFinish({
            icon: 'cards', score: myScore + ':' + aiScore, numScore: won ? 1 : 0, won: won, unit: 'сер.',
            rank: won ? 'Победа в битве!' : (myScore === aiScore ? 'Ничья' : 'Победа за ИИ'),
            stats: '12 раундов · счёт ' + myScore + ' : ' + aiScore,
            share: 'Limodoro · Битва карт: ' + myScore + ':' + aiScore, again: begin
          });
          return;
        }
        round++;
        var prevT = trumpSuit;
        trumpSuit = Math.floor((round - 1) / 4) % 4;
        if (trumpSuit !== prevT) note = 'Смена козыря! Новый козырь: ' + SUITS[trumpSuit] + ' (' + SUIT_NAMES[trumpSuit] + ').';
        else note = 'Выбери карту для раунда ' + round + '/12.';
        busy = false;
        render();
      }, 880);
    }
    function begin() {
      bag.clear();
      deck = makeDeck(6, 14);
      myHand = [deck.pop(), deck.pop(), deck.pop()];
      aiHand = [deck.pop(), deck.pop(), deck.pop()];
      round = 1; myScore = 0; aiScore = 0; trumpSuit = 0; clash = null; busy = false;
      note = 'Козырь меняется каждые 4 раунда. Выбери 1 из 3 карт!';
      render();
    }
    function render() {
      var aiBacks = aiHand.map(function () {
        return '<div class="card-face card-back" style="width:48px;height:68px"></div>';
      }).join('');
      var arenaHtml = clash
        ? '<div style="display:flex;align-items:center;justify-content:center;gap:20px">' +
            '<div style="text-align:center"><div style="font-size:12px;color:var(--muted);margin-bottom:4px">ИИ</div><div style="border-radius:8px;' + (clash.cmp < 0 ? 'outline:2px solid var(--danger)' : '') + '">' + cardFaceHtml(clash.his) + '</div></div>' +
            '<span style="font-family:var(--mono);font-size:18px;color:var(--muted)">vs</span>' +
            '<div style="text-align:center"><div style="font-size:12px;color:var(--muted);margin-bottom:4px">Ты</div><div style="border-radius:8px;' + (clash.cmp > 0 ? 'outline:2px solid var(--ok)' : '') + '">' + cardFaceHtml(clash.mine) + '</div></div>' +
          '</div>'
        : '<div style="font-family:var(--mono);font-size:13px;color:var(--muted)">Арена ждёт твою карту</div>';
      var tColor = (trumpSuit === 1 || trumpSuit === 2) ? '#dc2626' : 'var(--strong)';
      gameBody.innerHTML =
        '<div class="pk-wrap" style="max-width:392px;gap:12px">' +
          '<div class="pk-hud"><span>Раунд: <b>' + round + '/12</b></span><span>Козырь: <b style="color:' + tColor + ';font-size:16px">' + SUITS[trumpSuit] + '</b></span><span>Счёт: <b>' + myScore + ':' + aiScore + '</b></span></div>' +
          '<div class="pk-cards">' + aiBacks + '</div>' +
          '<div style="min-height:110px;width:100%;display:grid;place-items:center;border:1px solid var(--border);border-radius:var(--r);background:var(--surface)">' + arenaHtml + '</div>' +
          '<div class="pk-note">' + escHtml(note) + '</div>' +
          '<div class="pk-cards" style="gap:10px">' + myHand.map(function (c, i) {
            var isT = c.s === trumpSuit;
            return compactFaceBtn(c, '', ' data-wc="' + i + '"' + (busy ? ' disabled' : ''), 'width:64px;height:88px;padding:6px;' + (isT ? 'border:2px solid var(--accent);' : ''));
          }).join('') + '</div>' +
          '<div class="mini-actions">' + actBtn('wNew', 'Заново', false) + '</div>' +
        '</div>';

      $$('[data-wc]', gameBody).forEach(function (el) {
        el.onclick = function () { play(parseInt(el.dataset.wc, 10)); };
      });
      $('#wNew').onclick = begin;
    }

    gameLobby('cards', 'Битва карт', '12 тактических раундов с рукой из 3 карт против ИИ. Козырная масть меняется каждые 4 раунда (♠ → ♥ → ♦ → ♣).', 'Играть', begin);
  }

  /* =====================================================================
     11. VIDEO POKER (JACKS OR BETTER)
     ===================================================================== */
  function evalVideoPoker(cards) {
    var vals = cards.map(function (c) { return c.r === 1 ? 14 : c.r; }).sort(function (a, b) { return a - b; });
    var suits = cards.map(function (c) { return c.s; });
    var flush = suits.every(function (s) { return s === suits[0]; });
    var straight = true;
    for (var i = 0; i < 4; i++) {
      if (vals[i + 1] !== vals[i] + 1) { straight = false; break; }
    }
    var wheel = (vals[0] === 2 && vals[1] === 3 && vals[2] === 4 && vals[3] === 5 && vals[4] === 14);
    if (wheel) straight = true;
    var counts = {};
    vals.forEach(function (v) { counts[v] = (counts[v] || 0) + 1; });
    var groups = Object.keys(counts).map(function (k) { return { v: parseInt(k, 10), c: counts[k] }; });
    groups.sort(function (a, b) { return b.c - a.c || b.v - a.v; });

    if (flush && straight && vals[0] === 10 && vals[4] === 14) return { name: 'Флеш-рояль', mult: 250 };
    if (flush && straight) return { name: 'Стрит-флеш', mult: 50 };
    if (groups[0].c === 4) return { name: 'Каре', mult: 25 };
    if (groups[0].c === 3 && groups[1].c === 2) return { name: 'Фулл-хаус', mult: 9 };
    if (flush) return { name: 'Флеш', mult: 6 };
    if (straight) return { name: 'Стрит', mult: 4 };
    if (groups[0].c === 3) return { name: 'Сет (тройка)', mult: 3 };
    if (groups[0].c === 2 && groups[1].c === 2) return { name: 'Две пары', mult: 2 };
    if (groups[0].c === 2 && groups[0].v >= 11) return { name: 'Валеты и выше', mult: 1 };
    return { name: 'Нет комбинации', mult: 0 };
  }

  function startVideoPoker() {
    var bag = timerBag();
    var chips, round, bet, deck, hand, held, stage, lastRes, note;
    // stage: 'bet' | 'hold' | 'res'
    gameCleanup = function () { bag.clear(); };

    function deal() {
      if (chips <= 0) { finish(); return; }
      var w = Math.min(bet, chips);
      bet = w;
      chips -= w;
      deck = makeDeck(1, 13);
      hand = deck.splice(0, 5);
      held = [false, false, false, false, false];
      stage = 'hold';
      lastRes = null;
      sfx('tap');
      note = 'Отметь карты для удержания и нажми «Обмен».';
      render();
    }
    function draw() {
      for (var i = 0; i < 5; i++) {
        if (!held[i]) hand[i] = deck.pop();
      }
      var res = evalVideoPoker(hand);
      var win = res.mult * bet;
      chips += win;
      lastRes = { name: res.name, win: win, mult: res.mult };
      stage = 'res';
      if (win > 0) { sfx('win'); haptic(10); note = res.name + '! Выигрыш +' + win + ' фишек.'; }
      else { sfx('bad'); note = 'Нет комбинации. Ставка сгорела.'; }
      render();
    }
    function nextHand() {
      if (round >= 10 || chips <= 0) { finish(); return; }
      round++;
      stage = 'bet';
      lastRes = null;
      if (bet > chips) bet = chips;
      note = 'Раздача ' + round + '/10. Выбери ставку и раздай.';
      render();
    }
    function finish() {
      var won = chips >= 110;
      gameFinish({
        icon: 'cards', score: chips, numScore: chips, won: won, unit: 'фиш.',
        rank: chips >= 250 ? 'Акула покера!' : (won ? 'Выход в плюс!' : 'Попробуй ещё'),
        stats: 'итог после ' + round + ' раздач: ' + chips + ' фишек',
        share: 'Limodoro · Видео-покер: ' + chips + ' фиш.', again: begin
      });
    }
    function begin() {
      bag.clear();
      chips = 100; round = 1; bet = 10; hand = []; held = [false, false, false, false, false];
      stage = 'bet'; lastRes = null;
      note = 'Стартовый банк: 100 фишек. 10 раздач. Удачи!';
      render();
    }
    function render() {
      var cardsHtml = hand.length
        ? hand.map(function (c, i) {
          var isH = held[i];
          return '<button type="button" data-vp="' + i + '" style="background:none;border:none;padding:0;cursor:' + (stage === 'hold' ? 'pointer' : 'default') + ';display:flex;flex-direction:column;align-items:center;gap:4px"' + (stage === 'hold' ? '' : ' disabled') + '>' +
            '<div style="border-radius:8px;transform:' + (isH ? 'translateY(-6px)' : 'none') + ';' + (isH ? 'outline:2px solid var(--accent);' : '') + '">' + cardFaceHtml(c) + '</div>' +
            '<span style="font-family:var(--mono);font-size:12px;font-weight:700;color:' + (isH ? 'var(--accent)' : 'var(--muted)') + '">' + (isH ? 'ДЕРЖ.' : ' ') + '</span>' +
            '</button>';
        }).join('')
        : [0, 1, 2, 3, 4].map(function () { return cardFaceHtml(null, true); }).join('');

      var payHtml =
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:3px 10px;width:100%;font-family:var(--mono);font-size:12px;color:var(--muted);padding:6px 8px;border:1px solid var(--border);border-radius:var(--r);background:var(--surface)">' +
          '<span>Рояль ×250</span><span>Стрит-флеш ×50</span>' +
          '<span>Каре ×25</span><span>Фулл-хаус ×9</span>' +
          '<span>Флеш ×6</span><span>Стрит ×4</span>' +
          '<span>Сет ×3</span><span>Две пары ×2</span>' +
          '<span style="grid-column:span 2;text-align:center">Валеты и выше ×1</span>' +
        '</div>';

      var controls = '';
      if (stage === 'bet') {
        controls = '<div class="pk-row">' +
          '<button type="button" class="pk-opt' + (bet === 10 ? ' sel' : '') + '" data-vb="10">Ставка 10</button>' +
          '<button type="button" class="pk-opt' + (bet === 20 ? ' sel' : '') + '" data-vb="20"' + (chips < 20 ? ' disabled' : '') + '>Ставка 20</button>' +
          '</div><button type="button" class="g-btn" id="vpGo" style="margin:0;width:100%;max-width:260px">Раздать</button>';
      } else if (stage === 'hold') {
        controls = '<button type="button" class="g-btn" id="vpDraw" style="margin:0;width:100%;max-width:260px">Обмен</button>';
      } else {
        controls = '<button type="button" class="g-btn" id="vpNext" style="margin:0;width:100%;max-width:260px">' + (round >= 10 || chips <= 0 ? 'Итог' : 'Следующая рука') + '</button>';
      }
      gameBody.innerHTML =
        '<div class="pk-wrap" style="max-width:392px;gap:10px">' +
          '<div class="pk-hud"><span>Рука: <b>' + round + '/10</b></span><span>Ставка: <b>' + bet + '</b></span><span>Фишки: <b>' + chips + '</b></span></div>' +
          payHtml +
          '<div class="pk-cards" style="gap:6px;min-height:98px;align-items:center">' + cardsHtml + '</div>' +
          '<div class="pk-note" style="' + (lastRes && lastRes.win ? 'color:var(--accent);font-weight:700' : '') + '">' + escHtml(note) + '</div>' +
          controls +
        '</div>';

      $$('[data-vb]', gameBody).forEach(function (el) {
        el.onclick = function () { bet = parseInt(el.dataset.vb, 10); sfx('tap'); render(); };
      });
      $$('[data-vp]', gameBody).forEach(function (el) {
        el.onclick = function () {
          if (stage !== 'hold') return;
          var i = parseInt(el.dataset.vp, 10);
          held[i] = !held[i];
          sfx('tap'); haptic(3); render();
        };
      });
      var go = $('#vpGo'); if (go) go.onclick = deal;
      var dr = $('#vpDraw'); if (dr) dr.onclick = draw;
      var nx = $('#vpNext'); if (nx) nx.onclick = nextHand;
    }

    gameLobby('cards', 'Видео-покер', 'Jacks or Better (10 раздач, старт 100 фишек). Удерживай нужные карты и обменивай остальные. Оплата от пары валетов.', 'Играть', begin);
  }

  /* =====================================================================
     12. BACCARAT (PUNTO BANCO)
     ===================================================================== */
  function startBaccarat() {
    var bag = timerBag();
    var chips, round, bet, betSide, pHand, bHand, busy, stage, note;
    // stage: 'pick' | 'res'
    gameCleanup = function () { bag.clear(); busy = false; };

    function bVal(c) { return c.r >= 10 ? 0 : c.r; }
    function handSum(h) {
      var s = 0;
      for (var i = 0; i < h.length; i++) s += bVal(h[i]);
      return s % 10;
    }
    function finish() {
      var won = chips >= 110;
      gameFinish({
        icon: 'cards', score: chips, numScore: chips, won: won, unit: 'фиш.',
        rank: chips >= 190 ? 'Король Пунто Банко!' : (won ? 'В плюсе!' : 'Попробуй ещё'),
        stats: 'итог за ' + round + ' раундов: ' + chips + ' фишек',
        share: 'Limodoro · Баккара: ' + chips + ' фиш.', again: begin
      });
    }
    function playRound(side) {
      if (busy || stage !== 'pick') return;
      if (chips <= 0) { finish(); return; }
      busy = true;
      betSide = side;
      var w = Math.min(bet, chips);
      bet = w;
      chips -= w;
      var deck = makeDeck(1, 13);
      pHand = [deck.pop(), deck.pop()];
      bHand = [deck.pop(), deck.pop()];
      stage = 'res';
      note = 'Раздача...';
      sfx('tap');
      render();

      bag.after(function () {
        var ps = handSum(pHand), bs = handSum(bHand);
        if (ps < 8 && bs < 8) {
          var p3 = null;
          if (ps <= 5) {
            var pc = deck.pop();
            pHand.push(pc);
            p3 = bVal(pc);
          }
          if (p3 === null) {
            if (bs <= 5) bHand.push(deck.pop());
          } else {
            if (bs <= 2 ||
              (bs === 3 && p3 !== 8) ||
              (bs === 4 && p3 >= 2 && p3 <= 7) ||
              (bs === 5 && p3 >= 4 && p3 <= 7) ||
              (bs === 6 && (p3 === 6 || p3 === 7))) {
              bHand.push(deck.pop());
            }
          }
        }
        var fp = handSum(pHand), fb = handSum(bHand);
        var outcome = fp > fb ? 'player' : (fb > fp ? 'banker' : 'tie');
        var gain = 0;
        if (outcome === betSide) {
          if (outcome === 'player') gain = w * 2;
          else if (outcome === 'banker') gain = Math.round(w * 1.95);
          else gain = w * 8;
          sfx('win'); haptic(10);
        } else if (outcome === 'tie' && betSide !== 'tie') {
          gain = w; // push on tie
          sfx('tap');
        } else {
          sfx('bad');
        }
        chips += gain;
        var outLbl = outcome === 'player' ? 'Игрок' : (outcome === 'banker' ? 'Банкир' : 'Ничья');
        note = outLbl + ' (' + fp + ' : ' + fb + '). ' +
          (outcome === betSide ? 'Выигрыш +' + (gain - w) + '!' : (outcome === 'tie' ? 'Возврат ставки.' : 'Ставка проиграла.'));
        busy = false;
        render();
      }, 650);
    }
    function next() {
      if (busy) return;
      if (round >= 10 || chips <= 0) { finish(); return; }
      round++;
      if (bet > chips) bet = chips;
      pHand = []; bHand = []; betSide = ''; stage = 'pick';
      note = 'Раунд ' + round + '/10. Выбери ставку и исход.';
      render();
    }
    function begin() {
      bag.clear();
      chips = 100; round = 1; bet = 10; betSide = ''; pHand = []; bHand = []; busy = false; stage = 'pick';
      note = 'Кто наберёт ближе к 9? Правило 3-й карты работает автоматически.';
      render();
    }
    function renderHand(title, h) {
      var cards = h.length
        ? h.map(function (c) { return cardFaceHtml(c); }).join('')
        : cardFaceHtml(null, true) + cardFaceHtml(null, true);
      var s = h.length ? String(handSum(h)) : '?';
      return '<div style="display:flex;flex-direction:column;align-items:center;gap:6px;width:100%;padding:8px;border:1px solid var(--border);border-radius:var(--r);background:var(--surface)">' +
        '<div style="font-family:var(--mono);font-size:13px;color:var(--muted)">' + title + ': <b style="color:var(--accent)">' + s + '</b></div>' +
        '<div class="pk-cards" style="gap:8px;min-height:74px">' + cards + '</div>' +
        '</div>';
    }
    function render() {
      var controls = stage === 'pick'
        ? '<div class="pk-row">' +
            [10, 20, 30].map(function (amt) {
              return '<button type="button" class="pk-opt' + (bet === amt ? ' sel' : '') + '" data-ba="' + amt + '"' + (chips < amt && amt !== bet ? ' disabled' : '') + '>' + amt + '</button>';
            }).join('') +
          '</div>' +
          '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;width:100%">' +
            '<button type="button" class="pk-opt" data-bs="player">Игрок<br><span style="font-size:12px;color:var(--muted)">×2</span></button>' +
            '<button type="button" class="pk-opt" data-bs="banker">Банкир<br><span style="font-size:12px;color:var(--muted)">×1.95</span></button>' +
            '<button type="button" class="pk-opt" data-bs="tie">Ничья<br><span style="font-size:12px;color:var(--muted)">×8</span></button>' +
          '</div>'
        : '<button type="button" class="g-btn" id="bNext" style="margin:0;width:100%;max-width:260px"' + (busy ? ' disabled' : '') + '>' + (round >= 10 || chips <= 0 ? 'Итог' : 'Следующий раунд') + '</button>';

      gameBody.innerHTML =
        '<div class="pk-wrap" style="max-width:392px;gap:10px">' +
          '<div class="pk-hud"><span>Раунд: <b>' + round + '/10</b></span><span>Ставка: <b>' + bet + '</b></span><span>Фишки: <b>' + chips + '</b></span></div>' +
          renderHand('БАНКИР', bHand) +
          renderHand('ИГРОК', pHand) +
          '<div class="pk-note">' + escHtml(note) + '</div>' +
          controls +
        '</div>';

      $$('[data-ba]', gameBody).forEach(function (el) {
        el.onclick = function () { bet = Math.min(chips, parseInt(el.dataset.ba, 10)); sfx('tap'); render(); };
      });
      $$('[data-bs]', gameBody).forEach(function (el) {
        el.onclick = function () { playRound(el.dataset.bs); };
      });
      var nx = $('#bNext'); if (nx) nx.onclick = next;
    }

    gameLobby('cards', 'Баккара', '10 раундов Пунто Банко (старт 100 фишек). Ставь на Игрока (×2), Банкира (×1.95) или Ничью (×8). При ничьей ставки на Игрока/Банкира возвращаются.', 'Играть', begin);
  }

  /* =====================================================================
     13. HEARTS MINI (3 PLAYERS, 24 CARDS: 9..A)
     ===================================================================== */
  function startHeartsMini() {
    var bag = timerBag();
    var NAMES = ['Ты', 'Бот 1', 'Бот 2'];
    var hands, pen, trick, lead, turn, trickNo, busy, note, over;
    gameCleanup = function () { bag.clear(); busy = false; };

    function penaltyVal(c) {
      if (c.s === 1) return 1;
      if (c.s === 0 && c.r === 12) return 5;
      return 0;
    }
    function isLegal(hand, c) {
      if (!trick.length) return true;
      var ls = trick[0].card.s;
      var hasLead = hand.some(function (x) { return x.s === ls; });
      return !hasLead || c.s === ls;
    }
    function trickWinner() {
      var ls = trick[0].card.s;
      var win = trick[0];
      for (var i = 1; i < trick.length; i++) {
        if (trick[i].card.s === ls && trick[i].card.r > win.card.r) win = trick[i];
      }
      return win.who;
    }
    function pickAi(who) {
      var h = hands[who];
      var legal = h.filter(function (c) { return isLegal(h, c); });
      if (!trick.length) {
        legal.sort(function (a, b) { return a.r - b.r; });
        return legal[0];
      }
      var ls = trick[0].card.s;
      var curMax = 0;
      trick.forEach(function (t) { if (t.card.s === ls && t.card.r > curMax) curMax = t.card.r; });
      if (legal[0].s !== ls) {
        // Void: dump Q♠ or highest ♥ or highest card
        var qs = legal.filter(function (c) { return c.s === 0 && c.r === 12; });
        if (qs.length) return qs[0];
        var hs = legal.filter(function (c) { return c.s === 1; }).sort(function (a, b) { return b.r - a.r; });
        if (hs.length) return hs[0];
        legal.sort(function (a, b) { return b.r - a.r; });
        return legal[0];
      }
      // Following suit: duck under curMax if possible
      var under = legal.filter(function (c) { return c.r < curMax; }).sort(function (a, b) { return b.r - a.r; });
      if (under.length) return under[0];
      legal.sort(function (a, b) { return a.r - b.r; });
      return legal[0];
    }
    function playCard(who, card) {
      var h = hands[who];
      var idx = h.indexOf(card);
      if (idx === -1) return;
      h.splice(idx, 1);
      trick.push({ who: who, card: card });
      sfx('tap');
      if (trick.length === 3) {
        var w = trickWinner();
        var pts = 0;
        trick.forEach(function (t) { pts += penaltyVal(t.card); });
        pen[w] += pts;
        note = NAMES[w] + ' забирает взятку' + (pts ? ' (+' + pts + ' штраф)' : '') + '.';
        if (pts && w === 0) sfx('bad');
        else if (pts) sfx('good');
        render();
        bag.after(function () {
          trick = [];
          trickNo++;
          if (trickNo > 8) {
            over = true;
            var best = Math.min(pen[0], pen[1], pen[2]);
            var won = pen[0] <= best;
            var sole = pen[0] < Math.min(pen[1], pen[2]);
            gameFinish({
              icon: 'cards', score: pen[0] + ' штр.', numScore: won ? 1 : 0, won: won, unit: 'сер.',
              rank: sole ? 'Победа! Меньше всех штрафов!' : (won ? 'Делёж первого места!' : 'Победил бот'),
              stats: 'Ты: ' + pen[0] + ' · Бот 1: ' + pen[1] + ' · Бот 2: ' + pen[2],
              share: 'Limodoro · Червы-лайт: ' + pen[0] + ' штр.', again: begin
            });
            return;
          }
          lead = w; turn = w;
          if (turn !== 0) {
            busy = true;
            note = 'Ходит ' + NAMES[turn] + '...';
            render();
            bag.after(stepAi, 500);
          } else {
            busy = false;
            note = 'Твой ход! Взятка ' + trickNo + '/8.';
            render();
          }
        }, 900);
        return;
      }
      turn = (turn + 1) % 3;
      if (turn !== 0) {
        busy = true;
        render();
        bag.after(stepAi, 460);
      } else {
        busy = false;
        note = 'Твой ход (масть ' + SUITS[trick[0].card.s] + ' если есть).';
        render();
      }
    }
    function stepAi() {
      if (!gameAlive || over || turn === 0) return;
      playCard(turn, pickAi(turn));
    }
    function sortH(h) {
      h.sort(function (a, b) { return a.s - b.s || a.r - b.r; });
    }
    function begin() {
      bag.clear();
      var deck = makeDeck(9, 14);
      hands = [deck.splice(0, 8), deck.splice(0, 8), deck.splice(0, 8)];
      hands.forEach(sortH);
      pen = [0, 0, 0]; trick = []; trickNo = 1; over = false;
      lead = 0;
      for (var p = 0; p < 3; p++) {
        if (hands[p].some(function (c) { return c.s === 3 && c.r === 9; })) { lead = p; break; }
      }
      turn = lead;
      busy = turn !== 0;
      note = turn === 0 ? 'Избегай ♥ (+1) и Q♠ (+5). Твой первый ход!' : 'Первым ходит ' + NAMES[turn] + '...';
      render();
      if (busy) bag.after(stepAi, 600);
    }
    function render() {
      var trickHtml = trick.length
        ? trick.map(function (t) {
          return '<div style="text-align:center"><div style="font-size:12px;color:var(--muted);margin-bottom:3px">' + NAMES[t.who] + '</div>' + cardFaceHtml(t.card) + '</div>';
        }).join('')
        : '<span style="font-family:var(--mono);font-size:12px;color:var(--muted)">Ждём карту...</span>';
      var myHtml = hands[0].map(function (c, i) {
        var ok = !busy && turn === 0 && isLegal(hands[0], c);
        var isPen = penaltyVal(c) > 0;
        return compactFaceBtn(c, '', ' data-hm="' + i + '"' + (ok ? '' : ' disabled'), 'width:42px;height:62px;padding:2px;' +
          (ok ? (isPen ? 'border-color:var(--danger);' : 'border-color:var(--accent);') : 'opacity:.45;'));
      }).join('');

      gameBody.innerHTML =
        '<div class="pk-wrap" style="max-width:392px;gap:10px">' +
          '<div class="pk-hud"><span>Ты: <b>' + pen[0] + '</b></span><span>Б1: <b>' + pen[1] + '</b></span><span>Б2: <b>' + pen[2] + '</b></span><span>Вз: <b>' + Math.min(trickNo, 8) + '/8</b></span></div>' +
          '<div style="display:flex;justify-content:center;align-items:center;gap:14px;min-height:112px;width:100%;padding:8px;border:1px solid var(--border);border-radius:var(--r);background:var(--surface)">' + trickHtml + '</div>' +
          '<div class="pk-note">' + escHtml(note) + '</div>' +
          '<div class="pk-cards" style="gap:3px">' + myHtml + '</div>' +
          '<div class="mini-actions">' + actBtn('hmNew', 'Заново', false) + '</div>' +
        '</div>';

      $$('[data-hm]', gameBody).forEach(function (el) {
        el.onclick = function () {
          if (busy || turn !== 0 || over) return;
          var c = hands[0][parseInt(el.dataset.hm, 10)];
          if (!isLegal(hands[0], c)) { sfx('bad'); return; }
          playCard(0, c);
        };
      });
      $('#hmNew').onclick = begin;
    }

    gameLobby('cards', 'Червы-лайт', '3 игрока, 8 взяток (9–A). Каждая ♥ даёт +1 штраф, дама пик Q♠ даёт +5 штрафа. Нужно набрать меньше всех!', 'Играть', begin);
  }

  /* =====================================================================
     14. SPADES MINI (ВЗЯТКИ, 3 PLAYERS, 2 ROUNDS)
     ===================================================================== */
  function startSpadesMini() {
    var bag = timerBag();
    var NAMES = ['Ты', 'Бот 1', 'Бот 2'];
    var hands, bids, taken, pts, trick, round, trickNo, turn, phase, busy, note;
    // phase: 'bid' | 'play' | 'over'
    gameCleanup = function () { bag.clear(); busy = false; };

    function isLegal(h, c) {
      if (!trick.length) return true;
      var ls = trick[0].card.s;
      var hasLead = h.some(function (x) { return x.s === ls; });
      return !hasLead || c.s === ls;
    }
    function trickWinner() {
      var win = trick[0];
      for (var i = 1; i < trick.length; i++) {
        var t = trick[i];
        var wt = win.card.s === 0 ? 1 : 0, tt = t.card.s === 0 ? 1 : 0;
        if (tt > wt || (tt === wt && t.card.s === win.card.s && t.card.r > win.card.r)) win = t;
      }
      return win.who;
    }
    function aiEstimateBid(h) {
      var b = 0;
      h.forEach(function (c) {
        if (c.s === 0 && c.r >= 12) b += 0.85;
        else if (c.s === 0 && c.r >= 10) b += 0.45;
        else if (c.r === 14) b += 0.7;
        else if (c.r === 13) b += 0.35;
      });
      return Math.max(0, Math.min(6, Math.round(b)));
    }
    function pickAi(who) {
      var h = hands[who];
      var legal = h.filter(function (c) { return isLegal(h, c); });
      var wantWin = taken[who] < bids[who];
      if (!trick.length) {
        legal.sort(function (a, b) {
          var sa = a.r + (a.s === 0 ? 6 : 0), sb = b.r + (b.s === 0 ? 6 : 0);
          return wantWin ? sb - sa : sa - sb;
        });
        return legal[0];
      }
      var ls = trick[0].card.s;
      var beaters = legal.filter(function (c) {
        var fake = trick.concat([{ who: who, card: c }]);
        var w = fake[0];
        for (var i = 1; i < fake.length; i++) {
          var t = fake[i];
          var wt = w.card.s === 0 ? 1 : 0, tt = t.card.s === 0 ? 1 : 0;
          if (tt > wt || (tt === wt && t.card.s === w.card.s && t.card.r > w.card.r)) w = t;
        }
        return w.who === who;
      });
      if (wantWin && beaters.length) {
        beaters.sort(function (a, b) {
          return (a.s === 0 ? 10 : 0) + a.r - ((b.s === 0 ? 10 : 0) + b.r);
        });
        return beaters[0];
      }
      var nonBeaters = legal.filter(function (c) { return beaters.indexOf(c) === -1; });
      if (nonBeaters.length) {
        nonBeaters.sort(function (a, b) { return a.r - b.r; });
        return nonBeaters[0];
      }
      legal.sort(function (a, b) { return a.r - b.r; });
      return legal[0];
    }
    function scoreRound() {
      var msg = [];
      for (var p = 0; p < 3; p++) {
        var d;
        if (taken[p] === bids[p]) d = bids[p] * 15 + 20;
        else if (taken[p] > bids[p]) d = bids[p] * 15 + (taken[p] - bids[p]) * 2;
        else d = -20;
        pts[p] += d;
        msg.push(NAMES[p] + ' ' + (d >= 0 ? '+' : '') + d);
      }
      note = 'Раунд ' + round + ': ' + msg.join(' · ');
    }
    function playCard(who, card) {
      var h = hands[who];
      h.splice(h.indexOf(card), 1);
      trick.push({ who: who, card: card });
      sfx('tap');
      if (trick.length === 3) {
        var w = trickWinner();
        taken[w]++;
        note = NAMES[w] + ' взял взятку (' + taken[w] + '/' + bids[w] + ').';
        render();
        bag.after(function () {
          trick = [];
          trickNo++;
          if (trickNo > 8) {
            scoreRound();
            if (round >= 2) {
              phase = 'over';
              var won = pts[0] >= pts[1] && pts[0] >= pts[2];
              gameFinish({
                icon: 'cards', score: pts[0], numScore: pts[0], won: won, unit: 'очк',
                rank: won ? 'Победа по контрактам!' : 'Боты обошли по очкам',
                stats: 'Ты: ' + pts[0] + ' · Б1: ' + pts[1] + ' · Б2: ' + pts[2],
                share: 'Limodoro · Взятки: ' + pts[0] + ' очк', again: begin
              });
              return;
            }
            round++;
            startRound(note + ' · Новый раунд!');
            return;
          }
          turn = w;
          if (turn !== 0) { busy = true; render(); bag.after(stepAi, 480); }
          else { busy = false; note = 'Твой ход! Взятка ' + trickNo + '/8.'; render(); }
        }, 850);
        return;
      }
      turn = (turn + 1) % 3;
      if (turn !== 0) { busy = true; render(); bag.after(stepAi, 450); }
      else { busy = false; note = 'Твой ход (козырь ♠).'; render(); }
    }
    function stepAi() {
      if (!gameAlive || phase !== 'play' || turn === 0) return;
      playCard(turn, pickAi(turn));
    }
    function startRound(intro) {
      var deck = makeDeck(9, 14);
      hands = [deck.splice(0, 8), deck.splice(0, 8), deck.splice(0, 8)];
      hands.forEach(function (h) { h.sort(function (a, b) { return a.s - b.s || a.r - b.r; }); });
      bids = [0, aiEstimateBid(hands[1]), aiEstimateBid(hands[2])];
      taken = [0, 0, 0];
      trick = []; trickNo = 1; turn = (round - 1) % 3;
      phase = 'bid'; busy = false;
      note = intro || 'Закажи, сколько взяток возьмёшь (козырь ♠).';
      render();
    }
    function setBid(b) {
      if (phase !== 'bid') return;
      bids[0] = b;
      phase = 'play';
      sfx('good');
      if (turn !== 0) {
        busy = true;
        note = 'Заказ: ' + bids[0] + '. Первым ходит ' + NAMES[turn] + '...';
        render();
        bag.after(stepAi, 520);
      } else {
        note = 'Заказ принят (' + b + '). Твой первый ход!';
        render();
      }
    }
    function begin() {
      bag.clear();
      pts = [0, 0, 0];
      round = 1;
      startRound();
    }
    function render() {
      var trickHtml = trick.length
        ? trick.map(function (t) {
          return '<div style="text-align:center"><div style="font-size:12px;color:var(--muted);margin-bottom:3px">' + NAMES[t.who] + '</div>' + cardFaceHtml(t.card) + '</div>';
        }).join('')
        : '<span style="font-family:var(--mono);font-size:12px;color:var(--muted)">Козырь: ♠</span>';

      var bidUi = '';
      if (phase === 'bid') {
        bidUi = '<div style="font-family:var(--mono);font-size:12px;color:var(--muted)">Закажи взятки (Б1: ' + bids[1] + ', Б2: ' + bids[2] + '):</div>' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:6px;width:100%">' +
          [0,1,2,3,4,5,6,7,8].map(function (b) {
            return '<button type="button" class="pk-opt" data-sb="' + b + '" style="width:46px;min-width:44px;min-height:44px;padding:0;font-size:15px">' + b + '</button>';
          }).join('') + '</div>';
      }
      var myHtml = hands[0].map(function (c, i) {
        var ok = phase === 'play' && !busy && turn === 0 && isLegal(hands[0], c);
        return compactFaceBtn(c, '', ' data-sp="' + i + '"' + (ok ? '' : ' disabled'), 'width:42px;height:62px;padding:2px;' +
          (phase === 'bid' ? 'opacity:.92;cursor:default;' : (ok ? 'border-color:var(--accent);' : 'opacity:.45;')));
      }).join('');

      gameBody.innerHTML =
        '<div class="pk-wrap" style="max-width:392px;gap:8px">' +
          '<div class="pk-hud"><span>Р: <b>' + round + '/2</b></span><span>Ты: <b>' + pts[0] + '</b> (' + taken[0] + '/' + (phase === 'bid' ? '?' : bids[0]) + ')</span><span>Б1: <b>' + pts[1] + '</b></span><span>Б2: <b>' + pts[2] + '</b></span></div>' +
          '<div style="display:flex;justify-content:center;align-items:center;gap:14px;min-height:106px;width:100%;padding:8px;border:1px solid var(--border);border-radius:var(--r);background:var(--surface)">' + trickHtml + '</div>' +
          bidUi +
          '<div class="pk-note">' + escHtml(note) + '</div>' +
          '<div class="pk-cards" style="gap:3px">' + myHtml + '</div>' +
          '<div class="mini-actions">' + actBtn('spbNew', 'Заново', false) + '</div>' +
        '</div>';

      $$('[data-sb]', gameBody).forEach(function (el) {
        el.onclick = function () { setBid(parseInt(el.dataset.sb, 10)); };
      });
      $$('[data-sp]', gameBody).forEach(function (el) {
        el.onclick = function () {
          if (phase !== 'play' || busy || turn !== 0) return;
          var c = hands[0][parseInt(el.dataset.sp, 10)];
          if (!isLegal(hands[0], c)) { sfx('bad'); return; }
          playCard(0, c);
        };
      });
      $('#spbNew').onclick = begin;
    }

    gameLobby('cards', 'Взятки', 'Пиковый контракт на 3 игроков (2 раунда по 8 взяток). Точный заказ = заказ×15 + 20, перебор = +2 за лишнюю, недобор = −20. Козырь — пики ♠.', 'Играть', begin);
  }

  /* =====================================================================
     15. FARKLE / ЗОНК (1000)
     ===================================================================== */
  function farkleScore(vals) {
    if (!vals.length) return { score: 0, valid: false };
    var cnt = [0, 0, 0, 0, 0, 0, 0];
    vals.forEach(function (v) { cnt[v]++; });
    if (vals.length === 6) {
      var straight = true;
      for (var s = 1; s <= 6; s++) if (cnt[s] !== 1) straight = false;
      if (straight) return { score: 1500, valid: true };
    }
    var score = 0;
    var normalValid = true;
    for (var d = 1; d <= 6; d++) {
      var c = cnt[d];
      if (!c) continue;
      if (c >= 3) {
        var base = d === 1 ? 1000 : d * 100;
        var mult = c === 3 ? 1 : (c === 4 ? 2 : (c === 5 ? 3 : 4));
        score += base * mult;
      } else if (d === 1) {
        score += c * 100;
      } else if (d === 5) {
        score += c * 50;
      } else {
        normalValid = false;
      }
    }
    if (vals.length === 6) {
      var pairs = 0;
      for (var p = 1; p <= 6; p++) {
        if (cnt[p] === 2) pairs++;
        else if (cnt[p] === 4) pairs += 2;
      }
      if (pairs === 3 && (!normalValid || 750 > score)) {
        return { score: 750, valid: true };
      }
    }
    if (!normalValid) return { score: 0, valid: false };
    return { score: score, valid: score > 0 };
  }
  function farkleHasScore(vals) {
    var cnt = [0, 0, 0, 0, 0, 0, 0];
    vals.forEach(function (v) { cnt[v]++; });
    if (cnt[1] > 0 || cnt[5] > 0) return true;
    for (var d = 1; d <= 6; d++) if (cnt[d] >= 3) return true;
    if (vals.length === 6) {
      var pairs = 0;
      for (var p = 1; p <= 6; p++) if (cnt[p] === 2) pairs++; else if (cnt[p] === 4) pairs += 2;
      if (pairs === 3) return true;
    }
    return false;
  }

  function startFarkle() {
    var bag = timerBag();
    var round, total, pot, dice, locked, sel, rolled, busted, note;
    gameCleanup = function () { bag.clear(); };

    function selVals() {
      var out = [];
      for (var i = 0; i < 6; i++) if (!locked[i] && sel[i]) out.push(dice[i]);
      return out;
    }
    function activeCount() {
      var c = 0;
      for (var i = 0; i < 6; i++) if (!locked[i]) c++;
      return c;
    }
    function nextRound() {
      if (round >= 6) {
        var won = total >= 1200;
        gameFinish({
          icon: 'dice', score: total, numScore: total, won: won, unit: 'очк',
          rank: total >= 4500 ? 'Мастер Зонка!' : (won ? 'Отличный результат!' : 'Попробуй ещё'),
          stats: '6 раундов · итог: ' + total + ' очк',
          share: 'Limodoro · Зонк (1000): ' + total + ' очк', again: begin
        });
        return;
      }
      round++; pot = 0; locked = [false, false, false, false, false, false];
      sel = [false, false, false, false, false, false];
      rolled = false; busted = false;
      note = 'Раунд ' + round + '/6. Бросай 6 костей!';
      render();
    }
    function doRoll() {
      if (busted) { nextRound(); return; }
      if (rolled) {
        var sv = selVals();
        var ev = farkleScore(sv);
        if (!ev.valid) { sfx('bad'); note = 'Сначала выбери зачётные кости (1, 5, тройка...).'; render(); return; }
        pot += ev.score;
        var selCnt = 0;
        for (var i = 0; i < 6; i++) {
          if (sel[i]) { locked[i] = true; sel[i] = false; selCnt++; }
        }
        if (activeCount() === 0) {
          locked = [false, false, false, false, false, false];
          note = 'Горячие кости! Все 6 перебрасываются!';
          sfx('clear');
        }
      }
      var act = [];
      for (var j = 0; j < 6; j++) {
        if (!locked[j]) { dice[j] = 1 + rnd(6); act.push(dice[j]); }
      }
      rolled = true;
      sel = [false, false, false, false, false, false];
      if (!farkleHasScore(act)) {
        busted = true; pot = 0;
        sfx('over'); haptic(16);
        note = 'ЗОНК! Нет зачётных костей — банк раунда сгорел.';
      } else {
        sfx('tap'); haptic(6);
        note = 'Выбери кости: отложи и брось дальше или забери банк!';
      }
      render();
    }
    function doBank() {
      if (!rolled || busted) return;
      var sv = selVals();
      var ev = farkleScore(sv);
      if (!ev.valid) { sfx('bad'); note = 'Выбери хотя бы одну зачётную комбинацию!'; render(); return; }
      var gain = pot + ev.score;
      total += gain;
      sfx('win'); haptic(10);
      note = 'Забрано +' + gain + ' очк!';
      nextRound();
    }
    function begin() {
      bag.clear();
      round = 1; total = 0; pot = 0;
      dice = [1, 2, 3, 4, 5, 6];
      locked = [false, false, false, false, false, false];
      sel = [false, false, false, false, false, false];
      rolled = false; busted = false;
      note = '1=100, 5=50, 3×N=N×100 (1:1000), стрит=1500, 3 пары=750.';
      render();
    }
    function render() {
      var sv = selVals();
      var ev = farkleScore(sv);
      var canAct = rolled && !busted && ev.valid;
      var diceHtml = dice.map(function (v, i) {
        if (!rolled) return '<div class="dice-btn" style="opacity:.35;cursor:default">' + dieSvg(v) + '</div>';
        return dieBtnHtml(v, i, sel[i], locked[i] ? 'used' : '', locked[i] || busted);
      }).join('');
      gameBody.innerHTML =
        '<div class="pk-wrap" style="max-width:392px;gap:12px">' +
          '<div class="pk-hud"><span>Раунд: <b>' + round + '/6</b></span><span>Банк: <b>' + pot + '</b></span><span>Всего: <b>' + total + '</b></span></div>' +
          '<div class="dice-row" style="max-width:210px;gap:8px">' + diceHtml + '</div>' +
          '<div style="font-family:var(--mono);font-size:13px;color:' + (sv.length && !ev.valid ? 'var(--danger)' : 'var(--accent)') + ';min-height:20px">' +
            (sv.length ? (ev.valid ? 'Выбрано: +' + ev.score + ' (итого в банке: ' + (pot + ev.score) + ')' : 'В выборе есть незачётные кости') : (rolled && !busted ? 'Тапай зачётные кости' : ' ')) +
          '</div>' +
          '<div class="pk-note">' + escHtml(note) + '</div>' +
          '<div class="pk-row" style="gap:8px">' +
            '<button type="button" class="g-btn" id="fkRoll" style="margin:0;flex:1;min-width:140px;height:48px"' + (rolled && !busted && !ev.valid ? ' disabled' : '') + '>' +
              (busted ? (round >= 6 ? 'Итог' : 'След. раунд') : (rolled ? 'Отложить и бросить' : 'Бросить')) +
            '</button>' +
            (rolled && !busted ? '<button type="button" class="g-tonal" id="fkBank" style="margin:0;flex:1;min-width:130px;height:48px"' + (canAct ? '' : ' disabled') + '>Забрать +' + (pot + (ev.valid ? ev.score : 0)) + '</button>' : '') +
          '</div>' +
          '<div style="font-family:var(--mono);font-size:12px;color:var(--muted);text-align:center;line-height:1.45">1=100 · 5=50 · 3×N=N×100 (3×1=1000)<br>4×/5×/6× умножают ×2/×3/×4 · Стрит 1500 · 3 пары 750</div>' +
        '</div>';

      $$('[data-die]', gameBody).forEach(function (el) {
        el.onclick = function () {
          if (!rolled || busted) return;
          var i = parseInt(el.dataset.die, 10);
          if (locked[i]) return;
          sel[i] = !sel[i]; sfx('tap'); haptic(3); render();
        };
      });
      $('#fkRoll').onclick = doRoll;
      var bk = $('#fkBank'); if (bk) bk.onclick = doBank;
    }

    gameLobby('dice', 'Зонк (1000)', '6 костей на 6 раундов. Откладывай зачётные кости (1, 5, тройки, стрит, 3 пары) и решай: рисковать дальше или забрать банк!', 'Играть', begin);
  }

  /* =====================================================================
     16. PIG DICE (СВИНЬЯ)
     ===================================================================== */
  function startPigDice() {
    var bag = timerBag();
    var myScore, aiScore, pot, die, turn, busy, note, over;
    gameCleanup = function () { bag.clear(); busy = false; };

    function checkWin() {
      if (myScore >= 100 || aiScore >= 100) {
        over = true; busy = true;
        var won = myScore >= 100;
        render();
        bag.after(function () {
          gameFinish({
            icon: 'dice', score: myScore + ':' + aiScore, numScore: won ? 1 : 0, won: won, unit: 'сер.',
            rank: won ? 'Первым дошёл до 100!' : 'ИИ добрался до 100',
            stats: 'Ты: ' + myScore + ' · ИИ: ' + aiScore,
            share: 'Limodoro · Свинья: ' + myScore + ':' + aiScore, again: begin
          });
        }, 520);
        return true;
      }
      return false;
    }
    function runAi() {
      if (!gameAlive || over || turn !== 'ai') return;
      var d = 1 + rnd(6);
      die = d;
      if (d === 1) {
        pot = 0;
        sfx('bad');
        note = 'ИИ выбросил 1! Банк хода сгорел. Твой ход!';
        turn = 'me'; busy = false;
        render();
        return;
      }
      pot += d;
      sfx('tap');
      if (aiScore + pot >= 100 || pot >= 20) {
        aiScore += pot;
        var banked = pot;
        pot = 0;
        note = 'ИИ остановился и забрал +' + banked + '. Твой ход!';
        if (checkWin()) return;
        turn = 'me'; busy = false;
        render();
        return;
      }
      note = 'ИИ выбросил ' + d + ' (в банке ' + pot + '). Бросает ещё...';
      render();
      bag.after(runAi, 680);
    }
    function myRoll() {
      if (busy || over || turn !== 'me') return;
      var d = 1 + rnd(6);
      die = d;
      if (d === 1) {
        pot = 0;
        sfx('bad'); haptic(16);
        note = 'Выпала единица! Банк сгорел. Ход ИИ...';
        turn = 'ai'; busy = true;
        render();
        bag.after(runAi, 720);
        return;
      }
      pot += d;
      sfx('good'); haptic(5);
      note = 'Выпало ' + d + '! В банке +' + pot + '. Рискнуть или забрать?';
      render();
    }
    function myHold() {
      if (busy || over || turn !== 'me' || pot <= 0) return;
      myScore += pot;
      var gained = pot;
      pot = 0;
      sfx('clear'); haptic(8);
      if (checkWin()) return;
      note = 'Ты забрал +' + gained + '. Ход ИИ...';
      turn = 'ai'; busy = true;
      render();
      bag.after(runAi, 720);
    }
    function begin() {
      bag.clear();
      myScore = 0; aiScore = 0; pot = 0; die = 1; turn = 'me'; busy = false; over = false;
      note = 'Первый до 100 побеждает. Единица сжигает банк хода!';
      render();
    }
    function bar(label, val, accent) {
      var pct = Math.min(100, val);
      return '<div style="width:100%"><div style="display:flex;justify-content:space-between;font-family:var(--mono);font-size:13px;margin-bottom:3px">' +
        '<span>' + label + '</span><b style="color:' + (accent ? 'var(--accent)' : 'var(--strong)') + '">' + val + '/100</b></div>' +
        '<div style="height:10px;border-radius:5px;background:var(--surface-3);overflow:hidden">' +
        '<div style="height:100%;width:' + pct + '%;background:' + (accent ? 'var(--accent)' : 'var(--muted)') + ';transition:width .2s"></div></div></div>';
    }
    function render() {
      gameBody.innerHTML =
        '<div class="pk-wrap" style="max-width:360px;gap:14px">' +
          bar('ТЫ', myScore, true) +
          bar('ИИ (стоп на 20)', aiScore, false) +
          '<div style="display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 0">' +
            '<div class="dice-btn" style="width:76px;height:76px;cursor:default;border-color:' + (die === 1 ? 'var(--danger)' : 'var(--accent)') + '">' + dieSvg(die) + '</div>' +
            '<div style="font-family:var(--mono);font-size:14px;color:var(--strong)">Банк хода: <b style="color:var(--accent)">' + pot + '</b></div>' +
          '</div>' +
          '<div class="pk-note">' + escHtml(note) + '</div>' +
          '<div class="pk-row" style="gap:10px">' +
            '<button type="button" class="g-btn" id="pgRoll" style="margin:0;flex:1;height:50px"' + (busy || over ? ' disabled' : '') + '>Бросить</button>' +
            '<button type="button" class="g-tonal" id="pgHold" style="margin:0;flex:1;height:50px"' + (busy || over || !pot ? ' disabled' : '') + '>Стоп (+' + pot + ')</button>' +
          '</div>' +
          '<div class="mini-actions">' + actBtn('pgNew', 'Заново', false) + '</div>' +
        '</div>';

      $('#pgRoll').onclick = myRoll;
      $('#pgHold').onclick = myHold;
      $('#pgNew').onclick = begin;
    }

    gameLobby('dice', 'Свинья', 'Бросай кубик и копи банк хода. Выпадет 1 — банк сгорает и ход переходит к ИИ. Нажми «Стоп», чтобы записать очки. Цель: 100!', 'Играть', begin);
  }

  /* =====================================================================
     17. SHUT THE BOX (ЗАКРОЙ КОРОБКУ)
     ===================================================================== */
  function shutboxCanSum(openTiles, target) {
    if (target === 0) return true;
    if (target < 0 || !openTiles.length) return false;
    var first = openTiles[0], rest = openTiles.slice(1);
    return shutboxCanSum(rest, target - first) || shutboxCanSum(rest, target);
  }

  function startShutBox() {
    var bag = timerBag();
    var shut, sel, dice, rolled, rollSum, over, note;
    gameCleanup = function () { bag.clear(); };

    function openList() {
      var o = [];
      for (var i = 1; i <= 9; i++) if (!shut[i]) o.push(i);
      return o;
    }
    function sumLeft() {
      var s = 0;
      for (var i = 1; i <= 9; i++) if (!shut[i]) s += i;
      return s;
    }
    function selSum() {
      var s = 0;
      for (var i = 1; i <= 9; i++) if (sel[i]) s += i;
      return s;
    }
    function finish() {
      var left = sumLeft();
      var won = left <= 12;
      gameFinish({
        icon: 'dice', score: left, numScore: left, won: won, unit: 'ост.',
        rank: left === 0 ? 'Коробка полностью закрыта!' : (left <= 6 ? 'Почти идеально!' : (won ? 'Хороший результат' : 'Попробуй ещё')),
        stats: 'осталось цифр: [' + (openList().join(', ') || 'нет') + ']',
        share: 'Limodoro · Закрой коробку: осталось ' + left, again: begin
      });
    }
    function roll() {
      if (rolled || over) return;
      var oneDie = shut[7] && shut[8] && shut[9];
      dice = oneDie ? [1 + rnd(6)] : [1 + rnd(6), 1 + rnd(6)];
      rollSum = dice.reduce(function (a, b) { return a + b; }, 0);
      sel = {};
      rolled = true;
      if (!shutboxCanSum(openList(), rollSum)) {
        over = true;
        sfx('over'); haptic(16);
        note = 'Выпало ' + rollSum + ' — комбинации не осталось! Итог: ' + sumLeft() + '.';
        render();
        bag.after(finish, 1100);
        return;
      }
      sfx('tap'); haptic(6);
      note = 'Выпало ' + rollSum + '. Закрой открытые цифры с такой суммой.';
      render();
    }
    function confirm() {
      if (!rolled || over || selSum() !== rollSum) return;
      for (var i = 1; i <= 9; i++) if (sel[i]) { shut[i] = true; sel[i] = false; }
      rolled = false;
      sfx('good'); haptic(8);
      if (sumLeft() === 0) {
        over = true;
        render();
        bag.after(finish, 480);
        return;
      }
      note = 'Отлично! Бросай снова' + (shut[7] && shut[8] && shut[9] ? ' (теперь 1 кость!).' : '.');
      render();
    }
    function begin() {
      bag.clear();
      shut = {}; sel = {}; dice = []; rolled = false; rollSum = 0; over = false;
      note = 'Брось кости и закрой любые плитки, сумма которых равна выпавшему числу.';
      render();
    }
    function render() {
      var tilesHtml = '';
      for (var i = 1; i <= 9; i++) {
        var isShut = !!shut[i], isSel = !!sel[i];
        var cls = 'pk-cell' + (isSel ? ' sel' : '') + (isShut ? ' shaded' : '');
        tilesHtml += '<button type="button" class="' + cls + '" data-sb="' + i + '" style="width:56px;height:52px;font-size:18px;' +
          (isShut ? 'opacity:.28;cursor:default;' : '') + '"' + (isShut || !rolled || over ? ' disabled' : '') + '>' + i + '</button>';
      }
      var diceHtml = dice.length
        ? dice.map(function (v) { return '<div class="dice-btn" style="width:58px;height:58px;cursor:default;border-color:var(--accent)">' + dieSvg(v) + '</div>'; }).join('')
        : '<div style="font-family:var(--mono);font-size:13px;color:var(--muted)">Ждём бросок</div>';
      var curS = selSum();
      var ready = rolled && curS === rollSum;

      gameBody.innerHTML =
        '<div class="pk-wrap" style="max-width:360px;gap:12px">' +
          '<div class="pk-hud"><span>Остаток: <b>' + sumLeft() + '</b></span><span>Костей: <b>' + (shut[7] && shut[8] && shut[9] ? 1 : 2) + '</b></span></div>' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:6px;width:100%">' + tilesHtml + '</div>' +
          '<div class="dice-row" style="min-height:60px;align-items:center">' + diceHtml + '</div>' +
          '<div style="font-family:var(--mono);font-size:14px;color:' + (ready ? 'var(--accent)' : 'var(--muted)') + '">' +
            (rolled && !over ? 'Выбрано: ' + curS + ' / ' + rollSum : ' ') +
          '</div>' +
          '<div class="pk-note">' + escHtml(note) + '</div>' +
          (rolled
            ? '<button type="button" class="g-btn" id="sbOk" style="margin:0;width:100%;max-width:240px"' + (ready && !over ? '' : ' disabled') + '>Закрыть (' + curS + ')</button>'
            : '<button type="button" class="g-btn" id="sbRoll" style="margin:0;width:100%;max-width:240px"' + (over ? ' disabled' : '') + '>Бросить</button>') +
          '<div class="mini-actions">' + actBtn('sbNew', 'Заново', false) + '</div>' +
        '</div>';

      $$('[data-sb]', gameBody).forEach(function (el) {
        el.onclick = function () {
          if (!rolled || over) return;
          var i = parseInt(el.dataset.sb, 10);
          if (shut[i]) return;
          sel[i] = !sel[i]; sfx('tap'); haptic(3); render();
        };
      });
      var rb = $('#sbRoll'); if (rb) rb.onclick = roll;
      var ok = $('#sbOk'); if (ok) ok.onclick = confirm;
      $('#sbNew').onclick = begin;
    }

    gameLobby('dice', 'Закрой коробку', 'Закрывай плитки 1–9 в сумму броска. Когда 7, 8 и 9 закрыты, бросается 1 кость. Цель — оставить 0!', 'Играть', begin);
  }

  /* =====================================================================
     18. LIAR'S DICE (ВЕРЮ-НЕ-ВЕРЮ)
     ===================================================================== */
  function startLiarDice() {
    var bag = timerBag();
    var myDice, aiDice, curBid, myCnt, myFace, turn, phase, busy, note, revealInfo;
    // phase: 'play' | 'reveal' | 'over'
    gameCleanup = function () { bag.clear(); busy = false; };

    function isHigher(c, f, bid) {
      if (!bid) return c >= 1 && f >= 2 && f <= 6;
      return c > bid.c || (c === bid.c && f > bid.f);
    }
    function countMatches(diceArr, face) {
      var k = 0;
      diceArr.forEach(function (v) { if (v === 1 || v === face) k++; });
      return k;
    }
    function rollRound() {
      myDice = []; aiDice = [];
      for (var i = 0; i < myDiceLen; i++) myDice.push(1 + rnd(6));
      for (var j = 0; j < aiDiceLen; j++) aiDice.push(1 + rnd(6));
      curBid = null;
      myCnt = 1; myFace = 2;
      revealInfo = null;
      phase = 'play';
    }
    var myDiceLen = 4, aiDiceLen = 4;

    function resolveBluff(caller) {
      var bidder = caller === 'me' ? 'ai' : 'me';
      var actual = countMatches(myDice, curBid.f) + countMatches(aiDice, curBid.f);
      var bidTrue = actual >= curBid.c;
      var loser = bidTrue ? caller : bidder;
      if (loser === 'me') myDiceLen--; else aiDiceLen--;
      revealInfo = { caller: caller, bid: snap(curBid), actual: actual, loser: loser };
      phase = 'reveal';
      busy = false;
      sfx(loser === 'ai' ? 'win' : 'bad');
      haptic(loser === 'ai' ? 10 : 16);
      note = (caller === 'me' ? 'Ты крикнул Блеф! ' : 'ИИ крикнул Блеф! ') +
        'Ставка ' + curBid.c + '×' + curBid.f + ', всего с «1»: ' + actual + '. ' +
        (loser === 'ai' ? 'ИИ теряет кость!' : 'Ты теряешь кость!');
      render();
    }
    function afterReveal() {
      if (myDiceLen <= 0 || aiDiceLen <= 0) {
        phase = 'over';
        var won = aiDiceLen <= 0;
        gameFinish({
          icon: 'dice', score: won ? 'Победа' : 'Поражение', numScore: won ? 1 : 0, won: won, unit: 'сер.',
          rank: won ? 'Ты перехитрил ИИ!' : 'Кости закончились',
          stats: 'осталось костей — ты: ' + myDiceLen + ', ИИ: ' + aiDiceLen,
          share: 'Limodoro · Верю-не-верю: ' + (won ? 'победа' : 'поражение'), again: begin
        });
        return;
      }
      turn = revealInfo.loser; // loser starts next round
      rollRound();
      if (turn === 'ai') {
        busy = true;
        note = 'Новый раунд! Ход ИИ...';
        render();
        bag.after(runAi, 700);
      } else {
        note = 'Новый раунд! Твоя первая ставка.';
        render();
      }
    }
    function runAi() {
      if (!gameAlive || phase !== 'play' || turn !== 'ai') return;
      var totalDice = myDiceLen + aiDiceLen;
      if (curBid) {
        var own = countMatches(aiDice, curBid.f);
        var exp = own + myDiceLen / 3;
        var excess = curBid.c - exp;
        if (curBid.c > totalDice || excess >= 1.15 || (excess >= 0.65 && Math.random() < 0.45)) {
          resolveBluff('ai');
          return;
        }
      }
      // Choose best face in AI hand
      var bestF = 2, bestOwn = -1;
      for (var f = 2; f <= 6; f++) {
        var cnt = countMatches(aiDice, f);
        if (cnt > bestOwn) { bestOwn = cnt; bestF = f; }
      }
      var nextBid = null;
      if (!curBid) {
        nextBid = { c: Math.max(1, Math.min(totalDice, Math.round(bestOwn * 0.8 + myDiceLen * 0.2))), f: bestF };
      } else {
        if (bestF > curBid.f && curBid.c <= totalDice) nextBid = { c: curBid.c, f: bestF };
        else if (curBid.f < 6 && Math.random() < 0.4) nextBid = { c: curBid.c, f: curBid.f + 1 };
        else if (curBid.c + 1 <= totalDice) nextBid = { c: curBid.c + 1, f: bestF };
        else { resolveBluff('ai'); return; }
      }
      curBid = nextBid;
      // Bump player's suggested controls above curBid
      if (curBid.f < 6) { myCnt = curBid.c; myFace = curBid.f + 1; }
      else { myCnt = Math.min(totalDice, curBid.c + 1); myFace = 2; }
      turn = 'me'; busy = false;
      sfx('tap');
      note = 'ИИ ставит: ' + curBid.c + ' × ' + curBid.f + '. Повышай или жми «Блеф!»';
      render();
    }
    function submitBid() {
      if (busy || phase !== 'play' || turn !== 'me') return;
      if (!isHigher(myCnt, myFace, curBid)) { sfx('bad'); note = 'Ставка должна быть выше текущей!'; render(); return; }
      curBid = { c: myCnt, f: myFace };
      turn = 'ai'; busy = true;
      sfx('tap');
      note = 'Твоя ставка: ' + curBid.c + ' × ' + curBid.f + '. ИИ думает...';
      render();
      bag.after(runAi, 680);
    }
    function begin() {
      bag.clear();
      myDiceLen = 4; aiDiceLen = 4; turn = 'me'; busy = false;
      rollRound();
      note = 'Единицы (1) считаются за любую грань! Сделай первую ставку.';
      render();
    }
    function render() {
      var totalDice = myDiceLen + aiDiceLen;
      var aiHtml = aiDice.map(function (v) {
        if (phase !== 'reveal') {
          return '<div class="dice-btn" style="width:46px;height:46px;cursor:default;font-family:var(--mono);font-size:18px;font-weight:700;color:var(--muted)">?</div>';
        }
        var hit = revealInfo && (v === 1 || v === revealInfo.bid.f);
        return '<div class="dice-btn' + (hit ? ' held' : '') + '" style="width:46px;height:46px;cursor:default">' + dieSvg(v) + '</div>';
      }).join('');
      var myHtml = myDice.map(function (v) {
        var hit = phase === 'reveal' && revealInfo && (v === 1 || v === revealInfo.bid.f);
        var wild = phase === 'play' && v === 1;
        return '<div class="dice-btn' + (hit || wild ? ' held' : '') + '" style="width:50px;height:50px;cursor:default">' + dieSvg(v) + '</div>';
      }).join('');

      var validRaise = isHigher(myCnt, myFace, curBid) && myCnt <= totalDice;
      var ctrlHtml = '';
      if (phase === 'play' && turn === 'me') {
        ctrlHtml =
          '<div class="pk-row" style="gap:10px">' +
            '<div style="display:flex;align-items:center;border:1px solid var(--border-strong);border-radius:var(--r-sm);overflow:hidden">' +
              '<button type="button" class="mini-act" id="ldCM" style="border:none;border-radius:0;min-width:44px">−</button>' +
              '<span style="min-width:40px;text-align:center;font-family:var(--mono);font-size:15px;font-weight:700;color:var(--strong)">' + myCnt + '</span>' +
              '<button type="button" class="mini-act" id="ldCP" style="border:none;border-radius:0;min-width:44px">+</button>' +
            '</div>' +
            '<span style="font-family:var(--mono);color:var(--muted)">×</span>' +
            '<div style="display:flex;align-items:center;border:1px solid var(--border-strong);border-radius:var(--r-sm);overflow:hidden">' +
              '<button type="button" class="mini-act" id="ldFM" style="border:none;border-radius:0;min-width:44px">−</button>' +
              '<span style="min-width:40px;text-align:center;font-family:var(--mono);font-size:15px;font-weight:700;color:var(--accent)">' + myFace + '</span>' +
              '<button type="button" class="mini-act" id="ldFP" style="border:none;border-radius:0;min-width:44px">+</button>' +
            '</div>' +
          '</div>' +
          '<div class="pk-row" style="gap:8px">' +
            '<button type="button" class="g-btn" id="ldBid" style="margin:0;flex:1;height:48px"' + (validRaise ? '' : ' disabled') + '>Ставка ' + myCnt + '×' + myFace + '</button>' +
            (curBid ? '<button type="button" class="g-tonal" id="ldBluff" style="margin:0;flex:1;height:48px;color:var(--danger);border-color:var(--danger)">Блеф!</button>' : '') +
          '</div>';
      } else if (phase === 'reveal') {
        ctrlHtml = '<button type="button" class="g-btn" id="ldNext" style="margin:0;width:100%;max-width:240px">' + (myDiceLen <= 0 || aiDiceLen <= 0 ? 'Итог' : 'Следующий раунд') + '</button>';
      }

      gameBody.innerHTML =
        '<div class="pk-wrap" style="max-width:360px;gap:10px">' +
          '<div class="pk-hud"><span>ИИ: <b>' + aiDiceLen + '</b> кост.</span><span>Всего: <b>' + totalDice + '</b></span><span>Ты: <b>' + myDiceLen + '</b> кост.</span></div>' +
          '<div style="font-family:var(--mono);font-size:12px;color:var(--muted)">Стакан ИИ:</div>' +
          '<div class="dice-row">' + aiHtml + '</div>' +
          '<div style="font-family:var(--mono);font-size:15px;color:var(--strong);padding:6px 12px;border:1px solid var(--border);border-radius:var(--r);background:var(--surface)">' +
            'Ставка: <b style="color:var(--accent)">' + (curBid ? curBid.c + ' × ' + curBid.f : '—') + '</b>' +
          '</div>' +
          '<div style="font-family:var(--mono);font-size:12px;color:var(--muted)">Твои кости (1 = джокер):</div>' +
          '<div class="dice-row">' + myHtml + '</div>' +
          '<div class="pk-note">' + escHtml(note) + '</div>' +
          ctrlHtml +
          '<div class="mini-actions">' + actBtn('ldNew', 'Заново', false) + '</div>' +
        '</div>';

      var cm = $('#ldCM'); if (cm) cm.onclick = function () { myCnt = Math.max(1, myCnt - 1); render(); };
      var cp = $('#ldCP'); if (cp) cp.onclick = function () { myCnt = Math.min(totalDice, myCnt + 1); render(); };
      var fm = $('#ldFM'); if (fm) fm.onclick = function () { myFace = Math.max(2, myFace - 1); render(); };
      var fp = $('#ldFP'); if (fp) fp.onclick = function () { myFace = Math.min(6, myFace + 1); render(); };
      var bid = $('#ldBid'); if (bid) bid.onclick = submitBid;
      var bl = $('#ldBluff'); if (bl) bl.onclick = function () { if (!busy && curBid) resolveBluff('me'); };
      var nx = $('#ldNext'); if (nx) nx.onclick = afterReveal;
      $('#ldNew').onclick = begin;
    }

    gameLobby('dice', 'Верю-не-верю', 'Блеф на костях против ИИ (по 4 кости, «1» — джокер!). Повышай ставку (кол-во × грань) или жми «Блеф!», чтобы вскрыть оба стакана.', 'Играть', begin);
  }

  /* =====================================================================
     19. YAHTZEE (10 CATEGORIES)
     ===================================================================== */
  var Y_CATS = [
    { id: 'ones', lbl: 'Единицы (1)' },
    { id: 'twos', lbl: 'Двойки (2)' },
    { id: 'threes', lbl: 'Тройки (3)' },
    { id: 'fours', lbl: 'Четвёрки (4)' },
    { id: 'fives', lbl: 'Пятёрки (5)' },
    { id: 'sixes', lbl: 'Шестёрки (6)' },
    { id: 'trips', lbl: 'Сет (3+)' },
    { id: 'full', lbl: 'Фулл-хаус' },
    { id: 'straight', lbl: 'Стрит' },
    { id: 'yahtzee', lbl: 'Ятцы (5)' }
  ];
  function yahtzeeScoreCat(dice, id) {
    var cnt = [0, 0, 0, 0, 0, 0, 0];
    var sum = 0;
    dice.forEach(function (v) { cnt[v]++; sum += v; });
    var mapNum = { ones: 1, twos: 2, threes: 3, fours: 4, fives: 5, sixes: 6 };
    if (mapNum[id]) return cnt[mapNum[id]] * mapNum[id];
    var vals = Object.keys(cnt).map(function (k) { return cnt[k]; });
    if (id === 'trips') return vals.some(function (c) { return c >= 3; }) ? sum : 0;
    if (id === 'full') return (vals.indexOf(3) !== -1 && vals.indexOf(2) !== -1) ? 25 : 0;
    if (id === 'yahtzee') return vals.indexOf(5) !== -1 ? 50 : 0;
    if (id === 'straight') {
      var u = [1, 2, 3, 4, 5, 6].map(function (x) { return cnt[x] > 0 ? 1 : 0; });
      var run = 0, best = 0;
      u.forEach(function (b) { run = b ? run + 1 : 0; if (run > best) best = run; });
      if (best >= 5) return 40;
      if (best >= 4) return 30;
      return 0;
    }
    return 0;
  }

  function startYahtzee() {
    var bag = timerBag();
    var dice, held, rollsLeft, scores, turn, note;
    gameCleanup = function () { bag.clear(); };

    function upperSum() {
      var s = 0;
      ['ones', 'twos', 'threes', 'fours', 'fives', 'sixes'].forEach(function (k) {
        if (scores[k] !== undefined) s += scores[k];
      });
      return s;
    }
    function totalScore() {
      var s = 0;
      Y_CATS.forEach(function (c) { if (scores[c.id] !== undefined) s += scores[c.id]; });
      if (upperSum() >= 63) s += 35;
      return s;
    }
    function roll() {
      if (rollsLeft <= 0) return;
      for (var i = 0; i < 5; i++) {
        if (rollsLeft === 3 || !held[i]) dice[i] = 1 + rnd(6);
      }
      rollsLeft--;
      sfx('tap'); haptic(5);
      note = rollsLeft > 0 ? 'Оставь нужные кости и брось снова или запиши категорию.' : 'Запиши результат в любую свободную строку!';
      render();
    }
    function pickCat(id) {
      if (scores[id] !== undefined || rollsLeft === 3) return;
      var sc = yahtzeeScoreCat(dice, id);
      scores[id] = sc;
      sfx(sc > 0 ? 'good' : 'bad'); haptic(7);
      if (turn >= Y_CATS.length) {
        var tot = totalScore();
        var won = tot >= 110;
        gameFinish({
          icon: 'dice', score: tot, numScore: tot, won: won, unit: 'очк',
          rank: tot >= 260 ? 'Гроссмейстер Ятцы!' : (won ? 'Отличный лист!' : 'Попробуй ещё'),
          stats: 'верх: ' + upperSum() + '/63' + (upperSum() >= 63 ? ' (+35 бонус!)' : ''),
          share: 'Limodoro · Ятцы: ' + tot + ' очк', again: begin
        });
        return;
      }
      turn++;
      rollsLeft = 3;
      held = [false, false, false, false, false];
      note = 'Ход ' + turn + '/10. Нажми «Бросить».';
      render();
    }
    function begin() {
      bag.clear();
      dice = [1, 2, 3, 4, 5];
      held = [false, false, false, false, false];
      rollsLeft = 3;
      scores = {};
      turn = 1;
      note = 'Сделай первый бросок (до 3 бросков за ход).';
      render();
    }
    function render() {
      var rolled = rollsLeft < 3;
      var up = upperSum();
      var tot = totalScore();
      var diceHtml = dice.map(function (v, i) {
        if (!rolled) return '<div class="dice-btn" style="opacity:.35;cursor:default">' + dieSvg(v) + '</div>';
        return dieBtnHtml(v, i, held[i], '', false);
      }).join('');
      var catsHtml = Y_CATS.map(function (c) {
        var filled = scores[c.id] !== undefined;
        var valTxt = filled ? String(scores[c.id]) : (rolled ? '+' + yahtzeeScoreCat(dice, c.id) : '—');
        var st = 'display:flex;justify-content:space-between;align-items:center;min-height:44px;padding:4px 8px;border:1px solid ' +
          (filled ? 'var(--border)' : (rolled ? 'var(--border-strong)' : 'var(--border)')) + ';border-radius:var(--r-sm);' +
          'background:' + (filled ? 'var(--surface-2)' : 'var(--surface)') + ';color:' + (filled ? 'var(--muted)' : 'var(--strong)') + ';' +
          'font-family:var(--mono);font-size:12px;cursor:' + (filled || !rolled ? 'default' : 'pointer') + ';text-align:left;';
        return '<button type="button" data-yc="' + c.id + '" style="' + st + '"' + (filled || !rolled ? ' disabled' : '') + '>' +
          '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + escHtml(c.lbl) + '</span>' +
          '<b style="color:' + (filled ? 'var(--muted)' : (rolled && yahtzeeScoreCat(dice, c.id) > 0 ? 'var(--accent)' : 'var(--muted)')) + ';margin-left:4px">' + valTxt + '</b>' +
          '</button>';
      }).join('');

      gameBody.innerHTML =
        '<div class="pk-wrap" style="max-width:392px;gap:8px">' +
          '<div class="pk-hud"><span>Ход: <b>' + turn + '/10</b></span><span>Верх: <b>' + up + '/63</b></span><span>Итог: <b>' + tot + '</b></span></div>' +
          '<div class="dice-row" style="gap:6px">' + diceHtml + '</div>' +
          '<button type="button" class="g-btn" id="yzRoll" style="margin:0;width:100%;max-width:260px;height:46px"' + (rollsLeft <= 0 ? ' disabled' : '') + '>' +
            (rolled ? 'Бросить (' + rollsLeft + ' ост.)' : 'Бросить кости (3)') +
          '</button>' +
          '<div class="pk-note">' + escHtml(note) + '</div>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;width:100%">' + catsHtml + '</div>' +
          '<div class="mini-actions">' + actBtn('yzNew', 'Заново', false) + '</div>' +
        '</div>';

      $$('[data-die]', gameBody).forEach(function (el) {
        el.onclick = function () {
          if (!rolled) return;
          var i = parseInt(el.dataset.die, 10);
          held[i] = !held[i]; sfx('tap'); haptic(3); render();
        };
      });
      $$('[data-yc]', gameBody).forEach(function (el) {
        el.onclick = function () { pickCat(el.dataset.yc); };
      });
      $('#yzRoll').onclick = roll;
      $('#yzNew').onclick = begin;
    }

    gameLobby('dice', 'Ятцы', '10 категорий (1–6, Сет, Фулл-хаус, Стрит 30/40, Ятцы 50). Верхняя секция 63+ даёт бонус +35 очков! До 3 бросков на ход.', 'Играть', begin);
  }

  /* =====================================================================
     20. SET (VISUAL 4-ATTRIBUTE PATTERN MATCH)
     ===================================================================== */
  function isValidSet(a, b, c) {
    if (!a || !b || !c) return false;
    var attrs = ['sh', 'co', 'n', 'fl'];
    for (var i = 0; i < 4; i++) {
      var k = attrs[i];
      var allSame = (a[k] === b[k] && b[k] === c[k]);
      var allDiff = (a[k] !== b[k] && b[k] !== c[k] && a[k] !== c[k]);
      if (!allSame && !allDiff) return false;
    }
    return true;
  }
  function setMismatchReason(a, b, c) {
    var names = { sh: 'форма', co: 'цвет', n: 'число', fl: 'заливка' };
    var attrs = ['sh', 'co', 'n', 'fl'];
    for (var i = 0; i < 4; i++) {
      var k = attrs[i];
      var allSame = (a[k] === b[k] && b[k] === c[k]);
      var allDiff = (a[k] !== b[k] && b[k] !== c[k] && a[k] !== c[k]);
      if (!allSame && !allDiff) return names[k];
    }
    return '';
  }
  function findAnySet(cards) {
    for (var i = 0; i < cards.length; i++) {
      for (var j = i + 1; j < cards.length; j++) {
        for (var k = j + 1; k < cards.length; k++) {
          if (isValidSet(cards[i], cards[j], cards[k])) return [i, j, k];
        }
      }
    }
    return null;
  }

  function startSetCards() {
    var bag = timerBag();
    var mode = 'sprint90';
    var deck, board, sel, found, misses, timeVal, hintSet, hintCnt, flash, flashState, busy, note, ended;
    gameCleanup = function () { bag.clear(); busy = false; };

    var SET_COLORS = ['#4d7c0f', '#0e7490', '#be123c']; // lime, cyan, rose (high contrast on #f8fafc)

    function buildFullDeck() {
      var list = [], uid = 0;
      for (var sh = 0; sh < 3; sh++) {
        for (var co = 0; co < 3; co++) {
          for (var n = 1; n <= 3; n++) {
            for (var fl = 0; fl < 3; fl++) {
              list.push({ sh: sh, co: co, n: n, fl: fl, id: uid++ });
            }
          }
        }
      }
      return shuffleArr(list);
    }
    function ensureSolvable() {
      if (findAnySet(board)) return true;
      // Return board to deck and draw 12 guaranteed to contain a SET
      var pool = shuffleArr(board.concat(deck));
      for (var attempt = 0; attempt < 40; attempt++) {
        var cand = pool.slice(0, 12);
        if (findAnySet(cand)) {
          board = cand;
          deck = pool.slice(12);
          return true;
        }
        shuffleArr(pool);
      }
      return false;
    }
    function cardSvg(card) {
      var col = SET_COLORS[card.co];
      var fill = card.fl === 0 ? col : (card.fl === 1 ? 'url(#stPat' + card.co + ')' : 'none');
      var shapes = '';
      var xs = card.n === 1 ? [45] : (card.n === 2 ? [29, 61] : [18, 45, 72]);
      for (var i = 0; i < xs.length; i++) {
        var x = xs[i];
        if (card.sh === 0) {
          shapes += '<circle cx="' + x + '" cy="20" r="10.5" fill="' + fill + '" stroke="' + col + '" stroke-width="2.4"/>';
        } else if (card.sh === 1) {
          shapes += '<polygon points="' + x + ',8 ' + (x + 11) + ',31 ' + (x - 11) + ',31" fill="' + fill + '" stroke="' + col + '" stroke-width="2.4" stroke-linejoin="round"/>';
        } else {
          shapes += '<rect x="' + (x - 9.5) + '" y="10.5" width="19" height="19" rx="2" fill="' + fill + '" stroke="' + col + '" stroke-width="2.4"/>';
        }
      }
      return '<svg viewBox="0 0 90 40" style="width:100%;height:auto;max-width:86px;display:block" aria-hidden="true">' + shapes + '</svg>';
    }
    function defsSvg() {
      return '<svg width="0" height="0" style="position:absolute;pointer-events:none" aria-hidden="true"><defs>' +
        SET_COLORS.map(function (col, ci) {
          return '<pattern id="stPat' + ci + '" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">' +
            '<line x1="0" y1="0" x2="0" y2="5" stroke="' + col + '" stroke-width="2.2"/></pattern>';
        }).join('') +
        '</defs></svg>';
    }
    function finish() {
      if (ended) return;
      ended = true;
      busy = true;
      bag.clear();
      var won = found >= 4;
      gameFinish({
        icon: 'spark', score: found, numScore: found, won: won, unit: 'сет.',
        mode: mode === 'sprint90' ? '90 сек' : '12 сетов',
        rank: found >= 14 ? 'Зоркий глаз!' : (won ? 'Отличная серия!' : 'Нужно потренироваться'),
        stats: (mode === 'sets12' ? 'время: ' + timeVal + ' с · ' : '') + 'ошибок: ' + misses,
        share: 'Limodoro · Сет: ' + found + ' сет.', again: begin
      });
    }
    function tapCard(idx) {
      if (busy || ended) return;
      var pos = sel.indexOf(idx);
      if (pos !== -1) {
        sel.splice(pos, 1); sfx('tap'); render(); return;
      }
      sel.push(idx);
      sfx('tap'); haptic(3);
      if (sel.length < 3) { render(); return; }
      var a = board[sel[0]], b = board[sel[1]], c = board[sel[2]];
      busy = true;
      flash = sel.slice();
      if (isValidSet(a, b, c)) {
        flashState = 'ok';
        found++;
        sfx('good', Math.min(found, 8)); haptic(9);
        note = 'Верный Сет! (' + found + (mode === 'sets12' ? '/12' : '') + ')';
        render();
        bag.after(function () {
          // Replace the 3 cards in-place without creating duplicate visible signatures
          function sig(cd) { return cd.sh + ':' + cd.co + ':' + cd.n + ':' + cd.fl; }
          function boardSigs(skipIdx) {
            var m = {};
            for (var k = 0; k < board.length; k++) if (k !== skipIdx && board[k]) m[sig(board[k])] = true;
            return m;
          }
          for (var i = 0; i < 3; i++) {
            var bi = flash[i];
            if (deck.length < 6) {
              var extra = buildFullDeck();
              var curM = boardSigs(-1);
              deck = deck.concat(extra.filter(function (x) { return !curM[sig(x)]; }));
            }
            var used = boardSigs(bi);
            var nextCard = null;
            while (deck.length) {
              var cand = deck.pop();
              if (!used[sig(cand)]) { nextCard = cand; break; }
            }
            if (!nextCard) {
              var fresh = buildFullDeck();
              for (var fi = 0; fi < fresh.length; fi++) {
                if (!used[sig(fresh[fi])]) { nextCard = fresh[fi]; break; }
              }
            }
            board[bi] = nextCard;
          }
          ensureSolvable();
          sel = []; flash = []; flashState = ''; hintSet = null; hintCnt = 0; busy = false;
          if (mode === 'sets12' && found >= 12) { finish(); return; }
          render();
        }, 420);
      } else {
        flashState = 'bad';
        misses++;
        sfx('bad'); haptic(14);
        var reason = setMismatchReason(a, b, c);
        note = 'Не Сет! Не сходится: ' + reason + '.';
        render();
        bag.after(function () {
          sel = []; flash = []; flashState = ''; busy = false;
          render();
        }, 600);
      }
    }
    function giveHint() {
      if (busy || ended) return;
      if (!hintSet) hintSet = findAnySet(board);
      if (!hintSet) return;
      hintCnt = Math.min(2, hintCnt + 1);
      sfx('tap');
      note = hintCnt === 1 ? 'Одна из карт Сета подсвечена.' : 'Две карты из Сета подсвечены!';
      render();
    }
    function begin() {
      bag.clear();
      ended = false; busy = false;
      deck = buildFullDeck();
      board = deck.splice(0, 12);
      ensureSolvable();
      sel = []; flash = []; flashState = ''; hintSet = null; hintCnt = 0;
      found = 0; misses = 0;
      timeVal = mode === 'sprint90' ? 90 : 0;
      note = 'Найди 3 карты, где каждый признак (форма, цвет, число, заливка) либо весь одинаков, либо весь разный.';
      bag.every(function () {
        if (ended) return;
        if (mode === 'sprint90') {
          timeVal--;
          var tEl = $('#scTime');
          if (tEl) tEl.textContent = timeVal + ' с';
          if (timeVal <= 0) finish();
        } else {
          timeVal++;
          var tEl2 = $('#scTime');
          if (tEl2) tEl2.textContent = timeVal + ' с';
        }
      }, 1000);
      render();
    }
    function render() {
      var gridHtml = board.map(function (card, idx) {
        var isSel = sel.indexOf(idx) !== -1;
        var flPos = flash.indexOf(idx);
        var isHint = hintSet && hintSet.slice(0, hintCnt).indexOf(idx) !== -1;
        var border = 'border:2px solid var(--border-strong);';
        if (flPos !== -1) border = 'border:2px solid ' + (flashState === 'ok' ? 'var(--ok)' : 'var(--danger)') + ';';
        else if (isSel) border = 'border:2.5px solid var(--accent);box-shadow:0 0 0 2px color-mix(in srgb,var(--accent) 30%,transparent);';
        else if (isHint) border = 'border:2.5px dashed var(--ok);';
        var st = 'background:#f8fafc;border-radius:10px;' + border + 'min-height:66px;padding:6px 4px;' +
          'display:grid;place-items:center;cursor:pointer;transform:' + (isSel ? 'translateY(-2px)' : 'none') + ';transition:transform .08s;';
        return '<button type="button" data-sc="' + idx + '" style="' + st + '" aria-pressed="' + (isSel ? 'true' : 'false') + '" aria-label="Карта ' + (idx + 1) + '">' + cardSvg(card) + '</button>';
      }).join('');

      gameBody.innerHTML =
        '<div class="pk-wrap" style="max-width:392px;gap:10px">' + defsSvg() +
          '<div class="pk-hud"><span>Сеты: <b>' + found + (mode === 'sets12' ? '/12' : '') + '</b></span><span>Время: <b id="scTime">' + timeVal + ' с</b></span><span>Ошибки: <b>' + misses + '</b></span></div>' +
          '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;width:100%">' + gridHtml + '</div>' +
          '<div class="pk-note">' + escHtml(note) + '</div>' +
          '<div class="mini-actions">' +
            actBtn('scHint', (ICONS.hint || '') + 'Подсказка', busy) +
            actBtn('scNew', 'Заново', false) +
            actBtn('scEnd', 'Завершить', false) +
          '</div>' +
        '</div>';

      $$('[data-sc]', gameBody).forEach(function (el) {
        el.onclick = function () { tapCard(parseInt(el.dataset.sc, 10)); };
      });
      $('#scHint').onclick = giveHint;
      $('#scNew').onclick = begin;
      $('#scEnd').onclick = finish;
    }

    gameLobby('spark', 'Сет', 'Найди тройку карт, у которых каждый из 4 признаков (форма ●▲■, цвет, число, заливка) либо совпадает у всех трёх, либо различается у всех трёх.', 'Играть', begin, {
      modes: [{ id: 'sprint90', label: '90 секунд' }, { id: 'sets12', label: '12 сетов' }],
      current: mode,
      onMode: function (m) { mode = m; }
    });
  }

  /* =====================================================================
     REGISTER ALL 20 GAMES
     ===================================================================== */
  registerGame({
    id: 'spider', title: 'Паук (1 масть)', icon: 'cards', tag: 'карты',
    meta: { dir: 'win', unit: 'сер.', stars: [1, 2, 4] },
    info: 'Паук одной масти (52 пики, 4 серии K→A на 8 столбцах). Тап по серии и столбцу назначения, повторный тап — авто-ход. Есть отмена и подсказка.',
    enter: startSpider
  });
  registerGame({
    id: 'freecell', title: 'Свободная ячейка', icon: 'cards', tag: 'карты',
    meta: { dir: 'win', unit: 'сер.', stars: [1, 2, 4] },
    info: 'Мини-версия Свободной ячейки (32 карты A–8, 6 столбцов, 4 свободные ячейки, 4 базы). Поддерживается перенос упорядоченных стопок, отмена и авто-сборка.',
    enter: startFreecell
  });
  registerGame({
    id: 'pyramid', title: 'Пирамида', icon: 'cards', tag: 'карты',
    meta: { dir: 'high', unit: 'очк', stars: [120, 240, 380] },
    info: 'Пасьянс Пирамида из 28 карт в 7 рядов. Убирай пары открытых карт (включая верх сброса) с суммой 13. Король убирается одним тапом.',
    enter: startPyramid
  });
  registerGame({
    id: 'tripeaks', title: 'Три пика', icon: 'cards', tag: 'карты',
    meta: { dir: 'high', unit: 'очк', stars: [150, 350, 600] },
    info: 'Пасьянс Три пика (28 карт). Снимай открытые карты на ±1 ранг к верхней карте сброса с переходом K–A и собирай серии для множителя очков.',
    enter: startTripeaks
  });
  registerGame({
    id: 'golfcard', title: 'Карточный гольф', icon: 'cards', tag: 'карты',
    meta: { dir: 'low', unit: 'ост.', stars: [12, 5, 0] },
    info: '7 столбцов по 5 карт. Снимай нижние карты на ±1 ранг к сбросу (есть режим с переходом K–A). Цель — оставить как можно меньше карт.',
    enter: startGolfCard
  });
  registerGame({
    id: 'acesup', title: 'Тузы вверх', icon: 'cards', tag: 'карты',
    meta: { dir: 'high', unit: 'убр.', stars: [24, 38, 48] },
    info: '4 стопки карт. Убирай верхнюю карту, если на другой стопке есть карта той же масти старше (туз — старший). В пустую стопку можно переложить верхнюю карту.',
    enter: startAcesUp
  });
  registerGame({
    id: 'clocksol', title: 'Пасьянс Часы', icon: 'timer', tag: 'карты',
    meta: { dir: 'high', unit: 'откр', stars: [30, 44, 52] },
    info: '13 стопок по кругу (A–Q) и король в центре. Подкладывай текущую карту на её сектор и открывай следующую до 4-го короля. Есть авто-ход.',
    enter: startClockSol
  });
  registerGame({
    id: 'durak', title: 'Дурак-мини', icon: 'cards', tag: 'карты',
    meta: { dir: 'win', unit: 'сер.', stars: [1, 2, 4] },
    info: 'Подкидной дурак против ИИ на 24 картах (9–A) с видимым козырем. Атакуй, отбивайся, подкидывай по рангу, бери или жми «Бита».',
    enter: startDurak
  });
  registerGame({
    id: 'unomini', title: 'Уно-лайт', icon: 'cards', tag: 'карты',
    meta: { dir: 'win', unit: 'сер.', stars: [1, 2, 4] },
    info: 'Уно против ИИ: 4 контрастных цвета (К/Ж/З/С), пропуск Ø, +2 и джокер W с выбором цвета. Сбрось все карты первым!',
    enter: startUnoMini
  });
  registerGame({
    id: 'warcard', title: 'Битва карт', icon: 'cards', tag: 'карты',
    meta: { dir: 'win', unit: 'сер.', stars: [1, 2, 4] },
    info: 'Тактическая битва на руке из 3 карт против ИИ (12 раундов). Козырная масть меняется каждые 4 раунда.',
    enter: startWarCard
  });
  registerGame({
    id: 'videopoker', title: 'Видео-покер', icon: 'cards', tag: 'карты',
    meta: { dir: 'high', unit: 'фиш.', stars: [120, 200, 350] },
    info: 'Jacks or Better: 10 раздач со стартом 100 фишек. Удерживай нужные карты и делай обмен. Оплата от пары валетов (×1) до флеш-рояля (×250).',
    enter: startVideoPoker
  });
  registerGame({
    id: 'baccarat', title: 'Баккара', icon: 'cards', tag: 'карты',
    meta: { dir: 'high', unit: 'фиш.', stars: [120, 190, 300] },
    info: 'Пунто Банко на 10 раундов (старт 100 фишек). Ставь на Игрока (×2), Банкира (×1.95) или Ничью (×8) по настоящим правилам 3-й карты.',
    enter: startBaccarat
  });
  registerGame({
    id: 'heartsmini', title: 'Червы-лайт', icon: 'cards', tag: 'карты',
    meta: { dir: 'win', unit: 'сер.', stars: [1, 2, 4] },
    info: 'Червы на 3 игроков (24 карты 9–A, 8 взяток). Каждая ♥ даёт +1 штраф, Q♠ даёт +5 штрафа. Побеждает тот, у кого меньше всего штрафных очков.',
    enter: startHeartsMini
  });
  registerGame({
    id: 'spadesmini', title: 'Взятки', icon: 'cards', tag: 'карты',
    meta: { dir: 'high', unit: 'очк', stars: [40, 80, 120] },
    info: 'Пиковый контракт на 3 игроков (2 раунда по 8 взяток, козырь ♠). Закажи взятки: точный контракт = заказ×15 + 20, перебор = +2, недобор = −20.',
    enter: startSpadesMini
  });
  registerGame({
    id: 'farkle', title: 'Зонк (1000)', icon: 'dice', tag: 'карты',
    meta: { dir: 'high', unit: 'очк', stars: [1200, 2500, 4500] },
    info: '6 костей на 6 раундов. Откладывай 1 (100), 5 (50), тройки и выше, стрит (1500) или 3 пары (750). Горячие кости обновляют все 6!',
    enter: startFarkle
  });
  registerGame({
    id: 'pigdice', title: 'Свинья', icon: 'dice', tag: 'карты',
    meta: { dir: 'win', unit: 'сер.', stars: [1, 2, 4] },
    info: 'Классическая игра на риск против ИИ (стоп на 20). Копи банк бросками, но единица сжигает банк хода. Первый до 100 побеждает!',
    enter: startPigDice
  });
  registerGame({
    id: 'shutbox', title: 'Закрой коробку', icon: 'dice', tag: 'карты',
    meta: { dir: 'low', unit: 'ост.', stars: [15, 6, 0] },
    info: 'Закрывай плитки 1–9 в сумму броска костей. Когда 7, 8 и 9 закрыты — бросается одна кость. Цель — оставить как можно меньше.',
    enter: startShutBox
  });
  registerGame({
    id: 'liardice', title: 'Верю-не-верю', icon: 'dice', tag: 'карты',
    meta: { dir: 'win', unit: 'сер.', stars: [1, 2, 4] },
    info: 'Блеф на костях против ИИ (по 4 кости, «1» — джокер). Повышай ставку (кол-во × грань) или жми «Блеф!» для вскрытия обоих стаканов.',
    enter: startLiarDice
  });
  registerGame({
    id: 'yahtzee', title: 'Ятцы', icon: 'dice', tag: 'карты',
    meta: { dir: 'high', unit: 'очк', stars: [120, 190, 260] },
    info: 'Лист на 10 категорий (1–6, Сет, Фулл-хаус, Стрит 30/40, Ятцы 50). До 3 бросков на ход, при 63+ в верхней части — бонус +35.',
    enter: startYahtzee
  });
  registerGame({
    id: 'setcards', title: 'Сет', icon: 'spark', tag: 'карты',
    meta: { dir: 'high', unit: 'сет.', stars: [4, 8, 14] },
    info: 'Визуальный поиск тройки карт с 4 признаками (форма, цвет, число, заливка): каждый признак должен быть либо одинаков, либо различен у всех трёх карт.',
    enter: startSetCards
  });
})();
