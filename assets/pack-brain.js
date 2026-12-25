(function () {
  'use strict';

  var RUS_ALPHA = 'абвгдежзийклмнопрстуфхцчшщъыьэюя';
  var VOWELS_RE = /[аеёиоуыэюя]/gi;

  function normRu(s) {
    return String(s || '').toLowerCase().replace(/ё/g, 'е');
  }

  function hasAllLetters(word, lettersSet) {
    for (var i = 0; i < word.length; i++) {
      if (!lettersSet[word[i]]) return false;
    }
    return true;
  }

  function isPangram(word, allLetters) {
    var seen = {};
    for (var i = 0; i < word.length; i++) seen[word[i]] = true;
    for (var j = 0; j < allLetters.length; j++) {
      if (!seen[allLetters[j]]) return false;
    }
    return true;
  }

  function playToneSafe(freq, delay, dur, type, vol) {
    if (typeof tone === 'function') {
      try { tone(freq, delay, dur, type, vol); } catch (e) {}
    }
  }

  function safeAudioInit() {
    if (typeof ensureAudio === 'function') {
      try { ensureAudio(); } catch (e) {}
    }
  }

  /* =====================================================================
     1. Соты букв (Russian Spelling Bee)
     ===================================================================== */
  var BEE_HIVES = [
    {
      center: 'о', outer: ['к', 'н', 'т', 'р', 'а', 'с'],
      words: [
        'канон', 'картон', 'кокон', 'контраст', 'корка', 'корона', 'короста',
        'корт', 'коса', 'крона', 'нора', 'норка', 'носок', 'нота', 'окно',
        'оратор', 'осока', 'откос', 'раскос', 'рокот', 'роса', 'рота', 'сонар',
        'соната', 'сорт', 'станок', 'сторона', 'тонна', 'тоска', 'трос'
      ]
    },
    {
      center: 'е', outer: ['с', 'н', 'а', 'т', 'о', 'р'],
      words: [
        'арена', 'арест', 'енот', 'неон', 'нетто', 'осетр', 'рента', 'ресторан',
        'сенат', 'сенатор', 'сено', 'сера', 'серна', 'сестра', 'сонет', 'стена',
        'тенор', 'терн', 'терраса', 'тесто', 'тонер', 'трест'
      ]
    },
    {
      center: 'о', outer: ['п', 'л', 'и', 'т', 'к', 'а'],
      words: [
        'икота', 'каток', 'киот', 'клоп', 'колит', 'колпак', 'копилка', 'котик',
        'лопата', 'лоток', 'около', 'опилка', 'оплата', 'оплот', 'откат', 'пилот',
        'платок', 'плотик', 'поилка', 'пока', 'пола', 'полк', 'полка', 'полип',
        'политика', 'поток', 'тапок', 'толк', 'толпа', 'топик', 'топка'
      ]
    },
    {
      center: 'а', outer: ['т', 'е', 'р', 'м', 'о', 'с'],
      words: [
        'арест', 'аромат', 'астма', 'атом', 'март', 'масса', 'мастер', 'матрос',
        'мера', 'омар', 'рама', 'раса', 'роса', 'рота', 'сера', 'смета', 'сота',
        'старт', 'тема', 'терма', 'термостат', 'терраса', 'томат', 'трасса',
        'трата', 'траст'
      ]
    },
    {
      center: 'л', outer: ['с', 'а', 'м', 'о', 'е', 'т'],
      words: [
        'атлас', 'лама', 'лассо', 'ласт', 'лето', 'ломота', 'лото', 'лотос',
        'масло', 'металл', 'молот', 'мосол', 'омлет', 'салат', 'сало', 'самолет',
        'село', 'слалом', 'слет', 'слом', 'слот', 'смола', 'соло', 'солома',
        'стела', 'стелла', 'стол', 'тесло', 'тотал'
      ]
    },
    {
      center: 'о', outer: ['к', 'р', 'а', 'б', 'л', 'ь'],
      words: [
        'балок', 'барокко', 'блок', 'бобр', 'бокал', 'боль', 'кобра', 'колба',
        'колоб', 'колобок', 'кора', 'корабль', 'короб', 'коробка', 'король',
        'оброк', 'окрол', 'роба', 'роль'
      ]
    },
    {
      center: 'о', outer: ['с', 'т', 'а', 'д', 'и', 'н'],
      words: [
        'адонис', 'анод', 'диод', 'донос', 'досада', 'надо', 'нота', 'один',
        'осина', 'осот', 'синод', 'сито', 'сода', 'соната', 'сота', 'стадион',
        'стадо', 'стон', 'тонна', 'тост'
      ]
    },
    {
      center: 'г', outer: ['р', 'о', 'а', 'л', 'и', 'к'],
      words: [
        'агора', 'алкоголик', 'арго', 'галка', 'горка', 'горло', 'грог',
        'игла', 'иголка', 'игра', 'игрок', 'кагор', 'лига', 'логика',
        'огарок', 'рога', 'рогалик'
      ]
    },
    {
      center: 'а', outer: ['к', 'о', 'н', 'ф', 'е', 'т'],
      words: [
        'анкета', 'канат', 'кант', 'кафе', 'кета', 'кока', 'конфета', 'кофта',
        'накат', 'нафта', 'нота', 'нотка', 'окат', 'откат', 'танк', 'танкетка',
        'тафта', 'факт', 'фанта', 'фата', 'фета', 'фотка'
      ]
    },
    {
      center: 'а', outer: ['к', 'б', 'и', 'н', 'е', 'т'],
      words: [
        'анкета', 'бакен', 'банка', 'бант', 'бита', 'битка', 'кабан', 'кабина',
        'кабинет', 'канат', 'кант', 'кета', 'набат', 'накат', 'нитка', 'табак',
        'тактик', 'танк', 'танкетка', 'тина', 'титан'
      ]
    }
  ];

  function startSpellingBee() {
    var hiveIdx = -1, hive = null, outer = [], allLetters = [], wordSet = {}, found = {}, input = '', score = 0, maxScore = 0, ended = false;
    var bag = timerBag();
    gameCleanup = bag.clear;

    function lobby() {
      gameLobby('spell', 'Соты букв', 'Составляй русские слова от 4 букв. Можно использовать только 7 букв из сот, центральная буква обязательна. Панграмма (все 7 букв) даёт +7 бонусом.', 'Начать', begin);
    }

    function beePts(w) {
      var pts = w.length === 4 ? 1 : w.length;
      if (isPangram(w, allLetters)) pts += 7;
      return pts;
    }

    function rankName(pct) {
      if (pct >= 80) return 'Гений';
      if (pct >= 55) return 'Мастер';
      if (pct >= 35) return 'Знаток';
      if (pct >= 15) return 'Ученик';
      return 'Новичок';
    }

    function begin() {
      bag.clear();
      ended = false;
      hiveIdx = (hiveIdx + 1 + rnd(Math.max(1, BEE_HIVES.length - 1))) % BEE_HIVES.length;
      hive = BEE_HIVES[hiveIdx];
      outer = shuffleArr(hive.outer.slice());
      allLetters = [hive.center].concat(hive.outer);
      wordSet = {};
      found = {};
      input = '';
      score = 0;
      maxScore = 0;
      for (var i = 0; i < hive.words.length; i++) {
        var w = hive.words[i];
        wordSet[w] = true;
        maxScore += beePts(w);
      }
      renderShell();
      updateUI('Найди как можно больше слов!');
    }

    function renderShell() {
      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span>Очки: <b id="sbScore">0</b> / ' + maxScore + '</span><span id="sbRank">Новичок</span></div>' +
          '<div style="width:100%;height:6px;border-radius:99px;background:var(--surface-2);overflow:hidden;border:1px solid var(--border);">' +
            '<div id="sbBar" style="height:100%;width:0%;background:var(--accent);transition:width .2s;"></div>' +
          '</div>' +
          '<div id="sbInput" style="min-height:46px;width:100%;display:flex;align-items:center;justify-content:center;font-family:var(--mono);font-size:24px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:var(--strong);border-bottom:2px solid var(--border-strong);"></div>' +
          '<div class="pk-note" id="sbMsg"></div>' +
          '<div class="pk-hive">' +
            '<div class="pk-hive-row">' +
              '<button type="button" class="pk-hive-btn" data-pos="0"></button>' +
              '<button type="button" class="pk-hive-btn" data-pos="1"></button>' +
            '</div>' +
            '<div class="pk-hive-row">' +
              '<button type="button" class="pk-hive-btn" data-pos="2"></button>' +
              '<button type="button" class="pk-hive-btn center" data-center="1">' + escHtml(hive.center) + '</button>' +
              '<button type="button" class="pk-hive-btn" data-pos="3"></button>' +
            '</div>' +
            '<div class="pk-hive-row">' +
              '<button type="button" class="pk-hive-btn" data-pos="4"></button>' +
              '<button type="button" class="pk-hive-btn" data-pos="5"></button>' +
            '</div>' +
          '</div>' +
          '<div class="mini-actions">' +
            '<button type="button" class="mini-act" id="sbShuffle">Мешать</button>' +
            '<button type="button" class="mini-act" id="sbDel">Стереть</button>' +
            '<button type="button" class="mini-act on" id="sbSub" style="min-width:86px;font-weight:700;">Ввод</button>' +
          '</div>' +
          '<div id="sbFound" class="pk-row" style="max-height:110px;overflow-y:auto;padding-top:4px;"></div>' +
          '<button type="button" class="g-tonal" id="sbEnd" style="width:100%;">Завершить</button>' +
        '</div>';

      $$('.pk-hive-btn', gameBody).forEach(function (btn) {
        btn.onclick = function () {
          if (ended) return;
          var ch = btn.dataset.center ? hive.center : outer[parseInt(btn.dataset.pos, 10)];
          if (input.length >= 16) return;
          input += ch;
          sfx('tap', Math.min(8, input.length));
          haptic(4);
          updateUI('');
        };
      });
      $('#sbShuffle').onclick = function () {
        if (ended) return;
        shuffleArr(outer);
        sfx('tap');
        updateUI('');
      };
      $('#sbDel').onclick = function () {
        if (ended || !input.length) return;
        input = input.slice(0, -1);
        sfx('tap');
        updateUI('');
      };
      $('#sbSub').onclick = submitWord;
      $('#sbEnd').onclick = finish;
    }

    function updateUI(msg) {
      var btns = $$('.pk-hive-btn[data-pos]', gameBody);
      for (var i = 0; i < btns.length; i++) {
        btns[i].textContent = outer[parseInt(btns[i].dataset.pos, 10)];
      }
      var inp = $('#sbInput');
      if (inp) {
        var html = '';
        for (var j = 0; j < input.length; j++) {
          var ch = input[j];
          html += ch === hive.center ? '<span style="color:var(--accent)">' + escHtml(ch) + '</span>' : escHtml(ch);
        }
        inp.innerHTML = html || '<span style="opacity:.3;font-size:14px;letter-spacing:0.06em;">набирай слово</span>';
      }
      var sc = $('#sbScore'); if (sc) sc.textContent = score;
      var pct = maxScore > 0 ? Math.min(100, Math.round((score / maxScore) * 100)) : 0;
      var rk = $('#sbRank'); if (rk) rk.textContent = rankName(pct);
      var bar = $('#sbBar'); if (bar) bar.style.width = pct + '%';
      if (msg !== null && msg !== undefined) {
        var m = $('#sbMsg'); if (m) m.textContent = msg;
      }
      var fEl = $('#sbFound');
      if (fEl) {
        var list = Object.keys(found).sort();
        fEl.innerHTML = list.map(function (w) {
          var pan = isPangram(w, allLetters);
          return '<span class="pk-chip"' + (pan ? ' style="border-color:var(--accent);color:var(--accent);font-weight:700;"' : '') + '>' + (pan ? '★ ' : '') + escHtml(w) + '</span>';
        }).join('');
      }
    }

    function submitWord() {
      if (ended) return;
      var w = input;
      input = '';
      if (w.length < 4) { sfx('bad'); return updateUI('Минимум 4 буквы'); }
      if (w.indexOf(hive.center) === -1) { sfx('bad'); return updateUI('Нужна центральная буква «' + hive.center.toUpperCase() + '»'); }
      if (found[w]) { sfx('bad'); return updateUI('Уже найдено'); }
      if (!wordSet[w]) { sfx('bad'); haptic(12); return updateUI('Нет в словаре этих сот'); }
      found[w] = true;
      var pts = beePts(w);
      score += pts;
      var pan = isPangram(w, allLetters);
      sfx(pan ? 'clear' : 'good');
      haptic(pan ? 18 : 8);
      updateUI(pan ? '★ Панграмма! +' + pts : 'Верно! +' + pts);
      if (Object.keys(found).length === hive.words.length) {
        bag.after(finish, 700);
      }
    }

    function finish() {
      if (ended) return;
      ended = true;
      bag.clear();
      var cnt = Object.keys(found).length;
      var pct = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
      var rk = rankName(pct);
      var missed = hive.words.filter(function (w) { return !found[w]; }).slice(0, 6);
      gameFinish({
        icon: 'spell', score: score, numScore: score, won: score >= 15, unit: 'очк', rank: rk,
        stats: 'Слов: ' + cnt + ' / ' + hive.words.length + ' (' + pct + '%)' + (missed.length ? ' · Пример: ' + missed.join(', ') : ''),
        share: 'Соты букв: ' + score + ' очк (' + cnt + '/' + hive.words.length + ' слов) — ' + rk,
        again: begin
      });
    }

    lobby();
  }

  /* =====================================================================
     2. Боггл 4×4
     ===================================================================== */
  var BOGGLE_BOARDS = [
    {
      grid: 'КРОТАНЕСМОЛПИГВД',
      words: ['акр', 'арест', 'вол', 'волна', 'гол', 'енот', 'иго', 'кран', 'крест', 'крона', 'крот', 'лен', 'лес', 'лето', 'лог', 'лом', 'мак', 'мол', 'нора', 'норка', 'нос', 'орел', 'омар', 'пена', 'перо', 'пес', 'рак', 'рост', 'рот', 'село', 'сено', 'сера', 'слог', 'слом', 'слон', 'сон', 'сор']
    },
    {
      grid: 'СТОЛАРЕКНИМПГОВД',
      words: ['вино', 'кол', 'кора', 'корт', 'кот', 'котел', 'лето', 'лот', 'мел', 'мера', 'метр', 'мина', 'мир', 'номер', 'орел', 'перо', 'ранг', 'рок', 'рот', 'рота', 'сани', 'срок', 'стан', 'стекло', 'стол', 'тело', 'темп']
    },
    {
      grid: 'СТОЛИЦАРЕНКМПДОВ',
      words: ['акр', 'дно', 'док', 'дом', 'дома', 'дон', 'код', 'ком', 'комар', 'кран', 'крот', 'лак', 'лот', 'мак', 'мат', 'мрак', 'омар', 'пена', 'пенал', 'рак', 'ранец', 'рот', 'рота', 'стан', 'стол', 'сцена', 'танец', 'танк', 'тис', 'тор', 'цена']
    },
    {
      grid: 'КОРЗАНЕСТЛОМПИВД',
      words: ['вол', 'волна', 'дом', 'дон', 'лак', 'лен', 'лента', 'лес', 'лом', 'мел', 'мол', 'номер', 'нос', 'окно', 'орел', 'пила', 'план', 'плита', 'плод', 'рента', 'рок', 'село', 'сенат', 'сено', 'смена', 'смола', 'сон', 'срок', 'талон', 'танк']
    },
    {
      grid: 'ЛУГДОРАБЕСИТКПМН',
      words: ['бар', 'барс', 'бас', 'бинт', 'граб', 'град', 'гриб', 'гул', 'дар', 'лоск', 'луг', 'мир', 'оса', 'перо', 'пес', 'пир', 'писк', 'раб', 'рад', 'рис', 'риск', 'роса', 'сад', 'сера', 'сор', 'тир', 'тис', 'угар', 'ура']
    },
    {
      grid: 'БУРТАЛЕСКОНИПМГД',
      words: ['бак', 'бал', 'блок', 'блог', 'гол', 'дно', 'иго', 'клоп', 'клуб', 'кол', 'кола', 'колба', 'ком', 'лак', 'лен', 'лес', 'лог', 'лом', 'мол', 'пол', 'поле', 'полет', 'полк', 'полка', 'село', 'сено', 'тело']
    },
    {
      grid: 'ЗОНАКЛЕТРИСМПДОГ',
      words: ['год', 'дом', 'зло', 'зона', 'зонт', 'кол', 'колесо', 'лен', 'лента', 'лес', 'лист', 'мел', 'мост', 'ослик', 'пик', 'пир', 'рис', 'село', 'сенат', 'сено', 'слон', 'смена', 'смета', 'стан', 'стена', 'тело']
    },
    {
      grid: 'КОРТАСЕЛНИМПВДГБ',
      words: ['вид', 'диск', 'корт', 'коса', 'лес', 'лесок', 'мел', 'метр', 'мина', 'миска', 'орел', 'оса', 'осина', 'перо', 'пес', 'песок', 'рок', 'роса', 'сани', 'сок', 'сор', 'сорт', 'срок', 'темп', 'треск', 'трос']
    }
  ];

  function startBoggle() {
    var bag = timerBag(), idx = -1, board = null, cells = [], path = [], found = {}, wordSet = {}, score = 0, left = 90, ended = false;
    gameCleanup = bag.clear;

    function bogglePts(w) {
      if (w.length <= 3) return 2;
      if (w.length === 4) return 4;
      if (w.length === 5) return 6;
      if (w.length === 6) return 9;
      return 12;
    }

    function lobby() {
      gameLobby('grid', 'Боггл 4×4', 'Нажимай соседние клетки (включая диагонали), чтобы собрать русские слова от 3 букв. У тебя 90 секунд.', 'Начать', begin);
    }

    function begin() {
      bag.clear();
      ended = false;
      idx = (idx + 1 + rnd(Math.max(1, BOGGLE_BOARDS.length - 1))) % BOGGLE_BOARDS.length;
      board = BOGGLE_BOARDS[idx];
      cells = board.grid.toLowerCase().split('');
      path = [];
      found = {};
      wordSet = {};
      score = 0;
      left = 90;
      for (var i = 0; i < board.words.length; i++) wordSet[board.words[i]] = true;
      renderShell();
      bag.every(function () {
        if (ended) return;
        left--;
        var tEl = $('#bgTime');
        if (tEl) tEl.textContent = left + ' с';
        if (left <= 0) finish();
      }, 1000);
    }

    function renderShell() {
      var gridHtml = '';
      for (var i = 0; i < 16; i++) {
        gridHtml += '<button type="button" class="pk-cell" data-i="' + i + '" style="font-size:24px;text-transform:uppercase;">' +
          escHtml(cells[i]) +
          '<span class="bg-step" style="position:absolute;top:4px;right:6px;font-size:12px;font-weight:700;color:var(--accent);"></span>' +
        '</button>';
      }
      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span>Очки: <b id="bgScore">0</b></span><span>Слов: <b id="bgCnt">0</b>/' + board.words.length + '</span><span id="bgTime">90 с</span></div>' +
          '<div id="bgWord" style="min-height:38px;width:100%;display:flex;align-items:center;justify-content:center;font-family:var(--mono);font-size:22px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:var(--strong);border-bottom:2px solid var(--border-strong);"></div>' +
          '<div class="pk-note" id="bgMsg">Нажми первую букву</div>' +
          '<div class="pk-grid" id="bgGrid" style="grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(4,1fr);gap:8px;padding:8px;">' + gridHtml + '</div>' +
          '<div class="mini-actions">' +
            '<button type="button" class="mini-act" id="bgClr">Сбросить</button>' +
            '<button type="button" class="mini-act on" id="bgSub" style="min-width:90px;font-weight:700;">Ввод</button>' +
            '<button type="button" class="mini-act" id="bgEnd">Завершить</button>' +
          '</div>' +
          '<div id="bgFound" class="pk-row" style="max-height:84px;overflow-y:auto;"></div>' +
        '</div>';

      var btnList = $$('#bgGrid .pk-cell', gameBody);
      btnList.forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (ended) return;
          var pos = parseInt(btn.dataset.i, 10);
          var existing = path.indexOf(pos);
          if (existing !== -1) {
            if (existing === path.length - 1) path.pop();
            else path = path.slice(0, existing + 1);
            sfx('tap');
            syncSelection('');
            return;
          }
          if (path.length > 0) {
            var last = path[path.length - 1];
            var lr = Math.floor(last / 4), lc = last % 4;
            var r = Math.floor(pos / 4), c = pos % 4;
            if (Math.abs(lr - r) > 1 || Math.abs(lc - c) > 1) {
              sfx('bad');
              setMsg('Нужна соседняя клетка');
              return;
            }
          }
          path.push(pos);
          sfx('tap', Math.min(8, path.length));
          haptic(4);
          syncSelection('');
        });
      });

      $('#bgClr').onclick = function () { if (ended) return; path = []; sfx('tap'); syncSelection(''); };
      $('#bgSub').onclick = submit;
      $('#bgEnd').onclick = finish;
    }

    function setMsg(txt) {
      var m = $('#bgMsg'); if (m) m.textContent = txt;
    }

    function syncSelection(msg) {
      var btnList = $$('#bgGrid .pk-cell', gameBody);
      for (var i = 0; i < btnList.length; i++) {
        var stepIdx = path.indexOf(i);
        btnList[i].classList.toggle('sel', stepIdx !== -1);
        var st = btnList[i].querySelector('.bg-step');
        if (st) st.textContent = stepIdx !== -1 ? String(stepIdx + 1) : '';
      }
      var word = path.map(function (p) { return cells[p]; }).join('');
      var wEl = $('#bgWord');
      if (wEl) wEl.textContent = word || '—';
      if (msg !== null && msg !== undefined) setMsg(msg);
    }

    function submit() {
      if (ended) return;
      var w = path.map(function (p) { return cells[p]; }).join('');
      path = [];
      if (w.length < 3) { sfx('bad'); return syncSelection('Минимум 3 буквы'); }
      if (found[w]) { sfx('bad'); return syncSelection('Уже найдено'); }
      if (!wordSet[w]) { sfx('bad'); haptic(10); return syncSelection('Не найдено в списке поля'); }
      found[w] = true;
      var pts = bogglePts(w);
      score += pts;
      sfx('good');
      haptic(8);
      var scEl = $('#bgScore'); if (scEl) scEl.textContent = score;
      var cEl = $('#bgCnt'); if (cEl) cEl.textContent = Object.keys(found).length;
      var fEl = $('#bgFound');
      if (fEl) fEl.innerHTML = Object.keys(found).sort().map(function (x) { return '<span class="pk-chip">' + escHtml(x) + '</span>'; }).join('');
      syncSelection('«' + w.toUpperCase() + '» +' + pts);
      if (Object.keys(found).length === board.words.length) bag.after(finish, 600);
    }

    function finish() {
      if (ended) return;
      ended = true;
      bag.clear();
      var cnt = Object.keys(found).length;
      var missed = board.words.filter(function (w) { return !found[w]; }).slice(0, 7);
      var rk = score >= 80 ? 'эрудит' : score >= 40 ? 'быстрый глаз' : score >= 15 ? 'хорошо' : 'разминка';
      gameFinish({
        icon: 'grid', score: score, numScore: score, won: score >= 12, unit: 'очк', rank: rk,
        stats: 'Слов: ' + cnt + ' / ' + board.words.length + (missed.length ? ' · Пропущено: ' + missed.join(', ') : ''),
        share: 'Боггл 4×4: ' + score + ' очк (' + cnt + ' слов) — ' + rk,
        again: begin
      });
    }

    lobby();
  }

  /* =====================================================================
     3. Цепочка слов
     ===================================================================== */
  var CHAIN_NOUNS = [
    'арбуз', 'апельсин', 'акула', 'ангел', 'альбом', 'атлас', 'арена', 'аптека', 'айва', 'автор',
    'банан', 'барабан', 'берег', 'билет', 'блокнот', 'бокал', 'буква', 'бумага', 'букет', 'брюки',
    'вагон', 'ваза', 'ведро', 'велик', 'веник', 'ветер', 'вечер', 'вилка', 'вишня', 'волна', 'волос', 'ворон', 'вокзал',
    'гараж', 'гвоздь', 'гитара', 'глобус', 'город', 'градус', 'гриб', 'гроза', 'груша', 'гусь', 'газета',
    'дверь', 'двор', 'дерево', 'диван', 'дождь', 'доклад', 'дорога', 'доска', 'дракон', 'дупло', 'дыня',
    'енот', 'ежевика', 'ель', 'ерш', 'еда', 'единица',
    'жаба', 'жакет', 'желудь', 'жираф', 'жук', 'журнал', 'железо',
    'забор', 'завод', 'загадка', 'закат', 'замок', 'заяц', 'звезда', 'зебра', 'земля', 'зеркало', 'зима', 'зонтик', 'зуб',
    'игла', 'игрок', 'изба', 'изюм', 'икона', 'индекс', 'индюк', 'ирис', 'искра', 'итог',
    'йод', 'йога', 'йогурт', 'йети',
    'кабан', 'кабина', 'кактус', 'камень', 'канал', 'канат', 'карандаш', 'карта', 'катер', 'каток', 'кафе', 'книга', 'ковер', 'колесо', 'кольцо', 'компас', 'корона', 'корабль', 'кошка', 'краб', 'кран', 'кресло', 'кровать',
    'лампа', 'ласточка', 'лента', 'лесок', 'лестница', 'лето', 'лимон', 'лиса', 'лист', 'лодка', 'ложка', 'лопата', 'лошадь', 'луна',
    'малина', 'марка', 'маска', 'масло', 'машина', 'медаль', 'медведь', 'мел', 'месяц', 'метро', 'минута', 'мир', 'молоко', 'монета', 'море', 'мороз', 'мост', 'мотор', 'музей', 'музыка',
    'народ', 'насос', 'небо', 'неделя', 'нерв', 'нитка', 'нож', 'номер', 'нора', 'норма', 'нос', 'носок', 'нота', 'ночь',
    'обед', 'облако', 'овощ', 'огонь', 'огурец', 'озеро', 'океан', 'окно', 'олень', 'опера', 'орел', 'орех', 'осень', 'ослик', 'остров', 'ответ',
    'пакет', 'пальто', 'память', 'парус', 'паспорт', 'пенал', 'перец', 'песня', 'песок', 'пиджак', 'пилот', 'пирог', 'питон', 'планета', 'плита', 'поезд', 'погода', 'полка', 'помидор', 'портрет', 'посуда', 'почта', 'природа', 'птица',
    'радио', 'радуга', 'ракета', 'рамка', 'ранец', 'рассвет', 'ребро', 'река', 'ремень', 'репа', 'ритм', 'робот', 'роза', 'ролик', 'роман', 'роса', 'рояль', 'рубин', 'рука', 'ручей', 'рыба', 'рынок', 'рюкзак',
    'салат', 'самолет', 'сапог', 'сарай', 'сахар', 'свадьба', 'свеча', 'север', 'сезон', 'секрет', 'село', 'семья', 'сигнал', 'сироп', 'сказка', 'скрипка', 'слово', 'слон', 'смена', 'смех', 'снег', 'собака', 'собор', 'совет', 'сокол', 'солнце', 'соль', 'сосед', 'сосна', 'спина', 'спорт', 'среда', 'стакан', 'старт', 'стена', 'стих', 'стол', 'страна', 'стрела', 'суп',
    'тарелка', 'театр', 'телефон', 'тема', 'теннис', 'тепло', 'тетрадь', 'тигр', 'товар', 'томат', 'топор', 'торнадо', 'торт', 'трава', 'трамвай', 'тренер', 'тропа', 'труба', 'туман', 'тыква',
    'ужин', 'узор', 'улица', 'улыбка', 'урок', 'успех', 'утка', 'утро', 'учебник', 'учитель',
    'факел', 'фасоль', 'ферма', 'фиалка', 'фильм', 'финал', 'фирма', 'флаг', 'флейта', 'фонарь', 'форма', 'фрукт',
    'халат', 'хлеб', 'хобби', 'холод', 'холст', 'хор', 'храм', 'художник',
    'цапля', 'цветок', 'центр', 'цепочка', 'цирк', 'цифра',
    'чайка', 'чайник', 'чашка', 'человек', 'черника', 'чеснок', 'число', 'чудо',
    'шайба', 'шалаш', 'шапка', 'шарф', 'школа', 'шляпа', 'шоколад', 'шторм', 'шутка',
    'щетка', 'щенок', 'щека',
    'экран', 'этаж', 'эскиз',
    'юбка', 'юмор', 'юноша',
    'яблоко', 'ягода', 'язык', 'якорь', 'ярмарка', 'ястреб', 'ящик'
  ];

  function chainEndChar(w) {
    for (var i = w.length - 1; i >= 0; i--) {
      var ch = w[i];
      if (ch !== 'ь' && ch !== 'ъ' && ch !== 'ы') return ch;
    }
    return w[w.length - 1];
  }

  function startWordChain() {
    var bag = timerBag(), used = {}, score = 0, ended = false, left = 100, aiWord = '', reqChar = '', validMap = {}, byFirst = {};
    gameCleanup = bag.clear;

    for (var i = 0; i < CHAIN_NOUNS.length; i++) {
      var nw = CHAIN_NOUNS[i];
      var fc = nw[0];
      if (!byFirst[fc]) byFirst[fc] = [];
      byFirst[fc].push(nw);
    }

    function lobby() {
      gameLobby('link', 'Цепочка слов', 'Назови слово на последнюю букву слова ИИ (пропускаем «ь», «ъ», «ы»). 10 секунд на ход. Одна ошибка завершает серию.', 'Начать', begin);
    }

    function pickAiWord(startWith) {
      var pool = startWith ? (byFirst[startWith] || []) : CHAIN_NOUNS;
      var avail = pool.filter(function (w) {
        if (used[w]) return false;
        var ec = chainEndChar(w);
        var nexts = (byFirst[ec] || []).filter(function (x) { return !used[x] && x !== w; });
        return nexts.length >= 2;
      });
      if (!avail.length) {
        avail = CHAIN_NOUNS.filter(function (w) {
          if (used[w]) return false;
          var ec = chainEndChar(w);
          return (byFirst[ec] || []).some(function (x) { return !used[x] && x !== w; });
        });
      }
      if (!avail.length) return '';
      return avail[rnd(avail.length)];
    }

    function begin() {
      bag.clear();
      used = {};
      score = 0;
      ended = false;
      nextTurn(null);
      bag.every(function () {
        if (ended) return;
        left -= 2;
        var b = $('#wcBar');
        if (b) b.style.width = Math.max(0, left) + '%';
        var t = $('#wcTime');
        if (t) t.textContent = Math.max(0, left / 10).toFixed(1) + ' с';
        if (left <= 0) { sfx('over'); finish('Время вышло'); }
      }, 200);
    }

    function nextTurn(preferredStart) {
      aiWord = pickAiWord(preferredStart);
      if (!aiWord) return finish('Словарь пройден!');
      used[aiWord] = true;
      reqChar = chainEndChar(aiWord);
      var goodPool = (byFirst[reqChar] || []).filter(function (w) { return !used[w]; });
      shuffleArr(goodPool);
      var numValid = goodPool.length >= 2 && rnd(3) === 0 ? 2 : 1;
      var opts = [];
      validMap = {};
      for (var i = 0; i < numValid; i++) {
        opts.push(goodPool[i]);
        validMap[goodPool[i]] = true;
      }
      var badPool = CHAIN_NOUNS.filter(function (w) { return w[0] !== reqChar && !used[w]; });
      shuffleArr(badPool);
      for (var j = 0; opts.length < 4 && j < badPool.length; j++) opts.push(badPool[j]);
      shuffleArr(opts);
      left = 100;

      var aiHtml = '';
      var reqIdx = -1;
      for (var k = aiWord.length - 1; k >= 0; k--) {
        if (aiWord[k] !== 'ь' && aiWord[k] !== 'ъ' && aiWord[k] !== 'ы') { reqIdx = k; break; }
      }
      for (var m = 0; m < aiWord.length; m++) {
        aiHtml += m === reqIdx ? '<span style="color:var(--accent);text-decoration:underline;">' + escHtml(aiWord[m]) + '</span>' : escHtml(aiWord[m]);
      }

      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span>Цепочка: <b id="wcScore">' + score + '</b></span><span id="wcTime">10.0 с</span></div>' +
          '<div style="width:100%;height:6px;border-radius:99px;background:var(--surface-2);overflow:hidden;border:1px solid var(--border);">' +
            '<div id="wcBar" style="height:100%;width:100%;background:var(--accent);"></div>' +
          '</div>' +
          '<div class="pk-note">Слово соперника:</div>' +
          '<div style="font-family:var(--mono);font-size:30px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:var(--strong);text-align:center;">' + aiHtml + '</div>' +
          '<div class="pk-note">Выбери слово на букву <b style="color:var(--accent);">«' + escHtml(reqChar.toUpperCase()) + '»</b></div>' +
          '<div class="pk-pad" style="grid-template-columns:1fr 1fr;gap:8px;margin-top:6px;">' +
            opts.map(function (w) {
              return '<button type="button" class="pk-opt" data-w="' + escHtml(w) + '" style="min-height:58px;font-size:15px;text-transform:uppercase;">' + escHtml(w) + '</button>';
            }).join('') +
          '</div>' +
        '</div>';

      $$('.pk-opt', gameBody).forEach(function (btn) {
        btn.onclick = function () {
          if (ended) return;
          var w = btn.dataset.w;
          if (validMap[w]) {
            btn.classList.add('correct');
            used[w] = true;
            score++;
            sfx('good', Math.min(8, score));
            haptic(6);
            var nextCh = chainEndChar(w);
            bag.after(function () { if (!ended) nextTurn(nextCh); }, 200);
          } else {
            btn.classList.add('wrong');
            sfx('bad');
            haptic(18);
            finish('Не та буква! Нужна «' + reqChar.toUpperCase() + '»');
          }
        };
      });
    }

    function finish(reason) {
      if (ended) return;
      ended = true;
      bag.clear();
      var rk = score >= 20 ? 'мастер слова' : score >= 12 ? 'начитанный' : score >= 6 ? 'хороший старт' : 'разминка';
      gameFinish({
        icon: 'link', score: score, numScore: score, won: score >= 6, unit: 'слов', rank: rk,
        stats: reason || ('Собрано слов: ' + score),
        share: 'Цепочка слов: ' + score + ' слов — ' + rk,
        again: begin
      });
    }

    lobby();
  }

  /* =====================================================================
     4. Шифр Цезаря
     ===================================================================== */
  var CRYPTO_QUOTES = [
    'терпение и труд все перетрут',
    'тише едешь дальше будешь',
    'семь раз отмерь один раз отрежь',
    'ученье свет а неученье тьма',
    'без труда не выловишь и рыбку из пруда',
    'повторение мать учения',
    'дело мастера боится',
    'глаза боятся а руки делают',
    'время лучший лекарь и учитель',
    'хорошее начало половина дела',
    'век живи век учись',
    'капля камень точит не силой а частотой',
    'кто рано встает тому бог подает',
    'своя ноша не тянет',
    'не место красит человека а человек место'
  ];

  function shiftRu(str, delta) {
    var out = '';
    var s = normRu(str);
    var n = RUS_ALPHA.length;
    for (var i = 0; i < s.length; i++) {
      var idx = RUS_ALPHA.indexOf(s[i]);
      if (idx === -1) out += s[i];
      else out += RUS_ALPHA[(idx + delta + n * 4) % n];
    }
    return out;
  }

  function startCryptogram() {
    var bag = timerBag(), plain = '', encShift = 0, curShift = 0, cipher = '', elapsed = 0, penalty = 0, hints = 0, ended = false;
    gameCleanup = bag.clear;

    function lobby() {
      gameLobby('key', 'Шифр Цезаря', 'Фраза сдвинута по русскому алфавиту (32 буквы, «ё» = «е»). Подбери сдвиг ползунком или кнопками и расшифруй её быстрее.', 'Начать', begin);
    }

    function begin() {
      bag.clear();
      ended = false;
      elapsed = 0;
      penalty = 0;
      hints = 0;
      plain = CRYPTO_QUOTES[rnd(CRYPTO_QUOTES.length)];
      encShift = 1 + rnd(31);
      curShift = 0;
      cipher = shiftRu(plain, encShift);
      render();
      bag.every(function () {
        if (ended) return;
        elapsed++;
        var t = $('#crTime');
        if (t) t.textContent = (elapsed + penalty) + ' с';
      }, 1000);
    }

    function render() {
      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span>Время: <b id="crTime">0 с</b></span><span>Сдвиг: <b id="crShift">0</b> / 31</span></div>' +
          '<div style="width:100%;padding:14px;border:1px solid var(--border-strong);border-radius:var(--r);background:var(--surface);font-family:var(--mono);font-size:18px;font-weight:700;line-height:1.45;text-align:center;color:var(--strong);text-transform:uppercase;letter-spacing:0.06em;" id="crPreview"></div>' +
          '<div class="pk-note" id="crHint">Двигай ползунок, пока фраза не станет читаемой</div>' +
          '<input type="range" class="pk-slider" id="crRange" min="0" max="31" value="0" aria-label="Сдвиг шифра">' +
          '<div class="mini-actions">' +
            '<button type="button" class="mini-act" id="crMinus">−1</button>' +
            '<button type="button" class="mini-act" id="crPlus">+1</button>' +
            '<button type="button" class="mini-act" id="crHelp">Подсказка (+10 с)</button>' +
          '</div>' +
          '<button type="button" class="g-btn" id="crCheck" style="width:100%;min-width:0;">Проверить</button>' +
        '</div>';

      var range = $('#crRange');
      function updatePreview() {
        var pv = $('#crPreview');
        if (pv) pv.textContent = shiftRu(cipher, -curShift);
        var sh = $('#crShift');
        if (sh) sh.textContent = curShift;
        if (range) range.value = String(curShift);
      }
      updatePreview();

      range.addEventListener('input', function () {
        if (ended) return;
        curShift = parseInt(range.value, 10) || 0;
        updatePreview();
      });
      $('#crMinus').onclick = function () {
        if (ended) return;
        curShift = (curShift + 31) % 32;
        sfx('tap');
        updatePreview();
      };
      $('#crPlus').onclick = function () {
        if (ended) return;
        curShift = (curShift + 1) % 32;
        sfx('tap');
        updatePreview();
      };
      $('#crHelp').onclick = function () {
        if (ended) return;
        penalty += 10;
        hints++;
        var t = $('#crTime'); if (t) t.textContent = (elapsed + penalty) + ' с';
        var diff = encShift - curShift;
        var hEl = $('#crHint');
        if (diff === 0) {
          if (hEl) hEl.textContent = 'Сдвиг уже верный — нажми «Проверить»!';
        } else {
          var step = Math.ceil(Math.abs(diff) / 2);
          curShift += diff > 0 ? step : -step;
          updatePreview();
          if (hEl) hEl.textContent = 'Сдвинуто ближе! Попробуй ' + (encShift > curShift ? 'больше ↑' : encShift < curShift ? 'меньше ↓' : 'проверить!');
        }
        sfx('tap');
      };
      $('#crCheck').onclick = function () {
        if (ended) return;
        if (curShift === encShift) {
          ended = true;
          bag.clear();
          var total = elapsed + penalty;
          var rk = total <= 30 ? 'криптограф' : total <= 60 ? 'дешифровщик' : 'разгадал';
          gameFinish({
            icon: 'key', score: total, numScore: total, won: true, unit: 'с', rank: rk,
            stats: '«' + plain + '» · сдвиг +' + encShift + (hints ? ' · подсказок: ' + hints : ''),
            share: 'Шифр Цезаря: ' + total + ' с — ' + rk,
            again: begin
          });
        } else {
          penalty += 5;
          sfx('bad');
          haptic(14);
          var t = $('#crTime'); if (t) t.textContent = (elapsed + penalty) + ' с';
          var hEl = $('#crHint');
          if (hEl) hEl.textContent = 'Не тот сдвиг (+5 с). Нужен другой вариант.';
        }
      };
    }

    lobby();
  }

  /* =====================================================================
     5. Синонимы и Антонимы
     ===================================================================== */
  var SYN_PAIRS = [
    // [word, syn, pos]
    ['большой', 'огромный', 'a'], ['маленький', 'крошечный', 'a'], ['быстрый', 'стремительный', 'a'],
    ['медленный', 'неспешный', 'a'], ['умный', 'мудрый', 'a'], ['смелый', 'храбрый', 'a'],
    ['грустный', 'печальный', 'a'], ['веселый', 'радостный', 'a'], ['красивый', 'прекрасный', 'a'],
    ['старый', 'древний', 'a'], ['холодный', 'морозный', 'a'], ['горячий', 'знойный', 'a'],
    ['тихий', 'бесшумный', 'a'], ['яркий', 'красочный', 'a'], ['чистый', 'опрятный', 'a'],
    ['честный', 'искренний', 'a'], ['точный', 'меткий', 'a'], ['трудный', 'сложный', 'a'],
    ['легкий', 'простой', 'a'], ['новый', 'свежий', 'a'], ['богатый', 'состоятельный', 'a'],
    ['бедный', 'нищий', 'a'], ['слабый', 'хрупкий', 'a'], ['сильный', 'могучий', 'a'],
    ['друг', 'товарищ', 'n'], ['путь', 'дорога', 'n'], ['дом', 'жилище', 'n'],
    ['работа', 'труд', 'n'], ['тайна', 'секрет', 'n'], ['успех', 'удача', 'n'],
    ['ошибка', 'промах', 'n'], ['начало', 'исток', 'n'], ['конец', 'финал', 'n'],
    ['шум', 'грохот', 'n'], ['мечта', 'греза', 'n'], ['смех', 'хохот', 'n'],
    ['бежать', 'мчаться', 'v'], ['говорить', 'беседовать', 'v'], ['думать', 'размышлять', 'v'],
    ['смотреть', 'глядеть', 'v']
  ];
  var ANT_PAIRS = [
    ['высокий', 'низкий', 'a'], ['длинный', 'короткий', 'a'], ['широкий', 'узкий', 'a'],
    ['толстый', 'тонкий', 'a'], ['глубокий', 'мелкий', 'a'], ['твердый', 'мягкий', 'a'],
    ['острый', 'тупой', 'a'], ['светлый', 'темный', 'a'], ['сухой', 'мокрый', 'a'],
    ['сладкий', 'горький', 'a'], ['добрый', 'злой', 'a'], ['щедрый', 'жадный', 'a'],
    ['трудолюбивый', 'ленивый', 'a'], ['смелый', 'трусливый', 'a'], ['вежливый', 'грубый', 'a'],
    ['частый', 'редкий', 'a'], ['близкий', 'далекий', 'a'], ['ранний', 'поздний', 'a'],
    ['тяжелый', 'легкий', 'a'], ['главный', 'второстепенный', 'a'], ['полный', 'пустой', 'a'],
    ['живой', 'мертвый', 'a'], ['ясный', 'пасмурный', 'a'], ['громкий', 'тихий', 'a'],
    ['день', 'ночь', 'n'], ['утро', 'вечер', 'n'], ['лето', 'зима', 'n'],
    ['мир', 'война', 'n'], ['свет', 'тьма', 'n'], ['правда', 'ложь', 'n'],
    ['жара', 'холод', 'n'], ['радость', 'горе', 'n'], ['друг', 'враг', 'n'],
    ['вход', 'выход', 'n'], ['рассвет', 'закат', 'n'], ['польза', 'вред', 'n'],
    ['открыть', 'закрыть', 'v'], ['взять', 'отдать', 'v'], ['молчать', 'говорить', 'v'],
    ['помнить', 'забыть', 'v']
  ];

  function startSynonyms() {
    var bag = timerBag(), score = 0, streak = 0, left = 60, ended = false, deck = [], di = 0, cur = null, locked = false;
    gameCleanup = bag.clear;

    function buildDeck() {
      var list = [];
      SYN_PAIRS.forEach(function (p) { list.push({ type: 'syn', w: p[0], a: p[1], pos: p[2] }); });
      ANT_PAIRS.forEach(function (p) { list.push({ type: 'ant', w: p[0], a: p[1], pos: p[2] }); });
      return shuffleArr(list);
    }

    function lobby() {
      gameLobby('spell', 'Синонимы', 'Спринт на 60 секунд: подбирай синоним или антоним к слову. Серия верных ответов даёт +2 и +3 очка.', 'Начать', begin);
    }

    function begin() {
      bag.clear();
      score = 0; streak = 0; left = 60; ended = false; locked = false;
      deck = buildDeck(); di = 0;
      next();
      bag.every(function () {
        if (ended) return;
        left--;
        var t = $('#snTime'); if (t) t.textContent = left + ' с';
        if (left <= 0) finish();
      }, 1000);
    }

    function next() {
      if (ended) return;
      if (di >= deck.length) { deck = buildDeck(); di = 0; }
      cur = deck[di++];
      locked = false;
      var pool = [];
      var src = cur.type === 'syn' ? SYN_PAIRS : ANT_PAIRS;
      for (var i = 0; i < src.length; i++) {
        if (src[i][2] === cur.pos && src[i][1] !== cur.a && src[i][1] !== cur.w) pool.push(src[i][1]);
      }
      shuffleArr(pool);
      var opts = [cur.a].concat(pool.slice(0, 3));
      shuffleArr(opts);
      var isSyn = cur.type === 'syn';
      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span>Очки: <b id="snScore">' + score + '</b></span><span>Серия: <b>' + streak + '</b></span><span id="snTime">' + left + ' с</span></div>' +
          '<div style="padding:6px 16px;border-radius:var(--r-full);font-family:var(--mono);font-size:13px;font-weight:800;letter-spacing:0.12em;' +
            (isSyn ? 'background:color-mix(in srgb,var(--ok) 20%,var(--surface));color:var(--ok);border:1px solid var(--ok);' : 'background:color-mix(in srgb,var(--danger) 20%,var(--surface));color:var(--danger);border:1px solid var(--danger);') +
          '">' + (isSyn ? 'СИНОНИМ' : 'АНТОНИМ') + '</div>' +
          '<div style="font-family:var(--mono);font-size:30px;font-weight:800;color:var(--strong);text-align:center;margin:10px 0;">' + escHtml(cur.w) + '</div>' +
          '<div class="pk-pad" style="grid-template-columns:1fr 1fr;gap:8px;">' +
            opts.map(function (o) {
              return '<button type="button" class="pk-opt" data-o="' + escHtml(o) + '" style="min-height:60px;font-size:14px;">' + escHtml(o) + '</button>';
            }).join('') +
          '</div>' +
          '<div class="pk-note" id="snMsg">' + (streak >= 6 ? 'Множитель ×3!' : streak >= 3 ? 'Множитель ×2!' : 'Набери серию из 3 ответов') + '</div>' +
        '</div>';

      $$('.pk-opt', gameBody).forEach(function (btn) {
        btn.onclick = function () {
          if (ended || locked) return;
          locked = true;
          var pick = btn.dataset.o;
          if (pick === cur.a) {
            btn.classList.add('correct');
            streak++;
            var mult = streak >= 6 ? 3 : streak >= 3 ? 2 : 1;
            score += mult;
            sfx('good', Math.min(8, streak));
            haptic(5);
            var m = $('#snMsg'); if (m) m.textContent = '+' + mult + (mult > 1 ? ' (комбо ×' + mult + ')' : '');
          } else {
            btn.classList.add('wrong');
            streak = 0;
            sfx('bad');
            haptic(14);
            $$('.pk-opt', gameBody).forEach(function (x) { if (x.dataset.o === cur.a) x.classList.add('correct'); });
            var m2 = $('#snMsg'); if (m2) m2.textContent = 'Верно: ' + cur.a;
          }
          var s = $('#snScore'); if (s) s.textContent = score;
          bag.after(next, 420);
        };
      });
    }

    function finish() {
      if (ended) return;
      ended = true;
      bag.clear();
      var rk = score >= 22 ? 'знаток речи' : score >= 15 ? 'словарь' : score >= 8 ? 'хорошо' : 'разминка';
      gameFinish({
        icon: 'spell', score: score, numScore: score, won: score >= 8, unit: 'очк', rank: rk,
        stats: 'Спринт 60 секунд',
        share: 'Синонимы: ' + score + ' очк — ' + rk,
        again: begin
      });
    }

    lobby();
  }

  /* =====================================================================
     6. Без гласных
     ===================================================================== */
  var VOWELLESS_BANK = [
    // Природа
    ['береза', 'Природа'], ['радуга', 'Природа'], ['облако', 'Природа'], ['водопад', 'Природа'],
    ['вулкан', 'Природа'], ['долина', 'Природа'], ['остров', 'Природа'], ['пустыня', 'Природа'],
    ['метель', 'Природа'], ['молния', 'Природа'], ['ручей', 'Природа'], ['поляна', 'Природа'],
    // Еда
    ['капуста', 'Еда'], ['морковь', 'Еда'], ['огурец', 'Еда'], ['помидор', 'Еда'],
    ['лимон', 'Еда'], ['персик', 'Еда'], ['малина', 'Еда'], ['пирожок', 'Еда'],
    ['сметана', 'Еда'], ['котлета', 'Еда'], ['творог', 'Еда'], ['пряник', 'Еда'],
    // Город
    ['вокзал', 'Город'], ['трамвай', 'Город'], ['бульвар', 'Город'], ['аптека', 'Город'],
    ['фонтан', 'Город'], ['переулок', 'Город'], ['мостовая', 'Город'], ['светофор', 'Город'],
    ['магазин', 'Город'], ['бассейн', 'Город'], ['стадион', 'Город'], ['библиотека', 'Город'],
    // Дом
    ['подушка', 'Дом'], ['зеркало', 'Дом'], ['кастрюля', 'Дом'], ['тарелка', 'Дом'],
    ['одеяло', 'Дом'], ['батарея', 'Дом'], ['ковер', 'Дом'], ['балкон', 'Дом'],
    ['коридор', 'Дом'], ['шкатулка', 'Дом'], ['сковорода', 'Дом'], ['чайник', 'Дом'],
    // Наука
    ['планета', 'Наука'], ['телескоп', 'Наука'], ['молекула', 'Наука'], ['атом', 'Наука'],
    ['орбита', 'Наука'], ['магнит', 'Наука'], ['компакт', 'Наука'], ['призма', 'Наука'],
    ['формула', 'Наука'], ['ракета', 'Наука'], ['компас', 'Наука'], ['микроскоп', 'Наука'],
    // Животные
    ['медведь', 'Животные'], ['дельфин', 'Животные'], ['пингвин', 'Животные'], ['жираф', 'Животные'],
    ['леопард', 'Животные'], ['черепаха', 'Животные'], ['воробей', 'Животные'], ['сорока', 'Животные'],
    ['крокодил', 'Животные'], ['бегемот', 'Животные'], ['хомяк', 'Животные'], ['синица', 'Животные'],
    // Музыка
    ['гитара', 'Музыка'], ['скрипка', 'Музыка'], ['барабан', 'Музыка'], ['флейта', 'Музыка'],
    ['пианино', 'Музыка'], ['мелодия', 'Музыка'], ['аккорд', 'Музыка'], ['оркестр', 'Музыка'],
    ['концерт', 'Музыка'], ['виолончель', 'Музыка'], ['тромбон', 'Музыка'], ['труба', 'Музыка'],
    // Спорт
    ['футбол', 'Спорт'], ['хоккей', 'Спорт'], ['теннис', 'Спорт'], ['шахматы', 'Спорт'],
    ['лыжник', 'Спорт'], ['старт', 'Спорт'], ['медаль', 'Спорт'], ['тренер', 'Спорт'],
    ['ракетка', 'Спорт'], ['победа', 'Спорт'], ['прыжок', 'Спорт'], ['турнир', 'Спорт']
  ];

  function stripVowels(w) {
    return w.replace(VOWELS_RE, '').toUpperCase();
  }

  function startMissingVowel() {
    var bag = timerBag(), score = 0, left = 60, ended = false, deck = [], di = 0, locked = false;
    gameCleanup = bag.clear;

    function lobby() {
      gameLobby('spell', 'Без гласных', 'Из слова убрали все гласные буквы. Угадай исходное слово по согласным и подсказке категории за 60 секунд.', 'Начать', begin);
    }

    function begin() {
      bag.clear();
      score = 0; left = 60; ended = false; locked = false;
      deck = shuffleArr(VOWELLESS_BANK.slice()); di = 0;
      next();
      bag.every(function () {
        if (ended) return;
        left--;
        var t = $('#mvTime'); if (t) t.textContent = left + ' с';
        if (left <= 0) finish();
      }, 1000);
    }

    function simScore(a, b) {
      var s = 0;
      for (var i = 0; i < a.length; i++) if (b.indexOf(a[i]) !== -1) s++;
      return s;
    }

    function next() {
      if (ended) return;
      if (di >= deck.length) { deck = shuffleArr(VOWELLESS_BANK.slice()); di = 0; }
      var item = deck[di++];
      var word = item[0], cat = item[1];
      var skel = stripVowels(word);
      locked = false;

      var cands = VOWELLESS_BANK.filter(function (x) {
        return x[0] !== word && stripVowels(x[0]) !== skel;
      }).map(function (x) {
        var xs = stripVowels(x[0]);
        var bonus = x[1] === cat ? 3 : 0;
        return { w: x[0], sc: simScore(skel, xs) + bonus + Math.random() * 1.5 };
      });
      cands.sort(function (a, b) { return b.sc - a.sc; });
      var opts = [word];
      for (var i = 0; opts.length < 4 && i < cands.length; i++) {
        if (opts.indexOf(cands[i].w) === -1) opts.push(cands[i].w);
      }
      shuffleArr(opts);

      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span>Слов: <b id="mvScore">' + score + '</b></span><span>' + escHtml(cat) + '</span><span id="mvTime">' + left + ' с</span></div>' +
          '<div style="width:100%;padding:20px 10px;border:1px solid var(--border-strong);border-radius:var(--r);background:var(--surface);text-align:center;font-family:var(--mono);font-size:28px;font-weight:800;letter-spacing:0.26em;color:var(--accent);">' +
            escHtml(skel.split('').join(' ')) +
          '</div>' +
          '<div class="pk-note" id="mvMsg">Какое слово спрятано?</div>' +
          '<div class="pk-pad" style="grid-template-columns:1fr 1fr;gap:8px;">' +
            opts.map(function (o) {
              return '<button type="button" class="pk-opt" data-o="' + escHtml(o) + '" style="min-height:58px;font-size:15px;">' + escHtml(o) + '</button>';
            }).join('') +
          '</div>' +
        '</div>';

      $$('.pk-opt', gameBody).forEach(function (btn) {
        btn.onclick = function () {
          if (ended || locked) return;
          locked = true;
          if (btn.dataset.o === word) {
            btn.classList.add('correct');
            score++;
            sfx('good', Math.min(8, score));
            haptic(6);
            var m = $('#mvMsg'); if (m) m.textContent = 'Верно: ' + word;
          } else {
            btn.classList.add('wrong');
            sfx('bad');
            haptic(14);
            $$('.pk-opt', gameBody).forEach(function (x) { if (x.dataset.o === word) x.classList.add('correct'); });
            var m2 = $('#mvMsg'); if (m2) m2.textContent = 'Это было «' + word + '»';
          }
          var s = $('#mvScore'); if (s) s.textContent = score;
          bag.after(next, 450);
        };
      });
    }

    function finish() {
      if (ended) return;
      ended = true;
      bag.clear();
      var rk = score >= 18 ? 'молния' : score >= 12 ? 'читает всё' : score >= 6 ? 'хорошо' : 'разминка';
      gameFinish({
        icon: 'spell', score: score, numScore: score, won: score >= 6, unit: 'слов', rank: rk,
        stats: 'Спринт 60 секунд',
        share: 'Без гласных: ' + score + ' слов — ' + rk,
        again: begin
      });
    }

    lobby();
  }

  /* =====================================================================
     7. Пирамида слов (12 verified 3->4->5->6 Russian pyramids)
     ===================================================================== */
  var PYRAMIDS = [
    { steps: [['кол', 'острый деревянный штырь'], ['клоп', 'мелкий жучок'], ['полка', 'доска для книг'], ['колпак', 'высокий головной убор']] },
    { steps: [['рак', 'речной с клешнями'], ['арка', 'дугообразный проем'], ['марка', 'знак на конверте'], ['карман', 'отделение в одежде']] },
    { steps: [['пар', 'газ от кипящей воды'], ['пара', 'два предмета вместе'], ['парка', 'теплая куртка'], ['капрал', 'воинское звание']] },
    { steps: [['лес', 'чаща деревьев'], ['село', 'небольшое поселение'], ['лесок', 'небольшая роща'], ['колесо', 'круглая часть телеги']] },
    { steps: [['ток', 'поток электронов'], ['толк', 'смысл, польза'], ['котел', 'большая посуда для огня'], ['стекло', 'прозрачный материал окна']] },
    { steps: [['вор', 'похититель чужого'], ['кров', 'крыша, жилище'], ['ковер', 'ворсовое покрытие пола'], ['корвет', 'легкий военный корабль']] },
    { steps: [['рот', 'орган речи'], ['крот', 'подземный зверек'], ['отрок', 'подросток в старину'], ['доктор', 'лечащий врач']] },
    { steps: [['лук', 'овощ или оружие'], ['укол', 'инъекция шприцем'], ['клоун', 'цирковой артист'], ['колдун', 'чародей, маг']] },
    { steps: [['рис', 'белое зерно'], ['риск', 'вероятность потери'], ['искра', 'частица огня'], ['старик', 'пожилой мужчина']] },
    { steps: [['пол', 'нижняя поверхность комнаты'], ['поле', 'открытое пространство'], ['полет', 'движение по воздуху'], ['пролет', 'часть лестницы или моста']] },
    { steps: [['род', 'поколение, семья'], ['брод', 'мелкое место реки'], ['добро', 'светлый поступок'], ['борода', 'волосы на подбородке']] },
    { steps: [['сок', 'напиток из фруктов'], ['скот', 'домашние животные'], ['отсек', 'часть корабля'], ['костер', 'огонь на природе']] }
  ];

  function startWordPyramid() {
    var bag = timerBag(), pIdx = -1, pyr = null, tier = 0, pool = [], chosen = [], elapsed = 0, penalty = 0, ended = false;
    gameCleanup = bag.clear;

    function lobby() {
      gameLobby('layers', 'Пирамида слов', 'Каждый этаж добавляет 1 букву к предыдущему слову (буквы перемешаны). Собери все 4 этажа как можно быстрее.', 'Начать', begin);
    }

    function begin() {
      bag.clear();
      ended = false; elapsed = 0; penalty = 0; tier = 0;
      pIdx = (pIdx + 1 + rnd(Math.max(1, PYRAMIDS.length - 1))) % PYRAMIDS.length;
      pyr = PYRAMIDS[pIdx];
      setupTier();
      bag.every(function () {
        if (ended) return;
        elapsed++;
        var t = $('#wpTime'); if (t) t.textContent = (elapsed + penalty) + ' с';
      }, 1000);
    }

    function setupTier() {
      var w = pyr.steps[tier][0];
      pool = shuffleArr(w.split('').map(function (ch, idx) { return { ch: ch, id: idx, used: false }; }));
      chosen = [];
      render();
    }

    function render(msg) {
      var w = pyr.steps[tier][0];
      var clue = pyr.steps[tier][1];
      var tiersHtml = '';
      for (var t = 0; t < 4; t++) {
        var tw = pyr.steps[t][0];
        var cls = t < tier ? 'background:color-mix(in srgb,var(--ok) 20%,var(--surface));border-color:var(--ok);color:var(--strong);' :
          t === tier ? 'background:var(--surface);border-color:var(--accent);color:var(--strong);' :
          'background:var(--surface-2);border-color:var(--border);color:var(--muted);opacity:.55;';
        var txt = t < tier ? tw.toUpperCase() :
          t === tier ? tw.split('').map(function (_, i) { return chosen[i] ? chosen[i].ch.toUpperCase() : '_'; }).join(' ') :
          tw.split('').map(function () { return '·'; }).join(' ');
        tiersHtml += '<div class="wp-tier" style="display:flex;justify-content:center;align-items:center;min-height:46px;padding:4px 12px;border:1.5px solid;border-radius:var(--r-sm);font-family:var(--mono);font-size:20px;font-weight:800;letter-spacing:0.16em;width:' + (52 + t * 14) + '%;' + cls + '">' + txt + '</div>';
      }

      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span>Этаж: <b>' + (tier + 1) + ' / 4</b></span><span>Время: <b id="wpTime">' + (elapsed + penalty) + ' с</b></span></div>' +
          '<div style="display:flex;flex-direction:column;align-items:center;gap:6px;width:100%;margin:4px 0;">' + tiersHtml + '</div>' +
          '<div class="pk-note" id="wpClue">Подсказка: ' + escHtml(clue) + '</div>' +
          '<div class="pk-row" style="gap:8px;margin-top:4px;">' +
            pool.map(function (tile, idx) {
              return '<button type="button" class="pk-opt" data-idx="' + idx + '" ' + (tile.used ? 'disabled style="opacity:.25;min-width:48px;min-height:52px;"' : 'style="min-width:48px;min-height:52px;font-size:20px;font-weight:800;text-transform:uppercase;"') + '>' + escHtml(tile.ch) + '</button>';
            }).join('') +
          '</div>' +
          '<div class="pk-note" id="wpMsg">' + escHtml(msg || '') + '</div>' +
          '<div class="mini-actions">' +
            '<button type="button" class="mini-act" id="wpBack">Стереть</button>' +
            '<button type="button" class="mini-act" id="wpClr">Сброс</button>' +
            '<button type="button" class="mini-act" id="wpHint">Буква (+10 с)</button>' +
          '</div>' +
        '</div>';

      $$('.pk-opt[data-idx]', gameBody).forEach(function (btn) {
        btn.onclick = function () {
          if (ended) return;
          var idx = parseInt(btn.dataset.idx, 10);
          var tile = pool[idx];
          if (tile.used) return;
          tile.used = true;
          chosen.push(tile);
          sfx('tap', chosen.length);
          if (chosen.length === w.length) {
            var guess = chosen.map(function (x) { return x.ch; }).join('');
            if (guess === w) {
              sfx('good');
              haptic(8);
              if (tier === 3) {
                ended = true;
                bag.clear();
                var total = elapsed + penalty;
                var rk = total <= 30 ? 'архитектор' : total <= 60 ? 'мастер слов' : 'пирамида готова';
                gameFinish({
                  icon: 'layers', score: total, numScore: total, won: true, unit: 'с', rank: rk,
                  stats: pyr.steps.map(function (s) { return s[0]; }).join(' → '),
                  share: 'Пирамида слов: ' + total + ' с — ' + rk,
                  again: begin
                });
              } else {
                tier++;
                bag.after(setupTier, 260);
              }
            } else {
              sfx('bad');
              haptic(14);
              pool.forEach(function (x) { x.used = false; });
              chosen = [];
              render('Неверно — попробуй иначе');
            }
          } else {
            render('');
          }
        };
      });

      $('#wpBack').onclick = function () {
        if (ended || !chosen.length) return;
        var last = chosen.pop();
        last.used = false;
        sfx('tap');
        render('');
      };
      $('#wpClr').onclick = function () {
        if (ended) return;
        pool.forEach(function (x) { x.used = false; });
        chosen = [];
        sfx('tap');
        render('');
      };
      $('#wpHint').onclick = function () {
        if (ended) return;
        penalty += 10;
        var nextPos = 0;
        while (nextPos < chosen.length && chosen[nextPos].ch === w[nextPos]) nextPos++;
        for (var k = nextPos; k < chosen.length; k++) chosen[k].used = false;
        chosen = chosen.slice(0, nextPos);
        if (nextPos < w.length) {
          var need = w[nextPos];
          for (var j = 0; j < pool.length; j++) {
            if (!pool[j].used && pool[j].ch === need) {
              pool[j].used = true;
              chosen.push(pool[j]);
              break;
            }
          }
        }
        sfx('tap');
        if (chosen.length === w.length) {
          var g = chosen.map(function (x) { return x.ch; }).join('');
          if (g === w) {
            if (tier === 3) {
              ended = true; bag.clear();
              var tot = elapsed + penalty;
              gameFinish({
                icon: 'layers', score: tot, numScore: tot, won: true, unit: 'с',
                rank: tot <= 30 ? 'архитектор' : tot <= 60 ? 'мастер слов' : 'пирамида готова',
                stats: pyr.steps.map(function (s) { return s[0]; }).join(' → '),
                share: 'Пирамида слов: ' + tot + ' с',
                again: begin
              });
              return;
            }
            tier++;
            setupTier();
            return;
          }
        }
        render('Подсказка открыла букву (+10 с)');
      };
    }

    lobby();
  }

  /* =====================================================================
     8. Спид-набор
     ===================================================================== */
  var BLITZ_WORDS = [
    'книга', 'лампа', 'город', 'ветер', 'мороз', 'сахар', 'весна', 'осень',
    'окно', 'лодка', 'звезда', 'дорога', 'камень', 'молоко', 'яблоко', 'зеркало',
    'билет', 'радуга', 'компас', 'память', 'секрет', 'космос', 'музыка', 'ракета',
    'работа', 'минута', 'письмо', 'фонарь', 'тетрадь', 'карман', 'солнце', 'улыбка',
    'загадка', 'дружба', 'пальто', 'привет', 'медаль', 'карта', 'океан', 'облако',
    'погода', 'птица', 'рыцарь', 'лесок', 'вечер', 'тишина', 'свобода', 'задача',
    'пример', 'школа', 'улица', 'время', 'остров', 'башня', 'сцена', 'мечта',
    'берег', 'сигнал', 'восток', 'запад'
  ];

  function startTypingBlitz() {
    var bag = timerBag(), words = [], wi = 0, pos = 0, tiles = [], t0 = 0, errs = 0, taps = 0, ended = false;
    gameCleanup = bag.clear;

    function lobby() {
      gameLobby('bolt', 'Спид-набор', 'Набери 10 слов, нажимая плитки с буквами строго по порядку. Среди букв спрятаны 2 лишние. Ошибка добавляет +1 с.', 'Начать', begin);
    }

    function begin() {
      bag.clear();
      ended = false; wi = 0; errs = 0; taps = 0; t0 = Date.now();
      words = shuffleArr(BLITZ_WORDS.slice()).slice(0, 10);
      loadWord();
      bag.every(function () {
        if (ended) return;
        var s = ((Date.now() - t0) / 1000 + errs).toFixed(1);
        var el = $('#tbTime'); if (el) el.textContent = s + ' с';
      }, 100);
    }

    function loadWord() {
      var w = words[wi];
      pos = 0;
      var letters = w.split('');
      var deco = shuffleArr(RUS_ALPHA.replace(/[ъыь]/g, '').split('').filter(function (c) { return w.indexOf(c) === -1; })).slice(0, 2);
      tiles = shuffleArr(letters.concat(deco).map(function (ch, idx) { return { ch: ch, id: idx, used: false }; }));
      render();
    }

    function render(flashIdx) {
      var w = words[wi];
      var slots = w.split('').map(function (ch, i) {
        return '<span style="display:inline-grid;place-items:center;min-width:30px;height:40px;border-bottom:3px solid ' +
          (i < pos ? 'var(--ok)' : i === pos ? 'var(--accent)' : 'var(--border-strong)') +
          ';font-family:var(--mono);font-size:22px;font-weight:800;color:' + (i < pos ? 'var(--ok)' : 'var(--strong)') + ';text-transform:uppercase;">' +
          (i < pos ? escHtml(ch) : '') + '</span>';
      }).join('');
      var timeNow = ((Date.now() - t0) / 1000 + errs).toFixed(1);

      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span>Слово: <b>' + (wi + 1) + ' / 10</b></span><span>Ош.: <b>' + errs + '</b></span><span id="tbTime">' + timeNow + ' с</span></div>' +
          '<div style="font-family:var(--mono);font-size:28px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:var(--strong);text-align:center;">' + escHtml(w) + '</div>' +
          '<div class="pk-row" style="gap:6px;min-height:44px;">' + slots + '</div>' +
          '<div class="pk-row" style="gap:8px;margin-top:8px;">' +
            tiles.map(function (t, i) {
              var cls = 'pk-opt' + (i === flashIdx ? ' wrong' : '');
              return '<button type="button" class="' + cls + '" data-i="' + i + '" ' + (t.used ? 'disabled style="opacity:.2;min-width:50px;min-height:54px;"' : 'style="min-width:50px;min-height:54px;font-size:22px;font-weight:800;text-transform:uppercase;"') + '>' + escHtml(t.ch) + '</button>';
            }).join('') +
          '</div>' +
        '</div>';

      $$('.pk-opt[data-i]', gameBody).forEach(function (btn) {
        btn.onclick = function () {
          if (ended) return;
          var i = parseInt(btn.dataset.i, 10);
          var tile = tiles[i];
          if (tile.used) return;
          taps++;
          if (tile.ch === w[pos]) {
            tile.used = true;
            pos++;
            sfx('tap', pos);
            haptic(4);
            if (pos >= w.length) {
              wi++;
              if (wi >= words.length) finish();
              else loadWord();
            } else {
              render();
            }
          } else {
            errs++;
            sfx('bad');
            haptic(14);
            render(i);
          }
        };
      });
    }

    function finish() {
      if (ended) return;
      ended = true;
      bag.clear();
      var total = Math.round(((Date.now() - t0) / 1000 + errs) * 10) / 10;
      var acc = taps > 0 ? Math.round(((taps - errs) / taps) * 100) : 100;
      var rk = total <= 22 ? 'метеор' : total <= 35 ? 'быстрый набор' : total <= 55 ? 'уверенно' : 'разминка';
      gameFinish({
        icon: 'bolt', score: total, numScore: total, won: true, unit: 'с', rank: rk,
        stats: 'Точность: ' + acc + '% · Ошибок: ' + errs,
        share: 'Спид-набор: ' + total + ' с (точность ' + acc + '%) — ' + rk,
        again: begin
      });
    }

    lobby();
  }

  /* =====================================================================
     9. Загадки (52 items)
     ===================================================================== */
  var RIDDLES = [
    { q: 'Зимой и летом одним цветом.', a: 'Ель', d: ['Береза', 'Дуб', 'Рябина'] },
    { q: 'Без рук, без топоренка построена избенка.', a: 'Гнездо', d: ['Скворечник', 'Норка', 'Улей'] },
    { q: 'Сидит дед, во сто шуб одет. Кто его раздевает, тот слезы проливает.', a: 'Лук', d: ['Чеснок', 'Капуста', 'Перец'] },
    { q: 'Не лает, не кусает, а в дом не пускает.', a: 'Замок', d: ['Собака', 'Дверь', 'Забор'] },
    { q: 'Два конца, два кольца, посередине гвоздик.', a: 'Ножницы', d: ['Очки', 'Щипцы', 'Циркуль'] },
    { q: 'Висит груша — нельзя скушать.', a: 'Лампочка', d: ['Яблоко', 'Люстра', 'Колокол'] },
    { q: 'Кто ходит сидя?', a: 'Шахматист', d: ['Шофер', 'Птица', 'Кролик'] },
    { q: 'В воде не тонет и в огне не горит.', a: 'Лед', d: ['Дерево', 'Камень', 'Песок'] },
    { q: 'Белые горошки на зеленой ножке.', a: 'Ландыш', d: ['Горох', 'Ромашка', 'Клевер'] },
    { q: 'Сто одежек и все без застежек.', a: 'Капуста', d: ['Лук', 'Редька', 'Арбуз'] },
    { q: 'Зубов много, а ничего не ест.', a: 'Расческа', d: ['Пила', 'Вилка', 'Щетка'] },
    { q: 'На ночь два оконца сами закрываются, а с восходом солнца сами открываются.', a: 'Глаза', d: ['Ставни', 'Цветы', 'Шторы'] },
    { q: 'С неба пришел, в землю ушел.', a: 'Дождь', d: ['Ветер', 'Туман', 'Свет'] },
    { q: 'Не огонь, а жжется.', a: 'Крапива', d: ['Роза', 'Шиповник', 'Мороз'] },
    { q: 'Что можно видеть с закрытыми глазами?', a: 'Сон', d: ['Тень', 'Эхо', 'Тишину'] },
    { q: 'Всю жизнь ходят вперегонки, а обогнать друг друга не могут.', a: 'Ноги', d: ['Часы', 'Колеса', 'Руки'] },
    { q: 'Речка спятила с ума — по домам пошла сама.', a: 'Водопровод', d: ['Молния', 'Радуга', 'Труба'] },
    { q: 'Круглый, полосатый, с огорода взятый, алый, сахарный на вкус.', a: 'Арбуз', d: ['Дыня', 'Тыква', 'Кабачок'] },
    { q: 'Сквозь поля и сквозь леса бежит живая полоса.', a: 'Река', d: ['Дорога', 'Тропинка', 'Трава'] },
    { q: 'Голубой платок, красный колобок по платку катается, людям улыбается.', a: 'Небо и солнце', d: ['Море и луна', 'Озеро и плот', 'Поле и шар'] },
    { q: 'Приходит без красок и без кисти и перекрашивает все листья.', a: 'Осень', d: ['Зима', 'Весна', 'Ночь'] },
    { q: 'Маленький, удаленький, сквозь землю прошел, красну шапочку нашел.', a: 'Гриб', d: ['Жук', 'Крот', 'Цветок'] },
    { q: 'Я в дом к себе зову людей, даю им книги и покой.', a: 'Библиотека', d: ['Школа', 'Музей', 'Театр'] },
    { q: 'Четыре братца под одной крышей стоят.', a: 'Стол', d: ['Шкаф', 'Дом', 'Кровать'] },
    { q: 'Ночью на небе их тысячи, а утром ни одной не сыщешь.', a: 'Звезды', d: ['Птицы', 'Тучи', 'Искры'] },
    { q: 'Свою косичку без опаски она обмакивает в краски.', a: 'Кисточка', d: ['Ручка', 'Лента', 'Швабра'] },
    { q: 'Пушистая вата плывет куда-то.', a: 'Облако', d: ['Дым', 'Снег', 'Пар'] },
    { q: 'Один говорит, двое глядят, двое слушают.', a: 'Рот, глаза, уши', d: ['Книга, очки, нос', 'Радио, окна, двери', 'Часы, стрелки, звонок'] },
    { q: 'Полосатая лошадка перешла со мной дорогу.', a: 'Зебра', d: ['Тигр', 'Пчела', 'Барсук'] },
    { q: 'Без крыльев летят, без ног бегут, без паруса плывут.', a: 'Облака', d: ['Реки', 'Волны', 'Листья'] },
    { q: 'Растет вниз головой, не летом, а зимой.', a: 'Сосулька', d: ['Морковь', 'Снежинка', 'Ветка'] },
    { q: 'У меня есть листья, но я не дерево; корешок, но я не цветок.', a: 'Книга', d: ['Тетрадь', 'Альбом', 'Журнал'] },
    { q: 'Чем больше из нее берешь, тем больше она становится.', a: 'Яма', d: ['Река', 'Коробка', 'Тайна'] },
    { q: 'Стоит на крыше выше всех, дышит дымом на весь свет.', a: 'Труба', d: ['Флюгер', 'Антенна', 'Ворона'] },
    { q: 'Бежит, журчит, не устает, летом и зимой поет.', a: 'Ручей', d: ['Ветер', 'Птица', 'Шмель'] },
    { q: 'Шубу надевает только летом, а на зиму снимает.', a: 'Дерево', d: ['Медведь', 'Олень', 'Заяц'] },
    { q: 'Что принадлежит вам, но другие пользуются этим чаще?', a: 'Имя', d: ['Ключ', 'Тень', 'Часы'] },
    { q: 'Днем спит, ночью летает и прохожих пугает.', a: 'Сова', d: ['Летучая мышь', 'Ворона', 'Ястреб'] },
    { q: 'Стеклянный домик на окне с прозрачною водой.', a: 'Аквариум', d: ['Ваза', 'Стакан', 'Террариум'] },
    { q: 'Весь день молчит, а по утрам будит.', a: 'Будильник', d: ['Радио', 'Колокол', 'Чайник'] },
    { q: 'Не дерево, а с листочками; не человек, а рассказывает.', a: 'Книга', d: ['Газета', 'Карта', 'Афиша'] },
    { q: 'Красный нос в землю врос, а зеленый хвост снаружи.', a: 'Морковь', d: ['Свекла', 'Редис', 'Лук'] },
    { q: 'В полотняной стране по реке простыне плывет пароход то назад, то вперед.', a: 'Утюг', d: ['Пылесос', 'Веник', 'Тряпка'] },
    { q: 'По нему идет время, но сам он стоит на месте.', a: 'Календарь', d: ['Мост', 'Поезд', 'Линейка'] },
    { q: 'Без ног, а быстро бежит; без рук, а рисует узоры на стекле.', a: 'Мороз', d: ['Ветер', 'Дождь', 'Снег'] },
    { q: 'Маленькие домики по улице бегут, мальчиков и девочек домики везут.', a: 'Трамвай', d: ['Такси', 'Лодка', 'Поезд'] },
    { q: 'Черная корова весь мир поборола.', a: 'Ночь', d: ['Туча', 'Тень', 'Зима'] },
    { q: 'В каком месяце есть 28 дней?', a: 'В каждом', d: ['В феврале', 'В марте', 'В июне'] },
    { q: 'Сколько месяцев в году имеют 30 дней?', a: '11', d: ['4', '6', '12'] },
    { q: 'Что идет, не двигаясь с места?', a: 'Время', d: ['Дорога', 'Тень', 'Труба'] },
    { q: 'Семь братьев: годами равные, именами разные.', a: 'Дни недели', d: ['Ноты', 'Цвета радуги', 'Планеты'] },
    { q: 'Белое полотно всю землю накрыло.', a: 'Снег', d: ['Туман', 'Облако', 'Лед'] }
  ];

  function startRiddle() {
    var bag = timerBag(), deck = [], qi = 0, score = 0, ended = false, locked = false;
    gameCleanup = bag.clear;

    function lobby() {
      gameLobby('help', 'Загадки', '10 классических русских загадок из встроенного набора в 52 штуки. Выбери верную отгадку из 4 вариантов.', 'Начать', begin);
    }

    function begin() {
      bag.clear();
      deck = shuffleArr(RIDDLES.slice()).slice(0, 10);
      qi = 0; score = 0; ended = false; locked = false;
      render();
    }

    function render() {
      var item = deck[qi];
      var opts = shuffleArr([item.a].concat(item.d));
      locked = false;
      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span>Вопрос: <b>' + (qi + 1) + ' / 10</b></span><span>Верно: <b>' + score + '</b></span></div>' +
          '<div style="width:100%;padding:22px 16px;border:1px solid var(--border-strong);border-radius:var(--r);background:var(--surface);font-family:var(--serif);font-size:19px;line-height:1.45;text-align:center;color:var(--strong);">' + escHtml(item.q) + '</div>' +
          '<div class="pk-pad" style="grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;">' +
            opts.map(function (o) {
              return '<button type="button" class="pk-opt" data-o="' + escHtml(o) + '" style="min-height:60px;font-size:14px;">' + escHtml(o) + '</button>';
            }).join('') +
          '</div>' +
          '<div class="pk-note" id="rdMsg"></div>' +
        '</div>';

      $$('.pk-opt', gameBody).forEach(function (btn) {
        btn.onclick = function () {
          if (ended || locked) return;
          locked = true;
          if (btn.dataset.o === item.a) {
            btn.classList.add('correct');
            score++;
            sfx('good');
            haptic(6);
            var m = $('#rdMsg'); if (m) m.textContent = 'Точно!';
          } else {
            btn.classList.add('wrong');
            sfx('bad');
            haptic(12);
            $$('.pk-opt', gameBody).forEach(function (x) { if (x.dataset.o === item.a) x.classList.add('correct'); });
            var m2 = $('#rdMsg'); if (m2) m2.textContent = 'Ответ: ' + item.a;
          }
          bag.after(function () {
            qi++;
            if (qi >= 10) finish();
            else render();
          }, 720);
        };
      });
    }

    function finish() {
      if (ended) return;
      ended = true;
      bag.clear();
      var rk = score === 10 ? 'безупречно' : score >= 8 ? 'смекалка' : score >= 5 ? 'хорошо' : 'разминка';
      gameFinish({
        icon: 'help', score: score, numScore: score, won: score >= 5, unit: 'вер.', rank: rk,
        stats: 'Верных ответов: ' + score + ' из 10',
        share: 'Загадки: ' + score + '/10 — ' + rk,
        again: begin
      });
    }

    lobby();
  }

  /* =====================================================================
     10. Пословицы (52 items)
     ===================================================================== */
  var PROVERBS = [
    { start: 'Семь раз отмерь —', end: 'один раз отрежь.', d: ['дважды подумай.', 'три раза проверь.', 'смело начинай.'] },
    { start: 'Тише едешь —', end: 'дальше будешь.', d: ['меньше устанешь.', 'быстрее дойдешь.', 'ровнее дорога.'] },
    { start: 'Без труда не выловишь', end: 'и рыбку из пруда.', d: ['и золото со дна.', 'и птицу из гнезда.', 'и камень из реки.'] },
    { start: 'Глаза боятся,', end: 'а руки делают.', d: ['а ноги бегут.', 'а голова думает.', 'а время уходит.'] },
    { start: 'Любишь кататься —', end: 'люби и саночки возить.', d: ['береги полозья.', 'жди новую зиму.', 'держись крепче.'] },
    { start: 'Слово не воробей —', end: 'вылетит, не поймаешь.', d: ['улетит далеко.', 'назад не вернется.', 'в клетке не удержишь.'] },
    { start: 'Цыплят по осени', end: 'считают.', d: ['выпускают.', 'собирают.', 'продают.'] },
    { start: 'Ученье — свет,', end: 'а неученье — тьма.', d: ['а лень — тень.', 'а дело — сила.', 'а сон — покой.'] },
    { start: 'Поспешишь —', end: 'людей насмешишь.', d: ['дорогу потеряешь.', 'дело испортишь.', 'удачу спугнешь.'] },
    { start: 'Век живи —', end: 'век учись.', d: ['век трудись.', 'век мечтай.', 'век ищи.'] },
    { start: 'Не имей сто рублей,', end: 'а имей сто друзей.', d: ['а имей доброе сердце.', 'а имей светлый ум.', 'а имей верный дом.'] },
    { start: 'Под лежачий камень', end: 'вода не течет.', d: ['трава не растет.', 'рыба не плывет.', 'солнце не светит.'] },
    { start: 'Яблоко от яблони', end: 'недалеко падает.', d: ['в тени растет.', 'раньше спеет.', 'слаще бывает.'] },
    { start: 'Что посеешь,', end: 'то и пожнешь.', d: ['то и вырастет.', 'тем и богат.', 'того и жди.'] },
    { start: 'Дело мастера', end: 'боится.', d: ['любит.', 'слушается.', 'ждет.'] },
    { start: 'В гостях хорошо,', end: 'а дома лучше.', d: ['а в дороге веселее.', 'а в лесу спокойнее.', 'а дома теплее.'] },
    { start: 'Терпение и труд', end: 'все перетрут.', d: ['гору сдвинут.', 'к цели ведут.', 'счастье принесут.'] },
    { start: 'Не рой другому яму —', end: 'сам в нее попадешь.', d: ['дорогу потеряешь.', 'домой не вернешься.', 'друга обидишь.'] },
    { start: 'Старый друг', end: 'лучше новых двух.', d: ['дороже золота.', 'ближе брата.', 'всегда поможет.'] },
    { start: 'На чужой каравай', end: 'рот не разевай.', d: ['глаза не закрывай.', 'руки не тяни.', 'ложку не бери.'] },
    { start: 'Лучше синица в руках,', end: 'чем журавль в небе.', d: ['чем орел на скале.', 'чем лебедь в пруду.', 'чем сокол в лесу.'] },
    { start: 'Скучен день до вечера,', end: 'коли делать нечего.', d: ['если друга рядом нет.', 'коли дождь идет.', 'если солнца не видать.'] },
    { start: 'Утро вечера', end: 'мудренее.', d: ['длиннее.', 'светлее.', 'веселее.'] },
    { start: 'Семеро одного', end: 'не ждут.', d: ['не боятся.', 'не зовут.', 'не бросают.'] },
    { start: 'Сделал дело —', end: 'гуляй смело.', d: ['отдохни немного.', 'начинай другое.', 'домой иди.'] },
    { start: 'Волков бояться —', end: 'в лес не ходить.', d: ['ночью не спать.', 'дома сидеть.', 'огня не разводить.'] },
    { start: 'Конь о четырех ногах,', end: 'да и то спотыкается.', d: ['а бежит не всегда.', 'да дорогу не знает.', 'но телегу тянет.'] },
    { start: 'Кашу маслом', end: 'не испортишь.', d: ['не заменишь.', 'не согреешь.', 'не спасешь.'] },
    { start: 'Повторение —', end: 'мать учения.', d: ['путь к успеху.', 'основа памяти.', 'сила разума.'] },
    { start: 'Друзья познаются', end: 'в беде.', d: ['в дороге.', 'в споре.', 'в тишине.'] },
    { start: 'Хорошее начало —', end: 'половина дела.', d: ['залог успеха.', 'радость мастера.', 'первый шаг.'] },
    { start: 'Своя ноша', end: 'не тянет.', d: ['всегда легка.', 'сердце греет.', 'силу дает.'] },
    { start: 'Не место красит человека,', end: 'а человек место.', d: ['а дело и слава.', 'а добрые слова.', 'а честный труд.'] },
    { start: 'Береги платье снову,', end: 'а честь смолоду.', d: ['а время всегда.', 'а друга навек.', 'а слово в деле.'] },
    { start: 'Не все то золото,', end: 'что блестит.', d: ['что тяжело.', 'что дорого стоит.', 'что прячут в сундук.'] },
    { start: 'С кем поведешься,', end: 'от того и наберешься.', d: ['с тем и пойдешь.', 'тому и поверишь.', 'того и узнаешь.'] },
    { start: 'Кто ищет,', end: 'тот всегда найдет.', d: ['тот дальше пойдет.', 'тот первым придет.', 'тот много знает.'] },
    { start: 'Один в поле', end: 'не воин.', d: ['не путник.', 'не пахарь.', 'не хозяин.'] },
    { start: 'Готовь сани летом,', end: 'а телегу зимой.', d: ['а шубу весной.', 'а весло осенью.', 'а печь в жару.'] },
    { start: 'Слово — серебро,', end: 'молчание — золото.', d: ['правда — алмаз.', 'дело — бронза.', 'мысль — жемчуг.'] },
    { start: 'Дарёному коню', end: 'в зубы не смотрят.', d: ['подкову не меняют.', 'седло не красят.', 'хвост не стригут.'] },
    { start: 'Первый блин', end: 'комом.', d: ['вкуснее.', 'румяный.', 'тонкий.'] },
    { start: 'Мал золотник,', end: 'да дорог.', d: ['да крепок.', 'да ярок.', 'да тяжел.'] },
    { start: 'Лето припасает,', end: 'а зима поедает.', d: ['а осень собирает.', 'а весна расцветает.', 'а снег накрывает.'] },
    { start: 'Не было бы счастья,', end: 'да несчастье помогло.', d: ['да дорога вывела.', 'да удача рядом.', 'да ветер принес.'] },
    { start: 'Сколько волка ни корми,', end: 'он все в лес смотрит.', d: ['добрым не станет.', 'другом не будет.', 'зимой не замерзнет.'] },
    { start: 'Вода камень', end: 'точит.', d: ['греет.', 'прячет.', 'делит.'] },
    { start: 'В тихом омуте', end: 'черти водятся.', d: ['рыбы прячутся.', 'волны спят.', 'тайны кроются.'] },
    { start: 'У страха', end: 'глаза велики.', d: ['шаги быстры.', 'тени длинны.', 'руки слабы.'] },
    { start: 'Язык до Киева', end: 'доведет.', d: ['дорогу укажет.', 'поможет найти.', 'быстро дойдет.'] },
    { start: 'Что написано пером,', end: 'то не вырубишь топором.', d: ['того не сотрешь ластиком.', 'то останется навеки.', 'не унесет ветром.'] },
    { start: 'Встречают по одежке,', end: 'а провожают по уму.', d: ['а ценят по словам.', 'а судят по делам.', 'а любят по доброте.'] }
  ];

  function startProverb() {
    var bag = timerBag(), deck = [], qi = 0, score = 0, ended = false, locked = false;
    gameCleanup = bag.clear;

    function lobby() {
      gameLobby('spell', 'Пословицы', '10 классических русских пословиц из базы в 52 штуки. Выбери верное окончание из 4 вариантов.', 'Начать', begin);
    }

    function begin() {
      bag.clear();
      deck = shuffleArr(PROVERBS.slice()).slice(0, 10);
      qi = 0; score = 0; ended = false; locked = false;
      render();
    }

    function render() {
      var item = deck[qi];
      var opts = shuffleArr([item.end].concat(item.d));
      locked = false;
      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span>Вопрос: <b>' + (qi + 1) + ' / 10</b></span><span>Верно: <b>' + score + '</b></span></div>' +
          '<div style="width:100%;padding:22px 16px;border:1px solid var(--border-strong);border-radius:var(--r);background:var(--surface);font-family:var(--serif);font-size:20px;line-height:1.45;text-align:center;color:var(--strong);">«' + escHtml(item.start) + ' …»</div>' +
          '<div class="pk-pad" style="grid-template-columns:1fr;gap:8px;margin-top:6px;">' +
            opts.map(function (o) {
              return '<button type="button" class="pk-opt" data-o="' + escHtml(o) + '" style="min-height:52px;font-size:14px;">' + escHtml(o) + '</button>';
            }).join('') +
          '</div>' +
          '<div class="pk-note" id="pvMsg"></div>' +
        '</div>';

      $$('.pk-opt', gameBody).forEach(function (btn) {
        btn.onclick = function () {
          if (ended || locked) return;
          locked = true;
          if (btn.dataset.o === item.end) {
            btn.classList.add('correct');
            score++;
            sfx('good');
            haptic(6);
            var m = $('#pvMsg'); if (m) m.textContent = 'Верно!';
          } else {
            btn.classList.add('wrong');
            sfx('bad');
            haptic(12);
            $$('.pk-opt', gameBody).forEach(function (x) { if (x.dataset.o === item.end) x.classList.add('correct'); });
            var m2 = $('#pvMsg'); if (m2) m2.textContent = 'Правильно: ' + item.end;
          }
          bag.after(function () {
            qi++;
            if (qi >= 10) finish();
            else render();
          }, 860);
        };
      });
    }

    function finish() {
      if (ended) return;
      ended = true;
      bag.clear();
      var rk = score === 10 ? 'народная мудрость' : score >= 8 ? 'отлично' : score >= 5 ? 'хорошо' : 'разминка';
      gameFinish({
        icon: 'spell', score: score, numScore: score, won: score >= 5, unit: 'вер.', rank: rk,
        stats: 'Верных ответов: ' + score + ' из 10',
        share: 'Пословицы: ' + score + '/10 — ' + rk,
        again: begin
      });
    }

    lobby();
  }

  /* =====================================================================
     11. Слух-тест (Musical Pitch Trainer)
     ===================================================================== */
  function startPerfectPitch() {
    var bag = timerBag(), round = 0, score = 0, ended = false, locked = false, f1 = 261.63, f2 = 261.63, ans = 'same', semDiff = 0;
    var visCue = false;
    gameCleanup = bag.clear;

    function lobby() {
      gameLobby('music', 'Слух-тест', 'Прозвучат два тона. Определи, второй тон выше, ниже или одинаков с первым. 10 раундов.', 'Начать', begin, {
        modes: [{ id: 'ear', label: 'На слух' }, { id: 'vis', label: 'С визуалом' }],
        current: visCue ? 'vis' : 'ear',
        onMode: function (m) { visCue = m === 'vis'; }
      });
    }

    function playPair() {
      safeAudioInit();
      playToneSafe(f1, 0.0, 0.42, 'sine', 0.14);
      playToneSafe(f2, 0.56, 0.48, 'sine', 0.14);
      var b1 = $('#ppB1'), b2 = $('#ppB2');
      if (b1) {
        b1.style.opacity = '1';
        bag.after(function () { if (b1) b1.style.opacity = '0.45'; }, 420);
      }
      bag.after(function () {
        if (b2) {
          b2.style.opacity = '1';
          bag.after(function () { if (b2) b2.style.opacity = '0.45'; }, 480);
        }
      }, 560);
    }

    function begin() {
      bag.clear();
      round = 0; score = 0; ended = false; locked = false;
      nextRound();
    }

    function nextRound() {
      if (ended) return;
      round++;
      locked = false;
      var baseIdx = rnd(8);
      f1 = 261.63 * Math.pow(2, baseIdx / 12);
      var maxStep = round <= 3 ? 6 : round <= 7 ? 3 : 2;
      var kind = rnd(3); // 0 lower, 1 same, 2 higher
      if (kind === 1) { semDiff = 0; ans = 'same'; }
      else {
        var step = 1 + rnd(maxStep);
        semDiff = kind === 2 ? step : -step;
        ans = kind === 2 ? 'high' : 'low';
      }
      f2 = f1 * Math.pow(2, semDiff / 12);

      var h1 = 50;
      var h2 = visCue ? Math.max(15, Math.min(92, 50 + semDiff * 6)) : 50;

      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span>Раунд: <b>' + round + ' / 10</b></span><span>Верно: <b>' + score + '</b></span></div>' +
          '<div style="width:100%;height:128px;border:1px solid var(--border-strong);border-radius:var(--r);background:var(--surface);display:flex;align-items:flex-end;justify-content:center;gap:48px;padding:18px;">' +
            '<div style="display:flex;flex-direction:column;align-items:center;gap:6px;">' +
              '<div id="ppB1" style="width:42px;height:' + h1 + 'px;border-radius:6px;background:var(--strong);opacity:0.45;transition:opacity .15s;"></div>' +
              '<span style="font-family:var(--mono);font-size:12px;color:var(--muted);">Тон 1</span>' +
            '</div>' +
            '<div style="display:flex;flex-direction:column;align-items:center;gap:6px;">' +
              '<div id="ppB2" style="width:42px;height:' + h2 + 'px;border-radius:6px;background:var(--accent);opacity:0.45;transition:opacity .15s;"></div>' +
              '<span style="font-family:var(--mono);font-size:12px;color:var(--muted);">Тон 2</span>' +
            '</div>' +
          '</div>' +
          '<button type="button" class="mini-act" id="ppRep" style="min-width:160px;">Повторить пару</button>' +
          '<div class="pk-note" id="ppMsg">Второй тон по сравнению с первым:</div>' +
          '<div class="pk-pad" style="grid-template-columns:repeat(3,1fr);gap:8px;margin-top:4px;">' +
            '<button type="button" class="pk-opt" data-a="low" style="min-height:60px;">Ниже ↓</button>' +
            '<button type="button" class="pk-opt" data-a="same" style="min-height:60px;">Одинаково</button>' +
            '<button type="button" class="pk-opt" data-a="high" style="min-height:60px;">Выше ↑</button>' +
          '</div>' +
        '</div>';

      $('#ppRep').onclick = function () { if (!ended) playPair(); };
      $$('.pk-opt', gameBody).forEach(function (btn) {
        btn.onclick = function () {
          if (ended || locked) return;
          locked = true;
          var pick = btn.dataset.a;
          if (pick === ans) {
            btn.classList.add('correct');
            score++;
            sfx('good');
            haptic(6);
            var m = $('#ppMsg'); if (m) m.textContent = 'Верно! (' + (semDiff === 0 ? 'унисон' : (semDiff > 0 ? '+' : '') + semDiff + ' пт)') ;
          } else {
            btn.classList.add('wrong');
            sfx('bad');
            haptic(14);
            $$('.pk-opt', gameBody).forEach(function (x) { if (x.dataset.a === ans) x.classList.add('correct'); });
            var m2 = $('#ppMsg'); if (m2) m2.textContent = 'Было: ' + (ans === 'high' ? 'выше' : ans === 'low' ? 'ниже' : 'одинаково') + ' (' + (semDiff > 0 ? '+' : '') + semDiff + ' пт)';
          }
          bag.after(function () {
            if (round >= 10) finish();
            else nextRound();
          }, 820);
        };
      });

      bag.after(playPair, 180);
    }

    function finish() {
      if (ended) return;
      ended = true;
      bag.clear();
      var rk = score === 10 ? 'абсолютный слух' : score >= 8 ? 'музыкант' : score >= 5 ? 'чуткий слух' : 'разминка';
      gameFinish({
        icon: 'music', score: score, numScore: score, won: score >= 5, unit: 'вер.', rank: rk,
        stats: 'Верных ответов: ' + score + ' из 10',
        share: 'Слух-тест: ' + score + '/10 — ' + rk,
        again: begin
      });
    }

    lobby();
  }

  /* =====================================================================
     12. Пианино-эхо
     ===================================================================== */
  var PIANO_NOTES = [
    { name: 'До', f: 261.63 },
    { name: 'Ре', f: 293.66 },
    { name: 'Ми', f: 329.63 },
    { name: 'Фа', f: 349.23 },
    { name: 'Соль', f: 392.00 },
    { name: 'Ля', f: 440.00 },
    { name: 'Си', f: 493.88 }
  ];

  function startMelodyEcho() {
    var bag = timerBag(), seq = [], step = 0, passed = 0, playing = false, replayUsed = false, ended = false;
    gameCleanup = bag.clear;

    function lobby() {
      gameLobby('piano', 'Пианино-эхо', 'Слушай и запоминай мелодию на 7 клавишах До-мажора, затем повтори ее без ошибок. На каждом уровне +1 нота.', 'Начать', begin);
    }

    function begin() {
      bag.clear();
      seq = [rnd(7), rnd(7)];
      step = 0; passed = 0; playing = false; replayUsed = false; ended = false;
      renderShell();
      playSeq();
    }

    function renderShell() {
      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span>Уровень: <b id="meLvl">1</b></span><span>Нот: <b id="meLen">' + seq.length + '</b></span></div>' +
          '<div class="pk-note" id="meMsg">Слушай мелодию…</div>' +
          '<div class="pk-piano" id="mePiano">' +
            PIANO_NOTES.map(function (n, i) {
              return '<button type="button" data-k="' + i + '">' + escHtml(n.name) + '</button>';
            }).join('') +
          '</div>' +
          '<div class="mini-actions" style="margin-top:8px;">' +
            '<button type="button" class="mini-act" id="meRep">Повторить мелодию</button>' +
          '</div>' +
        '</div>';

      $$('#mePiano button', gameBody).forEach(function (btn) {
        btn.onclick = function () {
          if (ended || playing) return;
          var k = parseInt(btn.dataset.k, 10);
          flashKey(k, 190);
          if (k === seq[step]) {
            step++;
            var msg = $('#meMsg');
            if (msg) msg.textContent = 'Шаг ' + step + ' / ' + seq.length;
            if (step >= seq.length) {
              passed++;
              playing = true;
              if (msg) msg.textContent = 'Отлично! Следующий уровень…';
              sfx('good', Math.min(8, passed));
              haptic(8);
              bag.after(function () {
                if (ended) return;
                seq.push(rnd(7));
                step = 0;
                replayUsed = false;
                var lEl = $('#meLvl'); if (lEl) lEl.textContent = String(passed + 1);
                var nEl = $('#meLen'); if (nEl) nEl.textContent = String(seq.length);
                var rp = $('#meRep'); if (rp) rp.disabled = false;
                playSeq();
              }, 700);
            }
          } else {
            sfx('bad');
            haptic(20);
            finish();
          }
        };
      });

      $('#meRep').onclick = function () {
        if (ended || playing || replayUsed) return;
        replayUsed = true;
        var rp = $('#meRep'); if (rp) rp.disabled = true;
        step = 0;
        playSeq();
      };
    }

    function flashKey(k, dur) {
      safeAudioInit();
      playToneSafe(PIANO_NOTES[k].f, 0, Math.min(0.32, (dur || 260) / 1000), 'triangle', 0.14);
      var btn = $('#mePiano button[data-k="' + k + '"]');
      if (btn) {
        btn.classList.add('lit');
        bag.after(function () { if (btn) btn.classList.remove('lit'); }, dur || 260);
      }
    }

    function playSeq() {
      playing = true;
      var msg = $('#meMsg'); if (msg) msg.textContent = 'Слушай мелодию…';
      var gap = Math.max(320, 500 - passed * 14);
      for (var i = 0; i < seq.length; i++) {
        (function (idx, k) {
          bag.after(function () { flashKey(k, Math.max(200, gap - 90)); }, 260 + idx * gap);
        })(i, seq[i]);
      }
      bag.after(function () {
        playing = false;
        var m2 = $('#meMsg'); if (m2) m2.textContent = 'Повтори мелодию (' + seq.length + ' нот)';
      }, 260 + seq.length * gap);
    }

    function finish() {
      if (ended) return;
      ended = true;
      bag.clear();
      var rk = passed >= 10 ? 'виртуоз' : passed >= 7 ? 'мастер слуха' : passed >= 4 ? 'хорошая память' : 'разминка';
      gameFinish({
        icon: 'piano', score: passed, numScore: passed, won: passed >= 4, unit: 'ур.', rank: rk,
        stats: 'Пройдено уровней: ' + passed + ' (макс. мелодия ' + (passed + 1) + ' нот)',
        share: 'Пианино-эхо: ' + passed + ' ур. — ' + rk,
        again: begin
      });
    }

    lobby();
  }

  /* =====================================================================
     13. Микс цветов
     ===================================================================== */
  function startColorMix() {
    var bag = timerBag(), round = 0, target = [0, 0, 0], cur = [128, 128, 128], scores = [], ended = false, submitted = false;
    gameCleanup = bag.clear;

    function lobby() {
      gameLobby('palette', 'Микс цветов', 'Подбери точный оттенок ползунками R, G и B. 5 раундов — в зачет идет средняя точность.', 'Начать', begin);
    }

    function begin() {
      bag.clear();
      round = 0; scores = []; ended = false;
      nextRound();
    }

    function rgbCss(a) { return 'rgb(' + a[0] + ',' + a[1] + ',' + a[2] + ')'; }

    function calcAcc() {
      var dr = target[0] - cur[0], dg = target[1] - cur[1], db = target[2] - cur[2];
      var dist = Math.sqrt(dr * dr + dg * dg + db * db);
      return Math.max(0, Math.min(100, Math.round(100 - dist / 4.41)));
    }

    function nextRound() {
      round++;
      submitted = false;
      target = [20 + rnd(216), 20 + rnd(216), 20 + rnd(216)];
      cur = [128, 128, 128];
      render();
    }

    function render() {
      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span>Раунд: <b>' + round + ' / 5</b></span><span>Среднее: <b>' + (scores.length ? Math.round(scores.reduce(function (a, b) { return a + b; }, 0) / scores.length) + '%' : '—') + '</b></span></div>' +
          '<div class="pk-row" style="gap:10px;width:100%;flex-wrap:nowrap;">' +
            '<div style="flex:1;display:flex;flex-direction:column;gap:4px;align-items:center;">' +
              '<div class="pk-swatch" style="width:100%;background:' + rgbCss(target) + ';"></div>' +
              '<span class="pk-note" id="cmTgtLbl">Цель</span>' +
            '</div>' +
            '<div style="flex:1;display:flex;flex-direction:column;gap:4px;align-items:center;">' +
              '<div class="pk-swatch" id="cmMine" style="width:100%;background:' + rgbCss(cur) + ';"></div>' +
              '<span class="pk-note" id="cmMineLbl">Твой микс</span>' +
            '</div>' +
          '</div>' +
          '<div style="width:100%;display:flex;flex-direction:column;gap:4px;margin-top:4px;">' +
            '<div class="pk-hud"><span style="color:#ef4444;font-weight:700;">R (Красный)</span><b id="cmRV">' + cur[0] + '</b></div>' +
            '<input type="range" class="pk-slider" id="cmR" min="0" max="255" value="' + cur[0] + '">' +
            '<div class="pk-hud"><span style="color:#22c55e;font-weight:700;">G (Зеленый)</span><b id="cmGV">' + cur[1] + '</b></div>' +
            '<input type="range" class="pk-slider" id="cmG" min="0" max="255" value="' + cur[1] + '">' +
            '<div class="pk-hud"><span style="color:#3b82f6;font-weight:700;">B (Синий)</span><b id="cmBV">' + cur[2] + '</b></div>' +
            '<input type="range" class="pk-slider" id="cmB" min="0" max="255" value="' + cur[2] + '">' +
          '</div>' +
          '<div class="pk-note" id="cmRes"></div>' +
          '<button type="button" class="g-btn" id="cmAct" style="width:100%;min-width:0;">Сравнить</button>' +
        '</div>';

      function sync() {
        var sw = $('#cmMine'); if (sw) sw.style.background = rgbCss(cur);
        var rv = $('#cmRV'); if (rv) rv.textContent = cur[0];
        var gv = $('#cmGV'); if (gv) gv.textContent = cur[1];
        var bv = $('#cmBV'); if (bv) bv.textContent = cur[2];
      }
      ['R', 'G', 'B'].forEach(function (ch, idx) {
        $('#cm' + ch).addEventListener('input', function () {
          if (submitted || ended) return;
          cur[idx] = parseInt(this.value, 10) || 0;
          sync();
        });
      });

      $('#cmAct').onclick = function () {
        if (ended) return;
        if (!submitted) {
          submitted = true;
          var pct = calcAcc();
          scores.push(pct);
          sfx(pct >= 80 ? 'good' : 'tap');
          haptic(8);
          var res = $('#cmRes');
          if (res) res.textContent = 'Совпадение: ' + pct + '%! (цель ' + target.join(', ') + ')';
          var tl = $('#cmTgtLbl'); if (tl) tl.textContent = 'RGB(' + target.join(',') + ')';
          var ml = $('#cmMineLbl'); if (ml) ml.textContent = 'RGB(' + cur.join(',') + ')';
          $('#cmR').disabled = true;
          $('#cmG').disabled = true;
          $('#cmB').disabled = true;
          this.textContent = round >= 5 ? 'Итог' : 'Следующий цвет';
        } else {
          if (round >= 5) finish();
          else nextRound();
        }
      };
    }

    function finish() {
      if (ended) return;
      ended = true;
      bag.clear();
      var avg = Math.round(scores.reduce(function (a, b) { return a + b; }, 0) / scores.length);
      var rk = avg >= 93 ? 'колорист' : avg >= 84 ? 'глаз-алмаз' : avg >= 70 ? 'художник' : 'разминка';
      gameFinish({
        icon: 'palette', score: avg, numScore: avg, won: avg >= 70, unit: '%', rank: rk,
        stats: 'По раундам: ' + scores.map(function (s) { return s + '%'; }).join(' · '),
        share: 'Микс цветов: ' + avg + '% — ' + rk,
        again: begin
      });
    }

    lobby();
  }

  /* =====================================================================
     14. Оттенок (Odd-Shade Perception)
     ===================================================================== */
  function startColorTile() {
    var bag = timerBag(), cleared = 0, lives = 3, left = 30, ended = false, oddIdx = 0;
    gameCleanup = bag.clear;

    function lobby() {
      gameLobby('palette', 'Оттенок', 'Найди плитку, слегка отличающуюся по цвету. Сетка растет от 2×2 до 6×6, а разница оттенков тает. 3 жизни и 30 секунд.', 'Начать', begin);
    }

    function begin() {
      bag.clear();
      cleared = 0; lives = 3; left = 30; ended = false;
      renderShell();
      nextGrid();
      bag.every(function () {
        if (ended) return;
        left--;
        var t = $('#ctTime'); if (t) t.textContent = left + ' с';
        if (left <= 0) finish();
      }, 1000);
    }

    function renderShell() {
      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span>Уровень: <b id="ctLvl">1</b></span><span>Жизни: <b id="ctLives">3</b></span><span id="ctTime">30 с</span></div>' +
          '<div class="pk-grid" id="ctGrid" style="gap:6px;padding:8px;"></div>' +
          '<div class="pk-note" id="ctMsg">Найди лишний оттенок (+1 с за ответ)</div>' +
        '</div>';
    }

    function nextGrid() {
      var lvl = cleared + 1;
      var n = lvl <= 2 ? 2 : lvl <= 5 ? 3 : lvl <= 9 ? 4 : lvl <= 14 ? 5 : 6;
      var total = n * n;
      oddIdx = rnd(total);
      var h = rnd(360);
      var s = 54 + rnd(26);
      var l = 38 + rnd(24);
      var delta = Math.max(3, Math.round(23 - lvl * 1.1));
      var shiftHue = lvl >= 10 && rnd(2) === 0;
      var baseCol = 'hsl(' + h + ',' + s + '%,' + l + '%)';
      var oddCol = shiftHue ? 'hsl(' + ((h + Math.max(7, Math.round(delta * 2.2))) % 360) + ',' + s + '%,' + l + '%)'
        : 'hsl(' + h + ',' + s + '%,' + (l > 50 ? l - delta : l + delta) + '%)';

      var grid = $('#ctGrid');
      if (!grid) return;
      grid.style.gridTemplateColumns = 'repeat(' + n + ',1fr)';
      grid.style.gridTemplateRows = 'repeat(' + n + ',1fr)';
      var html = '';
      for (var i = 0; i < total; i++) {
        html += '<button type="button" class="pk-cell" data-i="' + i + '" aria-label="Плитка ' + (i + 1) + '" style="background:' + (i === oddIdx ? oddCol : baseCol) + ';border-color:transparent;border-radius:10px;"></button>';
      }
      grid.innerHTML = html;

      $$('#ctGrid .pk-cell', grid).forEach(function (btn) {
        btn.onclick = function () {
          if (ended) return;
          if (parseInt(btn.dataset.i, 10) === oddIdx) {
            cleared++;
            left = Math.min(30, left + 1);
            sfx('good', Math.min(8, cleared));
            haptic(5);
            var lv = $('#ctLvl'); if (lv) lv.textContent = String(cleared + 1);
            var tm = $('#ctTime'); if (tm) tm.textContent = left + ' с';
            nextGrid();
          } else {
            lives--;
            sfx('bad');
            haptic(16);
            btn.style.outline = '3px solid var(--danger)';
            var li = $('#ctLives'); if (li) li.textContent = String(Math.max(0, lives));
            var m = $('#ctMsg'); if (m) m.textContent = 'Мимо! Осталось жизней: ' + Math.max(0, lives);
            if (lives <= 0) finish();
          }
        };
      });
    }

    function finish() {
      if (ended) return;
      ended = true;
      bag.clear();
      var rk = cleared >= 20 ? 'соколиный глаз' : cleared >= 12 ? 'тонкий вкус' : cleared >= 6 ? 'внимательный' : 'разминка';
      gameFinish({
        icon: 'palette', score: cleared, numScore: cleared, won: cleared >= 6, unit: 'ур.', rank: rk,
        stats: 'Пройдено оттенков: ' + cleared,
        share: 'Оттенок: ' + cleared + ' ур. — ' + rk,
        again: begin
      });
    }

    lobby();
  }

  /* =====================================================================
     15. Угломер (Canvas)
     ===================================================================== */
  function startAngle() {
    var bag = timerBag(), sc = null, round = 0, targetDeg = 90, guessDeg = 45, totalScore = 0, submitted = false, ended = false, activePid = null;
    gameCleanup = function () { bag.clear(); activePid = null; };

    function lobby() {
      gameLobby('aim', 'Угломер', 'Определи размер угла (15°–345°) на глаз. Вращай луч касанием или ползунком. 5 раундов, максимум 500 очков.', 'Начать', begin);
    }

    function begin() {
      bag.clear();
      round = 0; totalScore = 0; ended = false; activePid = null;
      sc = makeCanvas('Перетаскивай точку по экрану или крути ползунок', 320, 260);
      if (!sc) return;
      var wrap = gameBody.querySelector('.canvas-wrap');
      if (wrap) {
        var hud = document.createElement('div');
        hud.className = 'pk-hud';
        hud.style.maxWidth = '360px';
        hud.innerHTML = '<span>Раунд: <b id="agRound">1 / 5</b></span><span>Очки: <b id="agScore">0</b></span>';
        wrap.insertBefore(hud, sc.cv);

        var ctrl = document.createElement('div');
        ctrl.className = 'pk-wrap';
        ctrl.style.gap = '6px';
        ctrl.innerHTML =
          '<div class="pk-hud"><span>Твой угол: <b id="agVal">45°</b></span><span id="agMsg">Угадай точный угол</span></div>' +
          '<input type="range" class="pk-slider" id="agRange" min="0" max="360" value="45">' +
          '<div class="mini-actions">' +
            '<button type="button" class="mini-act" data-d="-5">−5°</button>' +
            '<button type="button" class="mini-act" data-d="-1">−1°</button>' +
            '<button type="button" class="mini-act" data-d="1">+1°</button>' +
            '<button type="button" class="mini-act" data-d="5">+5°</button>' +
          '</div>' +
          '<button type="button" class="g-btn" id="agBtn" style="width:100%;min-width:0;height:50px;">Проверить</button>';
        wrap.appendChild(ctrl);

        $('#agRange').addEventListener('input', function () {
          if (submitted || ended) return;
          guessDeg = parseInt(this.value, 10) || 0;
          syncUI();
          draw();
        });
        $$('.mini-act[data-d]', ctrl).forEach(function (b) {
          b.onclick = function () {
            if (submitted || ended) return;
            var d = parseInt(b.dataset.d, 10);
            guessDeg = Math.max(0, Math.min(360, guessDeg + d));
            sfx('tap');
            syncUI();
            draw();
          };
        });
        $('#agBtn').onclick = onSubmit;
      }

      bindPointer();
      nextRound();
    }

    function bindPointer() {
      var cv = sc.cv;
      function updateFromEvent(e) {
        var r = cv.getBoundingClientRect();
        if (!r.width || !r.height) return;
        var x = (e.clientX - r.left) * (sc.W / r.width) - sc.W / 2;
        var y = (e.clientY - r.top) * (sc.H / r.height) - sc.H / 2;
        var deg = Math.round(Math.atan2(-y, x) * 180 / Math.PI);
        if (deg < 0) deg += 360;
        guessDeg = deg;
        syncUI();
        draw();
      }
      cv.addEventListener('pointerdown', function (e) {
        if (ended || submitted || activePid !== null) return;
        activePid = e.pointerId;
        try { cv.setPointerCapture(activePid); } catch (err) {}
        updateFromEvent(e);
      });
      cv.addEventListener('pointermove', function (e) {
        if (e.pointerId !== activePid || submitted || ended) return;
        updateFromEvent(e);
      });
      function endPtr(e) {
        if (e.pointerId !== activePid) return;
        try { cv.releasePointerCapture(activePid); } catch (err) {}
        activePid = null;
      }
      cv.addEventListener('pointerup', endPtr);
      cv.addEventListener('pointercancel', endPtr);
    }

    function nextRound() {
      round++;
      submitted = false;
      targetDeg = 15 + rnd(331);
      guessDeg = 90;
      var btn = $('#agBtn'); if (btn) btn.textContent = 'Проверить';
      var m = $('#agMsg'); if (m) m.textContent = 'Угадай угол по цветной дуге';
      syncUI();
      draw();
    }

    function syncUI() {
      var r = $('#agRound'); if (r) r.textContent = round + ' / 5';
      var s = $('#agScore'); if (s) s.textContent = totalScore;
      var v = $('#agVal'); if (v) v.textContent = guessDeg + '°';
      var rg = $('#agRange'); if (rg) rg.value = String(guessDeg);
    }

    function onSubmit() {
      if (ended) return;
      if (!submitted) {
        submitted = true;
        var diff = Math.abs(guessDeg - targetDeg);
        if (diff > 180) diff = 360 - diff;
        var pts = Math.max(0, Math.round(100 - diff * 2.5));
        totalScore += pts;
        sfx(pts >= 80 ? 'good' : 'tap');
        haptic(8);
        var m = $('#agMsg'); if (m) m.textContent = 'Цель: ' + targetDeg + '° · Ош.: ' + diff + '° · +' + pts;
        syncUI();
        draw();
        var btn = $('#agBtn'); if (btn) btn.textContent = round >= 5 ? 'Итог' : 'Следующий угол';
      } else {
        if (round >= 5) finish();
        else nextRound();
      }
    }

    function draw() {
      if (!sc || !sc.ctx) return;
      var ctx = sc.ctx, W = sc.W, H = sc.H;
      var T = canvasTheme();
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = T.bg;
      ctx.fillRect(0, 0, W, H);

      var cx = W / 2, cy = H / 2, rad = 98;
      // Subtle grid crosshair
      ctx.strokeStyle = T.border;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - rad - 12, cy); ctx.lineTo(cx + rad + 12, cy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, cy - rad - 12); ctx.lineTo(cx, cy + rad + 12); ctx.stroke();
      ctx.setLineDash([]);

      // Target arc & ray (always drawn without degree label until submitted)
      var tRad = -targetDeg * Math.PI / 180;
      ctx.fillStyle = T.accent;
      ctx.globalAlpha = 0.18;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, 48, 0, tRad, true);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.strokeStyle = T.accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 48, 0, tRad, true);
      ctx.stroke();

      // Base ray 0 deg
      ctx.strokeStyle = T.strong;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + rad, cy); ctx.stroke();

      // Target second ray
      ctx.strokeStyle = T.accent;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(tRad) * rad, cy + Math.sin(tRad) * rad); ctx.stroke();

      // User guess ray (shown clearly as dashed line before submit, solid ok/danger after)
      var gRad = -guessDeg * Math.PI / 180;
      if (submitted) {
        ctx.strokeStyle = T.ok;
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(gRad) * (rad + 8), cy + Math.sin(gRad) * (rad + 8)); ctx.stroke();
        ctx.fillStyle = T.accent;
        ctx.font = '700 14px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(targetDeg + '°', cx + Math.cos(tRad) * (rad - 24), cy + Math.sin(tRad) * (rad - 24));
      } else {
        ctx.strokeStyle = T.muted;
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(gRad) * rad, cy + Math.sin(gRad) * rad); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = T.strong;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(gRad) * rad, cy + Math.sin(gRad) * rad, 6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Origin dot
      ctx.fillStyle = T.strong;
      ctx.beginPath(); ctx.arc(cx, cy, 4.5, 0, Math.PI * 2); ctx.fill();
    }

    function finish() {
      if (ended) return;
      ended = true;
      bag.clear();
      var rk = totalScore >= 470 ? 'транспортир' : totalScore >= 410 ? 'глазомер' : totalScore >= 300 ? 'точно' : 'разминка';
      gameFinish({
        icon: 'aim', score: totalScore, numScore: totalScore, won: totalScore >= 300, unit: 'очк', rank: rk,
        stats: 'Сумма за 5 раундов (макс. 500)',
        share: 'Угломер: ' + totalScore + '/500 — ' + rk,
        again: begin
      });
    }

    lobby();
  }

  /* =====================================================================
     16. Идеальный круг (Canvas)
     ===================================================================== */
  function startCircleDraw() {
    var bag = timerBag(), sc = null, pts = [], tries = 0, best = 0, lastPct = null, ideal = null, drawing = false, activePid = null, ended = false;
    gameCleanup = function () { bag.clear(); activePid = null; drawing = false; };

    function lobby() {
      gameLobby('circle', 'Идеальный круг', 'Нарисуй максимально ровный круг одним непрерывным движением. 3 попытки — в зачет идет лучший процент.', 'Начать', begin);
    }

    function begin() {
      bag.clear();
      pts = []; tries = 0; best = 0; lastPct = null; ideal = null; drawing = false; activePid = null; ended = false;
      sc = makeCanvas('Проведи круг одним движением пальца', 320, 320);
      if (!sc) return;
      var wrap = gameBody.querySelector('.canvas-wrap');
      if (wrap) {
        var hud = document.createElement('div');
        hud.className = 'pk-hud';
        hud.style.maxWidth = '340px';
        hud.innerHTML = '<span>Попытка: <b id="cdTry">1 / 3</b></span><span>Лучший: <b id="cdBest">—</b></span>';
        wrap.insertBefore(hud, sc.cv);

        var note = document.createElement('div');
        note.className = 'pk-note';
        note.id = 'cdMsg';
        note.textContent = 'Нарисуй замкнутый круг';
        wrap.appendChild(note);

        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'g-tonal';
        btn.id = 'cdEnd';
        btn.textContent = 'Завершить';
        btn.style.marginTop = '4px';
        btn.style.display = 'none';
        btn.onclick = finish;
        wrap.appendChild(btn);
      }
      bindPointer();
      draw();
    }

    function toPt(e) {
      var r = sc.cv.getBoundingClientRect();
      if (!r.width || !r.height) return { x: sc.W / 2, y: sc.H / 2 };
      return { x: (e.clientX - r.left) * (sc.W / r.width), y: (e.clientY - r.top) * (sc.H / r.height) };
    }

    function bindPointer() {
      var cv = sc.cv;
      cv.addEventListener('pointerdown', function (e) {
        if (ended || tries >= 3 || activePid !== null) return;
        activePid = e.pointerId;
        drawing = true;
        try { cv.setPointerCapture(activePid); } catch (err) {}
        pts = [toPt(e)];
        ideal = null;
        lastPct = null;
        draw();
      });
      cv.addEventListener('pointermove', function (e) {
        if (!drawing || e.pointerId !== activePid || ended) return;
        var p = toPt(e);
        var last = pts[pts.length - 1];
        if (!last || Math.hypot(p.x - last.x, p.y - last.y) >= 3) {
          pts.push(p);
          draw();
        }
      });
      function finishStroke(e) {
        if (e.pointerId !== activePid) return;
        try { cv.releasePointerCapture(activePid); } catch (err) {}
        activePid = null;
        if (!drawing) return;
        drawing = false;
        evaluate();
      }
      cv.addEventListener('pointerup', finishStroke);
      cv.addEventListener('pointercancel', finishStroke);
    }

    function evaluate() {
      var m = $('#cdMsg');
      if (pts.length < 15) {
        if (m) m.textContent = 'Слишком короткий штрих — нарисуй полный круг';
        return;
      }
      var sx = 0, sy = 0;
      for (var i = 0; i < pts.length; i++) { sx += pts[i].x; sy += pts[i].y; }
      var cx = sx / pts.length, cy = sy / pts.length;
      var rs = [], sr = 0;
      for (var j = 0; j < pts.length; j++) {
        var d = Math.hypot(pts[j].x - cx, pts[j].y - cy);
        rs.push(d); sr += d;
      }
      var R = sr / pts.length;
      if (R < 18) {
        if (m) m.textContent = 'Нарисуй круг побольше';
        return;
      }
      var sweep = 0, prevA = Math.atan2(pts[0].y - cy, pts[0].x - cx);
      for (var k = 1; k < pts.length; k++) {
        var a = Math.atan2(pts[k].y - cy, pts[k].x - cx);
        var da = a - prevA;
        if (da > Math.PI) da -= Math.PI * 2;
        if (da < -Math.PI) da += Math.PI * 2;
        sweep += da;
        prevA = a;
      }
      if (Math.abs(sweep) < Math.PI * 1.45) {
        if (m) m.textContent = 'Замкни круг почти полностью';
        return;
      }
      var varSum = 0;
      for (var n = 0; n < rs.length; n++) varSum += Math.pow((rs[n] - R) / R, 2);
      var rms = Math.sqrt(varSum / rs.length);
      var closeGap = Math.hypot(pts[0].x - pts[pts.length - 1].x, pts[0].y - pts[pts.length - 1].y) / R;
      var pct = Math.max(0, Math.min(100, Math.round(100 - rms * 185 - Math.max(0, closeGap - 0.12) * 35)));

      tries++;
      lastPct = pct;
      if (pct > best) best = pct;
      ideal = { cx: cx, cy: cy, R: R };
      sfx(pct >= 80 ? 'good' : 'tap');
      haptic(8);
      var tEl = $('#cdTry'); if (tEl) tEl.textContent = Math.min(3, tries + 1) + ' / 3';
      var bEl = $('#cdBest'); if (bEl) bEl.textContent = best + '%';
      if (m) m.textContent = 'Попытка ' + tries + ': ' + pct + '%' + (tries < 3 ? ' — попробуй еще!' : '');
      var eb = $('#cdEnd'); if (eb) eb.style.display = 'inline-flex';
      draw();
      if (tries >= 3) bag.after(finish, 950);
    }

    function draw() {
      if (!sc || !sc.ctx) return;
      var ctx = sc.ctx, W = sc.W, H = sc.H;
      var T = canvasTheme();
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = T.bg;
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = T.border;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(W / 2, H / 2, 110, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = T.muted;
      ctx.beginPath(); ctx.arc(W / 2, H / 2, 3, 0, Math.PI * 2); ctx.fill();

      if (ideal) {
        ctx.strokeStyle = T.muted;
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 5]);
        ctx.beginPath(); ctx.arc(ideal.cx, ideal.cy, ideal.R, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
      }

      if (pts.length > 1) {
        for (var i = 1; i < pts.length; i++) {
          ctx.beginPath();
          ctx.moveTo(pts[i - 1].x, pts[i - 1].y);
          ctx.lineTo(pts[i].x, pts[i].y);
          ctx.lineWidth = 4;
          ctx.lineCap = 'round';
          if (ideal) {
            var d = Math.hypot(pts[i].x - ideal.cx, pts[i].y - ideal.cy);
            var err = Math.abs(d - ideal.R) / ideal.R;
            ctx.strokeStyle = err < 0.08 ? T.ok : err < 0.16 ? T.accent : T.danger;
          } else {
            ctx.strokeStyle = T.accent;
          }
          ctx.stroke();
        }
      }

      if (lastPct !== null) {
        ctx.fillStyle = T.strong;
        ctx.font = '800 32px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(lastPct + '%', ideal.cx, ideal.cy + 10);
      }
    }

    function finish() {
      if (ended) return;
      ended = true;
      bag.clear();
      var rk = best >= 95 ? 'циркуль' : best >= 88 ? 'мастер' : best >= 75 ? 'ровно' : 'разминка';
      gameFinish({
        icon: 'circle', score: best, numScore: best, won: best >= 70, unit: '%', rank: rk,
        stats: 'Лучшая из ' + tries + ' попыток',
        share: 'Идеальный круг: ' + best + '% — ' + rk,
        again: begin
      });
    }

    lobby();
  }

  /* =====================================================================
     17. Баланс (Inverted Pendulum on Canvas)
     ===================================================================== */
  function startBalance() {
    var bag = timerBag(), sc = null, stopFn = null, activePid = null, ended = false;
    var cartX = 170, targetX = 170, vx = 0, theta = 0.04, omega = 0, elapsed = 0, wind = 0, windT = 0, keys = { l: false, r: false };
    var MAX_ANGLE = 72 * Math.PI / 180;

    function onKeyDown(e) {
      if (e.key === 'ArrowLeft') keys.l = true;
      else if (e.key === 'ArrowRight') keys.r = true;
    }
    function onKeyUp(e) {
      if (e.key === 'ArrowLeft') keys.l = false;
      else if (e.key === 'ArrowRight') keys.r = false;
    }

    function cleanup() {
      if (stopFn) { stopFn(); stopFn = null; }
      bag.clear();
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('keyup', onKeyUp);
      activePid = null;
    }
    gameCleanup = cleanup;

    function lobby() {
      gameLobby('eq', 'Баланс', 'Двигай тележку пальцем влево-вправо (или стрелками), чтобы удержать шест вертикально под порывами ветра.', 'Начать', begin);
    }

    function begin() {
      cleanup();
      ended = false;
      cartX = 170; targetX = 170; vx = 0; theta = (rnd(2) ? 1 : -1) * 0.06; omega = 0; elapsed = 0; wind = 0; windT = 0;
      keys.l = false; keys.r = false;
      sc = makeCanvas('Перетаскивай тележку по экрану', 340, 400);
      if (!sc) return;
      var wrap = gameBody.querySelector('.canvas-wrap');
      if (wrap) {
        var hud = document.createElement('div');
        hud.className = 'pk-hud';
        hud.style.maxWidth = '340px';
        hud.innerHTML = '<span>Время: <b id="blTime">0.0 с</b></span><span>Угол: <b id="blAng">0°</b></span><span id="blWind">Штиль</span>';
        wrap.insertBefore(hud, sc.cv);
      }

      document.addEventListener('keydown', onKeyDown);
      document.addEventListener('keyup', onKeyUp);

      var cv = sc.cv;
      function moveTarget(e) {
        var r = cv.getBoundingClientRect();
        if (!r.width) return;
        targetX = Math.max(36, Math.min(sc.W - 36, (e.clientX - r.left) * (sc.W / r.width)));
      }
      cv.addEventListener('pointerdown', function (e) {
        if (ended || activePid !== null) return;
        activePid = e.pointerId;
        try { cv.setPointerCapture(activePid); } catch (err) {}
        moveTarget(e);
      });
      cv.addEventListener('pointermove', function (e) {
        if (e.pointerId !== activePid || ended) return;
        moveTarget(e);
      });
      function endPtr(e) {
        if (e.pointerId !== activePid) return;
        try { cv.releasePointerCapture(activePid); } catch (err) {}
        activePid = null;
      }
      cv.addEventListener('pointerup', endPtr);
      cv.addEventListener('pointercancel', endPtr);

      stopFn = startLoop(step);
    }

    function step(dt) {
      if (ended) return false;
      elapsed += dt;
      windT += dt;
      wind = Math.sin(windT * 0.85) * Math.min(1.6, 0.35 + elapsed * 0.035) + Math.sin(windT * 2.1) * 0.18;

      if (keys.l) targetX = Math.max(36, targetX - 240 * dt);
      if (keys.r) targetX = Math.min(sc.W - 36, targetX + 240 * dt);

      var prevVx = vx;
      var dx = targetX - cartX;
      vx += (dx * 16 - vx * 6.5) * dt;
      vx = Math.max(-420, Math.min(420, vx));
      cartX += vx * dt;
      if (cartX < 36) { cartX = 36; vx = 0; }
      if (cartX > sc.W - 36) { cartX = sc.W - 36; vx = 0; }

      var ax = (vx - prevVx) / dt;
      // Inverted pendulum dynamics (gravity + cart acceleration + wind)
      var gTerm = 9.2 * Math.sin(theta);
      var cartTerm = -(ax / 115) * Math.cos(theta);
      var windTerm = wind * 1.45 * Math.cos(theta);
      omega += (gTerm + cartTerm + windTerm - omega * 0.25) * dt;
      theta += omega * dt;

      var tEl = $('#blTime'); if (tEl) tEl.textContent = elapsed.toFixed(1) + ' с';
      var aEl = $('#blAng'); if (aEl) aEl.textContent = Math.round(theta * 180 / Math.PI) + '°';
      var wEl = $('#blWind'); if (wEl) wEl.textContent = Math.abs(wind) < 0.25 ? 'Штиль' : (wind > 0 ? 'Ветер →' : '← Ветер');

      draw();
      if (Math.abs(theta) >= MAX_ANGLE) {
        sfx('over');
        haptic(25);
        finish();
        return false;
      }
      return true;
    }

    function draw() {
      if (!sc || !sc.ctx) return;
      var ctx = sc.ctx, W = sc.W, H = sc.H;
      var T = canvasTheme();
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = T.bg;
      ctx.fillRect(0, 0, W, H);

      var railY = H - 72;
      var rodLen = 205;

      // Danger cone lines at +-72 deg
      ctx.strokeStyle = T.border;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(cartX, railY);
      ctx.lineTo(cartX + Math.sin(MAX_ANGLE) * rodLen * 0.55, railY - Math.cos(MAX_ANGLE) * rodLen * 0.55);
      ctx.moveTo(cartX, railY);
      ctx.lineTo(cartX - Math.sin(MAX_ANGLE) * rodLen * 0.55, railY - Math.cos(MAX_ANGLE) * rodLen * 0.55);
      ctx.stroke();
      ctx.setLineDash([]);

      // Wind indicator streaks
      if (Math.abs(wind) > 0.25) {
        var dir = wind > 0 ? 1 : -1;
        ctx.strokeStyle = T.muted;
        ctx.globalAlpha = Math.min(0.8, Math.abs(wind) * 0.45);
        ctx.lineWidth = 2;
        for (var i = 0; i < 4; i++) {
          var sy = 64 + i * 50;
          var sx = ((windT * 90 * dir + i * 95) % W + W) % W;
          ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + dir * 28, sy); ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      // Rail
      ctx.strokeStyle = T.border;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(18, railY + 18); ctx.lineTo(W - 18, railY + 18); ctx.stroke();

      // Cart
      ctx.fillStyle = T.strong;
      ctx.fillRect(cartX - 30, railY - 4, 60, 22);
      ctx.fillStyle = T.muted;
      ctx.beginPath(); ctx.arc(cartX - 18, railY + 18, 6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cartX + 18, railY + 18, 6, 0, Math.PI * 2); ctx.fill();

      // Rod & weight tip
      var tipX = cartX + Math.sin(theta) * rodLen;
      var tipY = railY - 4 - Math.cos(theta) * rodLen;
      var danger = Math.abs(theta) > 45 * Math.PI / 180;
      ctx.strokeStyle = danger ? T.danger : T.accent;
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cartX, railY - 4); ctx.lineTo(tipX, tipY); ctx.stroke();

      ctx.fillStyle = danger ? T.danger : T.ok;
      ctx.beginPath(); ctx.arc(tipX, tipY, 12, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = T.bg;
      ctx.beginPath(); ctx.arc(cartX, railY - 4, 5, 0, Math.PI * 2); ctx.fill();
    }

    function finish() {
      if (ended) return;
      ended = true;
      cleanup();
      var sec = Math.round(elapsed * 10) / 10;
      var rk = sec >= 45 ? 'канатоходец' : sec >= 25 ? 'железные нервы' : sec >= 10 ? 'держит ритм' : 'разминка';
      gameFinish({
        icon: 'eq', score: sec, numScore: sec, won: sec >= 10, unit: 'с', rank: rk,
        stats: 'Балансировал ' + sec.toFixed(1) + ' с',
        share: 'Баланс: ' + sec.toFixed(1) + ' с — ' + rk,
        again: begin
      });
    }

    lobby();
  }

  /* =====================================================================
     18. Тайминг-бар (Canvas)
     ===================================================================== */
  function startTimingBar() {
    var bag = timerBag(), sc = null, stopFn = null, activePid = null, ended = false;
    var pos = 0.1, dir = 1, speed = 0.72, zCenter = 0.5, zWidth = 0.24, score = 0, combo = 0, misses = 0, flashT = 0, flashKind = '';

    function onKeyDown(e) {
      if (e.code === 'Space') { e.preventDefault(); hit(); }
    }
    function cleanup() {
      if (stopFn) { stopFn(); stopFn = null; }
      bag.clear();
      document.removeEventListener('keydown', onKeyDown);
      activePid = null;
    }
    gameCleanup = cleanup;

    function lobby() {
      gameLobby('timer', 'Тайминг-бар', 'Жми в любой момент, когда бегунок пересекает зеленую зону. Точный центр дает +2 очка и комбо. 3 промаха завершают игру.', 'Начать', begin);
    }

    function begin() {
      cleanup();
      ended = false; pos = 0.08; dir = 1; speed = 0.68; zCenter = 0.52; zWidth = 0.24; score = 0; combo = 0; misses = 0; flashT = 0; flashKind = '';
      sc = makeCanvas('Тапай по экрану (или Пробел) в зеленой зоне', 340, 260);
      if (!sc) return;
      var wrap = gameBody.querySelector('.canvas-wrap');
      if (wrap) {
        var hud = document.createElement('div');
        hud.className = 'pk-hud';
        hud.style.maxWidth = '340px';
        hud.innerHTML = '<span>Очки: <b id="tbScore">0</b></span><span>Комбо: <b id="tbCombo">0</b></span><span>Жизни: <b id="tbLives">3</b></span>';
        wrap.insertBefore(hud, sc.cv);
      }

      document.addEventListener('keydown', onKeyDown);
      var cv = sc.cv;
      cv.addEventListener('pointerdown', function (e) {
        if (ended || activePid !== null) return;
        activePid = e.pointerId;
        try { cv.setPointerCapture(activePid); } catch (err) {}
        hit();
      });
      function endPtr(e) {
        if (e.pointerId !== activePid) return;
        try { cv.releasePointerCapture(activePid); } catch (err) {}
        activePid = null;
      }
      cv.addEventListener('pointerup', endPtr);
      cv.addEventListener('pointercancel', endPtr);

      stopFn = startLoop(step);
    }

    function relocateZone() {
      zWidth = Math.max(0.085, 0.24 - score * 0.008);
      speed = Math.min(1.85, 0.68 + score * 0.055);
      var margin = zWidth / 2 + 0.08;
      var nextC = zCenter;
      for (var i = 0; i < 6; i++) {
        nextC = margin + Math.random() * (1 - 2 * margin);
        if (Math.abs(nextC - pos) > 0.24) break;
      }
      zCenter = nextC;
    }

    function hit() {
      if (ended) return;
      var dist = Math.abs(pos - zCenter);
      var bull = zWidth * 0.18;
      if (dist <= bull) {
        combo++;
        score += 2;
        flashKind = 'bull';
        flashT = 0.28;
        sfx('clear', Math.min(8, combo));
        haptic(10);
        relocateZone();
      } else if (dist <= zWidth / 2) {
        combo++;
        score += 1;
        flashKind = 'ok';
        flashT = 0.24;
        sfx('good', Math.min(8, combo));
        haptic(6);
        relocateZone();
      } else {
        combo = 0;
        misses++;
        flashKind = 'bad';
        flashT = 0.28;
        sfx('bad');
        haptic(18);
      }
      var sEl = $('#tbScore'); if (sEl) sEl.textContent = String(score);
      var cEl = $('#tbCombo'); if (cEl) cEl.textContent = String(combo);
      var lEl = $('#tbLives'); if (lEl) lEl.textContent = String(Math.max(0, 3 - misses));
      if (misses >= 3) {
        ended = true;
        cleanup();
        finish();
      }
    }

    function step(dt) {
      if (ended) return false;
      pos += dir * speed * dt;
      if (pos >= 1) { pos = 1; dir = -1; }
      else if (pos <= 0) { pos = 0; dir = 1; }
      if (flashT > 0) flashT = Math.max(0, flashT - dt);
      draw();
      return true;
    }

    function draw() {
      if (!sc || !sc.ctx) return;
      var ctx = sc.ctx, W = sc.W, H = sc.H;
      var T = canvasTheme();
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = T.bg;
      ctx.fillRect(0, 0, W, H);

      if (flashT > 0) {
        ctx.fillStyle = flashKind === 'bad' ? T.danger : flashKind === 'bull' ? T.accent : T.ok;
        ctx.globalAlpha = flashT * 0.6;
        ctx.fillRect(0, 0, W, H);
        ctx.globalAlpha = 1;
      }

      var pad = 26, barW = W - pad * 2, barH = 44, barY = H / 2 - barH / 2;
      // Track
      ctx.fillStyle = T.border;
      ctx.fillRect(pad, barY, barW, barH);

      // Green zone
      var zLeft = pad + (zCenter - zWidth / 2) * barW;
      var zW = zWidth * barW;
      ctx.fillStyle = T.ok;
      ctx.fillRect(zLeft, barY, zW, barH);

      // Bullseye zone
      var bW = Math.max(8, zWidth * 0.36 * barW);
      ctx.fillStyle = T.accent;
      ctx.fillRect(pad + zCenter * barW - bW / 2, barY, bW, barH);

      // Needle
      var nx = pad + pos * barW;
      ctx.fillStyle = T.strong;
      ctx.fillRect(nx - 4, barY - 14, 8, barH + 28);

      // Label
      ctx.fillStyle = T.muted;
      ctx.font = '700 13px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(flashT > 0 ? (flashKind === 'bull' ? 'ЯБЛОЧКО +2!' : flashKind === 'ok' ? 'ПОПАЛ +1' : 'ПРОМАХ') : 'ТАПНИ В ЗОНЕ', W / 2, H - 36);
    }

    function finish() {
      var rk = score >= 20 ? 'метроном' : score >= 12 ? 'точный ритм' : score >= 6 ? 'ловко' : 'разминка';
      gameFinish({
        icon: 'timer', score: score, numScore: score, won: score >= 6, unit: 'очк', rank: rk,
        stats: 'Жизни исчерпаны · Промахов: ' + misses,
        share: 'Тайминг-бар: ' + score + ' очк — ' + rk,
        again: begin
      });
    }

    lobby();
  }

  /* =====================================================================
     19. N-Back (Visual + Letter 2-Back Trainer)
     ===================================================================== */
  var NB_LETTERS = ['А', 'В', 'Г', 'К', 'Л', 'М', 'Н', 'П', 'Р', 'С', 'Т'];

  function startDualNBack() {
    var bag = timerBag(), trials = [], idx = -1, ended = false;
    var pressedPos = false, pressedLet = false;
    var hits = 0, misses = 0, falseAlarms = 0, cr = 0, posMatchesTotal = 0, negTotal = 0;
    gameCleanup = bag.clear;

    function lobby() {
      gameLobby('grid', 'N-Back', 'Запоминай позицию клетки и букву. Начиная с 3-го шага жми «Позиция» и/или «Буква», если они совпали с шагом 2 хода назад. Всего 20 шагов.', 'Начать', begin);
    }

    function buildTrials() {
      var list = [];
      for (var i = 0; i < 20; i++) {
        var p = rnd(9), l = NB_LETTERS[rnd(NB_LETTERS.length)];
        if (i >= 2) {
          if (Math.random() < 0.34) p = list[i - 2].p;
          if (Math.random() < 0.34) l = list[i - 2].l;
        }
        list.push({ p: p, l: l });
      }
      // Guarantee at least 3 matches of each kind
      for (var k = 2; k < 20; k += 6) {
        if (k < 20) list[k].p = list[k - 2].p;
        if (k + 2 < 20) list[k + 2].l = list[k].l;
      }
      return list;
    }

    function begin() {
      bag.clear();
      trials = buildTrials();
      idx = -1; ended = false;
      hits = 0; misses = 0; falseAlarms = 0; cr = 0; posMatchesTotal = 0; negTotal = 0;
      renderShell();
      stepTrial();
    }

    function renderShell() {
      var gridHtml = '';
      for (var i = 0; i < 9; i++) {
        gridHtml += '<div class="pk-cell" data-c="' + i + '" style="font-size:32px;font-weight:800;"></div>';
      }
      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span>Шаг: <b id="nbStep">0 / 20</b></span><span>Попаданий: <b id="nbHit">0</b></span><span>Ош.: <b id="nbErr">0</b></span></div>' +
          '<div class="pk-grid" id="nbGrid" style="grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);gap:8px;padding:8px;max-width:296px;">' + gridHtml + '</div>' +
          '<div class="pk-note" id="nbMsg">Запоминай первые 2 шага</div>' +
          '<div class="pk-pad" style="grid-template-columns:1fr 1fr;gap:10px;">' +
            '<button type="button" class="pk-opt" id="nbPos" style="min-height:60px;font-size:15px;">Позиция</button>' +
            '<button type="button" class="pk-opt" id="nbLet" style="min-height:60px;font-size:15px;">Буква</button>' +
          '</div>' +
        '</div>';

      $('#nbPos').onclick = function () {
        if (ended || idx < 2 || pressedPos) return;
        pressedPos = true;
        this.classList.add('sel');
        sfx('tap', 3);
      };
      $('#nbLet').onclick = function () {
        if (ended || idx < 2 || pressedLet) return;
        pressedLet = true;
        this.classList.add('sel');
        sfx('tap', 5);
      };
    }

    function scorePrev() {
      if (idx < 2) return;
      var cur = trials[idx], prev = trials[idx - 2];
      var mPos = cur.p === prev.p;
      var mLet = cur.l === prev.l;

      if (mPos) { posMatchesTotal++; if (pressedPos) hits++; else misses++; }
      else { negTotal++; if (pressedPos) falseAlarms++; else cr++; }

      if (mLet) { posMatchesTotal++; if (pressedLet) hits++; else misses++; }
      else { negTotal++; if (pressedLet) falseAlarms++; else cr++; }

      var hEl = $('#nbHit'); if (hEl) hEl.textContent = String(hits);
      var eEl = $('#nbErr'); if (eEl) eEl.textContent = String(misses + falseAlarms);
    }

    function stepTrial() {
      if (ended) return;
      scorePrev();
      idx++;
      if (idx >= trials.length) return finish();

      pressedPos = false;
      pressedLet = false;
      var pb = $('#nbPos'), lb = $('#nbLet');
      if (pb) { pb.classList.remove('sel'); pb.disabled = idx < 2; }
      if (lb) { lb.classList.remove('sel'); lb.disabled = idx < 2; }
      var st = $('#nbStep'); if (st) st.textContent = (idx + 1) + ' / 20';
      var m = $('#nbMsg'); if (m) m.textContent = idx < 2 ? 'Запоминай…' : 'Совпадает с шагом ' + (idx - 1) + '?';

      var cells = $$('#nbGrid .pk-cell', gameBody);
      cells.forEach(function (c) { c.classList.remove('lit'); c.textContent = ''; });
      var t = trials[idx];
      if (cells[t.p]) {
        cells[t.p].classList.add('lit');
        cells[t.p].textContent = t.l;
      }
      sfx('tap', idx < 2 ? 1 : 2);

      bag.after(function () {
        cells.forEach(function (c) { c.classList.remove('lit'); c.textContent = ''; });
      }, 1100);
      bag.after(stepTrial, 2400);
    }

    function finish() {
      if (ended) return;
      ended = true;
      bag.clear();
      var sens = posMatchesTotal > 0 ? hits / posMatchesTotal : 1;
      var spec = negTotal > 0 ? cr / negTotal : 1;
      var pct = Math.round(50 * (sens + spec));
      var rk = pct >= 92 ? 'память-сканер' : pct >= 80 ? 'острый ум' : pct >= 65 ? 'хорошая концентрация' : 'тренируй фокус';
      gameFinish({
        icon: 'grid', score: pct, numScore: pct, won: pct >= 60, unit: '%', rank: rk,
        stats: 'Попаданий: ' + hits + '/' + posMatchesTotal + ' · Ложных: ' + falseAlarms + ' · Пропусков: ' + misses,
        share: 'N-Back (2-Back): ' + pct + '% — ' + rk,
        again: begin
      });
    }

    lobby();
  }

  /* =====================================================================
     20. Числа (Countdown Numbers)
     ===================================================================== */
  var CD_FALLBACKS = [
    { nums: [100, 25, 4, 6, 2, 8], target: 433, sol: '100 × 4 + 25 + 8 = 433' },
    { nums: [50, 25, 3, 7, 5, 2], target: 385, sol: '(50 + 25 + 2) × 5 = 385' },
    { nums: [100, 25, 6, 3, 9, 1], target: 618, sol: '(100 + 3) × 6 = 618' },
    { nums: [75, 50, 4, 2, 8, 5], target: 508, sol: '(75 + 50 + 2) × 4 = 508' },
    { nums: [50, 10, 8, 4, 3, 6], target: 484, sol: '(50 + 10) × 8 + 4 = 484' }
  ];

  function makeCountdownPuzzle() {
    var largePool = [25, 50, 75, 100];
    for (var attempt = 0; attempt < 90; attempt++) {
      shuffleArr(largePool);
      var nums = [largePool[0], largePool[1]];
      for (var k = 0; k < 4; k++) nums.push(1 + rnd(10));
      var work = nums.map(function (v) { return { v: v, expr: String(v) }; });
      var steps = 2 + rnd(4);
      var target = 0, sol = '';
      for (var s = 0; s < steps && work.length >= 2; s++) {
        var i = rnd(work.length), j = rnd(work.length);
        if (i === j) j = (i + 1) % work.length;
        var a = work[i], b = work[j];
        var ops = ['+', '*', '-', '/'];
        shuffleArr(ops);
        var res = null, opUsed = '';
        for (var oi = 0; oi < ops.length; oi++) {
          var op = ops[oi];
          if (op === '+' && a.v + b.v <= 1200) { res = a.v + b.v; opUsed = '+'; break; }
          if (op === '*' && a.v > 1 && b.v > 1 && a.v * b.v <= 1200) { res = a.v * b.v; opUsed = '×'; break; }
          if (op === '-' && a.v > b.v) { res = a.v - b.v; opUsed = '−'; break; }
          if (op === '/' && b.v > 1 && a.v % b.v === 0) { res = a.v / b.v; opUsed = '÷'; break; }
        }
        if (res === null) continue;
        var hi = Math.max(i, j), lo = Math.min(i, j);
        work.splice(hi, 1);
        work.splice(lo, 1);
        work.push({ v: res, expr: (a.expr.indexOf(' ') !== -1 ? '(' + a.expr + ')' : a.expr) + ' ' + opUsed + ' ' + (b.expr.indexOf(' ') !== -1 ? '(' + b.expr + ')' : b.expr) });
        if (res >= 100 && res <= 999) { target = res; sol = work[work.length - 1].expr; }
      }
      if (target >= 100 && target <= 999) return { nums: nums, target: target, sol: sol };
    }
    return CD_FALLBACKS[rnd(CD_FALLBACKS.length)];
  }

  function startCountdown() {
    var bag = timerBag(), round = 0, totalScore = 0, ended = false;
    var puzzle = null, tiles = [], hist = [], selIdx = -1, selOp = '', solved = false;
    gameCleanup = bag.clear;

    function lobby() {
      gameLobby('calc', 'Числа', 'Составь трехзначную цель из 6 чисел действиями +, −, ×, ÷. Тапай число → знак → число. 5 раундов (100 за точное, 70 за ±5, 40 за ±10).', 'Начать', begin);
    }

    function begin() {
      bag.clear();
      round = 0; totalScore = 0; ended = false;
      nextRound();
    }

    function nextRound() {
      round++;
      solved = false;
      puzzle = makeCountdownPuzzle();
      tiles = puzzle.nums.slice();
      hist = [];
      selIdx = -1;
      selOp = '';
      render('Выбери первое число');
    }

    function closestTile() {
      var best = tiles[0], bd = Math.abs(tiles[0] - puzzle.target);
      for (var i = 1; i < tiles.length; i++) {
        var d = Math.abs(tiles[i] - puzzle.target);
        if (d < bd) { bd = d; best = tiles[i]; }
      }
      return { val: best, diff: bd };
    }

    function applyOp(i1, op, i2) {
      var a = tiles[i1], b = tiles[i2];
      var res = null;
      if (op === '+') res = a + b;
      else if (op === '−') { if (a <= b) return { err: 'Нужен положительный результат' }; res = a - b; }
      else if (op === '×') res = a * b;
      else if (op === '÷') { if (b === 0 || a % b !== 0) return { err: 'Делится только нацело' }; res = a / b; }
      if (res === null || res <= 0 || res > 99999) return { err: 'Недопустимая операция' };

      hist.push(tiles.slice());
      var hi = Math.max(i1, i2), lo = Math.min(i1, i2);
      tiles.splice(hi, 1);
      tiles.splice(lo, 1);
      tiles.push(res);
      selIdx = -1;
      selOp = '';
      sfx('tap', 4);
      haptic(6);

      if (res === puzzle.target) {
        scoreRound(res, 0);
        return { exact: true };
      }
      return { msg: a + ' ' + op + ' ' + b + ' = ' + res };
    }

    function scoreRound(val, diff) {
      solved = true;
      var pts = diff === 0 ? 100 : diff <= 5 ? 70 : diff <= 10 ? 40 : diff <= 25 ? 20 : 0;
      totalScore += pts;
      sfx(diff === 0 ? 'clear' : pts > 0 ? 'good' : 'bad');
      haptic(diff === 0 ? 16 : 8);
      render(diff === 0 ? 'Точно! +100' : 'Итог: ' + val + ' (разница ' + diff + ') · +' + pts + ' · Решение: ' + puzzle.sol);
    }

    function render(msg) {
      var cl = closestTile();
      gameBody.innerHTML =
        '<div class="pk-wrap">' +
          '<div class="pk-hud"><span>Раунд: <b>' + round + ' / 5</b></span><span>Очки: <b>' + totalScore + '</b></span></div>' +
          '<div style="width:100%;padding:14px;border:1.5px solid var(--accent);border-radius:var(--r);background:var(--surface);text-align:center;">' +
            '<div style="font-family:var(--mono);font-size:12px;color:var(--muted);letter-spacing:0.12em;">ЦЕЛЬ</div>' +
            '<div style="font-family:var(--mono);font-size:40px;font-weight:800;color:var(--accent);line-height:1.1;">' + puzzle.target + '</div>' +
          '</div>' +
          '<div class="pk-pad" style="grid-template-columns:repeat(3,1fr);gap:8px;margin-top:4px;">' +
            tiles.map(function (v, i) {
              var cls = 'pk-opt' + (i === selIdx ? ' sel' : '');
              return '<button type="button" class="' + cls + '" data-ti="' + i + '" ' + (solved ? 'disabled' : '') + ' style="min-height:58px;font-size:20px;font-weight:800;">' + v + '</button>';
            }).join('') +
          '</div>' +
          '<div class="pk-pad" style="grid-template-columns:repeat(4,1fr);gap:8px;">' +
            ['+', '−', '×', '÷'].map(function (op) {
              var cls = 'pk-opt' + (op === selOp ? ' sel' : '');
              return '<button type="button" class="' + cls + '" data-op="' + op + '" ' + (solved ? 'disabled' : '') + ' style="min-height:50px;font-size:22px;font-weight:800;">' + op + '</button>';
            }).join('') +
          '</div>' +
          '<div class="pk-note" id="cdMsg">' + escHtml(msg || ('Ближайшее: ' + cl.val + ' (разница ' + cl.diff + ')')) + '</div>' +
          '<div class="mini-actions">' +
            '<button type="button" class="mini-act" id="cdUndo" ' + (!hist.length || solved ? 'disabled' : '') + '>Отмена</button>' +
            '<button type="button" class="mini-act" id="cdReset" ' + (!hist.length || solved ? 'disabled' : '') + '>Сброс</button>' +
          '</div>' +
          '<button type="button" class="g-btn" id="cdSubmit" style="width:100%;min-width:0;height:50px;">' +
            (solved ? (round >= 5 ? 'Итог' : 'Следующий раунд') : 'Сдать: ' + cl.val + ' (±' + cl.diff + ')') +
          '</button>' +
        '</div>';

      $$('.pk-opt[data-ti]', gameBody).forEach(function (btn) {
        btn.onclick = function () {
          if (solved || ended) return;
          var i = parseInt(btn.dataset.ti, 10);
          if (selIdx === -1) {
            selIdx = i;
            sfx('tap');
            render('Выбери действие (+, −, ×, ÷)');
          } else if (selIdx === i) {
            selIdx = -1; selOp = '';
            render('Выбери первое число');
          } else if (!selOp) {
            selIdx = i;
            render('Выбери действие (+, −, ×, ÷)');
          } else {
            var out = applyOp(selIdx, selOp, i);
            if (out.err) { sfx('bad'); haptic(10); render(out.err); }
            else if (!out.exact) render(out.msg);
          }
        };
      });

      $$('.pk-opt[data-op]', gameBody).forEach(function (btn) {
        btn.onclick = function () {
          if (solved || ended) return;
          if (selIdx === -1) { sfx('bad'); render('Сначала выбери число'); return; }
          selOp = btn.dataset.op;
          sfx('tap');
          render('Выбери второе число');
        };
      });

      $('#cdUndo').onclick = function () {
        if (!hist.length || solved || ended) return;
        tiles = hist.pop();
        selIdx = -1; selOp = '';
        sfx('tap');
        render('Шаг отменен');
      };
      $('#cdReset').onclick = function () {
        if (!hist.length || solved || ended) return;
        tiles = puzzle.nums.slice();
        hist = []; selIdx = -1; selOp = '';
        sfx('tap');
        render('Сброшено к началу');
      };
      $('#cdSubmit').onclick = function () {
        if (ended) return;
        if (!solved) {
          var c = closestTile();
          scoreRound(c.val, c.diff);
        } else {
          if (round >= 5) finish();
          else nextRound();
        }
      };
    }

    function finish() {
      if (ended) return;
      ended = true;
      bag.clear();
      var rk = totalScore >= 450 ? 'счетная машина' : totalScore >= 300 ? 'математик' : totalScore >= 150 ? 'точный счет' : 'разминка';
      gameFinish({
        icon: 'calc', score: totalScore, numScore: totalScore, won: totalScore >= 150, unit: 'очк', rank: rk,
        stats: 'Сумма за 5 раундов (макс. 500)',
        share: 'Числа: ' + totalScore + '/500 — ' + rk,
        again: begin
      });
    }

    lobby();
  }

  /* =====================================================================
     Registration (20 games)
     ===================================================================== */
  registerGame({
    id: 'spellingbee',
    title: 'Соты букв',
    icon: 'spell',
    tag: 'слова',
    meta: { dir: 'high', unit: 'очк', stars: [20, 50, 100] },
    info: 'Составляй русские слова от 4 букв из 7 букв в сотах. Центральная буква обязательна; панграмма из всех 7 букв дает +7 бонусных очков.',
    enter: startSpellingBee
  });

  registerGame({
    id: 'boggle',
    title: 'Боггл 4×4',
    icon: 'grid',
    tag: 'слова',
    meta: { dir: 'high', unit: 'очк', stars: [15, 40, 80] },
    info: 'Собирай русские слова от 3 букв, соединяя соседние клетки по горизонтали, вертикали и диагонали. На раунд отводится 90 секунд.',
    enter: startBoggle
  });

  registerGame({
    id: 'wordchain',
    title: 'Цепочка слов',
    icon: 'link',
    tag: 'слова',
    meta: { dir: 'high', unit: 'слов', stars: [6, 12, 20] },
    info: 'Классическая игра «Слова» против ИИ: выбирай слово на последнюю букву соперника (пропуская «ь», «ъ», «ы») за 10 секунд.',
    enter: startWordChain
  });

  registerGame({
    id: 'cryptogram',
    title: 'Шифр Цезаря',
    icon: 'key',
    tag: 'слова',
    meta: { dir: 'low', unit: 'с', stars: [120, 60, 30] },
    info: 'Русская фраза зашифрована случайным сдвигом Цезаря по алфавиту из 32 букв («ё» заменена на «е»). Подбери сдвиг и расшифруй ее быстрее.',
    enter: startCryptogram
  });

  registerGame({
    id: 'synonyms',
    title: 'Синонимы',
    icon: 'spell',
    tag: 'слова',
    meta: { dir: 'high', unit: 'очк', stars: [8, 15, 22] },
    info: '60-секундный спринт по синонимам и антонимам русского языка. Серии от 3 и 6 верных ответов дают множитель ×2 и ×3.',
    enter: startSynonyms
  });

  registerGame({
    id: 'missingvowel',
    title: 'Без гласных',
    icon: 'spell',
    tag: 'слова',
    meta: { dir: 'high', unit: 'слов', stars: [6, 12, 18] },
    info: 'Узнай слово за 60 секунд, когда в нем остались одни согласные буквы и подсказка категории.',
    enter: startMissingVowel
  });

  registerGame({
    id: 'wordpyramid',
    title: 'Пирамида слов',
    icon: 'layers',
    tag: 'слова',
    meta: { dir: 'low', unit: 'с', stars: [120, 60, 30] },
    info: 'Собери 4 этажа (3 → 4 → 5 → 6 букв): каждый новый этаж добавляет к предыдущему слову ровно одну букву.',
    enter: startWordPyramid
  });

  registerGame({
    id: 'typingblitz',
    title: 'Спид-набор',
    icon: 'bolt',
    tag: 'слова',
    meta: { dir: 'low', unit: 'с', stars: [55, 35, 22] },
    info: 'Набери 10 русских слов, тапая по перемешанным плиткам строго по порядку. В наборе есть 2 лишние буквы, промах добавляет +1 с.',
    enter: startTypingBlitz
  });

  registerGame({
    id: 'riddle',
    title: 'Загадки',
    icon: 'help',
    tag: 'слова',
    meta: { dir: 'high', unit: 'вер.', stars: [5, 8, 10] },
    info: '10 русских загадок за партию (встроенный банк из 52 загадок без повторов) с четырьмя вариантами ответа.',
    enter: startRiddle
  });

  registerGame({
    id: 'proverb',
    title: 'Пословицы',
    icon: 'spell',
    tag: 'слова',
    meta: { dir: 'high', unit: 'вер.', stars: [5, 8, 10] },
    info: 'Закончи 10 классических русских пословиц (встроенный банк из 52 пословиц), выбирая верную концовку из четырех вариантов.',
    enter: startProverb
  });

  registerGame({
    id: 'perfectpitch',
    title: 'Слух-тест',
    icon: 'music',
    tag: 'реакция',
    meta: { dir: 'high', unit: 'вер.', stars: [5, 8, 10] },
    info: 'Определи за 10 раундов, выше, ниже или одинаков второй звук по сравнению с эталонным тоном. Доступен режим с визуальной подсказкой.',
    enter: startPerfectPitch
  });

  registerGame({
    id: 'melodyecho',
    title: 'Пианино-эхо',
    icon: 'piano',
    tag: 'логика',
    meta: { dir: 'high', unit: 'ур.', stars: [4, 7, 10] },
    info: 'Повторяй растущую мелодию на 7 клавишах До-мажора. На каждом новом уровне добавляется одна нота.',
    enter: startMelodyEcho
  });

  registerGame({
    id: 'colormix',
    title: 'Микс цветов',
    icon: 'palette',
    tag: 'логика',
    meta: { dir: 'high', unit: '%', stars: [70, 84, 93] },
    info: 'Подбери заданный цвет с помощью трех ползунков R, G и B за 5 раундов. Итог — средняя точность совпадения.',
    enter: startColorMix
  });

  registerGame({
    id: 'colortile',
    title: 'Оттенок',
    icon: 'palette',
    tag: 'реакция',
    meta: { dir: 'high', unit: 'ур.', stars: [6, 12, 20] },
    info: 'Найди единственную плитку с другим оттенком. Поле растет от 2×2 до 6×6, разница цветов уменьшается. 3 жизни и 30 секунд.',
    enter: startColorTile
  });

  registerGame({
    id: 'angle',
    title: 'Угломер',
    icon: 'aim',
    tag: 'реакция',
    meta: { dir: 'high', unit: 'очк', stars: [300, 410, 470] },
    info: 'Оцени величину случайного угла от 15° до 345° на глаз. 5 раундов по 100 очков максимум.',
    enter: startAngle
  });

  registerGame({
    id: 'circledraw',
    title: 'Идеальный круг',
    icon: 'circle',
    tag: 'реакция',
    meta: { dir: 'high', unit: '%', stars: [75, 88, 95] },
    info: 'Нарисуй максимально ровный круг одним движением. Алгоритм оценивает радиальный разброс и замыкание; лучшая из 3 попыток идет в зачет.',
    enter: startCircleDraw
  });

  registerGame({
    id: 'balance',
    title: 'Баланс',
    icon: 'eq',
    tag: 'аркады',
    meta: { dir: 'high', unit: 'с', stars: [10, 25, 45] },
    info: 'Удерживай перевернутый маятник на тележке при боковых порывах ветра. Игра заканчивается при наклоне больше 72°.',
    enter: startBalance
  });

  registerGame({
    id: 'timingbar',
    title: 'Тайминг-бар',
    icon: 'timer',
    tag: 'реакция',
    meta: { dir: 'high', unit: 'очк', stars: [6, 12, 20] },
    info: 'Тапай, когда бегунок проходит через зеленую зону. Точный центр приносит +2 очка и комбо. Три промаха завершают игру.',
    enter: startTimingBar
  });

  registerGame({
    id: 'dualnback',
    title: 'N-Back',
    icon: 'grid',
    tag: 'логика',
    meta: { dir: 'high', unit: '%', stars: [65, 80, 92] },
    info: 'Двойной 2-Back тренажер: отслеживай совпадение позиции клетки и буквы с шагом 2 хода назад. 20 шагов, оценка по сбалансированной точности.',
    enter: startDualNBack
  });

  registerGame({
    id: 'countdown',
    title: 'Числа',
    icon: 'calc',
    tag: 'логика',
    meta: { dir: 'high', unit: 'очк', stars: [150, 300, 450] },
    info: 'За 5 раундов собери достижимое трехзначное число из 6 данных чисел с помощью +, −, × и ÷. 100 очков за точное попадание.',
    enter: startCountdown
  });
})();
