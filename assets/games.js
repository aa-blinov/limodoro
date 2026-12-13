'use strict';
/* ---------- games ---------- */
var currentGame = null;
var gameAlive = false;
var gameCleanup = null;
var shareText = '';
var gameView = $('#gameView');
var gameBody = $('#gameBody');
var gameTitle = $('#gameTitle');
var gameShare = $('#gameShare');

var GAME_DEFS = [
  { id: 'reaction', title: 'Рефлекс', icon: 'bolt', enter: startReaction },
  { id: 'stroop', title: 'Струп', icon: 'palette', enter: startStroop },
  { id: 'taps', title: 'Тап-шторм', icon: 'touch', enter: startTaps },
  { id: 'aim', title: 'Меткий глаз', icon: 'aim', enter: startAimNorm },
  { id: 'aim-easy', title: 'Меткий глаз · легко', icon: 'aim', enter: startAimEasy },
  { id: 'aim-hard', title: 'Меткий глаз · сложно', icon: 'aim', enter: startAimHard },
  { id: 'whack', title: 'Не нажми', icon: 'bug', enter: startWhack },
  { id: 'math', title: 'Счёт', icon: 'calc', enter: startMathMixed },
  { id: 'math-add', title: 'Счёт +', icon: 'calc', enter: startMathAdd },
  { id: 'math-sub', title: 'Счёт −', icon: 'calc', enter: startMathSub },
  { id: 'math-mul', title: 'Счёт ×', icon: 'calc', enter: startMathMul },
  { id: 'math-div', title: 'Счёт ÷', icon: 'calc', enter: startMathDiv },
  { id: 'order', title: 'Порядок', icon: 'order', enter: startOrder },
  { id: 'memory', title: 'Пары', icon: 'grid', enter: startMemory8 },
  { id: 'memory12', title: 'Пары 12', icon: 'grid', enter: startMemory12 },
  { id: 'memory18', title: 'Пары 18', icon: 'grid', enter: startMemory18 },
  { id: 'simon', title: 'Саймон', icon: 'eq', enter: startSimonNorm },
  { id: 'simon-easy', title: 'Саймон · легко', icon: 'eq', enter: startSimonEasy },
  { id: 'simon-hard', title: 'Саймон · сложно', icon: 'eq', enter: startSimonHard },
  { id: 'anagram', title: 'Анаграмма', icon: 'spell', enter: startAnagram },
  { id: 'guess', title: 'Угадай', icon: 'help', enter: startGuess },
  { id: 'ttt', title: 'Крестики-нолики', icon: 'ttt', enter: startTtt },
  { id: 'merge', title: '2048', icon: 'merge', enter: startMerge },
  { id: 'snake', title: 'Змейка', icon: 'route', enter: startSnakeNorm },
  { id: 'snake-slow', title: 'Змейка · спокойная', icon: 'route', enter: startSnakeSlow },
  { id: 'snake-fast', title: 'Змейка · быстрая', icon: 'route', enter: startSnakeFast },
  { id: 'mines', title: 'Сапёр', icon: 'flag', enter: startMines6 },
  { id: 'mines8', title: 'Сапёр 8×8', icon: 'flag', enter: startMines8 },
  { id: 'mines10', title: 'Сапёр 10×10', icon: 'flag', enter: startMines10 },
  { id: 'p15', title: 'Пятнашки', icon: 'puzzle', enter: startP15_4 },
  { id: 'p15-3', title: 'Восьмёрка', icon: 'puzzle', enter: startP15_3 },
  { id: 'p15-5', title: 'Пятнашки 5×5', icon: 'puzzle', enter: startP15_5 },
  { id: 'mastermind', title: 'Кодовый замок', icon: 'key', enter: startMastermind },
  { id: 'breakout', title: 'Арканоид', icon: 'block', enter: startBreakout },
  { id: 'flappy', title: 'Флэппи', icon: 'flight', enter: startFlappyNorm },
  { id: 'flappy-narrow', title: 'Флэппи · узко', icon: 'flight', enter: startFlappyNarrow },
  { id: 'pong', title: 'Пинг-понг', icon: 'pong', enter: startPong },
  { id: 'stop', title: 'Стоп-сигнал', icon: 'flag', enter: startStop },
  { id: 'odd', title: 'Найди лишнее', icon: 'grid', enter: startOdd },
  { id: 'seq', title: 'Продолжи ряд', icon: 'order', enter: startSeq },
  { id: 'pairs', title: 'Пары на время', icon: 'grid', enter: startPairs },
  { id: 'hang', title: 'Виселица', icon: 'spell', enter: startHang },
  { id: 'chimp', title: 'Числовой шимпанзе', icon: 'calc', enter: startChimp },
  { id: 'dodge', title: 'Уворот', icon: 'route', enter: startDodge },
  { id: 'lights', title: 'Погаси свет', icon: 'grid', enter: startLights3 },
  { id: 'lights4', title: 'Погаси свет 4×4', icon: 'grid', enter: startLights4 },
  { id: 'lights5', title: 'Погаси свет 5×5', icon: 'grid', enter: startLights5 },
  { id: 'fizz', title: 'FizzBuzz', icon: 'calc', enter: startFizz },
  { id: 'tower', title: 'Ханойская башня', icon: 'layers', enter: startTower4 },
  { id: 'tower3', title: 'Башня · 3 диска', icon: 'layers', enter: startTower3 },
  { id: 'tower5', title: 'Башня · 5 дисков', icon: 'layers', enter: startTower5 },
  { id: 'sudoku', title: 'Судоку 6×6', icon: 'grid', enter: startSudoku },
  { id: 'reversi', title: 'Реверси', icon: 'reversi', enter: startReversi },
  { id: 'gomoku', title: 'Пять в ряд', icon: 'gomoku', enter: startGomokuSmart },
  { id: 'gomoku-easy', title: 'Пять в ряд · легко', icon: 'gomoku', enter: startGomokuEasy },
  { id: 'connect', title: 'Четыре в ряд', icon: 'circle', enter: startConnect },
  { id: 'mancala', title: 'Манкала', icon: 'eco', enter: startMancala },
  { id: 'nim', title: 'Ним', icon: 'terrain', enter: startNim },
  { id: 'battleship', title: 'Морской бой', icon: 'boat', enter: startBattleship },
  { id: 'checkers', title: 'Шашки', icon: 'checkers', enter: startCheckers },
  { id: 'peg', title: 'Пэг-сола', icon: 'drop', enter: startPeg },
  { id: 'tetris', title: 'Тетрис', icon: 'block', enter: startTetrisLvl1 },
  { id: 'tetris-lvl3', title: 'Тетрис · уровень 3', icon: 'block', enter: startTetrisLvl3 },
  { id: 'tetris-lvl6', title: 'Тетрис · уровень 6', icon: 'block', enter: startTetrisLvl6 },
  { id: 'asteroids', title: 'Астероиды', icon: 'star', enter: startAsteroids },
  { id: 'invaders', title: 'Захватчики', icon: 'flight', enter: startInvaders },
  { id: 'frogger', title: 'Дорога', icon: 'car', enter: startFrogger },
  { id: 'pacman', title: 'Пакман', icon: 'pac', enter: startPacman },
  { id: 'wsearch', title: 'Найди слова', icon: 'search', enter: startWsearch },
  { id: 'nonogram', title: 'Нонограмма', icon: 'image', enter: startNonogram },
  { id: 'bulls', title: 'Быки и коровы', icon: 'dice', enter: startBulls },
  { id: 'wordle', title: 'Вордл', icon: 'spell', enter: startWordle },
  { id: 'sokoban', title: 'Сокобан', icon: 'archive', enter: startSokoban },
  { id: 'quiz-capitals', title: 'Столицы', icon: 'help', enter: function () { makeQuiz({ icon: 'help', title: 'Столицы', desc: '10 вопросов, 3 ошибки — конец.', items: QUIZ_CAPITALS })(); } },
  { id: 'quiz-antonyms', title: 'Антонимы', icon: 'spell', enter: function () { makeQuiz({ icon: 'spell', title: 'Антонимы', desc: '10 вопросов, 3 ошибки — конец.', items: QUIZ_ANTONYMS })(); } },
  { id: 'quiz-synonyms', title: 'Синонимы', icon: 'spell', enter: function () { makeQuiz({ icon: 'spell', title: 'Синонимы', desc: '10 вопросов, 3 ошибки — конец.', items: QUIZ_SYNONYMS })(); } },
  { id: 'quiz-translate', title: 'Переведи', icon: 'help', enter: function () { makeQuiz({ icon: 'help', title: 'Переведи', desc: '10 слов с английского.', items: QUIZ_TRANSLATE })(); } },
  { id: 'quiz-science', title: 'Наука', icon: 'help', enter: function () { makeQuiz({ icon: 'help', title: 'Наука', desc: '10 вопросов, 3 ошибки — конец.', items: QUIZ_SCIENCE })(); } },
  { id: 'quiz-history', title: 'История', icon: 'help', enter: function () { makeQuiz({ icon: 'help', title: 'История', desc: '10 вопросов, 3 ошибки — конец.', items: QUIZ_HISTORY })(); } },
  { id: 'blackjack', title: 'Блэкджек', icon: 'dice', enter: startBlackjack },
  { id: 'higher', title: 'Выше или ниже', icon: 'trending', enter: startHigherLower },
  { id: 'pokerdice', title: 'Покер на костях', icon: 'dice', enter: startPokerDice },
  { id: 'queens', title: 'Ферзи', icon: 'crown', enter: startQueens },
  { id: 'dots', title: 'Точки и квадраты', icon: 'grid', enter: startDots },
  { id: 'mahjong', title: 'Маджонг-лайт', icon: 'grid', enter: startMahjong },
  { id: 'sudoku9', title: 'Судоку 9×9', icon: 'grid', enter: startSudoku9 },
  { id: 'nonogram10', title: 'Нонограмма 10×10', icon: 'image', enter: startNonogram10 },
  { id: 'runner', title: 'Бегун', icon: 'route', enter: startRunner },
  { id: 'golf', title: 'Гольф', icon: 'flag', enter: startGolf },
  { id: 'basket', title: 'Баскетбол', icon: 'circle', enter: startBasketball },
  { id: 'penalty', title: 'Пенальти', icon: 'aim', enter: startPenalty },
  { id: 'bowling', title: 'Боулинг', icon: 'circle', enter: startBowling },
  { id: 'darts', title: 'Дартс', icon: 'aim', enter: startDarts },
  { id: 'ladder', title: 'Лестница слов', icon: 'spell', enter: startLadder },
  { id: 'crossword', title: 'Кросс-сетка', icon: 'grid', enter: startCrossword },
  { id: 'compare', title: 'Больше-меньше', icon: 'calc', enter: startCompare },
  { id: 'reactsound', title: 'Слушай и жми', icon: 'bell', enter: startReactSound },
  { id: 'sudoku4', title: 'Судоку 4×4', icon: 'grid', enter: startSudoku4 },
  { id: 'reactcolor', title: 'Цветной рефлекс', icon: 'aim', enter: startReactColor },
  { id: 'quiz-geography', title: 'География', icon: 'help', enter: function () { makeQuiz({ icon: 'help', title: 'География', desc: '10 вопросов, 3 ошибки — конец.', items: QUIZ_GEOGRAPHY })(); } },
  { id: 'quiz-animals', title: 'Животные', icon: 'help', enter: function () { makeQuiz({ icon: 'help', title: 'Животные', desc: '10 вопросов, 3 ошибки — конец.', items: QUIZ_ANIMALS })(); } },
  { id: 'quiz-food', title: 'Еда', icon: 'help', enter: function () { makeQuiz({ icon: 'help', title: 'Еда', desc: '10 вопросов, 3 ошибки — конец.', items: QUIZ_FOOD })(); } },
  { id: 'quiz-sport', title: 'Спорт', icon: 'help', enter: function () { makeQuiz({ icon: 'help', title: 'Спорт', desc: '10 вопросов, 3 ошибки — конец.', items: QUIZ_SPORT })(); } },
  { id: 'mines12', title: 'Сапёр 12×12', icon: 'flag', enter: function () { MINES_N = 12; MINES_M = 22; startMines(); } },
  { id: 'memory6', title: 'Пары 6', icon: 'grid', enter: function () { MEM_PAIRS = 6; startMemory(); } },
  { id: 'maze', title: 'Лабиринт', icon: 'route', enter: startMaze },
  { id: 'geese', title: 'Гуси', icon: 'flight', enter: startGeese },
  { id: 'oddshape', title: 'Лишняя фигура', icon: 'grid', enter: startOddShape },
  { id: 'rhythm', title: 'В ритм', icon: 'music', enter: startRhythm },
  { id: 'remember', title: 'Запомни слова', icon: 'grid', enter: startRemember },
  { id: 'quiz-body', title: 'Тело', icon: 'help', enter: function () { makeQuiz({ icon: 'help', title: 'Тело', desc: '10 вопросов, 3 ошибки — конец.', items: QUIZ_BODY })(); } },
  { id: 'quiz-space', title: 'Космос', icon: 'star', enter: function () { makeQuiz({ icon: 'star', title: 'Космос', desc: '10 вопросов, 3 ошибки — конец.', items: QUIZ_SPACE })(); } },
  { id: 'quiz-cinema', title: 'Кино', icon: 'help', enter: function () { makeQuiz({ icon: 'help', title: 'Кино', desc: '10 вопросов, 3 ошибки — конец.', items: QUIZ_CINEMA })(); } },
  { id: 'quiz-music', title: 'Музыка', icon: 'music', enter: function () { makeQuiz({ icon: 'music', title: 'Музыка', desc: '10 вопросов, 3 ошибки — конец.', items: QUIZ_MUSIC })(); } }
];
var GAMES = {};
GAME_DEFS.forEach(function (d) { GAMES[d.id] = d; });

var GAME_TAGS = {
  reaction: 'реакция', taps: 'реакция', aim: 'реакция', whack: 'реакция',
  order: 'реакция', pairs: 'реакция', chimp: 'реакция', stop: 'реакция',
  stroop: 'логика', math: 'логика', memory: 'логика', simon: 'логика',
  ttt: 'логика', merge: 'логика', mines: 'логика', p15: 'логика',
  mastermind: 'логика', odd: 'логика', seq: 'логика', lights: 'логика',
  fizz: 'логика', tower: 'логика', sudoku: 'логика', reversi: 'логика',
  gomoku: 'логика', connect: 'логика', mancala: 'логика', nim: 'логика',
  battleship: 'логика', checkers: 'логика', peg: 'логика',
  wsearch: 'слова', wordle: 'слова', nonogram: 'логика', bulls: 'логика', sokoban: 'логика',
  anagram: 'слова', guess: 'слова', hang: 'слова', echo: 'слова',
  snake: 'аркады', breakout: 'аркады', flappy: 'аркады', pong: 'аркады',
  dodge: 'аркады', fall: 'аркады', tetris: 'аркады', asteroids: 'аркады',
  invaders: 'аркады', frogger: 'аркады', pacman: 'аркады',
  'math-add': 'логика', 'math-sub': 'логика', 'math-mul': 'логика', 'math-div': 'логика',
  memory12: 'логика', memory18: 'логика', mines8: 'логика', mines10: 'логика',
  'p15-3': 'логика', 'p15-5': 'логика', lights4: 'логика', lights5: 'логика',
  tower3: 'логика', tower5: 'логика',   tower6: 'логика',
  sudoku4: 'логика', reactcolor: 'реакция',
  'quiz-geography': 'слова', 'quiz-animals': 'слова', 'quiz-food': 'слова', 'quiz-sport': 'логика',
  tower7: 'логика', mines12: 'логика', memory6: 'логика',
  'snake-slow': 'аркады', 'snake-fast': 'аркады', 'tetris-lvl3': 'аркады', 'tetris-lvl6': 'аркады',
  'flappy-narrow': 'аркады', 'gomoku-easy': 'логика',

  sudoku4: 'логика', reactcolor: 'реакция',
  'quiz-geography': 'слова', 'quiz-animals': 'слова', 'quiz-food': 'слова', 'quiz-sport': 'логика',
  tower7: 'логика', mines12: 'логика', memory6: 'логика',
  maze: 'логика', geese: 'логика', chain: 'слова', oddshape: 'реакция', rhythm: 'реакция', remember: 'логика',
  'quiz-body': 'слова', 'quiz-space': 'логика', 'quiz-cinema': 'логика', 'quiz-music': 'логика',
  'quiz-capitals': 'слова', 'quiz-antonyms': 'слова', 'quiz-synonyms': 'слова', 'quiz-translate': 'слова', 'quiz-science': 'логика', 'quiz-history': 'логика',
  war: 'реакция', higher: 'реакция', runner: 'аркады', golf: 'аркады', basket: 'аркады', penalty: 'аркады', bowling: 'аркады', darts: 'аркады',
  ladder: 'слова', crossword: 'слова', compare: 'реакция', reactsound: 'реакция',
  'aim-easy': 'реакция', 'aim-hard': 'реакция', 'simon-easy': 'логика', 'simon-hard': 'логика',
};
GAME_DEFS.forEach(function (d) { d.tag = GAME_TAGS[d.id] || 'логика'; });
var gamesExpanded = false;
var gameFilter = 'все';

function openGame(id) {
  if (currentGame || !GAMES[id]) return;
  if (S.running) { pause(); toast('Таймер на паузе'); }
  ensureAudio();
  currentGame = id;
  gameAlive = true;
  shareText = '';
  gameShare.hidden = true;
  gameTitle.textContent = GAMES[id].title;
  gameBody.innerHTML = '';
  gameView.hidden = false;
  requestAnimationFrame(function () { gameView.classList.add('open'); });
  haptic(8);
  GAMES[id].enter();
}

function buildGameGrid() {
  var grid = $('#gameGrid');
  if (!grid) return;
  var list = GAME_DEFS.filter(function (d) { return gameFilter === 'все' || d.tag === gameFilter; });
  grid.innerHTML = list.map(function (d) {
    return '<button class="game-tile" data-game="' + d.id + '">' +
      '<span class="gt-info" data-info="' + d.id + '" role="button" aria-label="Как играть">i</span>' +
      '<span class="gt-ico">' + (ICONS[d.icon] || ICONS.grid) + '</span>' +
      '<span class="gt-name">' + d.title + '</span></button>';
  }).join('');
  $$('.game-tile', grid).forEach(function (b) {
    b.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('.gt-info')) { e.preventDefault(); showGameInfo(b.dataset.game); return; }
      openGame(b.dataset.game);
    });
  });
  var rnd = $('#randomGame');
  if (rnd) {
    rnd.innerHTML = ICONS.dice || '';
    rnd.onclick = function () {
      if (!list.length) return;
      var pick = list[Math.floor(Math.random() * list.length)];
      openGame(pick.id);
    };
  }
}

function initGameFilters() {
  $$('#gameFilters .filter-chip').forEach(function (b) {
    b.addEventListener('click', function () {
      gameFilter = b.dataset.filter;
      $$('#gameFilters .filter-chip').forEach(function (x) {
        var on = x === b;
        x.classList.toggle('on', on);
        x.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      haptic(4);
      buildGameGrid();
    });
  });
}

function closeGame() {
  gameAlive = false;
  if (gameCleanup) { try { gameCleanup(); } catch (e) {} }
  gameCleanup = null;
  currentGame = null;
  gameView.classList.remove('open');
  gameShare.hidden = true;
  setTimeout(function () {
    if (!currentGame) { gameView.hidden = true; gameBody.innerHTML = ''; }
  }, 320);
}

$('#gameBack').addEventListener('click', closeGame);
gameShare.addEventListener('click', function () { if (shareText) shareResult(shareText); });

function shareResult(text) {
  if (!text) return;
  try {
    if (window.NativeBridge && window.NativeBridge.share) {
      window.NativeBridge.share(text);
      return;
    }
  } catch (e) {}
  if (navigator.share) {
    navigator.share({ text: text }).catch(function () {});
    return;
  }
  try {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    toast('Скопировано — отправь другу');
  } catch (e) {
    toast(text);
  }
}

function showShare() { gameShare.hidden = false; }

/* --- reaction --- */
function startReaction() {
  var round = 0, times = [], phase = 'idle', goAt = 0, goTimer = null, advTimer = null;
  var alive = function () { return gameAlive && currentGame === 'reaction'; };
  gameCleanup = function () { clearTimeout(goTimer); clearTimeout(advTimer); };

  function lobby() {
    gameBody.innerHTML =
      '<div class="g-wrap">' +
        '<div class="g-icon">' + ICONS.bolt + '</div>' +
        '<h3>Насколько быстрый твой рефлекс?</h3>' +
        '<p>Три попытки. Жми, как только экран станет зелёным. Раньше времени — провал.</p>' +
        '<button class="g-btn" id="rxStart">Поехали</button>' +
      '</div>';
    $('#rxStart').onclick = function () { haptic(8); round = 0; times = []; nextRound(); };
  }

  function attempt() {
    if (!alive()) return;
    phase = 'waiting';
    gameBody.innerHTML =
      '<div class="g-wrap">' +
        '<div class="rx-meta">Попытка ' + round + ' из 3</div>' +
        '<div class="rx-stage waiting" id="rxStage"><span id="rxText">Жди зелёного…</span></div>' +
        '<div class="rx-hint">Не спеши. Лови момент.</div>' +
      '</div>';
    var stage = $('#rxStage');
    stage.addEventListener('pointerdown', onPress);
    goTimer = setTimeout(function () {
      if (!alive() || phase !== 'waiting') return;
      phase = 'go';
      goAt = performance.now();
      stage.classList.remove('waiting');
      stage.classList.add('go');
      $('#rxText').textContent = 'ЖМИ!';
      haptic(25);
      blip();
    }, 1200 + Math.random() * 2300);
  }

  function nextRound() { round++; attempt(); }

  function onPress() {
    if (!alive()) return;
    if (phase === 'waiting') {
      clearTimeout(goTimer);
      phase = 'early';
      var stage = $('#rxStage');
      stage.className = 'rx-stage early';
      $('#rxText').textContent = 'Рано!';
      haptic([20, 40, 20]);
      advTimer = setTimeout(function () { if (alive() && phase === 'early') attempt(); }, 800);
    } else if (phase === 'go') {
      phase = 'done';
      var ms = Math.round(performance.now() - goAt);
      times.push(ms);
      var st = $('#rxStage');
      st.className = 'rx-stage done';
      $('#rxText').textContent = ms + ' мс';
      haptic(14);
      blip();
      if (round >= 3) {
        advTimer = setTimeout(function () { if (alive()) results(); }, 700);
      } else {
        advTimer = setTimeout(function () { if (alive()) nextRound(); }, 700);
      }
    }
  }

  function results() {
    var sum = 0;
    for (var i = 0; i < times.length; i++) sum += times[i];
    var avg = Math.round(sum / times.length);
    var best = Math.min.apply(null, times);
    var rank = avg < 210 ? 'нейро-кот' : avg < 260 ? 'молния' : avg < 320 ? 'быстрый' : avg < 420 ? 'норм' : 'улитка';
    shareText = 'Мой рефлекс: ' + avg + ' мс в среднем (лучший ' + best + ' мс) — «' + rank + '». Побьёшь?';
    gameBody.innerHTML =
      '<div class="g-result">' +
        '<div class="g-icon">' + ICONS.bolt + '</div>' +
        '<div class="g-score">' + avg + '<span>мс</span></div>' +
        '<div class="g-rank">' + ICONS.trophy + rank + '</div>' +
        '<div class="g-stats">Лучшая: ' + best + ' мс<br>Попытки: ' + times.join(' / ') + '</div>' +
        '<button class="g-btn" id="rxAgain">Ещё раз</button>' +
        '<button class="g-tonal" id="rxShare">Поделиться</button>' +
      '</div>';
    showShare();
    $('#rxAgain').onclick = function () {
      gameShare.hidden = true; shareText = '';
      round = 0; times = []; nextRound();
    };
    $('#rxShare').onclick = function () { shareResult(shareText); };
  }

  lobby();
}

/* --- stroop --- */
function startStroop() {
  var COLORS = [
    { n: 'КРАСНЫЙ', h: '#E5484D' },
    { n: 'СИНИЙ', h: '#3E7BFA' },
    { n: 'ЗЕЛЁНЫЙ', h: '#2FA66A' },
    { n: 'ЖЁЛТЫЙ', h: '#E8A317' }
  ];
  var score = 0, answers = 0, left = 20000, int = null, cur = null;
  var alive = function () { return gameAlive && currentGame === 'stroop'; };
  gameCleanup = function () { if (int) clearInterval(int); };

  function lobby() {
    gameBody.innerHTML =
      '<div class="g-wrap">' +
        '<div class="g-icon">' + ICONS.palette + '</div>' +
        '<h3>Цвет против слова</h3>' +
        '<p>Тапни цвет, которым написано слово. Не читай слово — смотри на чернила. 20 секунд.</p>' +
        '<button class="g-btn" id="stStart">Играть</button>' +
      '</div>';
    $('#stStart').onclick = function () { haptic(8); start(); };
  }

  function start() {
    score = 0; answers = 0; left = 20000;
    gameBody.innerHTML =
      '<div class="st-play">' +
        '<div class="st-top">' +
          '<div class="st-score" id="stScore">0</div>' +
          '<div class="st-timewrap"><div class="st-bar" id="stBar"></div></div>' +
          '<div class="st-time" id="stTime">20с</div>' +
        '</div>' +
        '<div class="st-card" id="stCard">' +
          '<div class="st-word" id="stWord">—</div>' +
          '<div class="st-sub">тапни цвет чернил, а не слово</div>' +
        '</div>' +
        '<div class="st-grid" id="stGrid"></div>' +
        '<button class="g-textbtn" id="stQuit">Стоп</button>' +
      '</div>';
    var grid = $('#stGrid');
    COLORS.forEach(function (c) {
      var b = document.createElement('button');
      b.className = 'st-btn';
      b.innerHTML = '<span class="st-dot" style="background:' + c.h + '"></span>' + c.n;
      b.onclick = function () { answer(c, b); };
      grid.appendChild(b);
    });
    $('#stQuit').onclick = function () { if (int) clearInterval(int); int = null; end(); };
    newWord();
    int = setInterval(tick, 100);
  }

  function newWord() {
    var mi = Math.floor(Math.random() * 4);
    var ii = Math.floor(Math.random() * 4);
    while (ii === mi) ii = Math.floor(Math.random() * 4);
    cur = { inkName: COLORS[ii].n };
    var w = $('#stWord');
    if (w) { w.textContent = COLORS[mi].n; w.style.color = COLORS[ii].h; }
  }

  function answer(c, btn) {
    if (!alive() || left <= 0) return;
    answers++;
    if (cur && c.n === cur.inkName) {
      score++;
      btn.classList.add('correct');
      blip();
      haptic(5);
    } else {
      btn.classList.add('wrong');
      var card = $('#stCard');
      if (card) { card.classList.add('st-shake'); setTimeout(function () { card.classList.remove('st-shake'); }, 320); }
      haptic(18);
    }
    var sc = $('#stScore');
    if (sc) sc.textContent = score;
    setTimeout(function () { btn.classList.remove('correct', 'wrong'); }, 330);
    newWord();
  }

  function tick() {
    if (!alive()) { if (int) clearInterval(int); return; }
    left -= 100;
    var bar = $('#stBar'), t = $('#stTime');
    if (bar) bar.style.width = Math.max(0, left / 20000 * 100) + '%';
    if (t) t.textContent = Math.max(0, Math.ceil(left / 1000)) + 'с';
    if (left <= 0) { clearInterval(int); int = null; end(); }
  }

  function end() {
    var acc = answers ? Math.round(score / answers * 100) : 0;
    var rank = score >= 16 ? 'гуру цвета' : score >= 11 ? 'внимательный' : score >= 7 ? 'неплохо' : 'перерыв пошёл на пользу';
    shareText = 'Струп: ' + score + ' очков за 20 с (точность ' + acc + '%) — «' + rank + '». Слабо побить?';
    gameBody.innerHTML =
      '<div class="g-result">' +
        '<div class="g-icon">' + ICONS.palette + '</div>' +
        '<div class="g-score">' + score + '<span>очков</span></div>' +
        '<div class="g-rank">' + ICONS.trophy + rank + '</div>' +
        '<div class="g-stats">Точность: ' + acc + '%<br>Ответов: ' + answers + '</div>' +
        '<button class="g-btn" id="stAgain">Ещё раз</button>' +
        '<button class="g-tonal" id="stShare">Поделиться</button>' +
      '</div>';
    showShare();
    $('#stAgain').onclick = function () { gameShare.hidden = true; shareText = ''; start(); };
    $('#stShare').onclick = function () { shareResult(shareText); };
  }

  lobby();
}

/* --- taps --- */
function startTaps() {
  var taps = 0, left = 10000, int = null;
  var alive = function () { return gameAlive && currentGame === 'taps'; };
  gameCleanup = function () { if (int) clearInterval(int); };

  function lobby() {
    gameBody.innerHTML =
      '<div class="g-wrap">' +
        '<div class="g-icon">' + ICONS.touch + '</div>' +
        '<h3>Тап-шторм</h3>' +
        '<p>10 секунд. Тапай по кругу так быстро, как можешь. Палец устанет — это нормально.</p>' +
        '<button class="g-btn" id="tpStart">Поехали</button>' +
      '</div>';
    $('#tpStart').onclick = function () { haptic(8); start(); };
  }

  function start() {
    taps = 0; left = 10000;
    gameBody.innerHTML =
      '<div class="tap-play">' +
        '<div class="tap-top"><span class="tap-timer" id="tpTime">10.0с</span><span class="tap-count" id="tpCount">0 тапов</span></div>' +
        '<div class="tap-area" id="tpArea">' +
          '<div class="tap-num" id="tpNum">0</div>' +
          '<div class="tap-label">тапай сюда</div>' +
        '</div>' +
      '</div>';
    var area = $('#tpArea');
    area.addEventListener('pointerdown', onTap);
    int = setInterval(tick, 100);
  }

  function onTap(e) {
    if (!alive() || left <= 0) return;
    taps++;
    var num = $('#tpNum');
    if (num) {
      num.textContent = taps;
      num.classList.add('bump');
      setTimeout(function () { num.classList.remove('bump'); }, 90);
    }
    var area = $('#tpArea');
    if (area) {
      area.classList.add('pulse');
      setTimeout(function () { area.classList.remove('pulse'); }, 70);
      var rect = area.getBoundingClientRect();
      var x = (e.clientX || rect.left + rect.width / 2) - rect.left;
      var y = (e.clientY || rect.top + rect.height / 2) - rect.top;
      var fly = document.createElement('span');
      fly.className = 'tap-fly';
      fly.textContent = '+1';
      var ang = Math.random() * Math.PI * 2;
      fly.style.left = x + 'px';
      fly.style.top = y + 'px';
      fly.style.setProperty('--dx', Math.cos(ang) * 46 + 'px');
      fly.style.setProperty('--dy', (Math.sin(ang) * 46 - 26) + 'px');
      area.appendChild(fly);
      setTimeout(function () { if (fly.parentNode) fly.parentNode.removeChild(fly); }, 620);
    }
    var cnt = $('#tpCount');
    if (cnt) cnt.textContent = taps + ' тапов';
    haptic(4);
  }

  function tick() {
    if (!alive()) { if (int) clearInterval(int); return; }
    left -= 100;
    var t = $('#tpTime');
    if (t) t.textContent = (Math.max(0, left) / 1000).toFixed(1) + 'с';
    if (left <= 0) { clearInterval(int); int = null; end(); }
  }

  function end() {
    var tps = taps / 10;
    var rank = taps >= 90 ? 'турбо-палец' : taps >= 70 ? 'шустрый' : taps >= 50 ? 'норм' : 'спокойный';
    shareText = 'Тап-шторм: ' + taps + ' тапов за 10 секунд (' + tps.toFixed(1) + '/с) — «' + rank + '». Догонишь?';
    gameBody.innerHTML =
      '<div class="g-result">' +
        '<div class="g-icon">' + ICONS.touch + '</div>' +
        '<div class="g-score">' + taps + '<span>тапов</span></div>' +
        '<div class="g-rank">' + ICONS.trophy + rank + '</div>' +
        '<div class="g-stats">Темп: ' + tps.toFixed(1) + ' тапа в секунду</div>' +
        '<button class="g-btn" id="tpAgain">Ещё раз</button>' +
        '<button class="g-tonal" id="tpShare">Поделиться</button>' +
      '</div>';
    showShare();
    $('#tpAgain').onclick = function () { gameShare.hidden = true; shareText = ''; start(); };
    $('#tpShare').onclick = function () { shareResult(shareText); };
  }

  lobby();
}

/* ---------- game helpers ---------- */
function timerBag() {
  var ids = [];
  function clear() {
    for (var i = 0; i < ids.length; i++) { clearTimeout(ids[i]); clearInterval(ids[i]); }
    ids.length = 0;
  }
  return {
    after: function (fn, ms) {
      var id = setTimeout(function () { if (gameAlive) fn(); }, ms);
      ids.push(id); return id;
    },
    every: function (fn, ms) {
      var id = setInterval(function () { if (gameAlive) fn(); }, ms);
      ids.push(id); return id;
    },
    clear: clear
  };
}
function rnd(n) { return Math.floor(Math.random() * n); }
function shuffleArr(a) {
  for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1); var t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}
function gameLobby(icon, title, desc, label, onStart) {
  gameBody.innerHTML =
    '<div class="g-wrap">' +
      '<div class="g-icon">' + (ICONS[icon] || ICONS.grid) + '</div>' +
      '<h3>' + title + '</h3>' +
      '<p>' + desc + '</p>' +
      '<button class="g-btn" id="gStart">' + (label || 'Играть') + '</button>' +
    '</div>';
  $('#gStart').onclick = function () { haptic(8); ensureAudio(); onStart(); };
}
function gameFinish(o) {
  shareText = o.share || '';
  gameBody.innerHTML =
    '<div class="g-result">' +
      '<div class="g-icon">' + (ICONS[o.icon] || '') + '</div>' +
      '<div class="g-score">' + o.score + (o.unit ? '<span>' + o.unit + '</span>' : '') + '</div>' +
      '<div class="g-rank">' + ICONS.trophy + o.rank + '</div>' +
      (o.stats ? '<div class="g-stats">' + o.stats + '</div>' : '') +
      '<button class="g-btn" id="gAgain">Ещё раз</button>' +
      '<button class="g-tonal" id="gShare">Поделиться</button>' +
    '</div>';
  showShare();
  $('#gAgain').onclick = function () { gameShare.hidden = true; shareText = ''; o.again(); };
  $('#gShare').onclick = function () { shareResult(shareText); };
}

/* --- aim --- */
var AIM_COUNT = 15;
function startAim() {
  var hits = 0, misses = 0, total = AIM_COUNT, begun = 0, bag = timerBag(), ended = false;
  gameCleanup = bag.clear;
  function lobby() {
    gameLobby('aim', 'Меткий глаз', '15 мишеней. Бей точно и быстро. Промахи считаются.', 'Начать', begin);
  }
  function begin() {
    bag.clear(); ended = false; hits = 0; misses = 0; begun = Date.now();
    gameBody.innerHTML =
      '<div class="aim-play">' +
        '<div class="mini-top"><span>Цели: <b id="aimHits">0 / ' + AIM_COUNT + '</b></span><span id="aimTime">0.0 с</span></div>' +
        '<div class="aim-field" id="aimField"><button class="aim-target" id="aimTarget" aria-label="цель"></button></div>' +
        '<div class="aim-hint">тапай по кругу</div>' +
      '</div>';
    var field = $('#aimField');
    field.addEventListener('pointerdown', function (e) {
      if (e.target.id !== 'aimTarget' && !ended) { misses++; haptic(8); }
    });
    $('#aimTarget').addEventListener('pointerdown', function (e) { e.preventDefault(); hit(); });
    place();
    bag.every(function () {
      var t = $('#aimTime');
      if (t) t.textContent = ((Date.now() - begun) / 1000).toFixed(1) + ' с';
    }, 100);
  }
  function place() {
    var f = $('#aimField'), b = $('#aimTarget');
    if (!f || !b) return;
    var r = f.getBoundingClientRect();
    var w = Math.max(60, r.width - 56), h = Math.max(60, r.height - 56);
    b.style.left = (8 + Math.random() * Math.max(1, w)) + 'px';
    b.style.top = (8 + Math.random() * Math.max(1, h)) + 'px';
  }
  function hit() {
    if (ended) return;
    hits++; haptic(5);
    var h = $('#aimHits'); if (h) h.textContent = hits + ' / ' + total;
    if (hits >= total) {
      ended = true; bag.clear();
      var ms = Date.now() - begun;
      var acc = Math.round(hits / (hits + misses) * 100);
      var rank = ms < 9000 ? 'снайпер' : ms < 14000 ? 'твёрдая рука' : 'не спеши';
      gameFinish({
        icon: 'aim', score: (ms / 1000).toFixed(1), unit: 'с', rank: rank,
        stats: 'Точность: ' + acc + '% · Промахи: ' + misses,
        share: 'Меткий глаз: 15 целей за ' + (ms / 1000).toFixed(1) + ' с, точность ' + acc + '% — ' + rank,
        again: begin
      });
    } else place();
  }
  lobby();
}

function startAimNorm() { AIM_COUNT = 15; startAim(); }
function startAimEasy() { AIM_COUNT = 10; startAim(); }
function startAimHard() { AIM_COUNT = 25; startAim(); }

/* --- whack --- */
function startWhack() {
  var score = 0, left = 20000, active = -1, bomb = false, bag = timerBag(), ended = false;
  gameCleanup = bag.clear;
  function lobby() {
    gameLobby('bug', 'Не нажми', 'Жми по кротам с лапой (+1), не трогай бомбы с крестом (−2). 20 секунд.', 'Начать', begin);
  }
  function begin() {
    bag.clear(); ended = false; score = 0; left = 20000; active = -1;
    var cells = '';
    for (var i = 0; i < 9; i++) cells += '<button class="wh-cell" data-i="' + i + '"></button>';
    gameBody.innerHTML =
      '<div class="wh-play">' +
        '<div class="mini-top"><span>Счёт: <b id="whScore">0</b></span><span id="whTime">20.0 с</span></div>' +
        '<div class="aim-hint">крот +1 · бомба −2</div>' +
        '<div class="wh-grid" id="whGrid">' + cells + '</div>' +
      '</div>';
    $$('.wh-cell').forEach(function (c) {
      c.addEventListener('pointerdown', function () { tap(parseInt(c.dataset.i, 10)); });
    });
    spawn();
    bag.every(function () {
      left -= 100;
      var t = $('#whTime'); if (t) t.textContent = Math.max(0, left / 1000).toFixed(1) + ' с';
      if (left <= 0) { ended = true; bag.clear(); finish(); }
    }, 100);
  }
  function spawn() {
    var grid = $('#whGrid'); if (!grid) return;
    var prev = active;
    if (prev >= 0) {
      var pc = grid.children[prev];
      if (pc) { pc.className = 'wh-cell'; pc.innerHTML = ''; }
    }
    do { active = rnd(9); } while (active === prev);
    bomb = Math.random() < 0.22;
    var cell = grid.children[active];
    if (cell) { cell.className = 'wh-cell ' + (bomb ? 'bomb' : 'mole'); cell.innerHTML = bomb ? ICONS.bomb : ICONS.pets; }
  }
  function tap(i) {
    if (ended || i !== active) return;
    if (bomb) { score = Math.max(0, score - 2); haptic([20, 40, 20]); }
    else { score++; haptic(5); blip(); }
    var s = $('#whScore'); if (s) s.textContent = score;
    spawn();
  }
  function finish() {
    var rank = score >= 16 ? 'крот-охотник' : score >= 10 ? 'ловкий' : score >= 5 ? 'норм' : 'бомба подвела';
    gameFinish({
      icon: 'bug', score: score, unit: 'очков', rank: rank,
      stats: 'Кроты: +1 · бомбы: −2',
      share: 'Не нажми: ' + score + ' очков за 20 секунд — ' + rank,
      again: begin
    });
  }
  lobby();
}

/* --- math --- */
var MATH_OPS = ['+', '−', '×'];
var MATH_TITLE = 'Счёт';
function startMath() {
  var score = 0, left = 20000, bag = timerBag(), ended = false, answer = 0, locked = false;
  gameCleanup = bag.clear;
  function lobby() {
    gameLobby('calc', MATH_TITLE, '20 секунд. Выбирай правильный ответ. Ошибка — минус очко.', 'Начать', begin);
  }
  function begin() {
    bag.clear(); ended = false; score = 0; left = 20000;
    gameBody.innerHTML =
      '<div class="math-play">' +
        '<div class="mini-top"><span>Счёт: <b id="mScore">0</b></span><span id="mTime">20.0 с</span></div>' +
        '<div class="math-expr" id="mExpr">—</div>' +
        '<div class="math-grid" id="mGrid"></div>' +
      '</div>';
    next();
    bag.every(function () {
      left -= 100;
      var t = $('#mTime'); if (t) t.textContent = Math.max(0, left / 1000).toFixed(1) + ' с';
      if (left <= 0) { ended = true; bag.clear(); finish(); }
    }, 100);
  }
  function next() {
    locked = false;
    var op = MATH_OPS[rnd(MATH_OPS.length)];
    var a, b;
    if (op === '+') { a = 2 + rnd(38); b = 2 + rnd(38); answer = a + b; }
    else if (op === '−') { a = 8 + rnd(40); b = 1 + rnd(a - 1); answer = a - b; }
    else if (op === '÷') { var dv = 2 + rnd(8); var qqv = 2 + rnd(11); a = dv * qqv; b = dv; answer = qqv; }
    else { a = 2 + rnd(11); b = 2 + rnd(11); answer = a * b; }
    var expr = $('#mExpr'); if (expr) expr.textContent = a + ' ' + op + ' ' + b;
    var cand = [];
    for (var dd = -12; dd <= 12; dd++) {
      if (dd !== 0 && answer + dd >= 0) cand.push(answer + dd);
    }
    shuffleArr(cand);
    var opts = [answer].concat(cand.slice(0, 3));
    var grid = $('#mGrid'); if (!grid) return;
    grid.innerHTML = opts.map(function (v) {
      return '<button class="math-opt" data-v="' + v + '">' + v + '</button>';
    }).join('');
    $$('.math-opt', grid).forEach(function (b) {
      b.addEventListener('click', function () { pick(parseInt(b.dataset.v, 10), b); });
    });
  }
  function pick(v, btn) {
    if (locked || ended) return;
    locked = true;
    if (v === answer) { score++; btn.classList.add('correct'); blip(); haptic(5); }
    else { score = Math.max(0, score - 1); btn.classList.add('wrong'); haptic(15); }
    var s = $('#mScore'); if (s) s.textContent = score;
    bag.after(next, 190);
  }
  function finish() {
    var rank = score >= 15 ? 'калькулятор' : score >= 10 ? 'быстрый ум' : score >= 5 ? 'норм' : 'надо размяться';
    gameFinish({
      icon: 'calc', score: score, unit: 'очков', rank: rank,
      stats: '20 секунд · ошибка −1',
      share: 'Счёт: ' + score + ' очков за 20 секунд — ' + rank,
      again: begin
    });
  }
  lobby();
}
function startMathMixed() { MATH_OPS = ['+', '−', '×', '÷']; MATH_TITLE = 'Счёт'; startMath(); }
function startMathAdd() { MATH_OPS = ['+']; MATH_TITLE = 'Счёт +'; startMath(); }
function startMathSub() { MATH_OPS = ['−']; MATH_TITLE = 'Счёт −'; startMath(); }
function startMathMul() { MATH_OPS = ['×']; MATH_TITLE = 'Счёт ×'; startMath(); }
function startMathDiv() { MATH_OPS = ['÷']; MATH_TITLE = 'Счёт ÷'; startMath(); }

/* --- order --- */
function startOrder() {
  var bag = timerBag(), begun = 0, nextVal = 1, mistakes = 0, ended = false;
  gameCleanup = bag.clear;
  function lobby() {
    gameLobby('order', 'Порядок', 'Тапай числа от 1 до 9 по порядку. На скорость.', 'Начать', begin);
  }
  function begin() {
    bag.clear(); ended = false; nextVal = 1; mistakes = 0; begun = Date.now();
    var nums = shuffleArr([1,2,3,4,5,6,7,8,9]);
    var cells = nums.map(function (n) { return '<button class="ord-cell" data-n="' + n + '">' + n + '</button>'; }).join('');
    gameBody.innerHTML =
      '<div class="ord-play">' +
        '<div class="mini-top"><span>Дальше: <b id="ordNext">1</b></span><span id="ordTime">0.0 с</span></div>' +
        '<div class="ord-grid" id="ordGrid">' + cells + '</div>' +
      '</div>';
    $$('.ord-cell').forEach(function (c) {
      c.addEventListener('click', function () { tap(parseInt(c.dataset.n, 10), c); });
    });
    bag.every(function () {
      var t = $('#ordTime'); if (t) t.textContent = ((Date.now() - begun) / 1000).toFixed(1) + ' с';
    }, 100);
  }
  function tap(n, cell) {
    if (ended) return;
    if (n === nextVal) {
      cell.classList.add('done');
      nextVal++;
      haptic(5); blip();
      var nx = $('#ordNext'); if (nx) nx.textContent = nextVal > 9 ? '✓' : nextVal;
      if (nextVal > 9) {
        ended = true; bag.clear();
        var ms = Date.now() - begun + mistakes * 1000;
        var rank = ms < 5000 ? 'мгновенно' : ms < 8000 ? 'быстро' : 'не спеши';
        gameFinish({
          icon: 'order', score: (ms / 1000).toFixed(1), unit: 'с', rank: rank,
          stats: 'Ошибки: ' + mistakes + ' (+1 с к времени)',
          share: 'Порядок: 1–9 за ' + (ms / 1000).toFixed(1) + ' с, ошибок ' + mistakes,
          again: begin
        });
      }
    } else {
      mistakes++; haptic(18);
      cell.classList.add('wrong');
      var el = cell;
      setTimeout(function () { el.classList.remove('wrong'); }, 320);
    }
  }
  lobby();
}

/* --- memory --- */
var MEM_PAIRS = 8;
function startMemory() {
  var bag = timerBag(), deck = [], open = [], lock = false, matched = 0, moves = 0, begun = 0, ended = false;
  var pool = ['bolt', 'palette', 'touch', 'music', 'trophy', 'route', 'flag', 'flight', 'aim', 'bug', 'calc', 'order', 'spell', 'help', 'block', 'star', 'car', 'pac', 'search', 'check'];
  gameCleanup = bag.clear;
  function lobby() {
    gameLobby('grid', 'Пары', 'Открывай по две карточки и находи пары. Меньше ходов — лучше.', 'Начать', begin);
  }
  function begin() {
    bag.clear(); ended = false; open = []; lock = false; matched = 0; moves = 0; begun = Date.now();
    var keys = pool.slice(0, MEM_PAIRS);
    deck = shuffleArr(keys.concat(keys));
    var cells = deck.map(function (k, i) {
      return '<button class="mem-card" data-i="' + i + '" data-icon="' + k + '">' + (ICONS[k] || '') + '</button>';
    }).join('');
    gameBody.innerHTML =
      '<div class="mem-play">' +
        '<div class="mini-top"><span>Пары: <b id="memFound">0 / ' + MEM_PAIRS + '</b></span><span id="memTime">0.0 с</span></div>' +
        '<div class="mem-grid" id="memGrid" style="grid-template-columns:repeat(' + (MEM_PAIRS <= 8 ? 4 : 6) + ',1fr)">' + cells + '</div>' +
      '</div>';
    $$('.mem-card').forEach(function (c) {
      c.addEventListener('click', function () { flip(parseInt(c.dataset.i, 10), c); });
    });
    bag.every(function () {
      var t = $('#memTime'); if (t) t.textContent = ((Date.now() - begun) / 1000).toFixed(1) + ' с';
    }, 100);
  }
  function flip(i, card) {
    if (ended || lock) return;
    if (card.classList.contains('open') || card.classList.contains('matched')) return;
    card.classList.add('open');
    haptic(4); blip();
    if (!open.length) { open.push({ i: i, card: card }); return; }
    moves++;
    var first = open[0];
    if (first.card.dataset.icon === card.dataset.icon) {
      first.card.classList.add('matched');
      card.classList.add('matched');
      matched++; open = [];
      var f = $('#memFound'); if (f) f.textContent = matched + ' / ' + MEM_PAIRS;
      haptic(8);
      if (matched >= MEM_PAIRS) {
        ended = true; bag.clear();
        var ms = Date.now() - begun;
        var rank = moves <= MEM_PAIRS * 1.5 ? 'фотопамять' : moves <= MEM_PAIRS * 2.2 ? 'зоркий' : 'потренируйся';
        gameFinish({
          icon: 'grid', score: moves, unit: 'ходов', rank: rank,
          stats: 'Время: ' + (ms / 1000).toFixed(1) + ' с',
          share: 'Пары: ' + moves + ' ходов за ' + (ms / 1000).toFixed(1) + ' с — ' + rank,
          again: begin
        });
      }
    } else {
      open.push({ i: i, card: card });
      lock = true;
      var a = first.card, b = card;
      bag.after(function () {
        a.classList.remove('open'); b.classList.remove('open');
        open = []; lock = false;
      }, 750);
    }
  }
  lobby();
}
function startMemory8() { MEM_PAIRS = 8; startMemory(); }
function startMemory12() { MEM_PAIRS = 12; startMemory(); }
function startMemory18() { MEM_PAIRS = 18; startMemory(); }

/* --- simon --- */
var SIMON_STEP = 620;
function startSimon() {
  var bag = timerBag(), seq = [], pos = 0, showing = false, score = 0;
  var freqs = [329.63, 392.00, 523.25, 659.25];
  gameCleanup = bag.clear;
  function lobby() {
    gameLobby('eq', 'Саймон', 'Повторяй последовательность. Каждый круг длиннее.', 'Начать', begin);
  }
  function begin() {
    bag.clear(); seq = []; pos = 0; score = 0;
    gameBody.innerHTML =
      '<div class="simon-play">' +
        '<div class="mini-top"><span>Уровень: <b id="simScore">0</b></span><span id="simState">смотри</span></div>' +
        '<div class="simon-grid">' +
          '<button class="simon-pad" data-i="0" aria-label="1"><span>1</span></button>' +
          '<button class="simon-pad" data-i="1" aria-label="2"><span>2</span></button>' +
          '<button class="simon-pad" data-i="2" aria-label="3"><span>3</span></button>' +
          '<button class="simon-pad" data-i="3" aria-label="4"><span>4</span></button>' +
        '</div>' +
        '<div class="simon-note">тапай плитки в том же порядке</div>' +
      '</div>';
    $$('.simon-pad').forEach(function (p) {
      p.addEventListener('click', function () { tap(parseInt(p.dataset.i, 10)); });
    });
    nextRound();
  }
  function nextRound() {
    seq.push(rnd(4));
    pos = 0;
    showing = true;
    var st = $('#simState'); if (st) st.textContent = 'смотри';
    for (var i = 0; i < seq.length; i++) {
      (function (index, value) {
        bag.after(function () { flash(value); }, 500 + index * SIMON_STEP);
      })(i, seq[i]);
    }
    bag.after(function () {
      showing = false;
      var s = $('#simState'); if (s) s.textContent = 'твой ход';
    }, 500 + seq.length * SIMON_STEP);
  }
  function flash(i) {
    var pad = document.querySelector('.simon-pad[data-i="' + i + '"]');
    if (!pad) return;
    pad.classList.add('lit');
    ensureAudio();
    if (settings.sound) tone(freqs[i], 0, 0.18, 'sine', 0.1);
    bag.after(function () { pad.classList.remove('lit'); }, 260);
  }
  function tap(i) {
    if (showing) return;
    var pad = document.querySelector('.simon-pad[data-i="' + i + '"]');
    if (pad) { pad.classList.add('lit'); setTimeout(function () { pad.classList.remove('lit'); }, 150); }
    ensureAudio();
    if (settings.sound) tone(freqs[i], 0, 0.12, 'sine', 0.08);
    if (i === seq[pos]) {
      pos++;
      if (pos >= seq.length) {
        score = seq.length;
        var s = $('#simScore'); if (s) s.textContent = score;
        showing = true;
        var st = $('#simState'); if (st) st.textContent = 'уровень пройден';
        bag.after(nextRound, 750);
      }
    } else {
      var rank = score >= 8 ? 'эхо' : score >= 5 ? 'внимательный' : 'разомнись';
      gameFinish({
        icon: 'eq', score: score, unit: 'уровней', rank: rank,
        stats: 'Длина последовательности: ' + (seq.length),
        share: 'Саймон: прошёл ' + score + ' уровней подряд',
        again: begin
      });
    }
  }
  lobby();
}


function startSimonNorm() { SIMON_STEP = 620; startSimon(); }
function startSimonEasy() { SIMON_STEP = 820; startSimon(); }
function startSimonHard() { SIMON_STEP = 420; startSimon(); }

/* --- anagram --- */
function startAnagram() {
  var bag = timerBag(), left = 30000, score = 0, word = '', ended = false;
  var WORDS = ['фокус','отдых','музыка','ритм','книга','таймер','облако','спорт','ветер','звук','нота','блокнот','память','минута','перерыв','помидор','лайм','экран','мысль','игра','слово','код','сон','чай'];
  gameCleanup = bag.clear;
  function lobby() {
    gameLobby('spell', 'Анаграмма', 'Собери слово из перемешанных букв. 30 секунд.', 'Начать', begin);
  }
  function begin() {
    bag.clear(); ended = false; score = 0; left = 30000;
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Счёт: <b id="wScore">0</b></span><span id="wTime">30.0 с</span></div>' +
        '<div class="word-scramble" id="wScramble">—</div>' +
        '<div class="g-form">' +
          '<input class="g-input" id="wInput" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="слово">' +
          '<button class="g-btn" id="wOk">Ок</button>' +
        '</div>' +
        '<div class="word-actions"><button class="g-tonal" id="wSkip">Пропустить</button></div>' +
      '</div>';
    $('#wOk').onclick = check;
    $('#wSkip').onclick = function () { haptic(5); next(); };
    $('#wInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') check(); });
    next();
    bag.every(function () {
      left -= 100;
      var t = $('#wTime'); if (t) t.textContent = Math.max(0, left / 1000).toFixed(1) + ' с';
      if (left <= 0) { ended = true; bag.clear(); finish(); }
    }, 100);
  }
  function next() {
    var prev = word;
    do { word = WORDS[rnd(WORDS.length)]; } while (word === prev);
    var letters = word.split('');
    for (var i = 0; i < 20; i++) shuffleArr(letters);
    if (letters.join('') === word) shuffleArr(letters);
    var sc = $('#wScramble'); if (sc) sc.textContent = letters.join(' ').toUpperCase();
    var inp = $('#wInput'); if (inp) { inp.value = ''; inp.focus(); }
  }
  function check() {
    if (ended) return;
    var inp = $('#wInput'); if (!inp) return;
    if (inp.value.trim().toLowerCase() === word) {
      score++; haptic(6); blip();
      var s = $('#wScore'); if (s) s.textContent = score;
      next();
    } else {
      haptic(18);
      inp.value = '';
      inp.placeholder = 'не то…';
      bag.after(function () { var i2 = $('#wInput'); if (i2) i2.placeholder = 'слово'; }, 900);
    }
  }
  function finish() {
    var rank = score >= 10 ? 'лексикон' : score >= 6 ? 'словесник' : score >= 3 ? 'неплохо' : 'разомнись';
    gameFinish({
      icon: 'spell', score: score, unit: 'слов', rank: rank,
      stats: '30 секунд',
      share: 'Анаграмма: ' + score + ' слов за 30 секунд — ' + rank,
      again: begin
    });
  }
  lobby();
}

/* --- guess --- */
function startGuess() {
  var secret = 0, tries = 0, max = 8, ended = false;
  function lobby() {
    gameLobby('help', 'Угадай число', 'Я загадал число от 1 до 100. У тебя 8 попыток.', 'Начать', begin);
  }
  function begin() {
    secret = 1 + rnd(100); tries = 0; ended = false;
    gameBody.innerHTML =
      '<div class="guess-play">' +
        '<div class="mini-top"><span>Попытки: <b id="gTries">0 / 8</b></span><span id="gState">1–100</span></div>' +
        '<div class="g-form">' +
          '<input class="g-input" id="gInput" type="number" inputmode="numeric" min="1" max="100" placeholder="число">' +
          '<button class="g-btn" id="gOk">Ок</button>' +
        '</div>' +
        '<div class="guess-hint" id="gHint">введи число и нажми «Ок»</div>' +
        '<div class="guess-tries">больше или меньше — подскажу</div>' +
      '</div>';
    $('#gOk').onclick = submit;
    $('#gInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });
    $('#gInput').focus();
  }
  function submit() {
    if (ended) return;
    var inp = $('#gInput'); if (!inp) return;
    var v = parseInt(inp.value, 10);
    var hint = $('#gHint');
    if (!v || v < 1 || v > 100) { if (hint) hint.textContent = 'нужно число от 1 до 100'; return; }
    tries++;
    var tr = $('#gTries'); if (tr) tr.textContent = tries + ' / ' + max;
    inp.value = '';
    if (v === secret) { ended = true; done(true); return; }
    if (tries >= max) { ended = true; done(false); return; }
    if (hint) hint.textContent = v < secret ? 'больше' : 'меньше';
    haptic(6);
  }
  function done(won) {
    var rank = won ? (tries <= 4 ? 'экстрасенс' : tries <= 6 ? 'интуиция' : 'методом тыка') : 'не угадал';
    gameFinish({
      icon: 'help', score: won ? tries : secret, unit: won ? 'попыток' : 'загадка',
      rank: rank,
      stats: won ? 'Число угадано' : 'Было загадано: ' + secret,
      share: won ? 'Угадал число за ' + tries + ' попыток — ' + rank : 'Не угадал число с 8 попыток. Слабо?',
      again: begin
    });
  }
  lobby();
}

/* --- tic tac toe --- */
function startTtt() {
  var board = [], over = false, bag = timerBag();
  var LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  gameCleanup = bag.clear;
  function lobby() {
    gameLobby('ttt', 'Крестики-нолики', 'Ты — ×, я — ○. Победи или не проиграй.', 'Начать', begin);
  }
  function begin() {
    bag.clear(); board = ['','','','','','','','','']; over = false;
    render();
  }
  function render() {
    var cells = '';
    for (var i = 0; i < 9; i++) {
      var v = board[i];
      cells += '<button class="ttt-cell ' + (v === 'X' ? 'x' : v === 'O' ? 'o' : '') + '" data-i="' + i + '">' + (v === 'X' ? ICONS.close : v === 'O' ? ICONS.circle : '') + '</button>';
    }
    gameBody.innerHTML =
      '<div class="g-wrap">' +
        '<div class="mini-top"><span>Ты: <b>×</b></span><span>Счёт: <b id="tttScore">0</b></span></div>' +
        '<div class="ttt-grid" id="tttGrid">' + cells + '</div>' +
        '<div class="simon-note">тапни клетку</div>' +
      '</div>';
    $$('.ttt-cell').forEach(function (c) {
      c.addEventListener('click', function () { playerMove(parseInt(c.dataset.i, 10)); });
    });
  }
  function winner(b) {
    for (var i = 0; i < LINES.length; i++) {
      var l = LINES[i];
      if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[1]] === b[l[2]]) return b[l[0]];
    }
    return null;
  }
  function playerMove(i) {
    if (over || board[i]) return;
    board[i] = 'X'; haptic(6);
    var w = winner(board);
    if (w) return end(w);
    if (board.indexOf('') < 0) return end(null);
    render();
    bag.after(aiMove, 320);
  }
  function aiMove() {
    if (over) return;
    var m = best(board);
    if (m < 0) return;
    board[m] = 'O'; haptic(4);
    var w = winner(board);
    if (w) return end(w);
    if (board.indexOf('') < 0) return end(null);
    render();
  }
  function end(w) {
    over = true;
    render();
    var s = $('#tttScore');
    if (s) s.textContent = w === 'X' ? '1' : '0';
    var won = w === 'X', lost = w === 'O';
    gameFinish({
      icon: 'ttt', score: won ? '×' : lost ? '○' : '=', unit: '',
      rank: won ? 'победа' : lost ? 'поражение' : 'ничья',
      stats: won ? 'Красиво.' : lost ? 'Ещё разок?' : 'Боевая ничья',
      share: won ? 'Обыграл ИИ в крестики-нолики' : lost ? 'ИИ меня обыграл в крестики-нолики' : 'Ничья в крестиках-ноликах',
      again: begin
    });
  }
  function best(b) {
    function mm(b2, turn, depth) {
      var w = winner(b2);
      if (w === 'O') return 10 - depth;
      if (w === 'X') return depth - 10;
      if (b2.indexOf('') < 0) return 0;
      var bestV = turn === 'O' ? -100 : 100;
      for (var i = 0; i < 9; i++) {
        if (b2[i]) continue;
        b2[i] = turn;
        var v = mm(b2, turn === 'O' ? 'X' : 'O', depth + 1);
        b2[i] = '';
        if (turn === 'O' ? v > bestV : v < bestV) bestV = v;
      }
      return bestV;
    }
    var bestScore = -100, move = -1;
    for (var i = 0; i < 9; i++) {
      if (b[i]) continue;
      b[i] = 'O';
      var v = mm(b, 'X', 0);
      b[i] = '';
      if (v > bestScore) { bestScore = v; move = i; }
    }
    return move;
  }
  lobby();
}

/* --- 2048 --- */
function startMerge() {
  var bag = timerBag(), board = [], score = 0, maxTile = 0, ended = false, startedMove = null;
  gameCleanup = function () { bag.clear(); removeKey(); };
  function removeKey() {
    document.removeEventListener('keydown', onKey);
  }
  function lobby() {
    gameLobby('merge', '2048', 'Свайпай в стороны и складывай одинаковые плитки.', 'Начать', begin);
  }
  function begin() {
    bag.clear(); removeKey(); ended = false; score = 0; maxTile = 0;
    board = [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0];
    addTile(); addTile(); render();
    document.addEventListener('keydown', onKey);
  }
  function onKey(e) {
    if (ended) return;
    var k = e.key;
    if (k === 'ArrowLeft') move('left');
    else if (k === 'ArrowRight') move('right');
    else if (k === 'ArrowUp') move('up');
    else if (k === 'ArrowDown') move('down');
  }
  function addTile() {
    var empty = [];
    for (var i = 0; i < 16; i++) if (!board[i]) empty.push(i);
    if (!empty.length) return;
    var idx = empty[rnd(empty.length)];
    board[idx] = Math.random() < 0.9 ? 2 : 4;
    maxTile = Math.max(maxTile, board[idx]);
  }
  function slide(row) {
    var arr = [], gained = 0, i;
    for (i = 0; i < 4; i++) if (row[i]) arr.push(row[i]);
    var out = [];
    for (i = 0; i < arr.length; i++) {
      if (arr[i] === arr[i + 1]) {
        var v = arr[i] * 2;
        out.push(v); gained += v; maxTile = Math.max(maxTile, v); i++;
      } else out.push(arr[i]);
    }
    while (out.length < 4) out.push(0);
    return { row: out, gained: gained };
  }
  function getRow(dir, r) {
    var row = [];
    for (var c = 0; c < 4; c++) {
      if (dir === 'left') row.push(board[r * 4 + c]);
      else if (dir === 'right') row.push(board[r * 4 + (3 - c)]);
      else if (dir === 'up') row.push(board[c * 4 + r]);
      else row.push(board[(3 - c) * 4 + r]);
    }
    return row;
  }
  function setRow(dir, r, row) {
    for (var c = 0; c < 4; c++) {
      var v = row[c];
      if (dir === 'left') board[r * 4 + c] = v;
      else if (dir === 'right') board[r * 4 + (3 - c)] = v;
      else if (dir === 'up') board[c * 4 + r] = v;
      else board[(3 - c) * 4 + r] = v;
    }
  }
  function move(dir) {
    if (ended) return;
    var before = board.join(',');
    var gained = 0;
    for (var r = 0; r < 4; r++) {
      var res = slide(getRow(dir, r));
      setRow(dir, r, res.row);
      gained += res.gained;
    }
    if (board.join(',') !== before) {
      score += gained;
      addTile();
      haptic(gained ? 8 : 4);
      render();
      if (gained) blip();
      if (!canMove()) {
        ended = true;
        var rank = maxTile >= 1024 ? 'мастер 2048' : maxTile >= 256 ? 'сильный ход' : 'разминаемся';
        gameFinish({
          icon: 'merge', score: score, unit: 'очков', rank: rank,
          stats: 'Максимальная плитка: ' + maxTile,
          share: '2048: ' + score + ' очков, максимальная плитка ' + maxTile + ' — ' + rank,
          again: begin
        });
      }
    }
  }
  function canMove() {
    for (var i = 0; i < 16; i++) if (!board[i]) return true;
    for (var r = 0; r < 4; r++) for (var c = 0; c < 3; c++) {
      if (board[r * 4 + c] === board[r * 4 + c + 1]) return true;
      if (board[c * 4 + r] === board[(c + 1) * 4 + r]) return true;
    }
    return false;
  }
  function render() {
    var cells = '';
    for (var i = 0; i < 16; i++) {
      var v = board[i];
      cells += '<div class="merge-cell' + (v ? ' v' + v : '') + '">' + (v || '') + '</div>';
    }
    gameBody.innerHTML =
      '<div class="merge-play">' +
        '<div class="mini-top"><span>Очки: <b id="mrgScore">' + score + '</b></span><span>Макс: <b id="mrgMax">' + maxTile + '</b></span></div>' +
        '<div class="merge-grid" id="mBoard">' + cells + '</div>' +
        '<div class="merge-help">свайпай по полю</div>' +
      '</div>';
    var b = $('#mBoard');
    if (b) {
      b.addEventListener('pointerdown', function (e) { startedMove = { x: e.clientX, y: e.clientY }; });
      b.addEventListener('pointerup', function (e) {
        if (!startedMove) return;
        var dx = e.clientX - startedMove.x, dy = e.clientY - startedMove.y;
        startedMove = null;
        if (Math.abs(dx) < 24 && Math.abs(dy) < 24) return;
        if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 'right' : 'left');
        else move(dy > 0 ? 'down' : 'up');
      });
    }
  }
  lobby();
}


/* --- snake --- */
var SNAKE_MS = 170;
function startSnake() {
  var bag = timerBag(), snake = [], dir = null, food = null, foodEaten = 0, ended = false, N = 12;
  gameCleanup = function () { bag.clear(); removeKey(); };
  function lobby() {
    gameLobby('route', 'Змейка', 'Собирай еду и не врезайся. Свайпай по полю.', 'Начать', begin);
  }
  function begin() {
    bag.clear(); removeKey(); ended = false; foodEaten = 0; dir = { x: 1, y: 0 };
    snake = [{ x: 6, y: 6 }, { x: 5, y: 6 }, { x: 4, y: 6 }];
    placeFood();
    gameBody.innerHTML =
      '<div class="snake-play">' +
        '<div class="mini-top"><span>Счёт: <b id="snScore">0</b></span><span>Длина: <b id="snLen">3</b></span></div>' +
        '<div class="snake-grid" id="snGrid"></div>' +
        '<div class="snake-hint">свайпай по полю или жми стрелки</div>' +
        '<div class="ctl-row" id="snPad">' +
          '<button class="snake-btn" data-dir="left" aria-label="Влево">' + ICONS.chevLeft + '</button>' +
          '<button class="snake-btn" data-dir="up" aria-label="Вверх">' + ICONS.chevUp + '</button>' +
          '<button class="snake-btn" data-dir="down" aria-label="Вниз">' + ICONS.chevDown + '</button>' +
          '<button class="snake-btn" data-dir="right" aria-label="Вправо">' + ICONS.chevRight + '</button>' +
        '</div>' +
      '</div>';
    render();
    var g = $('#snGrid');
    if (g) {
      var start = null;
      g.addEventListener('pointerdown', function (e) { start = { x: e.clientX, y: e.clientY }; });
      g.addEventListener('pointerup', function (e) {
        if (!start) return;
        var dx = e.clientX - start.x, dy = e.clientY - start.y;
        start = null;
        if (Math.abs(dx) < 20 && Math.abs(dy) < 20) return;
        if (Math.abs(dx) > Math.abs(dy)) turn(dx > 0 ? 1 : -1, 0);
        else turn(0, dy > 0 ? 1 : -1);
      });
    }
    $$('.snake-btn').forEach(function (b) {
      b.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        var d = b.dataset.dir;
        if (d === 'up') turn(0, -1);
        else if (d === 'down') turn(0, 1);
        else if (d === 'left') turn(-1, 0);
        else turn(1, 0);
        haptic(4);
      });
    });
    document.addEventListener('keydown', onKey);
    bag.every(step, SNAKE_MS);
  }
  function placeFood() {
    var free = [];
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
      var busy = false;
      for (var i = 0; i < snake.length; i++) if (snake[i].x === x && snake[i].y === y) { busy = true; break; }
      if (!busy) free.push({ x: x, y: y });
    }
    food = free[rnd(free.length)] || null;
  }
  function turn(x, y) {
    if (!dir) return;
    if (dir.x === -x && dir.y === -y) return;
    dir = { x: x, y: y };
  }
  function removeKey() { document.removeEventListener('keydown', onKey); }
  function onKey(e) {
    if (ended) return;
    if (e.key === 'ArrowLeft') turn(-1, 0);
    else if (e.key === 'ArrowRight') turn(1, 0);
    else if (e.key === 'ArrowUp') turn(0, -1);
    else if (e.key === 'ArrowDown') turn(0, 1);
  }
  function step() {
    if (ended || !dir) return;
    var head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
    if (head.x < 0 || head.y < 0 || head.x >= N || head.y >= N) return die();
    for (var i = 0; i < snake.length - 1; i++) if (snake[i].x === head.x && snake[i].y === head.y) return die();
    snake.unshift(head);
    if (food && head.x === food.x && head.y === food.y) {
      foodEaten++;
      haptic(6); blip();
      placeFood();
      var s = $('#snScore'); if (s) s.textContent = foodEaten;
      var l = $('#snLen'); if (l) l.textContent = snake.length;
    } else {
      snake.pop();
    }
    render();
  }
  function render() {
    var grid = $('#snGrid'); if (!grid) return;
    var cells = [];
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
      var cls = 'snake-cell';
      for (var i = 0; i < snake.length; i++) {
        if (snake[i].x === x && snake[i].y === y) { cls += i === 0 ? ' head' : ' body'; break; }
      }
      if (food && food.x === x && food.y === y) cls += ' food';
      cells.push('<div class="' + cls + '"></div>');
    }
    grid.innerHTML = cells.join('');
  }
  function die() {
    ended = true; bag.clear();
    var rank = foodEaten >= 25 ? 'анаконда' : foodEaten >= 15 ? 'змеиный король' : foodEaten >= 7 ? 'ловкая' : 'новичок';
    gameFinish({
      icon: 'route', score: foodEaten, unit: 'еды', rank: rank,
      stats: 'Длина змейки: ' + snake.length,
      share: 'Змейка: ' + foodEaten + ' еды, длина ' + snake.length + ' — ' + rank,
      again: begin
    });
  }
  lobby();
}
function startSnakeNorm() { SNAKE_MS = 170; startSnake(); }
function startSnakeSlow() { SNAKE_MS = 240; startSnake(); }
function startSnakeFast() { SNAKE_MS = 115; startSnake(); }

/* --- minesweeper --- */
var MINES_N = 6, MINES_M = 6;
function startMines() {
  var bag = timerBag(), N = MINES_N, MINES = MINES_M, cells = [], first = true, ended = false, flags = {}, mode = false, begun = 0, opened = 0;
  gameCleanup = bag.clear;
  function lobby() {
    gameLobby('flag', 'Сапёр', 'Открой все безопасные клетки. Тап — открыть, режим флага — пометить.', 'Начать', begin);
  }
  function begin() {
    bag.clear(); first = true; ended = false; flags = {}; mode = false; opened = 0; begun = Date.now();
    cells = [];
    for (var i = 0; i < N * N; i++) cells.push({ mine: false, open: false, n: 0 });
    gameBody.innerHTML =
      '<div class="mine-play">' +
        '<div class="mini-top"><span>Мины: <b>' + MINES + '</b></span><span id="mnTime">0.0 с</span><button class="g-toggle" id="mnMode">копать</button></div>' +
        '<div class="mine-hint">тап — открыть · режим «флаг» — пометить</div>' +
        '<div class="mine-grid" id="mnGrid" style="grid-template-columns:repeat(' + N + ',1fr)"></div>' +
      '</div>';
    $('#mnMode').onclick = function () {
      mode = !mode;
      this.classList.toggle('on', mode);
      this.textContent = mode ? 'флаг' : 'копать';
    };
    render();
    bag.every(function () {
      var t = $('#mnTime'); if (t) t.textContent = ((Date.now() - begun) / 1000).toFixed(1) + ' с';
    }, 100);
  }
  function plant(safe) {
    var spots = [];
    for (var i = 0; i < N * N; i++) if (i !== safe) spots.push(i);
    shuffleArr(spots);
    for (var k = 0; k < MINES; k++) cells[spots[k]].mine = true;
    for (var i2 = 0; i2 < N * N; i2++) {
      if (cells[i2].mine) continue;
      var x = i2 % N, y = Math.floor(i2 / N), count = 0;
      for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
        var nx = x + dx, ny = y + dy;
        if (nx >= 0 && ny >= 0 && nx < N && ny < N && cells[ny * N + nx].mine) count++;
      }
      cells[i2].n = count;
    }
  }
  function click(i) {
    if (ended || cells[i].open) return;
    if (first) { first = false; plant(i); }
    if (mode) {
      if (flags[i]) { delete flags[i]; } else { flags[i] = true; }
      haptic(4); render(); return;
    }
    if (flags[i]) return;
    openCell(i);
    var mine = cells[i].mine;
    render();
    if (mine) { ended = true; bag.clear(); lose(); return; }
    if (opened >= N * N - MINES) { ended = true; bag.clear(); win(); }
  }
  function openCell(i) {
    if (cells[i].open || cells[i].mine) return;
    var stack = [i];
    while (stack.length) {
      var j = stack.pop();
      if (cells[j].open || cells[j].mine) continue;
      cells[j].open = true; opened++;
      if (cells[j].n === 0) {
        var x = j % N, y = Math.floor(j / N);
        for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
          var nx = x + dx, ny = y + dy;
          if (nx >= 0 && ny >= 0 && nx < N && ny < N) stack.push(ny * N + nx);
        }
      }
    }
  }
  function render() {
    var grid = $('#mnGrid'); if (!grid) return;
    var html = '';
    for (var i = 0; i < N * N; i++) {
      var c = cells[i], cls = 'mine-cell', txt = '';
      if (c.open) {
        cls += ' open';
        if (c.mine) { cls += ' mine'; txt = ICONS.bomb; }
        else if (c.n > 0) { cls += ' n' + c.n; txt = c.n; }
      } else if (flags[i]) { cls += ' flag'; txt = ICONS.flag; }
      html += '<button class="' + cls + '" data-i="' + i + '">' + txt + '</button>';
    }
    grid.innerHTML = html;
    $$('.mine-cell', grid).forEach(function (b) {
      b.addEventListener('click', function () { click(parseInt(b.dataset.i, 10)); });
    });
  }
  function lose() {
    for (var i = 0; i < N * N; i++) if (cells[i].mine) cells[i].open = true;
    render();
    var ms = Date.now() - begun;
    gameFinish({
      icon: 'flag', score: opened, unit: 'клеток', rank: 'подорвался',
      stats: 'Время: ' + (ms / 1000).toFixed(1) + ' с',
      share: 'Сапёр: подорвался, открыв ' + opened + ' клеток',
      again: begin
    });
  }
  function win() {
    var ms = Date.now() - begun;
    var rank = ms < 20000 ? 'сапёр' : ms < 40000 ? 'аккуратный' : 'медленно и верно';
    gameFinish({
      icon: 'flag', score: (ms / 1000).toFixed(1), unit: 'с', rank: rank,
      stats: 'Все ' + (N * N - MINES) + ' безопасных клеток открыты',
      share: 'Сапёр 6×6 пройден за ' + (ms / 1000).toFixed(1) + ' с — ' + rank,
      again: begin
    });
  }
  lobby();
}
function startMines6() { MINES_N = 6; MINES_M = 6; startMines(); }
function startMines8() { MINES_N = 8; MINES_M = 10; startMines(); }
function startMines10() { MINES_N = 10; MINES_M = 15; startMines(); }

/* --- 15 puzzle --- */
var P15_N = 4;
function startP15() {
  var bag = timerBag(), N = P15_N, LEN = N * N, board = [], moves = 0, begun = 0, ended = false;
  gameCleanup = bag.clear;
  function lobby() {
    gameLobby('puzzle', N === 3 ? 'Восьмёрка' : N === 5 ? 'Пятнашки 5×5' : 'Пятнашки', 'Расставь числа 1–' + (LEN - 1) + ' по порядку. Тапай рядом с пустой клеткой.', 'Начать', begin);
  }
  function begin() {
    bag.clear(); ended = false; moves = 0; begun = Date.now();
    board = [];
    for (var v = 1; v < LEN; v++) board.push(v);
    board.push(0);
    var empty = LEN - 1;
    var shuffles = Math.min(100, LEN * 6);
    for (var k = 0; k < shuffles; k++) {
      var x = empty % N, y = Math.floor(empty / N), opts = [];
      if (x > 0) opts.push(empty - 1);
      if (x < N - 1) opts.push(empty + 1);
      if (y > 0) opts.push(empty - N);
      if (y < N - 1) opts.push(empty + N);
      var n = opts[rnd(opts.length)];
      board[empty] = board[n]; board[n] = 0; empty = n;
    }
    if (solved()) { var t = board[LEN - 2]; board[LEN - 2] = 0; board[LEN - 1] = t; }
    render();
    bag.every(function () {
      var t2 = $('#p15Time'); if (t2) t2.textContent = ((Date.now() - begun) / 1000).toFixed(1) + ' с';
    }, 100);
  }
  function solved() {
    for (var i = 0; i < LEN - 1; i++) if (board[i] !== i + 1) return false;
    return board[LEN - 1] === 0;
  }
  function render() {
    var cells = '';
    for (var i = 0; i < LEN; i++) {
      var v = board[i];
      cells += '<button class="p15-cell' + (v ? '' : ' empty') + '" data-i="' + i + '">' + (v || '') + '</button>';
    }
    gameBody.innerHTML =
      '<div class="p15-play">' +
        '<div class="mini-top"><span>Ходы: <b id="p15Moves">' + moves + '</b></span><span id="p15Time">0.0 с</span></div>' +
        '<div class="p15-grid" id="p15Grid" style="grid-template-columns:repeat(' + N + ',1fr)">' + cells + '</div>' +
      '</div>';
    $$('.p15-cell').forEach(function (b) {
      b.addEventListener('click', function () { tap(parseInt(b.dataset.i, 10)); });
    });
  }
  function tap(i) {
    if (ended || !board[i]) return;
    var e = board.indexOf(0);
    var x1 = i % N, y1 = Math.floor(i / N), x2 = e % N, y2 = Math.floor(e / N);
    if (Math.abs(x1 - x2) + Math.abs(y1 - y2) !== 1) return;
    board[e] = board[i]; board[i] = 0; moves++;
    haptic(4);
    if (solved()) {
      ended = true; bag.clear();
      var ms = Date.now() - begun;
      var rank = moves < LEN * 4 ? 'быстро' : moves < LEN * 8 ? 'ловкие руки' : 'добрался';
      gameFinish({
        icon: 'puzzle', score: moves, unit: 'ходов', rank: rank,
        stats: 'Время: ' + (ms / 1000).toFixed(1) + ' с',
        share: 'Пятнашки ' + N + '×' + N + ': ' + moves + ' ходов за ' + (ms / 1000).toFixed(1) + ' с — ' + rank,
        again: begin
      });
      return;
    }
    render();
  }
  lobby();
}
function startP15_3() { P15_N = 3; startP15(); }
function startP15_4() { P15_N = 4; startP15(); }
function startP15_5() { P15_N = 5; startP15(); }

/* --- mastermind --- */
function startMastermind() {
  var COLORS = ['#95d600','#f0f1f3','#ff8a00','#19bcd9','#ffe012','#ce69d6'];
  var secret = [], guess = [], history = [], tries = 0, ended = false;
  var MAX = 10;
  gameCleanup = function () {};
  function lobby() {
    gameLobby('key', 'Кодовый замок', 'Угадай 4 цвета за 10 попыток. Точный цвет — ●, есть, но не там — ○.', 'Начать', begin);
  }
  function begin() {
    ended = false; tries = 0; history = []; guess = [null,null,null,null];
    secret = [rnd(6), rnd(6), rnd(6), rnd(6)];
    render();
  }
  function dot(i, size) {
    return '<span class="mm-peg" style="background:' + COLORS[i] + ';width:' + size + 'px;height:' + size + 'px"></span>';
  }
  function render() {
    var hist = '';
    for (var h = 0; h < history.length; h++) {
      var row = history[h];
      hist += '<div class="mm-row">';
      for (var p = 0; p < 4; p++) hist += dot(row.g[p], 18);
      hist += '<span class="mm-fb">' + row.exact + ' ● · ' + row.partial + ' ○</span></div>';
    }
    if (!history.length) hist = '<div class="mm-fb" style="text-align:center">история пуста</div>';
    var slots = '';
    for (var s = 0; s < 4; s++) {
      slots += guess[s] === null
        ? '<span class="mm-slot"></span>'
        : '<span class="mm-peg" style="width:38px;height:38px;background:' + COLORS[guess[s]] + '"></span>';
    }
    var pal = '';
    for (var c = 0; c < 6; c++) {
      pal += '<button class="mm-color" data-c="' + c + '" style="background:' + COLORS[c] + '"></button>';
    }
    gameBody.innerHTML =
      '<div class="mm-play">' +
        '<div class="mini-top"><span>Попытка: <b id="mmTry">' + (tries + 1) + ' / 10</b></span><span>4 цвета</span></div>' +
        '<div class="mm-history" id="mmHist">' + hist + '</div>' +
        '<div class="word-hint">● цвет и место · ○ цвет есть, не там</div>' +
        '<div class="mm-slots">' + slots + '</div>' +
        '<div class="mm-palette">' + pal + '</div>' +
        '<div class="mm-actions">' +
          '<button class="g-tonal" id="mmClear">Сброс</button>' +
          '<button class="g-btn" id="mmSend">Проверить</button>' +
        '</div>' +
      '</div>';
    $$('.mm-color').forEach(function (b) {
      b.onclick = function () { addColor(parseInt(b.dataset.c, 10)); };
    });
    $('#mmClear').onclick = function () { guess = [null,null,null,null]; haptic(4); render(); };
    $('#mmSend').onclick = submit;
  }
  function addColor(c) {
    if (ended) return;
    for (var i = 0; i < 4; i++) {
      if (guess[i] === null) { guess[i] = c; haptic(4); render(); return; }
    }
  }
  function submit() {
    if (ended) return;
    for (var i = 0; i < 4; i++) if (guess[i] === null) { haptic(15); return; }
    var sCopy = secret.slice(), gCopy = guess.slice();
    var exact = 0, partial = 0;
    for (var a = 0; a < 4; a++) {
      if (sCopy[a] === gCopy[a]) { exact++; sCopy[a] = -1; gCopy[a] = -2; }
    }
    for (var b = 0; b < 4; b++) {
      if (gCopy[b] < 0) continue;
      var idx = sCopy.indexOf(gCopy[b]);
      if (idx >= 0) { partial++; sCopy[idx] = -3; }
    }
    tries++;
    history.push({ g: guess.slice(), exact: exact, partial: partial });
    haptic(exact === 4 ? 12 : 6);
    if (exact === 4) {
      ended = true;
      gameFinish({
        icon: 'key', score: tries, unit: 'попыток', rank: tries <= 3 ? 'взломщик' : tries <= 5 ? 'кодоруб' : 'методом тыка',
        stats: 'Код: ' + secret.map(function (x) { return dot(x, 18); }).join(' '),
        share: 'Кодовый замок: взломал за ' + tries + ' попыток',
        again: begin
      });
      return;
    }
    if (tries >= MAX) {
      ended = true;
      gameFinish({
        icon: 'key', score: '—', unit: '', rank: 'замок не поддался',
        stats: 'Код был: ' + secret.map(function (x) { return dot(x, 18); }).join(' '),
        share: 'Не смог взломать кодовый замок с 10 попыток',
        again: begin
      });
      return;
    }
    guess = [null,null,null,null];
    render();
  }
  lobby();
}


/* --- canvas helpers --- */
function cssVar(name, fallback) {
  try {
    var v = getComputedStyle(html).getPropertyValue(name).trim();
    return v || fallback;
  } catch (e) { return fallback; }
}
function makeCanvas(hint) {
  gameBody.innerHTML =
    '<div class="canvas-wrap">' +
      '<canvas class="game-canvas" id="gCanvas"></canvas>' +
      '<div class="canvas-hint">' + hint + '</div>' +
    '</div>';
  var cv = $('#gCanvas');
  if (!cv || !cv.getContext) return null;
  var ctx = null;
  try { ctx = cv.getContext('2d'); } catch (e) { ctx = null; }
  if (!ctx) {
    gameBody.innerHTML = '<div class="g-wrap"><div class="g-icon">' + ICONS.block + '</div><h3>Нужен экран</h3><p>На этом устройстве игра не запустилась. Попробуй другую.</p></div>';
    return null;
  }
  return { cv: cv, ctx: ctx };
}

/* --- breakout --- */
function startBreakout() {
  var W = 360, H = 480, ended = false, raf = 0, ctx = null, canvas = null;
  var paddle, ball, bricks, score, lives, keys = {};
  gameCleanup = function () {
    if (raf) cancelAnimationFrame(raf);
    document.removeEventListener('keydown', keyDown);
    document.removeEventListener('keyup', keyUp);
  };
  function lobby() {
    gameLobby('block', 'Арканоид', 'Разбей все блоки. Двигай платформу пальцем.', 'Начать', begin);
  }
  function begin() {
    var c = makeCanvas('двигай платформу пальцем');
    if (!c) return;
    canvas = c.cv; ctx = c.ctx;
    canvas.width = W; canvas.height = H;
    paddle = { w: 74, h: 10, x: W / 2 - 37, y: H - 30 };
    ball = { x: W / 2, y: H - 50, r: 6, vx: 3.2, vy: -3.6 };
    score = 0; lives = 3; ended = false;
    bricks = [];
    var cols = 7, rows = 5, bw = 42, bh = 16, gap = 4, ox = (W - cols * (bw + gap) + gap) / 2, oy = 44;
    for (var r = 0; r < rows; r++) for (var col = 0; col < cols; col++) {
      bricks.push({ x: ox + col * (bw + gap), y: oy + r * (bh + gap), w: bw, h: bh, on: true });
    }
    canvas.addEventListener('pointermove', movePaddle);
    canvas.addEventListener('pointerdown', movePaddle);
    document.removeEventListener('keydown', keyDown);
    document.removeEventListener('keyup', keyUp);
    document.addEventListener('keydown', keyDown);
    document.addEventListener('keyup', keyUp);
    raf = requestAnimationFrame(loop);
  }
  function movePaddle(e) {
    if (!canvas || !paddle) return;
    var r = canvas.getBoundingClientRect();
    var x = (e.clientX - r.left) / Math.max(1, r.width) * W;
    paddle.x = Math.max(0, Math.min(W - paddle.w, x - paddle.w / 2));
  }
  function keyDown(e) { keys[e.key] = true; }
  function keyUp(e) { keys[e.key] = false; }
  function loop(ts) {
    if (!gameAlive || ended) return;
    if (keys['ArrowLeft']) paddle.x = Math.max(0, paddle.x - 7);
    if (keys['ArrowRight']) paddle.x = Math.min(W - paddle.w, paddle.x + 7);
    ball.x += ball.vx; ball.y += ball.vy;
    if (ball.x < ball.r) { ball.x = ball.r; ball.vx = Math.abs(ball.vx); }
    if (ball.x > W - ball.r) { ball.x = W - ball.r; ball.vx = -Math.abs(ball.vx); }
    if (ball.y < ball.r) { ball.y = ball.r; ball.vy = Math.abs(ball.vy); }
    if (ball.y > H + 20) loseLife();
    if (ball.vy > 0 && ball.y + ball.r > paddle.y && ball.y + ball.r < paddle.y + paddle.h + 10 &&
        ball.x > paddle.x - ball.r && ball.x < paddle.x + paddle.w + ball.r) {
      ball.vy = -Math.abs(ball.vy);
      var hit = (ball.x - (paddle.x + paddle.w / 2)) / (paddle.w / 2);
      ball.vx = hit * 5;
      ball.y = paddle.y - ball.r;
      haptic(4); blip();
    }
    for (var i = 0; i < bricks.length; i++) {
      var b = bricks[i];
      if (!b.on) continue;
      if (ball.x + ball.r > b.x && ball.x - ball.r < b.x + b.w && ball.y + ball.r > b.y && ball.y - ball.r < b.y + b.h) {
        b.on = false; score += 10; haptic(3); blip();
        if (Math.abs(ball.x - (b.x + b.w / 2)) > Math.abs(ball.y - (b.y + b.h / 2))) ball.vx = -ball.vx;
        else ball.vy = -ball.vy;
        break;
      }
    }
    draw();
    if (bricks.every(function (b) { return !b.on; })) return finish(true);
    raf = requestAnimationFrame(loop);
  }
  function loseLife() {
    lives--;
    haptic([20, 40, 20]);
    if (lives <= 0) return finish(false);
    ball.x = W / 2; ball.y = H - 50; ball.vx = 3.2; ball.vy = -3.6;
  }
  function draw() {
    var accent = cssVar('--accent', '#95d600');
    var strong = cssVar('--strong', '#e9ecef');
    var muted = cssVar('--muted', '#7b8495');
    var border = cssVar('--border-strong', '#2a3140');
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < bricks.length; i++) {
      var b = bricks[i];
      if (!b.on) continue;
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.35 + ((i % 5) * 0.13);
      ctx.fillRect(b.x, b.y, b.w, b.h);
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = strong;
    ctx.fillRect(paddle.x, paddle.y, paddle.w, paddle.h);
    ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
    ctx.fillStyle = accent; ctx.fill();
    ctx.fillStyle = muted;
    ctx.font = '12px monospace';
    ctx.fillText('очки ' + score, 12, 20);
    ctx.fillText('жизни ' + lives, W - 84, 20);
    ctx.strokeStyle = border;
    ctx.strokeRect(0.5, 0.5, W - 1, H - 1);
  }
  function finish(won) {
    ended = true;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    var rank = won ? 'чисто' : score >= 200 ? 'почти' : 'ещё разок';
    gameFinish({
      icon: 'block', score: score, unit: 'очков', rank: rank,
      stats: won ? 'Все блоки сняты' : 'Блоков осталось: ' + bricks.filter(function (b) { return b.on; }).length,
      share: 'Арканоид: ' + score + ' очков' + (won ? ', поле чистое' : ''),
      again: begin
    });
  }
  lobby();
}

/* --- flappy --- */
var FLAPPY_GAP = 150;
function startFlappy() {
  var W = 360, H = 500, ended = false, raf = 0, ctx = null, canvas = null;
  var bird, pipes, score, spawnAt, frame, started;
  gameCleanup = function () { if (raf) cancelAnimationFrame(raf); document.removeEventListener('keydown', onKeyFlap); };
  function lobby() {
    gameLobby('flight', 'Флэппи', 'Тапай, чтобы лететь. Пролетай между трубами.', 'Начать', begin);
  }
  function begin() {
    var c = makeCanvas('тапни, чтобы взлететь');
    if (!c) return;
    canvas = c.cv; ctx = c.ctx;
    canvas.width = W; canvas.height = H;
    bird = { x: 86, y: H / 2, vy: 0, r: 11 };
    pipes = []; score = 0; frame = 0; spawnAt = 60; started = false; ended = false;
    canvas.addEventListener('pointerdown', flap);
    document.removeEventListener('keydown', onKeyFlap);
    document.addEventListener('keydown', onKeyFlap);
    raf = requestAnimationFrame(loop);
  }
  function onKeyFlap(e) { if (e.key === ' ' || e.key === 'ArrowUp') flap(); }
  function flap() {
    if (!bird || ended) return;
    started = true; bird.vy = -7.4; haptic(3);
  }
  function loop() {
    if (!gameAlive || ended) return;
    frame++;
    if (!started) {
      bird.y = H / 2 + Math.sin(frame / 18) * 8;
    } else {
      bird.vy += 0.42;
      bird.y += bird.vy;
      if (bird.y < bird.r || bird.y > H - bird.r) return finish();
      if (frame % spawnAt === 0) {
        var gap = FLAPPY_GAP, top = 60 + Math.random() * (H - gap - 140);
        pipes.push({ x: W, top: top, gap: gap, passed: false });
        if (spawnAt > 75) spawnAt -= 4;
      }
      for (var i = pipes.length - 1; i >= 0; i--) {
        var p = pipes[i];
        p.x -= 2.5;
        if (!p.passed && p.x + 52 < bird.x) { p.passed = true; score++; blip(); }
        if (p.x < -60) { pipes.splice(i, 1); continue; }
        if (bird.x + bird.r > p.x && bird.x - bird.r < p.x + 52) {
          if (bird.y - bird.r < p.top || bird.y + bird.r > p.top + p.gap) return finish();
        }
      }
    }
    draw();
    raf = requestAnimationFrame(loop);
  }
  function draw() {
    var accent = cssVar('--accent', '#95d600');
    var strong = cssVar('--strong', '#e9ecef');
    var muted = cssVar('--muted', '#7b8495');
    var border = cssVar('--border-strong', '#2a3140');
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = border;
    for (var i = 0; i < pipes.length; i++) {
      var p = pipes[i];
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(p.x, 0, 52, p.top);
      ctx.fillRect(p.x, p.top + p.gap, 52, H - p.top - p.gap);
    }
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(bird.x, bird.y, bird.r, 0, Math.PI * 2);
    ctx.fillStyle = accent; ctx.fill();
    ctx.fillStyle = strong;
    ctx.beginPath(); ctx.arc(bird.x + 4, bird.y - 3, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = muted;
    ctx.font = '16px monospace';
    ctx.fillText(String(score), W / 2 - 6, 30);
  }
  function finish() {
    ended = true;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    var rank = score >= 20 ? 'птица-ракета' : score >= 10 ? 'летун' : score >= 4 ? 'крылья есть' : 'попробуй ещё';
    gameFinish({
      icon: 'flight', score: score, unit: 'труб', rank: rank,
      stats: 'Очки за пролёты между трубами',
      share: 'Флэппи: ' + score + ' труб — ' + rank,
      again: begin
    });
  }
  lobby();
}

function startFlappyNorm() { FLAPPY_GAP = 150; startFlappy(); }
function startFlappyNarrow() { FLAPPY_GAP = 118; startFlappy(); }

/* --- pong --- */
function startPong() {
  var W = 360, H = 480, ended = false, raf = 0, ctx = null, canvas = null;
  var player, ai, ball, ps, as, keys = {};
  gameCleanup = function () {
    if (raf) cancelAnimationFrame(raf);
    document.removeEventListener('keydown', kd);
    document.removeEventListener('keyup', ku);
  };
  function lobby() {
    gameLobby('pong', 'Пинг-понг', 'Двигай ракетку пальцем. До 5 очков.', 'Начать', begin);
  }
  function begin() {
    var c = makeCanvas('двигай ракетку пальцем');
    if (!c) return;
    canvas = c.cv; ctx = c.ctx;
    canvas.width = W; canvas.height = H;
    player = { x: 16, y: H / 2 - 34, w: 10, h: 68 };
    ai = { x: W - 26, y: H / 2 - 34, w: 10, h: 68 };
    ball = { x: W / 2, y: H / 2, r: 7, vx: 4.2, vy: 2.4 };
    ps = 0; as = 0; ended = false;
    canvas.addEventListener('pointermove', movePlayer);
    canvas.addEventListener('pointerdown', movePlayer);
    document.removeEventListener('keydown', kd);
    document.removeEventListener('keyup', ku);
    document.addEventListener('keydown', kd);
    document.addEventListener('keyup', ku);
    raf = requestAnimationFrame(loop);
  }
  function movePlayer(e) {
    if (!canvas || !player) return;
    var r = canvas.getBoundingClientRect();
    var y = (e.clientY - r.top) / Math.max(1, r.height) * H;
    player.y = Math.max(0, Math.min(H - player.h, y - player.h / 2));
  }
  function kd(e) { keys[e.key] = true; }
  function ku(e) { keys[e.key] = false; }
  function reset(dir) {
    ball.x = W / 2; ball.y = H / 2;
    ball.vx = 4.2 * dir; ball.vy = (Math.random() > 0.5 ? 1 : -1) * (1.8 + Math.random() * 1.8);
  }
  function loop() {
    if (!gameAlive || ended) return;
    if (keys['ArrowUp']) player.y = Math.max(0, player.y - 7);
    if (keys['ArrowDown']) player.y = Math.min(H - player.h, player.y + 7);
    var target = ball.y - ai.h / 2;
    ai.y += (target - ai.y) * 0.075;
    ball.x += ball.vx; ball.y += ball.vy;
    if (ball.y < ball.r) { ball.y = ball.r; ball.vy = Math.abs(ball.vy); }
    if (ball.y > H - ball.r) { ball.y = H - ball.r; ball.vy = -Math.abs(ball.vy); }
    if (ball.vx < 0 && ball.x - ball.r < player.x + player.w && ball.y > player.y && ball.y < player.y + player.h) {
      ball.x = player.x + player.w + ball.r;
      ball.vx = Math.abs(ball.vx) * 1.03;
      ball.vy += (ball.y - (player.y + player.h / 2)) * 0.08;
      haptic(4); blip();
    }
    if (ball.vx > 0 && ball.x + ball.r > ai.x && ball.y > ai.y && ball.y < ai.y + ai.h) {
      ball.x = ai.x - ball.r;
      ball.vx = -Math.abs(ball.vx) * 1.03;
      ball.vy += (ball.y - (ai.y + ai.h / 2)) * 0.08;
    }
    if (ball.x < -20) { as++; haptic(15); reset(1); }
    if (ball.x > W + 20) { ps++; haptic(10); reset(-1); }
    if (ps >= 5 || as >= 5) return finish();
    draw();
    raf = requestAnimationFrame(loop);
  }
  function draw() {
    var accent = cssVar('--accent', '#95d600');
    var strong = cssVar('--strong', '#e9ecef');
    var muted = cssVar('--muted', '#7b8495');
    var border = cssVar('--border-strong', '#2a3140');
    ctx.clearRect(0, 0, W, H);
    ctx.setLineDash([6, 8]);
    ctx.strokeStyle = border;
    ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = accent;
    ctx.fillRect(player.x, player.y, player.w, player.h);
    ctx.fillStyle = strong;
    ctx.fillRect(ai.x, ai.y, ai.w, ai.h);
    ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
    ctx.fillStyle = accent; ctx.fill();
    ctx.fillStyle = muted;
    ctx.font = '18px monospace';
    ctx.fillText(String(ps), W / 2 - 46, 28);
    ctx.fillText(String(as), W / 2 + 38, 28);
  }
  function finish() {
    ended = true;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    var won = ps > as;
    var rank = won ? (as === 0 ? 'сухой счёт' : 'победа') : 'поражение';
    gameFinish({
      icon: 'pong', score: ps + ':' + as, unit: '', rank: rank,
      stats: won ? 'Ты обыграл ИИ' : 'ИИ оказался быстрее',
      share: 'Пинг-понг: ' + ps + ':' + as + ' против ИИ',
      again: begin
    });
  }
  lobby();
}


/* --- stop signal --- */
function startStop() {
  var bag = timerBag(), rounds = 5, round = 0, score = 0, begun = 0, target = 3, ended = false, locked = false;
  gameCleanup = bag.clear;
  function lobby() { gameLobby('flag', 'Стоп-сигнал', 'Жми «стоп» ровно на 3.00 секунды. Идеал ±0.05 — +2 очка.', 'Начать', begin); }
  function begin() {
    bag.clear(); ended = false; round = 0; score = 0;
    nextRound();
  }
  function nextRound() {
    round++;
    if (round > rounds) { ended = true; bag.clear(); return finish(); }
    locked = false;
    target = 3;
    begun = Date.now();
    gameBody.innerHTML =
      '<div class="g-wrap">' +
        '<div class="mini-top"><span>Раунд: <b id="stRound">' + round + ' / ' + rounds + '</b></span><span id="stMsg">жди 3.00</span></div>' +
        '<div class="tap-area" id="stArea"><div class="tap-num" id="stNum">0.00</div><div class="tap-label">жми на 3.00</div></div>' +
      '</div>';
    $('#stArea').addEventListener('pointerdown', press);
    bag.every(function () {
      var n = $('#stNum');
      if (n && !locked) n.textContent = ((Date.now() - begun) / 1000).toFixed(2);
    }, 50);
  }
  function press() {
    if (ended || locked) return;
    locked = true;
    var t = (Date.now() - begun) / 1000;
    var diff = Math.abs(t - target);
    var got = diff < 0.05 ? 2 : diff < 0.2 ? 1 : 0;
    score += got;
    if (got) { blip(); haptic(8); } else { haptic(15); }
    var num = $('#stNum'); if (num) num.textContent = t.toFixed(2);
    var msg = $('#stMsg'); if (msg) msg.textContent = got === 2 ? 'идеал' : got === 1 ? 'рядом' : 'мимо';
    bag.after(nextRound, 900);
  }
  function finish() {
    var rank = score >= 8 ? 'метроном' : score >= 5 ? 'почти ровно' : 'спешишь';
    gameFinish({
      icon: 'flag', score: score, unit: 'очков', rank: rank,
      stats: 'Идеал +2 · рядом +1 · мимо 0',
      share: 'Стоп-сигнал: ' + score + ' очков за ' + rounds + ' попыток — ' + rank,
      again: begin
    });
  }
  lobby();
}

/* --- odd one out --- */
function startOdd() {
  var bag = timerBag(), left = 25000, score = 0, ended = false;
  var SETS = [
    { v: ['2','4','8','9'], odd: '9' },
    { v: ['а','о','у','б'], odd: 'б' },
    { v: ['3','6','12','14'], odd: '14' },
    { v: ['кот','пёс','ёж','стул'], odd: 'стул' },
    { v: ['1','3','5','8'], odd: '8' },
    { v: ['пн','вт','ср','янв'], odd: 'янв' },
    { v: ['10','20','40','45'], odd: '45' },
    { v: ['ромб','куб','шар','пирамида'], odd: 'пирамида' },
    { v: ['A','B','C','1'], odd: '1' }
  ];
  gameCleanup = bag.clear;
  function lobby() { gameLobby('grid', 'Найди лишнее', 'В наборе один элемент выбивается. Тапни его. 25 секунд.', 'Начать', begin); }
  function begin() {
    bag.clear(); ended = false; score = 0; left = 25000;
    gameBody.innerHTML =
      '<div class="math-play">' +
        '<div class="mini-top"><span>Счёт: <b id="oddScore">0</b></span><span id="oddTime">25.0 с</span></div>' +
        '<div class="math-grid" id="oddGrid"></div>' +
      '</div>';
    next();
    bag.every(function () {
      left -= 100;
      var t = $('#oddTime'); if (t) t.textContent = Math.max(0, left / 1000).toFixed(1) + ' с';
      if (left <= 0) { ended = true; bag.clear(); finish(); }
    }, 100);
  }
  function next() {
    var pack = SETS[rnd(SETS.length)];
    var set = shuffleArr(pack.v.slice());
    var odd = set.indexOf(pack.odd);
    var grid = $('#oddGrid'); if (!grid) return;
    grid.innerHTML = set.map(function (v, i) {
      return '<button class="math-opt" data-i="' + i + '">' + v + '</button>';
    }).join('');
    $$('.math-opt', grid).forEach(function (b) {
      b.addEventListener('click', function () {
        if (ended) return;
        var ok = parseInt(b.dataset.i, 10) === odd;
        if (ok) { score++; blip(); haptic(5); } else { score = Math.max(0, score - 1); haptic(15); }
        var s = $('#oddScore'); if (s) s.textContent = score;
        next();
      });
    });
    void odd;
  }
  function finish() {
    var rank = score >= 12 ? 'логик' : score >= 7 ? 'внимательный' : 'разомнись';
    gameFinish({
      icon: 'grid', score: score, unit: 'очков', rank: rank,
      stats: '25 секунд · ошибка −1',
      share: 'Найди лишнее: ' + score + ' очков — ' + rank,
      again: begin
    });
  }
  lobby();
}

/* --- sequence --- */
function startSeq() {
  var bag = timerBag(), left = 30000, score = 0, ended = false, cur = null;
  var SEQ = [
    { q: '2, 4, 6, ?', a: 8, w: [7, 9, 10] },
    { q: '1, 2, 4, ?', a: 8, w: [6, 7, 9] },
    { q: '1, 1, 2, 3, ?', a: 5, w: [4, 6, 7] },
    { q: '3, 6, 12, ?', a: 24, w: [18, 20, 30] },
    { q: '9, 7, 5, ?', a: 3, w: [1, 2, 4] },
    { q: '1, 4, 9, ?', a: 16, w: [12, 14, 18] },
    { q: '5, 10, 15, ?', a: 20, w: [18, 25, 22] },
    { q: '1, 3, 6, 10, ?', a: 15, w: [13, 14, 16] }
  ];
  gameCleanup = bag.clear;
  function lobby() { gameLobby('order', 'Продолжи ряд', 'Найди закономерность и выбери следующее число. 30 секунд.', 'Начать', begin); }
  function begin() {
    bag.clear(); ended = false; score = 0; left = 30000;
    gameBody.innerHTML =
      '<div class="math-play">' +
        '<div class="mini-top"><span>Счёт: <b id="sqScore">0</b></span><span id="sqTime">30.0 с</span></div>' +
        '<div class="math-expr" id="sqExpr">—</div>' +
        '<div class="math-grid" id="sqGrid"></div>' +
      '</div>';
    next();
    bag.every(function () {
      left -= 100;
      var t = $('#sqTime'); if (t) t.textContent = Math.max(0, left / 1000).toFixed(1) + ' с';
      if (left <= 0) { ended = true; bag.clear(); finish(); }
    }, 100);
  }
  function next() {
    cur = SEQ[rnd(SEQ.length)];
    var ex = $('#sqExpr'); if (ex) ex.textContent = cur.q;
    var opts = shuffleArr([cur.a].concat(cur.w));
    var grid = $('#sqGrid'); if (!grid) return;
    grid.innerHTML = opts.map(function (v) { return '<button class="math-opt" data-v="' + v + '">' + v + '</button>'; }).join('');
    $$('.math-opt', grid).forEach(function (b) {
      b.addEventListener('click', function () {
        if (ended) return;
        if (parseInt(b.dataset.v, 10) === cur.a) { score++; blip(); haptic(5); } else { score = Math.max(0, score - 1); haptic(15); }
        var s = $('#sqScore'); if (s) s.textContent = score;
        next();
      });
    });
  }
  function finish() {
    var rank = score >= 10 ? 'математик' : score >= 6 ? 'логик' : 'разомнись';
    gameFinish({
      icon: 'order', score: score, unit: 'очков', rank: rank,
      stats: '30 секунд · ошибка −1',
      share: 'Продолжи ряд: ' + score + ' очков — ' + rank,
      again: begin
    });
  }
  lobby();
}

/* --- pairs on time --- */
function startPairs() {
  var bag = timerBag(), left = 20000, score = 0, ended = false, cur = null, first = null, lock = false;
  gameCleanup = bag.clear;
  function lobby() { gameLobby('grid', 'Пары на время', 'Число и его квадрат. 20 секунд.', 'Начать', begin); }
  function begin() {
    bag.clear(); ended = false; score = 0; left = 20000; first = null; lock = false;
    gameBody.innerHTML =
      '<div class="mem-play">' +
        '<div class="mini-top"><span>Пары: <b id="prScore">0</b></span><span id="prTime">20.0 с</span></div>' +
        '<div class="mem-grid" id="prGrid"></div>' +
      '</div>';
    deal();
    bag.every(function () {
      left -= 100;
      var t = $('#prTime'); if (t) t.textContent = Math.max(0, left / 1000).toFixed(1) + ' с';
      if (left <= 0) { ended = true; bag.clear(); finish(); }
    }, 100);
  }
  function deal() {
    var bases = [];
    while (bases.length < 4) { var n = 2 + rnd(9); if (bases.indexOf(n) < 0) bases.push(n); }
    cur = [];
    bases.forEach(function (n) { cur.push({ v: n, k: n }); cur.push({ v: n * n, k: n }); });
    shuffleArr(cur);
    first = null; lock = false;
    var grid = $('#prGrid'); if (!grid) return;
    grid.innerHTML = cur.map(function (c, i) { return '<button class="mem-card" data-i="' + i + '">' + c.v + '</button>'; }).join('');
    $$('.mem-card', grid).forEach(function (b) {
      b.addEventListener('click', function () { tap(parseInt(b.dataset.i, 10), b); });
    });
  }
  function tap(i, btn) {
    if (ended || lock || btn.classList.contains('matched') || btn === first) return;
    btn.classList.add('open');
    if (!first) { first = btn; return; }
    if (cur[parseInt(first.dataset.i, 10)].k === cur[i].k) {
      first.classList.add('matched'); btn.classList.add('matched');
      score++; first = null; blip(); haptic(6);
      var s = $('#prScore'); if (s) s.textContent = score;
      if (document.querySelectorAll('#prGrid .matched').length >= 8) deal();
    } else {
      lock = true;
      var a = first;
      bag.after(function () { a.classList.remove('open'); btn.classList.remove('open'); first = null; lock = false; }, 350);
    }
  }
  function finish() {
    var rank = score >= 12 ? 'снайпер' : score >= 7 ? 'быстро' : 'разомнись';
    gameFinish({
      icon: 'grid', score: score, unit: 'пар', rank: rank,
      stats: '20 секунд',
      share: 'Пары на время: ' + score + ' пар — ' + rank,
      again: begin
    });
  }
  lobby();
}

/* --- hangman --- */
function startHang() {
  var WORDS = ['фокус','отдых','ритм','книга','таймер','облако','ветер','звук','минута','перерыв','помидор','экран','мысль','игра','слово','код','свет','чай','спорт','нота'];
  var word = '', shown = [], tries = 8, ended = false;
  gameCleanup = function () {};
  function lobby() { gameLobby('spell', 'Виселица', 'Отгадай слово по буквам. 8 ошибок.', 'Начать', begin); }
  function begin() {
    word = WORDS[rnd(WORDS.length)];
    shown = []; tries = 8; ended = false;
    render();
  }
  function render() {
    var mask = word.split('').map(function (ch) { return shown.indexOf(ch) >= 0 ? ch : '_'; }).join(' ');
    var letters = 'абвгдежзийклмнопрстуфхцчшщыэюя'.split('');
    var keys = letters.map(function (l) {
      var used = shown.indexOf(l) >= 0;
      var cls = 'g-toggle' + (used ? (word.indexOf(l) >= 0 ? ' on' : ' off') : '');
      return '<button class="' + cls + '" data-l="' + l + '"' + (used ? ' disabled' : '') + '>' + l + '</button>';
    }).join('');
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Ошибки: <b id="hgTries">' + tries + '</b></span><span>8</span></div>' +
        '<div class="word-scramble" id="hgWord">' + mask + '</div>' +
        '<div class="hang-keys" id="hgKeys">' + keys + '</div>' +
      '</div>';
    $$('#hgKeys .g-toggle').forEach(function (b) {
      b.addEventListener('click', function () { pick(b.dataset.l); });
    });
  }
  function pick(l) {
    if (ended || shown.indexOf(l) >= 0) return;
    shown.push(l);
    if (word.indexOf(l) < 0) { tries--; haptic(15); } else { blip(); haptic(5); }
    var won = word.split('').every(function (ch) { return shown.indexOf(ch) >= 0; });
    if (won) { ended = true; finish(true); return; }
    if (tries <= 0) { ended = true; finish(false); return; }
    render();
  }
  function finish(won) {
    var rank = won ? (tries >= 5 ? 'с первой попытки' : 'угадал') : 'слово ушло';
    gameFinish({
      icon: 'spell', score: won ? tries : 0, unit: 'ошибок', rank: rank,
      stats: 'Слово: ' + word,
      share: won ? 'Виселица: угадал «' + word + '» с ' + (8 - tries) + ' ошибками' : 'Виселица: не угадал «' + word + '»',
      again: begin
    });
  }
  lobby();
}

/* --- chimp test --- */
function startChimp() {
  var bag = timerBag(), round = 0, ended = false, next = 1, cells = [];
  gameCleanup = bag.clear;
  function lobby() { gameLobby('calc', 'Числовой шимпанзе', 'Запомни, где лежат числа 1–4, потом нажми их по порядку.', 'Начать', begin); }
  function begin() {
    bag.clear(); ended = false; round = 0; next = 1;
    gameBody.innerHTML =
      '<div class="ord-play">' +
        '<div class="mini-top"><span>Раунд: <b id="chRound">1</b></span><span id="chState">запомни</span></div>' +
        '<div class="ord-grid" id="chGrid"></div>' +
      '</div>';
    startRound();
  }
  function startRound() {
    round++; next = 1;
    var count = Math.min(9, 3 + round);
    cells = shuffleArr([1,2,3,4,5,6,7,8,9].slice(0, count));
    var grid = $('#chGrid'); if (!grid) return;
    grid.innerHTML = cells.map(function (n, i) { return '<button class="ord-cell" data-n="' + n + '">' + n + '</button>'; }).join('');
    var r = $('#chRound'); if (r) r.textContent = round;
    var st = $('#chState'); if (st) st.textContent = 'запомни';
    $$('.ord-cell', grid).forEach(function (b) {
      b.addEventListener('click', function () { tap(parseInt(b.dataset.n, 10), b); });
    });
    bag.after(function () {
      $$('.ord-cell').forEach(function (b) { b.textContent = ''; });
      var s2 = $('#chState'); if (s2) s2.textContent = 'жми по порядку';
    }, 1300);
  }
  function tap(n, btn) {
    if (ended) return;
    if (!n) return;
    if (n === next) {
      btn.textContent = String(n);
      btn.classList.add('done');
      next++; haptic(5); blip();
      if (next > cells.length) {
        if (round >= 5) { ended = true; finish(); } else startRound();
      }
    } else {
      ended = true; bag.clear(); finish();
    }
  }
  function finish() {
    var passed = round - 1;
    var rank = passed >= 4 ? 'шимпанзе' : passed >= 2 ? 'хорошая память' : 'забывчивый';
    gameFinish({
      icon: 'calc', score: passed, unit: 'раундов', rank: rank,
      stats: 'Ошибся — игра окончена',
      share: 'Числовой шимпанзе: прошёл ' + passed + ' раундов',
      again: begin
    });
  }
  lobby();
}

/* --- dodge --- */
function startDodge() {
  var W = 360, H = 480, bag = timerBag(), ended = false, raf = 0, ctx = null, canvas = null;
  var px = 180, py = 420, lives = 3, score = 0, drops = [], spawnAt = 0, frame = 0, keys = {};
  gameCleanup = function () { if (raf) cancelAnimationFrame(raf); document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); };
  function lobby() { gameLobby('route', 'Уворот', 'Веди точку пальцем и уклоняйся от падающих блоков.', 'Начать', begin); }
  function begin() {
    var c = makeCanvas('избегай блоков · двигай пальцем');
    if (!c) return;
    canvas = c.cv; ctx = c.ctx;
    canvas.width = W; canvas.height = H;
    px = W / 2; py = H - 60; lives = 3; score = 0; drops = []; frame = 0; spawnAt = 20; ended = false;
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerdown', move);
    document.addEventListener('keydown', kd);
    document.addEventListener('keyup', ku);
    raf = requestAnimationFrame(loop);
  }
  function move(e) {
    if (!canvas) return;
    var r = canvas.getBoundingClientRect();
    px = (e.clientX - r.left) / Math.max(1, r.width) * W;
    py = (e.clientY - r.top) / Math.max(1, r.height) * H;
  }
  function kd(e) { keys[e.key] = true; }
  function ku(e) { keys[e.key] = false; }
  function loop() {
    if (!gameAlive || ended) return;
    frame++;
    if (keys['ArrowLeft']) px -= 7;
    if (keys['ArrowRight']) px += 7;
    if (keys['ArrowUp']) py -= 7;
    if (keys['ArrowDown']) py += 7;
    px = Math.max(14, Math.min(W - 14, px));
    py = Math.max(14, Math.min(H - 14, py));
    if (frame >= spawnAt) {
      drops.push({ x: 16 + Math.random() * (W - 32), y: -20, w: 24 + Math.random() * 30, h: 14, v: 3 + Math.random() * 2.2 + frame / 600 });
      spawnAt = frame + Math.max(9, 26 - Math.floor(frame / 120));
    }
    for (var i = drops.length - 1; i >= 0; i--) {
      var d = drops[i];
      d.y += d.v;
      if (d.y > H + 30) { drops.splice(i, 1); score++; continue; }
      if (Math.abs(px - (d.x + d.w / 2)) < d.w / 2 + 9 && Math.abs(py - (d.y + d.h / 2)) < d.h / 2 + 9) {
        drops.splice(i, 1); lives--; haptic(15);
        if (lives <= 0) { ended = true; if (raf) cancelAnimationFrame(raf); return finish(); }
      }
    }
    draw();
    raf = requestAnimationFrame(loop);
  }
  function draw() {
    var accent = cssVar('--accent', '#95d600'), strong = cssVar('--strong', '#e9ecef'), danger = cssVar('--danger', '#e06c75'), muted = cssVar('--muted', '#7b8495');
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = danger;
    for (var i = 0; i < drops.length; i++) ctx.fillRect(drops[i].x, drops[i].y, drops[i].w, drops[i].h);
    ctx.beginPath(); ctx.arc(px, py, 11, 0, Math.PI * 2);
    ctx.fillStyle = accent; ctx.fill();
    ctx.fillStyle = muted; ctx.font = '13px monospace';
    ctx.fillText('счёт ' + score, 12, 22);
    ctx.fillText('жизни ' + lives, W - 80, 22);
    ctx.fillStyle = strong;
  }
  function finish() {
    var rank = score >= 60 ? 'неуловимый' : score >= 30 ? 'ловкий' : 'зацепило';
    gameFinish({
      icon: 'route', score: score, unit: 'блоков', rank: rank,
      stats: 'Пропущено блоков: ' + score,
      share: 'Уворот: ' + score + ' блоков — ' + rank,
      again: begin
    });
  }
  lobby();
}

/* --- lights out --- */
var LIGHTS_N = 3;
function startLights() {
  var N = LIGHTS_N, grid = [], ended = false, moves = 0;
  gameCleanup = function () {};
  function lobby() { gameLobby('grid', 'Погаси свет', 'Тап по клетке гасит её и соседей. Сделай всё тёмным.', 'Начать', begin); }
  function begin() {
    grid = []; ended = false; moves = 0;
    for (var i = 0; i < N * N; i++) grid.push(false);
    var seedMoves = 2 * N + rnd(3);
    for (var m = 0; m < seedMoves; m++) toggle(rnd(N * N));
    render();
  }
  function toggle(i) {
    var x = i % N, y = Math.floor(i / N);
    [[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(function (d) {
      var nx = x + d[0], ny = y + d[1];
      if (nx >= 0 && ny >= 0 && nx < N && ny < N) { var k = ny * N + nx; grid[k] = !grid[k]; }
    });
  }
  function render() {
    var cells = '';
    for (var i = 0; i < N * N; i++) cells += '<button class="wh-cell' + (grid[i] ? ' mole' : '') + '" data-i="' + i + '"></button>';
    gameBody.innerHTML = '<div class="wh-play"><div class="mini-top"><span>Свет: <b id="ltOn">0</b></span><span>ходы: <b id="ltMoves">' + moves + '</b></span></div><div class="wh-grid" id="ltGrid" style="grid-template-columns:repeat(' + N + ',1fr)">' + cells + '</div></div>';
    var on = grid.filter(Boolean).length;
    var c = $('#ltOn'); if (c) c.textContent = on;
    $$('#ltGrid .wh-cell').forEach(function (b) {
      b.addEventListener('click', function () {
        if (ended) return;
        moves++;
        toggle(parseInt(b.dataset.i, 10)); haptic(5);
        if (!grid.some(Boolean)) { ended = true; finish(); } else render();
      });
    });
  }
  function finish() {
    gameFinish({
      icon: 'grid', score: ICONS.check, unit: '', rank: 'погасил всё',
      stats: 'Красиво',
      share: 'Погаси свет: собрал поле',
      again: begin
    });
  }
  lobby();
}
function startLights3() { LIGHTS_N = 3; startLights(); }
function startLights4() { LIGHTS_N = 4; startLights(); }
function startLights5() { LIGHTS_N = 5; startLights(); }

/* --- fizzbuzz --- */
function startFizz() {
  var bag = timerBag(), left = 25000, score = 0, ended = false, n = 1;
  gameCleanup = bag.clear;
  function lobby() { gameLobby('calc', 'FizzBuzz', 'Число делится на 3 — «Fizz», на 5 — «Buzz», на оба — «FizzBuzz», иначе само число.', 'Начать', begin); }
  function begin() {
    bag.clear(); ended = false; score = 0; left = 25000; n = 1;
    gameBody.innerHTML =
      '<div class="math-play">' +
        '<div class="mini-top"><span>Счёт: <b id="fzScore">0</b></span><span id="fzTime">25.0 с</span></div>' +
        '<div class="math-expr" id="fzNum">1</div>' +
        '<div class="math-grid" id="fzGrid">' +
          '<button class="math-opt" data-a="n">число</button>' +
          '<button class="math-opt" data-a="f">Fizz</button>' +
          '<button class="math-opt" data-a="b">Buzz</button>' +
          '<button class="math-opt" data-a="fb">FizzBuzz</button>' +
        '</div>' +
      '</div>';
    var num = $('#fzNum'); if (num) num.textContent = n;
    $$('#fzGrid .math-opt').forEach(function (b) { b.addEventListener('click', function () { pick(b.dataset.a); }); });
    bag.every(function () {
      left -= 100;
      var t = $('#fzTime'); if (t) t.textContent = Math.max(0, left / 1000).toFixed(1) + ' с';
      if (left <= 0) { ended = true; bag.clear(); finish(); }
    }, 100);
  }
  function pick(a) {
    if (ended) return;
    var ok = (n % 15 === 0 && a === 'fb') || (n % 3 === 0 && n % 5 !== 0 && a === 'f') || (n % 5 === 0 && n % 3 !== 0 && a === 'b') || (n % 3 !== 0 && n % 5 !== 0 && a === 'n');
    if (ok) { score++; blip(); haptic(5); } else { score = Math.max(0, score - 1); haptic(15); }
    n++;
    var s = $('#fzScore'); if (s) s.textContent = score;
    var num = $('#fzNum'); if (num) num.textContent = n;
  }
  function finish() {
    var rank = score >= 22 ? 'в голове таблица' : score >= 12 ? 'быстро' : 'задумался';
    gameFinish({
      icon: 'calc', score: score, unit: 'очков', rank: rank,
      stats: '25 секунд · ошибка −1',
      share: 'FizzBuzz: ' + score + ' очков — ' + rank,
      again: begin
    });
  }
  lobby();
}

/* --- echo typing --- */
function startEcho() {
  var bag = timerBag(), left = 25000, score = 0, ended = false, target = '', typed = '';
  var WORDS = ['фокус','отдых','ритм','книга','таймер','облако','ветер','звук','минута','перерыв','помидор','экран','мысль','слово','код','свет','чай','нота','игра','блог'];
  gameCleanup = bag.clear;
  function lobby() { gameLobby('spell', 'Слепая клавиатура', 'Набирай слово на скорость. 25 секунд.', 'Начать', begin); }
  function begin() {
    bag.clear(); ended = false; score = 0; left = 25000; typed = '';
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Счёт: <b id="ecScore">0</b></span><span id="ecTime">25.0 с</span></div>' +
        '<div class="word-scramble" id="ecWord">—</div>' +
        '<div class="word-hint" id="ecTyped">печатай</div>' +
        '<input class="g-input" id="ecInput" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="слово">' +
      '</div>';
    next();
    var inp = $('#ecInput');
    if (inp) {
      inp.addEventListener('input', function () {
        var v = inp.value.toLowerCase();
        var t = $('#ecTyped'); if (t) t.textContent = v || 'печатай';
        if (v === target) { score++; blip(); haptic(6); var s = $('#ecScore'); if (s) s.textContent = score; next(); }
      });
      inp.focus();
    }
    bag.every(function () {
      left -= 100;
      var t = $('#ecTime'); if (t) t.textContent = Math.max(0, left / 1000).toFixed(1) + ' с';
      if (left <= 0) { ended = true; bag.clear(); finish(); }
    }, 100);
  }
  function next() {
    var prev = target;
    do { target = WORDS[rnd(WORDS.length)]; } while (target === prev);
    typed = '';
    var w = $('#ecWord'); if (w) w.textContent = target.toUpperCase();
    var i = $('#ecInput'); if (i) { i.value = ''; i.focus(); }
    var t = $('#ecTyped'); if (t) t.textContent = 'печатай';
  }
  function finish() {
    var rank = score >= 8 ? 'машинистка' : score >= 4 ? 'быстро печатаешь' : 'разомнись';
    gameFinish({
      icon: 'spell', score: score, unit: 'слов', rank: rank,
      stats: '25 секунд',
      share: 'Слепая клавиатура: ' + score + ' слов за 25 секунд — ' + rank,
      again: begin
    });
  }
  lobby();
}

/* --- fall catcher --- */
function startFall() {
  var W = 360, H = 480, bag = timerBag(), ended = false, raf = 0, ctx = null, canvas = null;
  var bx = 180, items = [], score = 0, misses = 0, frame = 0, keys = {};
  gameCleanup = function () { if (raf) cancelAnimationFrame(raf); document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); };
  function lobby() { gameLobby('flight', 'Ловец', 'Лови лаймовые квадраты, избегай красных. 5 промахов.', 'Начать', begin); }
  function begin() {
    var c = makeCanvas('лови лаймные · избегай красных');
    if (!c) return;
    canvas = c.cv; ctx = c.ctx;
    canvas.width = W; canvas.height = H;
    bx = W / 2; items = []; score = 0; misses = 0; frame = 0; ended = false;
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerdown', move);
    document.addEventListener('keydown', kd);
    document.addEventListener('keyup', ku);
    raf = requestAnimationFrame(loop);
  }
  function move(e) {
    if (!canvas) return;
    var r = canvas.getBoundingClientRect();
    bx = (e.clientX - r.left) / Math.max(1, r.width) * W;
  }
  function kd(e) { keys[e.key] = true; }
  function ku(e) { keys[e.key] = false; }
  function loop() {
    if (!gameAlive || ended) return;
    frame++;
    if (keys['ArrowLeft']) bx -= 7;
    if (keys['ArrowRight']) bx += 7;
    bx = Math.max(34, Math.min(W - 34, bx));
    if (frame % 34 === 0) items.push({ x: 16 + Math.random() * (W - 32), y: -16, bad: Math.random() < 0.28, v: 3.4 + frame / 900 });
    for (var i = items.length - 1; i >= 0; i--) {
      var it = items[i];
      it.y += it.v;
      if (it.y > H - 46 && it.y < H - 14 && Math.abs(it.x - bx) < 40) {
        items.splice(i, 1);
        if (it.bad) { misses++; haptic(15); } else { score++; haptic(5); }
        continue;
      }
      if (it.y > H + 20) {
        items.splice(i, 1);
        if (!it.bad) misses++;
        if (misses >= 5) { ended = true; if (raf) cancelAnimationFrame(raf); return finish(); }
      }
    }
    draw();
    raf = requestAnimationFrame(loop);
  }
  function draw() {
    var accent = cssVar('--accent', '#95d600'), strong = cssVar('--strong', '#e9ecef'), danger = cssVar('--danger', '#e06c75'), muted = cssVar('--muted', '#7b8495');
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < items.length; i++) {
      ctx.fillStyle = items[i].bad ? danger : accent;
      ctx.fillRect(items[i].x - 9, items[i].y - 9, 18, 18);
    }
    ctx.fillStyle = strong;
    ctx.fillRect(bx - 34, H - 40, 68, 12);
    ctx.fillStyle = muted; ctx.font = '13px monospace';
    ctx.fillText('счёт ' + score, 12, 22);
    ctx.fillText('промахи ' + misses + '/5', W - 110, 22);
  }
  function finish() {
    var rank = score >= 40 ? 'ловец' : score >= 20 ? 'неплохо' : 'мимо';
    gameFinish({
      icon: 'flight', score: score, unit: 'поймано', rank: rank,
      stats: 'Промахов: ' + misses,
      share: 'Ловец: ' + score + ' пойманных — ' + rank,
      again: begin
    });
  }
  lobby();
}


/* --- tower of hanoi --- */
var TOWER_N = 4;
function startTower() {
  var bag = timerBag(), pegs = [], held = null, moves = 0, begun = 0, ended = false;
  gameCleanup = bag.clear;
  function lobby() { gameLobby('layers', 'Ханойская башня', 'Переложи башню на правый колышек. Тап — взять диск, тап по колышку — положить. Большой нельзя на маленький.', 'Начать', begin); }
  function begin() {
    bag.clear(); ended = false; moves = 0; held = null; begun = Date.now();
    pegs = [[], [], []];
    for (var dd = TOWER_N; dd >= 1; dd--) pegs[0].push(dd);
    render();
    bag.every(function () {
      var t = $('#twTime'); if (t) t.textContent = ((Date.now() - begun) / 1000).toFixed(1) + ' с';
    }, 100);
  }
  function render() {
    var html = pegs.map(function (p, pi) {
      var discs = p.map(function (d) {
        var h = held && held.peg === pi && held.disc === d ? ' held' : '';
        return '<div class="hanoi-disc d' + d + h + '" style="width:' + (18 + d * (72 / TOWER_N)) + '%"></div>';
      }).join('');
      return '<button class="hanoi-peg' + (held && held.peg === pi ? ' sel' : '') + '" data-peg="' + pi + '" aria-label="колышек ' + (pi + 1) + '">' + discs + '</button>';
    }).join('');
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Ходы: <b id="twMoves">' + moves + '</b></span><span id="twTime">0.0 с</span></div>' +
        '<div class="hanoi">' + html + '</div>' +
        '<div class="word-hint">тап — взять / положить</div>' +
      '</div>';
    $$('.hanoi-peg').forEach(function (b) {
      b.addEventListener('click', function () { tapPeg(parseInt(b.dataset.peg, 10)); });
    });
  }
  function tapPeg(pi) {
    if (ended) return;
    if (!held) {
      if (!pegs[pi].length) return;
      held = { peg: pi, disc: pegs[pi][pegs[pi].length - 1] };
      haptic(4); render(); return;
    }
    if (held.peg === pi) { held = null; render(); return; }
    var top = pegs[pi].length ? pegs[pi][pegs[pi].length - 1] : 99;
    if (held.disc > top) { haptic(15); toast('Большой диск нельзя на маленький'); return; }
    pegs[held.peg].pop();
    pegs[pi].push(held.disc);
    held = null; moves++; haptic(6); blip();
    if (pegs[2].length === TOWER_N) { ended = true; bag.clear(); return finish(); }
    render();
  }
  function finish() {
    var ms = Date.now() - begun;
    var opt = Math.pow(2, TOWER_N) - 1;
    var rank = moves <= opt ? 'оптимально' : moves <= opt * 2 ? 'аккуратно' : 'добрался';
    gameFinish({
      icon: 'layers', score: moves, unit: 'ходов', rank: rank,
      stats: 'Время: ' + (ms / 1000).toFixed(1) + ' с',
      share: 'Ханойская башня: ' + moves + ' ходов за ' + (ms / 1000).toFixed(1) + ' с — ' + rank,
      again: begin
    });
  }
  lobby();
}
function startTower3() { TOWER_N = 3; startTower(); }
function startTower4() { TOWER_N = 4; startTower(); }
function startTower5() { TOWER_N = 5; startTower(); }
function startTower6() { TOWER_N = 6; startTower(); }

/* --- sudoku 6x6 --- */
function startSudoku() {
  var bag = timerBag(), sol = [], board = [], sel = -1, mistakes = 0, begun = 0, ended = false;
  gameCleanup = bag.clear;
  function lobby() { gameLobby('grid', 'Судоку 6×6', 'Цифры 1–6 без повторов в строках, столбцах и блоках 2×3.', 'Начать', begin); }
  function begin() {
    bag.clear(); ended = false; mistakes = 0; sel = -1; begun = Date.now();
    sol = [1,2,3,4,5,6, 4,5,6,1,2,3, 2,3,1,5,6,4, 5,6,4,2,3,1, 3,1,2,6,4,5, 6,4,5,3,1,2];
    board = sol.slice();
    var idxs = shuffleArr([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35]);
    for (var k = 0; k < 14; k++) board[idxs[k]] = 0;
    render();
    bag.every(function () {
      var t = $('#sdTime'); if (t) t.textContent = ((Date.now() - begun) / 1000).toFixed(1) + ' с';
    }, 100);
  }
  function render() {
    var cells = '';
    for (var i = 0; i < 36; i++) {
      var given = sol[i] === board[i] && board[i] !== 0 && isGiven(i);
      var cls = 'board-cell' + (i === sel ? ' sudoku-sel' : '') + (given ? ' sudoku-given' : '');
      cells += '<button class="' + cls + '" data-i="' + i + '">' + (board[i] || '') + '</button>';
    }
    var keys = '';
    for (var n = 1; n <= 6; n++) keys += '<button class="key-btn" data-n="' + n + '">' + n + '</button>';
    keys += '<button class="key-btn erase" data-n="0">стереть</button>';
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Ошибки: <b id="sdErr">' + mistakes + '</b></span><span id="sdTime">0.0 с</span></div>' +
        '<div class="board-grid" id="sdGrid" style="grid-template-columns:repeat(6,1fr)">' + cells + '</div>' +
        '<div class="keypad">' + keys + '</div>' +
        '<div class="word-hint">выбери клетку, потом цифру</div>' +
      '</div>';
    $$('#sdGrid .board-cell').forEach(function (b) {
      b.addEventListener('click', function () {
        var i = parseInt(b.dataset.i, 10);
        if (isGiven(i)) return;
        sel = i; render();
      });
    });
    $$('#sdTime, .key-btn').forEach(function () {});
    $$('.keypad .key-btn').forEach(function (b) {
      b.addEventListener('click', function () { put(parseInt(b.dataset.n, 10)); });
    });
  }
  function isGiven(i) { return givenAt[i]; }
  var givenAt = [];
  function put(n) {
    if (ended || sel < 0) return;
    board[sel] = n;
    if (n !== 0 && n !== sol[sel]) { mistakes++; haptic(15); var e = $('#sdErr'); if (e) e.textContent = mistakes; }
    else if (n !== 0) { haptic(5); blip(); }
    render();
    var won = true;
    for (var i = 0; i < 36; i++) if (board[i] !== sol[i]) { won = false; break; }
    if (won) { ended = true; bag.clear(); finish(); }
  }
  function finish() {
    var ms = Date.now() - begun;
    var rank = mistakes === 0 ? 'без ошибок' : mistakes <= 2 ? 'аккуратно' : 'добрался';
    gameFinish({
      icon: 'grid', score: mistakes, unit: 'ошибок', rank: rank,
      stats: 'Время: ' + (ms / 1000).toFixed(1) + ' с',
      share: 'Судоку 6×6: решено с ' + mistakes + ' ошибками за ' + (ms / 1000).toFixed(1) + ' с',
      again: begin
    });
  }
  // capture givens in begin wrapper: rebuild givenAt there
  var origBegin = begin;
  begin = function () {
    origBegin();
    givenAt = [];
    for (var i = 0; i < 36; i++) givenAt[i] = board[i] !== 0;
    render();
  };
  lobby();
}

/* --- reversi --- */
function startReversi() {
  var bag = timerBag(), board = [], over = false;
  var DIRS = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  gameCleanup = bag.clear;
  function lobby() { gameLobby('reversi', 'Реверси', 'Ставь диски так, чтобы окружить диски соперника. Твои — лаймовые.', 'Начать', begin); }
  function begin() {
    bag.clear(); over = false;
    board = new Array(64).fill(0);
    board[27] = 2; board[28] = 1; board[35] = 1; board[36] = 2;
    render();
  }
  function flips(b, idx, p) {
    var x = idx % 8, y = Math.floor(idx / 8), all = [];
    for (var d = 0; d < DIRS.length; d++) {
      var dx = DIRS[d][0], dy = DIRS[d][1], nx = x + dx, ny = y + dy, line = [];
      while (nx >= 0 && ny >= 0 && nx < 8 && ny < 8 && b[ny * 8 + nx] === 3 - p) { line.push(ny * 8 + nx); nx += dx; ny += dy; }
      if (line.length && nx >= 0 && ny >= 0 && nx < 8 && ny < 8 && b[ny * 8 + nx] === p) all = all.concat(line);
    }
    return all;
  }
  function legal(b, p) {
    var ms = [];
    for (var i = 0; i < 64; i++) if (!b[i] && flips(b, i, p).length) ms.push(i);
    return ms;
  }
  function render() {
    var mine = legal(board, 1);
    var cells = '';
    for (var i = 0; i < 64; i++) {
      var inner = board[i] === 1 ? '<span class="disc x"></span>' : board[i] === 2 ? '<span class="disc o"></span>' : mine.indexOf(i) >= 0 ? '<span class="hint-dot"></span>' : '';
      cells += '<button class="board-cell" data-i="' + i + '">' + inner + '</button>';
    }
    var s1 = board.filter(function (v) { return v === 1; }).length;
    var s2 = board.filter(function (v) { return v === 2; }).length;
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Ты: <b>' + s1 + '</b></span><span>ИИ: <b>' + s2 + '</b></span></div>' +
        '<div class="board-grid" id="rvGrid" style="grid-template-columns:repeat(8,1fr)">' + cells + '</div>' +
      '</div>';
    $$('#rvGrid .board-cell').forEach(function (b) {
      b.addEventListener('click', function () { place(parseInt(b.dataset.i, 10)); });
    });
  }
  function apply(b, idx, p) {
    var f = flips(b, idx, p);
    b[idx] = p;
    f.forEach(function (i) { b[i] = p; });
  }
  function place(i) {
    if (over || board[i] || !flips(board, i, 1).length) return;
    apply(board, i, 1); haptic(5);
    if (!legal(board, 2).length && !legal(board, 1).length) return end();
    if (!legal(board, 2).length) { render(); return; }
    bag.after(aiMove, 380);
    render();
  }
  function aiMove() {
    if (over) return;
    var ms = legal(board, 2);
    if (!ms.length) { render(); return; }
    var best = -1, bestN = -1;
    ms.forEach(function (i) {
      var copy = board.slice();
      apply(copy, i, 2);
      var n = copy.filter(function (v) { return v === 2; }).length - copy.filter(function (v) { return v === 1; }).length;
      if (n > bestN || (n === bestN && Math.random() < 0.4)) { bestN = n; best = i; }
    });
    apply(board, best, 2); haptic(4);
    if (!legal(board, 1).length && legal(board, 2).length) {
      bag.after(aiMove, 380);
    }
    if (!legal(board, 1).length && !legal(board, 2).length) return end();
    render();
  }
  function end() {
    over = true; bag.clear();
    var s1 = board.filter(function (v) { return v === 1; }).length;
    var s2 = board.filter(function (v) { return v === 2; }).length;
    var won = s1 > s2;
    gameFinish({
      icon: 'reversi', score: s1 + ':' + s2, unit: '', rank: won ? 'победа' : s1 === s2 ? 'ничья' : 'поражение',
      stats: 'Твои диски: ' + s1 + ' · ИИ: ' + s2,
      share: 'Реверси: ' + s1 + ':' + s2 + (won ? ' — победил' : ''),
      again: begin
    });
  }
  lobby();
}

/* --- gomoku --- */
var GOMOKU_AI = 'smart';
function startGomoku() {
  var bag = timerBag(), board = [], over = false, N = 9;
  gameCleanup = bag.clear;
  function lobby() { gameLobby('aim', 'Пять в ряд', 'Собери 5 своих в линию раньше соперника. Твои — лаймовые.', 'Начать', begin); }
  function begin() {
    bag.clear(); over = false;
    board = new Array(N * N).fill(0);
    render();
  }
  function winAt(b, idx, p) {
    var x = idx % N, y = Math.floor(idx / N);
    var dirs = [[1,0],[0,1],[1,1],[1,-1]];
    for (var d = 0; d < dirs.length; d++) {
      var dx = dirs[d][0], dy = dirs[d][1], c = 1;
      for (var s = 1; s < 5; s++) { var nx = x + dx * s, ny = y + dy * s; if (nx < 0 || ny < 0 || nx >= N || ny >= N || b[ny * N + nx] !== p) break; c++; }
      for (var s2 = 1; s2 < 5; s2++) { var mx = x - dx * s2, my = y - dy * s2; if (mx < 0 || my < 0 || mx >= N || my >= N || b[my * N + mx] !== p) break; c++; }
      if (c >= 5) return true;
    }
    return false;
  }
  function scoreCell(b, idx, p) {
    var x = idx % N, y = Math.floor(idx / N), dirs = [[1,0],[0,1],[1,1],[1,-1]], total = 0;
    for (var d = 0; d < dirs.length; d++) {
      var dx = dirs[d][0], dy = dirs[d][1], open = 0, cnt = 1;
      var nx = x + dx, ny = y + dy;
      while (nx >= 0 && ny >= 0 && nx < N && ny < N && b[ny * N + nx] === p) { cnt++; nx += dx; ny += dy; }
      if (nx >= 0 && ny >= 0 && nx < N && ny < N && !b[ny * N + nx]) open++;
      nx = x - dx; ny = y - dy;
      while (nx >= 0 && ny >= 0 && nx < N && ny < N && b[ny * N + nx] === p) { cnt++; nx -= dx; ny -= dy; }
      if (nx >= 0 && ny >= 0 && nx < N && ny < N && !b[ny * N + nx]) open++;
      total += cnt * cnt * (1 + open);
    }
    var cx = Math.abs(x - (N - 1) / 2), cy = Math.abs(y - (N - 1) / 2);
    return total + Math.max(0, 8 - (cx + cy));
  }
  function render() {
    var cells = '';
    for (var i = 0; i < N * N; i++) {
      var inner = board[i] === 1 ? '<span class="disc x"></span>' : board[i] === 2 ? '<span class="disc o"></span>' : '';
      cells += '<button class="board-cell" data-i="' + i + '">' + inner + '</button>';
    }
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Ты: <b>×</b></span><span>ИИ: <b>○</b></span></div>' +
        '<div class="board-grid" id="gmGrid" style="grid-template-columns:repeat(' + N + ',1fr)">' + cells + '</div>' +
      '</div>';
    $$('#gmGrid .board-cell').forEach(function (b) {
      b.addEventListener('click', function () { place(parseInt(b.dataset.i, 10)); });
    });
  }
  function place(i) {
    if (over || board[i]) return;
    board[i] = 1; haptic(5);
    if (winAt(board, i, 1)) return end(true);
    render();
    if (!board.includes(0)) return end(null);
    bag.after(aiMove, 350);
  }
  function aiMove() {
    if (over) return;
    if (GOMOKU_AI === 'easy') {
      var empt = [];
      for (var ei = 0; ei < N * N; ei++) if (!board[ei]) empt.push(ei);
      if (!empt.length) return;
      var pick0 = empt[rnd(empt.length)];
      board[pick0] = 2; haptic(4);
      if (winAt(board, pick0, 2)) return end(false);
      if (!board.includes(0)) return end(null);
      render();
      return;
    }
    var best = -1, bestScore = -1;
    for (var i = 0; i < N * N; i++) {
      if (board[i]) continue;
      var s = scoreCell(board, i, 2) * 1.2 + scoreCell(board, i, 1);
      if (winAt(board.slice(0, i).concat([2], board.slice(i + 1)), i, 2)) s += 100000;
      var copy = board.slice(); copy[i] = 1;
      if (winAt(copy, i, 1)) s += 90000;
      if (s > bestScore) { bestScore = s; best = i; }
    }
    if (best < 0) return;
    board[best] = 2; haptic(4);
    if (winAt(board, best, 2)) return end(false);
    if (!board.includes(0)) return end(null);
    render();
  }
  function end(won) {
    over = true; bag.clear();
    gameFinish({
      icon: 'aim', score: won === true ? '×' : won === false ? '○' : '=', unit: '',
      rank: won === true ? 'пять в ряд' : won === false ? 'поражение' : 'ничья',
      stats: 'Поле 9×9',
      share: won === true ? 'Гомоку: собрал 5 в ряд' : 'Гомоку: ' + (won === false ? 'проиграл ИИ' : 'ничья'),
      again: begin
    });
  }
  lobby();
}

function startGomokuSmart() { GOMOKU_AI = 'smart'; startGomoku(); }
function startGomokuEasy() { GOMOKU_AI = 'easy'; startGomoku(); }

/* --- connect four --- */
function startConnect() {
  var bag = timerBag(), board = [], over = false, C = 7, R = 6;
  gameCleanup = bag.clear;
  function lobby() { gameLobby('aim', 'Четыре в ряд', 'Бросай диски в колонки и собери 4 по диагонали, вертикали или горизонтали.', 'Начать', begin); }
  function begin() {
    bag.clear(); over = false;
    board = new Array(C * R).fill(0);
    render();
  }
  function drop(b, c, p) {
    for (var r = R - 1; r >= 0; r--) if (!b[r * C + c]) { b[r * C + c] = p; return r * C + c; }
    return -1;
  }
  function winFrom(b, idx, p) {
    var x = idx % C, y = Math.floor(idx / C), dirs = [[1,0],[0,1],[1,1],[1,-1]];
    for (var d = 0; d < dirs.length; d++) {
      var dx = dirs[d][0], dy = dirs[d][1], cnt = 1;
      for (var s = 1; s < 4; s++) { var nx = x + dx * s, ny = y + dy * s; if (nx < 0 || ny < 0 || nx >= C || ny >= R || b[ny * C + nx] !== p) break; cnt++; }
      for (var s2 = 1; s2 < 4; s2++) { var mx = x - dx * s2, my = y - dy * s2; if (mx < 0 || my < 0 || mx >= C || my >= R || b[my * C + mx] !== p) break; cnt++; }
      if (cnt >= 4) return true;
    }
    return false;
  }
  function render() {
    var cells = '';
    for (var i = 0; i < C * R; i++) {
      var inner = board[i] === 1 ? '<span class="disc x"></span>' : board[i] === 2 ? '<span class="disc o"></span>' : '';
      cells += '<button class="board-cell" data-i="' + i + '">' + inner + '</button>';
    }
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Ты: <b>×</b></span><span>ИИ: <b>○</b></span></div>' +
        '<div class="board-grid" id="cnGrid" style="grid-template-columns:repeat(' + C + ',1fr)">' + cells + '</div>' +
        '<div class="word-hint">тапни по колонке</div>' +
      '</div>';
    $$('#cnGrid .board-cell').forEach(function (b) {
      b.addEventListener('click', function () { place(parseInt(b.dataset.i, 10) % C); });
    });
  }
  function place(c) {
    if (over) return;
    var idx = drop(board, c, 1);
    if (idx < 0) return;
    haptic(5);
    if (winFrom(board, idx, 1)) return end(true);
    if (!board.includes(0)) return end(null);
    render();
    bag.after(aiMove, 380);
  }
  function aiMove() {
    if (over) return;
    var order = [3,2,4,1,5,0,6], pick = -1, idx = -1, r, t;
    for (var k = 0; k < order.length && pick < 0; k++) {
      t = board.slice(); r = drop(t, order[k], 2);
      if (r >= 0 && winFrom(t, r, 2)) { pick = order[k]; idx = r; }
    }
    if (pick < 0) {
      for (var k2 = 0; k2 < order.length && pick < 0; k2++) {
        t = board.slice(); r = drop(t, order[k2], 1);
        if (r >= 0 && winFrom(t, r, 1)) { pick = order[k2]; }
      }
    }
    if (pick < 0) {
      for (var k3 = 0; k3 < order.length; k3++) { if (!board[order[k3]]) { pick = order[k3]; break; } }
    }
    if (pick < 0) pick = order[rnd(order.length)];
    idx = drop(board, pick, 2);
    if (idx < 0) return;
    haptic(4);
    if (winFrom(board, idx, 2)) return end(false);
    if (!board.includes(0)) return end(null);
    render();
  }
  function end(won) {
    over = true; bag.clear();
    gameFinish({
      icon: 'aim', score: won === true ? '×' : won === false ? '○' : '=', unit: '',
      rank: won === true ? 'победа' : won === false ? 'поражение' : 'ничья',
      stats: 'Поле 7×6',
      share: won === true ? 'Четыре в ряд: обыграл ИИ' : 'Четыре в ряд: ' + (won === false ? 'проиграл ИИ' : 'ничья'),
      again: begin
    });
  }
  lobby();
}


/* --- mancala --- */
function startMancala() {
  var bag = timerBag(), pits = [], over = false, busy = false;
  gameCleanup = bag.clear;
  function lobby() { gameLobby('eco', 'Манкала', 'Сей по кругу против часовой стрелки. Последний в свой магазин — ход ещё раз. Твои лунки снизу.', 'Начать', begin); }
  function begin() {
    bag.clear(); over = false; busy = false;
    pits = [4,4,4,4,4,4, 0, 4,4,4,4,4,4, 0];
    render(-1);
  }
  function render(last) {
    var top = '';
    for (var i = 12; i >= 7; i--) top += '<button class="pit ai' + (i === last ? ' last' : '') + '" disabled>' + pits[i] + '</button>';
    var bot = '';
    for (var j = 0; j <= 5; j++) bot += '<button class="pit mine' + (j === last ? ' last' : '') + '" data-i="' + j + '"' + (pits[j] ? '' : ' disabled') + '>' + pits[j] + '<small>лунка</small></button>';
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Ты: <b>' + pits[6] + '</b></span><span>ИИ: <b>' + pits[13] + '</b></span></div>' +
        '<div class="mancala">' +
          '<div class="store">' + pits[13] + '<small>ИИ</small></div>' +
          '<div><div class="pits">' + top + '</div><div class="pits" style="margin-top:6px">' + bot + '</div></div>' +
          '<div class="store">' + pits[6] + '<small>ты</small></div>' +
        '</div>' +
        '<div class="word-hint">тапни свою лунку</div>' +
      '</div>';
    var grid = $('#gameBody .pits:last-child') || document.querySelectorAll('.pits')[1];
    $$('.pit.mine').forEach(function (b) {
      if (!b.disabled) b.addEventListener('click', function () { playerMove(parseInt(b.dataset.i, 10)); });
    });
  }
  function sow(pitsArr, start) {
    var seeds = pitsArr[start];
    pitsArr[start] = 0;
    var idx = start, last = -1;
    var isPlayer = start < 6;
    while (seeds > 0) {
      idx = (idx + 1) % 14;
      if (isPlayer && idx === 13) continue;
      if (!isPlayer && idx === 6) continue;
      pitsArr[idx]++; seeds--; last = idx;
    }
    var extra = (isPlayer && last === 6) || (!isPlayer && last === 13);
    if (last >= 0 && last < 6 && pitsArr[last] === 1) {
      var opp = 12 - last;
      pitsArr[6] += pitsArr[opp] + 1;
      pitsArr[opp] = 0; pitsArr[last] = 0;
    }
    if (!isPlayer && last >= 7 && last <= 12 && pitsArr[last] === 1) {
      var opp2 = 12 - last;
      pitsArr[13] += pitsArr[opp2] + 1;
      pitsArr[opp2] = 0; pitsArr[last] = 0;
    }
    return { last: last, extra: extra };
  }
  function sideEmpty(p) {
    for (var i = p === 1 ? 0 : 7; i < (p === 1 ? 6 : 13); i++) if (pits[i]) return false;
    return true;
  }
  function finishAll() {
    for (var i = 0; i < 6; i++) { pits[6] += pits[i]; pits[i] = 0; }
    for (var j = 7; j < 13; j++) { pits[13] += pits[j]; pits[j] = 0; }
  }
  function playerMove(i) {
    if (over || busy || !pits[i]) return;
    busy = true;
    var r = sow(pits, i);
    haptic(5);
    if (sideEmpty(1) || sideEmpty(2)) { over = true; return end(); }
    render(r.last);
    if (r.extra) { busy = false; toast('Ещё ход'); return; }
    bag.after(aiTurn, 550);
  }
  function aiTurn() {
    if (over) return;
    var best = -1, bestScore = -1;
    for (var i = 7; i <= 12; i++) {
      if (!pits[i]) continue;
      var copy = pits.slice();
      var r = sow(copy, i);
      var sc = copy[13] * 3 - copy[6];
      if (copy[13] > pits[13]) sc += 2;
      if (sc > bestScore) { bestScore = sc; best = i; }
    }
    if (best < 0) { over = true; return end(); }
    var last = sow(pits, best);
    haptic(4);
    if (sideEmpty(1) || sideEmpty(2)) { over = true; return end(); }
    render(last.last);
    if (last.extra) {
      bag.after(function () {
        if (over) return;
        aiTurn();
      }, 550);
      return;
    }
    busy = false;
  }
  function sowReliably(arr, start) { return sow(arr, start); }
  function end() {
    finishAll(); busy = false;
    var win = pits[6] > pits[13];
    gameFinish({
      icon: 'eco', score: pits[6] + ':' + pits[13], unit: '', rank: win ? 'победа' : pits[6] === pits[13] ? 'ничья' : 'поражение',
      stats: 'Твой магазин: ' + pits[6] + ' · ИИ: ' + pits[13],
      share: 'Манкала: ' + pits[6] + ':' + pits[13] + (win ? ' — победил' : ''),
      again: begin
    });
  }
  lobby();
}

/* --- nim --- */
function startNim() {
  var bag = timerBag(), piles = [], sel = -1, over = false, busy = false;
  gameCleanup = bag.clear;
  function lobby() { gameLobby('terrain', 'Ним', 'Забирай фишки из одной кучки. Кто забрал последнюю — выиграл.', 'Начать', begin); }
  function begin() {
    bag.clear(); over = false; busy = false; sel = -1;
    piles = [3, 5, 7];
    render();
  }
  function render() {
    var html = piles.map(function (p, i) {
      var toks = '';
      for (var k = 0; k < p; k++) toks += '<span class="nim-token"></span>';
      if (!toks) toks = '<span style="color:var(--muted);font-family:var(--mono);font-size:12px">пусто</span>';
      return '<div class="nim-pile"><button class="g-tonal" data-p="' + i + '" style="height:48px;min-width:56px;padding:0 10px" ' + (p && sel === i ? 'style2' : '') + '>кучка ' + (i + 1) + '</button><div class="nim-tokens' + (p ? '' : ' dead') + '">' + toks + '</div><span style="font-family:var(--mono);color:var(--muted)">' + p + '</span></div>';
    }).join('');
    var take = '';
    if (sel >= 0 && piles[sel] > 0) {
      take = '<div class="dpad-row" style="margin-top:10px">';
      for (var n = 1; n <= piles[sel]; n++) take += '<button class="g-tonal" data-take="' + n + '" style="min-width:48px">−' + n + '</button>';
      take += '</div>';
    }
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Ход: <b id="nimTurn">ты</b></span><span>' + piles.reduce(function (a, b) { return a + b; }, 0) + ' фишек</span></div>' +
        html + take +
        '<div class="word-hint">выбери кучку, потом сколько забрать</div>' +
      '</div>';
    $$('[data-p]').forEach(function (b) {
      b.addEventListener('click', function () { sel = parseInt(b.dataset.p, 10); render(); });
    });
    $$('[data-take]').forEach(function (b) {
      b.addEventListener('click', function () { takeNum(parseInt(b.dataset.take, 10)); });
    });
  }
  function takeNum(n) {
    if (over || busy || sel < 0) return;
    piles[sel] -= n; sel = -1; haptic(6);
    if (piles.every(function (p) { return p === 0; })) { over = true; return end(true); }
    busy = true; render();
    var t = $('#nimTurn'); if (t) t.textContent = 'ИИ';
    bag.after(aiMove, 600);
  }
  function aiMove() {
    if (over) return;
    var xorsum = piles[0] ^ piles[1] ^ piles[2];
    var move = null;
    for (var i = 0; i < 3 && !move; i++) {
      var target = piles[i] ^ xorsum;
      if (target < piles[i]) move = { pile: i, take: piles[i] - target };
    }
    if (!move) {
      var opts = [];
      piles.forEach(function (p, i) { if (p) opts.push(i); });
      var pi = opts[rnd(opts.length)];
      move = { pile: pi, take: 1 + rnd(piles[pi]) };
    }
    piles[move.pile] -= move.take;
    busy = false; haptic(4);
    if (piles.every(function (p) { return p === 0; })) { over = true; return end(false); }
    render();
    var t = $('#nimTurn'); if (t) t.textContent = 'ты';
  }
  function end(won) {
    gameFinish({
      icon: 'terrain', score: won ? 'ты' : 'ИИ', unit: '', rank: won ? 'победа' : 'поражение',
      stats: 'Кто забрал последнюю фишку — проиграл',
      share: won ? 'Ним: выиграл у ИИ' : 'Ним: ИИ выиграл',
      again: begin
    });
  }
  lobby();
}

/* --- battleship --- */
function startBattleship() {
  var bag = timerBag(), N = 6, FLEET = [3,2,2,1,1], myShips = [], enShips = [], myShots = [], enShots = [], myHits = {}, enHits = {}, over = false, aiTargets = [];
  gameCleanup = bag.clear;
  function lobby() { gameLobby('boat', 'Морской бой', 'Расставь флот и стреляй. Топи все корабли соперника первым.', 'Начать', begin); }
  function placeFleet() {
    var ships = [], used = {};
    for (var k = 0; k < FLEET.length; k++) {
      var len = FLEET[k], placed = false, guard = 0;
      while (!placed && guard++ < 300) {
        var horiz = Math.random() < 0.5;
        var x = horiz ? rnd(N - len + 1) : rnd(N);
        var y = horiz ? rnd(N) : rnd(N - len + 1);
        var ok = true, cells = [];
        for (var s = 0; s < len; s++) {
          var cx = horiz ? x + s : x, cy = horiz ? y : y + s;
          var idx = cy * N + cx;
          if (used[idx]) { ok = false; break; }
          cells.push(idx);
        }
        if (!ok) continue;
        cells.forEach(function (i) { used[i] = true; });
        ships.push(cells); placed = true;
      }
    }
    return ships;
  }
  function padShipCells(ships) {
    return ships;
  }
  function begin() {
    bag.clear(); over = false; myShots = []; enShots = []; myHits = {}; enHits = {}; aiTargets = [];
    myShips = placeFleet();
    enShips = placeFleet();
    renderReady();
  }
  function renderReady() {
    var cell = function (i, mine) {
      var ship = mine ? myShips.some(function (s) { return s.indexOf(i) >= 0; }) : false;
      return '<button class="board-cell bs-cell' + (ship ? ' ship' : '') + '" disabled>' + (ship ? '▮' : '') + '</button>';
    };
    var mine = '', enemy = '';
    for (var i = 0; i < N * N; i++) { mine += cell(i, true); enemy += '<button class="board-cell" disabled></button>'; }
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="word-hint">Твой флот расставлен. Жми «К бою».</div>' +
        '<div class="mini-top"><span>Ты</span><span>враг</span></div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;width:100%;max-width:480px">' +
          '<div class="bs-grid" style="width:100%" >' + mine + '</div>' +
          '<div class="bs-grid" style="width:100%">' + enemy + '</div>' +
        '</div>' +
        '<div class="dpad-row"><button class="g-tonal" id="bsNew">Расставить заново</button><button class="g-btn" id="bsGo">К бою</button></div>' +
      '</div>';
    $('#bsNew').onclick = function () { myShips = placeFleet(); renderReady(); };
    $('#bsGo').onclick = battle;
  }
  function battle() {
    bag.clear();
    renderBattle();
  }
  function renderBattle() {
    var mc = '', ec = '';
    for (var i = 0; i < N * N; i++) {
      var inMy = myShips.some(function (s) { return s.indexOf(i) >= 0; });
      var hit = enHits[i];
      mc += '<button class="board-cell bs-cell' + (inMy ? ' ship' : '') + (hit === 1 ? ' hit' : hit === 2 ? ' miss' : '') + '" disabled>' + (hit === 1 ? '×' : inMy ? '▮' : '') + '</button>';
      var ehit = myHits[i];
      var sunk = enShips.some(function (s) { return s.indexOf(i) >= 0 && s.every(function (c) { return myHits[c]; }); });
      ec += '<button class="board-cell bs-cell' + (ehit === 1 ? (sunk ? ' sunk' : ' hit') : ehit === 2 ? ' miss' : '') + '" data-i="' + i + '">' + (ehit === 1 ? '×' : ehit === 2 ? '·' : '') + '</button>';
    }
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Ты</span><span>враг</span></div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;width:100%;max-width:480px">' +
          '<div class="bs-grid" style="width:100%">' + mc + '</div>' +
          '<div class="bs-grid" style="width:100%">' + ec + '</div>' +
        '</div>' +
        '<div class="word-hint">стреляй по правому полю</div>' +
      '</div>';
    $$('#bsGridEc .bs-cell, .word-play .bs-grid .board-cell[data-i]').forEach(function () {});
    $$('.board-cell[data-i]').forEach(function (b) {
      b.addEventListener('click', function () { shoot(parseInt(b.dataset.i, 10)); });
    });
  }
  function shoot(i) {
    if (over || myHits[i]) return;
    var hit = enShips.some(function (s) { return s.indexOf(i) >= 0; });
    myHits[i] = hit ? 1 : 2;
    haptic(hit ? 10 : 5);
    if (hit) { blip(); }
    if (allSunk(enShips, myHits)) { over = true; bag.clear(); return end(true); }
    renderBattle();
    bag.after(aiShoot, 650);
  }
  function allSunk(ships, hits) {
    return ships.every(function (s) { return s.every(function (c) { return hits[c]; }); });
  }
  function aiShoot() {
    if (over) return;
    var idx = -1;
    while (aiTargets.length && idx < 0) {
      var t = aiTargets.shift();
      if (!enHits[t] && t >= 0 && t < N * N) idx = t;
    }
    if (idx < 0) {
      do { idx = rnd(N * N); } while (enHits[idx]);
    }
    var hit = myShips.some(function (s) { return s.indexOf(idx) >= 0; });
    enHits[idx] = hit ? 1 : 2;
    if (hit) {
      var x = idx % N, y = Math.floor(idx / N);
      [[1,0],[-1,0],[0,1],[0,-1]].forEach(function (d) {
        var nx = x + d[0], ny = y + d[1];
        if (nx >= 0 && ny >= 0 && nx < N && ny < N) aiTargets.push(ny * N + nx);
      });
    }
    if (allSunk(myShips, enHits)) { over = true; bag.clear(); return end(false); }
    renderBattle();
  }
  function end(won) {
    gameFinish({
      icon: 'boat', score: won ? 'потоп' : 'утоп', unit: '',
      rank: won ? 'победа' : 'поражение',
      stats: won ? 'Все вражеские корабли на дне' : 'Твой флот потоплен',
      share: won ? 'Морской бой: потопил весь флот' : 'Морской бой: мой флот потоплен',
      again: begin
    });
  }
  lobby();
}

/* --- checkers --- */
function startCheckers() {
  var bag = timerBag(), board = [], sel = -1, over = false, busy = false, quiet = 0;
  gameCleanup = bag.clear;
  function lobby() { gameLobby('checkers', 'Шашки', 'Ходи по диагонали, прыгай через фигуры соперника. Ты — лаймовые снизу.', 'Начать', begin); }
  function begin() {
    bag.clear(); over = false; busy = false; sel = -1; quiet = 0;
    board = new Array(64).fill(0);
    for (var y = 0; y < 3; y++) for (var x = 0; x < 8; x++) if ((x + y) % 2 === 1) board[y * 8 + x] = 2;
    for (var y2 = 5; y2 < 8; y2++) for (var x2 = 0; x2 < 8; x2++) if ((x2 + y2) % 2 === 1) board[y2 * 8 + x2] = 1;
    kings = {};
    render();
  }
  var kings = {};
  function movesFor(b, i, p) {
    var c = b[i];
    if (!c || (p === 1 && c !== 1) || (p === 2 && c !== 2)) return [];
    var x = i % 8, y = Math.floor(i / 8), out = [];
    var dirs = kings[i] ? [[1,1],[1,-1],[-1,1],[-1,-1]] : p === 1 ? [[1,-1],[-1,-1]] : [[1,1],[-1,1]];
    dirs.forEach(function (d) {
      var nx = x + d[0], ny = y + d[1];
      if (nx < 0 || ny < 0 || nx >= 8 || ny >= 8) return;
      var j = ny * 8 + nx;
      if (!b[j]) out.push({ to: j, cap: -1 });
      else if (b[j] !== p) {
        var jx = nx + d[0], jy = ny + d[1];
        if (jx >= 0 && jy >= 0 && jx < 8 && jy < 8 && !b[jy * 8 + jx]) out.push({ to: jy * 8 + jx, cap: j });
      }
    });
    return out;
  }
  function allMoves(b, p) {
    var ms = [];
    for (var i = 0; i < 64; i++) if (b[i] === p) movesFor(b, i, p).forEach(function (m) { ms.push({ from: i, to: m.to, cap: m.cap }); });
    return ms;
  }
  function render() {
    var cells = '';
    for (var i = 0; i < 64; i++) {
      var x = i % 8, y = Math.floor(i / 8), dark = (x + y) % 2 === 1;
      var v = board[i], inner = '';
      if (v) inner = '<span class="disc ' + (v === 1 ? 'x' : 'o') + '">' + (kings[i] ? '<span class="piece-king' + (v === 2 ? ' o' : '') + '">K</span>' : '') + '</span>';
      var cls = 'board-cell ' + (dark ? 'checker-dark' : 'checker-light') + (i === sel ? ' sudoku-sel' : '');
      cells += '<button class="' + cls + '" data-i="' + i + '">' + inner + '</button>';
    }
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Ты: <b>лайм</b></span><span>ИИ: <b>тёмные</b></span></div>' +
        '<div class="board-grid" id="ckGrid" style="grid-template-columns:repeat(8,1fr)">' + cells + '</div>' +
      '</div>';
    $$('#ckGrid .board-cell').forEach(function (b) {
      b.addEventListener('click', function () { tapCell(parseInt(b.dataset.i, 10)); });
    });
  }
  function tapCell(i) {
    if (over || busy) return;
    if (sel >= 0) {
      var ms = movesFor(board, sel, 1).filter(function (m) { return m.to === i; });
      if (ms.length) { doMove(sel, ms[0]); return; }
    }
    if (board[i] === 1) { sel = i; haptic(4); render(); }
    else { sel = -1; render(); }
  }
  function doMove(from, m) {
    board[m.to] = board[from];
    if (kings[from]) kings[m.to] = true;
    delete kings[from];
    board[from] = 0;
    if (m.cap >= 0) { board[m.cap] = 0; delete kings[m.cap]; quiet = 0; haptic(8); } else { quiet++; haptic(4); }
    var ny = Math.floor(m.to / 8);
    if (board[m.to] === 1 && ny === 0) kings[m.to] = true;
    if (board[m.to] === 2 && ny === 7) kings[m.to] = true;
    sel = -1;
    if (checkEnd()) return;
    render();
    busy = true;
    bag.after(aiMove, 450);
  }
  function aiMove() {
    busy = false;
    if (over) return;
    var ms = allMoves(board, 2);
    if (!ms.length) return end(true);
    var caps = ms.filter(function (m) { return m.cap >= 0; });
    var pick = caps.length ? caps[rnd(caps.length)] : ms[rnd(ms.length)];
    board[pick.to] = board[pick.from];
    if (kings[pick.from]) kings[pick.to] = true;
    delete kings[pick.from];
    board[pick.from] = 0;
    if (pick.cap >= 0) { board[pick.cap] = 0; delete kings[pick.cap]; quiet = 0; } else quiet++;
    var ny = Math.floor(pick.to / 8);
    if (board[pick.to] === 2 && ny === 7) kings[pick.to] = true;
    haptic(4);
    if (checkEnd()) return;
    render();
  }
  function checkEnd() {
    var p1 = board.filter(function (v) { return v === 1; }).length;
    var p2 = board.filter(function (v) { return v === 2; }).length;
    if (!p1 || !allMoves(board, 1).length) { end(false); return true; }
    if (!p2 || !allMoves(board, 2).length) { end(true); return true; }
    return false;
  }
  function end(won) {
    over = true; bag.clear();
    if (quiet > 40) {
      var c1 = board.filter(function (v) { return v === 1; }).length;
      var c2 = board.filter(function (v) { return v === 2; }).length;
      return gameFinish({
        icon: 'checkers', score: c1 > c2 ? 'ты' : c1 < c2 ? 'ИИ' : '=', unit: '',
        rank: c1 === c2 ? 'ничья' : 'по материалу',
        stats: '40 ходов без взятий · фигуры ' + c1 + ':' + c2,
        share: 'Шашки: ' + c1 + ':' + c2 + (c1 > c2 ? ' — выиграл по материалу' : ''),
        again: begin
      });
    }
    gameFinish({
      icon: 'checkers', score: won ? 'ты' : 'ИИ', unit: '', rank: won ? 'победа' : 'поражение',
      stats: 'Осталось фигур: ' + board.filter(function (v) { return v === 1; }).length + ' : ' + board.filter(function (v) { return v === 2; }).length,
      share: won ? 'Шашки: обыграл ИИ' : 'Шашки: ИИ победил',
      again: begin
    });
  }
  lobby();
}

/* --- peg solitaire --- */
function startPeg() {
  var bag = timerBag(), board = [], sel = -1, moves = 0, over = false;
  var N = 7;
  gameCleanup = bag.clear;
  function playable(x, y) {
    if (x < 0 || y < 0 || x >= N || y >= N) return false;
    if ((x < 2 || x > 4) && (y < 2 || y > 4)) return false;
    return true;
  }
  function lobby() { gameLobby('drop', 'Пэг-сола', 'Прыгай через шашки в пустую клетку. Цель — оставить как можно меньше.', 'Начать', begin); }
  function begin() {
    bag.clear(); over = false; sel = -1; moves = 0;
    board = [];
    for (var i = 0; i < N * N; i++) {
      var x = i % N, y = Math.floor(i / N);
      board.push(playable(x, y) ? 1 : 0);
    }
    board[3 * N + 3] = 0;
    render();
  }
  function canJump(from) {
    if (!board[from]) return [];
    var x = from % N, y = Math.floor(from / N), out = [];
    [[1,0],[-1,0],[0,1],[0,-1]].forEach(function (d) {
      var mx = x + d[0], my = y + d[1], tx = x + 2 * d[0], ty = y + 2 * d[1];
      if (!playable(tx, ty)) return;
      var mid = my * N + mx, to = ty * N + tx;
      if (board[mid] === 1 && board[to] === 0) out.push(to);
    });
    return out;
  }
  function anyMoves() {
    for (var i = 0; i < N * N; i++) if (board[i] && canJump(i).length) return true;
    return false;
  }
  function render() {
    var cells = '';
    for (var i = 0; i < N * N; i++) {
      var x = i % N, y = Math.floor(i / N);
      if (!playable(x, y)) { cells += '<span></span>'; continue; }
      var can = sel >= 0 && canJump(sel).indexOf(i) >= 0;
      cells += '<button class="board-cell peg-cell' + (board[i] ? ' on' : '') + (can ? ' avail' : '') + (i === sel ? ' sudoku-sel' : '') + '" data-i="' + i + '"></button>';
    }
    var left = board.filter(Boolean).length;
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Шашек: <b>' + left + '</b></span><span>ходов: <b>' + moves + '</b></span></div>' +
        '<div class="board-grid" id="pgGrid" style="grid-template-columns:repeat(' + N + ',1fr)">' + cells + '</div>' +
        '<div class="word-hint">выбери шашку, потом клетку для прыжка</div>' +
      '</div>';
    $$('#pgGrid .board-cell').forEach(function (b) {
      b.addEventListener('click', function () { tap(parseInt(b.dataset.i, 10)); });
    });
  }
  function tap(i) {
    if (over) return;
    if (sel >= 0) {
      var movesList = canJump(sel);
      if (movesList.indexOf(i) >= 0) {
        var x = i % N, y = Math.floor(i / N), fx = sel % N, fy = Math.floor(sel / N);
        var mid = ((y + fy) / 2) * N + ((x + fx) / 2);
        board[sel] = 0; board[mid] = 0; board[i] = 1;
        moves++; sel = -1; haptic(6); blip();
        if (!anyMoves()) { over = true; return finish(); }
        render(); return;
      }
    }
    if (board[i]) { sel = i; haptic(4); render(); }
    else { sel = -1; render(); }
  }
  function finish() {
    var left = board.filter(Boolean).length;
    var rank = left === 1 ? 'идеально' : left <= 5 ? 'сильно' : 'есть куда расти';
    gameFinish({
      icon: 'drop', score: left, unit: 'шашек', rank: rank,
      stats: 'Ходов: ' + moves + ' · меньше шашек — лучше',
      share: 'Пэг-сола: осталось ' + left + ' шашек — ' + rank,
      again: begin
    });
  }
  lobby();
}


/* --- tetris --- */
var TETRIS_LVL = 1;
function startTetris() {
  var COLS = 10, ROWS = 20, CELL = 30, W = COLS * CELL, H = ROWS * CELL;
  var bag = timerBag(), ctx = null, canvas = null, grid = [], piece = null, px = 0, py = 0, score = 0, lines = 0, level = 1, ended = false, dropAt = 0;
  var SHAPES = {
    I: [[1,1,1,1]],
    O: [[1,1],[1,1]],
    T: [[0,1,0],[1,1,1]],
    S: [[0,1,1],[1,1,0]],
    Z: [[1,1,0],[0,1,1]],
    J: [[1,0,0],[1,1,1]],
    L: [[0,0,1],[1,1,1]]
  };
  var KEYS = Object.keys(SHAPES);
  var COLORS = { I: '#19bcd9', O: '#ffe012', T: '#ce69d6', S: '#95d600', Z: '#e06c75', J: '#6fa8ff', L: '#ff8a00' };
  gameCleanup = function () { bag.clear(); document.removeEventListener('keydown', onKey); };
  function lobby() { gameLobby('block', 'Тетрис', 'Складывай фигуры в линии. Стрелки и кнопки под полем.', 'Начать', begin); }
  function begin() {
    var c = makeCanvas('стрелки или кнопки под полем');
    if (!c) return;
    canvas = c.cv; ctx = c.ctx;
    canvas.width = W; canvas.height = H;
    grid = [];
    for (var y = 0; y < ROWS; y++) { var row = []; for (var x = 0; x < COLS; x++) row.push(0); grid.push(row); }
    score = 0; lines = 0; level = TETRIS_LVL; ended = false; dropAt = 600;
    gameBody.insertAdjacentHTML('beforeend',
      '<div class="dpad-row">' +
        '<button class="g-tonal" data-act="left">←</button>' +
        '<button class="g-tonal" data-act="rotate">↻</button>' +
        '<button class="g-tonal" data-act="right">→</button>' +
        '<button class="g-tonal" data-act="down">↓</button>' +
        '<button class="g-tonal" data-act="drop">сброс</button>' +
      '</div>');
    $$('[data-act]').forEach(function (b) {
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); act(b.dataset.act); });
    });
    document.addEventListener('keydown', onKey);
    spawn();
    draw();
    bag.every(step, 400);
  }
  function shapeOf(k) { return SHAPES[k].map(function (r) { return r.slice(); }); }
  function spawn() {
    var k = KEYS[rnd(KEYS.length)];
    piece = shapeOf(k);
    pieceKey = k;
    px = Math.floor((COLS - piece[0].length) / 2);
    py = 0;
    if (collides(piece, px, py)) { ended = true; bag.clear(); document.removeEventListener('keydown', onKey); finish(false); }
  }
  var pieceKey = 'I';
  function collides(m, ox, oy) {
    for (var y = 0; y < m.length; y++) for (var x = 0; x < m[y].length; x++) {
      if (!m[y][x]) continue;
      var gx = ox + x, gy = oy + y;
      if (gx < 0 || gy < 0 || gx >= COLS || gy >= ROWS || grid[gy][gx]) return true;
    }
    return false;
  }
  function rotate(m) {
    var out = [];
    for (var x = 0; x < m[0].length; x++) {
      var row = [];
      for (var y = m.length - 1; y >= 0; y--) row.push(m[y][x]);
      out.push(row);
    }
    return out;
  }
  function act(a) {
    if (ended || !piece) return;
    if (a === 'left' && !collides(piece, px - 1, py)) px--;
    else if (a === 'right' && !collides(piece, px + 1, py)) px++;
    else if (a === 'down' && !collides(piece, px, py + 1)) py++;
    else if (a === 'rotate') {
      var r = rotate(piece);
      if (!collides(r, px, py)) piece = r;
    } else if (a === 'drop') {
      while (!collides(piece, px, py + 1)) py++;
      lock();
      return;
    }
    draw();
  }
  function onKey(e) {
    if (ended) return;
    if (e.key === 'ArrowLeft') act('left');
    else if (e.key === 'ArrowRight') act('right');
    else if (e.key === 'ArrowDown') act('down');
    else if (e.key === 'ArrowUp' || e.key === ' ') { e.preventDefault(); act('rotate'); }
  }
  function step() {
    if (ended || !piece) return;
    var times = Math.min(3, level);
    for (var k = 0; k < times; k++) {
      if (!collides(piece, px, py + 1)) py++;
      else { lock(); return; }
    }
    draw();
  }
  function lock() {
    for (var y = 0; y < piece.length; y++) for (var x = 0; x < piece[y].length; x++) {
      if (!piece[y][x]) continue;
      var gy = py + y, gx = px + x;
      if (gy >= 0 && gy < ROWS && gx >= 0 && gx < COLS) grid[gy][gx] = pieceKey;
    }
    var cleared = 0;
    for (var yy = ROWS - 1; yy >= 0; yy--) {
      if (grid[yy].every(function (v) { return v !== 0; })) {
        grid.splice(yy, 1);
        var empty = [];
        for (var xx = 0; xx < COLS; xx++) empty.push(0);
        grid.unshift(empty);
        cleared++; yy++;
      }
    }
    if (cleared) {
      lines += cleared;
      level = TETRIS_LVL + Math.floor(lines / 10);
      score += cleared * cleared * 100 * level;
      haptic(8); blip();
    }
    spawn();
    draw();
  }
  function draw() {
    var accent = cssVar('--accent', '#95d600');
    var strong = cssVar('--strong', '#e9ecef');
    var muted = cssVar('--muted', '#7b8495');
    var border = cssVar('--border', '#202632');
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = cssVar('--surface', '#181c25');
    ctx.fillRect(0, 0, W, H);
    for (var y = 0; y < ROWS; y++) for (var x = 0; x < COLS; x++) {
      var v = grid[y][x];
      if (!v) continue;
      ctx.fillStyle = COLORS[v] || accent;
      ctx.fillRect(x * CELL + 1, y * CELL + 1, CELL - 2, CELL - 2);
    }
    if (piece && !ended) {
      ctx.fillStyle = COLORS[pieceKey] || accent;
      for (var py2 = 0; py2 < piece.length; py2++) for (var px2 = 0; px2 < piece[py2].length; px2++) {
        if (!piece[py2][px2]) continue;
        ctx.fillRect((px + px2) * CELL + 1, (py + py2) * CELL + 1, CELL - 2, CELL - 2);
      }
    }
    ctx.fillStyle = muted;
    ctx.font = '13px monospace';
    ctx.fillText('очки ' + score, 10, 18);
    ctx.fillText('уровень ' + level, W - 92, 18);
    ctx.strokeStyle = border;
    ctx.strokeRect(0.5, 0.5, W - 1, H - 1);
    void strong;
  }
  function finish(won) {
    gameFinish({
      icon: 'block', score: score, unit: 'очков', rank: won ? 'мастер' : lines >= 10 ? 'строитель' : 'ещё раз',
      stats: 'Линий: ' + lines + ' · уровень ' + level,
      share: 'Тетрис: ' + score + ' очков, ' + lines + ' линий',
      again: begin
    });
  }
  lobby();
}

function startTetrisLvl1() { TETRIS_LVL = 1; startTetris(); }
function startTetrisLvl3() { TETRIS_LVL = 3; startTetris(); }
function startTetrisLvl6() { TETRIS_LVL = 6; startTetris(); }

/* --- asteroids shooter --- */
function startAsteroids() {
  var W = 360, H = 480, ended = false, raf = 0, ctx = null, canvas = null;
  var shipX = 180, bullets = [], rocks = [], score = 0, lives = 3, frame = 0, keys = {};
  gameCleanup = function () {
    if (raf) cancelAnimationFrame(raf);
    document.removeEventListener('keydown', kd);
    document.removeEventListener('keyup', ku);
  };
  function lobby() { gameLobby('star', 'Астероиды', 'Веди корабль пальцем и сбивай камни. Тап — выстрел.', 'Начать', begin); }
  function begin() {
    var c = makeCanvas('двигай пальцем · тап — выстрел');
    if (!c) return;
    canvas = c.cv; ctx = c.ctx;
    canvas.width = W; canvas.height = H;
    shipX = W / 2; bullets = []; rocks = []; score = 0; lives = 3; frame = 0; ended = false;
    canvas.addEventListener('pointermove', moveShip);
    canvas.addEventListener('pointerdown', function (e) { moveShip(e); shoot(); });
    document.addEventListener('keydown', kd);
    document.addEventListener('keyup', ku);
    raf = requestAnimationFrame(loop);
  }
  function moveShip(e) {
    if (!canvas) return;
    var r = canvas.getBoundingClientRect();
    shipX = Math.max(18, Math.min(W - 18, (e.clientX - r.left) / Math.max(1, r.width) * W));
  }
  function kd(e) { keys[e.key] = true; if (e.key === ' ') shoot(); }
  function ku(e) { keys[e.key] = false; }
  function shoot() {
    if (ended) return;
    bullets.push({ x: shipX, y: H - 44 });
    blip();
  }
  function loop() {
    if (!gameAlive || ended) return;
    frame++;
    if (keys['ArrowLeft']) shipX = Math.max(18, shipX - 6);
    if (keys['ArrowRight']) shipX = Math.min(W - 18, shipX + 6);
    if (frame % 38 === 0) rocks.push({ x: 20 + Math.random() * (W - 40), y: -20, r: 12 + Math.random() * 14, v: 2 + Math.random() * 1.8 + frame / 2400 });
    for (var i = bullets.length - 1; i >= 0; i--) {
      var b = bullets[i];
      b.y -= 9;
      if (b.y < -10) { bullets.splice(i, 1); continue; }
      for (var j = rocks.length - 1; j >= 0; j--) {
        var r = rocks[j];
        if (Math.abs(b.x - r.x) < r.r && Math.abs(b.y - r.y) < r.r) {
          rocks.splice(j, 1); bullets.splice(i, 1); score += 10; haptic(4); break;
        }
      }
    }
    for (var k = rocks.length - 1; k >= 0; k--) {
      var rk = rocks[k];
      rk.y += rk.v;
      if (rk.y > H + 30) { rocks.splice(k, 1); continue; }
      if (Math.abs(rk.x - shipX) < rk.r + 10 && rk.y > H - 52 && rk.y < H - 16) {
        rocks.splice(k, 1); lives--; haptic(15);
        if (lives <= 0) { ended = true; if (raf) cancelAnimationFrame(raf); return finish(); }
      }
    }
    draw();
    raf = requestAnimationFrame(loop);
  }
  function draw() {
    var accent = cssVar('--accent', '#95d600'), strong = cssVar('--strong', '#e9ecef'), danger = cssVar('--danger', '#e06c75'), muted = cssVar('--muted', '#7b8495');
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = danger;
    for (var i = 0; i < rocks.length; i++) { ctx.beginPath(); ctx.arc(rocks[i].x, rocks[i].y, rocks[i].r, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = strong;
    for (var j = 0; j < bullets.length; j++) ctx.fillRect(bullets[j].x - 2, bullets[j].y - 8, 4, 14);
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(shipX, H - 44);
    ctx.lineTo(shipX - 16, H - 14);
    ctx.lineTo(shipX + 16, H - 14);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = muted; ctx.font = '13px monospace';
    ctx.fillText('очки ' + score, 12, 22);
    ctx.fillText('жизни ' + lives, W - 76, 22);
  }
  function finish() {
    var rank = score >= 200 ? 'ас' : score >= 100 ? 'пилот' : 'новичок';
    gameFinish({
      icon: 'star', score: score, unit: 'очков', rank: rank,
      stats: 'Сбито камней: ' + Math.floor(score / 10),
      share: 'Астероиды: ' + score + ' очков — ' + rank,
      again: begin
    });
  }
  lobby();
}

/* --- space invaders --- */
function startInvaders() {
  var W = 360, H = 480, ended = false, raf = 0, ctx = null, canvas = null;
  var px = 180, bullets = [], ebullets = [], aliens = [], score = 0, lives = 3, dir = 1, frame = 0, keys = {};
  gameCleanup = function () {
    if (raf) cancelAnimationFrame(raf);
    document.removeEventListener('keydown', kd);
    document.removeEventListener('keyup', ku);
  };
  function lobby() { gameLobby('flight', 'Захватчики', 'Двигай пушку пальцем, тапай для выстрела и не дай пришельцам спуститься.', 'Начать', begin); }
  function begin() {
    var c = makeCanvas('двигай пальцем · тап — выстрел');
    if (!c) return;
    canvas = c.cv; ctx = c.ctx;
    canvas.width = W; canvas.height = H;
    px = W / 2; bullets = []; ebullets = []; score = 0; lives = 3; frame = 0; dir = 1; ended = false;
    aliens = [];
    for (var r = 0; r < 4; r++) for (var c2 = 0; c2 < 8; c2++) aliens.push({ x: 36 + c2 * 38, y: 50 + r * 34, r: 3 - r * ((r) > 1 ? 1 : 0) + (r % 2 ? 1 : 0) });
    canvas.addEventListener('pointermove', moveShip);
    canvas.addEventListener('pointerdown', function (e) { moveShip(e); shoot(); });
    document.addEventListener('keydown', kd);
    document.addEventListener('keyup', ku);
    raf = requestAnimationFrame(loop);
  }
  function moveShip(e) {
    if (!canvas) return;
    var rect = canvas.getBoundingClientRect();
    px = Math.max(20, Math.min(W - 20, (e.clientX - rect.left) / Math.max(1, rect.width) * W));
  }
  function kd(e) { keys[e.key] = true; if (e.key === ' ') shoot(); }
  function ku(e) { keys[e.key] = false; }
  function shoot() {
    if (ended) return;
    bullets.push({ x: px, y: H - 48 });
    blip();
  }
  function loop() {
    if (!gameAlive || ended) return;
    frame++;
    if (keys['ArrowLeft']) px = Math.max(20, px - 6);
    if (keys['ArrowRight']) px = Math.min(W - 20, px + 6);
    var edge = false;
    for (var i = 0; i < aliens.length; i++) {
      var a = aliens[i];
      a.x += dir * 0.6;
      if (a.x > W - 24 || a.x < 24) edge = true;
    }
    if (edge && aliens.length) {
      dir = -dir;
      aliens.forEach(function (a) { a.y += 14; });
    }
    if (frame % 55 === 0 && aliens.length) {
      var src = aliens[rnd(aliens.length)];
      ebullets.push({ x: src.x, y: src.y + 14 });
    }
    for (var j = bullets.length - 1; j >= 0; j--) {
      var b = bullets[j];
      b.y -= 9;
      if (b.y < -12) { bullets.splice(j, 1); continue; }
      for (var k = aliens.length - 1; k >= 0; k--) {
        var al = aliens[k];
        if (Math.abs(b.x - al.x) < 16 && Math.abs(b.y - al.y) < 13) {
          aliens.splice(k, 1); bullets.splice(j, 1); score += 10; haptic(4); break;
        }
      }
    }
    for (var q = ebullets.length - 1; q >= 0; q--) {
      var eb = ebullets[q];
      eb.y += 4.5;
      if (eb.y > H + 10) { ebullets.splice(q, 1); continue; }
      if (Math.abs(eb.x - px) < 18 && eb.y > H - 56 && eb.y < H - 18) {
        ebullets.splice(q, 1); lives--; haptic(15);
        if (lives <= 0) { ended = true; if (raf) cancelAnimationFrame(raf); return finish(false); }
      }
    }
    if (aliens.some(function (a) { return a.y > H - 90; })) { ended = true; if (raf) cancelAnimationFrame(raf); return finish(false); }
    if (!aliens.length) { ended = true; if (raf) cancelAnimationFrame(raf); return finish(true); }
    draw();
    raf = requestAnimationFrame(loop);
  }
  function draw() {
    var accent = cssVar('--accent', '#95d600'), strong = cssVar('--strong', '#e9ecef'), danger = cssVar('--danger', '#e06c75'), muted = cssVar('--muted', '#7b8495');
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = accent;
    for (var i = 0; i < aliens.length; i++) {
      var a = aliens[i];
      ctx.fillRect(a.x - 13, a.y - 9, 26, 18);
      ctx.fillRect(a.x - 18, a.y - 3, 5, 12);
      ctx.fillRect(a.x + 13, a.y - 3, 5, 12);
    }
    ctx.fillStyle = strong;
    for (var j = 0; j < bullets.length; j++) ctx.fillRect(bullets[j].x - 2, bullets[j].y - 8, 4, 14);
    ctx.fillStyle = danger;
    for (var q = 0; q < ebullets.length; q++) ctx.fillRect(ebullets[q].x - 2, ebullets[q].y - 6, 4, 12);
    ctx.fillStyle = accent;
    ctx.fillRect(px - 18, H - 34, 36, 10);
    ctx.fillRect(px - 4, H - 46, 8, 14);
    ctx.fillStyle = muted; ctx.font = '13px monospace';
    ctx.fillText('очки ' + score, 12, 22);
    ctx.fillText('жизни ' + lives, W - 76, 22);
  }
  function finish(won) {
    var rank = won ? 'защитник' : score >= 150 ? 'почти' : 'ещё раз';
    gameFinish({
      icon: 'flight', score: score, unit: 'очков', rank: rank,
      stats: won ? 'Все пришельцы сбиты' : 'Осталось пришельцев: ' + aliens.length,
      share: 'Захватчики: ' + score + ' очков' + (won ? ', поле чистое' : ''),
      again: begin
    });
  }
  lobby();
}


/* --- frogger --- */
function startFrogger() {
  var bag = timerBag(), COLS = 9, ROWS = 10, lanes = [], px = 4, py = 9, ended = false, begun = 0;
  var LANEDEF = [
    { type: 'goal' },
    { type: 'road', dir: 1, speed: 1, cars: [[0,2],[4,2]] },
    { type: 'road', dir: -1, speed: 2, cars: [[2,3],[6,3]] },
    { type: 'safe' },
    { type: 'road', dir: 1, speed: 2, cars: [[1,2],[5,2]] },
    { type: 'road', dir: -1, speed: 1, cars: [[3,2],[7,2]] },
    { type: 'safe' },
    { type: 'road', dir: 1, speed: 1, cars: [[0,3],[5,3]] },
    { type: 'road', dir: -1, speed: 2, cars: [[1,2],[6,2]] },
    { type: 'safe' }
  ];
  gameCleanup = function () { bag.clear(); document.removeEventListener('keydown', onKey); };
  function lobby() { gameLobby('car', 'Дорога', 'Перепрыгни дорогу до финиша. Свайп, стрелки или кнопки.', 'Начать', begin); }
  function begin() {
    bag.clear(); ended = false; px = 4; py = 9; begun = Date.now();
    lanes = LANEDEF.map(function (l) {
      return { type: l.type, dir: l.dir || 0, speed: l.speed || 0, cars: (l.cars || []).map(function (c) { return { x: c[0], w: c[1] }; }) };
    });
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Дорога: <b id="fgRow">0</b></span><span id="fgTime">0.0 с</span></div>' +
        '<div class="board-grid" id="fgGrid" style="grid-template-columns:repeat(' + COLS + ',1fr)"></div>' +
        dpadHtml() +
      '</div>';
    wirePad();
    document.addEventListener('keydown', onKey);
    render();
    bag.every(tickCars, 300);
    bag.every(function () {
      var t = $('#fgTime'); if (t) t.textContent = ((Date.now() - begun) / 1000).toFixed(1) + ' с';
      var r = $('#fgRow'); if (r) r.textContent = (9 - py) + ' / 9';
    }, 100);
  }
  function dpadHtml() {
    return '<div class="ctl-row">' +
      '<button class="snake-btn" data-dir="left" aria-label="Влево">' + ICONS.chevLeft + '</button>' +
      '<button class="snake-btn" data-dir="up" aria-label="Вверх">' + ICONS.chevUp + '</button>' +
      '<button class="snake-btn" data-dir="down" aria-label="Вниз">' + ICONS.chevDown + '</button>' +
      '<button class="snake-btn" data-dir="right" aria-label="Вправо">' + ICONS.chevRight + '</button>' +
    '</div>';
  }
  function wirePad() {
    $$('.ctl-row .snake-btn').forEach(function (b) {
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); move(b.dataset.dir); });
    });
    var g = $('#fgGrid'); if (!g) return;
    var start = null;
    g.addEventListener('pointerdown', function (e) { start = { x: e.clientX, y: e.clientY }; });
    g.addEventListener('pointerup', function (e) {
      if (!start) return;
      var dx = e.clientX - start.x, dy = e.clientY - start.y;
      start = null;
      if (Math.abs(dx) < 20 && Math.abs(dy) < 20) return;
      if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 'right' : 'left');
      else move(dy > 0 ? 'down' : 'up');
    });
  }
  function onKey(e) {
    if (ended) return;
    if (e.key === 'ArrowUp') move('up');
    else if (e.key === 'ArrowDown') move('down');
    else if (e.key === 'ArrowLeft') move('left');
    else if (e.key === 'ArrowRight') move('right');
  }
  function move(d) {
    if (ended) return;
    if (d === 'up') py--; else if (d === 'down') py++;
    else if (d === 'left') px--; else px++;
    px = Math.max(0, Math.min(COLS - 1, px));
    py = Math.max(0, Math.min(ROWS - 1, py));
    haptic(4);
    if (py === 0) { ended = true; bag.clear(); return finish(true); }
    if (hitByCar()) { ended = true; bag.clear(); return finish(false); }
    render();
  }
  function hitByCar() {
    var lane = lanes[py];
    if (!lane || lane.type !== 'road') return false;
    for (var i = 0; i < lane.cars.length; i++) {
      var c = lane.cars[i];
      if (px >= c.x && px < c.x + c.w) return true;
    }
    return false;
  }
  function tickCars() {
    if (ended) return;
    lanes.forEach(function (l) {
      if (l.type !== 'road') return;
      l.cars = l.cars.map(function (c) {
        var nx = c.x + l.dir * l.speed;
        if (nx > COLS) nx = -c.w;
        if (nx + c.w < 0) nx = COLS;
        return { x: nx, w: c.w };
      });
    });
    if (hitByCar()) { ended = true; bag.clear(); return finish(false); }
    render();
  }
  function render() {
    var g = $('#fgGrid'); if (!g) return;
    var html = '';
    for (var y = 0; y < ROWS; y++) {
      var lane = lanes[y];
      for (var x = 0; x < COLS; x++) {
        var cls = 'board-cell';
        if (lane.type === 'goal') cls += ' frog-goal';
        else if (lane.type === 'safe') cls += ' frog-safe';
        else cls += ' frog-road';
        var isCar = false;
        lane.cars.forEach(function (c) { if (x >= c.x && x < c.x + c.w) isCar = true; });
        if (isCar) cls += ' frog-car';
        if (x === px && y === py) cls += ' frog-player';
        html += '<button class="' + cls + '" data-x="' + x + '" data-y="' + y + '"></button>';
      }
    }
    g.innerHTML = html;
  }
  function finish(won) {
    var ms = Date.now() - begun;
    var rank = won ? (ms < 8000 ? 'молниеносно' : 'добрался') : 'сбило';
    gameFinish({
      icon: 'car', score: won ? (9) : (9 - py), unit: won ? 'рядов' : 'рядов',
      rank: rank,
      stats: won ? 'Время: ' + (ms / 1000).toFixed(1) + ' с' : 'Прошёл рядов: ' + (9 - py),
      share: won ? 'Дорога: перепрыгнул за ' + (ms / 1000).toFixed(1) + ' с' : 'Дорога: не добрался',
      again: begin
    });
  }
  lobby();
}

/* --- pac-man mini --- */
function startPacman() {
  var bag = timerBag(), ended = false, px = 1, py = 1, dots = {}, ghosts = [], begun = 0;
  var MAP = [
    '#########',
    '#.......#',
    '#.##.##.#',
    '#.......#',
    '#.#####.#',
    '#.......#',
    '#########'
  ];
  var H = MAP.length, W = MAP[0].length;
  gameCleanup = function () { bag.clear(); document.removeEventListener('keydown', onKey); };
  function lobby() { gameLobby('pac', 'Пакман', 'Съешь все точки и убегай от призраков. Свайп или стрелки.', 'Начать', begin); }
  function isWall(x, y) {
    if (x < 0 || y < 0 || x >= W || y >= H) return true;
    return MAP[y][x] === '#';
  }
  function begin() {
    bag.clear(); ended = false; begun = Date.now();
    px = 1; py = 1; dots = {};
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) if (MAP[y][x] === '.') dots[y * W + x] = true;
    delete dots[1 * W + 1];
    ghosts = [{ x: 7, y: 1 }, { x: 1, y: 5 }];
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Точки: <b id="pcLeft">0</b></span><span id="pcTime">0.0 с</span></div>' +
        '<div class="board-grid pac-grid" id="pcGrid" style="grid-template-columns:repeat(' + W + ',1fr)"></div>' +
        '<div class="ctl-row">' +
          '<button class="snake-btn" data-dir="left" aria-label="Влево">' + ICONS.chevLeft + '</button>' +
          '<button class="snake-btn" data-dir="up" aria-label="Вверх">' + ICONS.chevUp + '</button>' +
          '<button class="snake-btn" data-dir="down" aria-label="Вниз">' + ICONS.chevDown + '</button>' +
          '<button class="snake-btn" data-dir="right" aria-label="Вправо">' + ICONS.chevRight + '</button>' +
        '</div>' +
      '</div>';
    $$('.ctl-row .snake-btn').forEach(function (b) {
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); move(b.dataset.dir); });
    });
    document.addEventListener('keydown', onKey);
    render();
    bag.every(function () {
      var t = $('#pcTime'); if (t) t.textContent = ((Date.now() - begun) / 1000).toFixed(1) + ' с';
    }, 100);
    bag.every(moveGhosts, 650);
  }
  function onKey(e) {
    if (ended) return;
    if (e.key === 'ArrowUp') move('up');
    else if (e.key === 'ArrowDown') move('down');
    else if (e.key === 'ArrowLeft') move('left');
    else if (e.key === 'ArrowRight') move('right');
  }
  function move(d) {
    if (ended) return;
    var nx = px, ny = py;
    if (d === 'up') ny--; else if (d === 'down') ny++;
    else if (d === 'left') nx--; else nx++;
    if (isWall(nx, ny)) return;
    px = nx; py = ny;
    delete dots[py * W + px];
    haptic(4);
    if (ghosts.some(function (g) { return g.x === px && g.y === py; })) { ended = true; bag.clear(); return finish(false); }
    if (!Object.keys(dots).length) { ended = true; bag.clear(); return finish(true); }
    render();
  }
  function moveGhosts() {
    if (ended) return;
    ghosts.forEach(function (g, gi) {
      var opts = [];
      [[1,0],[-1,0],[0,1],[0,-1]].forEach(function (dd) {
        var nx = g.x + dd[0], ny = g.y + dd[1];
        if (!isWall(nx, ny)) opts.push({ x: nx, y: ny });
      });
      if (!opts.length) return;
      var pick = opts[0];
      if (gi === 0) {
        // chaser: minimise distance half the time
        if (Math.random() < 0.65) {
          var best = 1e9;
          opts.forEach(function (o) { var dist = Math.abs(o.x - px) + Math.abs(o.y - py); if (dist < best) { best = dist; pick = o; } });
        } else pick = opts[rnd(opts.length)];
      } else pick = opts[rnd(opts.length)];
      g.x = pick.x; g.y = pick.y;
    });
    if (ghosts.some(function (g) { return g.x === px && g.y === py; })) { ended = true; bag.clear(); return finish(false); }
    render();
  }
  function render() {
    var g = $('#pcGrid'); if (!g) return;
    var html = '';
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var idx = y * W + x;
      var inner = '';
      if (isWall(x, y)) inner = '';
      else if (x === px && y === py) inner = '<span class="pac-man"></span>';
      else if (ghosts.some(function (gh) { return gh.x === x && gh.y === y; })) inner = '<span class="pac-ghost"></span>';
      else if (dots[idx]) inner = '<span class="pac-dot"></span>';
      html += '<button class="pac-cell' + (isWall(x, y) ? ' wall' : '') + '" data-x="' + x + '" data-y="' + y + '">' + inner + '</button>';
    }
    g.innerHTML = html;
    var left = $('#pcLeft'); if (left) left.textContent = Object.keys(dots).length;
  }
  function finish(won) {
    var ms = Date.now() - begun;
    var rank = won ? 'чистый проход' : 'поймали';
    gameFinish({
      icon: 'pac', score: won ? Math.max(0, 40 - Object.keys(dots).length) && 40 : Object.keys(dots).length, unit: won ? 'точек' : 'осталось',
      rank: rank,
      stats: 'Время: ' + (ms / 1000).toFixed(1) + ' с',
      share: won ? 'Пакман: съел все точки за ' + (ms / 1000).toFixed(1) + ' с' : 'Пакман: осталось точек ' + Object.keys(dots).length,
      again: begin
    });
  }
  lobby();
}

/* --- word search --- */
function startWsearch() {
  var bag = timerBag(), N = 8, WORDS = ['фокус','ритм','нота','свет','игра','код','сон','чай','ветер','звук'];
  var grid = [], words = [], found = {}, selStart = -1, left = 60000, ended = false;
  gameCleanup = bag.clear;
  function lobby() { gameLobby('search', 'Найди слова', 'Тапни первую и последнюю буквы слова в сетке.', 'Начать', begin); }
  function begin() {
    bag.clear(); ended = false; found = {}; selStart = -1; left = 60000;
    for (var i = 0; i < N * N; i++) grid.push('абвгдежзик'.charAt(rnd(10)));
    words = [];
    var chosen = [];
    while (chosen.length < 5) { var w = WORDS[rnd(WORDS.length)]; if (chosen.indexOf(w) < 0) chosen.push(w); }
    chosen.forEach(function (w) { placeWord(w); });
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Найдено: <b id="wsFound">0 / 5</b></span><span id="wsTime">60.0 с</span></div>' +
        '<div class="board-grid" id="wsGrid" style="grid-template-columns:repeat(' + N + ',1fr)"></div>' +
        '<div class="word-hint" id="wsWords"></div>' +
      '</div>';
    render();
    bag.every(function () {
      left -= 100;
      var t = $('#wsTime'); if (t) t.textContent = Math.max(0, left / 1000).toFixed(1) + ' с';
      if (left <= 0) { ended = true; bag.clear(); finish(false); }
    }, 100);
  }
  function placeWord(w) {
    var horiz = Math.random() < 0.6;
    for (var tries = 0; tries < 80; tries++) {
      var x = rnd(N), y = rnd(N);
      if (horiz && x + w.length > N) continue;
      if (!horiz && y + w.length > N) continue;
      var ok = true;
      for (var k = 0; k < w.length; k++) {
        var idx = horiz ? y * N + (x + k) : (y + k) * N + x;
        if ('абвгдежзик'.indexOf(grid[idx]) >= 0 && words.indexOf(idx) === -99) {}
        if (grid[idx] && grid[idx] !== w[k] && 'абвгдежзик'.indexOf(grid[idx]) < 0) {}
        // allow overwrite only if matches or empty-ish: we just write if unused by other words
        if (placedCells(idx)) { ok = false; break; }
      }
      if (!ok) continue;
      for (var k2 = 0; k2 < w.length; k2++) {
        var idx2 = horiz ? y * N + (x + k2) : (y + k2) * N + x;
        grid[idx2] = w[k2];
        placedCellsAdd(idx2);
      }
      words.push(w);
      return;
    }
  }
  var usedCells = {};
  function placedCells(idx) { return !!usedCells[idx]; }
  function placedCellsAdd(idx) { usedCells[idx] = true; }
  function render() {
    var g = $('#wsGrid'); if (!g) return;
    var html = '';
    for (var i = 0; i < N * N; i++) {
      var cls = 'board-cell ws-cell';
      if (selStart >= 0 && i === selStart) cls += ' sel';
      if (foundCell(i)) cls += ' found';
      html += '<button class="' + cls + '" data-i="' + i + '">' + grid[i] + '</button>';
    }
    g.innerHTML = html;
    var wh = $('#wsWords');
    if (wh) wh.textContent = words.map(function (w) { return found[w] ? '✓ ' + w : w; }).join(' · ');
    $$('#wsGrid .ws-cell').forEach(function (b) {
      b.addEventListener('click', function () { tap(parseInt(b.dataset.i, 10)); });
    });
  }
  function foundCell(i) {
    for (var w in found) { if (found[w].cells.indexOf(i) >= 0) return true; }
    return false;
  }
  function tap(i) {
    if (ended) return;
    if (selStart < 0) { selStart = i; haptic(4); render(); return; }
    var a = selStart, b = i;
    selStart = -1;
    var ax = a % N, ay = Math.floor(a / N), bx = b % N, by = Math.floor(b / N);
    if (ax !== bx && ay !== by) { render(); return; }
    var cells = [];
    var dx = Math.sign(bx - ax), dy = Math.sign(by - ay);
    var cx = ax, cy = ay;
    while (true) {
      cells.push(cy * N + cx);
      if (cx === bx && cy === by) break;
      cx += dx; cy += dy;
    }
    var word = cells.map(function (c) { return grid[c]; }).join('');
    var rev = word.split('').reverse().join('');
    var hit = null;
    words.forEach(function (w) { if (!found[w] && (word === w || rev === w)) hit = w; });
    if (hit) {
      found[hit] = { cells: cells };
      var f = $('#wsFound'); if (f) f.textContent = Object.keys(found).length + ' / 5';
      blip(); haptic(6);
      if (Object.keys(found).length >= 5) { ended = true; bag.clear(); return finish(true); }
    } else haptic(12);
    render();
  }
  function finish(won) {
    var n = Object.keys(found).length;
    var rank = won ? 'нашёл всё' : n >= 3 ? 'хорошо' : 'искать дальше';
    gameFinish({
      icon: 'search', score: n, unit: 'слов', rank: rank,
      stats: 'Сетка 8×8 · слова по строкам и столбцам',
      share: 'Найди слова: ' + n + ' из 5 найдено',
      again: begin
    });
  }
  lobby();
}

/* --- nonogram --- */
function startNonogram() {
  var PATTERN = [
    [0,1,1,1,0],
    [1,1,1,1,1],
    [1,1,1,1,1],
    [0,1,1,1,0],
    [0,1,0,1,0]
  ];
  var state = [], ended = false, begun = 0, bag = timerBag();
  gameCleanup = bag.clear;
  function clues(line) {
    var out = [], run = 0;
    line.forEach(function (v) { if (v) run++; else if (run) { out.push(run); run = 0; } });
    if (run) out.push(run);
    return out.length ? out : [0];
  }
  var rowClues = PATTERN.map(clues);
  var colClues = [];
  for (var c = 0; c < 5; c++) colClues.push(clues(PATTERN.map(function (r) { return r[c]; })));
  function lobby() { gameLobby('image', 'Нонограмма', 'Закрашивай клетки по подсказкам сверху и слева. Повторный тап — крестик, потом пусто.', 'Начать', begin); }
  function begin() {
    bag.clear(); ended = false; begun = Date.now();
    state = [];
    for (var i = 0; i < 25; i++) state.push(0);
    render();
    bag.every(function () {
      var t = $('#ncTime'); if (t) t.textContent = ((Date.now() - begun) / 1000).toFixed(1) + ' с';
    }, 100);
  }
  function render() {
    var maxC = Math.max.apply(null, colClues.map(function (x) { return x.length; }));
    var head = '<span></span>';
    colClues.forEach(function (cl) {
      var col = [];
      for (var k = cl.length; k < maxC; k++) col.push('');
      col = col.concat(cl);
      head += '<span class="nc-clue">' + col.join('<br>') + '</span>';
    });
    var rows = '';
    for (var y = 0; y < 5; y++) {
      rows += '<span class="nc-clue-row">' + rowClues[y].join(' ') + '</span>';
      for (var x = 0; x < 5; x++) {
        var i = y * 5 + x;
        var cls = 'board-cell nc-cell' + (state[i] === 1 ? ' nc-filled' : state[i] === 2 ? ' nc-cross' : '');
        rows += '<button class="' + cls + '" data-i="' + i + '">' + (state[i] === 2 ? '×' : '') + '</button>';
      }
    }
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Нонограмма 5×5</span><span id="ncTime">0.0 с</span></div>' +
        '<div class="nono-grid">' + head + rows + '</div>' +
        '<div class="word-hint">тап: пусто → заливка → крестик</div>' +
      '</div>';
    $$('#gameBody .nc-cell').forEach(function (b) {
      b.addEventListener('click', function () { tap(parseInt(b.dataset.i, 10)); });
    });
  }
  function tap(i) {
    if (ended) return;
    state[i] = (state[i] + 1) % 3;
    haptic(4);
    render();
    var won = true;
    for (var k = 0; k < 25; k++) if ((state[k] === 1) !== (PATTERN[Math.floor(k / 5)][k % 5] === 1)) { won = false; break; }
    if (won) { ended = true; bag.clear(); finish(); }
  }
  function finish() {
    var ms = Date.now() - begun;
    var rank = ms < 30000 ? 'быстро' : 'собрал';
    gameFinish({
      icon: 'image', score: (ms / 1000).toFixed(1), unit: 'с', rank: rank,
      stats: 'Картинка собрана',
      share: 'Нонограмма: собрал картинку за ' + (ms / 1000).toFixed(1) + ' с',
      again: begin
    });
  }
  lobby();
}

/* --- bulls and cows --- */
function startBulls() {
  var secret = '', tries = 0, ended = false, hist = [];
  gameCleanup = function () {};
  function lobby() { gameLobby('dice', 'Быки и коровы', 'Загадай 4 разные цифры. Я подскажу быков и коров.', 'Начать', begin); }
  function begin() {
    while (true) {
      var ds = [];
      while (ds.length < 4) { var d = String(rnd(10)); if (ds.indexOf(d) < 0) ds.push(d); }
      secret = ds.join(''); break;
    }
    tries = 0; ended = false; hist = [];
    renderHist();
  }
  function renderHist(msg) {
    var rows = hist.map(function (h) {
      return '<div class="mm-row"><span style="font-family:var(--mono);letter-spacing:4px">' + h.g + '</span><span class="mm-fb">' + h.b + ' быка · ' + h.c + ' коровы</span></div>';
    }).join('');
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Попытки: <b>' + tries + ' / 10</b></span><span>4 цифры</span></div>' +
        '<div class="mm-history" style="width:100%;max-width:360px">' + (rows || '<div class="mm-fb" style="margin:0">история пуста</div>') + '</div>' +
        '<div class="g-form"><input class="g-input" id="bcInput" type="text" inputmode="numeric" autocomplete="off" maxlength="4" placeholder="0000"><button class="g-btn" id="bcOk">Ок</button></div>' +
        '<div class="guess-hint" id="bcHint">' + (msg || '') + '</div>' +
      '</div>';
    $('#bcOk').onclick = submit;
    var inp = $('#bcInput');
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });
    inp.focus();
  }
  function submit() {
    if (ended) return;
    var inp = $('#bcInput'); if (!inp) return;
    var v = inp.value.replace(/\D/g, '');
    if (v.length !== 4 || new Set(v.split('')).size !== 4) { haptic(15); renderHist('нужны 4 разные цифры'); return; }
    var bulls = 0, cows = 0;
    for (var i = 0; i < 4; i++) {
      if (v[i] === secret[i]) bulls++;
      else if (secret.indexOf(v[i]) >= 0) cows++;
    }
    tries++;
    hist.push({ g: v, b: bulls, c: cows });
    haptic(6);
    if (bulls === 4) { ended = true; return finish(true); }
    if (tries >= 12) { ended = true; return finish(false); }
    renderHist(bulls + ' быка · ' + cows + ' коровы');
  }
  function finish(won) {
    var rank = won ? (tries <= 5 ? 'взломщик' : 'угадал') : 'не вышло';
    gameFinish({
      icon: 'dice', score: won ? tries : secret, unit: won ? 'попыток' : 'код',
      rank: rank,
      stats: won ? 'Код угадан: ' + secret : 'Был код: ' + secret,
      share: won ? 'Быки и коровы: угадал за ' + tries + ' попыток' : 'Быки и коровы: не угадал код ' + secret,
      again: begin
    });
  }
  lobby();
}

/* --- wordle --- */
function startWordle() {
  var WORDS = ['слово','звук','нота','игра','свет','ночь','день','река','гора','море','небо','ветер','мысль','фокус','отдых','тайна','школа','книга','песня','танец','город','рынок','товар','успех','форма','время','место','пункт','номер','ответ'];
  var secret = '', rows = [], cur = '', ended = false;
  var KB = ['йцукенгшщзхъ','фывапролджэ','ячсмитьбю'];
  gameCleanup = function () {};
  function lobby() { gameLobby('spell', 'Вордл', 'Угадай слово из 5 букв за 6 попыток.', 'Начать', begin); }
  function begin() {
    secret = WORDS[rnd(WORDS.length)];
    rows = []; cur = ''; ended = false;
    render();
  }
  function feedback(g) {
    var res = [], scopy = secret.split('');
    var gcopy = g.split('');
    for (var i = 0; i < 5; i++) {
      if (gcopy[i] === scopy[i]) { res[i] = 'exact'; scopy[i] = gcopy[i] = ''; }
    }
    for (var j = 0; j < 5; j++) {
      if (!gcopy[j]) { res[j] = 'absent'; continue; }
      var k = scopy.indexOf(gcopy[j]);
      if (k >= 0) { res[j] = 'present'; scopy[k] = ''; }
      else res[j] = 'absent';
    }
    return res;
  }
  function render() {
    var grid = '';
    for (var r = 0; r < 6; r++) {
      grid += '<div class="wordle-row">';
      var row = rows[r];
      for (var c = 0; c < 5; c++) {
        var letter = '', cls = 'wordle-cell';
        if (row) { letter = row.g[c]; cls += ' ' + row.fb[c]; }
        else if (r === rows.length && c < cur.length) letter = cur[c];
        grid += '<div class="' + cls + '">' + letter + '</div>';
      }
      grid += '</div>';
    }
    var used = {};
    rows.forEach(function (row) {
      row.g.split('').forEach(function (ch, i) {
        var st = row.fb[i];
        if (!used[ch] || st === 'exact') used[ch] = st;
      });
    });
    var kb = '';
    KB.forEach(function (line) {
      kb += '<div class="kb-row">';
      line.split('').forEach(function (ch) {
        var st = used[ch] || '';
        kb += '<button class="kb-key' + (st ? ' ' + st : '') + '" data-k="' + ch + '"' + (st === 'absent' ? ' disabled' : '') + '>' + ch + '</button>';
      });
      kb += '</div>';
    });
    kb += '<div class="kb-row"><button class="kb-key wide" data-k="back">стирать</button><button class="kb-key wide" data-k="enter">ввод</button></div>';
    gameBody.innerHTML =
      '<div class="word-play" style="gap:14px">' +
        '<div class="mini-top"><span>Попытки: <b>' + rows.length + ' / 6</b></span><span>5 букв</span></div>' +
        '<div class="wordle-grid">' + grid + '</div>' +
        '<div class="kb">' + kb + '</div>' +
      '</div>';
    $$('.kb-key').forEach(function (b) {
      b.addEventListener('click', function () { press(b.dataset.k); });
    });
  }
  function press(k) {
    if (ended) return;
    if (k === 'back') { cur = cur.slice(0, -1); render(); return; }
    if (k === 'enter') return submit();
    if (cur.length < 5) { cur += k; render(); }
  }
  function submit() {
    if (ended || cur.length !== 5) { haptic(12); return; }
    var g = cur;
    var fb = feedback(g);
    rows.push({ g: g, fb: fb });
    cur = '';
    haptic(6);
    if (g === secret) { ended = true; return finish(true); }
    if (rows.length >= 6) { ended = true; return finish(false); }
    render();
  }
  function finish(won) {
    var rank = won ? (rows.length <= 3 ? 'с первой' : rows.length <= 5 ? 'угадал' : 'впритык') : 'слово ушло';
    gameFinish({
      icon: 'spell', score: won ? rows.length : '—', unit: won ? 'попыток' : '',
      rank: rank,
      stats: 'Слово: ' + secret,
      share: won ? 'Вордл: угадал «' + secret + '» за ' + rows.length + ' попыток' : 'Вордл: не угадал «' + secret + '»',
      again: begin
    });
  }
  lobby();
}

/* --- sokoban mini --- */
function startSokoban() {
  var MAP = [
    '######',
    '#    #',
    '# $$ #',
    '#    #',
    '# @..#',
    '######'
  ];
  var H = MAP.length, W = MAP[0].length, walls = {}, targets = {}, player = null, boxes = [], moves = 0, ended = false;
  gameCleanup = function () { document.removeEventListener('keydown', onKey); };
  function lobby() { gameLobby('archive', 'Сокобан', 'Толкай ящики на точки. Свайп, стрелки или кнопки.', 'Начать', begin); }
  function begin() {
    ended = false; moves = 0;
    walls = {}; targets = {}; boxes = []; player = null;
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var ch = MAP[y][x];
      if (ch === '#') walls[y * W + x] = true;
      if (ch === '.') targets[y * W + x] = true;
      if (ch === '$') boxes.push({ x: x, y: y });
      if (ch === '@') player = { x: x, y: y };
    }
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Ходы: <b id="skMoves">0</b></span><span>ящики на точках</span></div>' +
        '<div class="board-grid" id="skGrid" style="grid-template-columns:repeat(' + W + ',1fr)"></div>' +
        '<div class="ctl-row">' +
          '<button class="snake-btn" data-dir="left" aria-label="Влево">' + ICONS.chevLeft + '</button>' +
          '<button class="snake-btn" data-dir="up" aria-label="Вверх">' + ICONS.chevUp + '</button>' +
          '<button class="snake-btn" data-dir="down" aria-label="Вниз">' + ICONS.chevDown + '</button>' +
          '<button class="snake-btn" data-dir="right" aria-label="Вправо">' + ICONS.chevRight + '</button>' +
        '</div>' +
      '</div>';
    $$('.ctl-row .snake-btn').forEach(function (b) {
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); move(b.dataset.dir); });
    });
    var g = $('#skGrid');
    if (g) {
      var start = null;
      g.addEventListener('pointerdown', function (e) { start = { x: e.clientX, y: e.clientY }; });
      g.addEventListener('pointerup', function (e) {
        if (!start) return;
        var dx = e.clientX - start.x, dy = e.clientY - start.y;
        start = null;
        if (Math.abs(dx) < 20 && Math.abs(dy) < 20) return;
        if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 'right' : 'left');
        else move(dy > 0 ? 'down' : 'up');
      });
    }
    document.addEventListener('keydown', onKey);
    render();
  }
  function onKey(e) {
    if (ended) return;
    if (e.key === 'ArrowUp') move('up');
    else if (e.key === 'ArrowDown') move('down');
    else if (e.key === 'ArrowLeft') move('left');
    else if (e.key === 'ArrowRight') move('right');
  }
  function boxAt(x, y) {
    for (var i = 0; i < boxes.length; i++) if (boxes[i].x === x && boxes[i].y === y) return i;
    return -1;
  }
  function move(d) {
    if (ended || !player) return;
    var dx = d === 'right' ? 1 : d === 'left' ? -1 : 0;
    var dy = d === 'down' ? 1 : d === 'up' ? -1 : 0;
    var nx = player.x + dx, ny = player.y + dy;
    if (walls[ny * W + nx]) return;
    var bi = boxAt(nx, ny);
    if (bi >= 0) {
      var bx = nx + dx, by = ny + dy;
      if (walls[by * W + bx] || boxAt(bx, by) >= 0) return;
      boxes[bi].x = bx; boxes[bi].y = by;
    }
    player.x = nx; player.y = ny;
    moves++;
    haptic(4);
    var m = $('#skMoves'); if (m) m.textContent = moves;
    if (boxes.every(function (b) { return targets[b.y * W + b.x]; })) { ended = true; document.removeEventListener('keydown', onKey); return finish(); }
    render();
  }
  function render() {
    var g = $('#skGrid'); if (!g) return;
    var html = '';
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var idx = y * W + x, inner = '';
      if (walls[idx]) inner = '';
      else {
        if (targets[idx]) inner += '<span class="soko-target"></span>';
        if (boxAt(x, y) >= 0) inner = '<span class="soko-box"></span>';
        if (player && player.x === x && player.y === y) inner = '<span class="soko-player"></span>';
      }
      html += '<button class="board-cell soko-cell' + (walls[idx] ? ' wall' : '') + '" disabled style="' + (walls[idx] ? 'background:var(--surface-3)' : '') + '">' + inner + '</button>';
    }
    g.innerHTML = html;
  }
  function finish() {
    var rank = moves <= 25 ? 'идеально' : moves <= 45 ? 'хорошо' : 'добрался';
    gameFinish({
      icon: 'archive', score: moves, unit: 'ходов', rank: rank,
      stats: 'Все ящики на точках',
      share: 'Сокобан: ' + moves + ' ходов — ' + rank,
      again: begin
    });
  }
  lobby();
}


/* --- quiz engine --- */
function makeQuiz(data) {
  return function () {
    var bag = timerBag(), items = [], idx = 0, score = 0, wrong = 0, ended = false;
    gameCleanup = bag.clear;
    function lobby() { gameLobby(data.icon, data.title, data.desc, 'Начать', begin); }
    function begin() {
      bag.clear(); ended = false; score = 0; wrong = 0; idx = 0;
      items = shuffleArr(data.items.slice()).slice(0, Math.min(10, data.items.length));
      renderQ();
    }
    function renderQ() {
      var cur = items[idx];
      var opts = shuffleArr([cur.a].concat(cur.w));
      gameBody.innerHTML =
        '<div class="word-play">' +
          '<div class="mini-top"><span>Вопрос: <b>' + (idx + 1) + ' / ' + items.length + '</b></span><span>ошибки: <b>' + wrong + '</b></span></div>' +
          '<div class="math-expr" style="font-size:var(--text-xl);letter-spacing:0;padding:var(--sp-5)">' + cur.q + '</div>' +
          '<div class="math-grid">' + opts.map(function (o) { return '<button class="math-opt" data-v="' + o + '" style="font-size:var(--text-md)">' + o + '</button>'; }).join('') + '</div>' +
        '</div>';
      $$('#gameBody .math-opt').forEach(function (b) {
        b.addEventListener('click', function () { answer(b.dataset.v, b); });
      });
    }
    function answer(v, btn) {
      if (ended) return;
      var cur = items[idx];
      if (v === cur.a) {
        score++; btn.classList.add('correct'); blip(); haptic(6);
      } else {
        wrong++; btn.classList.add('wrong'); haptic(15);
        if (wrong >= 3) { ended = true; bag.clear(); return finish(); }
      }
      idx++;
      if (idx >= items.length) { ended = true; bag.clear(); return finish(); }
      bag.after(renderQ, 420);
    }
    function finish() {
      var rank = score >= 9 ? 'знаток' : score >= 6 ? 'эрудит' : score >= 3 ? 'неплохо' : 'ещё раз';
      gameFinish({
        icon: data.icon, score: score, unit: 'верных', rank: rank,
        stats: 'Ошибок: ' + wrong + ' из ' + items.length,
        share: data.title + ': ' + score + ' верных — ' + rank,
        again: begin
      });
    }
    lobby();
  };
}
var QUIZ_CAPITALS = [
  { q: 'Столица Франции?', a: 'Париж', w: ['Лондон','Рим','Берлин'] },
  { q: 'Столица Японии?', a: 'Токио', w: ['Сеул','Пекин','Бангкок'] },
  { q: 'Столица Италии?', a: 'Рим', w: ['Венеция','Неаполь','Милан'] },
  { q: 'Столица Испании?', a: 'Мадрид', w: ['Барселона','Валенсия','Севилья'] },
  { q: 'Столица Германии?', a: 'Берлин', w: ['Мюнхен','Гамбург','Кёльн'] },
  { q: 'Столица Канады?', a: 'Оттава', w: ['Торонто','Ванкувер','Монреаль'] },
  { q: 'Столица Австралии?', a: 'Канберра', w: ['Сидней','Мельбурн','Перт'] },
  { q: 'Столица Бразилии?', a: 'Бразилиа', w: ['Рио-де-Жанейро','Сан-Паулу','Салвадор'] },
  { q: 'Столица Египта?', a: 'Каир', w: ['Александрия','Гиза','Луксор'] },
  { q: 'Столица Индии?', a: 'Нью-Дели', w: ['Мумбаи','Калькутта','Ченнаи'] },
  { q: 'Столица Китая?', a: 'Пекин', w: ['Шанхай','Гонконг','Сиань'] },
  { q: 'Столица Норвегии?', a: 'Осло', w: ['Берген','Тронхейм','Ставангер'] }
];
var QUIZ_ANTONYMS = [
  { q: 'Антоним слова «горячий»?', a: 'холодный', w: ['тёплый','жаркий','острый'] },
  { q: 'Антоним слова «быстрый»?', a: 'медленный', w: ['бойкий','скорый','шустрый'] },
  { q: 'Антоним слова «большой»?', a: 'маленький', w: ['огромный','гигантский','крупный'] },
  { q: 'Антоним слова «молодой»?', a: 'старый', w: ['юный','свежий','новый'] },
  { q: 'Антоним слова «сильный»?', a: 'слабый', w: ['крепкий','мощный','дужий'] },
  { q: 'Антоним слова «мокрый»?', a: 'сухой', w: ['влажный','сырой','промокший'] },
  { q: 'Антоним слова «громкий»?', a: 'тихий', w: ['звучный','ясный','громогласный'] },
  { q: 'Антоним слова «тяжёлый»?', a: 'лёгкий', w: ['весомый','грузный','плотный'] },
  { q: 'Антоним слова «добрый»?', a: 'злой', w: ['ласковый','милый','хороший'] },
  { q: 'Антоним слова «светлый»?', a: 'тёмный', w: ['ясный','бледный','светящийся'] }
];
var QUIZ_SYNONYMS = [
  { q: 'Синоним слова «счастливый»?', a: 'радостный', w: ['грустный','усталый','спокойный'] },
  { q: 'Синоним слова «большой»?', a: 'огромный', w: ['крошечный','узкий','низкий'] },
  { q: 'Синоним слова «красивый»?', a: 'прекрасный', w: ['страшный','обычный','скромный'] },
  { q: 'Синоним слова «трудный»?', a: 'сложный', w: ['лёгкий','простой','ясный'] },
  { q: 'Синоним слова «начало»?', a: 'старт', w: ['конец','середина','край'] },
  { q: 'Синоним слова «друг»?', a: 'приятель', w: ['враг','сосед','знакомый'] },
  { q: 'Синоним слова «храбрый»?', a: 'смелый', w: ['боязливый','тихий','ловкий'] },
  { q: 'Синоним слова «быстрый»?', a: 'скорый', w: ['медленный','вялый','тихий'] }
];
var QUIZ_TRANSLATE = [
  { q: 'Как переводится «apple»?', a: 'яблоко', w: ['груша','слива','вишня'] },
  { q: 'Как переводится «house»?', a: 'дом', w: ['дерево','улица','комната'] },
  { q: 'Как переводится «water»?', a: 'вода', w: ['воздух','сок','молоко'] },
  { q: 'Как переводится «book»?', a: 'книга', w: ['ручка','тетрадь','письмо'] },
  { q: 'Как переводится «timer»?', a: 'таймер', w: ['часы','секундомер','будильник'] },
  { q: 'Как переводится «game»?', a: 'игра', w: ['спорт','матч','турнир'] },
  { q: 'Как переводится «music»?', a: 'музыка', w: ['песня','нота','звук'] },
  { q: 'Как переводится «friend»?', a: 'друг', w: ['брат','сосед','враг'] }
];
var QUIZ_SCIENCE = [
  { q: 'H₂O — это…', a: 'вода', w: ['кислород','водород','соль'] },
  { q: 'Солнце — это…', a: 'звезда', w: ['планета','комета','спутник'] },
  { q: 'Скорость света примерно…', a: '300 000 км/с', w: ['300 км/с','3 000 км/с','30 000 000 км/с'] },
  { q: 'Луна — это…', a: 'спутник Земли', w: ['планета','астероид','комета'] },
  { q: 'Самая большая планета Солнечной системы?', a: 'Юпитер', w: ['Сатурн','Нептун','Земля'] },
  { q: 'Вода кипит при…', a: '100 °C', w: ['50 °C','80 °C','120 °C'] },
  { q: 'Химический символ кислорода?', a: 'O', w: ['H','C','Au'] },
  { q: 'Химический символ углерода?', a: 'C', w: ['O','U','Ca'] },
  { q: 'ДНК хранит…', a: 'наследственную информацию', w: ['энергию','воздух','тепло'] },
  { q: 'Первый закон Ньютона — про…', a: 'инерцию', w: ['гравитацию','трение','магнит'] }
];
var QUIZ_HISTORY = [
  { q: 'Первый человек в космосе?', a: 'Гагарин', w: ['Терешкова','Армстронг','Титов'] },
  { q: 'Год окончания Второй мировой?', a: '1945', w: ['1941','1943','1950'] },
  { q: 'Год крещения Руси?', a: '988', w: ['862','1054','1147'] },
  { q: 'Первый президент США?', a: 'Вашингтон', w: ['Линкольн','Джефферсон','Адамс'] },
  { q: 'Куликовская битва была в…', a: '1380', w: ['1240','1382','1480'] },
  { q: 'Первый полёт братьев Райт — год?', a: '1903', w: ['1899','1914','1930'] },
  { q: 'Колумб достиг Америки в…', a: '1492', w: ['1500','1453','1517'] },
  { q: 'Октябрьская революция — год?', a: '1917', w: ['1905','1922','1914'] }
];

/* --- cards: shared deck --- */
function freshDeck() {
  var d = [];
  for (var s = 0; s < 4; s++) for (var r = 2; r <= 14; r++) d.push({ s: s, r: r });
  return shuffleArr(d);
}
function cardLabel(c) {
  var ranks = { 11: 'J', 12: 'Q', 13: 'K', 14: 'A' };
  return (ranks[c.r] || c.r) + '♠♥♦♣'.charAt(c.s);
}
function cardHtml(c, faceDown) {
  if (faceDown) return '<div class="playing-card down">?</div>';
  var red = c.s === 1 || c.s === 2;
  return '<div class="playing-card' + (red ? ' red' : '') + '">' + cardLabel(c) + '</div>';
}

/* --- blackjack --- */
function startBlackjack() {
  var deck = [], player = [], dealer = [], chips = 100, bet = 10, busy = false, ended = false;
  var bag = timerBag();
  gameCleanup = bag.clear;
  function val(hand) {
    var t = 0, aces = 0;
    hand.forEach(function (c) { if (c.r === 14) { aces++; t += 11; } else t += Math.min(10, c.r); });
    while (t > 21 && aces) { t -= 10; aces--; }
    return t;
  }
  function lobby() { gameLobby('dice', 'Блэкджек', 'Набери 21 или ближе. Дилер останавливается на 17.', 'Начать', begin); }
  function begin() {
    bag.clear(); chips = 100; ended = false;
    deal();
  }
  function deal() {
    busy = true;
    deck = freshDeck();
    bet = Math.min(20, Math.max(10, Math.floor(chips / 10) * 10 || 10));
    if (chips <= 0) return;
    chips -= bet;
    player = [deck.pop(), deck.pop()];
    dealer = [deck.pop(), deck.pop()];
    render();
    if (val(player) === 21) {
      bag.after(function () { settle(true); }, 500);
    } else busy = false;
  }
  function render(maskDealer) {
    var dHtml = dealer.map(function (c, i) { return cardHtml(c, maskDealer && i === 1); }).join('');
    var pHtml = player.map(function (c) { return cardHtml(c, false); }).join('');
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Фишки: <b>' + chips + '</b></span><span>ставка ' + bet + '</span></div>' +
        '<div class="bj-row"><span class="bj-label">ИИ ' + (maskDealer ? '?' : val(dealer)) + '</span>' + dHtml + '</div>' +
        '<div class="bj-row"><span class="bj-label">Ты ' + val(player) + '</span>' + pHtml + '</div>' +
        '<div class="dpad-row">' +
          '<button class="g-tonal" id="bjHit" ' + (busy ? 'disabled' : '') + '>Ещё</button>' +
          '<button class="g-btn" id="bjStand" ' + (busy ? 'disabled' : '') + '>Хватит</button>' +
        '</div>' +
        '<div class="word-hint">21 — блек-джек платит 3:2</div>' +
      '</div>';
    var hit = $('#bjHit'), st = $('#bjStand');
    if (hit) hit.onclick = function () { if (!busy) hitCard(); };
    if (st) st.onclick = function () { if (!busy) stand(); };
  }
  function hitCard() {
    player.push(deck.pop()); haptic(5);
    render(true);
    if (val(player) > 21) { busy = true; bag.after(function () { settle(false); }, 500); }
  }
  function stand() {
    busy = true;
    render(false);
    bag.after(function () {
      while (val(dealer) < 17) dealer.push(deck.pop());
      render(false);
      var pv = val(player), dv = val(dealer);
      if (pv > 21 || (dv <= 21 && dv > pv)) settle(false);
      else settle(true);
    }, 550);
  }
  function settle(won) {
    if (player.length === 2 && val(player) === 21 && won) chips += bet * 2.5;
    else if (won) chips += bet * 2;
    chips = Math.floor(chips);
    busy = false; ended = true;
    var bj = player.length === 2 && val(player) === 21;
    var dv = val(dealer), pv = val(player);
    gameFinish({
      icon: 'dice', score: chips, unit: 'фишек', rank: bj ? 'блек-джек' : won ? 'победа' : 'проигрыш',
      stats: 'Ты: ' + pv + ' · ИИ: ' + dv,
      share: 'Блэкджек: ' + chips + ' фишек' + (bj ? ' (блек-джек!)' : ''),
      again: begin
    });
  }
  lobby();
}

/* --- war --- */
function startWar() {
  var bag = timerBag(), left = [], right = [], rounds = 0, active = false;
  gameCleanup = bag.clear;
  function lobby() { gameLobby('layers', 'Война', 'Карты сравниваются, старшая забирает обе. Тузы — старшие.', 'Начать', begin); }
  function begin() {
    bag.clear(); rounds = 0;
    var d = freshDeck();
    left = d.slice(0, 26); right = d.slice(26, 52);
    render(null, null, '');
    bag.every(function () { playRound(); }, 900);
  }
  function playRound() {
    if (!left.length || !right.length) { bag.clear(); return finish(); }
    rounds++;
    var a = left.shift(), b = right.shift();
    var pile = [a, b];
    if (a.r === b.r) {
      for (var k = 0; k < 3; k++) { if (left.length) pile.push(left.shift()); if (right.length) pile.push(right.shift()); }
      a = left.shift(); b = right.shift();
      if (!a || !b) { bag.clear(); return finish(); }
      pile.push(a, b);
    }
    if (a.r > b.r) left = left.concat(pile); else right = right.concat(pile);
    haptic(4);
    render(a, b, 'раунд ' + rounds);
    if (!left.length || !right.length) { bag.clear(); bag.after(finish, 600); }
  }
  function render(a, b, note) {
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Ты: <b>' + left.length + '</b></span><span>ИИ: <b>' + right.length + '</b></span></div>' +
        '<div class="bj-row">' + (b ? cardHtml(b, false) : '<div class="playing-card down">?</div>') + (a ? cardHtml(a, false) : '<div class="playing-card down">?</div>') + '</div>' +
        '<div class="word-hint">' + note + '</div>' +
      '</div>';
  }
  function finish() {
    var won = left.length > right.length;
    gameFinish({
      icon: 'layers', score: left.length, unit: 'карт', rank: won ? 'победа' : left.length === right.length ? 'ничья' : 'поражение',
      stats: 'Раундов: ' + rounds,
      share: 'Война: ' + left.length + ' карт против ' + right.length,
      again: begin
    });
  }
  lobby();
}

/* --- higher lower --- */
function startHigherLower() {
  var bag = timerBag(), deck = [], cur = null, score = 0, lives = 3, ended = false;
  gameCleanup = bag.clear;
  function lobby() { gameLobby('trending', 'Выше или ниже', 'Угадывай следующую карту. 3 ошибки — конец.', 'Начать', begin); }
  function begin() {
    bag.clear(); ended = false; score = 0; lives = 3;
    deck = freshDeck();
    cur = deck.pop();
    render();
  }
  function render(msg) {
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Счёт: <b>' + score + '</b></span><span>жизни: <b>' + lives + '</b></span></div>' +
        '<div class="bj-row">' + cardHtml(cur, false) + '<div class="playing-card down">?</div></div>' +
        '<div class="dpad-row">' +
          '<button class="g-tonal" id="hlLow">ниже</button>' +
          '<button class="g-tonal" id="hlEq">равна</button>' +
          '<button class="g-btn" id="hlHigh">выше</button>' +
        '</div>' +
        '<div class="word-hint">' + (msg || 'следующая карта?') + '</div>' +
      '</div>';
    $('#hlLow').onclick = function () { guess(-1); };
    $('#hlEq').onclick = function () { guess(0); };
    $('#hlHigh').onclick = function () { guess(1); };
  }
  function guess(g) {
    if (ended || !deck.length) return finish();
    var nxt = deck.pop();
    var rel = nxt.r > cur.r ? 1 : nxt.r < cur.r ? -1 : 0;
    var ok = g === rel;
    if (ok) { score++; blip(); haptic(6); }
    else { lives--; haptic(15); }
    cur = nxt;
    if (lives <= 0) { ended = true; bag.clear(); return finish(); }
    render(ok ? 'верно' : rel === 0 ? 'равна была' : 'мимо');
  }
  function finish() {
    var rank = score >= 15 ? 'экстрасенс' : score >= 8 ? 'чутьё' : 'азарт';
    gameFinish({
      icon: 'trending', score: score, unit: 'очков', rank: rank,
      stats: 'Ошибок: ' + (3 - Math.max(0, lives)),
      share: 'Выше или ниже: ' + score + ' подряд угаданных карт',
      again: begin
    });
  }
  lobby();
}

/* --- poker dice --- */
function startPokerDice() {
  var bag = timerBag(), dice = [], held = [false,false,false,false,false], rolls = 0, round = 1, total = 0, ended = false;
  gameCleanup = bag.clear;
  function lobby() { gameLobby('dice', 'Покер на костях', '5 костей, 3 броска. Собери лучшую комбинацию.', 'Начать', begin); }
  function begin() {
    bag.clear(); ended = false; round = 1; total = 0;
    newRound();
  }
  function newRound() {
    dice = [1,1,1,1,1].map(function () { return 1 + rnd(6); });
    held = [false,false,false,false,false];
    rolls = 0;
    renderQ();
  }
  function scoreOf(ds) {
    var counts = [0,0,0,0,0,0,0];
    ds.forEach(function (d) { counts[d]++; });
    var sorted = ds.slice().sort(function (a, b) { return a - b; }).join('');
    var pairs = counts.filter(function (c) { return c === 2; }).length;
    var has = function (n) { return counts.indexOf(n) >= 0; };
    if (has(4)) return { pts: 50, name: 'каре' };
    if (has(3) && has(2)) return { pts: 25, name: 'фулл-хаус' };
    if (sorted === '12345' || sorted === '23456') return { pts: 20, name: 'стрит' };
    if (has(3)) return { pts: 15, name: 'тройка' };
    if (pairs === 2) return { pts: 10, name: 'две пары' };
    if (pairs === 1) { var v = 0; for (var i = 1; i <= 6; i++) if (counts[i] === 2) v = i; return { pts: 5 + v, name: 'пара ' + v }; }
    return { pts: Math.max.apply(null, ds), name: 'старшая ' + Math.max.apply(null, ds) };
  }
  function renderQ(msg) {
    var sc = scoreOf(dice);
    var dieHtml = dice.map(function (d, i) {
      return '<button class="dice-die' + (held[i] ? ' held' : '') + '" data-i="' + i + '" aria-label="кость ' + d + '">' + d + '</button>';
    }).join('');
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Раунд: <b>' + round + ' / 5</b></span><span>сумма: <b>' + total + '</b></span></div>' +
        '<div class="dice-row">' + dieHtml + '</div>' +
        '<div class="word-hint">' + (msg || 'тап по кости — удержать · осталось бросков: ' + (3 - rolls)) + '</div>' +
        '<div class="dpad-row"><button class="g-btn" id="pdRoll">' + (rolls === 0 ? 'Бросить' : rolls < 3 ? 'Перебросить' : 'Готово') + '</button></div>' +
      '</div>';
    $$('.dice-die').forEach(function (b) {
      b.addEventListener('click', function () {
        if (rolls === 0 || rolls >= 3) return;
        var i = parseInt(b.dataset.i, 10);
        held[i] = !held[i]; haptic(4); renderQ();
      });
    });
    var rb = $('#pdRoll');
    if (rb) rb.onclick = function () { roll(); };
    void sc;
  }
  function roll() {
    if (ended) return;
    if (rolls === 0) { rolls = 1; dice = dice.map(function () { return 1 + rnd(6); }); haptic(6); renderQ(); return; }
    if (rolls < 3) {
      dice = dice.map(function (d, i) { return held[i] ? d : 1 + rnd(6); });
      rolls++; haptic(6); blip(); renderQ(); return;
    }
    var sc = scoreOf(dice);
    total += sc.pts;
    if (round >= 5) { ended = true; return finish(); }
    round++;
    newRound();
    toast('Комбинация: ' + sc.name + ' (+' + sc.pts + ')');
  }
  function finish() {
    var rank = total >= 120 ? 'покер-профи' : total >= 70 ? 'крепкая рука' : 'везение';
    gameFinish({
      icon: 'dice', score: total, unit: 'очков', rank: rank,
      stats: '5 раундов · лучшие: каре 50 · стрит 20',
      share: 'Покер на костях: ' + total + ' очков за 5 раундов — ' + rank,
      again: begin
    });
  }
  lobby();
}


/* --- eight queens --- */
function startQueens() {
  var N = 8, queens = {}, ended = false;
  gameCleanup = function () {};
  function lobby() { gameLobby('crown', 'Ферзи', 'Расставь 8 ферзей так, чтобы они не били друг друга.', 'Начать', begin); }
  function begin() {
    queens = {}; ended = false;
    render();
  }
  function conflicts(cell) {
    var x = cell % N, y = Math.floor(cell / N), out = [];
    for (var q in queens) {
      if (!queens[q]) continue;
      var qi = parseInt(q, 10), qx = qi % N, qy = Math.floor(qi / N);
      if (qx === x || qy === y || Math.abs(qx - x) === Math.abs(qy - y)) out.push(qi);
    }
    return out;
  }
  function render() {
    var cells = '', placed = 0;
    for (var i = 0; i < N * N; i++) {
      var has = !!queens[i];
      if (has) placed++;
      var bad = has && conflicts(i).length > 0;
      cells += '<button class="board-cell' + (bad ? ' sudoku-bad' : '') + '" data-i="' + i + '">' + (has ? '♛' : '') + '</button>';
    }
    var valid = true;
    for (var q in queens) if (queens[q] && conflicts(parseInt(q, 10)).length) valid = false;
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Ферзи: <b>' + placed + ' / 8</b></span><button class="g-toggle" id="qqReset">сброс</button></div>' +
        '<div class="board-grid" style="grid-template-columns:repeat(' + N + ',1fr)">' + cells + '</div>' +
        '<div class="word-hint">' + (valid ? 'конфликтов нет' : 'есть бьющие пары') + '</div>' +
      '</div>';
    $('#qqReset').onclick = function () { queens = {}; render(); };
    $$('#gameBody .board-cell').forEach(function (b) {
      b.addEventListener('click', function () {
        if (ended) return;
        var i = parseInt(b.dataset.i, 10);
        queens[i] = !queens[i];
        haptic(4);
        var count = Object.keys(queens).filter(function (k) { return queens[k]; }).length;
        if (count === 8) {
          var ok = true;
          for (var q in queens) if (queens[q] && conflicts(parseInt(q, 10)).length) ok = false;
          if (ok) { ended = true; return finish(); }
        }
        render();
      });
    });
  }
  function finish() {
    gameFinish({
      icon: 'crown', score: 8, unit: 'ферзей', rank: 'решён',
      stats: 'Никто никого не бьёт',
      share: 'Ферзи: расставил всех восьмерых без конфликтов',
      again: begin
    });
  }
  lobby();
}

/* --- dots and boxes --- */
function startDots() {
  var bag = timerBag(), B = 3, H = null, V = null, own = null, turn = 1, over = false;
  gameCleanup = bag.clear;
  function lobby() { gameLobby('grid', 'Точки и квадраты', 'Ставь стороны квадратов. Замкнул квадрат — ход ещё раз.', 'Начать', begin); }
  function begin() {
    bag.clear(); over = false; turn = 1;
    H = [[0,0,0],[0,0,0],[0,0,0],[0,0,0]];
    V = [[0,0,0,0],[0,0,0,0],[0,0,0,0]];
    own = [[0,0,0],[0,0,0],[0,0,0]];
    render();
  }
  function boxDone(bx, by) { return H[by][bx] && H[by + 1][bx] && V[by][bx] && V[by][bx + 1]; }
  function claimBoxes(p) {
    var gained = 0;
    for (var by = 0; by < B; by++) for (var bx = 0; bx < B; bx++) {
      if (!own[by][bx] && boxDone(bx, by)) { own[by][bx] = p; gained++; }
    }
    return gained;
  }
  function render() {
    var s1 = 0, s2 = 0;
    own.forEach(function (r) { r.forEach(function (v) { if (v === 1) s1++; if (v === 2) s2++; }); });
    var html = '<div class="db-grid">';
    for (var r = 0; r < 2 * B + 1; r++) {
      for (var c = 0; c < 2 * B + 1; c++) {
        if (r % 2 === 0 && c % 2 === 0) {
          html += '<span class="db-dot"></span>';
        } else if (r % 2 === 0) {
          var bx = Math.floor(c / 2);
          html += '<button class="db-edge db-h' + (H[r / 2][bx] ? ' on' : '') + '" data-t="h" data-r="' + (r / 2) + '" data-c="' + bx + '"></button>';
        } else if (c % 2 === 0) {
          var by = Math.floor(r / 2);
          html += '<button class="db-edge db-v' + (V[by][c / 2] ? ' on' : '') + '" data-t="v" data-r="' + by + '" data-c="' + (c / 2) + '"></button>';
        } else {
          var by2 = Math.floor(r / 2), bx2 = Math.floor(c / 2);
          var cls = own[by2][bx2] === 1 ? ' own1' : own[by2][bx2] === 2 ? ' own2' : '';
          html += '<span class="db-box' + cls + '"></span>';
        }
      }
    }
    html += '</div>';
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Ты: <b>' + s1 + '</b></span><span>ход: <b>' + (turn === 1 ? 'ты' : 'ИИ') + '</b></span><span>ИИ: <b>' + s2 + '</b></span></div>' +
        html +
      '</div>';
    $$('.db-edge').forEach(function (b) {
      b.addEventListener('click', function () {
        if (over || turn !== 1) return;
        playEdge(b.dataset.t, parseInt(b.dataset.r, 10), parseInt(b.dataset.c, 10), 1);
      });
    });
  }
  function playEdge(t, r2, c2, p) {
    if (t === 'h') { if (H[r2][c2]) return false; H[r2][c2] = 1; }
    else { if (V[r2][c2]) return false; V[r2][c2] = 1; }
    haptic(5);
    var gained = claimBoxes(p);
    if (gained) { blip(); }
    if (own.flat().every(Boolean)) { over = true; bag.clear(); return finish(); }
    render();
    if (!gained) {
      turn = p === 1 ? 2 : 1;
      render();
      if (turn === 2) bag.after(aiMove, 500);
    } else if (p === 2) {
      bag.after(aiMove, 500);
    }
    return true;
  }
  function aiMove() {
    if (over) return;
    var moves = [];
    for (var r3 = 0; r3 <= B; r3++) for (var c3 = 0; c3 < B; c3++) if (!H[r3][c3]) moves.push({ t: 'h', r: r3, c: c3 });
    for (var r4 = 0; r4 < B; r4++) for (var c4 = 0; c4 <= B; c4++) if (!V[r4][c4]) moves.push({ t: 'v', r: r4, c: c4 });
    if (!moves.length) return;
    function completes(m) {
      var hh = H.map(function (x) { return x.slice(); }), vv = V.map(function (x) { return x.slice(); });
      if (m.t === 'h') hh[m.r][m.c] = 1; else vv[m.r][m.c] = 1;
      for (var by = 0; by < B; by++) for (var bx = 0; bx < B; bx++) {
        if (!own[by][bx] && hh[by][bx] && hh[by + 1][bx] && vv[by][bx] && vv[by][bx + 1]) return true;
      }
      return false;
    }
    var win = moves.filter(completes);
    var pick = win.length ? win[rnd(win.length)] : moves[rnd(moves.length)];
    playEdge(pick.t, pick.r, pick.c, 2);
  }
  function finish() {
    var s1 = 0, s2 = 0;
    own.forEach(function (r) { r.forEach(function (v) { if (v === 1) s1++; if (v === 2) s2++; }); });
    var won = s1 > s2;
    gameFinish({
      icon: 'grid', score: s1 + ':' + s2, unit: '', rank: won ? 'победа' : s1 === s2 ? 'ничья' : 'поражение',
      stats: 'Квадратов: ты ' + s1 + ' · ИИ ' + s2,
      share: 'Точки и квадраты: ' + s1 + ':' + s2,
      again: begin
    });
  }
  lobby();
}

/* --- mahjong lite --- */
function startMahjong() {
  var bag = timerBag(), ROWS = 4, COLS = 6, tiles = [], sel = -1, moves = 0, begun = 0, ended = false;
  var POOL = ['bolt','palette','touch','music','trophy','aim','bug','calc','order','spell','help','plane'];
  gameCleanup = bag.clear;
  function lobby() { gameLobby('grid', 'Маджонг-лайт', 'Убирай пары свободных плиток. Свободна та, у которой слева или справа пусто.', 'Начать', begin); }
  function begin() {
    bag.clear(); ended = false; moves = 0; sel = -1; begun = Date.now();
    var icons = shuffleArr(POOL.slice()).slice(0, 12);
    tiles = [];
    for (var r = 0; r < ROWS; r++) {
      var trio = [icons[r * 3], icons[r * 3 + 1], icons[r * 3 + 2]];
      tiles.push([trio[0], trio[1], trio[2], trio[2], trio[1], trio[0]]);
    }
    render();
    bag.every(function () {
      var t = $('#mjTime'); if (t) t.textContent = ((Date.now() - begun) / 1000).toFixed(1) + ' с';
    }, 100);
  }
  function isFree(x, y) {
    if (!tiles[y][x]) return false;
    var leftFree = x === 0 || !tiles[y][x - 1];
    var rightFree = x === COLS - 1 || !tiles[y][x + 1];
    return leftFree || rightFree;
  }
  function render() {
    var html = '';
    for (var y = 0; y < ROWS; y++) for (var x = 0; x < COLS; x++) {
      var v = tiles[y][x];
      var idx = y * COLS + x;
      html += '<button class="board-cell mah-tile' + (v ? (isFree(x, y) ? ' free' : '') : ' gone') + (sel === idx ? ' sel' : '') + '" data-x="' + x + '" data-y="' + y + '"' + (v ? '' : ' disabled') + '>' + (v ? (ICONS[v] || '') : '') + '</button>';
    }
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Ходы: <b id="mjMoves">' + moves + '</b></span><span id="mjTime">0.0 с</span></div>' +
        '<div class="board-grid" id="mjGrid" style="grid-template-columns:repeat(' + COLS + ',1fr)">' + html + '</div>' +
        '<div class="word-hint">свободны крайние и те, у кого сбоку пусто</div>' +
      '</div>';
    $$('#mjGrid .mah-tile').forEach(function (b) {
      b.addEventListener('click', function () { tap(parseInt(b.dataset.x, 10), parseInt(b.dataset.y, 10)); });
    });
  }
  function tap(x, y) {
    if (ended) return;
    var idx = y * COLS + x;
    if (!tiles[y][x]) return;
    if (sel < 0) {
      if (!isFree(x, y)) { haptic(12); return; }
      sel = idx; haptic(4); render(); return;
    }
    if (sel === idx) { sel = -1; render(); return; }
    var sx = sel % COLS, sy = Math.floor(sel / COLS);
    if (!isFree(x, y)) { haptic(12); return; }
    if (tiles[sy][sx] === tiles[y][x]) {
      tiles[sy][sx] = null; tiles[y][x] = null;
      sel = -1; moves++; haptic(6); blip();
      var m = $('#mjMoves'); if (m) m.textContent = moves;
      var any = false;
      tiles.forEach(function (r) { r.forEach(function (v) { if (v) any = true; }); });
      if (!any) { ended = true; bag.clear(); return finish(); }
      render();
    } else {
      haptic(15);
      sel = isFree(x, y) ? idx : -1;
      render();
    }
  }
  function finish() {
    var ms = Date.now() - begun;
    var rank = moves <= 14 ? 'мастер' : moves <= 22 ? 'хорошо' : 'добрался';
    gameFinish({
      icon: 'grid', score: moves, unit: 'ходов', rank: rank,
      stats: 'Время: ' + (ms / 1000).toFixed(1) + ' с',
      share: 'Маджонг-лайт: поле собрано за ' + moves + ' ходов',
      again: begin
    });
  }
  lobby();
}

/* --- sudoku 9x9 --- */
function startSudoku9() {
  var bag = timerBag(), sol = [], board = [], given = [], sel = -1, mistakes = 0, begun = 0, ended = false;
  gameCleanup = bag.clear;
  function lobby() { gameLobby('grid', 'Судоку 9×9', 'Классическое судоку: 1–9 без повторов в строках, столбцах и блоках 3×3.', 'Начать', begin); }
  function patternValue(r, c) { return (3 * (r % 3) + Math.floor(r / 3) + c) % 9 + 1; }
  function begin() {
    bag.clear(); ended = false; mistakes = 0; sel = -1; begun = Date.now();
    sol = []; board = []; given = [];
    for (var r = 0; r < 9; r++) for (var c = 0; c < 9; c++) sol.push(patternValue(r, c));
    board = sol.slice();
    var idxs = shuffleArr(Array.from({ length: 81 }, function (_, i) { return i; }));
    for (var k = 0; k < 32; k++) board[idxs[k]] = 0;
    for (var i = 0; i < 81; i++) given[i] = board[i] !== 0;
    render();
    bag.every(function () {
      var t = $('#sd9Time'); if (t) t.textContent = ((Date.now() - begun) / 1000).toFixed(1) + ' с';
    }, 100);
  }
  function render() {
    var cells = '';
    for (var i = 0; i < 81; i++) {
      var cls = 'board-cell sudoku-cell' + (i === sel ? ' sudoku-sel' : '') + (given[i] ? ' sudoku-given' : '');
      cells += '<button class="' + cls + '" data-i="' + i + '">' + (board[i] || '') + '</button>';
    }
    var keys = '';
    for (var n = 1; n <= 9; n++) keys += '<button class="key-btn" data-n="' + n + '">' + n + '</button>';
    keys += '<button class="key-btn erase" data-n="0">стереть</button>';
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Ошибки: <b id="sd9Err">' + mistakes + '</b></span><span id="sd9Time">0.0 с</span></div>' +
        '<div class="board-grid" id="sd9Grid" style="grid-template-columns:repeat(9,1fr)">' + cells + '</div>' +
        '<div class="keypad" style="grid-template-columns:repeat(5,1fr)">' + keys + '</div>' +
        '<div class="word-hint">выбери клетку, потом цифру</div>' +
      '</div>';
    $$('#sd9Grid .board-cell').forEach(function (b) {
      b.addEventListener('click', function () {
        var i = parseInt(b.dataset.i, 10);
        if (given[i]) return;
        sel = i; render();
      });
    });
    $$('.keypad .key-btn').forEach(function (b) {
      b.addEventListener('click', function () { put(parseInt(b.dataset.n, 10)); });
    });
  }
  function put(n) {
    if (ended || sel < 0) return;
    board[sel] = n;
    if (n !== 0 && n !== sol[sel]) { mistakes++; haptic(15); var e = $('#sd9Err'); if (e) e.textContent = mistakes; }
    else if (n !== 0) { haptic(5); blip(); }
    render();
    var won = true;
    for (var i = 0; i < 81; i++) if (board[i] !== sol[i]) { won = false; break; }
    if (won) { ended = true; bag.clear(); finish(); }
  }
  function finish() {
    var ms = Date.now() - begun;
    var rank = mistakes === 0 ? 'чисто' : mistakes <= 3 ? 'аккуратно' : 'добрался';
    gameFinish({
      icon: 'grid', score: mistakes, unit: 'ошибок', rank: rank,
      stats: 'Время: ' + (ms / 1000).toFixed(1) + ' с',
      share: 'Судоку 9×9: решено с ' + mistakes + ' ошибками за ' + (ms / 1000).toFixed(1) + ' с',
      again: begin
    });
  }
  lobby();
}

/* --- nonogram 10x10 --- */
function startNonogram10() {
  var PATTERN = [
    [0,0,0,0,1,1,0,0,0,0],
    [0,0,0,0,1,1,0,0,0,0],
    [0,0,0,1,1,1,1,0,0,0],
    [0,0,0,1,1,1,1,0,0,0],
    [0,0,1,1,1,1,1,1,0,0],
    [0,0,1,1,1,1,1,1,0,0],
    [0,1,1,1,1,1,1,1,1,0],
    [0,1,1,1,1,1,1,1,1,0],
    [0,0,1,1,0,0,1,1,0,0],
    [0,1,1,0,0,0,0,1,1,0]
  ];
  var N = 10, state = [], ended = false, begun = 0, bag = timerBag();
  gameCleanup = bag.clear;
  function clues(line) {
    var out = [], run = 0;
    line.forEach(function (v) { if (v) run++; else if (run) { out.push(run); run = 0; } });
    if (run) out.push(run);
    return out.length ? out : [0];
  }
  var rowClues = PATTERN.map(clues);
  var colClues = [];
  for (var c = 0; c < N; c++) colClues.push(clues(PATTERN.map(function (r) { return r[c]; })));
  function lobby() { gameLobby('image', 'Нонограмма 10×10', 'Закрашивай клетки по подсказкам. Повторный тап — крестик, потом пусто.', 'Начать', begin); }
  function begin() {
    bag.clear(); ended = false; begun = Date.now();
    state = [];
    for (var i = 0; i < N * N; i++) state.push(0);
    render();
    bag.every(function () {
      var t = $('#nc10Time'); if (t) t.textContent = ((Date.now() - begun) / 1000).toFixed(1) + ' с';
    }, 100);
  }
  function render() {
    var maxC = Math.max.apply(null, colClues.map(function (x) { return x.length; }));
    var head = '<span></span>';
    colClues.forEach(function (cl) {
      var col = [];
      for (var k = cl.length; k < maxC; k++) col.push('');
      col = col.concat(cl);
      head += '<span class="nc-clue">' + col.join('<br>') + '</span>';
    });
    var rows = '';
    for (var y = 0; y < N; y++) {
      rows += '<span class="nc-clue-row">' + rowClues[y].join(' ') + '</span>';
      for (var x = 0; x < N; x++) {
        var i = y * N + x;
        var cls = 'board-cell nc-cell' + (state[i] === 1 ? ' nc-filled' : state[i] === 2 ? ' nc-cross' : '');
        rows += '<button class="' + cls + '" data-i="' + i + '">' + (state[i] === 2 ? '×' : '') + '</button>';
      }
    }
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Нонограмма 10×10</span><span id="nc10Time">0.0 с</span></div>' +
        '<div class="nono-grid" style="grid-template-columns:auto repeat(' + N + ',1fr)">' + head + rows + '</div>' +
        '<div class="word-hint">тап: пусто → заливка → крестик</div>' +
      '</div>';
    $$('#gameBody .nc-cell').forEach(function (b) {
      b.addEventListener('click', function () { tap(parseInt(b.dataset.i, 10)); });
    });
  }
  function tap(i) {
    if (ended) return;
    state[i] = (state[i] + 1) % 3;
    haptic(4);
    render();
    var won = true;
    for (var k = 0; k < N * N; k++) if ((state[k] === 1) !== (PATTERN[Math.floor(k / N)][k % N] === 1)) { won = false; break; }
    if (won) { ended = true; bag.clear(); finish(); }
  }
  function finish() {
    var ms = Date.now() - begun;
    gameFinish({
      icon: 'image', score: (ms / 1000).toFixed(1), unit: 'с', rank: ms < 60000 ? 'быстро' : 'собрал',
      stats: 'Картинка 10×10 собрана',
      share: 'Нонограмма 10×10: собрал за ' + (ms / 1000).toFixed(1) + ' с',
      again: begin
    });
  }
  lobby();
}


/* --- runner --- */
function startRunner() {
  var W = 360, H = 480, ended = false, raf = 0, ctx = null, canvas = null;
  var py = 0, vy = 0, ground = H - 56, obs = [], score = 0, frame = 0, keys = {};
  var GRAV = 0.7, JUMP = -13;
  gameCleanup = function () {
    if (raf) cancelAnimationFrame(raf);
    document.removeEventListener('keydown', kd);
    document.removeEventListener('keyup', ku);
  };
  function lobby() { gameLobby('route', 'Бегун', 'Тапай, чтобы прыгать через блоки. Скорость растёт.', 'Начать', begin); }
  function begin() {
    var c = makeCanvas('тап — прыжок');
    if (!c) return;
    canvas = c.cv; ctx = c.ctx;
    canvas.width = W; canvas.height = H;
    py = ground; vy = 0; obs = []; score = 0; frame = 0; ended = false;
    canvas.addEventListener('pointerdown', jump);
    document.addEventListener('keydown', kd);
    document.addEventListener('keyup', ku);
    raf = requestAnimationFrame(loop);
  }
  function kd(e) { keys[e.key] = true; if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); jump(); } }
  function ku(e) { keys[e.key] = false; }
  function jump() {
    if (ended) return;
    if (py >= ground) { vy = JUMP; haptic(5); }
  }
  function loop() {
    if (!gameAlive || ended) return;
    frame++;
    vy += GRAV; py += vy;
    if (py > ground) { py = ground; vy = 0; }
    var speed = 5 + frame / 900;
    if (frame % Math.max(34, 62 - Math.floor(frame / 400)) === 0) obs.push({ x: W + 20, w: 22 + Math.random() * 18, h: 26 + Math.random() * 26 });
    for (var i = obs.length - 1; i >= 0; i--) {
      var o = obs[i];
      o.x -= speed;
      if (o.x + o.w < 0) { obs.splice(i, 1); score++; continue; }
      if (70 + 22 > o.x && 70 < o.x + o.w && py > ground - o.h) { ended = true; if (raf) cancelAnimationFrame(raf); return finish(); }
    }
    draw(speed);
    raf = requestAnimationFrame(loop);
  }
  function draw(speed) {
    var accent = cssVar('--accent', '#95d600'), strong = cssVar('--strong', '#e9ecef'), danger = cssVar('--danger', '#e06c75'), muted = cssVar('--muted', '#7b8495'), border = cssVar('--border', '#202632');
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = border;
    ctx.beginPath(); ctx.moveTo(0, ground + 22); ctx.lineTo(W, ground + 22); ctx.stroke();
    ctx.fillStyle = danger;
    obs.forEach(function (o) { ctx.fillRect(o.x, ground + 22 - o.h, o.w, o.h); });
    ctx.fillStyle = accent;
    ctx.fillRect(58, py - (ground - py === 0 ? 34 : 30), 24, 34);
    ctx.fillStyle = strong;
    ctx.fillRect(70, py - (ground - py === 0 ? 34 : 30) + 8, 5, 5);
    ctx.fillStyle = muted; ctx.font = '13px monospace';
    ctx.fillText('очки ' + score, 12, 22);
    ctx.fillText('скорость ' + Math.round(speed * 10) / 10, W - 110, 22);
  }
  function finish() {
    var rank = score >= 40 ? 'спринтер' : score >= 20 ? 'бегун' : 'ещё раз';
    gameFinish({
      icon: 'route', score: score, unit: 'блоков', rank: rank,
      stats: 'Прыгай вовремя — блоки становятся чаще',
      share: 'Бегун: ' + score + ' блоков — ' + rank,
      again: begin
    });
  }
  lobby();
}

/* --- golf --- */
function startGolf() {
  var bag = timerBag(), W2 = 360, H2 = 480, ctx = null, canvas = null;
  var ball = { x: 50, y: 420 }, hole = { x: 300, y: 80 }, vel = null, angle = -Math.PI / 2, power = 0, phase = 'angle', strokes = 0, ended = false, raf = 0;
  gameCleanup = function () { bag.clear(); if (raf) cancelAnimationFrame(raf); document.removeEventListener('keydown', kd); };
  function lobby() { gameLobby('golf', 'Гольф', 'Тап — зафиксировать направление, ещё тап — удар с силой.', 'Начать', begin); }
  function begin() {
    var c = makeCanvas('тап — направление, ещё тап — удар');
    if (!c) return;
    canvas = c.cv; ctx = c.ctx;
    canvas.width = W2; canvas.height = H2;
    ball = { x: 50, y: 420 }; hole = { x: 300, y: 80 }; vel = null; strokes = 0; ended = false; phase = 'angle'; angle = -Math.PI / 2; power = 0;
    canvas.addEventListener('pointerdown', shootTap);
    document.addEventListener('keydown', kd);
    raf = requestAnimationFrame(loop);
    draw();
  }
  function kd(e) { if (e.key === ' ') { e.preventDefault(); shootTap(); } }
  function shootTap() {
    if (ended) return;
    if (phase === 'angle') { phase = 'power'; haptic(4); return; }
    if (phase === 'power') {
      var sp = 3 + power * 11;
      vel = { x: Math.cos(angle) * sp, y: Math.sin(angle) * sp };
      strokes++; phase = 'roll'; haptic(8); blip();
    }
  }
  function loop() {
    if (!gameAlive || ended) return;
    var t = Date.now() / 1000;
    if (phase === 'angle') angle = -Math.PI / 2 + Math.sin(t * 1.6) * 0.9;
    if (phase === 'power') power = (Math.sin(t * 3.2) + 1) / 2;
    if (vel) {
      ball.x += vel.x; ball.y += vel.y;
      vel.x *= 0.975; vel.y *= 0.975;
      if (ball.x < 10 || ball.x > W2 - 10) { vel.x = -vel.x; ball.x = Math.max(10, Math.min(W2 - 10, ball.x)); }
      if (ball.y < 10 || ball.y > H2 - 10) { vel.y = -vel.y; ball.y = Math.max(10, Math.min(H2 - 10, ball.y)); }
      var dh = Math.hypot(ball.x - hole.x, ball.y - hole.y);
      if (dh < 14) { ended = true; if (raf) cancelAnimationFrame(raf); return finish(); }
      if (Math.hypot(vel.x, vel.y) < 0.25) { vel = null; phase = 'angle'; }
    }
    draw();
    raf = requestAnimationFrame(loop);
  }
  function draw() {
    var accent = cssVar('--accent', '#95d600'), strong = cssVar('--strong', '#e9ecef'), danger = cssVar('--danger', '#e06c75');
    ctx.clearRect(0, 0, W2, H2);
    ctx.strokeStyle = cssVar('--border', '#202632');
    ctx.strokeRect(4.5, 4.5, W2 - 9, H2 - 9);
    ctx.fillStyle = '#10140c';
    if (cssVar('--bg', '#13171f') === '#13171f') ctx.fillStyle = '#10140c';
    ctx.beginPath(); ctx.arc(hole.x, hole.y, 13, 0, Math.PI * 2); ctx.fillStyle = '#000'; ctx.fill();
    ctx.strokeStyle = accent; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hole.x, hole.y - 13); ctx.lineTo(hole.x, hole.y - 34); ctx.stroke();
    ctx.fillStyle = danger;
    ctx.beginPath(); ctx.moveTo(hole.x, hole.y - 34); ctx.lineTo(hole.x + 16, hole.y - 28); ctx.lineTo(hole.x, hole.y - 22); ctx.closePath(); ctx.fill();
    if (phase === 'angle' || phase === 'power') {
      ctx.strokeStyle = accent; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(ball.x, ball.y);
      var L = phase === 'angle' ? 52 : 34 + power * 80;
      ctx.lineTo(ball.x + Math.cos(angle) * L, ball.y + Math.sin(angle) * L);
      ctx.stroke();
      ctx.lineWidth = 1;
    }
    ctx.beginPath(); ctx.arc(ball.x, ball.y, 9, 0, Math.PI * 2);
    ctx.fillStyle = strong; ctx.fill();
    ctx.fillStyle = accent;
    ctx.font = '13px monospace';
    ctx.fillText('удары ' + strokes, 12, 22);
    ctx.fillText(phase === 'angle' ? 'тап — направление' : phase === 'power' ? 'тап — удар' : 'катится…', 12, 42);
  }
  function finish() {
    var rank = strokes <= 2 ? 'хоул-ин-ван' : strokes <= 4 ? 'отлично' : 'добрался';
    gameFinish({
      icon: 'golf', score: strokes, unit: 'ударов', rank: rank,
      stats: 'Меньше ударов — лучше',
      share: 'Гольф: лунка за ' + strokes + ' ударов — ' + rank,
      again: begin
    });
  }
  lobby();
}

/* --- basketball --- */
function startBasketball() {
  var W = 360, H = 480, ended = false, raf = 0, ctx = null, canvas = null;
  var ball = null, charging = false, power = 0, score = 0, left = 60, bag = timerBag(), keys = {};
  gameCleanup = function () { bag.clear(); if (raf) cancelAnimationFrame(raf); document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); };
  function lobby() { gameLobby('basket', 'Баскетбол', 'Держи мяч — сила растёт. Отпусти — бросок. 60 секунд.', 'Начать', begin); }
  function begin() {
    var c = makeCanvas('держи — сила, отпусти — бросок');
    if (!c) return;
    canvas = c.cv; ctx = c.ctx;
    canvas.width = W; canvas.height = H;
    ball = null; score = 0; left = 60; ended = false; charging = false; power = 0;
    canvas.addEventListener('pointerdown', function (e) { e.preventDefault(); charging = true; });
    canvas.addEventListener('pointerup', shoot);
    document.addEventListener('keydown', kd);
    document.addEventListener('keyup', ku);
    raf = requestAnimationFrame(loop);
    bag.every(function () {
      left -= 1;
      var t = $('#bbTime'); if (t) t.textContent = Math.max(0, left) + ' с';
      if (left <= 0 && !ball) { bag.clear(); }
    }, 1000);
  }
  function kd(e) { keys[e.key] = true; if (e.key === ' ' && !charging) { charging = true; } }
  function ku(e) {
    keys[e.key] = false;
    if (e.key === ' ' && charging) shoot();
  }
  function shoot() {
    if (ended || ball || !charging) return;
    charging = false;
    var sp = 6 + power * 9;
    ball = { x: 60, y: H - 70, vx: Math.cos(-0.85) * sp, vy: Math.sin(-0.85) * sp, scored: false };
    haptic(6);
    power = 0;
  }
  function loop() {
    if (!gameAlive || ended) return;
    if (left <= 0 && !ball) { ended = true; if (raf) cancelAnimationFrame(raf); return finish(); }
    if (charging) power = Math.min(1, power + 0.03);
    if (ball) {
      ball.vy += 0.45;
      ball.x += ball.vx; ball.y += ball.vy;
      var hx = W - 70, hy = 110;
      if (!ball.scored && ball.vy > 0 && Math.abs(ball.x - hx) < 20 && Math.abs(ball.y - hy) < 8) {
        ball.scored = true; score += 2; blip(); haptic(10);
      }
      if (ball.y > H - 20) { ball.y = H - 20; ball.vy = -ball.vy * 0.45; ball.vx *= 0.85; }
      if (ball.x < 12 || ball.x > W - 12) ball.vx = -ball.vx;
      if (ball.y > H - 24 && Math.abs(ball.vy) < 1.2) ball = null;
    }
    draw();
    raf = requestAnimationFrame(loop);
  }
  function draw() {
    var accent = cssVar('--accent', '#95d600'), strong = cssVar('--strong', '#e9ecef'), danger = cssVar('--danger', '#e06c75'), muted = cssVar('--muted', '#7b8495');
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = strong;
    ctx.fillRect(W - 84, 96, 10, 18);
    ctx.strokeStyle = danger; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(W - 66, 118, 20, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 1;
    ctx.fillStyle = accent;
    ctx.beginPath(); ctx.arc(ball ? ball.x : 60, ball ? ball.y : H - 70, 13, 0, Math.PI * 2); ctx.fill();
    if (charging) {
      ctx.fillRect(20, H - 30, 160 * power, 8);
      ctx.strokeStyle = muted; ctx.strokeRect(20, H - 30, 160, 8);
    }
    ctx.fillStyle = muted; ctx.font = '13px monospace';
    ctx.fillText('очки ' + score, 12, 22);
    ctx.fillText('осталось ' + Math.max(0, left) + ' с', W - 110, 22);
  }
  function finish() {
    var rank = score >= 14 ? 'снайпер' : score >= 8 ? 'игрок' : 'разминка';
    gameFinish({
      icon: 'basket', score: score, unit: 'очков', rank: rank,
      stats: '60 секунд · попадание +2',
      share: 'Баскетбол: ' + score + ' очков за минуту — ' + rank,
      again: begin
    });
  }
  lobby();
}

/* --- penalty --- */
function startPenalty() {
  var score = 0, taken = 0, ended = false, busy = false, fav = -1, counts = [0,0,0,0,0,0];
  var bag = timerBag();
  gameCleanup = bag.clear;
  function lobby() { gameLobby('soccer', 'Пенальти', 'Тапни в угол ворот. Вратарь прыгает в случайную сторону.', 'Начать', begin); }
  function begin() {
    bag.clear(); ended = false; score = 0; taken = 0; counts = [0,0,0,0,0,0]; fav = -1;
    render();
  }
  function render(keeper, shot) {
    var cells = '';
    for (var i = 0; i < 6; i++) {
      var zone = i === keeper ? ' keeper' : shot === i ? ' shot' : '';
      cells += '<button class="board-cell pen-cell' + zone + '" data-i="' + i + '">' + (i === keeper ? ICONS.person : '') + '</button>';
    }
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Голы: <b>' + score + '</b></span><span>удар ' + (taken + 1) + ' / 10</span></div>' +
        '<div class="pen-goal" id="penGrid">' + cells + '</div>' +
        '<div class="word-hint">тапни в угол ворот</div>' +
      '</div>';
    $$('#penGrid .pen-cell').forEach(function (b) {
      b.addEventListener('click', function () { shoot(parseInt(b.dataset.i, 10)); });
    });
  }
  function shoot(i) {
    if (busy || ended) return;
    busy = true;
    counts[i]++;
    var keeper;
    if (taken >= 6 && Math.random() < 0.45) {
      var maxIdx = 0;
      counts.forEach(function (c, idx) { if (c > counts[maxIdx]) maxIdx = idx; });
      keeper = maxIdx;
    } else keeper = rnd(6);
    render(keeper, i);
    var goal = keeper !== i;
    if (goal) { score++; blip(); haptic(8); } else haptic(15);
    taken++;
    bag.after(function () {
      busy = false;
      if (taken >= 10) { ended = true; return finish(); }
      render();
    }, 650);
  }
  function finish() {
    var rank = score >= 9 ? 'вратарь в шоке' : score >= 6 ? 'серия' : 'выше';
    gameFinish({
      icon: 'soccer', score: score, unit: 'голов', rank: rank,
      stats: '10 ударов · вратарь учится после 6-го',
      share: 'Пенальти: ' + score + ' голов из 10 — ' + rank,
      again: begin
    });
  }
  lobby();
}

/* --- bowling --- */
function startBowling() {
  var bag = timerBag(), frames = 0, total = 0, phase = 0, pos = 0, dir = 1, ended = false, pins = [];
  gameCleanup = bag.clear;
  function lobby() { gameLobby('bowling', 'Боулинг', 'Жми «бросок» как можно ближе к центру. 10 попыток.', 'Начать', begin); }
  function begin() {
    bag.clear(); ended = false; frames = 0; total = 0; phase = 0; pos = 0; dir = 1;
    pins = [1,1,1,1,1,1,1,1,1,1];
    render();
    bag.every(function () {
      if (phase !== 0 || ended) return;
      pos += dir * 0.045;
      if (pos > 1) { pos = 1; dir = -1; }
      if (pos < 0) { pos = 0; dir = 1; }
      var m = $('#bwMark'); if (m) m.style.left = (pos * 100) + '%';
    }, 16);
  }
  function render(msg) {
    var pinHtml = pins.map(function (p, i) {
      var row = i === 0 ? 0 : i <= 2 ? 1 : i <= 5 ? 2 : 3;
      return '<span class="bw-pin' + (p ? '' : ' down') + '" style="--r:' + row + '"></span>';
    }).join('');
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Очки: <b>' + total + '</b></span><span>попытка ' + Math.min(10, frames + 1) + ' / 10</span></div>' +
        '<div class="bw-deck">' + pinHtml + '</div>' +
        '<div class="bw-track"><div class="bw-mark" id="bwMark"></div><div class="bw-center"></div></div>' +
        '<button class="g-btn" id="bwThrow">Бросок</button>' +
        '<div class="word-hint">' + (msg || 'жми ровно по центру') + '</div>' +
      '</div>';
    $('#bwThrow').onclick = throwBall;
  }
  function throwBall() {
    if (ended || phase !== 0) return;
    phase = 1;
    var acc = 1 - Math.abs(pos - 0.5) * 2;
    var knocked = Math.round(acc * 10);
    if (acc > 0.92) knocked = 10;
    else if (acc > 0.75) knocked = 7 + rnd(3);
    else if (acc > 0.5) knocked = 4 + rnd(4);
    else knocked = 1 + rnd(3);
    knocked = Math.min(10, knocked);
    total += knocked; frames++;
    for (var i = 0; i < 10; i++) pins[i] = i < knocked ? 0 : 1;
    haptic(knocked >= 8 ? 12 : 6);
    if (knocked >= 8) blip();
    render(knocked === 10 ? 'страйк' : 'упало: ' + knocked);
    phase = 0; pos = 0; dir = 1;
    if (frames >= 10) { ended = true; bag.clear(); bag.after(finish, 700); }
    else bag.after(function () { pins = [1,1,1,1,1,1,1,1,1,1]; render(); }, 900);
  }
  function finish() {
    var rank = total >= 80 ? 'профи' : total >= 50 ? 'боулер' : 'разминка';
    gameFinish({
      icon: 'bowling', score: total, unit: 'очков', rank: rank,
      stats: '10 попыток · страйк — ровно по центру',
      share: 'Боулинг: ' + total + ' очков за 10 попыток — ' + rank,
      again: begin
    });
  }
  lobby();
}

/* --- darts --- */
function startDarts() {
  var W = 360, H = 480, ended = false, raf = 0, ctx = null, canvas = null;
  var aim = { x: W / 2, y: H / 2 }, darts = 0, score = 0, phase = 0, t0 = 0;
  gameCleanup = function () { if (raf) cancelAnimationFrame(raf); };
  function lobby() { gameLobby('aim', 'Дартс', 'Прицел гуляет. Тапни точно по мишени. 9 дротиков.', 'Начать', begin); }
  function begin() {
    var c = makeCanvas('тапни, чтобы метнуть');
    if (!c) return;
    canvas = c.cv; ctx = c.ctx;
    canvas.width = W; canvas.height = H;
    score = 0; darts = 0; ended = false; t0 = Date.now();
    canvas.addEventListener('pointerdown', throwDart);
    raf = requestAnimationFrame(loop);
  }
  function throwDart() {
    if (ended) return;
    var dist = Math.hypot(aim.x - W / 2, aim.y - H / 2);
    var got = dist < 14 ? 50 : dist < 34 ? 25 : dist < 62 ? 10 : dist < 92 ? 5 : dist < 122 ? 2 : 0;
    score += got; darts++;
    haptic(got ? 8 : 15);
    if (got >= 25) blip();
    if (darts >= 9) { ended = true; if (raf) cancelAnimationFrame(raf); return finish(); }
    draw('судья: ' + got);
  }
  function loop() {
    if (!gameAlive || ended) return;
    var t = (Date.now() - t0) / 1000;
    aim.x = W / 2 + Math.sin(t * 1.7) * 95 + Math.sin(t * 4.3) * 18;
    aim.y = H / 2 + Math.cos(t * 2.3) * 78 + Math.sin(t * 5.1) * 14;
    draw();
    raf = requestAnimationFrame(loop);
  }
  function draw(msg) {
    var accent = cssVar('--accent', '#95d600'), strong = cssVar('--strong', '#e9ecef'), danger = cssVar('--danger', '#e06c75'), muted = cssVar('--muted', '#7b8495');
    ctx.clearRect(0, 0, W, H);
    var rings = [[118, muted], [92, strong], [62, accent], [34, danger], [14, accent]];
    rings.forEach(function (rg) { ctx.beginPath(); ctx.arc(W / 2, H / 2, rg[0], 0, Math.PI * 2); ctx.strokeStyle = rg[1]; ctx.stroke(); });
    ctx.beginPath(); ctx.arc(W / 2, H / 2, 6, 0, Math.PI * 2); ctx.fillStyle = danger; ctx.fill();
    ctx.strokeStyle = accent; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(aim.x, aim.y, 16, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(aim.x - 22, aim.y); ctx.lineTo(aim.x - 8, aim.y);
    ctx.moveTo(aim.x + 8, aim.y); ctx.lineTo(aim.x + 22, aim.y);
    ctx.moveTo(aim.x, aim.y - 22); ctx.lineTo(aim.x, aim.y - 8);
    ctx.moveTo(aim.x, aim.y + 8); ctx.lineTo(aim.x, aim.y + 22);
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.fillStyle = muted; ctx.font = '13px monospace';
    ctx.fillText('очки ' + score, 12, 22);
    ctx.fillText('дротики ' + darts + ' / 9', W - 110, 22);
    if (msg) ctx.fillText(msg, 12, 44);
  }
  function finish() {
    var rank = score >= 200 ? 'глаз-алмаз' : score >= 100 ? 'меткий' : 'ещё раз';
    gameFinish({
      icon: 'aim', score: score, unit: 'очков', rank: rank,
      stats: '9 дротиков · булл — 50',
      share: 'Дартс: ' + score + ' очков за 9 дротиков — ' + rank,
      again: begin
    });
  }
  lobby();
}


/* --- word ladder --- */
function startLadder() {
  var bag = timerBag(), begun = 0, ended = false, cur = null, step = 0, mistakes = 0;
  var PUZZLES = [
    { start: 'сон', path: ['сок', 'бок', 'бой', 'вой'] },
    { start: 'мир', path: ['пир', 'пар', 'пан'] },
    { start: 'дом', path: ['дым', 'дам', 'там', 'сам'] }
  ];
  var DICT = {};
  PUZZLES.forEach(function (p) { DICT[p.start] = 1; p.path.forEach(function (w) { DICT[w] = 1; }); });
  ['кот','кит','бит','сан','тон','нос','рот','год','ход','лад','рад','дар','жар','мар','бой','вой','сок','бок','мир','пир','пар','пан','дом','дым','дам','там','сам','сон'].forEach(function (w) { DICT[w] = 1; });
  gameCleanup = bag.clear;
  function lobby() { gameLobby('spell', 'Лестница слов', 'Меняй ровно одну букву за шаг и дойди до целевого слова.', 'Начать', begin); }
  function begin() {
    bag.clear(); ended = false; mistakes = 0; step = 0; begun = Date.now();
    cur = PUZZLES[rnd(PUZZLES.length)];
    render('старт: ' + cur.start);
    bag.every(function () {
      var t = $('#ldTime'); if (t) t.textContent = ((Date.now() - begun) / 1000).toFixed(1) + ' с';
    }, 100);
  }
  function render(msg) {
    var chain = [cur.start];
    for (var i = 0; i < step; i++) chain.push(cur.path[i]);
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Шаг: <b>' + step + ' / ' + cur.path.length + '</b></span><span id="ldTime">0.0 с</span></div>' +
        '<div class="word-scramble" style="letter-spacing:4px">' + chain.join(' → ') + '</div>' +
        '<div class="word-hint">цель: ' + cur.path[cur.path.length - 1] + ' · меняй ровно одну букву</div>' +
        '<div class="g-form"><input class="g-input" id="ldInput" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="3" placeholder="слово"><button class="g-btn" id="ldOk">Ок</button></div>' +
        '<div class="guess-hint" id="ldHint">' + (msg || '') + '</div>' +
      '</div>';
    $('#ldOk').onclick = submit;
    var inp = $('#ldInput');
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });
    inp.focus();
  }
  function hamming(a, b) { var n = 0; for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) n++; return n; }
  function submit() {
    if (ended) return;
    var inp = $('#ldInput'); if (!inp) return;
    var v = inp.value.trim().toLowerCase();
    var from = step === 0 ? cur.start : cur.path[step - 1];
    var target = cur.path[cur.path.length - 1];
    if (v.length !== from.length || hamming(v, from) !== 1 || !DICT[v]) {
      mistakes++; haptic(15);
      render('не подходит: нужна буква одна и слово из словаря');
      return;
    }
    step++;
    haptic(6); blip();
    if (v === target) { ended = true; bag.clear(); return finish(); }
    render('отлично, дальше');
  }
  function finish() {
    var ms = Date.now() - begun;
    var rank = mistakes === 0 ? 'без ошибок' : mistakes <= 2 ? 'хорошо' : 'добрался';
    gameFinish({
      icon: 'spell', score: (ms / 1000).toFixed(1), unit: 'с', rank: rank,
      stats: 'Ошибок: ' + mistakes + ' · слов в цепочке: ' + (step + 1),
      share: 'Лестница слов: дошёл за ' + (ms / 1000).toFixed(1) + ' с, ошибок ' + mistakes,
      again: begin
    });
  }
  lobby();
}

/* --- crossword square --- */
function startCrossword() {
  var SOL = ['К','О','Т','О','С','А','Т','А','К'];
  var CELLS = [0,1,2,3,4,5,6,7,8];
  var sel = -1, mistakes = 0, ended = false, vals = [];
  gameCleanup = function () {};
  function lobby() { gameLobby('grid', 'Кросс-сетка', 'Заполни сетку 3×3: по горизонтали и вертикали — слова. Выбери клетку и букву.', 'Начать', begin); }
  function begin() {
    ended = false; sel = -1; mistakes = 0;
    vals = [];
    for (var i = 0; i < 9; i++) vals.push('');
    render();
  }
  function render(msg) {
    var cells = '';
    for (var i = 0; i < 9; i++) {
      cells += '<button class="board-cell cw-cell' + (i === sel ? ' sudoku-sel' : '') + '" data-i="' + i + '">' + vals[i] + '</button>';
    }
    var letters = ['К','О','Т','А','С'];
    var keys = letters.map(function (l) { return '<button class="key-btn" data-l="' + l + '">' + l + '</button>'; }).join('');
    keys += '<button class="key-btn erase" data-l="">стереть</button>';
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Ошибки: <b>' + mistakes + '</b></span><span>3×3</span></div>' +
        '<div class="board-grid" style="grid-template-columns:repeat(3,1fr);max-width:300px">' + cells + '</div>' +
        '<div class="keypad" style="grid-template-columns:repeat(3,1fr);max-width:340px">' + keys + '</div>' +
        '<div class="guess-hint" id="cwHint">' + (msg || 'строки и столбцы — слова') + '</div>' +
        '<div class="dpad-row"><button class="g-btn" id="cwCheck">Проверить</button></div>' +
      '</div>';
    $$('#gameBody .cw-cell').forEach(function (b) {
      b.addEventListener('click', function () { sel = parseInt(b.dataset.i, 10); render(); });
    });
    $$('.keypad .key-btn').forEach(function (b) {
      b.addEventListener('click', function () { put(b.dataset.l); });
    });
    $('#cwCheck').onclick = check;
  }
  function put(l) {
    if (ended || sel < 0) return;
    vals[sel] = l;
    haptic(4);
    render();
  }
  function check() {
    if (ended) return;
    var ok = true;
    for (var i = 0; i < 9; i++) if (vals[i] !== SOL[i]) ok = false;
    if (ok) { ended = true; return finish(); }
    mistakes++; haptic(15);
    render('не всё верно — ошибки: ' + mistakes);
  }
  function finish() {
    var rank = mistakes === 0 ? 'без ошибок' : mistakes <= 2 ? 'хорошо' : 'добрался';
    gameFinish({
      icon: 'grid', score: mistakes, unit: 'ошибок', rank: rank,
      stats: 'Сетка 3×3 · кот / оса / так',
      share: 'Кросс-сетка: собрал с ' + mistakes + ' ошибками',
      again: begin
    });
  }
  lobby();
}

/* --- melody by rhythm --- */
function startMelody() {
  var bag = timerBag(), round = 0, score = 0, ended = false, answer = null, playing = false;
  var GENRES = [
    { id: 'march', name: 'Марш', bpm: 500, pat: [4, 2, 2, 2] },
    { id: 'waltz', name: 'Вальс', bpm: 380, pat: [3, 1, 1] },
    { id: 'rumba', name: 'Румба', bpm: 300, pat: [2, 1, 2, 1, 2] },
    { id: 'tango', name: 'Танго', bpm: 620, pat: [5, 1, 1, 4] }
  ];
  gameCleanup = bag.clear;
  function lobby() { gameLobby('music', 'Угадай ритм', 'Слушай ритм и выбирай жанр. 8 раундов.', 'Начать', begin); }
  function begin() {
    bag.clear(); ended = false; round = 0; score = 0;
    nextRound();
  }
  function playGenre(g) {
    ensureAudio();
    if (!settings.sound || !actx) return;
    var bars = 2, beat = g.bpm;
    for (var b = 0; b < bars; b++) {
      var acc = 0;
      for (var i = 0; i < g.pat.length; i++) {
        var strong = g.pat[i] >= 4;
        tone(strong ? 1180 : 760, b * g.pat.length * beat / 1000 + acc * beat / 1000, strong ? 0.12 : 0.07, 'square', strong ? 0.1 : 0.05);
        acc += g.pat[i];
      }
    }
  }
  function nextRound() {
    round++;
    if (round > 8) { ended = true; return finish(); }
    answer = GENRES[rnd(GENRES.length)];
    var opts = shuffleArr(GENRES.slice());
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Раунд: <b>' + round + ' / 8</b></span><span>счёт: <b>' + score + '</b></span></div>' +
        '<button class="g-btn" id="mlPlay">Слушать</button>' +
        '<div class="math-grid" id="mlOpts">' + opts.map(function (o) { return '<button class="math-opt" data-id="' + o.id + '" style="font-size:var(--text-lg)">' + o.name + '</button>'; }).join('') + '</div>' +
        '<div class="word-hint">темп и акценты подскажут жанр</div>' +
      '</div>';
    $('#mlPlay').onclick = function () { playing = true; playGenre(answer); haptic(5); };
    $$('#mlOpts .math-opt').forEach(function (b) {
      b.addEventListener('click', function () { pick(b.dataset.id, b); });
    });
  }
  function pick(id, btn) {
    if (ended) return;
    if (playing && id === answer.id) { score++; btn.classList.add('correct'); blip(); haptic(6); }
    else { btn.classList.add('wrong'); haptic(15); }
    playing = false;
    bag.after(nextRound, 650);
  }
  function finish() {
    var rank = score >= 7 ? 'музыкальный слух' : score >= 5 ? 'хороший слух' : 'ещё послушать';
    gameFinish({
      icon: 'music', score: score, unit: 'из 8', rank: rank,
      stats: 'Марш · вальс · румба · танго',
      share: 'Угадай ритм: ' + score + ' из 8 — ' + rank,
      again: begin
    });
  }
  lobby();
}

/* --- compare numbers --- */
function startCompare() {
  var bag = timerBag(), left = 20000, score = 0, ended = false, a = 0, b = 0;
  gameCleanup = bag.clear;
  function lobby() { gameLobby('calc', 'Больше-меньше', 'Жми большую цифру. 20 секунд.', 'Начать', begin); }
  function begin() {
    bag.clear(); ended = false; score = 0; left = 20000;
    gameBody.innerHTML =
      '<div class="math-play">' +
        '<div class="mini-top"><span>Счёт: <b id="cmpScore">0</b></span><span id="cmpTime">20.0 с</span></div>' +
        '<div class="math-grid" style="grid-template-columns:1fr 1fr;margin:auto 0">' +
          '<button class="math-opt" id="cmpA" style="height:110px;font-size:var(--text-3xl)">—</button>' +
          '<button class="math-opt" id="cmpB" style="height:110px;font-size:var(--text-3xl)">—</button>' +
        '</div>' +
      '</div>';
    $('#cmpA').onclick = function () { pick(a, this); };
    $('#cmpB').onclick = function () { pick(b, this); };
    nextPair();
    bag.every(function () {
      left -= 100;
      var t = $('#cmpTime'); if (t) t.textContent = Math.max(0, left / 1000).toFixed(1) + ' с';
      if (left <= 0) { ended = true; bag.clear(); finish(); }
    }, 100);
  }
  function nextPair() {
    if (score > 8) { a = 30 + rnd(70); b = a + (Math.random() < 0.5 ? 1 : -1) * (1 + rnd(3)); }
    else if (score > 4) { a = 10 + rnd(90); b = a + (Math.random() < 0.5 ? 1 : -1) * (1 + rnd(8)); }
    else { a = 1 + rnd(100); b = 1 + rnd(100); }
    if (b === a) b = a + 1;
    var ea = $('#cmpA'), eb = $('#cmpB');
    if (ea) ea.textContent = a;
    if (eb) eb.textContent = b;
  }
  function pick(v, btn) {
    if (ended) return;
    var big = Math.max(a, b);
    if (v === big) { score++; btn.classList.add('correct'); blip(); haptic(5); }
    else { score = Math.max(0, score - 1); btn.classList.add('wrong'); haptic(15); }
    var s = $('#cmpScore'); if (s) s.textContent = score;
    nextPair();
  }
  function finish() {
    var rank = score >= 18 ? 'молниеносно' : score >= 10 ? 'быстро' : 'разминка';
    gameFinish({
      icon: 'calc', score: score, unit: 'очков', rank: rank,
      stats: '20 секунд · числа сближаются',
      share: 'Больше-меньше: ' + score + ' очков за 20 секунд — ' + rank,
      again: begin
    });
  }
  lobby();
}

/* --- reaction by sound --- */
function startReactSound() {
  var bag = timerBag(), round = 0, times = [], stage = null, goAt = 0, goTimer = null, phase = 'idle';
  gameCleanup = function () { bag.clear(); clearTimeout(goTimer); };
  function lobby() { gameLobby('bell', 'Слушай и жми', 'Три попытки. Жми, как только услышишь сигнал.', 'Начать', begin); }
  function begin() {
    bag.clear(); round = 0; times = [];
    nextRound();
  }
  function nextRound() {
    round++;
    phase = 'waiting';
    gameBody.innerHTML =
      '<div class="g-wrap">' +
        '<div class="rx-meta">Попытка ' + round + ' из 3</div>' +
        '<div class="rx-stage waiting" id="rxStage"><span id="rxText">слушай…</span></div>' +
        '<div class="rx-hint">сигнал будет звуком, а не картинкой</div>' +
      '</div>';
    stage = $('#rxStage');
    stage.addEventListener('pointerdown', press);
    goTimer = setTimeout(function () {
      if (!gameAlive || phase !== 'waiting') return;
      phase = 'go'; goAt = Date.now();
      ensureAudio();
      if (settings.sound && actx) tone(1046, 0, 0.25, 'sine', 0.14);
      stage.classList.remove('waiting'); stage.classList.add('go');
      var t = $('#rxText'); if (t) t.textContent = 'ЖМИ!';
      haptic(20);
    }, 1300 + Math.random() * 2300);
  }
  function press() {
    if (phase === 'waiting') {
      clearTimeout(goTimer); phase = 'early';
      stage.className = 'rx-stage early';
      var t = $('#rxText'); if (t) t.textContent = 'Рано!';
      haptic([20, 40, 20]);
      bag.after(nextRound, 850);
    } else if (phase === 'go') {
      var ms = Math.round(Date.now() - goAt);
      times.push(ms); phase = 'done';
      stage.className = 'rx-stage done';
      var t2 = $('#rxText'); if (t2) t2.textContent = ms + ' мс';
      blip(); haptic(14);
      if (round >= 3) bag.after(finish, 800); else bag.after(nextRound, 800);
    }
  }
  function finish() {
    var sum = 0;
    times.forEach(function (v) { sum += v; });
    var avg = times.length ? Math.round(sum / times.length) : 999;
    var best = times.length ? Math.min.apply(null, times) : 999;
    var rank = avg < 260 ? 'слух как у летучей мыши' : avg < 360 ? 'быстрый слух' : 'ещё раз';
    gameFinish({
      icon: 'bell', score: avg, unit: 'мс', rank: rank,
      stats: 'Лучшая: ' + best + ' мс',
      share: 'Слушай и жми: ' + avg + ' мс в среднем — ' + rank,
      again: begin
    });
  }
  lobby();
}


/* --- sudoku 4x4 --- */
function startSudoku4() {
  var bag = timerBag(), sol = [1,2,3,4, 3,4,1,2, 2,1,4,3, 4,3,2,1], board = [], given = [], sel = -1, mistakes = 0, begun = 0, ended = false;
  gameCleanup = bag.clear;
  function lobby() { gameLobby('grid', 'Судоку 4×4', 'Цифры 1–4 без повторов в строках, столбцах и блоках 2×2.', 'Начать', begin); }
  function begin() {
    bag.clear(); ended = false; mistakes = 0; sel = -1; begun = Date.now();
    board = sol.slice();
    var idxs = shuffleArr([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]);
    for (var k = 0; k < 7; k++) board[idxs[k]] = 0;
    given = board.map(function (v) { return v !== 0; });
    render();
    bag.every(function () {
      var t = $('#sd4Time'); if (t) t.textContent = ((Date.now() - begun) / 1000).toFixed(1) + ' с';
    }, 100);
  }
  function render() {
    var cells = '';
    for (var i = 0; i < 16; i++) {
      var cls = 'board-cell' + (i === sel ? ' sudoku-sel' : '') + (given[i] ? ' sudoku-given' : '');
      cells += '<button class="' + cls + '" data-i="' + i + '">' + (board[i] || '') + '</button>';
    }
    var keys = '';
    for (var n = 1; n <= 4; n++) keys += '<button class="key-btn" data-n="' + n + '">' + n + '</button>';
    keys += '<button class="key-btn erase" data-n="0">стереть</button>';
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Ошибки: <b id="sd4Err">' + mistakes + '</b></span><span id="sd4Time">0.0 с</span></div>' +
        '<div class="board-grid" id="sd4Grid" style="grid-template-columns:repeat(4,1fr)">' + cells + '</div>' +
        '<div class="keypad" style="grid-template-columns:repeat(5,1fr)">' + keys + '</div>' +
        '<div class="word-hint">выбери клетку, потом цифру</div>' +
      '</div>';
    $$('#sd4Grid .board-cell').forEach(function (b) {
      b.addEventListener('click', function () {
        var i = parseInt(b.dataset.i, 10);
        if (given[i]) return;
        sel = i; render();
      });
    });
    $$('.keypad .key-btn').forEach(function (b) {
      b.addEventListener('click', function () { put(parseInt(b.dataset.n, 10)); });
    });
  }
  function put(n) {
    if (ended || sel < 0) return;
    board[sel] = n;
    if (n !== 0 && n !== sol[sel]) { mistakes++; haptic(15); var e = $('#sd4Err'); if (e) e.textContent = mistakes; }
    else if (n !== 0) { haptic(5); blip(); }
    render();
    var won = true;
    for (var i = 0; i < 16; i++) if (board[i] !== sol[i]) { won = false; break; }
    if (won) { ended = true; bag.clear(); finish(); }
  }
  function finish() {
    var ms = Date.now() - begun;
    var rank = mistakes === 0 ? 'чисто' : mistakes <= 2 ? 'аккуратно' : 'добрался';
    gameFinish({
      icon: 'grid', score: mistakes, unit: 'ошибок', rank: rank,
      stats: 'Время: ' + (ms / 1000).toFixed(1) + ' с',
      share: 'Судоку 4×4: решено с ' + mistakes + ' ошибками',
      again: begin
    });
  }
  lobby();
}

/* --- reaction by color --- */
function startReactColor() {
  var bag = timerBag(), round = 0, times = [], phase = 'idle', goAt = 0, goTimer = null, target = -1;
  gameCleanup = function () { bag.clear(); clearTimeout(goTimer); };
  var alive = function () { return gameAlive && currentGame === 'reactcolor'; };
  function lobby() { gameLobby('aim', 'Цветной рефлекс', 'Один из квадратов вспыхнет цветом. Жми именно по нему.', 'Начать', begin); }
  function begin() { round = 0; times = []; nextRound(); }
  function nextRound() {
    round++; phase = 'waiting'; target = rnd(4);
    gameBody.innerHTML =
      '<div class="g-wrap">' +
        '<div class="rx-meta">Попытка ' + round + ' из 3</div>' +
        '<div class="color-grid" id="rcGrid">' +
          [0,1,2,3].map(function (i) { return '<button class="color-cell" data-i="' + i + '"></button>'; }).join('') +
        '</div>' +
        '<div class="rx-hint">жди вспышки одного квадрата</div>' +
      '</div>';
    $$('#rcGrid .color-cell').forEach(function (b) {
      b.addEventListener('pointerdown', function () { press(parseInt(b.dataset.i, 10)); });
    });
    goTimer = setTimeout(function () {
      if (!alive() || phase !== 'waiting') return;
      phase = 'go'; goAt = Date.now();
      var cell = document.querySelector('.color-cell[data-i="' + target + '"]');
      if (cell) cell.classList.add('go');
      haptic(18); blip();
    }, 1300 + Math.random() * 2200);
  }
  function press(i) {
    if (!alive()) return;
    if (phase === 'waiting') {
      clearTimeout(goTimer); phase = 'early';
      haptic([20, 40, 20]);
      bag.after(function () { if (alive() && phase === 'early') nextRound(); }, 700);
      return;
    }
    if (phase !== 'go') return;
    if (i !== target) {
      phase = 'early'; clearTimeout(goTimer);
      bag.after(function () { if (alive()) nextRound(); }, 700);
      return;
    }
    var ms = Math.round(Date.now() - goAt);
    times.push(ms); phase = 'done';
    haptic(12);
    if (round >= 3) bag.after(finish, 650); else bag.after(nextRound, 650);
  }
  function finish() {
    var sum = 0;
    times.forEach(function (v) { sum += v; });
    var avg = times.length ? Math.round(sum / times.length) : 999;
    var rank = avg < 320 ? 'глаз-алмаз' : avg < 450 ? 'быстро' : 'ещё раз';
    gameFinish({
      icon: 'aim', score: avg, unit: 'мс', rank: rank,
      stats: 'Попыток: ' + times.length,
      share: 'Цветной рефлекс: ' + avg + ' мс в среднем — ' + rank,
      again: begin
    });
  }
  lobby();
}

var QUIZ_GEOGRAPHY = [
  { q: 'Самая длинная река мира?', a: 'Нил', w: ['Амазонка','Янцзы','Миссисипи'] },
  { q: 'Самая высокая гора мира?', a: 'Эверест', w: ['Килиманджаро','Эльбрус','Монблан'] },
  { q: 'Самая большая пустыня мира?', a: 'Сахара', w: ['Гоби','Калахари','Намиб'] },
  { q: 'Самая большая страна мира?', a: 'Россия', w: ['Канада','Китай','США'] },
  { q: 'Самый большой океан?', a: 'Тихий', w: ['Атлантический','Индийский','Северный Ледовитый'] },
  { q: 'Самая длинная река Европы?', a: 'Волга', w: ['Дунай','Днепр','Рейн'] },
  { q: 'Полюс холода в России?', a: 'Оймякон', w: ['Якутск','Норильск','Воркута'] },
  { q: 'Самая глубокая океаническая впадина?', a: 'Марианская', w: ['Тонга','Пуэрто-Рико','Зондская'] },
  { q: 'Самое большое озеро мира?', a: 'Каспийское море', w: ['Байкал','Виктория','Мичиган'] },
  { q: 'Фудзияма — вулкан в какой стране?', a: 'Японии', w: ['Китае','Корее','Индонезии'] }
];
var QUIZ_ANIMALS = [
  { q: 'Детёныш коровы?', a: 'телёнок', w: ['жеребёнок','козлёнок','ягнёнок'] },
  { q: 'Детёныш лошади?', a: 'жеребёнок', w: ['телёнок','поросёнок','щенок'] },
  { q: 'Детёныш свиньи?', a: 'поросёнок', w: ['ягнёнок','котёнок','козлёнок'] },
  { q: 'Детёныш овцы?', a: 'ягнёнок', w: ['телёнок','жеребёнок','медвежонок'] },
  { q: 'Детёныш козы?', a: 'козлёнок', w: ['ягнёнок','поросёнок','щенок'] },
  { q: 'Детёныш собаки?', a: 'щенок', w: ['котёнок','волчонок','лисёнок'] },
  { q: 'Детёныш кошки?', a: 'котёнок', w: ['щенок','цыплёнок','утёнок'] },
  { q: 'Детёныш медведя?', a: 'медвежонок', w: ['волчонок','лисёнок','зайчонок'] },
  { q: 'Детёныш лягушки?', a: 'головастик', w: ['тритон','черепаха','жабёнок'] },
  { q: 'Детёныш курицы?', a: 'цыплёнок', w: ['утёнок','гусёнок','котёнок'] }
];
var QUIZ_FOOD = [
  { q: 'Главный ингредиент гуляша?', a: 'говядина', w: ['свинина','курица','баранина'] },
  { q: 'Из чего делают оливковое масло?', a: 'оливок', w: ['подсолнечника','кукурузы','льна'] },
  { q: 'Страна происхождения пиццы?', a: 'Италия', w: ['Франция','США','Греция'] },
  { q: 'Какой овощ — основа борща?', a: 'свёкла', w: ['морковь','капуста','чеснок'] },
  { q: 'Что добавляют в тесто для подъёма?', a: 'дрожжи', w: ['соду','уксус','масло'] },
  { q: 'Какая специя дороже золота?', a: 'шафран', w: ['ваниль','кардамон','мускат'] },
  { q: 'Из чего делают какао-напиток?', a: 'бобов какао', w: ['кофейных зёрен','чая','цикория'] },
  { q: 'Какой продукт получают из молока ферментацией?', a: 'кефир', w: ['масло','сливки','сыр'] },
  { q: 'Зерно для манной каши?', a: 'пшеница', w: ['рис','овёс','гречка'] },
  { q: 'Традиционный ингредиент хумуса?', a: 'нут', w: ['фасоль','чечевица','горох'] }
];
var QUIZ_SPORT = [
  { q: 'Сколько игроков в футбольной команде на поле?', a: '11', w: ['9','10','12'] },
  { q: 'Длина марафона примерно?', a: '42 км', w: ['26 км','32 км','50 км'] },
  { q: 'В каком виде спорта играют шайбой?', a: 'хоккей', w: ['бейсбол','гандбол','регби'] },
  { q: 'Сколько колец на олимпийском флаге?', a: '5', w: ['4','6','7'] },
  { q: 'Сколько минут основное время футбольного матча?', a: '90', w: ['60','80','120'] },
  { q: 'Мяч сквозь кольцо — это какой спорт?', a: 'баскетбол', w: ['волейбол','гандбол','теннис'] },
  { q: 'Центр мишени в дартсе называется?', a: 'яблочко', w: ['десятка','звезда','крона'] },
  { q: 'В каком спорте побеждают, поставив мат?', a: 'шахматы', w: ['шашки','го','нарды'] },
  { q: 'Сколько сетов в мужском теннисе на турнирах «Большого шлема»?', a: '5', w: ['3','4','6'] },
  { q: 'Перчатка и бита — экипировка какого спорта?', a: 'бейсбол', w: ['крикет','софтбол','лакрос'] }
];

var GAME_INFO = {
  reaction: 'Жди зелёного поля и жми как можно быстрее. Три попытки — считается среднее время.',
  stroop: 'Слово написано цветом — жми кнопку именно этого цвета чернил, а не само слово.',
  taps: 'Тапай по кругу как можно чаще за 10 секунд.',
  aim: 'Тапай по появляющимся целям. Всего 15 целей, промахи учитываются.',
  whack: 'Жми по кротам (+1), не трогай бомбы (−2). 20 секунд, клетка одна за раз.',
  math: 'Решай примеры и выбирай верный ответ. Ошибка — минус очко.',
  order: 'Нажимай числа от 1 до 9 по порядку в перемешанной сетке.',
  memory: 'Открывай по две карточки и находи одинаковые. Меньше ходов — лучше.',
  simon: 'Запоминай и повторяй последовательность мигающих плиток с цифрами 1–4.',
  anagram: 'Собери слово из перемешанных букв за 30 секунд.',
  guess: 'Угадай число от 1 до 100 по подсказкам «больше/меньше». Восемь попыток.',
  ttt: 'Ты — крестик (×). Собери три в ряд раньше ИИ.',
  merge: 'Свайпай по полю, чтобы складывать одинаковые плитки. Цель — плитка 2048.',
  snake: 'Собирай еду и не врезайся в стены и в себя. Свайп, стрелки или кнопки снизу.',
  mines: 'Открывай безопасные клетки; цифра — сколько мин рядом. Режим флага — пометить мину.',
  p15: 'Тапай по плитке рядом с пустой клеткой, чтобы двигать её. Собери числа по порядку.',
  mastermind: 'Угадай код из 4 цветов за 8 попыток. ● — цвет и место, ○ — цвет есть, не там.',
  breakout: 'Двигай платформу пальцем и разбей все блоки мячом.',
  flappy: 'Тапай, чтобы птичка махала крыльями, и пролётай между трубами.',
  pong: 'Двигай левую ракетку пальцем. Матч до 5 очков.',
  stop: 'Останови секундомер ровно на 3.00 секунды. Идеал ±0.05 — два очка, рядом — одно.',
  odd: 'В каждом наборе три элемента похожи, а один лишний. Тапни лишний.',
  seq: 'Догадайся закономерность ряда и выбери следующее число.',
  pairs: 'Число и его квадрат — пара. Сопоставляй как можно больше за 20 секунд.',
  hang: 'Угадывай буквы слова. Шесть ошибок — конец.',
  chimp: 'Запомни, где лежат числа, потом нажми их по порядку уже без подсказок.',
  dodge: 'Веди точку пальцем и уклоняйся от падающих блоков. Три жизни.',
  lights: 'Тап по клетке гасит её и соседей. Цель — всё тёмное. Ходы считаются.',
  fizz: 'Делится на 3 — Fizz, на 5 — Buzz, на оба — FizzBuzz, иначе само число.',
  echo: 'Набирай показываемые слова на скорость. 25 секунд.',
  fall: 'Лови лаймовые квадраты, избегай красных. Пять промахов — конец.',
  tower: 'Переложи башню целиком на правый колышек. Большой диск нельзя класть на маленький.',
  sudoku: 'Заполни сетку цифрами без повторов в строках, столбцах и блоках.',
  reversi: 'Ставь диски так, чтобы окружить диски соперника и перевернуть их в свои.',
  gomoku: 'Собери 5 своих подряд по вертикали, горизонтали или диагонали.',
  connect: 'Бросай диски в колонки и собери 4 в ряд раньше ИИ.',
  mancala: 'Сей семена по кругу против часовой стрелки. Последний в магазин даёт ещё ход.',
  nim: 'Забирай фишки из одной кучки. Кто забрал последнюю — выиграл.',
  battleship: 'Расставь флот, стреляй по полю соперника и потопи все его корабли первым.',
  checkers: 'Ходи по диагонали, прыгай через фигуры соперника. Дойдя до края, шашка становится дамкой (K).',
  peg: 'Прыгай шашкой через соседнюю в пустую клетку. Меньше шашек останется — лучше.',
  tetris: 'Складывай фигуры в полные линии. Опускай, вращай и двигай — кнопками или стрелками.',
  asteroids: 'Веди корабль пальцем, тап — выстрел. Не дай камням тебя сбить.',
  invaders: 'Двигай пушку пальцем, тапай для выстрела и не дай пришельцам спуститься.',
  frogger: 'Перепрыгни дорогу до финиша, уворачиваясь от машин. Свайп, стрелки или кнопки.',
  pacman: 'Съешь все точки и убегай от призраков.',
  wsearch: 'Тапни первую и последнюю буквы слова в сетке букв.',
  nonogram: 'Закрашивай клетки по подсказкам слева и сверху. Тап: пусто → заливка → крестик.',
  bulls: 'Угадай 4-значный код: бык — цифра на месте, корова — цифра есть, но не там.',
  wordle: 'Угадай слово из 5 букв за 6 попыток. Цвета подскажут буквы.',
  sokoban: 'Толкай ящики на точки, сам не застревай в углах. Свайп, стрелки или кнопки.',
  blackjack: 'Набери 21 или ближе. «Ещё» — взять карту, «Хватит» — остановиться.',
  war: 'Карты сравниваются автоматически, старшая забирает обе. Тузы — старшие.',
  higher: 'Угадывай, будет ли следующая карта выше, ниже или равна текущей.',
  pokerdice: 'Бросай пять костей, удерживай нужные и собери лучшую комбинацию за 3 броска.',
  queens: 'Расставь 8 ферзей так, чтобы никто никого не бил.',
  dots: 'Ставь стороны между точками. Замкнул квадрат — он твой, и ход ещё раз.',
  mahjong: 'Убирай пары свободных плиток. Свободна та, у которой слева или справа пусто.',
  sudoku9: 'Классическое судоку 9×9: цифры 1–9 без повторов в строках, столбцах и блоках.',
  nonogram10: 'Нонограмма 10×10 по подсказкам слева и сверху.',
  runner: 'Тапай, чтобы прыгать через блоки. Скорость растёт.',
  golf: 'Тап — зафиксировать направление, ещё тап — сила удара. Загони мяч в лунку.',
  basket: 'Держи палец — сила растёт. Отпусти — бросок в кольцо.',
  penalty: 'Тапни в угол ворот. Вратарь прыгает в случайную сторону.',
  bowling: 'Жми «Бросок» как можно ближе к центру дорожки.',
  darts: 'Прицел гуляет — тапни точно по мишени. Девять дротиков.',
  ladder: 'Меняй ровно одну букву за шаг и дойди от слова к целевому.',
  crossword: 'Заполни сетку 3×3 буквами так, чтобы строки и столбцы были словами.',
  melody: 'Слушай ритм и выбирай жанр: марш, вальс, румба или танго.',
  compare: 'Жми большую из двух цифр. 20 секунд, числа сближаются.',
  reactsound: 'Три попытки: жми сразу после звукового сигнала.',
  maze: 'Доведи точку до выхода из лабиринта. Свайп, стрелки или кнопки снизу.',
  geese: 'Кидай кубик и иди вперёд. Гуси дают ещё ход, змеи увозят назад, кто первый на финише.',
  chain: 'Каждое следующее слово начинается с буквы, которой закончилось предыдущее.',
  oddshape: 'В сетке фигур одна отличается по форме или цвету — найди её.',
  rhythm: 'Тапни в момент, когда сжимающееся кольцо совпадёт с неподвижной мишенью.',
  remember: 'Запомни список слов, потом набери те, что помнишь.',
  sudoku4: 'Мини-судоку 4×4: цифры 1–4 без повторов.',
  reactcolor: 'Один из четырёх квадратов вспыхнет цветом — жми именно по нему.',
  maze: 'Доведи точку до выхода из лабиринта. Свайп, стрелки или кнопки.',
  geese: 'Кидай кубик и иди вперёд. Клетки-гуси дают ещё ход, змеи увозят назад.',
  chain: 'Каждое следующее слово начинается с буквы, которой закончилось предыдущее.',
  oddshape: 'В сетке фигур одна отличается от остальных — найди её.',
  rhythm: 'Тапни ровно в момент, когда кольцо сойдётся с мишенью.',
  remember: 'Запомни список слов, потом набери их по памяти.'
};
var INFO_ALIAS = {
  'tower3': 'tower', 'tower5': 'tower', 'tower6': 'tower', 'tower7': 'tower',
  'mines8': 'mines', 'mines10': 'mines', 'mines12': 'mines',
  'p15-3': 'p15', 'p15-5': 'p15',
  'lights4': 'lights', 'lights5': 'lights',
  'math-add': 'math', 'math-sub': 'math', 'math-mul': 'math', 'math-div': 'math',
  'memory12': 'memory', 'memory18': 'memory', 'memory6': 'memory',
  'snake-slow': 'snake', 'snake-fast': 'snake', 'tetris-lvl3': 'tetris', 'tetris-lvl6': 'tetris', 'flappy-narrow': 'flappy', 'gomoku-easy': 'gomoku',
  'tetris-lvl3': 'tetris', 'tetris-lvl6': 'tetris',
  'flappy-narrow': 'flappy', 'gomoku-easy': 'gomoku'
};

function showGameInfo(gid) {
  var def = GAMES[gid];
  if (!def) return;
  var text = GAME_INFO[gid] || GAME_INFO[INFO_ALIAS[gid]] || 'Открой игру и нажми «Начать».';
  var t = $('#infoTitle'), x = $('#infoText'), sc = $('#infoScrim');
  if (!sc) return;
  if (t) t.textContent = def.title;
  if (x) x.textContent = text;
  sc.hidden = false;
  requestAnimationFrame(function () { sc.classList.add('show'); });
  var close = $('#infoClose');
  if (close) close.onclick = closeInfo;
  sc.onclick = function (e) { if (e.target === sc) closeInfo(); };
}

function closeInfo() {
  var sc = $('#infoScrim');
  if (!sc) return;
  sc.classList.remove('show');
  setTimeout(function () { sc.hidden = true; }, 220);
}


/* --- maze --- */
function startMaze() {
  var MAP = [
    '#########',
    '#S......#',
    '#.#####.#',
    '#.#...#.#',
    '#.#.#.#.#',
    '#...#..E#',
    '#########'
  ];
  var H = MAP.length, W = MAP[0].length, bag = timerBag(), px = 1, py = 1, begun = 0, ended = false;
  gameCleanup = function () { bag.clear(); document.removeEventListener('keydown', onKey); };
  function lobby() { gameLobby('route', 'Лабиринт', 'Доведи точку до выхода. Свайп по полю, стрелки или кнопки.', 'Начать', begin); }
  function begin() {
    bag.clear(); ended = false; begun = Date.now();
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) if (MAP[y][x] === 'S') { px = x; py = y; }
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Лабиринт</span><span id="mzTime">0.0 с</span></div>' +
        '<div class="board-grid" id="mzGrid" style="grid-template-columns:repeat(' + W + ',1fr)"></div>' +
        '<div class="ctl-row">' +
          '<button class="snake-btn" data-dir="left" aria-label="Влево">' + ICONS.chevLeft + '</button>' +
          '<button class="snake-btn" data-dir="up" aria-label="Вверх">' + ICONS.chevUp + '</button>' +
          '<button class="snake-btn" data-dir="down" aria-label="Вниз">' + ICONS.chevDown + '</button>' +
          '<button class="snake-btn" data-dir="right" aria-label="Вправо">' + ICONS.chevRight + '</button>' +
        '</div>' +
      '</div>';
    $$('.ctl-row .snake-btn').forEach(function (b) {
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); move(b.dataset.dir); });
    });
    var g = $('#mzGrid');
    if (g) {
      var start = null;
      g.addEventListener('pointerdown', function (e) { start = { x: e.clientX, y: e.clientY }; });
      g.addEventListener('pointerup', function (e) {
        if (!start) return;
        var dx = e.clientX - start.x, dy = e.clientY - start.y;
        start = null;
        if (Math.abs(dx) < 18 && Math.abs(dy) < 18) return;
        if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 'right' : 'left');
        else move(dy > 0 ? 'down' : 'up');
      });
    }
    document.addEventListener('keydown', onKey);
    render();
    bag.every(function () {
      var t = $('#mzTime'); if (t) t.textContent = ((Date.now() - begun) / 1000).toFixed(1) + ' с';
    }, 100);
  }
  function onKey(e) {
    if (ended) return;
    if (e.key === 'ArrowUp') move('up');
    else if (e.key === 'ArrowDown') move('down');
    else if (e.key === 'ArrowLeft') move('left');
    else if (e.key === 'ArrowRight') move('right');
  }
  function move(d) {
    if (ended) return;
    var nx = px, ny = py;
    if (d === 'up') ny--; else if (d === 'down') ny++;
    else if (d === 'left') nx--; else nx++;
    if (nx < 0 || ny < 0 || nx >= W || ny >= H || MAP[ny][nx] === '#') return;
    px = nx; py = ny; haptic(4);
    if (MAP[py][px] === 'E') { ended = true; bag.clear(); document.removeEventListener('keydown', onKey); return finish(); }
    render();
  }
  function render() {
    var g = $('#mzGrid'); if (!g) return;
    var html = '';
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var ch = MAP[y][x];
      var inner = '';
      if (ch === '#') inner = '';
      else if (x === px && y === py) inner = '<span class="pac-man"></span>';
      else if (ch === 'E') inner = '<span class="pac-target"></span>';
      html += '<button class="pac-cell' + (ch === '#' ? ' wall' : '') + '" disabled>' + inner + '</button>';
    }
    g.innerHTML = html;
  }
  function finish() {
    var ms = Date.now() - begun;
    var rank = ms < 15000 ? 'быстро' : ms < 40000 ? 'прошёл' : 'добрался';
    gameFinish({
      icon: 'route', score: (ms / 1000).toFixed(1), unit: 'с', rank: rank,
      stats: 'Выход найден',
      share: 'Лабиринт: вышел за ' + (ms / 1000).toFixed(1) + ' с — ' + rank,
      again: begin
    });
  }
  lobby();
}

/* --- geese race --- */
function startGeese() {
  var bag = timerBag(), me = 0, ai = 0, over = false, busy = false, turn = 'me';
  var LADDERS = { 3: 16, 7: 13 }, SNAKES = { 17: 7, 27: 5 };
  gameCleanup = bag.clear;
  function lobby() { gameLobby('flight', 'Гуси', 'Кидай кубик и иди вперёд. Клетки-гуси дают ещё ход, змеи увозят назад. Кто первый на 30 — выиграл.', 'Начать', begin); }
  function begin() {
    bag.clear(); over = false; busy = false; me = 1; ai = 1; turn = 'me';
    render('твой ход — жми кубик');
  }
  function cellPos(n) {
    var idx = n - 1, row = Math.floor(idx / 6), col = idx % 6;
    if (row % 2 === 1) col = 5 - col;
    return { r: row, c: col };
  }
  function render(msg) {
    var cells = '';
    for (var n = 1; n <= 30; n++) {
      var cls = 'board-cell geese-cell';
      var inner = '<span class="geese-num">' + n + '</span>';
      if (n === me) inner += '<span class="goose-token me"></span>';
      if (n === ai) inner += '<span class="goose-token ai"></span>';
      if (n === 30) cls += ' geese-goal';
      cells += '<div class="' + cls + '">' + inner + '</div>';
    }
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Ты: <b>' + me + '</b></span><span>ИИ: <b>' + ai + '</b></span></div>' +
        '<div class="geese-board">' + cells + '</div>' +
        '<div class="guess-hint" id="gsMsg">' + (msg || '') + '</div>' +
        '<button class="g-btn" id="gsRoll" ' + (turn !== 'me' || busy ? 'disabled' : '') + '>Кинуть кубик</button>' +
      '</div>';
    var rb = $('#gsRoll');
    if (rb) rb.onclick = playerRoll;
  }
  function applyMove(pos, dice) {
    var np = pos + dice;
    if (np > 30) np = 60 - np;
    if (LADDERS[np]) np = LADDERS[np];
    if (SNAKES[np]) np = SNAKES[np];
    return np;
  }
  function playerRoll() {
    if (over || busy || turn !== 'me') return;
    busy = true;
    var d = 1 + rnd(6);
    me = applyMove(me, d);
    haptic(6);
    if (me >= 30) { over = true; bag.clear(); return finish(true); }
    render('выпало ' + d + (me % 6 === 0 ? ' — гусь, ещё ход' : ''));
    if (me % 6 === 0) { busy = false; render('гусь — ещё ход'); return; }
    turn = 'ai';
    bag.after(aiRoll, 650);
  }
  function aiRoll() {
    if (over) return;
    var d = 1 + rnd(6);
    ai = applyMove(ai, d);
    haptic(4);
    if (ai >= 30) { over = true; bag.clear(); return finish(false); }
    if (ai % 6 === 0) { render('ИИ: гусь, ещё ход'); bag.after(aiRoll, 650); return; }
    turn = 'me'; busy = false;
    render('ИИ выбросил ' + d + ' — твой ход');
  }
  function finish(won) {
    gameFinish({
      icon: 'flight', score: won ? me : ai, unit: won ? 'твоя клетка' : 'клетка ИИ', rank: won ? 'первый у финиша' : 'ИИ быстрее',
      stats: 'Ты: ' + me + ' · ИИ: ' + ai,
      share: 'Гуси: ' + (won ? 'победил' : 'проиграл ИИ') + ' (' + me + ':' + ai + ')',
      again: begin
    });
  }
  lobby();
}

/* --- word chain --- */
function startChain() {
  var bag = timerBag(), left = 60000, chain = [], used = {}, ended = false;
  var DICT = ['яблоко','окно','облако','океан','нож','жар','рак','лук','куб','бак','кипарис','слон','нос','носорог','год','дом','мост','танк','арбуз','зонт','торт','танец','цена','арена','аист','ток','кот','сок','трактор','река','арка','акт','топор','рот','токарь','рыба','ананас','сон','носорог','голос','сосна','ананас'];
  gameCleanup = bag.clear;
  function lobby() { gameLobby('spell', 'Цепочка слов', 'Каждое следующее слово начинается с буквы, которой закончилось предыдущее.', 'Начать', begin); }
  function begin() {
    bag.clear(); ended = false; left = 60000;
    var start = DICT[rnd(DICT.length)];
    chain = [start]; used = {}; used[start] = true;
    render('первое слово: ' + start);
    bag.every(function () {
      left -= 100;
      var t = $('#chTime'); if (t) t.textContent = Math.max(0, left / 1000).toFixed(1) + ' с';
      if (left <= 0) { ended = true; bag.clear(); finish(); }
    }, 100);
  }
  function render(msg) {
    var need = chain[chain.length - 1].slice(-1).toUpperCase();
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Счёт: <b>' + (chain.length - 1) + '</b></span><span id="chTime">60.0 с</span></div>' +
        '<div class="word-scramble" style="font-size:var(--text-lg);letter-spacing:2px">' + chain.join(' → ') + '</div>' +
        '<div class="word-hint">следующее слово с буквы «' + need + '»</div>' +
        '<div class="g-form"><input class="g-input" id="chInput" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="слово"><button class="g-btn" id="chOk">Ок</button></div>' +
        '<div class="guess-hint" id="chHint">' + (msg || '') + '</div>' +
      '</div>';
    $('#chOk').onclick = submit;
    var inp = $('#chInput');
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });
    inp.focus();
  }
  function submit() {
    if (ended) return;
    var inp = $('#chInput'); if (!inp) return;
    var v = inp.value.trim().toLowerCase();
    var last = chain[chain.length - 1];
    if (!v || v[0] !== last[last.length - 1]) { haptic(15); render('не с той буквы'); return; }
    if (used[v]) { haptic(15); render('уже было'); return; }
    if (DICT.indexOf(v) < 0) { haptic(15); render('нет такого слова в словарике'); return; }
    chain.push(v); used[v] = true;
    blip(); haptic(6);
    render('отлично, дальше');
  }
  function finish() {
    var n = chain.length - 1;
    var rank = n >= 12 ? 'цепочка мастер' : n >= 7 ? 'словесная цепь' : 'разминка';
    gameFinish({
      icon: 'spell', score: n, unit: 'слов', rank: rank,
      stats: 'Цепочка: ' + chain.join(' → '),
      share: 'Цепочка слов: ' + n + ' слов подряд — ' + rank,
      again: begin
    });
  }
  lobby();
}

/* --- odd shape --- */
function startOddShape() {
  var bag = timerBag(), left = 30000, score = 0, ended = false, oddIdx = 0;
  gameCleanup = bag.clear;
  function lobby() { gameLobby('grid', 'Лишняя фигура', 'В сетке одна фигура отличается. Тапни её. 30 секунд.', 'Начать', begin); }
  function begin() {
    bag.clear(); ended = false; score = 0; left = 30000;
    gameBody.innerHTML =
      '<div class="math-play">' +
        '<div class="mini-top"><span>Счёт: <b id="osScore">0</b></span><span id="osTime">30.0 с</span></div>' +
        '<div class="ord-grid" id="osGrid" style="grid-template-columns:repeat(3,1fr)"></div>' +
      '</div>';
    next();
    bag.every(function () {
      left -= 100;
      var t = $('#osTime'); if (t) t.textContent = Math.max(0, left / 1000).toFixed(1) + ' с';
      if (left <= 0) { ended = true; bag.clear(); finish(); }
    }, 100);
  }
  function shapeHtml(kind, color) {
    if (kind === 0) return '<span class="os-shape os-circ" style="background:' + color + '"></span>';
    if (kind === 1) return '<span class="os-shape os-sq" style="background:' + color + '"></span>';
    return '<span class="os-shape os-tri" style="background:' + color + '"></span>';
  }
  function next() {
    var kind = rnd(3);
    var color = ['var(--accent)', 'var(--danger)', 'var(--ok)', '#19bcd9'][rnd(4)];
    var mode = rnd(2); // 0 shape, 1 color
    oddIdx = rnd(9);
    var otherKind = (kind + 1 + rnd(2)) % 3;
    var otherColor = color === 'var(--accent)' ? 'var(--danger)' : 'var(--accent)';
    var html = '';
    for (var i = 0; i < 9; i++) {
      var k = i === oddIdx && mode === 0 ? otherKind : kind;
      var col = i === oddIdx && mode === 1 ? otherColor : color;
      html += '<button class="ord-cell os-cell" data-i="' + i + '">' + shapeHtml(k, col) + '</button>';
    }
    var grid = $('#osGrid'); if (!grid) return;
    grid.innerHTML = html;
    $$('.os-cell', grid).forEach(function (b) {
      b.addEventListener('click', function () {
        if (ended) return;
        var i = parseInt(b.dataset.i, 10);
        if (i === oddIdx) { score++; blip(); haptic(5); } else { score = Math.max(0, score - 1); haptic(15); }
        var s = $('#osScore'); if (s) s.textContent = score;
        next();
      });
    });
  }
  function finish() {
    var rank = score >= 18 ? 'глазомер' : score >= 10 ? 'внимательный' : 'разминка';
    gameFinish({
      icon: 'grid', score: score, unit: 'очков', rank: rank,
      stats: '30 секунд',
      share: 'Лишняя фигура: ' + score + ' очков — ' + rank,
      again: begin
    });
  }
  lobby();
}

/* --- rhythm tap --- */
function startRhythm() {
  var W = 360, H = 420, ended = false, raf = 0, ctx = null, canvas = null;
  var beat = 0, score = 0, beatStart = 0, BEAT_MS = 900, R = 70;
  gameCleanup = function () { if (raf) cancelAnimationFrame(raf); };
  function lobby() { gameLobby('music', 'В ритм', 'Тапай, когда сжимающееся кольцо совпадёт с мишенью. 16 ударов.', 'Начать', begin); }
  function begin() {
    var c = makeCanvas('тапни, когда кольцо совпало');
    if (!c) return;
    canvas = c.cv; ctx = c.ctx;
    canvas.width = W; canvas.height = H;
    score = 0; beat = 0; ended = false;
    canvas.addEventListener('pointerdown', tapBeat);
    nextBeat();
  }
  function nextBeat() {
    if (ended) return;
    beat++;
    if (beat > 16) { ended = true; if (raf) cancelAnimationFrame(raf); return finish(); }
    beatStart = Date.now();
    ensureAudio();
    if (settings.sound && actx) tone(660, 0, 0.05, 'sine', 0.05);
    var last = null;
    function frame(ts) {
      if (!gameAlive || ended) return;
      var dt = Date.now() - beatStart;
      var k = dt / BEAT_MS;
      if (k >= 1.6) {
        // missed this beat
        nextBeat();
        return;
      }
      draw(k);
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
  }
  function draw(k) {
    var accent = cssVar('--accent', '#95d600'), danger = cssVar('--danger', '#e06c75'), muted = cssVar('--muted', '#7b8495');
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = accent; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(W / 2, H / 2, R, 0, Math.PI * 2); ctx.stroke();
    var rr = R * (2.3 - 1.3 * Math.min(1, k));
    ctx.strokeStyle = danger; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(W / 2, H / 2, rr, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = muted; ctx.font = '13px monospace';
    ctx.fillText('удар ' + beat + ' / 16', 12, 22);
    ctx.fillText('очки ' + score, W - 90, 22);
    ctx.lineWidth = 1;
  }
  function tapBeat() {
    if (ended || !beatStart) return;
    var k = (Date.now() - beatStart) / BEAT_MS;
    var err = Math.abs(k - 1);
    var got = err < 0.08 ? 3 : err < 0.18 ? 2 : err < 0.35 ? 1 : 0;
    score += got;
    if (got) { blip(); haptic(6); } else haptic(15);
    if (raf) cancelAnimationFrame(raf);
    nextBeat();
  }
  function finish() {
    var rank = score >= 40 ? 'в такт' : score >= 24 ? 'чувство ритма' : 'ещё раз';
    gameFinish({
      icon: 'music', score: score, unit: 'очков', rank: rank,
      stats: '16 ударов · идеал +3',
      share: 'В ритм: ' + score + ' очков из 48',
      again: begin
    });
  }
  lobby();
}

/* --- remember words --- */
function startRemember() {
  var bag = timerBag(), POOL = ['яблоко','окно','река','гора','небо','звук','нота','игра','свет','ночь','день','море','ветер','мысль','фокус','отдых','тайна','школа','книга','песня'];
  var shown = [], ended = false;
  gameCleanup = bag.clear;
  function lobby() { gameLobby('grid', 'Запомни слова', 'Покажу 6 слов, потом набери те, что помнишь.', 'Начать', begin); }
  function begin() {
    bag.clear(); ended = false;
    shown = shuffleArr(POOL.slice()).slice(0, 6);
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Запоминай…</span><span id="rmTime">6.0 с</span></div>' +
        '<div class="word-scramble" style="letter-spacing:2px;font-size:var(--text-xl)">' + shown.join(' · ') + '</div>' +
        '<div class="word-hint">слова скоро скроются</div>' +
      '</div>';
    var left = 6000;
    bag.every(function () {
      left -= 100;
      var t = $('#rmTime'); if (t) t.textContent = Math.max(0, left / 1000).toFixed(1) + ' с';
      if (left <= 0) { bag.clear(); ask(); }
    }, 100);
  }
  function ask() {
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Что помнишь?</span><span>6 слов</span></div>' +
        '<div class="word-scramble" style="letter-spacing:2px;font-size:var(--text-lg)">· · · · · ·</div>' +
        '<input class="g-input" id="rmInput" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="слова через запятую">' +
        '<button class="g-btn" id="rmCheck">Проверить</button>' +
        '<div class="guess-hint" id="rmHint"></div>' +
      '</div>';
    $('#rmCheck').onclick = check;
    var inp = $('#rmInput');
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') check(); });
    inp.focus();
  }
  function check() {
    if (ended) return;
    ended = true;
    var inp = $('#rmInput'); if (!inp) return;
    var said = inp.value.toLowerCase().split(/[\s,;]+/).filter(Boolean);
    var got = 0;
    shown.forEach(function (w) { if (said.indexOf(w) >= 0) got++; });
    gameFinish({
      icon: 'grid', score: got, unit: 'из 6', rank: got >= 5 ? 'память как у слона' : got >= 3 ? 'хорошо' : 'тренируйся',
      stats: 'Было: ' + shown.join(', '),
      share: 'Запомни слова: ' + got + ' из 6 вспомнил',
      again: begin
    });
  }
  lobby();
}

var QUIZ_BODY = [
  { q: 'Сколько костей у взрослого человека?', a: '206', w: ['186','226','256'] },
  { q: 'Самая большая кость человека?', a: 'бедренная', w: ['плечевая','большеберцовая','тазовая'] },
  { q: 'Сколько камер у сердца?', a: '4', w: ['2','3','5'] },
  { q: 'Самый большой орган человека?', a: 'кожа', w: ['печень','мозг','сердце'] },
  { q: 'Сколько зубов у взрослого?', a: '32', w: ['28','30','36'] },
  { q: 'Нормальная температура тела?', a: '36.6', w: ['36.0','37.2','38.0'] },
  { q: 'Что переносит кислород в крови?', a: 'эритроциты', w: ['тромбоциты','лейкоциты','плазма'] },
  { q: 'Какой орган очищает кровь?', a: 'почки', w: ['печень','селезёнка','лёгкие'] }
];
var QUIZ_SPACE = [
  { q: 'Ближайшая к Солнцу планета?', a: 'Меркурий', w: ['Венера','Марс','Земля'] },
  { q: 'Красная планета — это…', a: 'Марс', w: ['Венера','Юпитер','Сатурн'] },
  { q: 'Спутник Земли?', a: 'Луна', w: ['Фобос','Европа','Титан'] },
  { q: 'Самая большая планета?', a: 'Юпитер', w: ['Сатурн','Нептун','Уран'] },
  { q: 'Планета с кольцами — самая известная?', a: 'Сатурн', w: ['Юпитер','Марс','Венера'] },
  { q: 'Расстояние от Земли до Солнца примерно?', a: '150 млн км', w: ['15 млн км','1.5 млрд км','15 млрд км'] },
  { q: 'Звезда по имени нашего Солнца — тип?', a: 'жёлтый карлик', w: ['гигант','белый карлик','нейтронная'] },
  { q: 'Сколько планет в Солнечной системе?', a: '8', w: ['7','9','10'] }
];
var QUIZ_CINEMA = [
  { q: '«Титаник» снял режиссёр…', a: 'Кэмерон', w: ['Спилберг','Нолан','Тарантино'] },
  { q: 'Премию «Оскар» вручает…', a: 'Киноакадемия США', w: ['жюри Канн','Гильдия актёров','BAFTA'] },
  { q: 'Братья Люмьер показали первый фильм в…', a: '1895', w: ['1889','1901','1927'] },
  { q: 'Джек Воробей — герой фильма…', a: '«Пираты Карибского моря»', w: ['«Хоббит»','«Аватар»','«Гладиатор»'] },
  { q: '«Криминальное чтиво» снял…', a: 'Тарантино', w: ['Нолан','Спилберг','Скорсезе'] },
  { q: 'Форреста Гампа сыграл актёр…', a: 'Том Хэнкс', w: ['Брэд Питт','Лео ДиКаприо','Джонни Депп'] },
  { q: 'Жанр «Матрицы» прежде всего…', a: 'фантастика', w: ['драма','комедия','вестерн'] },
  { q: 'Мультфильм «Простоквашино» — это…', a: 'советский мультсериал', w: ['американский фильм','японское аниме','спектакль'] }
];
var QUIZ_MUSIC = [
  { q: 'Сколько струн у классической гитары?', a: '6', w: ['4','5','7'] },
  { q: '«Лунную сонату» написал…', a: 'Бетховен', w: ['Моцарт','Бах','Чайковский'] },
  { q: 'Королём инструментов называют…', a: 'орган', w: ['рояль','скрипку','арфу'] },
  { q: 'Сколько клавиш у пианино?', a: '88', w: ['76','84','96'] },
  { q: '«Времена года» написал…', a: 'Вивальди', w: ['Гендель','Бах','Глюк'] },
  { q: 'Самый маленький инструмент смычковой группы?', a: 'скрипка', w: ['альт','виолончель','контрабас'] },
  { q: 'Сколько нот в октаве (без повтора верхней)?', a: '7', w: ['5','6','8'] },
  { q: 'Темп «аллегро» — это…', a: 'быстро', w: ['медленно','умеренно','очень тихо'] }
];

function showQualityRow() {
  var row = $('#qualityRow');
  if (!row) return;
  var btns = $('#qualityBtns');
  if (btns && !btns.children.length) {
    btns.innerHTML = [1,2,3,4,5].map(function (n) {
      return '<button class="quality-btn" data-q="' + n + '">' + n + '</button>';
    }).join('');
    $$('.quality-btn', btns).forEach(function (b) {
      b.addEventListener('click', function () {
        var k = todayStr();
        var rec = historyMap[k] || { s: 0, m: 0 };
        rec.q = rec.q || [];
        rec.q.push(parseInt(b.dataset.q, 10));
        historyMap[k] = rec;
        MonoStore.setJSON(HISTK, historyMap);
        renderStats();
        hideQualityRow();
        toast('Оценка сохранена');
        haptic(6);
      });
    });
  }
  row.hidden = false;
}
function hideQualityRow() {
  var row = $('#qualityRow');
  if (row) row.hidden = true;
}

