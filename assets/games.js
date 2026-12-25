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

var GAME_PROGRESS_KEY = 'pomo.v2.gameProgress';
var RECENT_GAMES_KEY = 'pomo.v2.recentGames';
var gameFilter = 'все';
var gameSearchQuery = '';
var sbFilterTab = 'played';

var VIRAL_IDS = [
  'blockblast', 'suika', 'watersort', 'connections', 'flow', 'zip', 'stack', 'solitaire',
  'doodle', 'bubble', 'pinball', 'match3', 'rushhour', 'lines98', 'spider', 'durak',
  'spellingbee', 'merge', 'tetris', 'wordle', 'sudoku', 'mines'
];

var GAME_DEFS = [
  { id: 'blockblast', title: 'Блок-Бласт', icon: 'block', enter: startBlockBlast },
  { id: 'suika', title: 'Слияние', icon: 'circle', enter: startSuika },
  { id: 'watersort', title: 'Сортировка колб', icon: 'water', enter: startWaterSort },
  { id: 'connections', title: 'Связи', icon: 'link', enter: startConnections },
  { id: 'flow', title: 'Поток', icon: 'route', enter: startFlow },
  { id: 'zip', title: 'Зип', icon: 'spark', enter: startZip },
  { id: 'stack', title: 'Стек', icon: 'layers', enter: startStack },
  { id: 'solitaire', title: 'Косынка', icon: 'cards', enter: startSolitaire },
  { id: 'reaction', title: 'Рефлекс', icon: 'bolt', enter: startReaction },
  { id: 'stroop', title: 'Струп', icon: 'palette', enter: startStroop },
  { id: 'taps', title: 'Тап-шторм', icon: 'touch', enter: startTaps },
  { id: 'aim', title: 'Меткий глаз', icon: 'aim', enter: startAim },
  { id: 'whack', title: 'Не нажми', icon: 'bug', enter: startWhack },
  { id: 'math', title: 'Счёт', icon: 'calc', enter: startMath },
  { id: 'order', title: 'Порядок', icon: 'order', enter: startOrder },
  { id: 'memory', title: 'Пары', icon: 'grid', enter: startMemory },
  { id: 'simon', title: 'Саймон', icon: 'eq', enter: startSimon },
  { id: 'anagram', title: 'Анаграмма', icon: 'spell', enter: startAnagram },
  { id: 'guess', title: 'Угадай', icon: 'help', enter: startGuess },
  { id: 'ttt', title: 'Крестики-нолики', icon: 'ttt', enter: startTtt },
  { id: 'merge', title: '2048', icon: 'merge', enter: startMerge },
  { id: 'snake', title: 'Змейка', icon: 'route', enter: startSnake },
  { id: 'mines', title: 'Сапёр', icon: 'flag', enter: startMines },
  { id: 'p15', title: 'Пятнашки', icon: 'puzzle', enter: startP15 },
  { id: 'mastermind', title: 'Кодовый замок', icon: 'key', enter: startMastermind },
  { id: 'breakout', title: 'Арканоид', icon: 'block', enter: startBreakout },
  { id: 'flappy', title: 'Флэппи', icon: 'flight', enter: startFlappy },
  { id: 'pong', title: 'Пинг-понг', icon: 'pong', enter: startPong },
  { id: 'stop', title: 'Стоп-сигнал', icon: 'flag', enter: startStop },
  { id: 'odd', title: 'Найди лишнее', icon: 'grid', enter: startOdd },
  { id: 'seq', title: 'Продолжи ряд', icon: 'order', enter: startSeq },
  { id: 'pairs', title: 'Пары на время', icon: 'grid', enter: startPairs },
  { id: 'hang', title: 'Виселица', icon: 'spell', enter: startHang },
  { id: 'chimp', title: 'Числовой шимпанзе', icon: 'calc', enter: startChimp },
  { id: 'dodge', title: 'Уворот', icon: 'route', enter: startDodge },
  { id: 'lights', title: 'Погаси свет', icon: 'grid', enter: startLights },
  { id: 'fizz', title: 'FizzBuzz', icon: 'calc', enter: startFizz },
  { id: 'tower', title: 'Ханойская башня', icon: 'layers', enter: startTower },
  { id: 'sudoku', title: 'Судоку', icon: 'grid', enter: startSudoku },
  { id: 'reversi', title: 'Реверси', icon: 'reversi', enter: startReversi },
  { id: 'gomoku', title: 'Пять в ряд', icon: 'gomoku', enter: startGomoku },
  { id: 'connect', title: 'Четыре в ряд', icon: 'circle', enter: startConnect },
  { id: 'mancala', title: 'Манкала', icon: 'eco', enter: startMancala },
  { id: 'nim', title: 'Ним', icon: 'terrain', enter: startNim },
  { id: 'battleship', title: 'Морской бой', icon: 'boat', enter: startBattleship },
  { id: 'checkers', title: 'Шашки', icon: 'checkers', enter: startCheckers },
  { id: 'peg', title: 'Пэг-сола', icon: 'drop', enter: startPeg },
  { id: 'tetris', title: 'Тетрис', icon: 'block', enter: startTetris },
  { id: 'asteroids', title: 'Астероиды', icon: 'star', enter: startAsteroids },
  { id: 'invaders', title: 'Захватчики', icon: 'flight', enter: startInvaders },
  { id: 'frogger', title: 'Дорога', icon: 'car', enter: startFrogger },
  { id: 'pacman', title: 'Пакман', icon: 'pac', enter: startPacman },
  { id: 'wsearch', title: 'Найди слова', icon: 'search', enter: startWsearch },
  { id: 'nonogram', title: 'Нонограмма', icon: 'image', enter: startNonogram },
  { id: 'bulls', title: 'Быки и коровы', icon: 'dice', enter: startBulls },
  { id: 'wordle', title: 'Вордл', icon: 'spell', enter: startWordle },
  { id: 'sokoban', title: 'Сокобан', icon: 'archive', enter: startSokoban },
  { id: 'quiz', title: 'Викторина', icon: 'help', enter: startQuiz },
  { id: 'blackjack', title: 'Блэкджек', icon: 'dice', enter: startBlackjack },
  { id: 'higher', title: 'Выше или ниже', icon: 'trending', enter: startHigherLower },
  { id: 'pokerdice', title: 'Покер на костях', icon: 'dice', enter: startPokerDice },
  { id: 'queens', title: 'Ферзи', icon: 'crown', enter: startQueens },
  { id: 'dots', title: 'Точки и квадраты', icon: 'grid', enter: startDots },
  { id: 'mahjong', title: 'Маджонг-лайт', icon: 'grid', enter: startMahjong },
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
  { id: 'reactcolor', title: 'Цветной рефлекс', icon: 'aim', enter: startReactColor },
  { id: 'maze', title: 'Лабиринт', icon: 'route', enter: startMaze },
  { id: 'geese', title: 'Гуси', icon: 'flight', enter: startGeese },
  { id: 'oddshape', title: 'Лишняя фигура', icon: 'grid', enter: startOddShape },
  { id: 'rhythm', title: 'В ритм', icon: 'music', enter: startRhythm },
  { id: 'remember', title: 'Запомни слова', icon: 'grid', enter: startRemember }
];
var GAMES = {};
GAME_DEFS.forEach(function (d) { GAMES[d.id] = d; });

var GAME_TAGS = {
  blockblast: 'логика', watersort: 'логика', flow: 'логика', zip: 'логика',
  connections: 'слова', suika: 'аркады', stack: 'аркады',
  solitaire: 'карты', blackjack: 'карты', higher: 'карты', pokerdice: 'карты',
  ttt: 'настолки', reversi: 'настолки', gomoku: 'настолки', connect: 'настолки',
  mancala: 'настолки', nim: 'настолки', battleship: 'настолки', checkers: 'настолки',
  peg: 'настолки', dots: 'настолки', mahjong: 'настолки', geese: 'настолки',
  reaction: 'реакция', taps: 'реакция', aim: 'реакция', whack: 'реакция',
  order: 'реакция', pairs: 'реакция', chimp: 'реакция', stop: 'реакция',
  compare: 'реакция', reactsound: 'реакция', reactcolor: 'реакция',
  oddshape: 'реакция', rhythm: 'реакция',
  stroop: 'логика', math: 'логика', memory: 'логика', simon: 'логика',
  merge: 'логика', mines: 'логика', p15: 'логика',
  mastermind: 'логика', odd: 'логика', seq: 'логика', lights: 'логика',
  fizz: 'логика', tower: 'логика', sudoku: 'логика', nonogram: 'логика',
  bulls: 'логика', sokoban: 'логика', quiz: 'логика', queens: 'логика',
  maze: 'логика', remember: 'логика',
  wsearch: 'слова', wordle: 'слова', anagram: 'слова', guess: 'слова',
  hang: 'слова', ladder: 'слова', crossword: 'слова',
  snake: 'аркады', breakout: 'аркады', flappy: 'аркады', pong: 'аркады',
  dodge: 'аркады', tetris: 'аркады', asteroids: 'аркады', invaders: 'аркады',
  frogger: 'аркады', pacman: 'аркады', runner: 'аркады', golf: 'аркады',
  basket: 'аркады', penalty: 'аркады', bowling: 'аркады', darts: 'аркады'
};
GAME_DEFS.forEach(function (d) { d.tag = GAME_TAGS[d.id] || 'логика'; });

var GAME_SCORE_META = {
  blockblast: { dir: 'high', unit: 'очк', stars: [300, 900, 2000] },
  suika: { dir: 'high', unit: 'очк', stars: [150, 500, 1200] },
  watersort: { dir: 'win', unit: 'сер.', stars: [1, 3, 6] },
  connections: { dir: 'win', unit: 'сер.', stars: [1, 3, 5] },
  flow: { dir: 'win', unit: 'сер.', stars: [1, 3, 6] },
  zip: { dir: 'low', unit: 'с', stars: [90, 45, 25] },
  stack: { dir: 'high', unit: 'сл.', stars: [10, 22, 35] },
  solitaire: { dir: 'win', unit: 'сер.', stars: [1, 2, 4] },
  reaction: { dir: 'low', unit: 'мс', stars: [380, 280, 220] },
  stroop: { dir: 'high', unit: 'очк', stars: [10, 18, 25] },
  taps: { dir: 'high', unit: 'тап', stars: [45, 65, 85] },
  aim: { dir: 'low', unit: 'с', stars: [25, 16, 11] },
  whack: { dir: 'high', unit: 'очк', stars: [10, 18, 28] },
  math: { dir: 'high', unit: 'очк', stars: [10, 18, 28] },
  order: { dir: 'low', unit: 'с', stars: [35, 20, 12] },
  memory: { dir: 'low', unit: 'ход', stars: [24, 16, 12] },
  simon: { dir: 'high', unit: 'ур.', stars: [4, 7, 10] },
  anagram: { dir: 'high', unit: 'слов', stars: [3, 6, 10] },
  guess: { dir: 'low', unit: 'поп', stars: [9, 7, 5] },
  ttt: { dir: 'win', unit: 'сер.', stars: [1, 3, 5] },
  merge: { dir: 'high', unit: 'очк', stars: [500, 1500, 3500] },
  snake: { dir: 'high', unit: 'еды', stars: [8, 18, 30] },
  mines: { dir: 'low', unit: 'с', stars: [90, 45, 25] },
  p15: { dir: 'low', unit: 'ход', stars: [100, 60, 35] },
  mastermind: { dir: 'low', unit: 'поп', stars: [8, 6, 4] },
  breakout: { dir: 'high', unit: 'очк', stars: [150, 400, 800] },
  flappy: { dir: 'high', unit: 'труб', stars: [5, 15, 30] },
  pong: { dir: 'win', unit: 'сер.', stars: [1, 2, 4] },
  stop: { dir: 'high', unit: 'очк', stars: [4, 7, 9] },
  odd: { dir: 'high', unit: 'очк', stars: [10, 18, 26] },
  seq: { dir: 'high', unit: 'очк', stars: [6, 10, 15] },
  pairs: { dir: 'high', unit: 'пар', stars: [6, 12, 18] },
  hang: { dir: 'win', unit: 'сер.', stars: [1, 3, 6] },
  chimp: { dir: 'high', unit: 'р.', stars: [3, 5, 8] },
  dodge: { dir: 'high', unit: 'блок', stars: [20, 45, 80] },
  lights: { dir: 'low', unit: 'ход', stars: [25, 15, 9] },
  fizz: { dir: 'high', unit: 'очк', stars: [10, 20, 32] },
  tower: { dir: 'low', unit: 'ход', stars: [35, 20, 15] },
  sudoku: { dir: 'win', unit: 'сер.', stars: [1, 2, 4] },
  reversi: { dir: 'win', unit: 'сер.', stars: [1, 2, 4] },
  gomoku: { dir: 'win', unit: 'сер.', stars: [1, 2, 4] },
  connect: { dir: 'win', unit: 'сер.', stars: [1, 2, 4] },
  mancala: { dir: 'win', unit: 'сер.', stars: [1, 2, 4] },
  nim: { dir: 'win', unit: 'сер.', stars: [1, 3, 5] },
  battleship: { dir: 'win', unit: 'сер.', stars: [1, 2, 4] },
  checkers: { dir: 'win', unit: 'сер.', stars: [1, 2, 4] },
  peg: { dir: 'low', unit: 'ост.', stars: [6, 3, 1] },
  tetris: { dir: 'high', unit: 'очк', stars: [300, 1000, 2500] },
  asteroids: { dir: 'high', unit: 'очк', stars: [100, 300, 650] },
  invaders: { dir: 'high', unit: 'очк', stars: [150, 400, 800] },
  frogger: { dir: 'win', unit: 'сер.', stars: [1, 2, 4] },
  pacman: { dir: 'high', unit: 'очк', stars: [200, 450, 800] },
  wsearch: { dir: 'high', unit: 'слов', stars: [4, 6, 8] },
  nonogram: { dir: 'low', unit: 'с', stars: [120, 60, 35] },
  bulls: { dir: 'low', unit: 'поп', stars: [9, 6, 4] },
  wordle: { dir: 'low', unit: 'поп', stars: [6, 4, 3] },
  sokoban: { dir: 'low', unit: 'ход', stars: [40, 24, 15] },
  quiz: { dir: 'high', unit: 'вер.', stars: [5, 8, 10] },
  blackjack: { dir: 'high', unit: 'фиш.', stars: [120, 180, 260] },
  higher: { dir: 'high', unit: 'сер.', stars: [4, 8, 14] },
  pokerdice: { dir: 'high', unit: 'очк', stars: [80, 130, 180] },
  queens: { dir: 'low', unit: 'с', stars: [180, 90, 45] },
  dots: { dir: 'win', unit: 'сер.', stars: [1, 2, 4] },
  mahjong: { dir: 'low', unit: 'ход', stars: [22, 16, 12] },
  runner: { dir: 'high', unit: 'блок', stars: [15, 35, 65] },
  golf: { dir: 'low', unit: 'уд.', stars: [22, 16, 12] },
  basket: { dir: 'high', unit: 'очк', stars: [8, 18, 30] },
  penalty: { dir: 'high', unit: 'гол', stars: [3, 4, 5] },
  bowling: { dir: 'high', unit: 'очк', stars: [80, 130, 180] },
  darts: { dir: 'high', unit: 'очк', stars: [120, 220, 320] },
  ladder: { dir: 'low', unit: 'шаг', stars: [6, 4, 3] },
  crossword: { dir: 'low', unit: 'ош.', stars: [5, 2, 0] },
  compare: { dir: 'high', unit: 'очк', stars: [10, 20, 30] },
  reactsound: { dir: 'low', unit: 'мс', stars: [420, 300, 220] },
  reactcolor: { dir: 'low', unit: 'мс', stars: [500, 360, 260] },
  maze: { dir: 'low', unit: 'с', stars: [40, 20, 11] },
  geese: { dir: 'win', unit: 'сер.', stars: [1, 2, 4] },
  oddshape: { dir: 'high', unit: 'очк', stars: [10, 18, 26] },
  rhythm: { dir: 'high', unit: 'очк', stars: [12, 24, 38] },
  remember: { dir: 'high', unit: 'слов', stars: [4, 5, 6] }
};

var GAME_INFO = {
  blockblast: 'Ставь фигуры на поле 8×8 перетаскиванием или тапом. Заполненная строка или столбец сгорают. Серия очисток даёт комбо-множитель.',
  suika: 'Отпускай шары сверху — одинаковые уровни сливаются в более крупный с комбо-бонусом. Не дай шарам переполнить красную линию.',
  watersort: 'Переливай верхний одинаковый слой жидкости в пустую колбу или на такой же цвет. Есть отмена хода и дополнительная колба.',
  connections: 'Найди 4 скрытые группы по 4 слова в сетке 4×4. Допускается 4 ошибки. Встроено 25 наборов без повторов.',
  flow: 'Соедини все одинаковые пары точек линиями, не пересекая их. Для победы нужно заполнить 100% поля.',
  zip: 'Проведи одну непрерывную линию через все клетки поля, заходя в пронумерованные точки строго по порядку от 1 до финиша.',
  stack: 'Нажимай, чтобы остановить движущийся блок ровно над предыдущим. Точное попадание даёт комбо и восстанавливает ширину.',
  solitaire: 'Классическая Косынка (по 1 или по 3 карты). Тап по карте делает умный ход, есть отмена, подсказка и автосборка.',
  reaction: 'Жди, пока экран вспыхнет лаймом, и жми как можно быстрее. Фальстарт сбрасывает раунд.',
  stroop: 'Называй цвет букв, а не смысл написанного слова. Выбирай сложность прямо в лобби.',
  taps: 'Нажимай как можно быстрее за отведённые секунды. Следи за пиковой скоростью тап/с.',
  aim: 'Попадай по движущимся целям, не промахиваясь мимо круга. Выбор: 10, 15 или 25 целей.',
  whack: 'Бей только по обычным мишеням и пропускай красные ловушки. Промах снимает время или очки.',
  math: 'Решай примеры на скорость. Выбирай режим и набирай серию верных ответов.',
  order: 'Таблица Шульте: найди числа по порядку от 1 до N на скорость (3×3, 4×4, 5×5).',
  memory: 'Открывай карточки по две и найди все пары за минимум ходов.',
  simon: 'Запоминай растущую мелодию из вспышек и повторяй её без ошибок.',
  anagram: 'Собери слово из перемешанных букв тапами по плиткам — клавиатура не нужна.',
  guess: 'Угадай загаданное число от 1 до 100 с экранной цифровой панелью и подсказками диапазона.',
  ttt: 'Крестики-нолики против минимакс-ИИ. Выбирай уровень: легко, норма или непобедимый.',
  merge: 'Свайпай плитки 2048, чтобы складывать степени двойки. Есть отмена хода и бесконечный режим.',
  snake: 'Собирай яблоки и золотой бонус. Выбирай режим: со стенами или без стен.',
  mines: 'Сапёр с безопасным первым ходом 3×3 и аккордом по открытым числам. Размеры: 6×6, 8×8, 10×10.',
  p15: 'Пятнашки со сдвигом сразу нескольких плиток и свайпами. Режимы: 3×3 и 4×4.',
  mastermind: 'Угадай секретный цветной код с числами для удобства. Подсказки показывают точные и частичные совпадения.',
  breakout: 'Арканоид с уровнями, бонусами (шире ракетка, мульти-мяч, жизнь) и частицами.',
  flappy: 'Пролетай между трубами с плавной физикой, независимой от частоты экрана 60/120 Гц.',
  pong: 'Пинг-понг с подкруткой мяча от края ракетки и тремя уровнями ИИ.',
  stop: 'Останавливай секундомер ровно на 3.00 секунды за 5 попыток. Идеал ±0.05 с даёт +2 очка, ±0.20 с — +1 очко.',
  odd: 'Найди единственную отличающуюся клетку в сетке.',
  seq: 'Выбери число, логически продолжающее ряд.',
  pairs: 'Находи пары «число и его квадрат» за 20 секунд.',
  hang: 'Виселица с подсказкой категории и 120 словами. Рисунок строится по шагам.',
  chimp: 'Запомни позиции цифр до их скрытия и нажми их по возрастанию.',
  dodge: 'Уворачивайся от волн блоков и лови щит. Смещение под пальцем не закрывает корабль.',
  lights: 'Нажатие переключает клетку и её соседей. Погаси весь свет за минимум ходов.',
  fizz: 'Выбирай Fizz (×3), Buzz (×5), FizzBuzz (×15) или само число.',
  tower: 'Перенеси все диски на правый стержень, не кладя больший на меньший.',
  sudoku: 'Судоку 4×4, 6×6 и 9×9 с заметками (карандаш), подсветкой одинаковых цифр, отменой и подсказкой.',
  reversi: 'Переворачивай диски соперника. Умный ИИ с учётом углов и мобильности, точки доступных ходов.',
  gomoku: 'Собери пять камней в ряд раньше ИИ с анализом угроз и подсветкой последнего хода.',
  connect: 'Четыре в ряд против альфа-бета ИИ. Выбирай сложность в лобби.',
  mancala: 'Собирай больше камней в своём магазине. Попадание в магазин даёт дополнительный ход.',
  nim: 'Забирай от 1 до 3 камней из кучи. Кто возьмёт последний — проиграл.',
  battleship: 'Морской бой с умным режимом добивания (Hunt + Target) и счётчиком вражеского флота.',
  checkers: 'Шашки с обязательным взятием, цепочкой ударов, дамками и 2-ходовым ИИ.',
  peg: 'Прыгай шашкой через соседнюю на пустую клетку, чтобы оставить на поле как можно меньше.',
  tetris: 'Тетрис с тенью падения, следующим блоком, карманом (Hold), свайпами и кнопками.',
  asteroids: 'Разбивай астероиды, которые раскалываются на осколки. Зажми палец для автострельбы.',
  invaders: 'Защищай 3 бункера от волн захватчиков и сбивай бонусное НЛО.',
  frogger: 'Перебегай дорогу и реку за 3 жизни, набирая уровни.',
  pacman: 'Собирай точки, ешь энерджайзеры по углам и лови испуганных призраков.',
  wsearch: 'Найди все слова из тематической сетки свайпом по буквам.',
  nonogram: 'Японский кроссворд с режимом заливки и крестиков, рисованием протяжкой и наборами 5×5 / 8×8.',
  bulls: 'Угадай 4-значный код по быкам (точное место) и коровам (есть цифра) с экранным нумпадом.',
  wordle: 'Угадай русское слово из 5 букв за 6 попыток. Более 340 существительных и физическая клавиатура.',
  sokoban: '15 проверенных уровней Сокобана с отменой хода и выбором уровня.',
  quiz: 'Викторина: 14 тем по 12+ вопросов с подсветкой правильного ответа.',
  blackjack: 'Блэкджек на 5 раздач со стилизованными картами и удвоением ставки (Double).',
  higher: 'Угадай, будет ли следующая карта выше или ниже текущей.',
  pokerdice: '5 раундов покера на костях с выбором удержания кубиков.',
  queens: 'Расставь ферзей без общих линий и диагоналей (6×6 или 8×8).',
  dots: 'Соединяй точки и закрывай квадраты раньше ИИ.',
  mahjong: 'Убирай пары свободных плиток. 4 раскладки, подсказка и перемешивание.',
  runner: 'Прыгай через препятствия с двойным прыжком и свайпом вниз для быстрого падения.',
  golf: 'Мини-гольф из 5 лунок: тяни палец назад как рогатку и бей с учётом стен.',
  basket: 'Бросай мяч свайпом вверх. После серии кольцо начинает двигаться, чистый бросок даёт ×2.',
  penalty: 'Серия из 5 пенальти против вратаря с прицелом, зависящим от времени.',
  bowling: 'Полноценные 10 фреймов со страйками и спэрами по точному таймингу.',
  darts: 'Мишень с секторами удвоения, утроения и яблочком 50/25. 9 дротиков.',
  ladder: '21 проверенная цепочка слов по 3 буквы: меняй по 1 букве за ход. Есть подсказка.',
  crossword: '16 симметричных кросс-квадратов 3×3 с подсказками по горизонтали и вертикали.',
  compare: 'Быстро выбирай большее выражение из двух.',
  reactsound: 'Нажми сразу после звукового сигнала.',
  reactcolor: 'Жми, когда круг окрасится в целевой цвет.',
  maze: 'Процедурный лабиринт с режимом тумана войны и следом пройденного пути.',
  geese: 'Классическая игра-ходилка с бонусными клетками и анимацией кубика.',
  oddshape: 'Найди лишнюю геометрическую фигуру на скорость.',
  rhythm: 'Попадай по 4 дорожкам в ритм с оценками PERFECT / GOOD / MISS и синтезом нот.',
  remember: 'Запомни набор слов и отметь их среди лишних после паузы.'
};

function registerGame(d) {
  if (!d || !d.id || GAMES[d.id]) return;
  var entry = { id: d.id, title: d.title, icon: d.icon || 'grid', enter: d.enter, tag: d.tag || 'логика' };
  GAME_DEFS.push(entry);
  GAMES[d.id] = entry;
  GAME_TAGS[d.id] = entry.tag;
  GAME_SCORE_META[d.id] = d.meta;
  GAME_INFO[d.id] = d.info;
}

function loadGameProgress() {
  var raw = MonoStore.getJSON(GAME_PROGRESS_KEY);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  return MonoCore.sanitizeGameProgress(raw) || {};
}
function saveGameProgress(map) {
  MonoStore.setJSON(GAME_PROGRESS_KEY, map);
}

function starIconsHtml(count, cls) {
  var out = '<span class="' + (cls || 'lb-stars') + '" aria-label="Звёзды: ' + count + ' из 3">';
  for (var i = 0; i < 3; i++) {
    out += (i < count ? ICONS.star : (ICONS.starOutline || ICONS.star)).replace('<svg ', '<svg class="' + (i < count ? 'on' : 'off') + '" ');
  }
  return out + '</span>';
}

function fmtBestShort(rec, meta) {
  if (!rec || rec.best === null || rec.best === undefined) return '';
  var u = rec.unit || (meta && meta.unit) || '';
  return String(rec.best) + (u ? ' ' + u : '');
}

function refreshGamesProgressUI() {
  var map = loadGameProgress();
  var sum = MonoCore.summarizeGameProgress(map, GAME_DEFS.length);
  var line = $('#gpSummary'), starsEl = $('#gpStars');
  if (line) line.textContent = 'Пройдено ' + sum.playedGames + ' / ' + sum.totalGames + ' (' + sum.masteryPct + '%)';
  if (starsEl) starsEl.innerHTML = (ICONS.star || '') + ' ' + sum.totalStars + ' / ' + sum.maxStars;
}

function renderHitsStrip() {
  var wrap = $('#hitsStrip');
  if (!wrap) return;
  if (gameFilter !== 'все' || gameSearchQuery.trim()) {
    wrap.hidden = true;
    wrap.innerHTML = '';
    return;
  }
  var list = VIRAL_IDS.filter(function (id) { return !!GAMES[id]; });
  wrap.hidden = false;
  wrap.innerHTML = '<span class="hits-label">хиты:</span>' + list.map(function (id) {
    return '<button type="button" class="hit-chip" data-hit="' + id + '">' + escHtml(GAMES[id].title) + '</button>';
  }).join('');
  $$('.hit-chip', wrap).forEach(function (b) {
    b.addEventListener('click', function () { openGame(b.dataset.hit); });
  });
}

function recordRecentGame(id) {
  var list = MonoStore.getJSON(RECENT_GAMES_KEY);
  if (!Array.isArray(list)) list = [];
  list = [id].concat(list.filter(function (x) { return x !== id && !!GAMES[x]; })).slice(0, 4);
  MonoStore.setJSON(RECENT_GAMES_KEY, list);
  renderRecentGames();
}

function renderRecentGames() {
  var wrap = $('#recentGames');
  if (!wrap) return;
  if (gameFilter !== 'все' || gameSearchQuery.trim()) {
    wrap.hidden = true;
    wrap.innerHTML = '';
    return;
  }
  var list = MonoStore.getJSON(RECENT_GAMES_KEY);
  if (!Array.isArray(list)) list = [];
  list = list.filter(function (id) { return !!GAMES[id]; }).slice(0, 4);
  if (!list.length) {
    wrap.hidden = true;
    wrap.innerHTML = '';
    return;
  }
  wrap.hidden = false;
  wrap.innerHTML = '<span class="recent-label">недавние:</span>' + list.map(function (id) {
    return '<button class="recent-chip" type="button" data-recent="' + id + '">' + escHtml(GAMES[id].title) + '</button>';
  }).join('');
  $$('.recent-chip', wrap).forEach(function (b) {
    b.addEventListener('click', function () { openGame(b.dataset.recent); });
  });
}

function escHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function sfx(kind, step) {
  if (typeof playGameTone === 'function') playGameTone(kind, step);
}

/* DPR-sharp canvas helper (works cleanly in 60Hz/120Hz WebViews and jsdom) */
function setupCanvas(cv, W, H) {
  var dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
  cv.width = Math.round(W * dpr);
  cv.height = Math.round(H * dpr);
  cv.style.width = '100%';
  cv.style.maxWidth = W + 'px';
  cv.style.aspectRatio = W + ' / ' + H;
  var ctx = null;
  try { ctx = cv.getContext('2d'); } catch (e) { ctx = null; }
  if (!ctx) return null;
  if (typeof ctx.setTransform === 'function') {
    try { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); } catch (e) {}
  }
  return { cv: cv, ctx: ctx, W: W, H: H, dpr: dpr };
}

function canvasTheme() {
  var cs = getComputedStyle(document.documentElement);
  var g = function (k, fb) { var v = cs.getPropertyValue(k).trim(); return v || fb; };
  var light = document.documentElement.dataset.theme === 'light';
  return {
    light: light,
    bg: g('--surface', light ? '#ffffff' : '#161a23'),
    strong: g('--strong', light ? '#15181d' : '#f1f5f9'),
    muted: g('--muted', light ? '#5d626b' : '#94a3b8'),
    border: g('--border-strong', light ? 'rgba(21,24,29,0.22)' : 'rgba(255,255,255,0.16)'),
    accent: g('--accent', light ? '#4e7000' : '#a8e600'),
    danger: g('--danger', '#f43f5e'),
    ok: g('--ok', '#22c55e')
  };
}

/* Delta-time safe requestAnimationFrame loop (clamped for 60Hz/120Hz/bg tabs) */
function startLoop(stepFn) {
  var active = true, rafId = 0, last = 0;
  function tick(now) {
    if (!active || !gameAlive) { active = false; return; }
    var ts = typeof now === 'number' ? now : Date.now();
    if (!last) last = ts;
    var dt = (ts - last) / 1000;
    last = ts;
    if (dt < 0.001) dt = 0.001;
    if (dt > 0.05) dt = 0.05;
    var cont = stepFn(dt, dt * 60);
    if (cont !== false && active && gameAlive) {
      rafId = requestAnimationFrame(tick);
    } else {
      active = false;
    }
  }
  rafId = requestAnimationFrame(tick);
  return function stopLoop() {
    active = false;
    if (rafId) { try { cancelAnimationFrame(rafId); } catch (e) {} rafId = 0; }
  };
}

function cardFaceHtml(card, hidden) {
  if (hidden) return '<div class="card-face card-back"><span>?</span><span>?</span></div>';
  var r = card.r || card;
  var s = card.s !== undefined ? card.s : 0;
  var suit = typeof s === 'number' ? '♠♥♦♣'.charAt(s) : s;
  var red = suit === '♥' || suit === '♦';
  var ranks = { 1: 'A', 11: 'J', 12: 'Q', 13: 'K', 14: 'A' };
  var lbl = typeof r === 'string' ? r : (ranks[r] || String(r));
  return '<div class="card-face' + (red ? ' card-red' : '') + '"><span>' + escHtml(lbl) + '</span><span>' + suit + '</span></div>';
}

function dieSvg(val) {
  var pips = {
    1: [[12,12]],
    2: [[7,7],[17,17]],
    3: [[7,7],[12,12],[17,17]],
    4: [[7,7],[17,7],[7,17],[17,17]],
    5: [[7,7],[17,7],[12,12],[7,17],[17,17]],
    6: [[7,6],[17,6],[7,12],[17,12],[7,18],[17,18]]
  };
  var arr = pips[val] || pips[1];
  return '<svg viewBox="0 0 24 24" aria-hidden="true">' + arr.map(function (p) {
    return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.2"/>';
  }).join('') + '</svg>';
}

function openScoreboard() {
  var scrim = $('#scoreboardScrim');
  if (!scrim) return;
  scrim.hidden = false;
  renderScoreboard();
  void scrim.offsetWidth;
  scrim.classList.add('show');
}
function closeScoreboard() {
  var scrim = $('#scoreboardScrim');
  if (!scrim) return;
  scrim.classList.remove('show');
  setTimeout(function () { if (!scrim.classList.contains('show')) scrim.hidden = true; }, 220);
}
function renderScoreboard() {
  var map = loadGameProgress();
  var sum = MonoCore.summarizeGameProgress(map, GAME_DEFS.length);
  var sumEl = $('#sbSummary');
  if (sumEl) {
    sumEl.innerHTML =
      '<div class="sb-stat"><b>' + sum.playedGames + '/' + sum.totalGames + '</b><span>сыграно</span></div>' +
      '<div class="sb-stat"><b>' + sum.totalStars + '/' + sum.maxStars + '</b><span>звёзды</span></div>' +
      '<div class="sb-stat"><b>' + sum.totalPlays + '</b><span>партий</span></div>';
  }
  var listEl = $('#sbList');
  if (!listEl) return;
  var items = GAME_DEFS.filter(function (d) {
    var rec = map[d.id];
    var played = rec && rec.plays > 0;
    if (sbFilterTab === 'played') return played;
    if (sbFilterTab === 'unplayed') return !played;
    return true;
  });
  if (sbFilterTab === 'played') {
    items.sort(function (a, b) {
      var ra = map[a.id] || {}, rb = map[b.id] || {};
      if ((rb.stars || 0) !== (ra.stars || 0)) return (rb.stars || 0) - (ra.stars || 0);
      return (rb.plays || 0) - (ra.plays || 0);
    });
  }
  if (!items.length) {
    listEl.innerHTML = '<p class="games-loading">' + (sbFilterTab === 'played' ? 'Сыграй любую игру — здесь появятся рекорды.' : 'Все игры уже опробованы!') + '</p>';
    return;
  }
  listEl.innerHTML = items.map(function (d) {
    var rec = map[d.id];
    var meta = GAME_SCORE_META[d.id] || { unit: '', dir: 'high' };
    var sub = rec ? ('партий: ' + rec.plays + (rec.wins ? ' · побед: ' + rec.wins : '') + (rec.bestStreak >= 2 ? ' · серия: ' + rec.bestStreak : '')) : ('категория: ' + d.tag);
    var bestTxt = rec ? fmtBestShort(rec, meta) : '—';
    return '<button type="button" class="sb-item" data-sb-game="' + d.id + '">' +
      '<span class="sb-item-main"><span class="sb-item-name">' + escHtml(d.title) + '</span><span class="sb-item-sub">' + escHtml(sub) + '</span></span>' +
      '<span class="sb-item-right">' + starIconsHtml(rec ? rec.stars : 0, 'lb-stars') + '<span>' + escHtml(bestTxt) + '</span></span>' +
    '</button>';
  }).join('');
  $$('.sb-item', listEl).forEach(function (b) {
    b.addEventListener('click', function () {
      var gid = b.dataset.sbGame;
      closeScoreboard();
      openGame(gid);
    });
  });
}

function openGame(id) {
  if (currentGame || !GAMES[id]) return;
  if (S.running) { pause(); toast('Таймер на паузе'); }
  ensureAudio();
  recordRecentGame(id);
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
  refreshGamesProgressUI();
  renderHitsStrip();
  renderRecentGames();
  $$('#gameFilters .filter-chip').forEach(function (b) {
    var f = b.dataset.filter;
    var cnt = f === 'все' ? GAME_DEFS.length : GAME_DEFS.filter(function (d) { return d.tag === f; }).length;
    b.textContent = f + ' (' + cnt + ')';
  });
  var map = loadGameProgress();
  var q = gameSearchQuery.trim().toLowerCase();
  var list = GAME_DEFS.filter(function (d) {
    if (gameFilter !== 'все' && d.tag !== gameFilter) return false;
    if (!q) return true;
    var info = (GAME_INFO[d.id] || '').toLowerCase();
    return d.title.toLowerCase().indexOf(q) !== -1 || info.indexOf(q) !== -1;
  });
  if (!list.length) {
    grid.innerHTML = '<p class="games-loading">Ничего не найдено</p>';
  } else {
    grid.innerHTML = list.map(function (d) {
      var rec = map[d.id];
      var meta = GAME_SCORE_META[d.id] || {};
      var bestStr = rec && rec.best !== null && rec.best !== undefined ? fmtBestShort(rec, meta) : '';
      var starsHtml = rec && rec.stars > 0 ? starIconsHtml(rec.stars, 'gt-stars') : '';
      return '<div class="game-tile">' +
        starsHtml +
        '<button class="gt-open" type="button" data-game="' + d.id + '">' +
        '<span class="gt-ico">' + (ICONS[d.icon] || ICONS.grid) + '</span>' +
        '<span class="gt-name">' + escHtml(d.title) + '</span>' +
        (bestStr ? '<span class="gt-best">' + escHtml(bestStr) + '</span>' : '') +
        '</button>' +
        '<button class="gt-info" type="button" data-info="' + d.id + '" aria-label="Как играть: ' + escHtml(d.title) + '"><span>i</span></button>' +
        '</div>';
    }).join('');
    $$('.gt-open', grid).forEach(function (b) {
      b.addEventListener('click', function () { openGame(b.dataset.game); });
    });
    $$('.gt-info', grid).forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); showGameInfo(b.dataset.info); });
    });
  }
  var rndBtn = $('#randomGame');
  if (rndBtn) {
    rndBtn.innerHTML = ICONS.dice || '';
    rndBtn.onclick = function () {
      var pool = list.length ? list : GAME_DEFS;
      if (!pool.length) return;
      var pick = pool[Math.floor(Math.random() * pool.length)];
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
  var search = $('#gameSearch');
  if (search) {
    search.value = gameSearchQuery;
    search.addEventListener('input', function () {
      gameSearchQuery = search.value || '';
      buildGameGrid();
    });
  }
  var sbBtn = $('#openScoreboard');
  if (sbBtn) sbBtn.onclick = openScoreboard;
  var sbClose = $('#sbClose');
  if (sbClose) sbClose.onclick = closeScoreboard;
  var sbScrim = $('#scoreboardScrim');
  if (sbScrim) sbScrim.onclick = function (e) { if (e.target === sbScrim) closeScoreboard(); };
  $$('#sbTabs .filter-chip').forEach(function (b) {
    b.addEventListener('click', function () {
      sbFilterTab = b.dataset.sbTab;
      $$('#sbTabs .filter-chip').forEach(function (x) {
        var on = x === b;
        x.classList.toggle('on', on);
        x.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      renderScoreboard();
    });
  });
  var sbReset = $('#sbReset');
  if (sbReset) {
    sbReset.onclick = function () {
      openDialog('Сбросить рекорды?', 'Удалятся личные таблицы, звёзды и сохранённые уровни всех игр.', function () {
        saveGameProgress({});
        renderScoreboard();
        buildGameGrid();
        toast('Рекорды сброшены');
      }, 'Сбросить', true);
    };
  }
}

function closeGame() {
  gameAlive = false;
  if (gameCleanup) { try { gameCleanup(); } catch (e) {} }
  gameCleanup = null;
  currentGame = null;
  gameView.classList.remove('open');
  gameShare.hidden = true;
  buildGameGrid();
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

function renderPersonalBoardHtml(gid, limit) {
  var map = loadGameProgress();
  var rec = map[gid];
  if (!rec || !rec.plays) return '';
  var meta = GAME_SCORE_META[gid] || { unit: '', dir: 'high' };
  var bestTxt = rec.best !== null && rec.best !== undefined ? fmtBestShort(rec, meta) : '—';
  var rows = (rec.board || []).slice(0, limit || 5);
  var rowsHtml = rows.length ? '<div class="lb-rows">' + rows.map(function (item, idx) {
    return '<div class="lb-row"><span>#' + (idx + 1) + ' <b>' + escHtml(item.label) + '</b></span>' +
      (item.mode ? '<span class="lb-mode">' + escHtml(item.mode) + '</span>' : '') +
      '<span>' + escHtml((item.date || '').slice(5)) + '</span></div>';
  }).join('') + '</div>' : '';
  return '<div class="lobby-board">' +
    '<div class="lb-head"><span>Рекорд: ' + escHtml(bestTxt) + '</span>' + starIconsHtml(rec.stars || 0, 'lb-stars') + '</div>' +
    '<div class="lb-meta"><span>партий: ' + rec.plays + '</span><span>побед: ' + rec.wins + '</span><span>серия: ' + rec.streak + '</span></div>' +
    rowsHtml +
  '</div>';
}

function gameLobby(icon, title, desc, label, onStart, opts) {
  var modesHtml = '';
  if (opts && Array.isArray(opts.modes) && opts.modes.length) {
    modesHtml = '<div class="mode-row" role="group" aria-label="Режим">' + opts.modes.map(function (m) {
      var on = String(m.id) === String(opts.current);
      return '<button type="button" class="mode-chip' + (on ? ' on' : '') + '" data-mode="' + escHtml(String(m.id)) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + escHtml(m.label) + '</button>';
    }).join('') + '</div>';
  }
  var boardHtml = currentGame ? renderPersonalBoardHtml(currentGame, 3) : '';
  gameBody.innerHTML =
    '<div class="g-wrap">' +
      '<div class="g-icon">' + (ICONS[icon] || ICONS.grid) + '</div>' +
      '<h3>' + escHtml(title) + '</h3>' +
      '<p>' + escHtml(desc) + '</p>' +
      modesHtml +
      boardHtml +
      '<button class="g-btn" id="gStart">' + escHtml(label || 'Играть') + '</button>' +
    '</div>';
  if (opts && Array.isArray(opts.modes) && opts.onMode) {
    $$('.mode-chip', gameBody).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var raw = btn.dataset.mode;
        var found = null;
        for (var i = 0; i < opts.modes.length; i++) {
          if (String(opts.modes[i].id) === raw) { found = opts.modes[i].id; break; }
        }
        opts.current = found;
        opts.onMode(found);
        $$('.mode-chip', gameBody).forEach(function (x) {
          var isOn = x === btn;
          x.classList.toggle('on', isOn);
          x.setAttribute('aria-pressed', isOn ? 'true' : 'false');
        });
        haptic(4);
        sfx('tap');
      });
    });
  }
  $('#gStart').onclick = function () { haptic(8); sfx('tap'); ensureAudio(); onStart(); };
}

function inferWinAndScore(o, meta) {
  var won = o.won;
  var rk = String(o.rank || '').toLowerCase();
  var num = o.numScore;
  var hasNum = typeof num === 'number' && isFinite(num);
  if (!hasNum) {
    if (typeof o.score === 'number' && isFinite(o.score)) { num = o.score; hasNum = true; }
    else {
      var m = String(o.score || '').replace(',', '.').match(/-?\d+(?:\.\d+)?/);
      if (m) { num = parseFloat(m[0]); hasNum = true; }
    }
  }
  if (won === undefined) {
    if (/пораж|проигр|подорв|замок не|выбыл|столкн|промах|ии быстрее|утоп/.test(rk)) won = false;
    else if (/ничья/.test(rk)) won = false;
    else if (meta && meta.dir === 'high' && hasNum && num <= 0) won = false;
    else won = true;
  }
  if (!hasNum) num = won ? 1 : 0;
  var label = o.scoreLabel || (typeof o.score === 'string' && o.score.indexOf('<svg') === -1 ? o.score + (o.unit ? ' ' + o.unit : '') : String(num) + (meta.unit ? ' ' + meta.unit : ''));
  return { won: won, score: num, label: label };
}

function gameFinish(o) {
  shareText = o.share || '';
  var gid = currentGame;
  var meta = (gid && GAME_SCORE_META[gid]) || { dir: 'high', unit: o.unit || '', stars: [1, 3, 5] };
  var resInfo = null;
  if (gid) {
    var inf = inferWinAndScore(o, meta);
    var map = loadGameProgress();
    resInfo = MonoCore.recordGameResult(map, gid, {
      score: inf.score,
      label: inf.label,
      unit: meta.unit || o.unit || '',
      dir: meta.dir,
      won: inf.won,
      mode: o.mode || '',
      date: todayStr(),
      level: o.level || 0,
      starsThresholds: meta.stars
    });
    saveGameProgress(resInfo.progress);
    refreshGamesProgressUI();
    if (resInfo.isNewBest) { sfx('record'); buzz('confirm'); }
    else if (inf.won) sfx('win');
    else sfx('over');
  }

  var badgeHtml = '';
  if (resInfo && resInfo.isNewBest) {
    badgeHtml = '<div class="new-record-badge">' + ICONS.trophy + 'Новый рекорд</div>';
  }
  var deltaHtml = '';
  if (resInfo && resInfo.prevBest !== null && resInfo.isNewBest) {
    deltaHtml = '<div class="finish-delta">прошлый рекорд: ' + resInfo.prevBest + (meta.unit ? ' ' + meta.unit : '') + '</div>';
  }
  var starsHtml = resInfo ? starIconsHtml(resInfo.stars, 'finish-stars') : '';
  var boardHtml = gid ? renderPersonalBoardHtml(gid, 5) : '';

  gameBody.innerHTML =
    '<div class="g-result">' +
      badgeHtml +
      '<div class="g-icon">' + (ICONS[o.icon] || '') + '</div>' +
      '<div class="g-score">' + o.score + (o.unit ? '<span>' + o.unit + '</span>' : '') + '</div>' +
      starsHtml +
      deltaHtml +
      '<div class="g-rank">' + ICONS.trophy + o.rank + '</div>' +
      (o.stats ? '<div class="g-stats">' + o.stats + '</div>' : '') +
      boardHtml +
      '<button class="g-btn" id="gAgain">' + escHtml(o.againLabel || 'Ещё раз') + '</button>' +
      '<button class="g-tonal" id="gShare">Поделиться</button>' +
    '</div>';
  showShare();
  $('#gAgain').onclick = function () { gameShare.hidden = true; shareText = ''; sfx('tap'); o.again(); };
  $('#gShare').onclick = function () { shareResult(shareText); };
}

function makeCanvas(hint, W, H) {
  gameBody.innerHTML =
    '<div class="canvas-wrap">' +
      '<canvas class="game-canvas" id="gCanvas"></canvas>' +
      '<div class="canvas-hint">' + escHtml(hint || '') + '</div>' +
    '</div>';
  var cv = $('#gCanvas');
  if (!cv || !cv.getContext) return null;
  var sc = setupCanvas(cv, W || 360, H || 480);
  if (!sc) {
    gameBody.innerHTML = '<div class="g-wrap"><div class="g-icon">' + ICONS.block + '</div><h3>Нужен экран</h3><p>На этом устройстве игра не запустилась. Попробуй другую.</p></div>';
    return null;
  }
  return sc;
}

function makeStickHtml(id) {
  return '<div class="vstick-wrap">' +
    '<div class="vstick" id="' + (id || 'gStick') + '" role="application" aria-label="Джойстик управления" data-dir="">' +
      '<span class="vstick-dir up">' + ICONS.chevUp + '</span>' +
      '<span class="vstick-dir down">' + ICONS.chevDown + '</span>' +
      '<span class="vstick-dir left">' + ICONS.chevLeft + '</span>' +
      '<span class="vstick-dir right">' + ICONS.chevRight + '</span>' +
      '<div class="vstick-knob"></div>' +
    '</div>' +
  '</div>';
}

function mountStick(el, onDir, opts) {
  if (!el) return function () {};
  opts = opts || {};
  var deadzone = opts.deadzone || 14;
  var maxR = opts.maxR || 34;
  var repeatMs = opts.repeatMs || 0;
  var initialDelayMs = opts.initialDelayMs || 230;
  var knob = $('.vstick-knob', el);
  var active = false, pid = null, curKey = '', delayT = null, repT = null;

  function clearRep() {
    if (delayT) { clearTimeout(delayT); delayT = null; }
    if (repT) { clearInterval(repT); repT = null; }
  }
  function dirFromDelta(dx, dy) {
    if (Math.hypot(dx, dy) < deadzone) return null;
    if (Math.abs(dx) >= Math.abs(dy)) return dx > 0 ? { dx: 1, dy: 0, key: 'right' } : { dx: -1, dy: 0, key: 'left' };
    return dy > 0 ? { dx: 0, dy: 1, key: 'down' } : { dx: 0, dy: -1, key: 'up' };
  }
  function update(clientX, clientY) {
    var r = el.getBoundingClientRect();
    var dx = clientX - (r.left + r.width / 2);
    var dy = clientY - (r.top + r.height / 2);
    var dist = Math.hypot(dx, dy);
    var scale = dist > maxR ? maxR / dist : 1;
    if (knob) knob.style.transform = 'translate(' + (dx * scale).toFixed(1) + 'px,' + (dy * scale).toFixed(1) + 'px)';
    var d = dirFromDelta(dx, dy);
    if (!d) {
      el.dataset.dir = '';
      curKey = '';
      clearRep();
      return;
    }
    if (d.key !== curKey) {
      curKey = d.key;
      el.dataset.dir = d.key;
      clearRep();
      haptic(4);
      onDir(d.dx, d.dy, d.key);
      if (repeatMs > 0) {
        delayT = setTimeout(function () {
          if (!el.isConnected || !gameAlive) { destroy(); return; }
          if (!active || curKey !== d.key) return;
          repT = setInterval(function () {
            if (!el.isConnected || !gameAlive) { destroy(); return; }
            if (!active || curKey !== d.key) { clearRep(); return; }
            onDir(d.dx, d.dy, d.key);
          }, repeatMs);
        }, initialDelayMs);
      }
    }
  }
  function onDown(e) {
    if (active) return;
    e.preventDefault();
    active = true;
    pid = e.pointerId !== undefined ? e.pointerId : null;
    el.classList.add('active');
    try { if (pid !== null && el.setPointerCapture) el.setPointerCapture(pid); } catch (ignore) {}
    update(e.clientX, e.clientY);
  }
  function onMove(e) {
    if (!el.isConnected) { destroy(); return; }
    if (!active) return;
    if (pid !== null && e.pointerId !== undefined && e.pointerId !== pid) return;
    e.preventDefault();
    update(e.clientX, e.clientY);
  }
  function onEnd(e) {
    if (!el.isConnected) { destroy(); return; }
    if (!active) return;
    if (pid !== null && e.pointerId !== undefined && e.pointerId !== pid) return;
    active = false;
    pid = null;
    curKey = '';
    clearRep();
    el.classList.remove('active');
    el.dataset.dir = '';
    if (knob) knob.style.transform = 'translate(0px,0px)';
  }
  function destroy() {
    active = false;
    pid = null;
    curKey = '';
    clearRep();
    el.removeEventListener('pointerdown', onDown);
    document.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerup', onEnd);
    document.removeEventListener('pointercancel', onEnd);
  }
  el.addEventListener('pointerdown', onDown);
  document.addEventListener('pointermove', onMove, { passive: false });
  document.addEventListener('pointerup', onEnd);
  document.addEventListener('pointercancel', onEnd);
  return destroy;
}

/* =====================================================================
   8 VIRAL OFFLINE AIRPLANE HITS
   ===================================================================== */

/* --- blockblast --- */
var BB_SHAPES = [
  [[0,0]],
  [[0,0],[0,1]], [[0,0],[1,0]],
  [[0,0],[0,1],[0,2]], [[0,0],[1,0],[2,0]],
  [[0,0],[0,1],[0,2],[0,3]], [[0,0],[1,0],[2,0],[3,0]],
  [[0,0],[0,1],[0,2],[0,3],[0,4]], [[0,0],[1,0],[2,0],[3,0],[4,0]],
  [[0,0],[0,1],[1,0],[1,1]],
  [[0,0],[0,1],[0,2],[1,0],[1,1],[1,2],[2,0],[2,1],[2,2]],
  [[0,0],[1,0],[1,1]], [[0,1],[1,0],[1,1]], [[0,0],[0,1],[1,0]], [[0,0],[0,1],[1,1]],
  [[0,0],[1,0],[2,0],[2,1]], [[0,1],[1,1],[2,0],[2,1]],
  [[0,0],[0,1],[0,2],[1,1]], [[0,0],[0,1],[1,1],[1,2]], [[0,1],[0,2],[1,0],[1,1]]
];
function startBlockBlast() {
  var DRAG_LIFT = 72, bag = timerBag();
  var grid = [], tray = [], score = 0, combo = 0, sel = -1, ended = false;
  var drag = null, floatEl = null;
  var bestNow = (loadGameProgress().blockblast || {}).best || 0;
  function clearFloat() {
    if (floatEl && floatEl.parentNode) floatEl.parentNode.removeChild(floatEl);
    floatEl = null;
  }
  gameCleanup = function () {
    bag.clear();
    drag = null;
    clearFloat();
    document.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerup', onUp);
    document.removeEventListener('pointercancel', onCancel);
  };
  function emptyGrid() {
    var g = [];
    for (var y = 0; y < 8; y++) g.push([0,0,0,0,0,0,0,0]);
    return g;
  }
  function dims(cells) {
    var mr = 0, mc = 0;
    for (var i = 0; i < cells.length; i++) {
      if (cells[i][0] > mr) mr = cells[i][0];
      if (cells[i][1] > mc) mc = cells[i][1];
    }
    return { h: mr + 1, w: mc + 1 };
  }
  function canFitAnywhere(cells) {
    for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) {
      if (MonoCore.blockBlastCanPlace(grid, cells, r, c)) return true;
    }
    return false;
  }
  function anyMoveLeft() {
    for (var i = 0; i < tray.length; i++) {
      if (tray[i] && canFitAnywhere(tray[i].cells)) return true;
    }
    return false;
  }
  function refillTray() {
    tray = [];
    for (var i = 0; i < 3; i++) {
      var cells = BB_SHAPES[rnd(BB_SHAPES.length)];
      tray.push({ cells: cells, color: 1 + rnd(7) });
    }
    // Guarantee at least 1 placeable piece when tray refills
    if (!anyMoveLeft()) {
      for (var s = 0; s < BB_SHAPES.length; s++) {
        if (canFitAnywhere(BB_SHAPES[s])) {
          tray[0] = { cells: BB_SHAPES[s], color: 1 + rnd(7) };
          break;
        }
      }
    }
  }
  function lobby() {
    gameLobby('block', 'Блок-Бласт', 'Перетаскивай фигуры на поле 8×8. Полные линии сгорают, серии дают комбо-множитель.', 'Начать', begin);
  }
  function begin() {
    bag.clear(); clearFloat(); drag = null; sel = -1; score = 0; combo = 0; ended = false;
    bestNow = (loadGameProgress().blockblast || {}).best || 0;
    grid = emptyGrid();
    refillTray();
    render();
    document.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerup', onUp);
    document.removeEventListener('pointercancel', onCancel);
    document.addEventListener('pointermove', onMove, { passive: false });
    document.addEventListener('pointerup', onUp);
    document.addEventListener('pointercancel', onCancel);
  }
  function previewAnchor(clientX, clientY, piece, liftPx) {
    var ge = $('#bbGrid');
    if (!ge || !piece) return null;
    var rect = ge.getBoundingClientRect();
    var innerW = Math.max(80, rect.width - 14);
    var step = innerW / 8;
    var d = dims(piece.cells);
    var px = clientX - (rect.left + 7);
    var py = clientY - (rect.top + 7) - (liftPx || 0);
    var rowFloat = py / step - d.h / 2;
    var colFloat = px / step - d.w / 2;
    return MonoCore.blockBlastBestAnchor(grid, piece.cells, rowFloat, colFloat, 0.9);
  }
  function paintPreview(pv, piece) {
    $$('#bbGrid .bb-cell').forEach(function (el) {
      el.classList.remove('ghost', 'ghost-bad', 'will-clear');
    });
    if (!pv || !piece) return;
    for (var i = 0; i < piece.cells.length; i++) {
      var rr = pv.r + piece.cells[i][0], cc = pv.c + piece.cells[i][1];
      if (rr >= 0 && cc >= 0 && rr < 8 && cc < 8) {
        var idx = rr * 8 + cc;
        var el = $('#bbGrid [data-i="' + idx + '"]');
        if (el) el.classList.add(pv.ok ? 'ghost' : 'ghost-bad');
      }
    }
    if (pv.ok) {
      var sim = MonoCore.blockBlastPlace(grid, piece.cells, pv.r, pv.c, piece.color);
      sim.clearedRows.forEach(function (ry) {
        for (var x = 0; x < 8; x++) {
          var elr = $('#bbGrid [data-i="' + (ry * 8 + x) + '"]');
          if (elr) elr.classList.add('will-clear');
        }
      });
      sim.clearedCols.forEach(function (cx) {
        for (var y = 0; y < 8; y++) {
          var elc = $('#bbGrid [data-i="' + (y * 8 + cx) + '"]');
          if (elc) elc.classList.add('will-clear');
        }
      });
    }
  }
  function placeAt(slotIdx, r, c) {
    if (ended) return;
    var p = tray[slotIdx];
    if (!p || !MonoCore.blockBlastCanPlace(grid, p.cells, r, c)) { sfx('bad'); return; }
    var res = MonoCore.blockBlastPlace(grid, p.cells, r, c, p.color);
    grid = res.grid;
    tray[slotIdx] = null;
    sel = -1;
    var gained = res.placedCount * 5;
    if (res.clearedLines > 0) {
      combo++;
      gained += res.clearedLines * res.clearedLines * 40 * Math.min(5, combo);
      var allEmpty = true;
      for (var y = 0; y < 8; y++) for (var x = 0; x < 8; x++) if (grid[y][x]) { allEmpty = false; break; }
      if (allEmpty) gained += 500;
      sfx('clear'); haptic(18);
    } else {
      combo = 0;
      sfx('tap'); haptic(6);
    }
    score += gained;
    if (score > bestNow) bestNow = score;
    if (!tray[0] && !tray[1] && !tray[2]) refillTray();
    if (!anyMoveLeft()) {
      ended = true;
      render();
      bag.after(function () {
        gameFinish({
          icon: 'block', score: score, numScore: score, won: score >= 300, unit: 'очков',
          rank: score >= 2000 ? 'мастер блоков' : score >= 900 ? 'отлично' : 'хорошо',
          stats: 'Поле заполнено — ходов не осталось',
          share: 'Блок-Бласт: ' + score + ' очков',
          again: begin
        });
      }, 450);
      return;
    }
    render();
  }
  function onCancel(e) {
    if (!drag) return;
    if (e && e.pointerId !== undefined && drag.pid !== undefined && e.pointerId !== drag.pid) return;
    var d = drag; drag = null;
    if (d.slotEl) {
      d.slotEl.classList.remove('dragging');
      try { if (d.pid !== undefined) d.slotEl.releasePointerCapture(d.pid); } catch (ignore) {}
    }
    clearFloat();
    paintPreview(null, null);
  }
  function onMove(e) {
    if (!drag || ended) return;
    if (e.pointerId !== undefined && drag.pid !== undefined && e.pointerId !== drag.pid) return;
    e.preventDefault();
    var p = tray[drag.idx];
    if (!p) return;
    if (floatEl) {
      floatEl.style.left = e.clientX + 'px';
      floatEl.style.top = (e.clientY - DRAG_LIFT) + 'px';
    }
    var pv = previewAnchor(e.clientX, e.clientY, p, DRAG_LIFT);
    drag.lastPv = pv;
    drag.lx = e.clientX;
    drag.ly = e.clientY;
    if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) >= 8) {
      paintPreview(pv, p);
    }
  }
  function onUp(e) {
    if (!drag) return;
    if (e.pointerId !== undefined && drag.pid !== undefined && e.pointerId !== drag.pid) return;
    var d = drag; drag = null;
    if (d.slotEl) {
      d.slotEl.classList.remove('dragging');
      try { if (d.pid !== undefined) d.slotEl.releasePointerCapture(d.pid); } catch (ignore) {}
    }
    clearFloat();
    var moved = Math.hypot(e.clientX - d.sx, e.clientY - d.sy);
    var p = tray[d.idx];
    if (p && moved >= 12) {
      var pv = previewAnchor(e.clientX, e.clientY, p, DRAG_LIFT);
      if ((!pv || !pv.ok) && d.lastPv && d.lastPv.ok && Math.hypot(e.clientX - d.lx, e.clientY - d.ly) < 24) {
        pv = d.lastPv;
      }
      if (pv && pv.ok) { placeAt(d.idx, pv.r, pv.c); return; }
    }
    paintPreview(null, null);
    // Tap-to-select fallback
    if (moved < 12) {
      sel = sel === d.idx ? -1 : d.idx;
      render();
    }
  }
  function render() {
    var cellsHtml = '';
    for (var y = 0; y < 8; y++) for (var x = 0; x < 8; x++) {
      var v = grid[y][x];
      cellsHtml += '<div class="bb-cell' + (v ? ' filled c' + v : '') + '" data-i="' + (y * 8 + x) + '"></div>';
    }
    var trayHtml = tray.map(function (p, idx) {
      if (!p) return '<div class="bb-slot used"></div>';
      var d = dims(p.cells), map = {};
      p.cells.forEach(function (pt) { map[pt[0] + ',' + pt[1]] = 1; });
      var gridInner = '';
      for (var r = 0; r < d.h; r++) for (var c = 0; c < d.w; c++) {
        gridInner += '<span class="bb-pcell' + (map[r + ',' + c] ? ' on c' + p.color : '') + '"></span>';
      }
      return '<div class="bb-slot' + (sel === idx ? ' sel' : '') + '" data-slot="' + idx + '">' +
        '<div class="bb-piece" style="grid-template-columns:repeat(' + d.w + ',15px)">' + gridInner + '</div></div>';
    }).join('');
    gameBody.innerHTML =
      '<div class="bb-wrap">' +
        '<div class="mini-top"><span>Счёт: <b>' + score + '</b></span><span>Рекорд: <b>' + bestNow + '</b></span><span>Комбо: <b>×' + Math.max(1, combo) + '</b></span></div>' +
        '<div class="bb-grid" id="bbGrid">' + cellsHtml + '</div>' +
        '<div class="bb-tray">' + trayHtml + '</div>' +
        '<div class="aim-hint">тяни фигуру на поле или тапни фигуру → клетку</div>' +
      '</div>';
    $$('#bbGrid .bb-cell').forEach(function (el) {
      el.addEventListener('click', function () {
        if (sel < 0 || !tray[sel]) return;
        var idx = parseInt(el.dataset.i, 10);
        var tr = Math.floor(idx / 8), tc = idx % 8;
        var p = tray[sel], d = dims(p.cells);
        var snap = MonoCore.blockBlastBestAnchor(grid, p.cells, tr - (d.h - 1) / 2, tc - (d.w - 1) / 2, 1.5);
        if (snap && snap.ok) placeAt(sel, snap.r, snap.c);
        else placeAt(sel, tr, tc);
      });
    });
    $$('.bb-slot', gameBody).forEach(function (el) {
      el.addEventListener('pointerdown', function (e) {
        if (ended || drag) return;
        var idx = parseInt(el.dataset.slot, 10);
        if (isNaN(idx) || !tray[idx]) return;
        e.preventDefault();
        var p = tray[idx], d = dims(p.cells), map = {};
        p.cells.forEach(function (pt) { map[pt[0] + ',' + pt[1]] = 1; });
        var ge = $('#bbGrid');
        var grect = ge ? ge.getBoundingClientRect() : null;
        var cellPx = grect && grect.width > 40 ? Math.max(20, Math.floor((grect.width - 14 - 21) / 8)) : 34;
        clearFloat();
        floatEl = document.createElement('div');
        floatEl.className = 'bb-drag-float';
        floatEl.style.gridTemplateColumns = 'repeat(' + d.w + ',' + cellPx + 'px)';
        floatEl.style.left = e.clientX + 'px';
        floatEl.style.top = (e.clientY - DRAG_LIFT) + 'px';
        var fh = '';
        for (var r = 0; r < d.h; r++) for (var c = 0; c < d.w; c++) {
          fh += '<span class="bb-drag-cell' + (map[r + ',' + c] ? ' on c' + p.color : '') + '" style="width:' + cellPx + 'px;height:' + cellPx + 'px"></span>';
        }
        floatEl.innerHTML = fh;
        document.body.appendChild(floatEl);
        el.classList.add('dragging');
        try { if (e.pointerId !== undefined) el.setPointerCapture(e.pointerId); } catch (ignore) {}
        drag = { idx: idx, pid: e.pointerId, sx: e.clientX, sy: e.clientY, lx: e.clientX, ly: e.clientY, slotEl: el, lastPv: null };
      });
    });
  }
  lobby();
}

/* --- suika --- */
var SUIKA_TIERS = [
  { r: 14, c: '#a8e600', pts: 2 },
  { r: 19, c: '#2dd4bf', pts: 4 },
  { r: 24, c: '#38bdf8', pts: 8 },
  { r: 30, c: '#818cf8', pts: 16 },
  { r: 36, c: '#c084fc', pts: 32 },
  { r: 43, c: '#f472b6', pts: 64 },
  { r: 50, c: '#fb7185', pts: 128 },
  { r: 57, c: '#fb923c', pts: 256 },
  { r: 65, c: '#facc15', pts: 512 },
  { r: 74, c: '#f8fafc', pts: 1024 }
];
function startSuika() {
  var W = 340, H = 450, DANGER_Y = 82, stopFn = null, ctx = null, cv = null;
  var balls = [], parts = [], aimX = W / 2, curTier = 0, nextTier = 1, cd = 0, score = 0, dangerT = 0, ended = false, nextId = 1, maxTier = 0;
  gameCleanup = function () { if (stopFn) stopFn(); };
  function lobby() {
    gameLobby('circle', 'Слияние', 'Отпускай шары сверху — одинаковые сливаются в более крупный. Не переполняй красную линию.', 'Начать', begin);
  }
  function rollTier() { return rnd(4); }
  function begin() {
    var sc = makeCanvas('веди палец и отпусти, чтобы сбросить', W, H);
    if (!sc) return;
    cv = sc.cv; ctx = sc.ctx;
    balls = []; parts = []; aimX = W / 2; curTier = rollTier(); nextTier = rollTier();
    cd = 0; score = 0; dangerT = 0; ended = false; maxTier = 0;
    function setAim(e) {
      var r = cv.getBoundingClientRect();
      var pad = SUIKA_TIERS[curTier].r + 6;
      aimX = Math.max(pad, Math.min(W - pad, (e.clientX - r.left) * (W / r.width)));
    }
    function drop() {
      if (ended || cd > 0) return;
      balls.push({ id: nextId++, t: curTier, x: aimX, y: 38, vx: (Math.random() - 0.5) * 8, vy: 10, r: SUIKA_TIERS[curTier].r, age: 0 });
      curTier = nextTier;
      nextTier = rollTier();
      cd = 0.36;
      sfx('tap'); haptic(5);
    }
    var activePid = null;
    cv.addEventListener('pointerdown', function (e) {
      if (activePid !== null) return;
      e.preventDefault();
      activePid = e.pointerId !== undefined ? e.pointerId : -1;
      try { if (e.pointerId !== undefined && cv.setPointerCapture) cv.setPointerCapture(e.pointerId); } catch (ignore) {}
      setAim(e);
    });
    cv.addEventListener('pointermove', function (e) {
      if (activePid !== null && e.pointerId !== undefined && activePid !== -1 && e.pointerId !== activePid) return;
      setAim(e);
    });
    cv.addEventListener('pointerup', function (e) {
      if (activePid === null) return;
      if (e.pointerId !== undefined && activePid !== -1 && e.pointerId !== activePid) return;
      activePid = null;
      drop();
    });
    cv.addEventListener('pointercancel', function (e) {
      if (activePid !== null && e.pointerId !== undefined && activePid !== -1 && e.pointerId !== activePid) return;
      activePid = null;
    });
    stopFn = startLoop(function (dt) {
      if (ended) return false;
      if (cd > 0) cd = Math.max(0, cd - dt);
      var sub = 4, sdt = dt / sub, g = 780;
      for (var s = 0; s < sub; s++) {
        for (var i = 0; i < balls.length; i++) {
          var b = balls[i];
          b.vy += g * sdt;
          b.x += b.vx * sdt;
          b.y += b.vy * sdt;
          if (b.x - b.r < 6) { b.x = 6 + b.r; b.vx = Math.abs(b.vx) * 0.35; }
          if (b.x + b.r > W - 6) { b.x = W - 6 - b.r; b.vx = -Math.abs(b.vx) * 0.35; }
          if (b.y + b.r > H - 6) { b.y = H - 6 - b.r; b.vy = -Math.abs(b.vy) * 0.25; b.vx *= Math.pow(0.94, sdt * 240); }
          if (s === 0) b.age += dt;
        }
        var merged = {};
        for (var a = 0; a < balls.length; a++) {
          var ba = balls[a];
          if (merged[ba.id]) continue;
          for (var c = a + 1; c < balls.length; c++) {
            var bb = balls[c];
            if (merged[bb.id]) continue;
            var dx = bb.x - ba.x, dy = bb.y - ba.y;
            var dist = Math.hypot(dx, dy);
            var minD = ba.r + bb.r;
            if (dist < minD) {
              if (ba.t === bb.t && ba.t < SUIKA_TIERS.length - 1) {
                merged[ba.id] = 1; merged[bb.id] = 1;
                var nt = ba.t + 1;
                var mx = (ba.x + bb.x) / 2, my = (ba.y + bb.y) / 2;
                score += SUIKA_TIERS[nt].pts;
                if (nt > maxTier) maxTier = nt;
                balls.push({ id: nextId++, t: nt, x: mx, y: my, vx: (ba.vx + bb.vx) * 0.3, vy: -90, r: SUIKA_TIERS[nt].r, age: 0 });
                for (var pi = 0; pi < 8; pi++) {
                  var ang = (Math.PI * 2 * pi) / 8;
                  parts.push({ x: mx, y: my, vx: Math.cos(ang) * 110, vy: Math.sin(ang) * 110, c: SUIKA_TIERS[nt].c, life: 0.35 });
                }
                sfx('merge', nt); haptic(10);
                break;
              }
              if (dist < 0.001) { dx = 0.01; dy = 0; dist = 0.01; }
              var nx = dx / dist, ny = dy / dist;
              var ov = (minD - dist) * 0.5;
              ba.x -= nx * ov; ba.y -= ny * ov;
              bb.x += nx * ov; bb.y += ny * ov;
              var rvx = bb.vx - ba.vx, rvy = bb.vy - ba.vy;
              var vn = rvx * nx + rvy * ny;
              if (vn < 0) {
                var imp = -vn * 0.62;
                ba.vx -= imp * nx; ba.vy -= imp * ny;
                bb.vx += imp * nx; bb.vy += imp * ny;
              }
            }
          }
        }
        if (Object.keys(merged).length) {
          balls = balls.filter(function (x) { return !merged[x.id]; });
        }
      }
      for (var p = parts.length - 1; p >= 0; p--) {
        parts[p].x += parts[p].vx * dt;
        parts[p].y += parts[p].vy * dt;
        parts[p].life -= dt;
        if (parts[p].life <= 0) parts.splice(p, 1);
      }
      var over = false;
      for (var k = 0; k < balls.length; k++) {
        if (balls[k].age > 1.2 && balls[k].y - balls[k].r < DANGER_Y) { over = true; break; }
      }
      dangerT = over ? dangerT + dt : Math.max(0, dangerT - dt * 1.5);
      draw();
      if (dangerT >= 2.0) {
        ended = true;
        gameFinish({
          icon: 'circle', score: score, numScore: score, won: score >= 150, unit: 'очков',
          rank: score >= 1200 ? 'мастер слияний' : score >= 500 ? 'отлично' : 'хорошо',
          stats: 'Макс. уровень: ' + (maxTier + 1) + ' из ' + SUIKA_TIERS.length,
          share: 'Слияние: ' + score + ' очков (ур. ' + (maxTier + 1) + ')',
          again: begin
        });
        return false;
      }
      return true;
    });
  }
  function draw() {
    var th = canvasTheme();
    ctx.fillStyle = th.bg;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = dangerT > 0.1 ? '#ef4444' : th.border;
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = dangerT > 0.1 ? 2 : 1;
    ctx.beginPath(); ctx.moveTo(6, DANGER_Y); ctx.lineTo(W - 6, DANGER_Y); ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = th.border;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(aimX, 38); ctx.lineTo(aimX, H - 6); ctx.stroke();
    if (cd <= 0.05) {
      var st = SUIKA_TIERS[curTier];
      ctx.fillStyle = st.c;
      ctx.beginPath(); ctx.arc(aimX, 38, st.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0b0e14';
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(curTier + 1), aimX, 38);
    }
    for (var i = 0; i < balls.length; i++) {
      var b = balls[i], t = SUIKA_TIERS[b.t];
      ctx.fillStyle = t.c;
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#0b0e14';
      ctx.font = 'bold ' + Math.max(11, Math.round(b.r * 0.62)) + 'px monospace';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(b.t + 1), b.x, b.y);
    }
    for (var pi = 0; pi < parts.length; pi++) {
      var pt = parts[pi];
      ctx.globalAlpha = Math.max(0, pt.life / 0.35);
      ctx.fillStyle = pt.c;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = th.strong;
    ctx.font = 'bold 14px monospace'; ctx.textAlign = 'left';
    ctx.fillText('Счёт: ' + score, 14, 22);
    ctx.textAlign = 'right';
    ctx.fillText('Далее: [' + (nextTier + 1) + ']', W - 14, 22);
    if (dangerT > 0.2) {
      ctx.fillStyle = '#ef4444'; ctx.textAlign = 'center';
      ctx.fillText('ОПАСНО: ' + (2 - dangerT).toFixed(1) + ' с', W / 2, DANGER_Y - 12);
    }
  }
  lobby();
}

/* --- watersort --- */
var WS_SYMS = ['', '●', '▲', '■', '◆', '★', '✦', '✚', '◉'];
function startWaterSort() {
  var CAP = 4, tubes = [], sel = -1, moves = 0, undo = [], extraUsed = false, level = 1;
  gameCleanup = function () {};
  function getSavedLevel() {
    var rec = loadGameProgress().watersort;
    return rec && rec.level >= 1 ? rec.level : 1;
  }
  function makeLevel(lvl) {
    var nColors = lvl <= 2 ? 4 : lvl <= 5 ? 5 : lvl <= 10 ? 6 : lvl <= 18 ? 7 : 8;
    var seed = lvl * 2654435761;
    function sr() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
    for (var attempt = 0; attempt < 20; attempt++) {
      var pool = [];
      for (var c = 1; c <= nColors; c++) for (var k = 0; k < CAP; k++) pool.push(c);
      for (var i = pool.length - 1; i > 0; i--) {
        var j = Math.floor(sr() * (i + 1));
        var tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
      }
      var arr = [];
      var hasSolvedTube = false;
      for (var t = 0; t < nColors; t++) {
        var tube = pool.slice(t * CAP, (t + 1) * CAP);
        if (tube.every(function (x) { return x === tube[0]; })) hasSolvedTube = true;
        arr.push(tube);
      }
      arr.push([], []);
      if (!hasSolvedTube && !MonoCore.waterSortIsSolved(arr, CAP)) return arr;
    }
    return arr;
  }
  function lobby() {
    level = getSavedLevel();
    gameLobby('water', 'Сортировка колб', 'Разлей жидкости так, чтобы в каждой колбе остался один цвет. Уровень сохраняется.', 'Уровень ' + level, function () { startLevel(level); });
  }
  function startLevel(lvl) {
    level = Math.max(1, lvl);
    tubes = makeLevel(level);
    sel = -1; moves = 0; undo = []; extraUsed = false;
    render();
  }
  function tap(i) {
    if (sel === -1) {
      if (!tubes[i].length) return;
      sel = i; sfx('tap'); render(); return;
    }
    if (sel === i) { sel = -1; render(); return; }
    if (!MonoCore.waterSortCanPour(tubes[sel], tubes[i], CAP)) {
      sel = tubes[i].length ? i : -1;
      sfx('bad'); render(); return;
    }
    undo.push({ tubes: tubes.map(function (t) { return t.slice(); }), extraUsed: extraUsed });
    var p = MonoCore.waterSortPour(tubes[sel], tubes[i], CAP);
    tubes[sel] = p.src; tubes[i] = p.dst;
    sel = -1; moves++;
    sfx('merge', p.moved); haptic(6);
    if (MonoCore.waterSortIsSolved(tubes, CAP)) {
      var nextLvl = level + 1;
      gameFinish({
        icon: 'water', score: level, scoreLabel: 'ур. ' + level, numScore: 1, won: true, level: nextLvl,
        mode: 'ур. ' + level, unit: 'ур.',
        rank: 'уровень ' + level + ' пройден',
        stats: 'Ходов: ' + moves,
        share: 'Сортировка колб: уровень ' + level + ' за ' + moves + ' ходов',
        againLabel: 'Уровень ' + nextLvl,
        again: function () { startLevel(nextLvl); }
      });
      return;
    }
    render();
  }
  function render() {
    var html = tubes.map(function (t, i) {
      var done = t.length === CAP && t.every(function (x) { return x === t[0]; });
      return '<button type="button" class="ws-tube' + (sel === i ? ' sel' : '') + (done ? ' done' : '') + '" data-t="' + i + '" aria-label="Колба ' + (i + 1) + '">' +
        t.map(function (c) { return '<span class="ws-layer ws-c' + c + '">' + WS_SYMS[c] + '</span>'; }).join('') +
      '</button>';
    }).join('');
    var maxW = tubes.length <= 6 ? 220 : tubes.length <= 8 ? 290 : 360;
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Уровень: <b>' + level + '</b></span><span>Ходов: <b>' + moves + '</b></span></div>' +
        '<div class="ws-grid" style="max-width:' + maxW + 'px">' + html + '</div>' +
        '<div class="mini-actions">' +
          '<button type="button" class="mini-act" id="wsUndo"' + (undo.length ? '' : ' disabled') + '>Отмена</button>' +
          '<button type="button" class="mini-act" id="wsExtra"' + (extraUsed ? ' disabled' : '') + '>+1 колба</button>' +
          '<button type="button" class="mini-act" id="wsReset">Заново</button>' +
        '</div>' +
      '</div>';
    $$('.ws-tube', gameBody).forEach(function (el) {
      el.addEventListener('click', function () { tap(parseInt(el.dataset.t, 10)); });
    });
    var u = $('#wsUndo');
    if (u) u.onclick = function () { if (undo.length) { var st = undo.pop(); tubes = st.tubes; extraUsed = st.extraUsed; moves = Math.max(0, moves - 1); sel = -1; render(); } };
    var ex = $('#wsExtra');
    if (ex) ex.onclick = function () { if (!extraUsed) { undo.push({ tubes: tubes.map(function (t) { return t.slice(); }), extraUsed: extraUsed }); extraUsed = true; tubes.push([]); render(); } };
    var rs = $('#wsReset');
    if (rs) rs.onclick = function () { startLevel(level); };
  }
  lobby();
}

/* --- connections --- */
var CONN_PACKS = [[{"cat":"Фрукты","tier":0,"words":["яблоко","груша","слива","персик"]},{"cat":"Планеты","tier":1,"words":["марс","венера","сатурн","юпитер"]},{"cat":"Реки России","tier":2,"words":["волга","лена","амур","енисей"]},{"cat":"В самолёте","tier":3,"words":["трап","крыло","салон","хвост"]}],[{"cat":"Ягоды","tier":0,"words":["малина","вишня","клюква","черника"]},{"cat":"Ноты и звук","tier":1,"words":["тембр","ритм","аккорд","такт"]},{"cat":"Столицы Европы","tier":2,"words":["прага","вена","лиссабон","осло"]},{"cat":"Ключ бывает","tier":3,"words":["родник","гаечный","скрипичный","шифр"]}],[{"cat":"Молочные продукты","tier":0,"words":["кефир","творог","йогурт","сыр"]},{"cat":"Одежда","tier":1,"words":["пальто","свитер","жилет","плащ"]},{"cat":"Шахматные фигуры","tier":2,"words":["ферзь","ладья","слон","пешка"]},{"cat":"Часть книги","tier":3,"words":["корешок","глава","форзац","сноска"]}],[{"cat":"Овощи","tier":0,"words":["морковь","тыква","редис","перец"]},{"cat":"Птицы","tier":1,"words":["сокол","дрозд","грач","снегирь"]},{"cat":"Единицы времени","tier":2,"words":["сутки","декада","квартал","эпоха"]},{"cat":"Белое на море","tier":3,"words":["пена","чайка","парус","гребень"]}],[{"cat":"Инструменты","tier":0,"words":["молоток","стамеска","пила","рубанок"]},{"cat":"Металлы","tier":1,"words":["медь","титан","свинец","цинк"]},{"cat":"Языки мира","tier":2,"words":["чешский","финский","тайский","арабский"]},{"cat":"Виды чая","tier":3,"words":["улун","пуэр","матча","каркаде"]}],[{"cat":"Мебель","tier":0,"words":["диван","шкаф","комод","кресло"]},{"cat":"Посуда","tier":1,"words":["пиала","кувшин","чайник","миска"]},{"cat":"Спортивные игры","tier":2,"words":["теннис","регби","керлинг","сквош"]},{"cat":"Облака и небо","tier":3,"words":["перистые","гроза","зенит","закат"]}],[{"cat":"Деревья","tier":0,"words":["берёза","клён","тополь","ясень"]},{"cat":"Орехи","tier":1,"words":["миндаль","кешью","фундук","пекан"]},{"cat":"Науки","tier":2,"words":["оптика","алгебра","ботаника","логика"]},{"cat":"Знаки на карте","tier":3,"words":["изобара","компас","масштаб","тропа"]}],[{"cat":"Напитки","tier":0,"words":["лимонад","какао","морс","квас"]},{"cat":"Специи","tier":1,"words":["корица","куркума","шафран","имбирь"]},{"cat":"Профессии кино","tier":2,"words":["гримёр","монтажёр","каскадёр","сценарист"]},{"cat":"Части колеса","tier":3,"words":["обод","спица","шина","ступица"]}],[{"cat":"Цвета","tier":0,"words":["охра","лазурь","бордо","индиго"]},{"cat":"Ткани","tier":1,"words":["бархат","лён","шёлк","деним"]},{"cat":"Зимние виды","tier":2,"words":["биатлон","слалом","хоккей","бобслей"]},{"cat":"Есть у реки","tier":3,"words":["исток","русло","порог","дельта"]}],[{"cat":"Выпечка","tier":0,"words":["круассан","багет","эклер","бриошь"]},{"cat":"Рыбы","tier":1,"words":["форель","окунь","треска","лосось"]},{"cat":"Жанры музыки","tier":2,"words":["джаз","блюз","техно","регги"]},{"cat":"В космосе","tier":3,"words":["комета","орбита","квазар","невесомость"]}],[{"cat":"Морские жители","tier":0,"words":["медуза","краб","скат","кальмар"]},{"cat":"Камни","tier":1,"words":["янтарь","рубин","оникс","кварц"]},{"cat":"Греческие буквы","tier":2,"words":["альфа","гамма","дельта","омега"]},{"cat":"Формат файла","tier":3,"words":["архив","образ","скрипт","шрифт"]}],[{"cat":"Дикие звери","tier":0,"words":["рысь","барсук","росомаха","енот"]},{"cat":"Обувь","tier":1,"words":["кеды","лоферы","сапоги","сандалии"]},{"cat":"Стили живописи","tier":2,"words":["кубизм","барокко","модерн","графика"]},{"cat":"В шахте лифта","tier":3,"words":["трос","кабина","противовес","лебёдка"]}],[{"cat":"Сладости","tier":0,"words":["мармелад","зефир","халва","пастила"]},{"cat":"Струнные","tier":1,"words":["скрипка","арфа","лютня","виола"]},{"cat":"Горные системы","tier":2,"words":["альпы","анды","урал","тибет"]},{"cat":"Работа с кодом","tier":3,"words":["коммит","ветка","релиз","патч"]}],[{"cat":"Грибы","tier":0,"words":["лисичка","опёнок","рыжик","маслёнок"]},{"cat":"Крупы","tier":1,"words":["гречка","пшено","булгур","перловка"]},{"cat":"Танцы","tier":2,"words":["танго","вальс","самба","полька"]},{"cat":"Меры длины","tier":3,"words":["миля","сажень","верста","фут"]}],[{"cat":"Цветы","tier":0,"words":["тюльпан","пион","сирень","нарцисс"]},{"cat":"Рептилии","tier":1,"words":["игуана","кобра","геккон","варан"]},{"cat":"Древние империи","tier":2,"words":["майя","инки","персия","рим"]},{"cat":"Для фотосъёмки","tier":3,"words":["штатив","линза","вспышка","фильтр"]}],[{"cat":"Головные уборы","tier":0,"words":["берет","кепка","панама","тюрбан"]},{"cat":"Италия","tier":1,"words":["паста","гондола","флоренция","эспрессо"]},{"cat":"Школьные предметы","tier":2,"words":["физика","химия","черчение","история"]},{"cat":"В аэропорту","tier":3,"words":["гейт","табло","багаж","контроль"]}],[{"cat":"Транспорт","tier":0,"words":["трамвай","паром","метро","монорельс"]},{"cat":"Насекомые","tier":1,"words":["стрекоза","шмель","богомол","цикада"]},{"cat":"Элементы погоды","tier":2,"words":["туман","штиль","шквал","иней"]},{"cat":"Канцелярия","tier":3,"words":["степлер","маркер","ластик","скрепка"]}],[{"cat":"Острова","tier":0,"words":["крит","бали","куба","сицилия"]},{"cat":"Валюты","tier":1,"words":["тенге","йена","франк","песо"]},{"cat":"Супы","tier":2,"words":["борщ","том-ям","рамен","окрошка"]},{"cat":"У часов есть","tier":3,"words":["безель","завод","стрелка","циферблат"]}],[{"cat":"Кухонная техника","tier":0,"words":["тостер","блендер","миксер","духовка"]},{"cat":"Архитектура","tier":1,"words":["арка","купол","шпиль","колонна"]},{"cat":"Япония","tier":2,"words":["суши","оригами","сакура","кимоно"]},{"cat":"Карточные масти","tier":3,"words":["черви","бубны","трефы","пики"]}],[{"cat":"Драгоценности","tier":0,"words":["брошь","серьги","кулон","браслет"]},{"cat":"Литература","tier":1,"words":["роман","поэма","новелла","басня"]},{"cat":"Ферма","tier":2,"words":["амбар","пашня","трактор","силос"]},{"cat":"Виды стекла","tier":3,"words":["хрусталь","витраж","триплекс","зеркало"]}],[{"cat":"Пустыни","tier":0,"words":["сахара","гоби","намиб","атакама"]},{"cat":"Травмы спорта","tier":1,"words":["ушиб","растяжка","мозоль","судорога"]},{"cat":"Инструменты геометрии","tier":2,"words":["циркуль","линейка","угольник","транспортир"]},{"cat":"Состояния воды","tier":3,"words":["роса","пар","лёд","слякоть"]}],[{"cat":"Сыры","tier":0,"words":["бри","пармезан","гауда","моцарелла"]},{"cat":"Сказки","tier":1,"words":["теремок","колобок","морозко","огниво"]},{"cat":"Части дерева","tier":2,"words":["корень","крона","кора","ствол"]},{"cat":"Настольные игры","tier":3,"words":["мафия","домино","лото","нарды"]}],[{"cat":"Футбол","tier":0,"words":["офсайд","пенальти","угловой","подкат"]},{"cat":"Ботаника","tier":1,"words":["тычинка","пестик","пыльца","лепесток"]},{"cat":"Кафе","tier":2,"words":["раф","латте","маффин","смузи"]},{"cat":"Горячие клавиши","tier":3,"words":["копия","вставка","отмена","поиск"]}],[{"cat":"Снег и зима","tier":0,"words":["сугроб","метель","вьюга","наст"]},{"cat":"Косметика","tier":1,"words":["крем","пудра","бальзам","сыворотка"]},{"cat":"Электроника","tier":2,"words":["резистор","диод","конденсатор","чип"]},{"cat":"У корабля","tier":3,"words":["киль","мачта","палуба","руль"]}],[{"cat":"Походы","tier":0,"words":["палатка","термос","спальник","котелок"]},{"cat":"Приправы и соусы","tier":1,"words":["песто","соевый","горчица","аджика"]},{"cat":"Анатомия","tier":2,"words":["связка","сустав","артерия","нерв"]},{"cat":"Типы графиков","tier":3,"words":["гистограмма","сектор","точки","линия"]}]];
function startConnections() {
  var packIdx = 0, remaining = [], solved = [], picked = {}, mistakes = 4, ended = false;
  gameCleanup = function () {};
  function lobby() {
    var rec = loadGameProgress().connections;
    packIdx = rec && rec.level ? rec.level % CONN_PACKS.length : 0;
    gameLobby('link', 'Связи', 'Найди 4 скрытые группы по 4 слова. До 4 ошибок. 25 наборов без повторов.', 'Набор ' + (packIdx + 1), begin);
  }
  function begin() {
    solved = []; picked = {}; mistakes = 4; ended = false;
    var pack = CONN_PACKS[packIdx % CONN_PACKS.length];
    remaining = [];
    pack.forEach(function (g, gi) {
      g.words.forEach(function (w) { remaining.push({ w: w, gi: gi, tier: g.tier }); });
    });
    shuffleArr(remaining);
    render('');
  }
  function checkPick() {
    if (ended) return;
    var keys = Object.keys(picked).filter(function (k) { return picked[k]; });
    if (keys.length !== 4) return;
    var pack = CONN_PACKS[packIdx % CONN_PACKS.length];
    var counts = [0, 0, 0, 0];
    keys.forEach(function (k) {
      var item = remaining.find(function (x) { return x.w === k; });
      if (item) counts[item.gi]++;
    });
    var hit = counts.indexOf(4);
    if (hit >= 0) {
      solved.push(pack[hit]);
      remaining = remaining.filter(function (x) { return x.gi !== hit; });
      picked = {};
      sfx('clear'); haptic(14);
      if (solved.length === 4) {
        ended = true;
        var nextIdx = (packIdx + 1) % CONN_PACKS.length;
        var completed = (loadGameProgress().connections || {}).level || 0;
        gameFinish({
          icon: 'link', score: '4/4', numScore: 1, won: true, level: Math.max(completed, packIdx + 1),
          mode: 'набор ' + (packIdx + 1),
          rank: mistakes === 4 ? 'безупречно' : 'разгадано',
          stats: 'Ошибок: ' + (4 - mistakes) + ' из 4',
          share: 'Связи #' + (packIdx + 1) + ': 4/4, ошибок ' + (4 - mistakes),
          againLabel: 'Следующий набор',
          again: function () { packIdx = nextIdx; begin(); }
        });
        return;
      }
      render('Верно: ' + pack[hit].cat);
      return;
    }
    mistakes--;
    sfx('bad'); haptic(20);
    var oneAway = counts.indexOf(3) >= 0;
    if (mistakes <= 0) {
      ended = true;
      solved = pack.slice();
      remaining = [];
      picked = {};
      gameFinish({
        icon: 'link', score: '—', numScore: 0, won: false,
        mode: 'набор ' + (packIdx + 1),
        rank: 'поражение',
        stats: pack.map(function (g) { return g.cat; }).join(' · '),
        share: 'Связи #' + (packIdx + 1) + ': не хватило попыток',
        again: begin
      });
      return;
    }
    render(oneAway ? 'Почти! 3 из 4 в одной группе' : 'Не совпало — попробуй ещё');
  }
  function render(msg) {
    var livesHtml = '<span class="cn-lives">';
    for (var i = 0; i < 4; i++) livesHtml += '<span class="cn-dot' + (i < mistakes ? '' : ' off') + '"></span>';
    livesHtml += '</span>';
    var solvedHtml = solved.map(function (g) {
      return '<div class="cn-banner cn-t' + g.tier + '"><b>' + escHtml(g.cat) + '</b><span>' + escHtml(g.words.join(', ')) + '</span></div>';
    }).join('');
    var pickCnt = Object.keys(picked).filter(function (k) { return picked[k]; }).length;
    gameBody.innerHTML =
      '<div class="cn-wrap">' +
        '<div class="mini-top"><span>Набор <b>' + (packIdx + 1) + '/' + CONN_PACKS.length + '</b></span>' + livesHtml + '</div>' +
        '<div class="cn-solved">' + solvedHtml + '</div>' +
        '<div class="cn-grid">' + remaining.map(function (it) {
          var on = !!picked[it.w];
          return '<button type="button" class="cn-tile' + (on ? ' sel' : '') + '" data-w="' + escHtml(it.w) + '">' + escHtml(it.w) + '</button>';
        }).join('') + '</div>' +
        '<div class="aim-hint">' + escHtml(msg || 'выбери 4 связанных слова') + '</div>' +
        '<div class="mini-actions">' +
          '<button type="button" class="mini-act" id="cnShuffle">Перемешать</button>' +
          '<button type="button" class="mini-act" id="cnClear"' + (pickCnt ? '' : ' disabled') + '>Снять</button>' +
          '<button type="button" class="mini-act on" id="cnCheck"' + (pickCnt === 4 ? '' : ' disabled') + '>Проверить</button>' +
        '</div>' +
      '</div>';
    $$('.cn-tile', gameBody).forEach(function (b) {
      b.addEventListener('click', function () {
        var w = b.dataset.w;
        if (picked[w]) { delete picked[w]; }
        else if (Object.keys(picked).filter(function (k) { return picked[k]; }).length < 4) { picked[w] = true; }
        sfx('tap'); render(msg);
      });
    });
    var sh = $('#cnShuffle'); if (sh) sh.onclick = function () { shuffleArr(remaining); render(msg); };
    var cl = $('#cnClear'); if (cl) cl.onclick = function () { picked = {}; render(''); };
    var ck = $('#cnCheck'); if (ck) ck.onclick = checkPick;
  }
  lobby();
}

/* --- flow --- */
var FLOW_COLORS = ['#a8e600', '#38bdf8', '#fb923c', '#f472b6', '#a78bfa', '#2dd4bf', '#facc15'];
var FLOW_PUZZLES = [{"n":5,"pairs":[[[4,0],[3,2]],[[3,3],[0,2]],[[0,1],[1,3]],[[2,3],[2,0]]]},{"n":5,"pairs":[[[1,1],[0,3]],[[0,4],[3,3]],[[3,4],[3,1]],[[4,1],[2,2]]]},{"n":5,"pairs":[[[1,3],[1,0]],[[1,1],[2,3]],[[2,4],[4,2]],[[4,1],[2,0]]]},{"n":5,"pairs":[[[2,0],[0,0]],[[0,1],[0,3]],[[0,4],[3,4]],[[4,4],[4,0]],[[3,0],[3,3]]]},{"n":5,"pairs":[[[2,4],[0,3]],[[1,3],[1,0]],[[1,1],[4,1]],[[4,2],[4,4]],[[3,4],[3,1]]]},{"n":5,"pairs":[[[2,2],[4,2]],[[4,1],[2,0]],[[1,0],[1,3]],[[2,3],[4,3]],[[4,4],[0,2]]]},{"n":6,"pairs":[[[3,4],[3,0]],[[4,0],[5,4]],[[5,5],[0,5]],[[0,4],[0,0]],[[1,0],[2,4]]]},{"n":6,"pairs":[[[1,3],[2,2]],[[1,2],[1,0]],[[0,0],[1,5]],[[1,4],[3,4]],[[4,4],[2,5]]]},{"n":6,"pairs":[[[4,3],[2,4]],[[3,4],[1,5]],[[0,5],[0,0]],[[1,0],[3,1]],[[4,1],[5,3]]]},{"n":6,"pairs":[[[1,1],[0,0]],[[0,1],[0,5]],[[1,5],[3,3]],[[2,3],[4,1]],[[4,0],[5,3]],[[4,3],[2,5]]]},{"n":6,"pairs":[[[1,2],[1,5]],[[1,4],[3,5]],[[3,4],[5,2]],[[4,2],[2,1]],[[1,1],[2,0]],[[3,0],[5,1]]]},{"n":6,"pairs":[[[1,3],[1,0]],[[0,0],[2,4]],[[2,5],[4,4]],[[4,5],[5,4]],[[5,3],[3,0]],[[2,0],[4,1]]]},{"n":7,"pairs":[[[4,2],[5,4]],[[4,4],[6,6]],[[6,5],[4,0]],[[3,0],[1,1]],[[2,1],[0,3]],[[0,4],[2,4]]]},{"n":7,"pairs":[[[2,4],[1,3]],[[1,4],[0,6]],[[0,5],[2,2]],[[2,1],[5,5]],[[4,5],[6,0]],[[5,0],[1,1]]]},{"n":7,"pairs":[[[3,1],[2,0]],[[2,1],[0,4]],[[0,5],[3,2]],[[3,3],[4,4]],[[5,4],[4,6]],[[5,6],[6,2]]]},{"n":7,"pairs":[[[6,0],[6,5]],[[6,6],[5,4]],[[4,4],[5,0]],[[4,0],[2,4]],[[1,4],[2,6]],[[1,6],[2,3]],[[2,2],[1,1]]]},{"n":7,"pairs":[[[5,1],[6,0]],[[5,0],[1,0]],[[0,0],[4,3]],[[5,3],[2,6]],[[1,6],[3,3]],[[2,3],[4,4]],[[5,4],[1,5]]]},{"n":7,"pairs":[[[2,4],[1,2]],[[1,1],[0,4]],[[0,5],[4,5]],[[4,6],[5,4]],[[6,4],[5,2]],[[5,3],[3,2]],[[3,1],[4,2]]]}];
function startFlow() {
  var pIdx = 0, pz = FLOW_PUZZLES[0], paths = [], drawing = -1, ended = false, begun = 0;
  var endpoints = {}, cellEls = [], activePid = null, lastOwner = {};
  function unbindDocs() {
    document.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerup', onUp);
    document.removeEventListener('pointercancel', onCancel);
  }
  gameCleanup = function () { drawing = -1; activePid = null; unbindDocs(); };
  function lobby() {
    var rec = loadGameProgress().flow;
    pIdx = rec && rec.level ? rec.level % FLOW_PUZZLES.length : 0;
    var modes = [{ id: 0, label: '5×5' }, { id: 6, label: '6×6' }, { id: 12, label: '7×7' }];
    gameLobby('route', 'Поток', 'Соедини все пары точек линиями без пересечений и заполни 100% поля.', 'Уровень ' + (pIdx + 1), begin, {
      modes: modes,
      current: pIdx < 6 ? 0 : pIdx < 12 ? 6 : 12,
      onMode: function (m) { pIdx = m; }
    });
  }
  function begin() {
    pz = FLOW_PUZZLES[pIdx % FLOW_PUZZLES.length];
    paths = pz.pairs.map(function () { return []; });
    endpoints = {};
    pz.pairs.forEach(function (pair, pi) {
      endpoints[pair[0][0] + ',' + pair[0][1]] = pi;
      endpoints[pair[1][0] + ',' + pair[1][1]] = pi;
    });
    drawing = -1; activePid = null; ended = false; begun = Date.now();
    mountBoard();
    paintBoard();
    unbindDocs();
    document.addEventListener('pointermove', onMove, { passive: false });
    document.addEventListener('pointerup', onUp);
    document.addEventListener('pointercancel', onCancel);
  }
  function onMove(e) {
    if (drawing < 0 || ended) return;
    if (activePid !== null && e.pointerId !== undefined && activePid !== -1 && e.pointerId !== activePid) return;
    e.preventDefault();
    var pt = cellAt(e);
    if (pt) extendTo(pt);
  }
  function onUp(e) {
    if (activePid !== null && e && e.pointerId !== undefined && activePid !== -1 && e.pointerId !== activePid) return;
    drawing = -1; activePid = null;
    checkWin();
  }
  function onCancel(e) {
    if (activePid !== null && e && e.pointerId !== undefined && activePid !== -1 && e.pointerId !== activePid) return;
    drawing = -1; activePid = null;
  }
  function cellAt(e) {
    var g = $('#flGrid'); if (!g) return null;
    var rect = g.getBoundingClientRect();
    var c = Math.floor(((e.clientX - rect.left) / rect.width) * pz.n);
    var r = Math.floor(((e.clientY - rect.top) / rect.height) * pz.n);
    if (r < 0 || c < 0 || r >= pz.n || c >= pz.n) return null;
    return [r, c];
  }
  function keyOf(pt) { return pt[0] + ',' + pt[1]; }
  function extendTo(pt) {
    if (drawing < 0 || ended) return;
    var path = paths[drawing];
    var k = keyOf(pt);
    if (endpoints[k] !== undefined && endpoints[k] !== drawing) return;
    var last = path[path.length - 1];
    if (!last || (last[0] === pt[0] && last[1] === pt[1])) return;
    // Allow drag-back truncation
    for (var i = 0; i < path.length; i++) {
      if (path[i][0] === pt[0] && path[i][1] === pt[1]) {
        paths[drawing] = path.slice(0, i + 1);
        paintBoard(); return;
      }
    }
    if (Math.abs(last[0] - pt[0]) + Math.abs(last[1] - pt[1]) !== 1) return;
    // Don't extend past completed endpoint
    var pr = pz.pairs[drawing];
    var isOtherEnd = function (a) {
      return (a[0] === pr[0][0] && a[1] === pr[0][1]) || (a[0] === pr[1][0] && a[1] === pr[1][1]);
    };
    if (path.length >= 2 && isOtherEnd(last)) return;
    // Trim crossing other path
    for (var oi = 0; oi < paths.length; oi++) {
      if (oi === drawing) continue;
      for (var oj = 0; oj < paths[oi].length; oj++) {
        if (paths[oi][oj][0] === pt[0] && paths[oi][oj][1] === pt[1]) {
          paths[oi] = paths[oi].slice(0, oj);
          break;
        }
      }
    }
    path.push(pt);
    sfx('tap');
    paintBoard();
  }
  function checkWin() {
    if (ended) return;
    var filled = {}, done = 0;
    for (var i = 0; i < pz.pairs.length; i++) {
      var p = paths[i], pr = pz.pairs[i];
      p.forEach(function (pt) { filled[keyOf(pt)] = 1; });
      if (p.length >= 2) {
        var a = keyOf(p[0]), b = keyOf(p[p.length - 1]);
        var e0 = keyOf(pr[0]), e1 = keyOf(pr[1]);
        if ((a === e0 && b === e1) || (a === e1 && b === e0)) done++;
      }
    }
    if (done === pz.pairs.length && Object.keys(filled).length === pz.n * pz.n) {
      ended = true; unbindDocs();
      var sec = ((Date.now() - begun) / 1000).toFixed(1);
      var nextIdx = (pIdx + 1) % FLOW_PUZZLES.length;
      gameFinish({
        icon: 'route', score: pz.n + '×' + pz.n, numScore: 1, won: true, level: pIdx + 1,
        mode: pz.n + '×' + pz.n + ' #' + (pIdx + 1),
        rank: '100% заполнено',
        stats: 'Время: ' + sec + ' с',
        share: 'Поток ' + pz.n + '×' + pz.n + ' #' + (pIdx + 1) + ' за ' + sec + ' с',
        againLabel: 'Следующий уровень',
        again: function () { pIdx = nextIdx; begin(); }
      });
    }
  }
  function mountBoard() {
    var html = '';
    for (var r = 0; r < pz.n; r++) for (var c = 0; c < pz.n; c++) {
      html += '<div class="fl-cell" data-r="' + r + '" data-c="' + c + '" style="pointer-events:none"></div>';
    }
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Ур. <b>' + (pIdx + 1) + '/' + FLOW_PUZZLES.length + '</b> (' + pz.n + '×' + pz.n + ')</span><span>Заполнено: <b id="flCov">0%</b></span></div>' +
        '<div class="fl-grid" id="flGrid" style="grid-template-columns:repeat(' + pz.n + ',1fr);touch-action:none">' + html + '</div>' +
        '<div class="mini-actions">' +
          '<button type="button" class="mini-act" id="flReset">Сбросить</button>' +
          '<button type="button" class="mini-act" id="flNext">Другой уровень</button>' +
        '</div>' +
      '</div>';
    var g = $('#flGrid');
    cellEls = g ? $$('.fl-cell', g) : [];
    if (g) {
      g.addEventListener('pointerdown', function (e) {
        if (ended) return;
        e.preventDefault();
        var pt = cellAt(e); if (!pt) return;
        var k = keyOf(pt);
        if (endpoints[k] !== undefined) {
          activePid = e.pointerId !== undefined ? e.pointerId : -1;
          try { if (e.pointerId !== undefined && g.setPointerCapture) g.setPointerCapture(e.pointerId); } catch (ignore) {}
          drawing = endpoints[k];
          paths[drawing] = [pt];
          paintBoard();
        } else if (lastOwner[k] !== undefined) {
          activePid = e.pointerId !== undefined ? e.pointerId : -1;
          try { if (e.pointerId !== undefined && g.setPointerCapture) g.setPointerCapture(e.pointerId); } catch (ignore) {}
          drawing = lastOwner[k];
          var arr = paths[drawing];
          for (var i = 0; i < arr.length; i++) {
            if (arr[i][0] === pt[0] && arr[i][1] === pt[1]) {
              paths[drawing] = arr.slice(0, i + 1);
              break;
            }
          }
          paintBoard();
        }
      });
    }
    var rs = $('#flReset'); if (rs) rs.onclick = begin;
    var nx = $('#flNext'); if (nx) nx.onclick = function () { pIdx = (pIdx + 1) % FLOW_PUZZLES.length; begin(); };
  }
  function paintBoard() {
    var owner = {}, links = {};
    paths.forEach(function (p, pi) {
      for (var i = 0; i < p.length; i++) {
        var k = keyOf(p[i]);
        owner[k] = pi;
        if (i > 0) {
          var pk = keyOf(p[i - 1]);
          if (!links[k]) links[k] = {};
          if (!links[pk]) links[pk] = {};
          if (p[i][0] > p[i - 1][0]) { links[k].u = 1; links[pk].d = 1; }
          if (p[i][0] < p[i - 1][0]) { links[k].d = 1; links[pk].u = 1; }
          if (p[i][1] > p[i - 1][1]) { links[k].l = 1; links[pk].r = 1; }
          if (p[i][1] < p[i - 1][1]) { links[k].r = 1; links[pk].l = 1; }
        }
      }
    });
    lastOwner = owner;
    var filledCnt = Object.keys(owner).length;
    var pct = Math.round((filledCnt / (pz.n * pz.n)) * 100);
    var cov = $('#flCov'); if (cov) cov.textContent = pct + '%';
    for (var r = 0; r < pz.n; r++) for (var c = 0; c < pz.n; c++) {
      var el = cellEls[r * pz.n + c];
      if (!el) continue;
      var k = r + ',' + c, inner = '';
      var pi = owner[k], lk = links[k];
      if (pi !== undefined) {
        var col = FLOW_COLORS[pi % FLOW_COLORS.length];
        inner += '<span class="fl-pipe-c" style="background:' + col + '"></span>';
        if (lk && lk.l) inner += '<span class="fl-pipe-h" style="background:' + col + ';left:0;width:52%"></span>';
        if (lk && lk.r) inner += '<span class="fl-pipe-h" style="background:' + col + ';right:0;width:52%"></span>';
        if (lk && lk.u) inner += '<span class="fl-pipe-v" style="background:' + col + ';top:0;height:52%"></span>';
        if (lk && lk.d) inner += '<span class="fl-pipe-v" style="background:' + col + ';bottom:0;height:52%"></span>';
      }
      if (endpoints[k] !== undefined) {
        var ei = endpoints[k];
        inner += '<span class="fl-dot" style="background:' + FLOW_COLORS[ei % FLOW_COLORS.length] + '">' + (ei + 1) + '</span>';
      }
      el.innerHTML = inner;
    }
  }
  lobby();
}

/* --- zip --- */
var ZIP_PUZZLES = [{"n":5,"checks":[[3,3],[1,1],[0,4],[4,2],[3,1]]},{"n":5,"checks":[[3,1],[1,0],[1,1],[4,2],[2,3],[0,4]]},{"n":5,"checks":[[3,1],[4,3],[2,0],[0,0],[0,3],[2,2]]},{"n":5,"checks":[[1,1],[3,3],[4,2],[2,0],[0,2],[2,4],[1,3]]},{"n":5,"checks":[[4,0],[0,0],[2,2],[1,3],[2,4],[4,2],[1,1]]},{"n":5,"checks":[[3,3],[4,1],[1,0],[0,2],[1,3],[2,1],[3,4],[4,2]]},{"n":5,"checks":[[3,3],[3,4],[3,2],[4,0],[0,0],[0,3],[1,2],[3,1]]},{"n":6,"checks":[[4,1],[5,0],[3,4],[4,5],[1,3],[0,2],[2,2]]},{"n":6,"checks":[[3,0],[3,3],[4,1],[5,3],[2,5],[1,3],[1,2],[1,1]]},{"n":6,"checks":[[5,5],[5,2],[3,1],[1,0],[0,2],[0,5],[2,4],[4,1]]},{"n":6,"checks":[[1,1],[2,4],[3,2],[1,0],[1,3],[1,5],[5,5],[4,1],[3,0]]},{"n":6,"checks":[[3,1],[0,2],[2,1],[5,0],[5,3],[4,4],[3,5],[0,3],[2,3]]},{"n":6,"checks":[[5,0],[4,1],[3,2],[1,0],[1,2],[1,3],[1,5],[3,3],[5,5],[4,4]]},{"n":6,"checks":[[1,3],[2,0],[1,1],[0,4],[2,4],[4,5],[3,4],[5,2],[5,0],[3,2]]},{"n":6,"checks":[[4,3],[5,5],[2,5],[1,4],[0,2],[0,1],[2,0],[2,3],[3,3],[3,1],[5,0],[5,3]]}];
function startZip() {
  var pIdx = 0, pz = ZIP_PUZZLES[0], trail = [], dragging = false, ended = false, begun = 0;
  var checkMap = {}, cellEls = [], activePid = null;
  function unbindDocs() {
    document.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerup', onUp);
    document.removeEventListener('pointercancel', onUp);
  }
  gameCleanup = function () { dragging = false; activePid = null; unbindDocs(); };
  function lobby() {
    var rec = loadGameProgress().zip;
    pIdx = rec && rec.level ? rec.level % ZIP_PUZZLES.length : 0;
    gameLobby('spark', 'Зип', 'Проведи одну линию через все клетки поля, посетив числа 1..N по порядку.', 'Уровень ' + (pIdx + 1), begin);
  }
  function begin() {
    pz = ZIP_PUZZLES[pIdx % ZIP_PUZZLES.length];
    checkMap = {};
    pz.checks.forEach(function (pt, idx) { checkMap[pt[0] + ',' + pt[1]] = idx + 1; });
    trail = [pz.checks[0].slice()];
    dragging = false; activePid = null; ended = false; begun = Date.now();
    mountBoard();
    paintBoard();
    unbindDocs();
    document.addEventListener('pointermove', onMove, { passive: false });
    document.addEventListener('pointerup', onUp);
    document.addEventListener('pointercancel', onUp);
  }
  function onMove(e) {
    if (!dragging || ended) return;
    if (activePid !== null && e.pointerId !== undefined && activePid !== -1 && e.pointerId !== activePid) return;
    e.preventDefault();
    var pt = cellAt(e);
    if (pt) tryStep(pt);
  }
  function onUp(e) {
    if (activePid !== null && e && e.pointerId !== undefined && activePid !== -1 && e.pointerId !== activePid) return;
    dragging = false; activePid = null;
  }
  function cellAt(e) {
    var g = $('#zpGrid'); if (!g) return null;
    var rect = g.getBoundingClientRect();
    var c = Math.floor(((e.clientX - rect.left) / rect.width) * pz.n);
    var r = Math.floor(((e.clientY - rect.top) / rect.height) * pz.n);
    if (r < 0 || c < 0 || r >= pz.n || c >= pz.n) return null;
    return [r, c];
  }
  function nextExpected() {
    var got = 0;
    for (var i = 0; i < trail.length; i++) {
      var v = checkMap[trail[i][0] + ',' + trail[i][1]];
      if (v) got = v;
    }
    return got + 1;
  }
  function tryStep(pt) {
    if (ended) return;
    var last = trail[trail.length - 1];
    if (last[0] === pt[0] && last[1] === pt[1]) return;
    // Allow drag backward to undo
    if (trail.length >= 2) {
      var prev = trail[trail.length - 2];
      if (prev[0] === pt[0] && prev[1] === pt[1]) { trail.pop(); paintBoard(); return; }
    }
    if (Math.abs(last[0] - pt[0]) + Math.abs(last[1] - pt[1]) !== 1) return;
    for (var i = 0; i < trail.length; i++) if (trail[i][0] === pt[0] && trail[i][1] === pt[1]) return;
    var ck = checkMap[pt[0] + ',' + pt[1]];
    if (ck && ck !== nextExpected()) { sfx('bad'); return; }
    if (ck === pz.checks.length && trail.length + 1 !== pz.n * pz.n) { sfx('bad'); return; }
    trail.push(pt);
    sfx('tap', trail.length % 10);
    if (trail.length === pz.n * pz.n && ck === pz.checks.length) {
      ended = true; unbindDocs();
      var sec = parseFloat(((Date.now() - begun) / 1000).toFixed(1));
      var nextIdx = (pIdx + 1) % ZIP_PUZZLES.length;
      gameFinish({
        icon: 'spark', score: sec.toFixed(1), numScore: sec, won: true, unit: 'с', level: pIdx + 1,
        mode: pz.n + '×' + pz.n + ' #' + (pIdx + 1),
        rank: sec < 25 ? 'молния' : sec < 45 ? 'чётко' : 'пройдено',
        stats: 'Все ' + (pz.n * pz.n) + ' клеток соединены по порядку',
        share: 'Зип ' + pz.n + '×' + pz.n + ' за ' + sec.toFixed(1) + ' с',
        againLabel: 'Следующий уровень',
        again: function () { pIdx = nextIdx; begin(); }
      });
      return;
    }
    paintBoard();
  }
  function mountBoard() {
    var html = '';
    for (var r = 0; r < pz.n; r++) for (var c = 0; c < pz.n; c++) {
      html += '<div class="fl-cell" style="pointer-events:none"></div>';
    }
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Ур. <b>' + (pIdx + 1) + '/' + ZIP_PUZZLES.length + '</b></span><span>Клеток: <b id="zpCount">1/' + (pz.n * pz.n) + '</b></span></div>' +
        '<div class="fl-grid" id="zpGrid" style="grid-template-columns:repeat(' + pz.n + ',1fr);touch-action:none">' + html + '</div>' +
        '<div class="mini-actions">' +
          '<button type="button" class="mini-act" id="zpUndo" disabled>Назад</button>' +
          '<button type="button" class="mini-act" id="zpReset">Заново</button>' +
          '<button type="button" class="mini-act" id="zpNext">Следующий</button>' +
        '</div>' +
      '</div>';
    var g = $('#zpGrid');
    cellEls = g ? $$('.fl-cell', g) : [];
    if (g) {
      g.addEventListener('pointerdown', function (e) {
        if (ended) return;
        e.preventDefault();
        var pt = cellAt(e); if (!pt) return;
        activePid = e.pointerId !== undefined ? e.pointerId : -1;
        try { if (e.pointerId !== undefined && g.setPointerCapture) g.setPointerCapture(e.pointerId); } catch (ignore) {}
        dragging = true;
        tryStep(pt);
      });
    }
    var u = $('#zpUndo'); if (u) u.onclick = function () { if (trail.length > 1) { trail.pop(); paintBoard(); } };
    var rs = $('#zpReset'); if (rs) rs.onclick = begin;
    var nx = $('#zpNext'); if (nx) nx.onclick = function () { pIdx = (pIdx + 1) % ZIP_PUZZLES.length; begin(); };
  }
  function paintBoard() {
    var vis = {}, links = {};
    trail.forEach(function (pt, i) {
      var k = pt[0] + ',' + pt[1]; vis[k] = i + 1;
      if (i > 0) {
        var pk = trail[i - 1][0] + ',' + trail[i - 1][1];
        if (!links[k]) links[k] = {};
        if (!links[pk]) links[pk] = {};
        if (pt[0] > trail[i - 1][0]) { links[k].u = 1; links[pk].d = 1; }
        if (pt[0] < trail[i - 1][0]) { links[k].d = 1; links[pk].u = 1; }
        if (pt[1] > trail[i - 1][1]) { links[k].l = 1; links[pk].r = 1; }
        if (pt[1] < trail[i - 1][1]) { links[k].r = 1; links[pk].l = 1; }
      }
    });
    var acc = 'var(--accent)';
    var cnt = $('#zpCount'); if (cnt) cnt.textContent = trail.length + '/' + (pz.n * pz.n);
    var u = $('#zpUndo'); if (u) u.disabled = trail.length <= 1;
    for (var r = 0; r < pz.n; r++) for (var c = 0; c < pz.n; c++) {
      var el = cellEls[r * pz.n + c];
      if (!el) continue;
      var k = r + ',' + c, inner = '', lk = links[k];
      if (vis[k]) {
        inner += '<span class="fl-pipe-c" style="background:' + acc + '"></span>';
        if (lk && lk.l) inner += '<span class="fl-pipe-h" style="background:' + acc + ';left:0;width:52%"></span>';
        if (lk && lk.r) inner += '<span class="fl-pipe-h" style="background:' + acc + ';right:0;width:52%"></span>';
        if (lk && lk.u) inner += '<span class="fl-pipe-v" style="background:' + acc + ';top:0;height:52%"></span>';
        if (lk && lk.d) inner += '<span class="fl-pipe-v" style="background:' + acc + ';bottom:0;height:52%"></span>';
      }
      if (checkMap[k]) inner += '<span class="zp-num' + (vis[k] ? ' hit' : '') + '">' + checkMap[k] + '</span>';
      el.className = 'fl-cell' + (vis[k] ? ' zp-visited' : '');
      el.innerHTML = inner;
    }
  }
  lobby();
}

/* --- stack --- */
function startStack() {
  var W = 360, H = 480, stopFn = null, ctx = null, cv = null;
  var slabs = [], debris = [], moving = null, score = 0, perfect = 0, pulse = 0, ended = false, camY = 0;
  function kd(e) { if (e.code === 'Space' || e.key === 'Enter') { e.preventDefault(); drop(); } }
  gameCleanup = function () { if (stopFn) stopFn(); document.removeEventListener('keydown', kd); };
  function lobby() {
    gameLobby('layers', 'Стек', 'Останавливай плиту ровно над предыдущей. Точное попадание даёт комбо и расширяет блок.', 'Начать', begin);
  }
  function spawnMoving(topSlab) {
    var lvl = slabs.length;
    var spd = Math.min(340, 150 + lvl * 8);
    var dir = lvl % 2 === 0 ? 1 : -1;
    moving = {
      x: dir > 0 ? 0 : W - topSlab.w,
      w: topSlab.w,
      y: topSlab.y - 26,
      vx: dir * spd,
      hue: (80 + lvl * 11) % 360
    };
  }
  function drop() {
    if (ended || !moving) return;
    var prev = slabs[slabs.length - 1];
    var dx = moving.x - prev.x;
    if (Math.abs(dx) <= 6) {
      perfect++;
      var grow = perfect >= 5 ? 8 : 0;
      var nw = Math.min(180, prev.w + grow);
      var nx = Math.max(0, Math.min(W - nw, prev.x - grow / 2));
      slabs.push({ x: nx, w: nw, y: moving.y, hue: moving.hue });
      pulse = 1;
      sfx('merge', Math.min(10, perfect)); haptic(12);
    } else {
      perfect = 0;
      var overlap = Math.min(moving.x + moving.w, prev.x + prev.w) - Math.max(moving.x, prev.x);
      if (overlap <= 2) {
        debris.push({ x: moving.x, y: moving.y, w: moving.w, vy: -40, vx: moving.vx * 0.25, hue: moving.hue });
        moving = null;
        ended = true;
        gameFinish({
          icon: 'layers', score: score, numScore: score, won: score >= 10, unit: 'сл.',
          rank: score >= 35 ? 'архитектор' : score >= 20 ? 'точно' : 'хорошо',
          stats: 'Построена башня из ' + score + ' слоёв',
          share: 'Стек: ' + score + ' слоёв',
          again: begin
        });
        return;
      }
      var left = Math.max(moving.x, prev.x);
      var cutW = moving.w - overlap;
      var cutX = dx > 0 ? left + overlap : moving.x;
      debris.push({ x: cutX, y: moving.y, w: cutW, vy: -30, vx: dx > 0 ? 70 : -70, hue: moving.hue });
      slabs.push({ x: left, w: overlap, y: moving.y, hue: moving.hue });
      sfx('tap'); haptic(6);
    }
    score++;
    spawnMoving(slabs[slabs.length - 1]);
  }
  function begin() {
    var sc = makeCanvas('тап или пробел — положить плиту', W, H);
    if (!sc) return;
    cv = sc.cv; ctx = sc.ctx;
    slabs = [{ x: W / 2 - 90, w: 180, y: H - 56, hue: 78 }];
    debris = []; score = 0; perfect = 0; pulse = 0; ended = false; camY = 0;
    spawnMoving(slabs[0]);
    cv.addEventListener('pointerdown', function (e) { e.preventDefault(); drop(); });
    document.removeEventListener('keydown', kd);
    document.addEventListener('keydown', kd);
    stopFn = startLoop(function (dt) {
      if (moving) {
        moving.x += moving.vx * dt;
        if (moving.x < 0) { moving.x = 0; moving.vx = Math.abs(moving.vx); }
        if (moving.x + moving.w > W) { moving.x = W - moving.w; moving.vx = -Math.abs(moving.vx); }
      }
      var targetCam = Math.max(0, (slabs.length - 8) * 26);
      camY += (targetCam - camY) * Math.min(1, dt * 6);
      if (pulse > 0) pulse = Math.max(0, pulse - dt * 2.5);
      for (var i = debris.length - 1; i >= 0; i--) {
        debris[i].vy += 760 * dt;
        debris[i].x += debris[i].vx * dt;
        debris[i].y += debris[i].vy * dt;
        if (debris[i].y - camY > H + 120) debris.splice(i, 1);
      }
      draw();
      return !ended;
    });
  }
  function draw() {
    var th = canvasTheme();
    ctx.fillStyle = th.bg;
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.translate(0, camY);
    for (var i = 0; i < slabs.length; i++) {
      var s = slabs[i];
      ctx.fillStyle = 'hsl(' + s.hue + ', 78%, 54%)';
      ctx.fillRect(s.x, s.y, s.w, 24);
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(s.x, s.y, s.w, 5);
    }
    if (pulse > 0 && slabs.length) {
      var topS = slabs[slabs.length - 1];
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.strokeStyle = th.accent;
      ctx.lineWidth = 3;
      var pad = (1 - pulse) * 18;
      ctx.strokeRect(topS.x - pad, topS.y - pad / 2, topS.w + pad * 2, 24 + pad);
      ctx.restore();
    }
    if (moving) {
      ctx.fillStyle = 'hsl(' + moving.hue + ', 82%, 58%)';
      ctx.fillRect(moving.x, moving.y, moving.w, 24);
    }
    for (var j = 0; j < debris.length; j++) {
      var d = debris[j];
      ctx.fillStyle = 'hsl(' + d.hue + ', 70%, 48%)';
      ctx.fillRect(d.x, d.y, d.w, 24);
    }
    ctx.restore();
    ctx.fillStyle = th.strong;
    ctx.font = 'bold 30px monospace'; ctx.textAlign = 'center';
    ctx.fillText(String(score), W / 2, 46);
    if (perfect > 0) {
      ctx.fillStyle = th.accent; ctx.font = 'bold 14px monospace';
      ctx.fillText('PERFECT ×' + perfect, W / 2, 70);
    }
  }
  lobby();
}

/* --- solitaire --- */
var SOL_DRAW = 1;
function startSolitaire() {
  var stock = [], waste = [], found = [[], [], [], []], cols = [[], [], [], [], [], [], []];
  var sel = null, undo = [], moves = 0, begun = 0, ended = false;
  var SUITS = ['♠', '♥', '♦', '♣'];
  var RANKS = { 1: 'A', 11: 'J', 12: 'Q', 13: 'K' };
  gameCleanup = function () {};
  function isRed(c) { return c.s === 1 || c.s === 2; }
  function cloneState() {
    return JSON.parse(JSON.stringify({ stock: stock, waste: waste, found: found, cols: cols, moves: moves }));
  }
  function pushUndo() { undo.push(cloneState()); if (undo.length > 40) undo.shift(); }
  function lobby() {
    gameLobby('cards', 'Косынка', 'Собери 4 масти от туза до короля. Тап по карте делает умный ход; есть отмена, подсказка и автосборка.', 'Начать', begin, {
      modes: [{ id: 1, label: 'По 1 карте' }, { id: 3, label: 'По 3 карты' }],
      current: SOL_DRAW,
      onMode: function (m) { SOL_DRAW = m; }
    });
  }
  function begin() {
    var deck = [];
    for (var s = 0; s < 4; s++) for (var r = 1; r <= 13; r++) deck.push({ s: s, r: r, up: false });
    shuffleArr(deck);
    found = [[], [], [], []]; cols = [[], [], [], [], [], [], []]; waste = []; undo = [];
    for (var c = 0; c < 7; c++) {
      for (var k = 0; k <= c; k++) {
        var card = deck.pop();
        card.up = k === c;
        cols[c].push(card);
      }
    }
    stock = deck; sel = null; moves = 0; begun = Date.now(); ended = false;
    render();
  }
  function canFound(c, fi) {
    var f = found[fi];
    return f.length === 0 ? (c.r === 1 && c.s === fi) : (c.s === f[f.length - 1].s && c.r === f[f.length - 1].r + 1);
  }
  function canCol(c, ci) {
    var col = cols[ci];
    if (!col.length) return c.r === 13;
    var top = col[col.length - 1];
    return top.up && isRed(c) !== isRed(top) && c.r === top.r - 1;
  }
  function flipTops() {
    cols.forEach(function (col) { if (col.length) col[col.length - 1].up = true; });
  }
  function checkWin() {
    if (found.every(function (f) { return f.length === 13; })) {
      ended = true;
      var sec = Math.round((Date.now() - begun) / 1000);
      gameFinish({
        icon: 'cards', score: '52/52', numScore: 1, won: true,
        mode: SOL_DRAW === 3 ? 'по 3' : 'по 1',
        rank: 'пасьянс сошёлся',
        stats: 'Ходов: ' + moves + ' · время: ' + sec + ' с',
        share: 'Косынка (' + (SOL_DRAW === 3 ? 'по 3' : 'по 1') + '): собрал за ' + moves + ' ходов',
        again: begin
      });
      return true;
    }
    return false;
  }
  function smartTryMove(src) {
    var cards = src.type === 'waste' ? [waste[waste.length - 1]] : cols[src.ci].slice(src.idx);
    if (!cards.length || !cards[0]) return false;
    var head = cards[0];
    // 1. Single card to foundation
    if (cards.length === 1) {
      for (var fi = 0; fi < 4; fi++) {
        if (canFound(head, fi)) {
          pushUndo();
          if (src.type === 'waste') waste.pop(); else cols[src.ci].splice(src.idx);
          found[fi].push(head);
          flipTops(); moves++; sel = null; sfx('good');
          if (!checkWin()) render();
          return true;
        }
      }
    }
    // 2. Move to non-empty tableau column first, then empty column (for King)
    for (var pass = 0; pass < 2; pass++) {
      for (var ci = 0; ci < 7; ci++) {
        if (src.type === 'col' && ci === src.ci) continue;
        if (pass === 0 && !cols[ci].length) continue;
        if (pass === 1 && (cols[ci].length || (src.type === 'col' && src.idx === 0))) continue;
        if (canCol(head, ci)) {
          pushUndo();
          if (src.type === 'waste') waste.pop(); else cols[src.ci].splice(src.idx);
          cols[ci] = cols[ci].concat(cards);
          flipTops(); moves++; sel = null; sfx('tap');
          render();
          return true;
        }
      }
    }
    return false;
  }
  function allRevealed() {
    if (stock.length || waste.length) return false;
    return cols.every(function (col) { return col.every(function (c) { return c.up; }); });
  }
  function autoFinish() {
    var moved = true;
    while (moved && !ended) {
      moved = false;
      for (var ci = 0; ci < 7; ci++) {
        var col = cols[ci]; if (!col.length) continue;
        var top = col[col.length - 1];
        for (var fi = 0; fi < 4; fi++) {
          if (canFound(top, fi)) { col.pop(); found[fi].push(top); moves++; moved = true; break; }
        }
      }
    }
    if (!checkWin()) render();
  }
  function drawStock() {
    pushUndo(); sel = null; moves++;
    if (!stock.length) {
      stock = waste.reverse().map(function (c) { c.up = false; return c; });
      waste = [];
    } else {
      for (var k = 0; k < SOL_DRAW && stock.length; k++) {
        var c = stock.pop(); c.up = true; waste.push(c);
      }
    }
    sfx('tap'); render();
  }
  function cardHtml(c, extraCls, dataAttr, styleStr) {
    var lbl = RANKS[c.r] || String(c.r);
    var suit = SUITS[c.s];
    return '<div class="sol-card' + (c.up ? (isRed(c) ? ' red' : '') : ' back') + (extraCls || '') + '" ' + dataAttr + (styleStr ? ' style="' + styleStr + '"' : '') + '>' +
      (c.up ? '<div class="sol-c-top">' + lbl + suit + '</div><div class="sol-c-mid">' + suit + '</div>' : '') + '</div>';
  }
  function render(hintMsg) {
    var stHtml = stock.length
      ? cardHtml({ s: 0, r: 1, up: false }, '', 'data-act="stock"')
      : '<div class="sol-slot" data-act="stock">↻</div>';
    var waHtml = waste.length
      ? cardHtml(waste[waste.length - 1], sel && sel.type === 'waste' ? ' sel' : '', 'data-act="waste"')
      : '<div class="sol-slot"></div>';
    var fHtml = found.map(function (f, fi) {
      return f.length
        ? cardHtml(f[f.length - 1], '', 'data-f="' + fi + '"')
        : '<div class="sol-slot" data-f="' + fi + '">' + SUITS[fi] + '</div>';
    }).join('');
    var colsHtml = cols.map(function (col, ci) {
      if (!col.length) return '<div class="sol-col" data-empty-col="' + ci + '"><div class="sol-slot" data-empty-col="' + ci + '">K</div></div>';
      var y = 0;
      var inner = col.map(function (c, idx) {
        var isSel = sel && sel.type === 'col' && sel.ci === ci && idx >= sel.idx;
        var st = 'top:' + y + 'px;z-index:' + (idx + 1);
        y += c.up ? 22 : 10;
        return cardHtml(c, isSel ? ' sel' : '', 'data-col="' + ci + '" data-idx="' + idx + '"', st);
      }).join('');
      return '<div class="sol-col" style="min-height:' + (y + 68) + 'px">' + inner + '</div>';
    }).join('');
    gameBody.innerHTML =
      '<div class="sol-wrap">' +
        '<div class="mini-top"><span>Ходов: <b>' + moves + '</b></span><span>Собрано: <b>' + found.reduce(function (a, f) { return a + f.length; }, 0) + '/52</b></span></div>' +
        '<div class="sol-top">' + stHtml + waHtml + '<div class="sol-slot" style="visibility:hidden"></div>' + fHtml + '</div>' +
        '<div class="sol-cols">' + colsHtml + '</div>' +
        (hintMsg ? '<div class="aim-hint">' + escHtml(hintMsg) + '</div>' : '') +
        '<div class="mini-actions">' +
          '<button type="button" class="mini-act" id="solUndo"' + (undo.length ? '' : ' disabled') + '>Отмена</button>' +
          '<button type="button" class="mini-act" id="solHint">Подсказка</button>' +
          (allRevealed() ? '<button type="button" class="mini-act on" id="solAuto">Автосборка</button>' : '') +
          '<button type="button" class="mini-act" id="solNew">Новая</button>' +
        '</div>' +
      '</div>';
    var stk = $('[data-act="stock"]', gameBody); if (stk) stk.onclick = drawStock;
    var ws = $('[data-act="waste"]', gameBody);
    if (ws) ws.onclick = function () {
      if (smartTryMove({ type: 'waste' })) return;
      sel = sel && sel.type === 'waste' ? null : { type: 'waste' };
      render();
    };
    $$('[data-f]', gameBody).forEach(function (el) {
      el.onclick = function () {
        if (!sel) return;
        var fi = parseInt(el.dataset.f, 10);
        var card = sel.type === 'waste' ? waste[waste.length - 1] : (sel.idx === cols[sel.ci].length - 1 ? cols[sel.ci][sel.idx] : null);
        if (card && canFound(card, fi)) {
          pushUndo();
          if (sel.type === 'waste') waste.pop(); else cols[sel.ci].pop();
          found[fi].push(card); flipTops(); moves++; sel = null; sfx('good');
          if (!checkWin()) render();
        }
      };
    });
    $$('[data-empty-col]', gameBody).forEach(function (el) {
      el.onclick = function () {
        if (!sel) return;
        var ci = parseInt(el.dataset.emptyCol, 10);
        var cards = sel.type === 'waste' ? [waste[waste.length - 1]] : cols[sel.ci].slice(sel.idx);
        if (cards[0] && canCol(cards[0], ci)) {
          pushUndo();
          if (sel.type === 'waste') waste.pop(); else cols[sel.ci].splice(sel.idx);
          cols[ci] = cols[ci].concat(cards); flipTops(); moves++; sel = null; sfx('tap'); render();
        }
      };
    });
    $$('[data-col]', gameBody).forEach(function (el) {
      el.onclick = function (e) {
        e.stopPropagation();
        var ci = parseInt(el.dataset.col, 10), idx = parseInt(el.dataset.idx, 10);
        var c = cols[ci][idx]; if (!c || !c.up) return;
        if (sel && !(sel.type === 'col' && sel.ci === ci && sel.idx === idx)) {
          var mv = sel.type === 'waste' ? [waste[waste.length - 1]] : cols[sel.ci].slice(sel.idx);
          if (mv[0] && !(sel.type === 'col' && sel.ci === ci) && canCol(mv[0], ci)) {
            pushUndo();
            if (sel.type === 'waste') waste.pop(); else cols[sel.ci].splice(sel.idx);
            cols[ci] = cols[ci].concat(mv); flipTops(); moves++; sel = null; sfx('tap'); render(); return;
          }
        }
        if (smartTryMove({ type: 'col', ci: ci, idx: idx })) return;
        sel = sel && sel.type === 'col' && sel.ci === ci && sel.idx === idx ? null : { type: 'col', ci: ci, idx: idx };
        render();
      };
    });
    var u = $('#solUndo');
    if (u) u.onclick = function () {
      if (!undo.length) return;
      var st = undo.pop();
      stock = st.stock; waste = st.waste; found = st.found; cols = st.cols; moves = st.moves; sel = null; render();
    };
    var h = $('#solHint');
    if (h) h.onclick = function () {
      if (waste.length) {
        for (var f1 = 0; f1 < 4; f1++) if (canFound(waste[waste.length - 1], f1)) { render('Сбрось карту из стопки в ' + SUITS[f1]); return; }
      }
      for (var c1 = 0; c1 < 7; c1++) {
        var col = cols[c1]; if (!col.length) continue;
        for (var f2 = 0; f2 < 4; f2++) if (canFound(col[col.length - 1], f2)) { render('Карту из колонки ' + (c1 + 1) + ' — в ' + SUITS[f2]); return; }
      }
      render(stock.length ? 'Открой следующую карту из колоды' : 'Попробуй перевернуть стопку или начать новую');
    };
    var au = $('#solAuto'); if (au) au.onclick = autoFinish;
    var nw = $('#solNew'); if (nw) nw.onclick = begin;
  }
  lobby();
}



/* =====================================================================
   UPGRADED REACTION CORE (uses gameLobby + gameFinish for Scoreboard)
   ===================================================================== */

/* --- reaction --- */
function startReaction() {
  var rounds = 5, round = 0, times = [], phase = 'idle', goAt = 0, bag = timerBag();
  gameCleanup = bag.clear;
  function lobby() {
    gameLobby('bolt', 'Рефлекс', 'Жди лаймовой вспышки и жми максимально быстро. 5 раундов.', 'Начать', begin, {
      modes: [{ id: 3, label: '3 раунда' }, { id: 5, label: '5 раундов' }, { id: 10, label: '10 раундов' }],
      current: rounds,
      onMode: function (m) { rounds = m; }
    });
  }
  function begin() { bag.clear(); round = 0; times = []; nextRound(); }
  function nextRound() {
    if (round >= rounds) {
      var avg = Math.round(times.reduce(function (a, b) { return a + b; }, 0) / times.length);
      var best = Math.min.apply(null, times);
      gameFinish({
        icon: 'bolt', score: avg, numScore: avg, won: true, unit: 'мс',
        mode: rounds + ' раунд.',
        rank: avg < 220 ? 'киборг' : avg < 290 ? 'молния' : avg < 370 ? 'быстро' : 'разогрев',
        stats: 'Лучший: ' + best + ' мс · попытки: ' + times.join(', '),
        share: 'Рефлекс: среднее ' + avg + ' мс (лучшее ' + best + ' мс)',
        again: begin
      });
      return;
    }
    phase = 'wait';
    gameBody.innerHTML =
      '<button type="button" class="rx-zone wait" id="rxZone">' +
        '<span class="rx-big">ЖДИ…</span>' +
        '<span class="rx-sub">раунд ' + (round + 1) + ' из ' + rounds + '</span>' +
      '</button>';
    var z = $('#rxZone');
    z.addEventListener('pointerdown', onTap);
    bag.after(function () {
      if (phase !== 'wait') return;
      phase = 'go';
      goAt = performance.now ? performance.now() : Date.now();
      var el = $('#rxZone');
      if (el) { el.className = 'rx-zone go'; el.innerHTML = '<span class="rx-big">ЖМИ!</span><span class="rx-sub">прямо сейчас</span>'; }
      sfx('tap', 6); haptic(10);
    }, 1100 + rnd(2000));
  }
  function onTap(e) {
    if (e) e.preventDefault();
    if (phase === 'wait') {
      bag.clear(); phase = 'early'; sfx('bad'); haptic(25);
      var el = $('#rxZone');
      if (el) { el.className = 'rx-zone early'; el.innerHTML = '<span class="rx-big">РАНО!</span><span class="rx-sub">пробуем заново</span>'; }
      bag.after(nextRound, 900);
    } else if (phase === 'go') {
      var now = performance.now ? performance.now() : Date.now();
      var ms = Math.max(80, Math.round(now - goAt));
      times.push(ms); round++; phase = 'shown'; sfx('good'); haptic(8);
      var el2 = $('#rxZone');
      if (el2) { el2.className = 'rx-zone'; el2.innerHTML = '<span class="rx-big">' + ms + ' мс</span><span class="rx-sub">' + (round >= rounds ? 'считаем итог…' : 'следующий раунд…') + '</span>'; }
      bag.after(nextRound, 650);
    }
  }
  lobby();
}

/* --- stroop --- */
var STROOP_WORDS = [
  { name: 'КРАСНЫЙ', hex: '#ef4444' },
  { name: 'СИНИЙ', hex: '#3b82f6' },
  { name: 'ЗЕЛЁНЫЙ', hex: '#22c55e' },
  { name: 'ЖЁЛТЫЙ', hex: '#eab308' }
];
var STROOP_DUR = 30;
function startStroop() {
  var bag = timerBag(), score = 0, streak = 0, bestStreak = 0, left = 30000, ended = false, targetIdx = 0;
  gameCleanup = bag.clear;
  function lobby() {
    gameLobby('palette', 'Струп', 'Выбирай ЦВЕТ букв, а не смысл слова. Ошибка сбрасывает серию.', 'Начать', begin, {
      modes: [{ id: 20, label: '20 с' }, { id: 30, label: '30 с' }, { id: 45, label: '45 с' }],
      current: STROOP_DUR,
      onMode: function (m) { STROOP_DUR = m; }
    });
  }
  function begin() {
    bag.clear(); score = 0; streak = 0; bestStreak = 0; left = STROOP_DUR * 1000; ended = false;
    var endAt = Date.now() + left;
    gameBody.innerHTML =
      '<div class="st-play">' +
        '<div class="mini-top"><span>Счёт: <b id="stScore">0</b></span><span>Серия: <b id="stStreak">0</b></span><span id="stTime">' + STROOP_DUR + '.0 с</span></div>' +
        '<div class="st-word" id="stWord">—</div>' +
        '<div class="st-btns">' + STROOP_WORDS.map(function (c, i) {
          return '<button type="button" class="st-btn" data-c="' + i + '" style="border-color:' + c.hex + '">' + c.name + '</button>';
        }).join('') + '</div>' +
      '</div>';
    $$('.st-btn', gameBody).forEach(function (b) {
      b.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        if (ended) return;
        if (parseInt(b.dataset.c, 10) === targetIdx) {
          score++; streak++; if (streak > bestStreak) bestStreak = streak; sfx('good'); haptic(5);
        } else {
          streak = 0; sfx('bad'); haptic(18);
        }
        var sc = $('#stScore'); if (sc) sc.textContent = String(score);
        var sr = $('#stStreak'); if (sr) sr.textContent = String(streak);
        nextWord();
      });
    });
    nextWord();
    bag.every(function () {
      var rem = endAt - Date.now();
      var tm = $('#stTime');
      if (tm) tm.textContent = Math.max(0, rem / 1000).toFixed(1) + ' с';
      if (rem <= 0 && !ended) {
        ended = true; bag.clear();
        gameFinish({
          icon: 'palette', score: score, numScore: score, won: score >= 10, unit: 'очк',
          mode: STROOP_DUR + ' с',
          rank: score >= 25 ? 'железный фокус' : score >= 16 ? 'чётко' : 'разминка',
          stats: 'За ' + STROOP_DUR + ' секунд · лучшая серия: ' + bestStreak,
          share: 'Струп (' + STROOP_DUR + ' с): ' + score + ' очков',
          again: begin
        });
      }
    }, 100);
  }
  function nextWord() {
    var wi = rnd(STROOP_WORDS.length);
    var ci = rnd(STROOP_WORDS.length);
    if (ci === wi && rnd(10) < 8) ci = (ci + 1 + rnd(3)) % STROOP_WORDS.length;
    targetIdx = ci;
    var el = $('#stWord');
    if (el) { el.textContent = STROOP_WORDS[wi].name; el.style.color = STROOP_WORDS[ci].hex; }
  }
  lobby();
}

/* --- taps --- */
var TAPS_DUR = 10;
function startTaps() {
  var bag = timerBag(), count = 0, ended = false, started = false, endAt = 0;
  gameCleanup = bag.clear;
  function lobby() {
    gameLobby('touch', 'Тап-шторм', 'Нажимай на кнопку как можно быстрее за отведённое время.', 'Начать', begin, {
      modes: [{ id: 5, label: '5 с' }, { id: 10, label: '10 с' }, { id: 15, label: '15 с' }],
      current: TAPS_DUR,
      onMode: function (m) { TAPS_DUR = m; }
    });
  }
  function begin() {
    bag.clear(); count = 0; ended = false; started = false;
    gameBody.innerHTML =
      '<div class="tp-play">' +
        '<div class="mini-top"><span>Тапы: <b id="tpCount">0</b></span><span id="tpTime">' + TAPS_DUR + '.0 с</span></div>' +
        '<button type="button" class="tp-pad" id="tpPad"><span>СТАРТ<br><small>первый тап запускает таймер</small></span></button>' +
      '</div>';
    var pad = $('#tpPad');
    pad.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      if (ended) return;
      if (!started) {
        started = true; endAt = Date.now() + TAPS_DUR * 1000;
        bag.every(function () {
          var rem = endAt - Date.now();
          var tm = $('#tpTime'); if (tm) tm.textContent = Math.max(0, rem / 1000).toFixed(1) + ' с';
          if (rem <= 0 && !ended) {
            ended = true; bag.clear();
            var cps = (count / TAPS_DUR).toFixed(1);
            gameFinish({
              icon: 'touch', score: count, numScore: count, won: true, unit: 'тап',
              mode: TAPS_DUR + ' с',
              rank: count / TAPS_DUR >= 8.5 ? 'турбо-палец' : count / TAPS_DUR >= 6 ? 'быстро' : 'хорошо',
              stats: 'Скорость: ' + cps + ' тап/с за ' + TAPS_DUR + ' с',
              share: 'Тап-шторм (' + TAPS_DUR + ' с): ' + count + ' (' + cps + ' тап/с)',
              again: begin
            });
          }
        }, 80);
      }
      count++;
      var cc = $('#tpCount'); if (cc) cc.textContent = String(count);
      pad.innerHTML = '<span>' + count + '</span>';
      haptic(3);
    });
  }
  lobby();
}

/* =====================================================================
   UPGRADED 16 CANVAS & ARCADE GAMES (all DPR-sharp + dt-safe startLoop)
   ===================================================================== */

/* --- breakout --- */
function startBreakout() {
  var W = 360, H = 480, stopFn = null, ctx = null, cv = null;
  var paddle, balls, bricks, powers, parts, score, lives, level, ended, keys = {};
  function kd(e) { keys[e.key] = true; }
  function ku(e) { keys[e.key] = false; }
  gameCleanup = function () { if (stopFn) stopFn(); document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); };
  function lobby() {
    gameLobby('block', 'Арканоид', 'Разбивай кирпичи уровнями и лови бонусы: широкая ракетка, мульти-мяч и +1 жизнь.', 'Начать', begin);
  }
  function makeBricks(lvl) {
    var rows = Math.min(7, 4 + lvl), cols = 8, arr = [];
    var bw = (W - 28 - (cols - 1) * 5) / cols, bh = 18;
    var colors = ['#a8e600', '#38bdf8', '#fb923c', '#f472b6', '#a78bfa', '#2dd4bf', '#facc15'];
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
      if (lvl >= 2 && (r + c) % 7 === 0 && r > 0) continue;
      var hp = (lvl >= 2 && r === 0) ? 2 : 1;
      arr.push({ x: 14 + c * (bw + 5), y: 54 + r * (bh + 5), w: bw, h: bh, hp: hp, maxHp: hp, c: colors[r % colors.length] });
    }
    return arr;
  }
  function resetBall() {
    balls = [{ x: W / 2, y: H - 70, vx: (Math.random() > 0.5 ? 1 : -1) * 150, vy: -240, r: 7 }];
  }
  function begin() {
    var sc = makeCanvas('двигай платформу пальцем', W, H);
    if (!sc) return;
    cv = sc.cv; ctx = sc.ctx;
    score = 0; lives = 3; level = 1; ended = false; powers = []; parts = [];
    paddle = { x: W / 2 - 46, y: H - 36, w: 92, h: 12, wideT: 0 };
    bricks = makeBricks(level);
    resetBall();
    function moveP(e) {
      var r = cv.getBoundingClientRect();
      var mx = (e.clientX - r.left) * (W / r.width);
      paddle.x = Math.max(0, Math.min(W - paddle.w, mx - paddle.w / 2));
    }
    cv.addEventListener('pointermove', moveP);
    cv.addEventListener('pointerdown', moveP);
    document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku);
    document.addEventListener('keydown', kd); document.addEventListener('keyup', ku);
    stopFn = startLoop(function (dt) {
      if (ended) return false;
      if (keys.ArrowLeft) paddle.x = Math.max(0, paddle.x - 330 * dt);
      if (keys.ArrowRight) paddle.x = Math.min(W - paddle.w, paddle.x + 330 * dt);
      if (paddle.wideT > 0) {
        paddle.wideT -= dt;
        if (paddle.wideT <= 0) { var cx = paddle.x + paddle.w / 2; paddle.w = 92; paddle.x = Math.max(0, Math.min(W - paddle.w, cx - paddle.w / 2)); }
      }
      for (var bi = balls.length - 1; bi >= 0; bi--) {
        var b = balls[bi];
        b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx); }
        if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx); }
        if (b.y < b.r + 30) { b.y = b.r + 30; b.vy = Math.abs(b.vy); }
        if (b.vy > 0 && b.y + b.r >= paddle.y && b.y - b.r <= paddle.y + paddle.h && b.x >= paddle.x - 4 && b.x <= paddle.x + paddle.w + 4) {
          var hit = (b.x - (paddle.x + paddle.w / 2)) / (paddle.w / 2);
          var spd = Math.min(400, Math.hypot(b.vx, b.vy) + 4);
          b.vx = hit * spd * 0.78;
          b.vy = -Math.sqrt(Math.max(9000, spd * spd - b.vx * b.vx));
          b.y = paddle.y - b.r;
          sfx('tap', 2); haptic(4);
        }
        for (var i = bricks.length - 1; i >= 0; i--) {
          var br = bricks[i];
          if (b.x + b.r > br.x && b.x - b.r < br.x + br.w && b.y + b.r > br.y && b.y - b.r < br.y + br.h) {
            var ox = Math.min(b.x + b.r - br.x, br.x + br.w - (b.x - b.r));
            var oy = Math.min(b.y + b.r - br.y, br.y + br.h - (b.y - b.r));
            if (ox < oy) {
              b.vx = b.x < br.x + br.w / 2 ? -Math.abs(b.vx) : Math.abs(b.vx);
              b.x += b.x < br.x + br.w / 2 ? -ox : ox;
            } else {
              b.vy = b.y < br.y + br.h / 2 ? -Math.abs(b.vy) : Math.abs(b.vy);
              b.y += b.y < br.y + br.h / 2 ? -oy : oy;
            }
            br.hp--;
            if (br.hp <= 0) {
              bricks.splice(i, 1);
              score += 10 * level;
              for (var p = 0; p < 6; p++) parts.push({ x: br.x + br.w / 2, y: br.y + br.h / 2, vx: (Math.random() - 0.5) * 160, vy: (Math.random() - 0.5) * 160, life: 0.35, c: br.c });
              if (Math.random() < 0.16) {
                var types = ['W', '×2', '+1'];
                powers.push({ x: br.x + br.w / 2, y: br.y + br.h, vy: 110, type: types[rnd(types.length)] });
              }
              sfx('merge', Math.min(10, Math.floor(score / 60)));
            } else {
              score += 5; sfx('tap', 5);
            }
            break;
          }
        }
        if (b.y > H + 12) balls.splice(bi, 1);
      }
      if (!balls.length) {
        lives--; sfx('bad'); haptic(16);
        if (lives <= 0) {
          ended = true;
          gameFinish({
            icon: 'block', score: score, numScore: score, won: score >= 150, unit: 'очк',
            mode: 'ур. ' + level,
            rank: score >= 800 ? 'разрушитель' : score >= 400 ? 'отлично' : 'хорошо',
            stats: 'Уровень: ' + level,
            share: 'Арканоид: ' + score + ' очков (ур. ' + level + ')',
            again: begin
          });
          return false;
        }
        resetBall();
      }
      for (var pi = powers.length - 1; pi >= 0; pi--) {
        var pw = powers[pi]; pw.y += pw.vy * dt;
        if (pw.y >= paddle.y - 8 && pw.y <= paddle.y + paddle.h + 8 && pw.x >= paddle.x && pw.x <= paddle.x + paddle.w) {
          if (pw.type === 'W') { var cx2 = paddle.x + paddle.w / 2; paddle.w = 136; paddle.x = Math.max(0, Math.min(W - paddle.w, cx2 - paddle.w / 2)); paddle.wideT = 10; }
          else if (pw.type === '×2' && balls.length < 4 && balls[0]) {
            balls.push({ x: balls[0].x, y: balls[0].y, vx: -balls[0].vx, vy: balls[0].vy, r: 7 });
          } else if (pw.type === '+1') lives = Math.min(5, lives + 1);
          sfx('clear'); powers.splice(pi, 1);
        } else if (pw.y > H + 20) powers.splice(pi, 1);
      }
      for (var k = parts.length - 1; k >= 0; k--) {
        parts[k].x += parts[k].vx * dt; parts[k].y += parts[k].vy * dt; parts[k].life -= dt;
        if (parts[k].life <= 0) parts.splice(k, 1);
      }
      if (!bricks.length) {
        level++; score += 100; bricks = makeBricks(level); resetBall(); sfx('win');
      }
      draw();
      return true;
    });
  }
  function draw() {
    var th = canvasTheme();
    ctx.fillStyle = th.bg;
    ctx.fillRect(0, 0, W, H);
    bricks.forEach(function (br) {
      ctx.fillStyle = br.c; ctx.globalAlpha = br.hp >= 2 ? 1 : 0.85;
      ctx.fillRect(br.x, br.y, br.w, br.h);
      if (br.hp >= 2) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(br.x + 1, br.y + 1, br.w - 2, br.h - 2); }
    });
    ctx.globalAlpha = 1;
    powers.forEach(function (pw) {
      ctx.fillStyle = pw.type === '+1' ? '#22c55e' : pw.type === '×2' ? '#38bdf8' : '#a8e600';
      ctx.fillRect(pw.x - 14, pw.y - 9, 28, 18);
      ctx.fillStyle = '#0b0e14'; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(pw.type, pw.x, pw.y);
    });
    parts.forEach(function (pt) {
      ctx.globalAlpha = Math.max(0, pt.life / 0.35); ctx.fillStyle = pt.c;
      ctx.fillRect(pt.x - 3, pt.y - 3, 6, 6);
    });
    ctx.globalAlpha = 1;
    ctx.fillStyle = th.accent;
    ctx.fillRect(paddle.x, paddle.y, paddle.w, paddle.h);
    ctx.fillStyle = th.strong;
    balls.forEach(function (b) { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); });
    ctx.fillStyle = th.strong; ctx.font = 'bold 13px monospace'; ctx.textAlign = 'left';
    ctx.fillText('Счёт: ' + score + '  Ур. ' + level, 12, 20);
    ctx.textAlign = 'right';
    ctx.fillText('Жизни: ' + lives, W - 12, 20);
  }
  lobby();
}

/* --- flappy --- */
var FLAPPY_MODE = 'classic';
function startFlappy() {
  var W = 360, H = 480, stopFn = null, ctx = null, cv = null;
  var y, vy, pipes, score, ended, started, spawnT;
  function kd(e) { if (e.code === 'Space' || e.key === 'ArrowUp') { e.preventDefault(); flap(); } }
  gameCleanup = function () { if (stopFn) stopFn(); document.removeEventListener('keydown', kd); };
  function lobby() {
    gameLobby('flight', 'Флэппи', 'Пролетай между трубами. Тап или пробел — взмах.', 'Начать', begin, {
      modes: [{ id: 'classic', label: 'Классика' }, { id: 'fast', label: 'Быстрый' }],
      current: FLAPPY_MODE,
      onMode: function (m) { FLAPPY_MODE = m; }
    });
  }
  function flap() {
    if (ended) return;
    started = true;
    vy = FLAPPY_MODE === 'fast' ? -310 : -280;
    sfx('tap', 5); haptic(4);
  }
  function begin() {
    var sc = makeCanvas('тап или пробел — взмах', W, H);
    if (!sc) return;
    cv = sc.cv; ctx = sc.ctx;
    y = H / 2; vy = 0; pipes = []; score = 0; ended = false; started = false; spawnT = 0.2;
    cv.addEventListener('pointerdown', function (e) { e.preventDefault(); flap(); });
    document.removeEventListener('keydown', kd); document.addEventListener('keydown', kd);
    var gap = FLAPPY_MODE === 'fast' ? 128 : 138;
    var speed = FLAPPY_MODE === 'fast' ? 190 : 148;
    stopFn = startLoop(function (dt) {
      if (ended) return false;
      if (started) {
        vy += 760 * dt;
        y += vy * dt;
        spawnT -= dt;
        if (spawnT <= 0) {
          var top = 62 + rnd(H - gap - 150);
          pipes.push({ x: W + 10, top: top, baseTop: top, gap: gap, phase: Math.random() * 6.28, scored: false });
          spawnT = FLAPPY_MODE === 'fast' ? 1.25 : 1.55;
        }
        for (var i = pipes.length - 1; i >= 0; i--) {
          var p = pipes[i];
          p.x -= speed * dt;
          if (score >= 15) { p.oscT = (p.oscT || 0) + dt; p.top = p.baseTop + Math.sin(p.oscT * 1.8) * 26; }
          if (!p.scored && p.x + 48 < 96) { p.scored = true; score++; sfx('merge', Math.min(10, score % 10)); }
          var bx = 96, br = 12;
          if (bx + br > p.x && bx - br < p.x + 48 && (y - br < p.top || y + br > p.top + p.gap)) {
            ended = true;
          }
          if (p.x < -60) pipes.splice(i, 1);
        }
        if (y - 12 < 0 || y + 12 > H - 20) ended = true;
      }
      draw();
      if (ended) {
        gameFinish({
          icon: 'flight', score: score, numScore: score, won: score >= 5, unit: 'труб',
          mode: FLAPPY_MODE === 'fast' ? 'быстрый' : 'классика',
          rank: score >= 30 ? 'ас' : score >= 15 ? 'пилот' : score >= 5 ? 'летит' : 'ещё разок',
          stats: 'Пройдено труб: ' + score,
          share: 'Флэппи: ' + score + ' труб',
          again: begin
        });
        return false;
      }
      return true;
    });
  }
  function draw() {
    var th = canvasTheme();
    ctx.fillStyle = th.bg;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#22c55e';
    pipes.forEach(function (p) {
      ctx.fillRect(p.x, 0, 48, p.top);
      ctx.fillRect(p.x - 3, p.top - 12, 54, 12);
      ctx.fillRect(p.x, p.top + p.gap, 48, H - p.top - p.gap);
      ctx.fillRect(p.x - 3, p.top + p.gap, 54, 12);
    });
    ctx.fillStyle = '#334155'; ctx.fillRect(0, H - 20, W, 20);
    ctx.save();
    ctx.translate(96, y);
    ctx.rotate(Math.max(-0.5, Math.min(0.8, vy / 420)));
    ctx.fillStyle = '#a8e600';
    ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0b0e14'; ctx.beginPath(); ctx.arc(5, -4, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fb923c'; ctx.beginPath(); ctx.moveTo(12, -2); ctx.lineTo(21, 2); ctx.lineTo(12, 6); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.fillStyle = th.strong; ctx.font = 'bold 34px monospace'; ctx.textAlign = 'center';
    ctx.fillText(String(score), W / 2, 52);
    if (!started) { ctx.font = '14px monospace'; ctx.fillStyle = '#94a3b8'; ctx.fillText('тапни для старта', W / 2, H / 2 + 54); }
  }
  lobby();
}

/* --- pong --- */
var PONG_AI = 'mid';
function startPong() {
  var W = 360, H = 480, stopFn = null, ctx = null, cv = null;
  var px, ax, ball, pScore, aScore, rally, trail, ended, keys = {};
  function kd(e) { keys[e.key] = true; }
  function ku(e) { keys[e.key] = false; }
  gameCleanup = function () { if (stopFn) stopFn(); document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); };
  function lobby() {
    gameLobby('pong', 'Пинг-понг', 'До 7 очков. Подкручивай мяч краем ракетки.', 'Начать', begin, {
      modes: [{ id: 'easy', label: 'Легко' }, { id: 'mid', label: 'Норма' }, { id: 'hard', label: 'Сложно' }],
      current: PONG_AI,
      onMode: function (m) { PONG_AI = m; }
    });
  }
  function serve(dir) {
    ball = { x: W / 2, y: H / 2, vx: (Math.random() - 0.5) * 140, vy: dir * 235, r: 8 };
    trail = []; rally = 0;
  }
  function begin() {
    var sc = makeCanvas('двигай нижнюю ракетку пальцем', W, H);
    if (!sc) return;
    cv = sc.cv; ctx = sc.ctx;
    px = W / 2 - 42; ax = W / 2 - 42; pScore = 0; aScore = 0; ended = false; serve(1);
    function mv(e) {
      var r = cv.getBoundingClientRect();
      px = Math.max(0, Math.min(W - 84, (e.clientX - r.left) * (W / r.width) - 42));
    }
    cv.addEventListener('pointermove', mv); cv.addEventListener('pointerdown', mv);
    document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku);
    document.addEventListener('keydown', kd); document.addEventListener('keyup', ku);
    var aiSpd = PONG_AI === 'hard' ? 250 : PONG_AI === 'mid' ? 185 : 130;
    stopFn = startLoop(function (dt) {
      if (ended) return false;
      if (keys.ArrowLeft) px = Math.max(0, px - 340 * dt);
      if (keys.ArrowRight) px = Math.min(W - 84, px + 340 * dt);
      var target = ball.x - 42;
      ax += Math.max(-aiSpd * dt, Math.min(aiSpd * dt, target - ax));
      ax = Math.max(0, Math.min(W - 84, ax));
      trail.push({ x: ball.x, y: ball.y });
      if (trail.length > 10) trail.shift();
      ball.x += ball.vx * dt; ball.y += ball.vy * dt;
      if (ball.x < ball.r) { ball.x = ball.r; ball.vx = Math.abs(ball.vx); }
      if (ball.x > W - ball.r) { ball.x = W - ball.r; ball.vx = -Math.abs(ball.vx); }
      if (ball.vy > 0 && ball.y + ball.r >= H - 38 && ball.y - ball.r <= H - 26 && ball.x >= px - 6 && ball.x <= px + 90) {
        var off = (ball.x - (px + 42)) / 42;
        var spd = Math.min(430, Math.hypot(ball.vx, ball.vy) + 14);
        ball.vx = off * spd * 0.72;
        ball.vy = -Math.sqrt(Math.max(12000, spd * spd - ball.vx * ball.vx));
        ball.y = H - 38 - ball.r; rally++; sfx('tap', Math.min(10, rally));
      }
      if (ball.vy < 0 && ball.y - ball.r <= 38 && ball.y + ball.r >= 26 && ball.x >= ax - 6 && ball.x <= ax + 90) {
        var offA = (ball.x - (ax + 42)) / 42;
        var spdA = Math.min(430, Math.hypot(ball.vx, ball.vy) + 10);
        ball.vx = offA * spdA * 0.65;
        ball.vy = Math.sqrt(Math.max(12000, spdA * spdA - ball.vx * ball.vx));
        ball.y = 38 + ball.r; rally++; sfx('tap', 3);
      }
      if (ball.y > H + 12) { aScore++; sfx('bad'); serve(-1); }
      else if (ball.y < -12) { pScore++; sfx('good'); serve(1); }
      if (pScore >= 7 || aScore >= 7) {
        ended = true;
        var won = pScore > aScore;
        gameFinish({
          icon: 'pong', score: pScore + ':' + aScore, numScore: won ? 1 : 0, won: won,
          mode: PONG_AI === 'hard' ? 'сложно' : PONG_AI === 'mid' ? 'норма' : 'легко',
          rank: won ? 'победа' : 'поражение',
          stats: 'Матч до 7 очков',
          share: 'Пинг-понг: ' + pScore + ':' + aScore,
          again: begin
        });
        return false;
      }
      draw();
      return true;
    });
  }
  function draw() {
    var th = canvasTheme();
    ctx.fillStyle = th.bg;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = th.border; ctx.setLineDash([8, 8]);
    ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke(); ctx.setLineDash([]);
    trail.forEach(function (t, i) {
      ctx.globalAlpha = (i + 1) / trail.length * 0.3; ctx.fillStyle = th.accent;
      ctx.beginPath(); ctx.arc(t.x, t.y, ball.r * 0.8, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#f87171'; ctx.fillRect(ax, 26, 84, 12);
    ctx.fillStyle = th.accent; ctx.fillRect(px, H - 38, 84, 12);
    ctx.fillStyle = th.strong; ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill();
    ctx.font = 'bold 28px monospace'; ctx.textAlign = 'center';
    ctx.globalAlpha = 0.55; ctx.fillStyle = th.muted;
    ctx.fillText(String(aScore), W / 2, H / 2 - 22);
    ctx.fillText(String(pScore), W / 2, H / 2 + 44);
    ctx.globalAlpha = 1;
  }
  lobby();
}

/* --- dodge --- */
function startDodge() {
  var W = 360, H = 480, stopFn = null, ctx = null, cv = null;
  var px, obs, orbs, shield, score, spawnT, orbT, ended, keys = {};
  function kd(e) { keys[e.key] = true; }
  function ku(e) { keys[e.key] = false; }
  gameCleanup = function () { if (stopFn) stopFn(); document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); };
  function lobby() {
    gameLobby('route', 'Уворот', 'Уворачивайся от блоков и лови синий щит. Смещение не закрывает корабль пальцем.', 'Начать', begin);
  }
  function begin() {
    var sc = makeCanvas('веди пальцем по экрану', W, H);
    if (!sc) return;
    cv = sc.cv; ctx = sc.ctx;
    px = W / 2; obs = []; orbs = []; shield = false; score = 0; spawnT = 0.2; orbT = 5; ended = false;
    function mv(e) {
      var r = cv.getBoundingClientRect();
      px = Math.max(18, Math.min(W - 18, (e.clientX - r.left) * (W / r.width)));
    }
    cv.addEventListener('pointermove', mv); cv.addEventListener('pointerdown', mv);
    document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku);
    document.addEventListener('keydown', kd); document.addEventListener('keyup', ku);
    stopFn = startLoop(function (dt) {
      if (ended) return false;
      if (keys.ArrowLeft) px = Math.max(18, px - 280 * dt);
      if (keys.ArrowRight) px = Math.min(W - 18, px + 280 * dt);
      spawnT -= dt;
      if (spawnT <= 0) {
        var w = 36 + rnd(58);
        obs.push({ x: rnd(W - w), y: -24, w: w, h: 18, vy: 155 + Math.min(260, score * 3.5) });
        spawnT = Math.max(0.28, 0.72 - score * 0.005);
      }
      orbT -= dt;
      if (orbT <= 0 && !shield) {
        orbs.push({ x: 24 + rnd(W - 48), y: -20, vy: 130 });
        orbT = 9 + rnd(5);
      }
      var py = H - 72;
      for (var oi = orbs.length - 1; oi >= 0; oi--) {
        var orb = orbs[oi]; orb.y += orb.vy * dt;
        if (Math.hypot(orb.x - px, orb.y - py) < 24) { shield = true; sfx('clear'); orbs.splice(oi, 1); }
        else if (orb.y > H + 20) orbs.splice(oi, 1);
      }
      for (var i = obs.length - 1; i >= 0; i--) {
        var o = obs[i]; o.y += o.vy * dt;
        if (px + 12 > o.x && px - 12 < o.x + o.w && py + 12 > o.y && py - 12 < o.y + o.h) {
          if (shield) { shield = false; obs.splice(i, 1); sfx('bad'); haptic(18); continue; }
          ended = true;
        }
        if (o.y > H + 20) { obs.splice(i, 1); score++; }
      }
      draw(py);
      if (ended) {
        gameFinish({
          icon: 'route', score: score, numScore: score, won: score >= 15, unit: 'блоков',
          rank: score >= 80 ? 'призрак' : score >= 45 ? 'ловкий' : 'хорошо',
          stats: 'Пройдено блоков: ' + score,
          share: 'Уворот: ' + score + ' блоков',
          again: begin
        });
        return false;
      }
      return true;
    });
  }
  function draw(py) {
    var th = canvasTheme();
    ctx.fillStyle = th.bg;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#f87171';
    obs.forEach(function (o) { ctx.fillRect(o.x, o.y, o.w, o.h); });
    ctx.fillStyle = '#38bdf8';
    orbs.forEach(function (orb) { ctx.beginPath(); ctx.arc(orb.x, orb.y, 10, 0, Math.PI * 2); ctx.fill(); });
    if (shield) { ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(px, py, 22, 0, Math.PI * 2); ctx.stroke(); }
    ctx.fillStyle = th.accent;
    ctx.beginPath(); ctx.moveTo(px, py - 16); ctx.lineTo(px + 13, py + 12); ctx.lineTo(px - 13, py + 12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = th.strong; ctx.font = 'bold 14px monospace'; ctx.textAlign = 'left';
    ctx.fillText('Блоки: ' + score, 12, 24);
  }
  lobby();
}

/* --- tetris (Ghost, Next, Hold, Wall Kick, Swipe + Buttons) --- */
var TETRIS_SPEED = 'normal';
function startTetris() {
  var COLS = 10, ROWS = 20, SZ = 20, W = 320, H = 416, OX = 12, OY = 8;
  var SHAPES = [
    [[1,1,1,1]],
    [[1,1],[1,1]],
    [[0,1,0],[1,1,1]],
    [[1,0,0],[1,1,1]],
    [[0,0,1],[1,1,1]],
    [[0,1,1],[1,1,0]],
    [[1,1,0],[0,1,1]]
  ];
  var COLS_C = ['#38bdf8','#facc15','#c084fc','#3b82f6','#fb923c','#22c55e','#f87171'];
  var stopFn = null, ctx = null, cv = null;
  var grid, cur, nextId, holdId, canHold, px, py, score, lines, level, dropT, ended;
  function kd(e) {
    if (ended) return;
    if (e.key === 'ArrowLeft') move(-1, 0);
    else if (e.key === 'ArrowRight') move(1, 0);
    else if (e.key === 'ArrowDown') softDrop();
    else if (e.key === 'ArrowUp' || e.key === 'x') rotate();
    else if (e.code === 'Space') { e.preventDefault(); hardDrop(); }
    else if (e.key === 'c' || e.key === 'Shift') hold();
  }
  gameCleanup = function () { if (stopFn) stopFn(); document.removeEventListener('keydown', kd); };
  function lobby() {
    gameLobby('block', 'Тетрис', 'С тенью падения, следующим блоком и карманом (Hold). Свайпы или кнопки.', 'Начать', begin, {
      modes: [{ id: 'normal', label: 'Классика' }, { id: 'fast', label: 'Турбо' }],
      current: TETRIS_SPEED,
      onMode: function (m) { TETRIS_SPEED = m; }
    });
  }
  function cloneM(m) { return m.map(function (r) { return r.slice(); }); }
  function collides(m, nx, ny) {
    for (var y = 0; y < m.length; y++) for (var x = 0; x < m[y].length; x++) {
      if (!m[y][x]) continue;
      var rx = nx + x, ry = ny + y;
      if (rx < 0 || rx >= COLS || ry >= ROWS) return true;
      if (ry >= 0 && grid[ry][rx]) return true;
    }
    return false;
  }
  function spawn(id) {
    var useId = id !== undefined ? id : nextId;
    if (id === undefined) nextId = rnd(SHAPES.length);
    cur = { id: useId, m: cloneM(SHAPES[useId]) };
    px = Math.floor((COLS - cur.m[0].length) / 2);
    py = 0;
    canHold = true;
    if (collides(cur.m, px, py)) {
      ended = true;
      gameFinish({
        icon: 'block', score: score, numScore: score, won: score >= 300, unit: 'очк',
        mode: TETRIS_SPEED === 'fast' ? 'турбо' : 'классика',
        rank: score >= 2500 ? 'грандмастер' : score >= 1000 ? 'отлично' : 'хорошо',
        stats: 'Линий: ' + lines + ' · уровень: ' + level,
        share: 'Тетрис: ' + score + ' очков (' + lines + ' линий)',
        again: begin
      });
    }
  }
  function move(dx, dy) {
    if (!collides(cur.m, px + dx, py + dy)) { px += dx; py += dy; return true; }
    return false;
  }
  function rotate() {
    var m = cur.m, H2 = m.length, W2 = m[0].length, rot = [];
    for (var x = 0; x < W2; x++) {
      var row = [];
      for (var y = H2 - 1; y >= 0; y--) row.push(m[y][x]);
      rot.push(row);
    }
    var kicks = [0, -1, 1, -2, 2];
    for (var i = 0; i < kicks.length; i++) {
      if (!collides(rot, px + kicks[i], py)) { cur.m = rot; px += kicks[i]; sfx('tap', 3); return; }
    }
  }
  function hold() {
    if (!canHold || ended) return;
    var prev = cur.id;
    if (holdId < 0) { holdId = prev; spawn(); }
    else { var h = holdId; holdId = prev; spawn(h); }
    canHold = false; sfx('tap', 1);
  }
  function ghostY() {
    var gy = py;
    while (!collides(cur.m, px, gy + 1)) gy++;
    return gy;
  }
  function softDrop() { if (move(0, 1)) score += 1; else lock(); }
  function hardDrop() {
    var gy = ghostY();
    score += (gy - py) * 2;
    py = gy; lock();
  }
  function lock() {
    for (var y = 0; y < cur.m.length; y++) for (var x = 0; x < cur.m[y].length; x++) {
      if (cur.m[y][x] && py + y >= 0) grid[py + y][px + x] = cur.id + 1;
    }
    var cleared = 0;
    for (var r = ROWS - 1; r >= 0; r--) {
      if (grid[r].every(function (v) { return v > 0; })) {
        grid.splice(r, 1);
        grid.unshift(new Array(COLS).fill(0));
        cleared++; r++;
      }
    }
    if (cleared) {
      lines += cleared;
      level = 1 + Math.floor(lines / 8);
      score += [0, 100, 300, 500, 800][cleared] * level;
      sfx('clear'); haptic(14);
    } else sfx('tap');
    spawn();
  }
  function begin() {
    gameBody.innerHTML =
      '<div class="canvas-wrap">' +
        '<canvas class="game-canvas" id="gCanvas"></canvas>' +
        '<div class="mini-actions">' +
          '<button type="button" class="mini-act" id="tLeft">' + ICONS.chevLeft + '</button>' +
          '<button type="button" class="mini-act" id="tRot">↻</button>' +
          '<button type="button" class="mini-act" id="tRight">' + ICONS.chevRight + '</button>' +
          '<button type="button" class="mini-act" id="tHold">Hold</button>' +
          '<button type="button" class="mini-act on" id="tDrop">⇓</button>' +
        '</div>' +
      '</div>';
    cv = $('#gCanvas');
    var sc = cv && setupCanvas(cv, W, H);
    if (!sc) return;
    ctx = sc.ctx;
    grid = []; for (var r = 0; r < ROWS; r++) grid.push(new Array(COLS).fill(0));
    score = 0; lines = 0; level = 1; ended = false; holdId = -1; nextId = rnd(SHAPES.length); dropT = 0;
    spawn();
    $('#tLeft').onclick = function () { if (!ended) move(-1, 0); };
    $('#tRight').onclick = function () { if (!ended) move(1, 0); };
    $('#tRot').onclick = function () { if (!ended) rotate(); };
    $('#tHold').onclick = hold;
    $('#tDrop').onclick = function () { if (!ended) hardDrop(); };
    var sx = 0, sy = 0, swDown = false, swPid = null;
    cv.addEventListener('pointerdown', function (e) {
      if (swDown) return;
      e.preventDefault();
      sx = e.clientX; sy = e.clientY; swDown = true;
      swPid = e.pointerId !== undefined ? e.pointerId : -1;
      try { if (e.pointerId !== undefined && cv.setPointerCapture) cv.setPointerCapture(e.pointerId); } catch (ignore) {}
    });
    cv.addEventListener('pointercancel', function (e) {
      if (swPid !== null && e.pointerId !== undefined && swPid !== -1 && e.pointerId !== swPid) return;
      swDown = false; swPid = null;
    });
    cv.addEventListener('pointerup', function (e) {
      if (!swDown) return;
      if (swPid !== null && e.pointerId !== undefined && swPid !== -1 && e.pointerId !== swPid) return;
      swDown = false; swPid = null;
      if (ended) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) < 16 && Math.abs(dy) < 16) rotate();
      else if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 1 : -1, 0);
      else if (dy > 32) hardDrop();
      else if (dy > 16) softDrop();
      else if (dy < -24) hold();
    });
    document.removeEventListener('keydown', kd); document.addEventListener('keydown', kd);
    stopFn = startLoop(function (dt) {
      if (ended) return false;
      var interval = Math.max(0.09, (TETRIS_SPEED === 'fast' ? 0.34 : 0.62) - (level - 1) * 0.05);
      dropT += dt;
      if (dropT >= interval) { dropT = 0; if (!move(0, 1)) lock(); }
      draw();
      return !ended;
    });
  }
  function drawMini(id, x0, y0) {
    if (id < 0) return;
    var m = SHAPES[id];
    ctx.fillStyle = COLS_C[id];
    for (var y = 0; y < m.length; y++) for (var x = 0; x < m[y].length; x++) {
      if (m[y][x]) ctx.fillRect(x0 + x * 14, y0 + y * 14, 13, 13);
    }
  }
  function draw() {
    var th = canvasTheme();
    ctx.fillStyle = th.bg;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = th.border;
    ctx.strokeRect(OX - 1, OY - 1, COLS * SZ + 2, ROWS * SZ + 2);
    for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) {
      var v = grid[r][c];
      if (v) { ctx.fillStyle = COLS_C[v - 1]; ctx.fillRect(OX + c * SZ, OY + r * SZ, SZ - 1, SZ - 1); }
    }
    if (cur) {
      var gy = ghostY();
      ctx.globalAlpha = 0.24;
      ctx.fillStyle = COLS_C[cur.id];
      for (var y = 0; y < cur.m.length; y++) for (var x = 0; x < cur.m[y].length; x++) {
        if (cur.m[y][x]) ctx.fillRect(OX + (px + x) * SZ, OY + (gy + y) * SZ, SZ - 1, SZ - 1);
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = COLS_C[cur.id];
      for (var y2 = 0; y2 < cur.m.length; y2++) for (var x2 = 0; x2 < cur.m[y2].length; x2++) {
        if (cur.m[y2][x2]) ctx.fillRect(OX + (px + x2) * SZ, OY + (py + y2) * SZ, SZ - 1, SZ - 1);
      }
    }
    ctx.fillStyle = th.muted; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'left';
    ctx.fillText('NEXT', 226, 26); drawMini(nextId, 226, 36);
    ctx.fillText('HOLD', 226, 108); drawMini(holdId, 226, 118);
    ctx.fillStyle = th.strong; ctx.font = 'bold 13px monospace';
    ctx.fillText('СЧЁТ', 226, 198); ctx.fillText(String(score), 226, 218);
    ctx.fillText('ЛИНИИ', 226, 250); ctx.fillText(String(lines), 226, 270);
    ctx.fillText('УР.', 226, 302); ctx.fillText(String(level), 226, 322);
  }
  lobby();
}

/* --- asteroids --- */
function startAsteroids() {
  var W = 360, H = 480, stopFn = null, ctx = null, cv = null;
  var sx, bullets, rocks, parts, score, lives, wave, fireT, invT, holding, ended;
  gameCleanup = function () { if (stopFn) stopFn(); };
  function lobby() {
    gameLobby('star', 'Астероиды', 'Зажимай палец для движения и автострельбы. Большие камни раскалываются на осколки.', 'Начать', begin);
  }
  function spawnWave(n) {
    for (var i = 0; i < n; i++) {
      var r = 18 + rnd(10);
      rocks.push({ x: r + rnd(W - r * 2), y: -20 - rnd(220), vx: (Math.random() - 0.5) * 70, vy: 55 + wave * 12 + rnd(45), r: r });
    }
  }
  function begin() {
    var sc = makeCanvas('зажми и веди — корабль стреляет сам', W, H);
    if (!sc) return;
    cv = sc.cv; ctx = sc.ctx;
    sx = W / 2; bullets = []; rocks = []; parts = []; score = 0; lives = 3; wave = 1; fireT = 0; invT = 1; holding = false; ended = false;
    spawnWave(5);
    function setX(e) {
      var r = cv.getBoundingClientRect();
      sx = Math.max(18, Math.min(W - 18, (e.clientX - r.left) * (W / r.width)));
    }
    var activePid = null;
    cv.addEventListener('pointerdown', function (e) {
      if (holding) return;
      e.preventDefault(); holding = true;
      activePid = e.pointerId !== undefined ? e.pointerId : -1;
      try { if (e.pointerId !== undefined && cv.setPointerCapture) cv.setPointerCapture(e.pointerId); } catch (ignore) {}
      setX(e);
    });
    cv.addEventListener('pointermove', function (e) {
      if (!holding) return;
      if (activePid !== null && e.pointerId !== undefined && activePid !== -1 && e.pointerId !== activePid) return;
      setX(e);
    });
    function releaseHold(e) {
      if (activePid !== null && e && e.pointerId !== undefined && activePid !== -1 && e.pointerId !== activePid) return;
      holding = false; activePid = null;
    }
    cv.addEventListener('pointerup', releaseHold);
    cv.addEventListener('pointercancel', releaseHold);
    stopFn = startLoop(function (dt) {
      if (ended) return false;
      fireT -= dt; invT = Math.max(0, invT - dt);
      if (holding && fireT <= 0) {
        bullets.push({ x: sx, y: H - 62, vy: -420 });
        fireT = 0.16; sfx('tap', 8);
      }
      for (var bi = bullets.length - 1; bi >= 0; bi--) {
        bullets[bi].y += bullets[bi].vy * dt;
        if (bullets[bi].y < -10) bullets.splice(bi, 1);
      }
      for (var ri = rocks.length - 1; ri >= 0; ri--) {
        var rk = rocks[ri];
        rk.x += rk.vx * dt; rk.y += rk.vy * dt;
        if (rk.x < rk.r) { rk.x = rk.r; rk.vx = Math.abs(rk.vx); }
        if (rk.x > W - rk.r) { rk.x = W - rk.r; rk.vx = -Math.abs(rk.vx); }
        if (rk.y > H + 30) { rk.y = -rk.r; rk.x = rk.r + rnd(W - rk.r * 2); }
        var hit = false;
        for (var bj = bullets.length - 1; bj >= 0; bj--) {
          if (Math.hypot(bullets[bj].x - rk.x, bullets[bj].y - rk.y) < rk.r + 5) {
            bullets.splice(bj, 1); hit = true; break;
          }
        }
        if (hit) {
          score += rk.r > 16 ? 15 : 25;
          for (var p = 0; p < 6; p++) parts.push({ x: rk.x, y: rk.y, vx: (Math.random() - 0.5) * 140, vy: (Math.random() - 0.5) * 140, life: 0.35 });
          if (rk.r > 16) {
            rocks.push({ x: rk.x - 10, y: rk.y, vx: -65, vy: rk.vy + 20, r: 12 });
            rocks.push({ x: rk.x + 10, y: rk.y, vx: 65, vy: rk.vy + 20, r: 12 });
          }
          rocks.splice(ri, 1); sfx('merge', 2); continue;
        }
        if (invT <= 0 && Math.hypot(sx - rk.x, (H - 50) - rk.y) < rk.r + 12) {
          lives--; invT = 1.6; rocks.splice(ri, 1); sfx('bad'); haptic(20);
          if (lives <= 0) {
            ended = true;
            gameFinish({
              icon: 'star', score: score, numScore: score, won: score >= 100, unit: 'очк',
              mode: 'волна ' + wave,
              rank: score >= 650 ? 'командир' : score >= 300 ? 'ас' : 'хорошо',
              stats: 'Волна: ' + wave,
              share: 'Астероиды: ' + score + ' очков (волна ' + wave + ')',
              again: begin
            });
            return false;
          }
        }
      }
      if (!rocks.length) { wave++; spawnWave(4 + wave); sfx('win'); }
      for (var k = parts.length - 1; k >= 0; k--) {
        parts[k].x += parts[k].vx * dt; parts[k].y += parts[k].vy * dt; parts[k].life -= dt;
        if (parts[k].life <= 0) parts.splice(k, 1);
      }
      draw();
      return true;
    });
  }
  function draw() {
    var th = canvasTheme();
    ctx.fillStyle = th.bg;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#94a3b8';
    rocks.forEach(function (rk) { ctx.beginPath(); ctx.arc(rk.x, rk.y, rk.r, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = th.border; ctx.stroke(); });
    ctx.fillStyle = th.light ? '#d97706' : '#facc15';
    bullets.forEach(function (b) { ctx.fillRect(b.x - 2, b.y - 6, 4, 12); });
    ctx.fillStyle = '#fb923c';
    parts.forEach(function (pt) { ctx.globalAlpha = Math.max(0, pt.life / 0.35); ctx.fillRect(pt.x - 2, pt.y - 2, 4, 4); });
    ctx.globalAlpha = invT > 0 && Math.floor(invT * 10) % 2 === 0 ? 0.35 : 1;
    ctx.fillStyle = th.accent;
    ctx.beginPath(); ctx.moveTo(sx, H - 64); ctx.lineTo(sx + 13, H - 36); ctx.lineTo(sx - 13, H - 36); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = th.strong; ctx.font = 'bold 13px monospace'; ctx.textAlign = 'left';
    ctx.fillText('Счёт: ' + score + '  Волна ' + wave, 12, 22);
    ctx.textAlign = 'right'; ctx.fillText('Жизни: ' + lives, W - 12, 22);
  }
  lobby();
}

/* --- invaders --- */
function startInvaders() {
  var W = 360, H = 480, stopFn = null, ctx = null, cv = null;
  var sx, enemies, bullets, eBullets, bunkers, ufo, dir, score, lives, wave, fireT, eFireT, holding, ended;
  gameCleanup = function () { if (stopFn) stopFn(); };
  function lobby() {
    gameLobby('flight', 'Захватчики', 'Защищай 3 бункера от волн врагов и сбивай бонусное НЛО.', 'Начать', begin);
  }
  function makeWave() {
    enemies = []; dir = 1;
    for (var r = 0; r < 4; r++) for (var c = 0; c < 7; c++) {
      enemies.push({ x: 38 + c * 42, y: 68 + r * 32, w: 26, h: 18, pts: (4 - r) * 10 });
    }
  }
  function begin() {
    var sc = makeCanvas('двигай и зажми для стрельбы', W, H);
    if (!sc) return;
    cv = sc.cv; ctx = sc.ctx;
    sx = W / 2; bullets = []; eBullets = []; ufo = null; score = 0; lives = 3; wave = 1; fireT = 0; eFireT = 1.2; holding = false; ended = false;
    bunkers = [62, 162, 262].map(function (bx) { return { x: bx, y: H - 96, hp: 5 }; });
    makeWave();
    function setX(e) {
      var r = cv.getBoundingClientRect();
      sx = Math.max(20, Math.min(W - 20, (e.clientX - r.left) * (W / r.width)));
    }
    var activePid = null;
    cv.addEventListener('pointerdown', function (e) {
      if (holding) return;
      e.preventDefault(); holding = true;
      activePid = e.pointerId !== undefined ? e.pointerId : -1;
      try { if (e.pointerId !== undefined && cv.setPointerCapture) cv.setPointerCapture(e.pointerId); } catch (ignore) {}
      setX(e);
    });
    cv.addEventListener('pointermove', function (e) {
      if (!holding) return;
      if (activePid !== null && e.pointerId !== undefined && activePid !== -1 && e.pointerId !== activePid) return;
      setX(e);
    });
    function releaseHold(e) {
      if (activePid !== null && e && e.pointerId !== undefined && activePid !== -1 && e.pointerId !== activePid) return;
      holding = false; activePid = null;
    }
    cv.addEventListener('pointerup', releaseHold);
    cv.addEventListener('pointercancel', releaseHold);
    stopFn = startLoop(function (dt) {
      if (ended) return false;
      fireT -= dt; eFireT -= dt;
      if (holding && fireT <= 0) { bullets.push({ x: sx, y: H - 48, vy: -390 }); fireT = 0.22; sfx('tap', 6); }
      var spd = (24 + wave * 8) * dt;
      var edge = false, minX = Infinity, maxR = -Infinity;
      enemies.forEach(function (en) {
        en.x += dir * spd;
        if (en.x < minX) minX = en.x;
        if (en.x + en.w > maxR) maxR = en.x + en.w;
        if ((dir < 0 && en.x < 10) || (dir > 0 && en.x + en.w > W - 10)) edge = true;
      });
      if (edge) {
        var fixX = minX < 10 ? 10 - minX : (maxR > W - 10 ? (W - 10) - maxR : 0);
        dir = -dir;
        enemies.forEach(function (en) { en.x += fixX; en.y += 14; if (en.y + en.h >= H - 62) ended = true; });
      }
      if (eFireT <= 0 && enemies.length) {
        var shooter = enemies[rnd(enemies.length)];
        eBullets.push({ x: shooter.x + shooter.w / 2, y: shooter.y + shooter.h, vy: 190 + wave * 15 });
        eFireT = Math.max(0.45, 1.3 - wave * 0.1);
      }
      if (!ufo && Math.random() < dt * 0.08) ufo = { x: -40, y: 36, vx: 90 };
      if (ufo) { ufo.x += ufo.vx * dt; if (ufo.x > W + 40) ufo = null; }
      for (var bi = bullets.length - 1; bi >= 0; bi--) {
        var b = bullets[bi]; b.y += b.vy * dt;
        if (ufo && b.x > ufo.x && b.x < ufo.x + 36 && b.y > ufo.y && b.y < ufo.y + 16) {
          score += 100; ufo = null; bullets.splice(bi, 1); sfx('clear'); continue;
        }
        var hit = false;
        for (var ei = enemies.length - 1; ei >= 0; ei--) {
          var en = enemies[ei];
          if (b.x > en.x && b.x < en.x + en.w && b.y > en.y && b.y < en.y + en.h) {
            score += en.pts; enemies.splice(ei, 1); hit = true; sfx('merge', 1); break;
          }
        }
        if (hit || b.y < 0) bullets.splice(bi, 1);
      }
      for (var ebi = eBullets.length - 1; ebi >= 0; ebi--) {
        var eb = eBullets[ebi]; eb.y += eb.vy * dt;
        var blocked = false;
        for (var bk = 0; bk < bunkers.length; bk++) {
          var sh = bunkers[bk];
          if (sh.hp > 0 && eb.x > sh.x && eb.x < sh.x + 38 && eb.y > sh.y && eb.y < sh.y + 18) {
            sh.hp--; blocked = true; break;
          }
        }
        if (blocked) { eBullets.splice(ebi, 1); continue; }
        if (Math.abs(eb.x - sx) < 16 && eb.y > H - 46 && eb.y < H - 24) {
          eBullets.splice(ebi, 1); lives--; sfx('bad'); haptic(20);
          if (lives <= 0) ended = true;
        } else if (eb.y > H + 10) eBullets.splice(ebi, 1);
      }
      if (!enemies.length) { wave++; makeWave(); sfx('win'); }
      draw();
      if (ended) {
        gameFinish({
          icon: 'flight', score: score, numScore: score, won: score >= 150, unit: 'очк',
          mode: 'волна ' + wave,
          rank: score >= 800 ? 'защитник' : score >= 400 ? 'отлично' : 'хорошо',
          stats: 'Волна: ' + wave,
          share: 'Захватчики: ' + score + ' очков',
          again: begin
        });
        return false;
      }
      return true;
    });
  }
  function draw() {
    var th = canvasTheme();
    ctx.fillStyle = th.bg;
    ctx.fillRect(0, 0, W, H);
    if (ufo) { ctx.fillStyle = '#f472b6'; ctx.fillRect(ufo.x, ufo.y, 36, 14); }
    enemies.forEach(function (en) {
      ctx.fillStyle = en.pts >= 30 ? '#c084fc' : en.pts >= 20 ? '#38bdf8' : '#a8e600';
      ctx.fillRect(en.x, en.y, en.w, en.h);
    });
    bunkers.forEach(function (sh) {
      if (sh.hp <= 0) return;
      ctx.globalAlpha = sh.hp / 5;
      ctx.fillStyle = '#22c55e'; ctx.fillRect(sh.x, sh.y, 38, 18);
    });
    ctx.globalAlpha = 1;
    ctx.fillStyle = th.light ? '#d97706' : '#facc15'; bullets.forEach(function (b) { ctx.fillRect(b.x - 2, b.y - 8, 4, 12); });
    ctx.fillStyle = '#f87171'; eBullets.forEach(function (b) { ctx.fillRect(b.x - 2, b.y, 4, 10); });
    ctx.fillStyle = th.accent; ctx.fillRect(sx - 16, H - 38, 32, 12); ctx.fillRect(sx - 5, H - 46, 10, 8);
    ctx.fillStyle = th.strong; ctx.font = 'bold 13px monospace'; ctx.textAlign = 'left';
    ctx.fillText('Счёт: ' + score + '  Волна ' + wave, 12, 22);
    ctx.textAlign = 'right'; ctx.fillText('Жизни: ' + lives, W - 12, 22);
  }
  lobby();
}

/* --- runner --- */
function startRunner() {
  var W = 360, H = 300, GROUND = 246, stopFn = null, ctx = null, cv = null;
  var py, vy, jumps, obs, score, spd, spawnT, ended, sy0 = 0;
  function jump() {
    if (ended) return;
    if (jumps < 2) { vy = jumps === 0 ? -385 : -330; jumps++; sfx('tap', jumps * 3); haptic(5); }
  }
  function fastFall() { if (!ended && py < GROUND) vy = Math.max(vy, 460); }
  function kd(e) { if (e.code === 'Space' || e.key === 'ArrowUp') { e.preventDefault(); jump(); } else if (e.key === 'ArrowDown') fastFall(); }
  gameCleanup = function () { if (stopFn) stopFn(); document.removeEventListener('keydown', kd); };
  function lobby() {
    gameLobby('route', 'Бегун', 'Двойной прыжок — тапни дважды. Свайп вниз — быстрое приземление.', 'Начать', begin);
  }
  function begin() {
    var sc = makeCanvas('тап — прыжок (×2) · свайп вниз — падение', W, H);
    if (!sc) return;
    cv = sc.cv; ctx = sc.ctx;
    py = GROUND; vy = 0; jumps = 0; obs = []; score = 0; spd = 215; spawnT = 0.35; ended = false;
    cv.addEventListener('pointerdown', function (e) { e.preventDefault(); sy0 = e.clientY; jump(); });
    cv.addEventListener('pointermove', function (e) { if (sy0 && e.clientY - sy0 > 34) { fastFall(); sy0 = 0; } });
    cv.addEventListener('pointerup', function () { sy0 = 0; });
    document.removeEventListener('keydown', kd); document.addEventListener('keydown', kd);
    stopFn = startLoop(function (dt) {
      if (ended) return false;
      vy += 1080 * dt; py += vy * dt;
      if (py >= GROUND) { py = GROUND; vy = 0; jumps = 0; }
      spd = Math.min(430, spd + dt * 6);
      spawnT -= dt;
      if (spawnT <= 0) {
        var air = score >= 6 && rnd(4) === 0;
        obs.push(air ? { x: W + 12, y: GROUND - 78, w: 30, h: 24 } : { x: W + 12, y: GROUND - (26 + rnd(20)), w: 18 + rnd(14), h: 46 });
        obs[obs.length - 1].h = air ? 24 : (GROUND - obs[obs.length - 1].y);
        spawnT = Math.max(0.65, 1.35 - score * 0.012);
      }
      for (var i = obs.length - 1; i >= 0; i--) {
        var o = obs[i]; o.x -= spd * dt;
        if (56 + 18 > o.x && 56 < o.x + o.w && py > o.y && py - 30 < o.y + o.h) ended = true;
        if (o.x + o.w < 0) { obs.splice(i, 1); score++; sfx('merge', Math.min(10, score % 10)); }
      }
      draw();
      if (ended) {
        gameFinish({
          icon: 'route', score: score, numScore: score, won: score >= 10, unit: 'блоков',
          rank: score >= 65 ? 'спринтер' : score >= 30 ? 'ловко' : 'хорошо',
          stats: 'Перепрыгнуто препятствий: ' + score,
          share: 'Бегун: ' + score + ' блоков',
          again: begin
        });
        return false;
      }
      return true;
    });
  }
  function draw() {
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--surface').trim() || '#12161f';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#334155'; ctx.fillRect(0, GROUND, W, H - GROUND);
    ctx.fillStyle = '#f87171';
    obs.forEach(function (o) { ctx.fillRect(o.x, o.y, o.w, o.h); });
    ctx.fillStyle = '#a8e600'; ctx.fillRect(52, py - 30, 24, 30);
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--strong').trim() || '#f8fafc'; ctx.font = 'bold 20px monospace'; ctx.textAlign = 'right';
    ctx.fillText(String(score), W - 16, 30);
  }
  lobby();
}

/* --- golf (5-hole mini-golf with pull-back slingshot) --- */
function startGolf() {
  var W = 360, H = 460, stopFn = null, ctx = null, cv = null;
  var HOLES = [
    { b: [180, 390], h: [180, 76], par: 2, walls: [] },
    { b: [70, 390], h: [290, 82], par: 3, walls: [[150, 180, 22, 180]] },
    { b: [180, 400], h: [180, 70], par: 3, walls: [[90, 220, 180, 20]] },
    { b: [60, 400], h: [300, 70], par: 4, walls: [[120, 270, 180, 18], [60, 140, 180, 18]] },
    { b: [180, 400], h: [180, 62], par: 4, walls: [[40, 290, 120, 18], [200, 290, 120, 18], [130, 160, 100, 18]] }
  ];
  var hi, ball, vx, vy, strokes, totalStrokes, drag, ended;
  gameCleanup = function () { if (stopFn) stopFn(); };
  function lobby() {
    gameLobby('flag', 'Гольф', '5 лунок. Потяни мяч назад как рогатку и отпусти для удара.', 'Начать', begin);
  }
  function loadHole(i) {
    hi = i;
    var h = HOLES[hi];
    ball = { x: h.b[0], y: h.b[1], r: 10 };
    vx = 0; vy = 0; strokes = 0; drag = null;
  }
  function begin() {
    var sc = makeCanvas('тяни мяч назад как рогатку', W, H);
    if (!sc) return;
    cv = sc.cv; ctx = sc.ctx;
    totalStrokes = 0; ended = false; loadHole(0);
    function pt(e) {
      var r = cv.getBoundingClientRect();
      return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) };
    }
    var dragPid = null;
    cv.addEventListener('pointerdown', function (e) {
      if (drag || ended || Math.hypot(vx, vy) > 12) return;
      e.preventDefault();
      drag = pt(e);
      dragPid = e.pointerId !== undefined ? e.pointerId : -1;
      try { if (e.pointerId !== undefined && cv.setPointerCapture) cv.setPointerCapture(e.pointerId); } catch (ignore) {}
    });
    cv.addEventListener('pointermove', function (e) {
      if (!drag) return;
      if (dragPid !== null && e.pointerId !== undefined && dragPid !== -1 && e.pointerId !== dragPid) return;
      drag.cur = pt(e);
    });
    cv.addEventListener('pointercancel', function (e) {
      if (dragPid !== null && e.pointerId !== undefined && dragPid !== -1 && e.pointerId !== dragPid) return;
      drag = null; dragPid = null;
    });
    cv.addEventListener('pointerup', function (e) {
      if (!drag) return;
      if (dragPid !== null && e.pointerId !== undefined && dragPid !== -1 && e.pointerId !== dragPid) return;
      var end = pt(e);
      var dx = drag.x - end.x, dy = drag.y - end.y;
      drag = null; dragPid = null;
      var len = Math.hypot(dx, dy);
      if (len < 10) return;
      var p = Math.min(540, len * 4.2);
      vx = (dx / len) * p; vy = (dy / len) * p;
      strokes++; totalStrokes++; sfx('tap', 4);
    });
    stopFn = startLoop(function (dt) {
      if (ended) return false;
      var h = HOLES[hi];
      var sub = 4, sdt = dt / sub, fric = Math.pow(0.24, sdt);
      for (var si = 0; si < sub; si++) {
        ball.x += vx * sdt; ball.y += vy * sdt;
        vx *= fric; vy *= fric;
        if (ball.x < 16 + ball.r) { ball.x = 16 + ball.r; vx = Math.abs(vx) * 0.8; }
        if (ball.x > W - 16 - ball.r) { ball.x = W - 16 - ball.r; vx = -Math.abs(vx) * 0.8; }
        if (ball.y < 36 + ball.r) { ball.y = 36 + ball.r; vy = Math.abs(vy) * 0.8; }
        if (ball.y > H - 16 - ball.r) { ball.y = H - 16 - ball.r; vy = -Math.abs(vy) * 0.8; }
        h.walls.forEach(function (w) {
          var cx = Math.max(w[0], Math.min(w[0] + w[2], ball.x));
          var cy = Math.max(w[1], Math.min(w[1] + w[3], ball.y));
          var dx = ball.x - cx, dy = ball.y - cy, d = Math.hypot(dx, dy);
          if (d < ball.r) {
            if (d > 0.01) {
              var nx = dx / d, ny = dy / d;
              ball.x = cx + nx * ball.r; ball.y = cy + ny * ball.r;
              var vn = vx * nx + vy * ny;
              if (vn < 0) { vx -= 1.8 * vn * nx; vy -= 1.8 * vn * ny; }
            } else {
              var dL = ball.x - w[0], dR = (w[0] + w[2]) - ball.x;
              var dT = ball.y - w[1], dB = (w[1] + w[3]) - ball.y;
              var m = Math.min(dL, dR, dT, dB);
              if (m === dL) { ball.x = w[0] - ball.r; vx = -Math.abs(vx) * 0.8; }
              else if (m === dR) { ball.x = w[0] + w[2] + ball.r; vx = Math.abs(vx) * 0.8; }
              else if (m === dT) { ball.y = w[1] - ball.r; vy = -Math.abs(vy) * 0.8; }
              else { ball.y = w[1] + w[3] + ball.r; vy = Math.abs(vy) * 0.8; }
            }
          }
        });
      }
      if (Math.hypot(vx, vy) < 8) { vx = 0; vy = 0; }
      if (Math.hypot(ball.x - h.h[0], ball.y - h.h[1]) < 18 && Math.hypot(vx, vy) < 280) {
        sfx('clear'); haptic(14);
        if (hi + 1 < HOLES.length) loadHole(hi + 1);
        else {
          ended = true;
          gameFinish({
            icon: 'flag', score: totalStrokes, numScore: totalStrokes, won: true, unit: 'ударов',
            rank: totalStrokes <= 14 ? 'профи' : totalStrokes <= 20 ? 'чётко' : 'финиш',
            stats: '5 лунок пройдено (пар 16)',
            share: 'Гольф: ' + totalStrokes + ' ударов на 5 лунках',
            again: begin
          });
          return false;
        }
      }
      draw();
      return true;
    });
  }
  function draw() {
    var h = HOLES[hi];
    ctx.fillStyle = '#14532d'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#a8e600'; ctx.lineWidth = 4; ctx.strokeRect(14, 34, W - 28, H - 48);
    ctx.fillStyle = '#0b0e14'; ctx.beginPath(); ctx.arc(h.h[0], h.h[1], 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(h.h[0] - 1, h.h[1] - 32, 3, 32);
    ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.moveTo(h.h[0] + 2, h.h[1] - 32); ctx.lineTo(h.h[0] + 20, h.h[1] - 24); ctx.lineTo(h.h[0] + 2, h.h[1] - 16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#94a3b8';
    h.walls.forEach(function (w) { ctx.fillRect(w[0], w[1], w[2], w[3]); });
    if (drag && drag.cur) {
      var dx = drag.x - drag.cur.x, dy = drag.y - drag.cur.y;
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3; ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(ball.x, ball.y); ctx.lineTo(ball.x + dx * 0.9, ball.y + dy * 0.9); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 13px monospace'; ctx.textAlign = 'left';
    ctx.fillText('Лунка ' + (hi + 1) + '/5 (пар ' + h.par + ')', 14, 22);
    ctx.textAlign = 'right'; ctx.fillText('Удары: ' + strokes + ' (' + totalStrokes + ')', W - 14, 22);
  }
  lobby();
}

/* --- basketball (swipe-up shoot, moving hoop after 3 streak, SWISH x2) --- */
function startBasketball() {
  var W = 360, H = 480, stopFn = null, ctx = null, cv = null;
  var hoopX, hoopDir, ball, score, streak, left, drag0, ended, scoredThis;
  gameCleanup = function () { if (stopFn) stopFn(); };
  function lobby() {
    gameLobby('circle', 'Баскетбол', 'Свайпай вверх, чтобы забросить мяч. Чистый бросок даёт ×2! 45 секунд.', 'Начать', begin);
  }
  function resetBall() { ball = { x: W / 2, y: H - 64, vx: 0, vy: 0, flying: false, r: 18 }; scoredThis = false; }
  function begin() {
    var sc = makeCanvas('свайп вверх для броска', W, H);
    if (!sc) return;
    cv = sc.cv; ctx = sc.ctx;
    hoopX = W / 2; hoopDir = 1; score = 0; streak = 0; left = 45; ended = false; drag0 = null; resetBall();
    function pt(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) }; }
    var dragPid = null;
    cv.addEventListener('pointerdown', function (e) {
      if (drag0 || ball.flying || ended) return;
      e.preventDefault();
      drag0 = pt(e);
      dragPid = e.pointerId !== undefined ? e.pointerId : -1;
      try { if (e.pointerId !== undefined && cv.setPointerCapture) cv.setPointerCapture(e.pointerId); } catch (ignore) {}
    });
    cv.addEventListener('pointercancel', function (e) {
      if (dragPid !== null && e.pointerId !== undefined && dragPid !== -1 && e.pointerId !== dragPid) return;
      drag0 = null; dragPid = null;
    });
    cv.addEventListener('pointerup', function (e) {
      if (!drag0 || ball.flying || ended) return;
      if (dragPid !== null && e.pointerId !== undefined && dragPid !== -1 && e.pointerId !== dragPid) return;
      var end = pt(e), dx = end.x - drag0.x, dy = end.y - drag0.y;
      drag0 = null; dragPid = null;
      if (dy > -24) return;
      var mag = Math.min(260, Math.abs(dy));
      ball.vx = dx * 2.1;
      ball.vy = -440 - mag * 1.45;
      ball.flying = true; sfx('tap', 3);
    });
    stopFn = startLoop(function (dt) {
      if (ended) return false;
      left -= dt;
      if (streak >= 3) {
        hoopX += hoopDir * (58 + Math.min(80, streak * 6)) * dt;
        if (hoopX < 80) { hoopX = 80; hoopDir = 1; }
        if (hoopX > W - 80) { hoopX = W - 80; hoopDir = -1; }
      }
      if (ball.flying) {
        ball.vy += 880 * dt;
        ball.x += ball.vx * dt; ball.y += ball.vy * dt;
        ball.r = Math.max(12, 18 - Math.max(0, (H - 64 - ball.y) / 60));
        if (!scoredThis && ball.vy > 0 && ball.y >= 134 && ball.y <= 156 && Math.abs(ball.x - hoopX) < 30) {
          scoredThis = true;
          var swish = Math.abs(ball.x - hoopX) < 12;
          streak++;
          score += swish ? 4 : 2;
          sfx(swish ? 'clear' : 'good'); haptic(12);
        }
        if (ball.y > H + 40) {
          if (!scoredThis) streak = 0;
          resetBall();
        }
      }
      draw();
      if (left <= 0) {
        ended = true;
        gameFinish({
          icon: 'circle', score: score, numScore: score, won: score >= 8, unit: 'очк',
          rank: score >= 30 ? 'снайпер' : score >= 18 ? 'отлично' : 'хорошо',
          stats: 'За 45 секунд',
          share: 'Баскетбол: ' + score + ' очков',
          again: begin
        });
        return false;
      }
      return true;
    });
  }
  function draw() {
    var th = canvasTheme();
    ctx.fillStyle = th.bg;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 4; ctx.strokeRect(hoopX - 42, 74, 84, 62);
    ctx.strokeStyle = '#f97316'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(hoopX - 30, 144); ctx.lineTo(hoopX + 30, 144); ctx.stroke();
    ctx.fillStyle = '#fb923c'; ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#0b0e14'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = th.strong; ctx.font = 'bold 14px monospace'; ctx.textAlign = 'left';
    ctx.fillText('Счёт: ' + score + (streak >= 2 ? ' (×' + streak + ')' : ''), 12, 24);
    ctx.textAlign = 'right'; ctx.fillText(Math.max(0, left).toFixed(1) + ' с', W - 12, 24);
  }
  lobby();
}

/* --- darts (double/triple rings + bullseye 50/25) --- */
function startDarts() {
  var W = 360, H = 440, CX = W / 2, CY = 216, R = 140, stopFn = null, ctx = null, cv = null;
  var t, thrown, score, pins, ended;
  gameCleanup = function () { if (stopFn) stopFn(); };
  function lobby() {
    gameLobby('aim', 'Дартс', 'Настоящая мишень: яблочко 50/25, кольца ×2 и ×3. 9 дротиков.', 'Начать', begin);
  }
  function begin() {
    if (stopFn) { stopFn(); stopFn = null; }
    var sc = makeCanvas('тапни в момент пересечения центра', W, H);
    if (!sc) return;
    cv = sc.cv; ctx = sc.ctx;
    t = 0; thrown = 0; score = 0; pins = []; ended = false;
    cv.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      if (ended) return;
      var ax = CX + Math.sin(t * 2.15) * 112;
      var ay = CY + Math.sin(t * 3.1 + 0.7) * 102;
      var d = Math.hypot(ax - CX, ay - CY);
      var pts = 0;
      if (d <= 12) pts = 50;
      else if (d <= 26) pts = 25;
      else if (d <= R) {
        var ang = Math.atan2(ay - CY, ax - CX);
        var sector = (Math.floor(((ang + Math.PI * 2 + Math.PI / 20) % (Math.PI * 2)) / (Math.PI / 10)) % 20) + 1;
        pts = sector;
        if (d >= 78 && d <= 92) pts = sector * 3;
        else if (d >= 122 && d <= R) pts = sector * 2;
      }
      score += pts; thrown++; pins.push({ x: ax, y: ay, p: pts });
      sfx(pts >= 40 ? 'clear' : pts > 0 ? 'good' : 'bad'); haptic(8);
      if (thrown >= 9) {
        ended = true;
        if (stopFn) { stopFn(); stopFn = null; }
        gameFinish({
          icon: 'aim', score: score, numScore: score, won: score >= 120, unit: 'очк',
          rank: score >= 320 ? 'чемпион' : score >= 200 ? 'меткий' : 'хорошо',
          stats: '9 дротиков · среднее ' + Math.round(score / 9),
          share: 'Дартс: ' + score + ' очков за 9 дротиков',
          again: begin
        });
      }
    });
    stopFn = startLoop(function (dt) {
      t += dt; draw();
      return !ended;
    });
  }
  function draw() {
    var th = canvasTheme();
    ctx.fillStyle = th.bg;
    ctx.fillRect(0, 0, W, H);
    ctx.beginPath(); ctx.arc(CX, CY, R, 0, Math.PI * 2); ctx.fillStyle = '#1e293b'; ctx.fill();
    ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(CX, CY, 130, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(CX, CY, 85, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#22c55e'; ctx.beginPath(); ctx.arc(CX, CY, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(CX, CY, 12, 0, Math.PI * 2); ctx.fill();
    pins.forEach(function (pn) {
      ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(pn.x, pn.y, 4, 0, Math.PI * 2); ctx.fill();
    });
    var ax = CX + Math.sin(t * 2.15) * 112;
    var ay = CY + Math.sin(t * 3.1 + 0.7) * 102;
    ctx.strokeStyle = '#a8e600'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(ax, ay, 12, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ax - 16, ay); ctx.lineTo(ax + 16, ay); ctx.moveTo(ax, ay - 16); ctx.lineTo(ax, ay + 16); ctx.stroke();
    ctx.fillStyle = th.strong; ctx.font = 'bold 14px monospace'; ctx.textAlign = 'left';
    ctx.fillText('Счёт: ' + score, 14, 24);
    ctx.textAlign = 'right'; ctx.fillText('Дротик ' + Math.min(9, thrown + 1) + '/9', W - 14, 24);
  }
  lobby();
}

/* --- rhythm (4 lanes, notes synth, PERFECT/GOOD/MISS) --- */
var RHYTHM_BPM = 115;
function startRhythm() {
  var W = 340, H = 420, HIT_Y = 356, stopFn = null, ctx = null, cv = null;
  var notes, score, combo, left, spawnT, feedback, ended;
  var FREQS = [261.6, 329.6, 392.0, 523.2];
  gameCleanup = function () { if (stopFn) stopFn(); };
  function lobby() {
    gameLobby('music', 'В ритм', 'Жми по 4 дорожкам, когда блок пересекает линию. 30 секунд.', 'Начать', begin, {
      modes: [{ id: 95, label: 'Спокойно' }, { id: 115, label: 'Норма' }, { id: 140, label: 'Быстро' }],
      current: RHYTHM_BPM,
      onMode: function (m) { RHYTHM_BPM = m; }
    });
  }
  function hitLane(lane) {
    if (ended) return;
    var bestIdx = -1, bestD = 999;
    for (var i = 0; i < notes.length; i++) {
      if (notes[i].lane !== lane) continue;
      var d = Math.abs(notes[i].y - HIT_Y);
      if (d < bestD) { bestD = d; bestIdx = i; }
    }
    if (bestIdx >= 0 && bestD <= 42) {
      notes.splice(bestIdx, 1);
      combo++;
      if (bestD <= 18) { score += 3; feedback = { txt: 'PERFECT', c: canvasTheme().accent, t: 0.45 }; }
      else { score += 1; feedback = { txt: 'GOOD', c: '#38bdf8', t: 0.4 }; }
      if (settings.sound) { try { ensureAudio(); tone(FREQS[lane], 0, 0.14, 'triangle', 0.08); } catch (e) {} }
      haptic(6);
    } else {
      combo = 0; feedback = { txt: 'MISS', c: '#f87171', t: 0.35 }; sfx('bad');
    }
  }
  function begin() {
    var sc = makeCanvas('тапай по 4 дорожкам на линии', W, H);
    if (!sc) return;
    cv = sc.cv; ctx = sc.ctx;
    notes = []; score = 0; combo = 0; left = 30; spawnT = 0.2; feedback = null; ended = false;
    cv.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      var r = cv.getBoundingClientRect();
      var lane = Math.max(0, Math.min(3, Math.floor(((e.clientX - r.left) / r.width) * 4)));
      hitLane(lane);
    });
    var beatSec = 60 / RHYTHM_BPM;
    var spd = 210 + (RHYTHM_BPM - 95) * 2.2;
    stopFn = startLoop(function (dt) {
      if (ended) return false;
      left -= dt; spawnT -= dt;
      if (spawnT <= 0) {
        notes.push({ lane: rnd(4), y: 20 });
        spawnT = beatSec * (rnd(3) === 0 ? 0.5 : 1);
      }
      for (var i = notes.length - 1; i >= 0; i--) {
        notes[i].y += spd * dt;
        if (notes[i].y > H + 12) { notes.splice(i, 1); combo = 0; feedback = { txt: 'MISS', c: '#f87171', t: 0.3 }; }
      }
      if (feedback) { feedback.t -= dt; if (feedback.t <= 0) feedback = null; }
      draw();
      if (left <= 0) {
        ended = true;
        gameFinish({
          icon: 'music', score: score, numScore: score, won: score >= 12, unit: 'очк',
          mode: RHYTHM_BPM + ' bpm',
          rank: score >= 38 ? 'маэстро' : score >= 22 ? 'в такт' : 'разминка',
          stats: 'Темп: ' + RHYTHM_BPM + ' BPM',
          share: 'В ритм (' + RHYTHM_BPM + '): ' + score + ' очков',
          again: begin
        });
        return false;
      }
      return true;
    });
  }
  function draw() {
    var th = canvasTheme();
    ctx.fillStyle = th.bg;
    ctx.fillRect(0, 0, W, H);
    var lw = W / 4;
    for (var l = 0; l < 4; l++) {
      ctx.strokeStyle = th.border;
      ctx.strokeRect(l * lw, 0, lw, H);
      ctx.save(); ctx.globalAlpha = 0.14; ctx.fillStyle = th.accent;
      ctx.fillRect(l * lw + 2, HIT_Y - 14, lw - 4, 28);
      ctx.restore();
    }
    ctx.fillStyle = th.accent;
    notes.forEach(function (n) { ctx.fillRect(n.lane * lw + 8, n.y - 12, lw - 16, 24); });
    if (feedback) {
      ctx.fillStyle = feedback.c; ctx.font = 'bold 18px monospace'; ctx.textAlign = 'center';
      ctx.fillText(feedback.txt, W / 2, 190);
    }
    ctx.fillStyle = th.strong; ctx.font = 'bold 13px monospace'; ctx.textAlign = 'left';
    ctx.fillText('Счёт: ' + score + '  ×' + combo, 12, 22);
    ctx.textAlign = 'right'; ctx.fillText(Math.max(0, left).toFixed(1) + ' с', W - 12, 22);
  }
  lobby();
}

/* --- penalty (dt-safe aim + 5-kick shootout) --- */
function startPenalty() {
  var stopFn = null, t = 0, kicks = 0, goals = 0, ended = false, msg = '';
  gameCleanup = function () { if (stopFn) stopFn(); };
  function lobby() {
    gameLobby('aim', 'Пенальти', 'Серия из 5 ударов: лови момент, когда прицел уходит от вратаря.', 'Начать', begin);
  }
  function begin() {
    if (stopFn) { stopFn(); stopFn = null; }
    t = 0; kicks = 0; goals = 0; ended = false; msg = '';
    render();
    stopFn = startLoop(function (dt) {
      t += dt;
      var aim = $('#pnAim');
      if (aim) aim.style.left = (50 + Math.sin(t * 3.1) * 44) + '%';
      return !ended;
    });
  }
  function shoot() {
    if (ended) return;
    var ax = 50 + Math.sin(t * 3.1) * 44;
    var keeper = 20 + rnd(60);
    kicks++;
    if (Math.abs(ax - keeper) > 15) { goals++; msg = 'ГОЛ!'; sfx('good'); haptic(10); }
    else { msg = 'СЕЙВ!'; sfx('bad'); haptic(16); }
    if (kicks >= 5) {
      ended = true;
      if (stopFn) { stopFn(); stopFn = null; }
      gameFinish({
        icon: 'aim', score: goals, numScore: goals, won: goals >= 3, unit: 'из 5',
        rank: goals === 5 ? 'бомбардир' : goals >= 3 ? 'победа' : 'мимо',
        stats: 'Забито ' + goals + ' из 5 пенальти',
        share: 'Пенальти: ' + goals + ' из 5',
        again: begin
      });
      return;
    }
    render();
  }
  function render() {
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Голы: <b>' + goals + '</b></span><span>Удар ' + Math.min(5, kicks + 1) + '/5</span></div>' +
        '<div style="position:relative;height:68px;width:100%;max-width:320px;margin:12px auto;border:2px solid var(--border-strong);border-radius:10px;background:var(--surface)">' +
          '<div id="pnAim" style="position:absolute;left:' + (50 + Math.sin(t * 3.1) * 44) + '%;top:14px;width:12px;height:40px;margin-left:-6px;border-radius:6px;background:var(--accent)"></div>' +
        '</div>' +
        '<div class="aim-hint">' + escHtml(msg || 'бей, когда бегунок ближе к углу ворот') + '</div>' +
        '<button type="button" class="g-btn" id="pnKick">Удар</button>' +
      '</div>';
    var b = $('#pnKick'); if (b) b.onclick = shoot;
  }
  lobby();
}

/* --- bowling (dt-safe aim + real 10-frame strike/spare scoring) --- */
function startBowling() {
  var stopFn = null, t = 0, rolls = [], frame = 1, ballInFrame = 1, pinsLeft = 10, f10r1 = -1, ended = false, msg = '';
  gameCleanup = function () { if (stopFn) stopFn(); };
  function lobby() {
    gameLobby('circle', 'Боулинг', '10 фреймов со страйками и спэрами! Жми «Бросок» ближе к центру.', 'Начать', begin);
  }
  function calcScore() {
    var sum = 0, idx = 0;
    for (var f = 0; f < 10 && idx < rolls.length; f++) {
      if (rolls[idx] === 10) {
        sum += 10 + (rolls[idx + 1] || 0) + (rolls[idx + 2] || 0);
        idx += 1;
      } else if ((rolls[idx] || 0) + (rolls[idx + 1] || 0) === 10) {
        sum += 10 + (rolls[idx + 2] || 0);
        idx += 2;
      } else {
        sum += (rolls[idx] || 0) + (rolls[idx + 1] || 0);
        idx += 2;
      }
    }
    return sum;
  }
  function throwBall() {
    if (ended) return;
    var off = Math.abs(Math.sin(t * 2.8));
    var knocked = off < 0.14 ? pinsLeft : Math.max(0, Math.round((1 - off) * pinsLeft));
    rolls.push(knocked);
    if (frame < 10) {
      if (ballInFrame === 1 && knocked === 10) {
        msg = 'STRIKE!'; sfx('clear'); haptic(14);
        frame++; pinsLeft = 10;
      } else if (ballInFrame === 1) {
        msg = 'Сбито: ' + knocked; sfx('tap', 3);
        pinsLeft -= knocked; ballInFrame = 2;
      } else {
        msg = knocked === pinsLeft ? 'SPARE!' : 'Сбито: ' + knocked;
        sfx(knocked === pinsLeft ? 'good' : 'tap');
        frame++; ballInFrame = 1; pinsLeft = 10;
      }
    } else {
      if (ballInFrame === 1) {
        f10r1 = knocked;
        if (knocked === 10) { msg = 'STRIKE!'; sfx('clear'); haptic(14); pinsLeft = 10; ballInFrame = 2; }
        else { msg = 'Сбито: ' + knocked; sfx('tap', 3); pinsLeft -= knocked; ballInFrame = 2; }
      } else if (ballInFrame === 2) {
        if (f10r1 === 10) {
          msg = knocked === 10 ? 'STRIKE!' : 'Сбито: ' + knocked;
          sfx(knocked === 10 ? 'clear' : 'tap', 3);
          pinsLeft = knocked === 10 ? 10 : pinsLeft - knocked;
          ballInFrame = 3;
        } else if (knocked === pinsLeft) {
          msg = 'SPARE!'; sfx('good'); pinsLeft = 10; ballInFrame = 3;
        } else {
          msg = 'Сбито: ' + knocked; sfx('tap'); frame = 11;
        }
      } else {
        msg = knocked === 10 ? 'STRIKE!' : 'Сбито: ' + knocked;
        sfx(knocked === 10 ? 'clear' : 'tap');
        frame = 11;
      }
    }
    if (frame > 10) {
      ended = true;
      if (stopFn) { stopFn(); stopFn = null; }
      var total = calcScore();
      gameFinish({
        icon: 'circle', score: total, numScore: total, won: total >= 80, unit: 'очк',
        rank: total >= 180 ? 'мастер страйков' : total >= 120 ? 'отлично' : 'хорошо',
        stats: '10 фреймов сыграно',
        share: 'Боулинг: ' + total + ' очков',
        again: begin
      });
      return;
    }
    render();
  }
  function begin() {
    if (stopFn) { stopFn(); stopFn = null; }
    t = 0; rolls = []; frame = 1; ballInFrame = 1; pinsLeft = 10; f10r1 = -1; ended = false; msg = '';
    render();
    stopFn = startLoop(function (dt) {
      t += dt;
      var aim = $('#bwAim');
      if (aim) aim.style.left = (50 + Math.sin(t * 2.8) * 44) + '%';
      return !ended;
    });
  }
  function render() {
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Счёт: <b>' + calcScore() + '</b></span><span>Фрейм ' + Math.min(10, frame) + '/10 · кегли: ' + pinsLeft + '</span></div>' +
        '<div style="position:relative;height:44px;width:100%;max-width:320px;margin:16px auto;border:2px solid var(--border-strong);border-radius:10px;background:var(--surface)">' +
          '<div style="position:absolute;left:44%;width:12%;top:0;bottom:0;background:color-mix(in srgb, var(--accent) 26%, transparent)"></div>' +
          '<div id="bwAim" style="position:absolute;left:' + (50 + Math.sin(t * 2.8) * 44) + '%;top:6px;width:10px;height:30px;margin-left:-5px;border-radius:5px;background:var(--accent)"></div>' +
        '</div>' +
        '<div class="aim-hint">' + escHtml(msg || 'поймай центр дорожки для страйка') + '</div>' +
        '<button type="button" class="g-btn" id="bwThrow">Бросок</button>' +
      '</div>';
    var b = $('#bwThrow'); if (b) b.onclick = throwBall;
  }
  lobby();
}



/* =====================================================================
   UPGRADED BOARD AI, CLASSIC PUZZLES, WORD BANKS & CARD GAMES
   ===================================================================== */

/* --- snake (full swipe + D-pad + walls/wrap + golden bonus apple) --- */
var SNAKE_WRAP = false;
function startSnake() {
  var N = 14, bag = timerBag(), snake = [], dir = [1, 0], nextDir = [1, 0], food = null, bonus = null, bonusT = 0, score = 0, ended = false, stopStick = null;
  function setDir(dx, dy) {
    if (dx !== -dir[0] || dy !== -dir[1]) nextDir = [dx, dy];
  }
  function kd(e) {
    if (e.key === 'ArrowUp') setDir(0, -1);
    else if (e.key === 'ArrowDown') setDir(0, 1);
    else if (e.key === 'ArrowLeft') setDir(-1, 0);
    else if (e.key === 'ArrowRight') setDir(1, 0);
  }
  function cleanup() { bag.clear(); document.removeEventListener('keydown', kd); if (stopStick) { stopStick(); stopStick = null; } }
  gameCleanup = cleanup;
  function lobby() {
    gameLobby('route', 'Змейка', 'Собирай яблоки и золотой бонус (+3). Свайпы или джойстик.', 'Начать', begin, {
      modes: [{ id: 'walls', label: 'Со стенами' }, { id: 'wrap', label: 'Без стен' }],
      current: SNAKE_WRAP ? 'wrap' : 'walls',
      onMode: function (m) { SNAKE_WRAP = m === 'wrap'; }
    });
  }
  function emptyCell() {
    var occ = {};
    snake.forEach(function (s) { occ[s[0] + ',' + s[1]] = 1; });
    if (food) occ[food[0] + ',' + food[1]] = 1;
    if (bonus) occ[bonus[0] + ',' + bonus[1]] = 1;
    var free = [];
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) if (!occ[x + ',' + y]) free.push([x, y]);
    return free.length ? free[rnd(free.length)] : null;
  }
  function begin() {
    cleanup(); snake = [[6, 7], [5, 7], [4, 7]]; dir = [1, 0]; nextDir = [1, 0]; score = 0; ended = false; bonus = null; bonusT = 0;
    food = emptyCell();
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Очки: <b id="snScore">0</b></span><span>' + (SNAKE_WRAP ? 'без стен' : 'стены') + '</span></div>' +
        '<div class="board-grid" id="snGrid" style="grid-template-columns:repeat(' + N + ',1fr);gap:1px;touch-action:none"></div>' +
        makeStickHtml('snStick') +
      '</div>';
    stopStick = mountStick($('#snStick'), function (dx, dy) { setDir(dx, dy); }, { repeatMs: 0 });
    var g = $('#snGrid'), st = null;
    g.addEventListener('pointerdown', function (e) {
      if (st) return;
      e.preventDefault();
      st = { x: e.clientX, y: e.clientY, pid: e.pointerId !== undefined ? e.pointerId : -1 };
      try { if (e.pointerId !== undefined && g.setPointerCapture) g.setPointerCapture(e.pointerId); } catch (ignore) {}
    });
    g.addEventListener('pointercancel', function (e) {
      if (st && e.pointerId !== undefined && st.pid !== -1 && e.pointerId !== st.pid) return;
      st = null;
    });
    g.addEventListener('pointerup', function (e) {
      if (!st) return;
      if (e.pointerId !== undefined && st.pid !== -1 && e.pointerId !== st.pid) return;
      var dx = e.clientX - st.x, dy = e.clientY - st.y; st = null;
      if (Math.abs(dx) < 16 && Math.abs(dy) < 16) return;
      if (Math.abs(dx) > Math.abs(dy)) setDir(dx > 0 ? 1 : -1, 0); else setDir(0, dy > 0 ? 1 : -1);
    });
    document.removeEventListener('keydown', kd); document.addEventListener('keydown', kd);
    render();
    bag.every(step, 155);
  }
  function step() {
    if (ended) return;
    dir = nextDir;
    var hx = snake[0][0] + dir[0], hy = snake[0][1] + dir[1];
    if (SNAKE_WRAP) { hx = (hx + N) % N; hy = (hy + N) % N; }
    else if (hx < 0 || hy < 0 || hx >= N || hy >= N) { return over(); }
    var hitBonus = bonus && hx === bonus[0] && hy === bonus[1];
    var hitFood = food && hx === food[0] && hy === food[1];
    var willGrow = hitBonus || hitFood;
    var bodyChk = willGrow ? snake : snake.slice(0, -1);
    if (bodyChk.some(function (s) { return s[0] === hx && s[1] === hy; })) return over();
    snake.unshift([hx, hy]);
    if (hitBonus) {
      score += 3; bonus = null; sfx('clear'); haptic(12);
    } else {
      if (bonus) { bonusT--; if (bonusT <= 0) bonus = null; }
      if (hitFood) {
        score++; food = emptyCell(); sfx('merge', Math.min(10, score % 10)); haptic(6);
        if (!food) { return over(true); }
        if (!bonus && score % 5 === 0) { bonus = emptyCell(); bonusT = 26; }
      } else {
        snake.pop();
      }
    }
    var sc = $('#snScore'); if (sc) sc.textContent = String(score);
    render();
  }
  function over(boardFull) {
    ended = true; cleanup();
    gameFinish({
      icon: 'route', score: score, numScore: score, won: boardFull || score >= 8, unit: 'еды',
      mode: SNAKE_WRAP ? 'без стен' : 'стены',
      rank: score >= 30 ? 'анаконда' : score >= 15 ? 'уверенно' : 'хорошо',
      stats: 'Длина змейки: ' + snake.length,
      share: 'Змейка (' + (SNAKE_WRAP ? 'без стен' : 'стены') + '): ' + score,
      again: begin
    });
  }
  function render() {
    var g = $('#snGrid'); if (!g) return;
    var map = {};
    snake.forEach(function (s, i) { map[s[0] + ',' + s[1]] = i === 0 ? 'head' : 'body'; });
    var html = '';
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
      var k = x + ',' + y, bg = 'var(--surface)', rad = '2px';
      if (map[k] === 'head') { bg = 'var(--accent)'; rad = '4px'; }
      else if (map[k] === 'body') bg = 'color-mix(in srgb, var(--accent) 68%, var(--surface))';
      else if (food && food[0] === x && food[1] === y) { bg = '#ef4444'; rad = '50%'; }
      else if (bonus && bonus[0] === x && bonus[1] === y) { bg = '#facc15'; rad = '50%'; }
      html += '<div style="aspect-ratio:1;background:' + bg + ';border-radius:' + rad + ';pointer-events:none"></div>';
    }
    g.innerHTML = html;
  }
  lobby();
}

/* --- mastermind (DPR sharp + numbered pegs + tap-any-slot) --- */
var MM_COLORS = ['#ef4444','#3b82f6','#22c55e','#facc15','#c084fc','#fb923c'];
var MM_LEN = 4;
function startMastermind() {
  var secret = [], rows = [], guess = [], tries = 0, maxTries = 8, ended = false;
  gameCleanup = function () {};
  function lobby() {
    gameLobby('key', 'Кодовый замок', 'Угадай секретный код с цифрами. Закрашенная точка — точное место, контурная — есть в коде.', 'Начать', begin, {
      modes: [{ id: 4, label: '4 позиции' }, { id: 5, label: '5 позиций' }],
      current: MM_LEN,
      onMode: function (m) { MM_LEN = m; }
    });
  }
  function begin() {
    secret = []; rows = []; guess = new Array(MM_LEN).fill(0); tries = 0; maxTries = MM_LEN === 5 ? 10 : 8; ended = false;
    for (var i = 0; i < MM_LEN; i++) secret.push(rnd(MM_COLORS.length));
    render();
  }
  function dot(c, sz) {
    return '<span style="display:inline-grid;place-items:center;width:' + sz + 'px;height:' + sz + 'px;border-radius:50%;background:' + MM_COLORS[c] + ';color:#0b0e14;font-family:var(--mono);font-size:12px;font-weight:700">' + (c + 1) + '</span>';
  }
  function submit() {
    if (ended) return;
    var sc = secret.slice(), gc = guess.slice(), exact = 0, near = 0;
    for (var i = 0; i < MM_LEN; i++) if (gc[i] === sc[i]) { exact++; sc[i] = -1; gc[i] = -2; }
    for (var j = 0; j < MM_LEN; j++) {
      if (gc[j] < 0) continue;
      var k = sc.indexOf(gc[j]);
      if (k >= 0) { near++; sc[k] = -1; }
    }
    tries++;
    rows.push({ g: guess.slice(), exact: exact, near: near });
    if (exact === MM_LEN) {
      ended = true;
      gameFinish({
        icon: 'key', score: tries, numScore: tries, won: true, unit: 'поп',
        mode: MM_LEN + ' поз.',
        rank: tries <= 4 ? 'взломщик' : tries <= 6 ? 'кодоруб' : 'угадано',
        stats: 'Код: ' + secret.map(function (x) { return dot(x, 22); }).join(' '),
        share: 'Кодовый замок: взломал за ' + tries + ' попыток',
        again: begin
      });
      return;
    }
    if (tries >= maxTries) {
      ended = true;
      gameFinish({
        icon: 'key', score: '—', numScore: 0, won: false,
        mode: MM_LEN + ' поз.',
        rank: 'замок не поддался',
        stats: 'Код был: ' + secret.map(function (x) { return dot(x, 22); }).join(' '),
        share: 'Кодовый замок: не хватило попыток',
        again: begin
      });
      return;
    }
    sfx('tap', 3); render();
  }
  function render() {
    var histHtml = rows.map(function (r) {
      var pegs = '';
      for (var i = 0; i < r.exact; i++) pegs += '<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:var(--accent);margin:1px"></span>';
      for (var j = 0; j < r.near; j++) pegs += '<span style="display:inline-block;width:10px;height:10px;border-radius:50%;border:2px solid var(--strong);margin:1px"></span>';
      return '<div style="display:flex;align-items:center;justify-content:space-between;padding:4px 8px;border:1px solid var(--border);border-radius:8px;background:var(--surface)">' +
        '<span style="display:flex;gap:6px">' + r.g.map(function (x) { return dot(x, 26); }).join('') + '</span>' +
        '<span>' + (pegs || '—') + '</span></div>';
    }).join('');
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Попытка ' + (tries + 1) + '/' + maxTries + '</span><span>тапни кружок для смены цвета</span></div>' +
        '<div style="display:flex;flex-direction:column;gap:5px;width:100%;max-width:320px;margin:0 auto">' + histHtml + '</div>' +
        '<div style="display:flex;justify-content:center;gap:10px;margin:12px 0">' + guess.map(function (c, i) {
          return '<button type="button" data-slot="' + i + '" style="width:46px;height:46px;border-radius:50%;border:2px solid var(--strong);background:' + MM_COLORS[c] + ';color:#0b0e14;font-family:var(--mono);font-size:16px;font-weight:700;cursor:pointer">' + (c + 1) + '</button>';
        }).join('') + '</div>' +
        '<button type="button" class="g-btn" id="mmCheck">Проверить</button>' +
      '</div>';
    $$('[data-slot]', gameBody).forEach(function (b) {
      b.onclick = function () {
        var i = parseInt(b.dataset.slot, 10);
        guess[i] = (guess[i] + 1) % MM_COLORS.length;
        sfx('tap', guess[i]); render();
      };
    });
    $('#mmCheck').onclick = submit;
  }
  lobby();
}

/* --- ttt (minimax AI via MonoCore.ticTacToeBestMove) --- */
var TTT_DIFF = 1;
function startTtt() {
  var b = [], over = false;
  gameCleanup = function () {};
  function lobby() {
    gameLobby('ttt', 'Крестики-нолики', 'Ты играешь крестиками против минимакс-ИИ.', 'Начать', begin, {
      modes: [{ id: 0.35, label: 'Легко' }, { id: 0.75, label: 'Норма' }, { id: 1, label: 'Непобедимый' }],
      current: TTT_DIFF,
      onMode: function (m) { TTT_DIFF = m; }
    });
  }
  function winOf(s) {
    var L = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    for (var i = 0; i < L.length; i++) {
      var a = L[i];
      if (s[a[0]] && s[a[0]] === s[a[1]] && s[a[1]] === s[a[2]]) return s[a[0]];
    }
    return '';
  }
  function begin() { b = ['', '', '', '', '', '', '', '', '']; over = false; render(); }
  function endCheck() {
    var w = winOf(b);
    if (!w && b.indexOf('') >= 0) return false;
    over = true;
    var won = w === 'X', lost = w === 'O';
    var modeTxt = TTT_DIFF === 1 ? 'мастер' : TTT_DIFF === 0.75 ? 'норма' : 'легко';
    gameFinish({
      icon: 'ttt', score: won ? '×' : lost ? '○' : '=', numScore: won ? 1 : 0, won: won,
      mode: modeTxt,
      rank: won ? 'победа' : lost ? 'поражение' : 'ничья',
      stats: won ? 'Отличная тактика!' : lost ? 'ИИ перехитрил.' : 'Равная партия.',
      share: 'Крестики-нолики (' + modeTxt + '): ' + (won ? 'победа' : lost ? 'поражение' : 'ничья'),
      again: begin
    });
    return true;
  }
  function play(i) {
    if (over || b[i]) return;
    b[i] = 'X'; sfx('tap', 3);
    if (endCheck()) return;
    var ai = MonoCore.ticTacToeBestMove(b, 'O', 'X', TTT_DIFF);
    if (ai >= 0) b[ai] = 'O';
    if (!endCheck()) render();
  }
  function render() {
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="board-grid" style="grid-template-columns:repeat(3,1fr);max-width:270px;gap:8px">' +
          b.map(function (v, i) {
            return '<button type="button" class="board-cell" data-i="' + i + '" style="font-size:38px;color:' + (v === 'X' ? 'var(--accent)' : 'var(--strong)') + '">' + (v === 'X' ? '×' : v === 'O' ? '○' : '') + '</button>';
          }).join('') +
        '</div>' +
      '</div>';
    $$('.board-cell', gameBody).forEach(function (el) {
      el.onclick = function () { play(parseInt(el.dataset.i, 10)); };
    });
  }
  lobby();
}

/* --- connect (alpha-beta minimax via MonoCore.connect4BestMove) --- */
var C4_DEPTH = 3;
function startConnect() {
  var R = 6, C = 7, b = [], over = false, last = -1;
  gameCleanup = function () {};
  function lobby() {
    gameLobby('circle', 'Четыре в ряд', 'Собери 4 диска по линии раньше альфа-бета ИИ.', 'Начать', begin, {
      modes: [{ id: 2, label: 'Легко' }, { id: 3, label: 'Норма' }, { id: 4, label: 'Сложно' }],
      current: C4_DEPTH,
      onMode: function (m) { C4_DEPTH = m; }
    });
  }
  function dropRow(col) { for (var r = R - 1; r >= 0; r--) if (!b[r * C + col]) return r; return -1; }
  function hasWin(m) {
    var ds = [[0,1],[1,0],[1,1],[1,-1]];
    for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) if (b[r * C + c] === m) {
      for (var d = 0; d < 4; d++) {
        var ok = true;
        for (var k = 1; k < 4; k++) {
          var nr = r + ds[d][0] * k, nc = c + ds[d][1] * k;
          if (nr < 0 || nc < 0 || nr >= R || nc >= C || b[nr * C + nc] !== m) { ok = false; break; }
        }
        if (ok) return true;
      }
    }
    return false;
  }
  function begin() { b = new Array(R * C).fill(0); over = false; last = -1; render(); }
  function finish(won) {
    over = true;
    var modeTxt = C4_DEPTH >= 4 ? 'сложно' : C4_DEPTH === 3 ? 'норма' : 'легко';
    gameFinish({
      icon: 'circle', score: won === true ? '×' : won === false ? '○' : '=', numScore: won === true ? 1 : 0, won: won === true,
      mode: modeTxt,
      rank: won === true ? 'победа' : won === false ? 'поражение' : 'ничья',
      stats: won === true ? 'Четыре в ряд!' : won === false ? 'ИИ оказался хитрее' : 'Поле заполнено',
      share: 'Четыре в ряд (' + modeTxt + '): ' + (won === true ? 'победа' : won === false ? 'поражение' : 'ничья'),
      again: begin
    });
  }
  function tap(col) {
    if (over) return;
    var r = dropRow(col); if (r < 0) return;
    b[r * C + col] = 1; last = r * C + col; sfx('tap', 3);
    if (hasWin(1)) return finish(true);
    if (b.indexOf(0) < 0) return finish(null);
    var aiCol = MonoCore.connect4BestMove(b, R, C, 2, 1, C4_DEPTH);
    if (aiCol >= 0) {
      var ar = dropRow(aiCol);
      if (ar >= 0) { b[ar * C + aiCol] = 2; last = ar * C + aiCol; }
    }
    if (hasWin(2)) return finish(false);
    if (b.indexOf(0) < 0) return finish(null);
    render();
  }
  function render() {
    var html = '';
    for (var i = 0; i < R * C; i++) {
      var v = b[i];
      var inner = v === 1 ? '<span style="width:74%;height:74%;border-radius:50%;background:var(--accent)"></span>'
        : v === 2 ? '<span style="width:74%;height:74%;border-radius:50%;background:var(--danger)"></span>' : '';
      html += '<button type="button" class="board-cell' + (i === last ? ' last-mv' : '') + '" data-c="' + (i % C) + '">' + inner + '</button>';
    }
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Ты — лайм</span><span>ИИ — красный</span></div>' +
        '<div class="board-grid" style="grid-template-columns:repeat(7,1fr);gap:3px">' + html + '</div>' +
      '</div>';
    $$('.board-cell', gameBody).forEach(function (el) {
      el.onclick = function () { tap(parseInt(el.dataset.c, 10)); };
    });
  }
  lobby();
}

/* --- reversi (positional + alpha-beta via MonoCore.reversiBestMove) --- */
var REV_DEPTH = 1;
function startReversi() {
  var b = [], over = false, last = -1, bag = timerBag(), busy = false;
  var DIRS = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
  gameCleanup = bag.clear;
  function lobby() {
    gameLobby('reversi', 'Реверси', 'Переворачивай диски соперника. Точки показывают доступные ходы.', 'Начать', begin, {
      modes: [{ id: 1, label: 'Норма' }, { id: 3, label: 'Сложно' }],
      current: REV_DEPTH,
      onMode: function (m) { REV_DEPTH = m; }
    });
  }
  function flips(idx, mark) {
    if (b[idx]) return [];
    var opp = mark === 1 ? 2 : 1, r0 = Math.floor(idx / 8), c0 = idx % 8, all = [];
    DIRS.forEach(function (d) {
      var r = r0 + d[0], c = c0 + d[1], line = [];
      while (r >= 0 && r < 8 && c >= 0 && c < 8 && b[r * 8 + c] === opp) { line.push(r * 8 + c); r += d[0]; c += d[1]; }
      if (line.length && r >= 0 && r < 8 && c >= 0 && c < 8 && b[r * 8 + c] === mark) all = all.concat(line);
    });
    return all;
  }
  function movesOf(mark) {
    var out = [];
    for (var i = 0; i < 64; i++) if (!b[i] && flips(i, mark).length) out.push(i);
    return out;
  }
  function begin() {
    bag.clear(); busy = false;
    b = new Array(64).fill(0); over = false; last = -1;
    b[27] = 2; b[28] = 1; b[35] = 1; b[36] = 2;
    render();
  }
  function checkEnd() {
    if (movesOf(1).length || movesOf(2).length) return false;
    over = true;
    var s1 = b.filter(function (v) { return v === 1; }).length;
    var s2 = b.filter(function (v) { return v === 2; }).length;
    var won = s1 > s2;
    gameFinish({
      icon: 'reversi', score: s1 + ':' + s2, numScore: won ? 1 : 0, won: won,
      mode: REV_DEPTH >= 3 ? 'сложно' : 'норма',
      rank: won ? 'победа' : s1 === s2 ? 'ничья' : 'поражение',
      stats: 'Твои диски: ' + s1 + ' · ИИ: ' + s2,
      share: 'Реверси: ' + s1 + ':' + s2,
      again: begin
    });
    return true;
  }
  function aiTurn() {
    var mv = MonoCore.reversiBestMove(b, 2, 1, REV_DEPTH);
    if (mv >= 0) {
      var fl = flips(mv, 2);
      b[mv] = 2; fl.forEach(function (k) { b[k] = 2; }); last = mv;
    }
    if (!movesOf(1).length && movesOf(2).length) {
      render();
      bag.after(function () { if (!over) aiTurn(); }, 200);
      return;
    }
    busy = false;
    if (!checkEnd()) render();
  }
  function tap(i) {
    if (over || busy) return;
    var fl = flips(i, 1); if (!fl.length) return;
    b[i] = 1; fl.forEach(function (k) { b[k] = 1; }); last = i; sfx('tap', 4);
    if (checkEnd()) return;
    busy = true;
    render();
    bag.after(function () { if (!over) aiTurn(); }, 180);
  }
  function render() {
    var s1 = b.filter(function (v) { return v === 1; }).length;
    var s2 = b.filter(function (v) { return v === 2; }).length;
    var hints = {};
    movesOf(1).forEach(function (m) { hints[m] = 1; });
    var html = b.map(function (v, i) {
      var inner = v === 1 ? '<span style="width:74%;height:74%;border-radius:50%;background:var(--accent)"></span>'
        : v === 2 ? '<span style="width:74%;height:74%;border-radius:50%;background:var(--strong)"></span>'
        : hints[i] ? '<span class="rev-hint"></span>' : '';
      return '<button type="button" class="board-cell' + (i === last ? ' last-mv' : '') + '" data-i="' + i + '">' + inner + '</button>';
    }).join('');
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Ты: <b>' + s1 + '</b></span><span>ИИ: <b>' + s2 + '</b></span></div>' +
        '<div class="board-grid" style="grid-template-columns:repeat(8,1fr);gap:2px">' + html + '</div>' +
      '</div>';
    $$('.board-cell', gameBody).forEach(function (el) {
      el.onclick = function () { tap(parseInt(el.dataset.i, 10)); };
    });
  }
  lobby();
}

/* --- merge (2048 with Undo + Endless past 2048 + live Best) --- */
function startMerge() {
  var grid = [], score = 0, undo = null, won2048 = false, endless = false, ended = false;
  var bestNow = (loadGameProgress().merge || {}).best || 0;
  function kd(e) {
    if (e.key === 'ArrowLeft') move('l');
    else if (e.key === 'ArrowRight') move('r');
    else if (e.key === 'ArrowUp') move('u');
    else if (e.key === 'ArrowDown') move('d');
  }
  gameCleanup = function () { document.removeEventListener('keydown', kd); };
  function lobby() {
    gameLobby('merge', '2048', 'Складывай одинаковые плитки. Есть отмена хода и продолжение после 2048.', 'Начать', begin);
  }
  function addTile() {
    var e = [];
    for (var i = 0; i < 16; i++) if (!grid[i]) e.push(i);
    if (!e.length) return;
    grid[e[rnd(e.length)]] = rnd(10) === 0 ? 4 : 2;
  }
  function slideRow(r) {
    var a = r.filter(function (v) { return v > 0; });
    var gain = 0;
    for (var i = 0; i < a.length - 1; i++) {
      if (a[i] === a[i + 1]) { a[i] *= 2; gain += a[i]; a.splice(i + 1, 1); }
    }
    while (a.length < 4) a.push(0);
    return { row: a, gain: gain };
  }
  function canMove() {
    if (grid.indexOf(0) >= 0) return true;
    for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) {
      var v = grid[r * 4 + c];
      if ((c < 3 && grid[r * 4 + c + 1] === v) || (r < 3 && grid[(r + 1) * 4 + c] === v)) return true;
    }
    return false;
  }
  function move(dir) {
    if (ended) return;
    var prev = grid.slice(), prevScore = score, gain = 0;
    var next = grid.slice();
    for (var i = 0; i < 4; i++) {
      var line = [];
      for (var j = 0; j < 4; j++) {
        var idx = dir === 'l' ? i * 4 + j : dir === 'r' ? i * 4 + (3 - j) : dir === 'u' ? j * 4 + i : (3 - j) * 4 + i;
        line.push(grid[idx]);
      }
      var res = slideRow(line);
      gain += res.gain;
      for (var k = 0; k < 4; k++) {
        var idx2 = dir === 'l' ? i * 4 + k : dir === 'r' ? i * 4 + (3 - k) : dir === 'u' ? k * 4 + i : (3 - k) * 4 + i;
        next[idx2] = res.row[k];
      }
    }
    if (next.join(',') === prev.join(',')) return;
    undo = { g: prev, s: prevScore };
    grid = next; score += gain;
    if (score > bestNow) bestNow = score;
    addTile();
    sfx(gain > 0 ? 'merge' : 'tap', gain > 0 ? 4 : 0); haptic(gain > 0 ? 8 : 3);
    if (!won2048 && grid.indexOf(2048) >= 0) { won2048 = true; sfx('win'); }
    if (!canMove()) {
      ended = true;
      var mx = Math.max.apply(null, grid);
      gameFinish({
        icon: 'merge', score: score, numScore: score, won: mx >= 512, unit: 'очк',
        rank: mx >= 2048 ? '2048!' : mx >= 1024 ? 'почти 2048' : 'хорошо',
        stats: 'Макс. плитка: ' + mx,
        share: '2048: ' + score + ' очков (плитка ' + mx + ')',
        again: begin
      });
      return;
    }
    render();
  }
  function begin() {
    grid = new Array(16).fill(0); score = 0; undo = null; won2048 = false; endless = false; ended = false;
    bestNow = (loadGameProgress().merge || {}).best || 0;
    addTile(); addTile();
    document.removeEventListener('keydown', kd); document.addEventListener('keydown', kd);
    render();
  }
  function render() {
    var cols = { 2: '#e2e8f0', 4: '#fde68a', 8: '#fdba74', 16: '#fb923c', 32: '#f87171', 64: '#ef4444', 128: '#facc15', 256: '#a8e600', 512: '#2dd4bf', 1024: '#38bdf8', 2048: '#c084fc' };
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Счёт: <b>' + score + '</b></span><span>Рекорд: <b>' + bestNow + '</b></span></div>' +
        '<div class="board-grid" id="mgGrid" style="grid-template-columns:repeat(4,1fr);gap:6px;touch-action:none">' +
          grid.map(function (v) {
            return '<div style="aspect-ratio:1;display:grid;place-items:center;border-radius:8px;font-family:var(--mono);font-weight:700;font-size:' + (v >= 1024 ? 18 : 22) + 'px;background:' + (v ? (cols[v] || '#a8e600') : 'var(--surface-2)') + ';color:' + (v ? '#0b0e14' : 'transparent') + '">' + (v || '.') + '</div>';
          }).join('') +
        '</div>' +
        '<div class="mini-actions">' +
          '<button type="button" class="mini-act" id="mgUndo"' + (undo ? '' : ' disabled') + '>Отмена</button>' +
          '<button type="button" class="mini-act" id="mgNew">Заново</button>' +
        '</div>' +
      '</div>';
    var g = $('#mgGrid'), st = null;
    g.addEventListener('pointerdown', function (e) {
      if (st) return;
      e.preventDefault();
      st = { x: e.clientX, y: e.clientY, pid: e.pointerId !== undefined ? e.pointerId : -1 };
      try { if (e.pointerId !== undefined && g.setPointerCapture) g.setPointerCapture(e.pointerId); } catch (ignore) {}
    });
    g.addEventListener('pointercancel', function (e) {
      if (st && e.pointerId !== undefined && st.pid !== -1 && e.pointerId !== st.pid) return;
      st = null;
    });
    g.addEventListener('pointerup', function (e) {
      if (!st) return;
      if (e.pointerId !== undefined && st.pid !== -1 && e.pointerId !== st.pid) return;
      var dx = e.clientX - st.x, dy = e.clientY - st.y; st = null;
      if (Math.abs(dx) < 18 && Math.abs(dy) < 18) return;
      if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 'r' : 'l');
      else move(dy > 0 ? 'd' : 'u');
    });
    var u = $('#mgUndo'); if (u) u.onclick = function () { if (undo) { grid = undo.g; score = undo.s; undo = null; render(); } };
    var nw = $('#mgNew'); if (nw) nw.onclick = begin;
  }
  lobby();
}

/* --- mines (first-tap 3x3 safe zone + chord-click + 900ms reveal) --- */
var MINES_SIZE = 6;
function startMines() {
  var N = MINES_SIZE, MINES = 6, bag = timerBag(), board = [], revealed = [], flagged = [], flagMode = false, first = true, begun = 0, ended = false;
  gameCleanup = bag.clear;
  function lobby() {
    gameLobby('flag', 'Сапёр', 'Безопасный первый клик 3×3 и авто-открытие по числу (аккорд).', 'Начать', begin, {
      modes: [{ id: 6, label: '6×6' }, { id: 8, label: '8×8' }, { id: 10, label: '10×10' }],
      current: MINES_SIZE,
      onMode: function (m) { MINES_SIZE = m; }
    });
  }
  function begin() {
    bag.clear(); N = MINES_SIZE; MINES = N === 6 ? 6 : N === 8 ? 11 : 18;
    board = new Array(N * N).fill(0); revealed = new Array(N * N).fill(false); flagged = new Array(N * N).fill(false);
    flagMode = false; first = true; begun = Date.now(); ended = false;
    render();
    bag.every(function () { var t = $('#mnTime'); if (t && !ended) t.textContent = ((Date.now() - begun) / 1000).toFixed(1) + ' с'; }, 100);
  }
  function neighbors(i) {
    var x = i % N, y = Math.floor(i / N), out = [];
    for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      var nx = x + dx, ny = y + dy;
      if (nx >= 0 && ny >= 0 && nx < N && ny < N) out.push(ny * N + nx);
    }
    return out;
  }
  function placeMines(safe) {
    var forbid = {}; forbid[safe] = 1;
    neighbors(safe).forEach(function (k) { forbid[k] = 1; });
    var placed = 0;
    while (placed < MINES) {
      var p = rnd(N * N);
      if (!forbid[p] && board[p] !== -1) { board[p] = -1; placed++; }
    }
    for (var i = 0; i < N * N; i++) {
      if (board[i] === -1) continue;
      board[i] = neighbors(i).filter(function (k) { return board[k] === -1; }).length;
    }
  }
  function flood(i) {
    var q = [i];
    while (q.length) {
      var cur = q.pop();
      if (revealed[cur] || flagged[cur]) continue;
      revealed[cur] = true;
      if (board[cur] === 0) neighbors(cur).forEach(function (k) { if (!revealed[k]) q.push(k); });
    }
  }
  function checkWin() {
    var op = revealed.filter(Boolean).length;
    if (op === N * N - MINES) {
      ended = true; bag.clear();
      var ms = Date.now() - begun;
      var sec = parseFloat((ms / 1000).toFixed(1));
      gameFinish({
        icon: 'flag', score: sec.toFixed(1), numScore: sec, won: true, unit: 'с',
        mode: N + '×' + N,
        rank: sec < 25 ? 'сапёр-ас' : sec < 55 ? 'разминировано' : 'победа',
        stats: 'Все ' + (N * N - MINES) + ' безопасных клеток открыты',
        share: 'Сапёр ' + N + '×' + N + ': ' + sec.toFixed(1) + ' с',
        again: begin
      });
      return true;
    }
    return false;
  }
  function hitMine() {
    ended = true; bag.clear(); sfx('bad'); haptic(30);
    for (var i = 0; i < N * N; i++) if (board[i] === -1) revealed[i] = true;
    var opened = revealed.filter(function (r, idx) { return r && board[idx] !== -1; }).length;
    var ms = Date.now() - begun;
    render();
    bag.after(function () {
      gameFinish({
        icon: 'flag', score: opened, numScore: 0, won: false, unit: 'клеток',
        mode: N + '×' + N,
        rank: 'подорвался',
        stats: 'Сапёр ' + N + '×' + N + ' · время: ' + (ms / 1000).toFixed(1) + ' с',
        share: 'Сапёр ' + N + '×' + N + ': открыл ' + opened,
        again: begin
      });
    }, 900);
  }
  function tap(i) {
    if (ended) return;
    if (flagMode && !revealed[i]) { flagged[i] = !flagged[i]; sfx('tap'); render(); return; }
    if (revealed[i]) {
      // Chord-click: if adjacent flags match number, open remaining neighbors
      if (board[i] > 0) {
        var ns = neighbors(i);
        var fc = ns.filter(function (k) { return flagged[k]; }).length;
        if (fc === board[i]) {
          for (var j = 0; j < ns.length; j++) {
            var k = ns[j];
            if (!flagged[k] && !revealed[k]) {
              if (board[k] === -1) { hitMine(); return; }
              flood(k);
            }
          }
          if (!checkWin()) render();
        }
      }
      return;
    }
    if (flagged[i]) return;
    if (first) { first = false; placeMines(i); }
    if (board[i] === -1) { hitMine(); return; }
    flood(i); sfx('tap', 2);
    if (!checkWin()) render();
  }
  function render() {
    var flCnt = flagged.filter(Boolean).length;
    var html = '';
    for (var i = 0; i < N * N; i++) {
      var cls = 'mine-cell';
      var txt = '';
      if (revealed[i]) {
        cls += ' open';
        if (board[i] === -1) { cls += ' mine'; txt = '×'; }
        else if (board[i] > 0) txt = String(board[i]);
      } else if (flagged[i]) {
        cls += ' flag'; txt = '!';
      }
      html += '<button type="button" class="' + cls + '" data-i="' + i + '">' + txt + '</button>';
    }
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Мины: <b>' + (MINES - flCnt) + '</b></span><span id="mnTime">' + ((Date.now() - begun) / 1000).toFixed(1) + ' с</span></div>' +
        '<div class="board-grid" style="grid-template-columns:repeat(' + N + ',1fr);gap:2px">' + html + '</div>' +
        '<div class="mini-actions"><button type="button" class="mini-act' + (flagMode ? ' on' : '') + '" id="mnFlag">' + (flagMode ? 'Режим: ФЛАГ' : 'Режим: КОПАТЬ') + '</button></div>' +
      '</div>';
    $$('.mine-cell', gameBody).forEach(function (el) {
      el.onclick = function () { tap(parseInt(el.dataset.i, 10)); };
    });
    $('#mnFlag').onclick = function () { flagMode = !flagMode; render(); };
  }
  lobby();
}

/* --- sudoku (4x4/6x6/9x9 + Pencil Notes + Same-Num Highlight + Undo + Hint) --- */
var SUDOKU_SIZE = 9;
function startSudoku() {
  var N = 9, bw = 3, bh = 3, base = [], sol = [], vals = [], fixed = [], notes = [], sel = 0, pencil = false, undo = [], mistakes = 0, begun = 0, ended = false;
  gameCleanup = function () {};
  function lobby() {
    gameLobby('grid', 'Судоку', 'Заметки (карандаш), подсветка одинаковых цифр, отмена и подсказка.', 'Начать', begin, {
      modes: [{ id: 4, label: '4×4' }, { id: 6, label: '6×6' }, { id: 9, label: '9×9' }],
      current: SUDOKU_SIZE,
      onMode: function (m) { SUDOKU_SIZE = m; }
    });
  }
  function makeSolved(sz) {
    if (sz === 4) return [[1,2,3,4],[3,4,1,2],[2,1,4,3],[4,3,2,1]];
    if (sz === 6) return [[1,2,3,4,5,6],[4,5,6,1,2,3],[2,3,1,5,6,4],[5,6,4,2,3,1],[3,1,2,6,4,5],[6,4,5,3,1,2]];
    return [[5,3,4,6,7,8,9,1,2],[6,7,2,1,9,5,3,4,8],[1,9,8,3,4,2,5,6,7],[8,5,9,7,6,1,4,2,3],[4,2,6,8,5,3,7,9,1],[7,1,3,9,2,4,8,5,6],[9,6,1,5,3,7,2,8,4],[2,8,7,4,1,9,6,3,5],[3,4,5,2,8,6,1,7,9]];
  }
  function permuteBoard(src, sz, bw2, bh2) {
    var digits = []; for (var i = 1; i <= sz; i++) digits.push(i);
    shuffleArr(digits);
    var bands = [];
    for (var br = 0; br < sz; br += bh2) {
      var rowsB = src.slice(br, br + bh2);
      shuffleArr(rowsB);
      bands.push(rowsB);
    }
    shuffleArr(bands);
    var rows = [];
    bands.forEach(function (b) { rows = rows.concat(b); });
    var colOrder = [];
    var stacks = [];
    for (var bc = 0; bc < sz; bc += bw2) {
      var colsS = [];
      for (var c = 0; c < bw2; c++) colsS.push(bc + c);
      shuffleArr(colsS);
      stacks.push(colsS);
    }
    shuffleArr(stacks);
    stacks.forEach(function (s) { colOrder = colOrder.concat(s); });
    return rows.map(function (row) { return colOrder.map(function (ci) { return digits[row[ci] - 1]; }); });
  }
  function countSolutions(arr, sz, bw2, bh2, limit) {
    var rm = new Array(sz).fill(0), cm = new Array(sz).fill(0), bm = new Array(sz).fill(0);
    var boxesPerRow = sz / bw2;
    var full = ((1 << (sz + 1)) - 2);
    var work = arr.slice();
    for (var i = 0; i < sz * sz; i++) {
      var v = work[i]; if (!v) continue;
      var r = Math.floor(i / sz), c = i % sz, bi = Math.floor(r / bh2) * boxesPerRow + Math.floor(c / bw2);
      var bit = 1 << v;
      rm[r] |= bit; cm[c] |= bit; bm[bi] |= bit;
    }
    var count = 0;
    function dfs() {
      var bestI = -1, bestMask = 0, bestCnt = sz + 1;
      for (var k = 0; k < sz * sz; k++) {
        if (work[k]) continue;
        var rk = Math.floor(k / sz), ck = k % sz, bk = Math.floor(rk / bh2) * boxesPerRow + Math.floor(ck / bw2);
        var avail = full & ~(rm[rk] | cm[ck] | bm[bk]);
        if (!avail) return;
        var cnt = 0, tmp = avail;
        while (tmp) { tmp &= tmp - 1; cnt++; }
        if (cnt < bestCnt) { bestCnt = cnt; bestI = k; bestMask = avail; if (cnt === 1) break; }
      }
      if (bestI < 0) { count++; return; }
      var r0 = Math.floor(bestI / sz), c0 = bestI % sz, b0 = Math.floor(r0 / bh2) * boxesPerRow + Math.floor(c0 / bw2);
      for (var d = 1; d <= sz; d++) {
        var m = 1 << d;
        if (!(bestMask & m)) continue;
        work[bestI] = d; rm[r0] |= m; cm[c0] |= m; bm[b0] |= m;
        dfs();
        work[bestI] = 0; rm[r0] ^= m; cm[c0] ^= m; bm[b0] ^= m;
        if (count >= limit) return;
      }
    }
    dfs();
    return count;
  }
  function begin() {
    N = SUDOKU_SIZE; bw = N === 4 ? 2 : 3; bh = N === 9 ? 3 : 2;
    sol = permuteBoard(makeSolved(N), N, bw, bh).reduce(function (a, r) { return a.concat(r); }, []);
    vals = sol.slice(); fixed = new Array(N * N).fill(true); notes = []; for (var i = 0; i < N * N; i++) notes.push({});
    var holes = N === 4 ? 6 : N === 6 ? 14 : 38;
    var idxs = shuffleArr(Array.from({ length: N * N }, function (_, k) { return k; }));
    var removed = 0, firstHole = 0;
    for (var h = 0; h < idxs.length && removed < holes; h++) {
      var pos = idxs[h], saved = vals[pos];
      vals[pos] = 0;
      if (countSolutions(vals, N, bw, bh, 2) === 1) {
        fixed[pos] = false;
        if (removed === 0) firstHole = pos;
        removed++;
      } else {
        vals[pos] = saved;
      }
    }
    base = vals.slice(); sel = firstHole; pencil = false; undo = []; mistakes = 0; begun = Date.now(); ended = false;
    render();
  }
  function validSolved() {
    for (var i = 0; i < N * N; i++) if (!vals[i]) return false;
    for (var r = 0; r < N; r++) {
      var sr = {}, sc = {};
      for (var c = 0; c < N; c++) { sr[vals[r * N + c]] = 1; sc[vals[c * N + r]] = 1; }
      if (Object.keys(sr).length !== N || Object.keys(sc).length !== N) return false;
    }
    for (var br = 0; br < N; br += bh) for (var bc = 0; bc < N; bc += bw) {
      var sb = {};
      for (var y = 0; y < bh; y++) for (var x = 0; x < bw; x++) sb[vals[(br + y) * N + (bc + x)]] = 1;
      if (Object.keys(sb).length !== N) return false;
    }
    return true;
  }
  function putDigit(d) {
    if (ended || fixed[sel]) return;
    if (pencil && d > 0) {
      if (notes[sel][d]) delete notes[sel][d]; else notes[sel][d] = 1;
      sfx('tap'); render(); return;
    }
    undo.push({ i: sel, v: vals[sel] });
    vals[sel] = d;
    notes[sel] = {};
    if (d > 0 && d !== sol[sel]) { mistakes++; sfx('bad'); }
    else sfx('tap', d);
    if (validSolved()) {
      ended = true;
      var sec = Math.round((Date.now() - begun) / 1000);
      gameFinish({
        icon: 'grid', score: N + '×' + N, numScore: 1, won: true,
        mode: N + '×' + N,
        rank: mistakes === 0 ? 'идеально' : 'решено',
        stats: 'Ошибок: ' + mistakes + ' · время: ' + sec + ' с',
        share: 'Судоку ' + N + '×' + N + ': ' + sec + ' с, ошибок ' + mistakes,
        again: begin
      });
      return;
    }
    render();
  }
  function render() {
    var sr = Math.floor(sel / N), sc = sel % N, sval = vals[sel];
    var html = '';
    for (var i = 0; i < N * N; i++) {
      var r = Math.floor(i / N), c = i % N;
      var cls = 'board-cell sudoku-cell' + (fixed[i] ? ' sudoku-fixed' : '');
      if ((c + 1) % bw === 0 && c !== N - 1) cls += ' sudoku-br';
      if ((r + 1) % bh === 0 && r !== N - 1) cls += ' sudoku-bb';
      if (i === sel) cls += ' sel';
      else if (sval && vals[i] === sval) cls += ' sudoku-same';
      else if (r === sr || c === sc || (Math.floor(r / bh) === Math.floor(sr / bh) && Math.floor(c / bw) === Math.floor(sc / bw))) cls += ' sudoku-hl';
      if (vals[i] && !fixed[i] && vals[i] !== sol[i]) cls += ' sudoku-bad';
      var inner = vals[i] ? String(vals[i]) : (Object.keys(notes[i]).length ? '<span class="sudoku-notes">' + Array.from({ length: 9 }, function (_, k) { return '<span>' + (notes[i][k + 1] ? k + 1 : '') + '</span>'; }).join('') + '</span>' : '');
      html += '<button type="button" class="' + cls + '" data-i="' + i + '" style="font-weight:' + (fixed[i] ? '700' : '400') + '">' + inner + '</button>';
    }
    var pad = '';
    for (var d = 1; d <= N; d++) pad += '<button type="button" class="mini-act" data-d="' + d + '">' + d + '</button>';
    pad += '<button type="button" class="mini-act" data-d="0">×</button>';
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Судоку ' + N + '×' + N + '</span><span>Ошибок: <b>' + mistakes + '</b></span></div>' +
        '<div class="board-grid sudoku-grid" style="grid-template-columns:repeat(' + N + ',1fr)">' + html + '</div>' +
        '<div class="mini-actions">' + pad + '</div>' +
        '<div class="mini-actions">' +
          '<button type="button" class="mini-act' + (pencil ? ' on' : '') + '" id="sdPencil">Карандаш</button>' +
          '<button type="button" class="mini-act" id="sdUndo"' + (undo.length ? '' : ' disabled') + '>Отмена</button>' +
          '<button type="button" class="mini-act" id="sdHint">Подсказка</button>' +
        '</div>' +
      '</div>';
    $$('.sudoku-cell', gameBody).forEach(function (el) { el.onclick = function () { sel = parseInt(el.dataset.i, 10); render(); }; });
    $$('[data-d]', gameBody).forEach(function (el) { el.onclick = function () { putDigit(parseInt(el.dataset.d, 10)); }; });
    $('#sdPencil').onclick = function () { pencil = !pencil; render(); };
    $('#sdUndo').onclick = function () { if (undo.length) { var u = undo.pop(); vals[u.i] = u.v; render(); } };
    $('#sdHint').onclick = function () {
      if (!fixed[sel] && vals[sel] !== sol[sel]) { pencil = false; putDigit(sol[sel]); return; }
      for (var k = 0; k < N * N; k++) if (!fixed[k] && vals[k] !== sol[k]) { sel = k; pencil = false; putDigit(sol[k]); return; }
    };
  }
  lobby();
}

/* --- sokoban (15 BFS-verified levels + saved progress + swipe) --- */
var SOKO_IDX = 0;
var SOKO_LEVELS = [["######","#  . #","# $$ #","#.@  #","#  # #","#    #","######"],["#######","# . . #","# $#$ #","#  @  #","#     #","#     #","#######"],["######","#  . #","# #$.#","#  $ #","# @  #","#    #","######"],["#######","#     #","# .$$ #","#  .  #","# @   #","#  #  #","#######"],["########","#.    .#","#  $$  #","#  #   #","#   @  #","#      #","########"],["#######","#. #  #","# $ $ #","#  @  #","#  # .#","#     #","#######"],["######","#    #","# .  #","# $$ #","# .@ #","#    #","######"],["#######","# .   #","# $$# #","#  .@ #","#     #","#     #","#######"],["########","#   .  #","#  $#$ #","#  .@  #","#  #   #","#      #","########"],["#######","#   . #","# $$  #","# #.# #","# @   #","#     #","#######"],["#######","#.   .#","#  $  #","#  $  #","#  @  #","#     #","#######"],["#######","#  .  #","# $$$ #","# .@. #","#     #","#     #","#######"],["#######","#  .. #","# $ $ #","# #@  #","#  $  #","#  .  #","#######"],["######","#    #","# $$ #","#    #","# @..#","######"],["#######","# . . #","#  #  #","# $$$ #","# .@  #","#     #","#######"]];
function startSokoban() {
  var H = 0, W = 0, walls = {}, targets = {}, player = null, boxes = [], moves = 0, ended = false, undo = [], stopStick = null;
  function kd(e) {
    if (e.key === 'ArrowUp') move(0, -1);
    else if (e.key === 'ArrowDown') move(0, 1);
    else if (e.key === 'ArrowLeft') move(-1, 0);
    else if (e.key === 'ArrowRight') move(1, 0);
  }
  function cleanup() { document.removeEventListener('keydown', kd); if (stopStick) { stopStick(); stopStick = null; } }
  gameCleanup = cleanup;
  function lobby() {
    var rec = loadGameProgress().sokoban;
    if (rec && rec.level > 0) SOKO_IDX = Math.min(SOKO_LEVELS.length - 1, rec.level);
    var modes = [];
    for (var i = 0; i < SOKO_LEVELS.length; i++) modes.push({ id: i, label: String(i + 1) });
    gameLobby('archive', 'Сокобан', '15 проверенных уровней с отменой хода и джойстиком.', 'Уровень ' + (SOKO_IDX + 1), begin, {
      modes: modes, current: SOKO_IDX, onMode: function (m) { SOKO_IDX = m; var b = $('#gStart'); if (b) b.textContent = 'Уровень ' + (m + 1); }
    });
  }
  function begin() {
    cleanup();
    var MAP = SOKO_LEVELS[SOKO_IDX % SOKO_LEVELS.length];
    H = MAP.length; W = MAP[0].length;
    walls = {}; targets = {}; boxes = []; undo = []; player = null; moves = 0; ended = false;
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var ch = MAP[y][x], k = x + ',' + y;
      if (ch === '#') walls[k] = 1;
      else if (ch === '.') targets[k] = 1;
      else if (ch === '$') boxes.push([x, y]);
      else if (ch === '@') player = [x, y];
    }
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Ур. <b id="skLvl">' + (SOKO_IDX + 1) + '/' + SOKO_LEVELS.length + '</b></span><span>Ходов: <b id="skMoves">0</b></span></div>' +
        '<div class="board-grid" id="skGrid" style="grid-template-columns:repeat(' + W + ',1fr);gap:1px;touch-action:none"></div>' +
        makeStickHtml('skStick') +
        '<div class="mini-actions">' +
          '<button type="button" class="mini-act" id="skUndo" disabled>Отмена</button>' +
          '<button type="button" class="mini-act" id="skReset">Заново</button>' +
        '</div>' +
      '</div>';
    stopStick = mountStick($('#skStick'), function (dx, dy) { move(dx, dy); }, { repeatMs: 185, initialDelayMs: 280 });
    $('#skUndo').onclick = function () { if (undo.length) { var u = undo.pop(); player = u.p; boxes = u.b; moves = u.m; render(); } };
    $('#skReset').onclick = begin;
    var g = $('#skGrid'), st = null;
    g.addEventListener('pointerdown', function (e) {
      if (st) return;
      e.preventDefault();
      st = { x: e.clientX, y: e.clientY, pid: e.pointerId !== undefined ? e.pointerId : -1 };
      try { if (e.pointerId !== undefined && g.setPointerCapture) g.setPointerCapture(e.pointerId); } catch (ignore) {}
    });
    g.addEventListener('pointercancel', function (e) {
      if (st && e.pointerId !== undefined && st.pid !== -1 && e.pointerId !== st.pid) return;
      st = null;
    });
    g.addEventListener('pointerup', function (e) {
      if (!st) return;
      if (e.pointerId !== undefined && st.pid !== -1 && e.pointerId !== st.pid) return;
      var dx = e.clientX - st.x, dy = e.clientY - st.y; st = null;
      if (Math.abs(dx) < 18 && Math.abs(dy) < 18) return;
      if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 1 : -1, 0); else move(0, dy > 0 ? 1 : -1);
    });
    document.removeEventListener('keydown', kd); document.addEventListener('keydown', kd);
    render();
  }
  function move(dx, dy) {
    if (ended) return;
    var nx = player[0] + dx, ny = player[1] + dy, nk = nx + ',' + ny;
    if (walls[nk]) return;
    var bi = -1;
    for (var i = 0; i < boxes.length; i++) if (boxes[i][0] === nx && boxes[i][1] === ny) { bi = i; break; }
    if (bi >= 0) {
      var bx = nx + dx, by = ny + dy, bk = bx + ',' + by;
      if (walls[bk] || boxes.some(function (b) { return b[0] === bx && b[1] === by; })) return;
      undo.push({ p: player.slice(), b: boxes.map(function (b) { return b.slice(); }), m: moves });
      boxes[bi] = [bx, by];
    } else {
      undo.push({ p: player.slice(), b: boxes.map(function (b) { return b.slice(); }), m: moves });
    }
    player = [nx, ny]; moves++; sfx('tap', 2);
    if (boxes.every(function (b) { return !!targets[b[0] + ',' + b[1]]; })) {
      ended = true; cleanup();
      var nextLvl = (SOKO_IDX + 1) % SOKO_LEVELS.length;
      gameFinish({
        icon: 'archive', score: moves, numScore: moves, won: true, unit: 'ход', level: Math.min(SOKO_LEVELS.length - 1, SOKO_IDX + 1),
        mode: 'ур. ' + (SOKO_IDX + 1),
        rank: 'уровень пройден',
        stats: 'Сокобан ' + (SOKO_IDX + 1) + '/' + SOKO_LEVELS.length + ' за ' + moves + ' ходов',
        share: 'Сокобан #' + (SOKO_IDX + 1) + ': ' + moves + ' ходов',
        againLabel: 'Следующий уровень',
        again: function () { SOKO_IDX = nextLvl; begin(); }
      });
      return;
    }
    render();
  }
  function render() {
    var html = '';
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var k = x + ',' + y, inner = '';
      var hasBox = boxes.some(function (b) { return b[0] === x && b[1] === y; });
      if (walls[k]) inner = '';
      else if (player[0] === x && player[1] === y) inner = '<span class="soko-player"></span>';
      else if (hasBox) inner = '<span class="soko-box' + (targets[k] ? ' soko-on' : '') + '"></span>';
      else if (targets[k]) inner = '<span class="soko-target"></span>';
      html += '<div class="pac-cell' + (walls[k] ? ' wall' : '') + '" style="pointer-events:none">' + inner + '</div>';
    }
    var g = $('#skGrid');
    if (g) { g.style.gridTemplateColumns = 'repeat(' + W + ',1fr)'; g.innerHTML = html; }
    var mv = $('#skMoves'); if (mv) mv.textContent = String(moves);
    var lv = $('#skLvl'); if (lv) lv.textContent = (SOKO_IDX + 1) + '/' + SOKO_LEVELS.length;
    var u = $('#skUndo'); if (u) u.disabled = !undo.length;
  }
  lobby();
}

/* --- wordle (347 strictly 5-letter unique Russian nouns + physical keyboard) --- */
function startWordle() {
  var WORDS = ["автор","арбуз","арена","архив","атака","атлас","багаж","балет","банан","банка","башня","берег","билет","битва","бланк","бокал","борец","бремя","броня","букет","бухта","вагон","ведро","венок","ветер","вечер","вилка","взрыв","вклад","влага","волна","время","выбор","выход","газон","гараж","гений","герой","глава","глина","голос","город","грань","грива","гроза","груша","дамба","дверь","декор","диван","дождь","доход","драка","дрова","дупло","егерь","жажда","жетон","живот","жилец","жираф","забор","завод","заказ","закон","залив","замок","запас","запах","заряд","засов","зверь","земля","зефир","знамя","игрок","идеал","икота","искра","казна","какао","канал","канат","капот","карта","касса","катер","качка","класс","книга","ковер","комар","конец","копия","корка","короб","крона","крыша","кубок","купол","купец","лавка","лампа","ласка","лента","лилия","лимон","линия","лодка","ложка","локон","лыжня","магия","майка","манго","марка","маска","масло","масса","мечта","мешок","мираж","молот","мороз","мотив","мотор","музей","навес","навык","налог","намек","народ","наряд","насос","наука","номер","норма","носок","обзор","облик","обрыв","обувь","огонь","озеро","океан","округ","окунь","олень","олива","опрос","орган","ореол","осень","остов","отбой","ответ","отдых","отказ","откос","отряд","пакет","палец","палка","парад","паром","парус","паста","пачка","пашня","певец","пенал","пение","пепел","перец","песок","петля","пилот","пирог","пират","питон","пламя","племя","плита","побег","повод","повар","поезд","пожар","поиск","полет","полка","полюс","порог","поход","почта","право","проба","птица","пудра","пункт","пятно","радар","радио","район","рамка","ранчо","раунд","ребро","режим","рейка","робот","ролик","роман","рубеж","рукав","ручка","рынок","салют","сапог","сарай","сахар","сфера","свеча","связь","сезон","семья","серия","сетка","сироп","скала","склад","склон","скрип","слава","слеза","слово","смена","смысл","сокол","сосед","сосна","спина","спирт","спорт","среда","сталь","старт","ствол","стена","стиль","столб","страж","стужа","судья","сумка","сутки","сцена","танец","тайга","тариф","театр","тезис","текст","тембр","тепло","товар","точка","трава","тропа","труба","туман","туфля","тюбик","удача","уклон","уксус","улица","умник","упрек","успех","устав","факел","фасон","финал","фирма","фокус","форма","форум","фронт","халат","химия","хобби","холод","холст","центр","чайка","часть","чашка","честь","число","шалаш","шарик","шасси","шахта","шепот","ширма","шкала","школа","шланг","шмель","шоссе","шприц","шрифт","штора","шутка","щенок","экран","эпоха","эскиз","этика","ягода","якорь","ясень","мысль","тайна","песня","место","весна","кошка","пчела","вишня","тыква","топор","метро","миска","альфа","гамма","поток","закат","доска","кухня","котик","пульт","звено","север","моряк","рыбак"];
  var secret = '', rows = [], cur = '', ended = false, keyState = {};
  function kd(e) {
    if (ended) return;
    if (e.key === 'Enter') submit();
    else if (e.key === 'Backspace') { cur = cur.slice(0, -1); render(); }
    else {
      var ch = (e.key || '').toLowerCase().replace('ё', 'е');
      if (/^[а-я]$/.test(ch) && cur.length < 5) { cur += ch; render(); }
    }
  }
  gameCleanup = function () { document.removeEventListener('keydown', kd); };
  function lobby() {
    gameLobby('spell', 'Вордл', 'Угадай слово из 5 букв за 6 попыток. Более 340 существительных.', 'Начать', begin);
  }
  function begin() {
    secret = WORDS[rnd(WORDS.length)];
    rows = []; cur = ''; ended = false; keyState = {};
    document.removeEventListener('keydown', kd); document.addEventListener('keydown', kd);
    render();
  }
  function submit() {
    if (ended || cur.length !== 5) return;
    var fb = MonoCore.wordleFeedback(cur, secret);
    rows.push({ w: cur, fb: fb });
    for (var i = 0; i < 5; i++) {
      var ch = cur[i], st = fb[i], old = keyState[ch];
      if (st === 'exact' || (st === 'present' && old !== 'exact') || (!old)) keyState[ch] = st;
    }
    var guess = cur; cur = '';
    if (guess === secret) {
      ended = true;
      gameFinish({
        icon: 'spell', score: rows.length, numScore: rows.length, won: true, unit: 'поп',
        rank: rows.length <= 2 ? 'гений слов' : rows.length <= 4 ? 'отлично' : 'угадано',
        stats: 'Слово: ' + secret.toUpperCase(),
        share: 'Вордл: угадал за ' + rows.length + '/6',
        again: begin
      });
      return;
    }
    if (rows.length >= 6) {
      ended = true;
      gameFinish({
        icon: 'spell', score: '—', numScore: 0, won: false,
        rank: 'не угадано',
        stats: 'Было слово: ' + secret.toUpperCase(),
        share: 'Вордл: не угадал слово',
        again: begin
      });
      return;
    }
    sfx('tap', 2); render();
  }
  function render() {
    var gridHtml = '';
    for (var r = 0; r < 6; r++) {
      for (var c = 0; c < 5; c++) {
        var ch = '', cls = 'wordle-cell';
        if (r < rows.length) { ch = rows[r].w[c]; cls += ' ' + rows[r].fb[c]; }
        else if (r === rows.length && c < cur.length) { ch = cur[c]; }
        gridHtml += '<div class="' + cls + '">' + ch.toUpperCase() + '</div>';
      }
    }
    var kbRows = ['йцукенгшщзх', 'фывапролджэ', 'ячсмитьбю'];
    var kbHtml = kbRows.map(function (row, ri) {
      return '<div class="wordle-krow">' +
        (ri === 2 ? '<button type="button" class="wordle-key wide" data-k="OK">ввод</button>' : '') +
        row.split('').map(function (ch) {
          var ks = keyState[ch] ? ' ' + keyState[ch] : '';
          return '<button type="button" class="wordle-key' + ks + '" data-k="' + ch + '">' + ch + '</button>';
        }).join('') +
        (ri === 2 ? '<button type="button" class="wordle-key wide" data-k="BS">←</button>' : '') +
      '</div>';
    }).join('');
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Попытка ' + Math.min(6, rows.length + 1) + ' / 6</span><span>5 букв</span></div>' +
        '<div class="wordle-grid">' + gridHtml + '</div>' +
        '<div class="wordle-kb">' + kbHtml + '</div>' +
      '</div>';
    $$('.wordle-key', gameBody).forEach(function (b) {
      b.onclick = function () {
        var k = b.dataset.k;
        if (k === 'OK') submit();
        else if (k === 'BS') { cur = cur.slice(0, -1); render(); }
        else if (cur.length < 5) { cur += k; render(); }
      };
    });
  }
  lobby();
}

/* --- anagram (140 words + tap-letter-tiles UI, zero forced keyboard) --- */
function startAnagram() {
  var WORDS = ["фокус","отдых","музыка","ритм","книга","таймер","облако","спорт","ветер","звук","блокнот","память","минута","перерыв","помидор","экран","мысль","слово","пилот","крыло","багаж","компас","остров","дорога","ракета","звезда","пламя","радуга","камень","дерево","сокол","дельфин","тигр","медведь","яблоко","вишня","груша","лимон","арбуз","тыква","кофе","чайник","тарелка","ложка","вилка","кресло","диван","лампа","штора","зеркало","мост","башня","город","улица","парк","рынок","музей","театр","гараж","вокзал","школа","урок","ручка","пенал","карта","атлас","глобус","циркуль","тетрадь","книжка","весна","лето","осень","зима","дождь","гроза","метель","туман","рассвет","закат","волна","берег","песок","маяк","якорь","парус","лодка","корабль","катер","штурвал","космос","орбита","комета","галактика","туманность","спутник","зенит","горизонт","луна","марс","гитара","скрипка","флейта","пианино","барабан","аккорд","мелодия","песня","голос","сцена","художник","краска","кисть","холст","картина","портрет","эскиз","палитра","форма","линия","футбол","теннис","хоккей","шахматы","боулинг","бегун","финиш","старт","кубок","медаль","число","задача","логика","ребус","секрет","загадка","ответ","победа","рекорд","успех"];
  var bag = timerBag(), left = 45000, endAt = 0, score = 0, word = '', tiles = [], picked = [], ended = false;
  gameCleanup = bag.clear;
  function lobby() {
    gameLobby('spell', 'Анаграмма', 'Собирай слова тапами по плиткам за 45 секунд. Клавиатура не нужна.', 'Начать', begin);
  }
  function nextWord() {
    word = WORDS[rnd(WORDS.length)].toLowerCase().replace(/ё/g, 'е');
    tiles = shuffleArr(word.split(''));
    if (tiles.join('') === word && word.length > 1) tiles.reverse();
    picked = [];
    render();
  }
  function begin() {
    bag.clear(); score = 0; left = 45000; ended = false;
    endAt = Date.now() + left;
    nextWord();
    bag.every(function () {
      var rem = endAt - Date.now();
      var tm = $('#wTime'); if (tm) tm.textContent = Math.max(0, rem / 1000).toFixed(1) + ' с';
      if (rem <= 0 && !ended) {
        ended = true; bag.clear();
        gameFinish({
          icon: 'spell', score: score, numScore: score, won: score >= 3, unit: 'слов',
          rank: score >= 10 ? 'словоплёт' : score >= 5 ? 'хорошо' : 'разминка',
          stats: 'Собрано анаграмм за 45 с',
          share: 'Анаграмма: ' + score + ' слов за 45 с',
          again: begin
        });
      }
    }, 100);
  }
  function render() {
    var guess = picked.map(function (i) { return tiles[i]; }).join('');
    var slotsHtml = word.split('').map(function (_, i) {
      return '<button type="button" class="ana-tile slot" data-slot="' + i + '">' + (guess[i] ? guess[i].toUpperCase() : '') + '</button>';
    }).join('');
    var poolHtml = tiles.map(function (ch, i) {
      var used = picked.indexOf(i) >= 0;
      return '<button type="button" class="ana-tile' + (used ? ' used' : '') + '" data-t="' + i + '">' + ch.toUpperCase() + '</button>';
    }).join('');
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Счёт: <b>' + score + '</b></span><span id="wTime">' + Math.max(0, (endAt - Date.now()) / 1000).toFixed(1) + ' с</span></div>' +
        '<div class="ana-tiles">' + slotsHtml + '</div>' +
        '<div class="ana-tiles">' + poolHtml + '</div>' +
        '<div class="mini-actions">' +
          '<button type="button" class="mini-act" id="anBack">Стереть</button>' +
          '<button type="button" class="mini-act" id="anSkip">Пропустить</button>' +
        '</div>' +
      '</div>';
    $$('[data-t]', gameBody).forEach(function (b) {
      b.onclick = function () {
        if (ended) return;
        var idx = parseInt(b.dataset.t, 10);
        if (picked.indexOf(idx) >= 0) return;
        picked.push(idx); sfx('tap', picked.length);
        var g = picked.map(function (k) { return tiles[k]; }).join('');
        if (g.length === word.length) {
          if (g === word) { score++; sfx('clear'); haptic(10); nextWord(); return; }
          else { sfx('bad'); picked = []; }
        }
        render();
      };
    });
    $$('[data-slot]', gameBody).forEach(function (b) {
      b.onclick = function () {
        var i = parseInt(b.dataset.slot, 10);
        if (i < picked.length) { picked.splice(i, 1); render(); }
      };
    });
    $('#anBack').onclick = function () { if (picked.length) { picked.pop(); render(); } };
    $('#anSkip').onclick = function () { nextWord(); };
  }
  lobby();
}

/* --- hang (120 categorized words + category hint + SVG gallows) --- */
function startHang() {
  var BANK = [{"c":"Природа","w":["облако","ветер","гроза","туман","радуга","озеро","океан","остров","пустыня","вулкан","водопад","ледник","тайга","степь","берег","волна","песок","коралл","рассвет","закат"]},{"c":"Животные","w":["жираф","дельфин","пингвин","тигр","медведь","лисица","кролик","кенгуру","белка","барсук","черепаха","фламинго","сокол","ворона","снегирь","олень","гепард","зебра","носорог","панда"]},{"c":"Полёт и путь","w":["самолёт","компас","багаж","терминал","трап","пилот","крыло","маршрут","билет","поезд","паром","вагон","станция","маяк","якорь","парус","чемодан","горизонт","глобус","карта"]},{"c":"Еда","w":["яблоко","арбуз","банан","вишня","груша","персик","малина","клюква","морковь","тыква","пирог","торт","кефир","творог","сырник","лимонад","корица","зефир","халва","шоколад"]},{"c":"Наука и дом","w":["фокус","таймер","минута","память","логика","задача","атом","фотон","магнит","оптика","книга","тетрадь","кресло","диван","лампа","зеркало","балкон","окно","лестница","ковёр"]},{"c":"Искусство и спорт","w":["музыка","ритм","гитара","скрипка","флейта","аккорд","картина","палитра","сцена","фильм","роман","футбол","теннис","хоккей","шахматы","финиш","медаль","кубок","рекорд","победа"]}];
  var cat = '', word = '', shown = {}, tries = 8, ended = false;
  gameCleanup = function () {};
  function lobby() {
    gameLobby('spell', 'Виселица', '120 слов в 6 категориях. Подсказка темы всегда видна сверху.', 'Начать', begin);
  }
  function begin() {
    var grp = BANK[rnd(BANK.length)];
    cat = grp.c;
    word = grp.w[rnd(grp.w.length)].toLowerCase().replace(/ё/g, 'е');
    shown = {}; tries = 8; ended = false;
    render();
  }
  function svgGallows(misses) {
    var p = '<path d="M20 138 H130 M42 138 V18 H98 V34"/>';
    if (misses >= 1) p += '<circle cx="98" cy="48" r="14"/>';
    if (misses >= 2) p += '<path d="M98 62 V96"/>';
    if (misses >= 3) p += '<path d="M98 70 L80 86"/>';
    if (misses >= 4) p += '<path d="M98 70 L116 86"/>';
    if (misses >= 5) p += '<path d="M98 96 L82 120"/>';
    if (misses >= 6) p += '<path d="M98 96 L114 120"/>';
    if (misses >= 7) p += '<path class="hang-acc" d="M92 44 L96 48 M96 44 L92 48"/>';
    if (misses >= 8) p += '<path class="hang-acc" d="M100 44 L104 48 M104 44 L100 48"/>';
    return '<svg class="hang-svg" viewBox="0 0 150 150">' + p + '</svg>';
  }
  function pick(ch) {
    if (ended || shown[ch]) return;
    shown[ch] = 1;
    if (word.indexOf(ch) < 0) { tries--; sfx('bad'); } else sfx('good');
    var won = word.split('').every(function (c) { return !!shown[c]; });
    if (won || tries <= 0) {
      ended = true;
      gameFinish({
        icon: 'spell', score: won ? (8 - tries) : '—', numScore: won ? 1 : 0, won: won,
        unit: won ? 'ош.' : '',
        mode: cat,
        rank: won ? 'отгадано' : 'поражение',
        stats: 'Слово: ' + word.toUpperCase() + ' (' + cat + ')',
        share: 'Виселица (' + cat + '): ' + (won ? 'отгадал «' + word + '»' : 'не угадал'),
        again: begin
      });
      return;
    }
    render();
  }
  function render() {
    var mask = word.split('').map(function (c) { return shown[c] ? c.toUpperCase() : '_'; }).join(' ');
    var alpha = 'абвгдежзийклмнопрстуфхцчшщыьэюя'.split('');
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Тема: <b>' + escHtml(cat) + '</b></span><span>Попыток: <b>' + tries + '</b></span></div>' +
        svgGallows(8 - tries) +
        '<div class="word-scramble" style="letter-spacing:4px">' + mask + '</div>' +
        '<div class="wordle-kb hang-kb">' +
          alpha.map(function (ch) {
            var cls = 'wordle-key' + (shown[ch] ? (word.indexOf(ch) >= 0 ? ' exact' : ' absent') : '');
            return '<button type="button" class="' + cls + '" data-l="' + ch + '"' + (shown[ch] ? ' disabled' : '') + '>' + ch + '</button>';
          }).join('') +
        '</div>' +
      '</div>';
    $$('[data-l]', gameBody).forEach(function (b) { b.onclick = function () { pick(b.dataset.l); }; });
  }
  lobby();
}

/* --- bulls & guess (compact on-screen 0-9 numpad, zero forced keyboard) --- */
function startBulls() {
  var secret = '', tries = 0, rows = [], cur = '', ended = false;
  gameCleanup = function () {};
  function lobby() { gameLobby('dice', 'Быки и коровы', 'Угадай 4-значный код с разными цифрами. Бык — место, корова — цифра.', 'Начать', begin); }
  function begin() {
    var pool = ['0','1','2','3','4','5','6','7','8','9']; shuffleArr(pool);
    secret = pool.slice(0, 4).join(''); tries = 0; rows = []; cur = ''; ended = false;
    render();
  }
  function submit() {
    if (ended || cur.length !== 4) return;
    var bulls = 0, cows = 0;
    for (var i = 0; i < 4; i++) {
      if (cur[i] === secret[i]) bulls++;
      else if (secret.indexOf(cur[i]) >= 0) cows++;
    }
    tries++;
    rows.push({ g: cur, b: bulls, c: cows });
    var g = cur; cur = '';
    if (bulls === 4) {
      ended = true;
      gameFinish({
        icon: 'dice', score: tries, numScore: tries, won: true, unit: 'поп',
        rank: tries <= 4 ? 'взломщик' : tries <= 7 ? 'логик' : 'угадано',
        stats: 'Код: ' + secret, share: 'Быки и коровы: ' + tries + ' попыток', again: begin
      });
      return;
    }
    if (tries >= 10) {
      ended = true;
      gameFinish({
        icon: 'dice', score: secret, numScore: 0, won: false, unit: 'код',
        rank: 'не хватило попыток', stats: 'Был код: ' + secret, share: 'Быки и коровы: не угадал', again: begin
      });
      return;
    }
    sfx('tap', bulls + 1); render();
  }
  function render() {
    var histHtml = rows.slice(-5).map(function (r) {
      return '<div class="lb-row"><span><b>' + r.g + '</b></span><span>быки: ' + r.b + ' · коровы: ' + r.c + '</span></div>';
    }).join('');
    var digits = ['1','2','3','4','5','6','7','8','9','0'];
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Попытка ' + (tries + 1) + '/10</span><span>разные цифры</span></div>' +
        '<div class="word-scramble" style="letter-spacing:10px">' + (cur + '____').slice(0, 4) + '</div>' +
        '<div class="lobby-board" style="max-width:300px">' + (histHtml || '<div class="aim-hint">введи 4 разные цифры</div>') + '</div>' +
        '<div class="numpad-grid">' +
          digits.map(function (d) { return '<button type="button" class="numpad-btn" data-d="' + d + '">' + d + '</button>'; }).join('') +
          '<button type="button" class="numpad-btn wide" id="blDel">←</button>' +
          '<button type="button" class="numpad-btn wide ok" id="blOk">ОК</button>' +
        '</div>' +
      '</div>';
    $$('[data-d]', gameBody).forEach(function (b) {
      b.onclick = function () {
        var d = b.dataset.d;
        if (cur.length < 4 && cur.indexOf(d) < 0) { cur += d; sfx('tap'); render(); }
      };
    });
    $('#blDel').onclick = function () { cur = cur.slice(0, -1); render(); };
    $('#blOk').onclick = submit;
  }
  lobby();
}

function startGuess() {
  var secret = 0, tries = 0, lo = 1, hi = 100, cur = '', msg = 'число от 1 до 100', ended = false;
  gameCleanup = function () {};
  function lobby() { gameLobby('help', 'Угадай', 'Найди число от 1 до 100 с подсказками диапазона за 10 попыток.', 'Начать', begin); }
  function begin() { secret = 1 + rnd(100); tries = 0; lo = 1; hi = 100; cur = ''; msg = 'введи число от 1 до 100'; ended = false; render(); }
  function submit() {
    if (ended) return;
    var n = parseInt(cur, 10); cur = '';
    if (!n || n < 1 || n > 100) { sfx('bad'); msg = 'введи число от 1 до 100'; render(); return; }
    tries++;
    if (n === secret) {
      ended = true;
      gameFinish({ icon: 'help', score: tries, numScore: tries, won: true, unit: 'поп', rank: tries <= 5 ? 'снайпер' : 'угадано', stats: 'Загадано: ' + secret, share: 'Угадай число: ' + tries + ' попыток', again: begin });
      return;
    }
    if (n < secret) { lo = Math.max(lo, n + 1); msg = 'больше ' + n + ' (' + lo + '–' + hi + ')'; }
    else { hi = Math.min(hi, n - 1); msg = 'меньше ' + n + ' (' + lo + '–' + hi + ')'; }
    if (tries >= 10) {
      ended = true;
      gameFinish({ icon: 'help', score: secret, numScore: 0, won: false, unit: 'загадка', rank: 'попытки кончились', stats: 'Было загадано: ' + secret, share: 'Угадай число: не угадал', again: begin });
      return;
    }
    sfx('tap'); render();
  }
  function render() {
    var digits = ['1','2','3','4','5','6','7','8','9','0'];
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Попытка ' + (tries + 1) + '/10</span><span>' + lo + '–' + hi + '</span></div>' +
        '<div class="word-scramble">' + (cur || '?') + '</div>' +
        '<div class="aim-hint">' + escHtml(msg) + '</div>' +
        '<div class="numpad-grid">' +
          digits.map(function (d) { return '<button type="button" class="numpad-btn" data-d="' + d + '">' + d + '</button>'; }).join('') +
          '<button type="button" class="numpad-btn wide" id="gsDel">←</button>' +
          '<button type="button" class="numpad-btn wide ok" id="gsOk">ОК</button>' +
        '</div>' +
      '</div>';
    $$('[data-d]', gameBody).forEach(function (b) { b.onclick = function () { if (cur.length < 3) { cur += b.dataset.d; render(); } }; });
    $('#gsDel').onclick = function () { cur = cur.slice(0, -1); render(); };
    $('#gsOk').onclick = submit;
  }
  lobby();
}

/* --- wsearch (10 themed packs = 80 words) --- */
function startWsearch() {
  var PACKS = [{"name":"Фокус","words":["ФОКУС","ОТДЫХ","РИТМ","КНИГА","ТАЙМЕР","ЗВУК","МЫСЛЬ","СВЕТ"]},{"name":"Полёт","words":["КРЫЛО","ПИЛОТ","ТРАП","САЛОН","РЕЙС","БАГАЖ","БИЛЕТ","МАРШРУТ"]},{"name":"Природа","words":["ОЗЕРО","ГОРА","ВЕТЕР","ЛЕС","ПОЛЕ","БЕРЕГ","ВОЛНА","СКАЛА"]},{"name":"Космос","words":["МАРС","ЛУНА","КОМЕТА","ЗВЕЗДА","ОРБИТА","НЕБО","ПУТЬ","СОЛНЦЕ"]},{"name":"Еда","words":["АРБУЗ","ГРУША","СЛИВА","СЫР","ХЛЕБ","СУП","ПИРОГ","МЕД"]},{"name":"Музыка","words":["НОТА","АККОРД","ДЖАЗ","БЛЮЗ","РОК","РИТМ","ХОР","ТЕМБР"]},{"name":"Спорт","words":["ГОЛ","МАТЧ","ТЕННИС","БЕГ","БОКС","СТАРТ","КУБОК","ФИНИШ"]},{"name":"Дом","words":["ДИВАН","СТОЛ","ЛАМПА","ОКНО","КРЕСЛО","ШКАФ","КОВЕР","ДВЕРЬ"]},{"name":"Города","words":["ПРАГА","ВЕНА","РИМ","ОСЛО","АЛМАТЫ","ТОКИО","КАИР","ОМСК"]},{"name":"Звери","words":["ТИГР","ВОЛК","ЛИСА","МЕДВЕДЬ","ЗАЯЦ","ЕНОТ","СОКОЛ","ОЛЕНЬ"]}];
  var N = 8, grid = [], pack = PACKS[0], placed = {}, found = {}, sel = [], dragging = false, ended = false, startIdx = -1, activePid = null, cellEls = [];
  function unbindDocs() {
    document.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerup', onUp);
    document.removeEventListener('pointercancel', onCancel);
  }
  gameCleanup = function () { dragging = false; activePid = null; unbindDocs(); };
  function lobby() { gameLobby('search', 'Найди слова', '10 тематических сеток. Выделяй слово протяжкой пальца по строке или столбцу.', 'Начать', begin); }
  function lineBetween(a, b) {
    if (a < 0 || b < 0) return a >= 0 ? [a] : [];
    var r0 = Math.floor(a / N), c0 = a % N, r1 = Math.floor(b / N), c1 = b % N;
    var dr = r1 - r0, dc = c1 - c0, out = [];
    if (Math.abs(dr) >= Math.abs(dc)) {
      var sr = dr >= 0 ? 1 : -1;
      for (var r = r0; r !== r1 + sr; r += sr) out.push(r * N + c0);
    } else {
      var sc = dc >= 0 ? 1 : -1;
      for (var c = c0; c !== c1 + sc; c += sc) out.push(r0 * N + c);
    }
    return out;
  }
  function onMove(e) {
    if (!dragging || ended) return;
    if (activePid !== null && e.pointerId !== undefined && activePid !== -1 && e.pointerId !== activePid) return;
    e.preventDefault();
    var idx = cellAt(e);
    if (idx >= 0 && startIdx >= 0) { sel = lineBetween(startIdx, idx); paintCells(); }
  }
  function onUp(e) {
    if (!dragging) return;
    if (activePid !== null && e && e.pointerId !== undefined && activePid !== -1 && e.pointerId !== activePid) return;
    dragging = false; activePid = null; startIdx = -1;
    checkSel(); sel = [];
    if (!ended) paintCells();
  }
  function onCancel(e) {
    if (activePid !== null && e && e.pointerId !== undefined && activePid !== -1 && e.pointerId !== activePid) return;
    dragging = false; activePid = null; startIdx = -1; sel = [];
    if (!ended) paintCells();
  }
  function buildGrid() {
    var sorted = pack.words.slice().sort(function (a, b) { return b.length - a.length; });
    for (var att = 0; att < 25; att++) {
      grid = Array.from({ length: N }, function () { return new Array(N).fill(''); });
      placed = {};
      sorted.forEach(function (w) {
        for (var t = 0; t < 80; t++) {
          var horiz = rnd(2) === 0;
          var r = rnd(horiz ? N : Math.max(1, N - w.length + 1));
          var c = rnd(horiz ? Math.max(1, N - w.length + 1) : N);
          if (horiz && c + w.length > N) continue;
          if (!horiz && r + w.length > N) continue;
          var ok = true;
          for (var i = 0; i < w.length; i++) {
            var rr = r + (horiz ? 0 : i), cc = c + (horiz ? i : 0);
            if (grid[rr][cc] && grid[rr][cc] !== w[i]) { ok = false; break; }
          }
          if (ok) {
            var cells = [];
            for (var j = 0; j < w.length; j++) {
              var rr2 = r + (horiz ? 0 : j), cc2 = c + (horiz ? j : 0);
              grid[rr2][cc2] = w[j]; cells.push(rr2 * N + cc2);
            }
            placed[w] = cells; break;
          }
        }
      });
      if (Object.keys(placed).length === pack.words.length) break;
    }
    var alpha = 'АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЩЭЮЯ';
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) if (!grid[y][x]) grid[y][x] = alpha[rnd(alpha.length)];
  }
  function begin() {
    pack = PACKS[rnd(PACKS.length)];
    found = {}; sel = []; dragging = false; ended = false; startIdx = -1; activePid = null;
    buildGrid();
    mountBoard();
    paintCells();
    unbindDocs();
    document.addEventListener('pointermove', onMove, { passive: false });
    document.addEventListener('pointerup', onUp);
    document.addEventListener('pointercancel', onCancel);
  }
  function checkSel() {
    if (ended) return;
    var s = sel.map(function (idx) { return grid[Math.floor(idx / N)][idx % N]; }).join('');
    var rev = s.split('').reverse().join('');
    var hit = placed[s] ? s : placed[rev] ? rev : '';
    if (hit && !found[hit]) {
      found[hit] = 1; sfx('clear'); haptic(10);
      var total = Object.keys(placed).length, got = Object.keys(found).length;
      if (got === total) {
        ended = true; unbindDocs();
        gameFinish({
          icon: 'search', score: got, numScore: got, won: true, unit: 'слов',
          mode: pack.name, rank: 'всё найдено', stats: 'Тема: ' + pack.name,
          share: 'Найди слова (' + pack.name + '): ' + got + '/' + total, again: begin
        });
      }
    }
  }
  function cellAt(e) {
    var g = $('#wsGrid2'); if (!g) return -1;
    var r = g.getBoundingClientRect();
    var c = Math.floor(((e.clientX - r.left) / r.width) * N);
    var rw = Math.floor(((e.clientY - r.top) / r.height) * N);
    if (rw < 0 || c < 0 || rw >= N || c >= N) return -1;
    return rw * N + c;
  }
  function mountBoard() {
    var html = '';
    for (var i = 0; i < N * N; i++) {
      html += '<div class="board-cell" style="font-size:15px;pointer-events:none">' + grid[Math.floor(i / N)][i % N] + '</div>';
    }
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Тема: <b>' + escHtml(pack.name) + '</b></span><span id="wsCount">0/' + Object.keys(placed).length + '</span></div>' +
        '<div class="board-grid" id="wsGrid2" style="grid-template-columns:repeat(' + N + ',1fr);gap:2px;touch-action:none;user-select:none">' + html + '</div>' +
        '<div class="cw-clues" id="wsWords"></div>' +
      '</div>';
    var g = $('#wsGrid2');
    cellEls = g ? $$('.board-cell', g) : [];
    if (g) {
      g.addEventListener('pointerdown', function (e) {
        if (ended) return;
        e.preventDefault();
        var idx = cellAt(e);
        if (idx >= 0) {
          activePid = e.pointerId !== undefined ? e.pointerId : -1;
          try { if (e.pointerId !== undefined && g.setPointerCapture) g.setPointerCapture(e.pointerId); } catch (ignore) {}
          dragging = true; startIdx = idx; sel = [idx]; paintCells();
        }
      });
    }
  }
  function paintCells() {
    var foundCells = {};
    Object.keys(found).forEach(function (w) { (placed[w] || []).forEach(function (k) { foundCells[k] = 1; }); });
    var selMap = {};
    sel.forEach(function (k) { selMap[k] = 1; });
    for (var i = 0; i < cellEls.length; i++) {
      cellEls[i].className = 'board-cell' + (selMap[i] ? ' ws-sel' : foundCells[i] ? ' ws-found' : '');
    }
    var cnt = $('#wsCount'); if (cnt) cnt.textContent = Object.keys(found).length + '/' + Object.keys(placed).length;
    var wl = $('#wsWords');
    if (wl) {
      wl.innerHTML = Object.keys(placed).map(function (w) {
        return found[w] ? '<span style="color:var(--ok);text-decoration:line-through">' + w + '</span>' : '<span>' + w + '</span>';
      }).join(' · ');
    }
  }
  lobby();
}

/* --- crossword (16 symmetric 3x3 word squares) --- */
var CW_LAST = -1;
function startCrossword() {
  var PUZZLES = [{"rows":["КОТ","ОСА","ТАК"],"clues":["1. Домашнее животное с усами","2. Полосатое насекомое","3. Этаким образом"]},{"rows":["ДОМ","ОСА","МАК"],"clues":["1. Жильё человека","2. Жалящее насекомое","3. Красный цветок"]},{"rows":["КОД","ОСА","ДАМ"],"clues":["1. Шифр или программа","2. Полосатая букашка","3. «Я ___ тебе книгу»"]},{"rows":["СОН","ОСА","НАМ"],"clues":["1. Ночной отдых","2. Жалящее насекомое","3. Кому? ___"]},{"rows":["РОТ","ОСА","ТАМ"],"clues":["1. Им говорят и едят","2. Полосатое насекомое","3. Не здесь, а ___"]},{"rows":["БАР","АРА","РАК"],"clues":["1. Стойка с напитками","2. Яркий попугай","3. Речной с клешнями"]},{"rows":["КОМ","ОСА","МАТ"],"clues":["1. Снежный шар","2. Жалящее насекомое","3. Победа в шахматах"]},{"rows":["ЛОБ","ОСА","БАР"],"clues":["1. Верхняя часть лица","2. Полосатое насекомое","3. Место с напитками"]},{"rows":["ТОМ","ОСА","МАГ"],"clues":["1. Крупная книга","2. Полосатое насекомое","3. Волшебник"]},{"rows":["РОМ","ОСА","МАК"],"clues":["1. Напиток пиратов","2. Жалящее насекомое","3. Полевой цветок"]},{"rows":["СОК","ОСА","КАТ"],"clues":["1. Фруктовый напиток","2. Полосатое насекомое","3. Палач (устар.)"]},{"rows":["ВОР","ОСА","РАК"],"clues":["1. Похититель","2. Жалящее насекомое","3. Морской деликатес"]},{"rows":["БОР","ОСА","РАЙ"],"clues":["1. Хвойный лес","2. Полосатое насекомое","3. Блаженное место"]},{"rows":["ГОД","ОСА","ДАР"],"clues":["1. Двенадцать месяцев","2. Жалящее насекомое","3. Подарок или талант"]},{"rows":["ЛОТ","ОСА","ТАЗ"],"clues":["1. Товар на аукционе","2. Полосатое насекомое","3. Широкая посудина"]},{"rows":["РОГ","ОСА","ГАЗ"],"clues":["1. Есть у оленя","2. Жалящее насекомое","3. Состояние вещества"]}];
  var cur = PUZZLES[0], SOL = [], letters = [], sel = 0, mistakes = 0, ended = false, vals = [];
  gameCleanup = function () {};
  function lobby() { gameLobby('grid', 'Кросс-сетка', '16 симметричных квадратов 3×3 с подсказками по горизонтали и вертикали.', 'Начать', begin); }
  function begin() {
    var idx = rnd(PUZZLES.length);
    if (PUZZLES.length > 1 && idx === CW_LAST) idx = (idx + 1) % PUZZLES.length;
    CW_LAST = idx; cur = PUZZLES[idx];
    SOL = cur.rows.join('').split('');
    var u = {}; SOL.forEach(function (ch) { u[ch] = 1; });
    letters = shuffleArr(Object.keys(u)); vals = new Array(9).fill(''); sel = 0; mistakes = 0; ended = false;
    render();
  }
  function put(ch) {
    if (ended) return;
    vals[sel] = ch;
    if (ch !== SOL[sel]) { mistakes++; sfx('bad'); } else sfx('tap', 3);
    if (vals.join('') === SOL.join('')) {
      ended = true;
      gameFinish({ icon: 'grid', score: mistakes, numScore: mistakes, won: true, unit: 'ош.', rank: mistakes === 0 ? 'идеально' : 'разгадано', stats: cur.rows.join(' · '), share: 'Кросс-сетка: ' + mistakes + ' ошибок', again: begin });
      return;
    }
    var nx = vals.indexOf('');
    if (nx >= 0) sel = nx;
    render();
  }
  function render() {
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Кросс 3×3</span><span>Ошибок: <b>' + mistakes + '</b></span></div>' +
        '<div class="board-grid" style="grid-template-columns:repeat(3,1fr);max-width:240px;gap:6px">' +
          vals.map(function (v, i) {
            var bad = v && v !== SOL[i];
            return '<button type="button" class="board-cell' + (i === sel ? ' sel' : '') + (bad ? ' sudoku-bad' : '') + '" data-i="' + i + '" style="font-size:28px">' + v + '</button>';
          }).join('') +
        '</div>' +
        '<div class="cw-clues">' + cur.clues.join('<br>') + '</div>' +
        '<div class="mini-actions">' + letters.map(function (ch) { return '<button type="button" class="mini-act" data-ch="' + ch + '">' + ch + '</button>'; }).join('') + '</div>' +
      '</div>';
    $$('.board-cell', gameBody).forEach(function (b) { b.onclick = function () { sel = parseInt(b.dataset.i, 10); render(); }; });
    $$('[data-ch]', gameBody).forEach(function (b) { b.onclick = function () { put(b.dataset.ch); }; });
  }
  lobby();
}

/* --- ladder (21 BFS-verified chains + Undo + Hint) --- */
function startLadder() {
  var PUZZLES = [{"start":"сон","target":"вой","opt":3,"path":["сон","сом","вом","вой"]},{"start":"мир","target":"пан","opt":3,"path":["мир","пир","пар","пан"]},{"start":"дом","target":"сам","opt":2,"path":["дом","дам","сам"]},{"start":"кот","target":"сон","opt":2,"path":["кот","сот","сон"]},{"start":"нос","target":"рот","opt":2,"path":["нос","рос","рот"]},{"start":"лес","target":"нос","opt":2,"path":["лес","нес","нос"]},{"start":"мак","target":"ток","opt":2,"path":["мак","так","ток"]},{"start":"лук","target":"сок","opt":2,"path":["лук","сук","сок"]},{"start":"сом","target":"рак","opt":3,"path":["сом","сок","сак","рак"]},{"start":"бор","target":"пол","opt":3,"path":["бор","сор","сол","пол"]},{"start":"вор","target":"том","opt":2,"path":["вор","вом","том"]},{"start":"сыр","target":"мир","opt":3,"path":["сыр","сор","мор","мир"]},{"start":"пир","target":"вол","opt":3,"path":["пир","пил","вил","вол"]},{"start":"ряд","target":"вид","opt":3,"path":["ряд","род","вод","вид"]},{"start":"бак","target":"пук","opt":2,"path":["бак","пак","пук"]},{"start":"тис","target":"лик","opt":2,"path":["тис","тик","лик"]},{"start":"бот","target":"код","opt":2,"path":["бот","кот","код"]},{"start":"дым","target":"сам","opt":2,"path":["дым","дам","сам"]},{"start":"сон","target":"дом","opt":2,"path":["сон","сом","дом"]},{"start":"лоб","target":"бор","opt":2,"path":["лоб","боб","бор"]},{"start":"кол","target":"рот","opt":2,"path":["кол","кот","рот"]}];
  var DICT = {};
  PUZZLES.forEach(function (p) { (p.path || []).forEach(function (w) { DICT[w] = 1; }); });
  ["сон","сок","бок","бой","вой","мир","пир","пар","пан","дом","дым","дам","там","сам","кот","кит","бит","сан","тон","нос","рот","год","ход","лад","рад","дар","жар","мар","мак","так","рак","бак","лак","пак","сак","ток","рок","сук","лук","жук","пук","тук","ком","сом","лом","том","ром","вом","гам","жам","вам","нам","хам","лес","вес","бес","нес","пес","мел","сел","тел","дел","вел","гел","рос","пос","кок","пот","лоб","боб","зоб","моб","лор","сор","вор","хор","бор","гор","мор","тор","шар","вар","кар","нар","тар","цар","бар","сыр","тир","мыл","был","рыл","выл","тыл","пил","бил","вил","лил","мил","сил","пол","кол","мол","вол","гол","дол","сол","тол","рол","поп","топ","коп","лоп","моп","роп","мот","бот","вот","дот","лот","сот","тот","под","род","йод","код","мод","сод","вод","сад","гад","зад","мад","над","пад","ряд","вид","миг","риг","фиг","луг","дуг","руг","суг","туг","пуг","бык","мык","рык","сык","тык","тик","пик","лик","мик","ник","сик","дик","кик","мок","нок","лок","коз","воз","поз","роз","бос","кос","лос","сос","тос","тис","рис","лис","бис","мис","кис","вис","дис","нис","щит","хит","сит","нит","мит","лит","вит","жит"].forEach(function (w) { DICT[w] = 1; });
  var bag = timerBag(), begun = 0, ended = false, cur = null, chain = [], mistakes = 0;
  gameCleanup = bag.clear;
  function lobby() { gameLobby('spell', 'Лестница слов', '21 цепочка: меняй по одной букве за шаг. Есть отмена и подсказка.', 'Начать', begin); }
  function begin() {
    bag.clear(); ended = false; mistakes = 0; begun = Date.now();
    cur = PUZZLES[rnd(PUZZLES.length)]; chain = [cur.start];
    render('старт: ' + cur.start + ' → цель: ' + cur.target);
    bag.every(function () { var t = $('#ldTime'); if (t) t.textContent = ((Date.now() - begun) / 1000).toFixed(1) + ' с'; }, 100);
  }
  function stepWord(raw) {
    var w = (raw || '').trim().toLowerCase().replace(/ё/g, 'е');
    var last = chain[chain.length - 1];
    if (w.length !== last.length) { render('Нужно слово из ' + last.length + ' букв'); return; }
    var diff = 0; for (var i = 0; i < w.length; i++) if (w[i] !== last[i]) diff++;
    if (diff !== 1) { mistakes++; sfx('bad'); render('Должна измениться ровно 1 буква!'); return; }
    if (!DICT[w]) { mistakes++; sfx('bad'); render('Нет такого слова в словаре'); return; }
    chain.push(w); sfx('good');
    if (w === cur.target) {
      ended = true; bag.clear();
      var steps = chain.length - 1;
      gameFinish({ icon: 'spell', score: steps, numScore: steps, won: true, unit: 'шаг', rank: steps <= cur.opt ? 'оптимум!' : 'пройдено', stats: chain.join(' → ') + ' (мин. ' + cur.opt + ')', share: 'Лестница слов: ' + chain.join(' → '), again: begin });
      return;
    }
    render('цель: ' + cur.target);
  }
  function shortestStep(from, target) {
    if (from === target) return target;
    var words = Object.keys(DICT).filter(function (w) { return w.length === from.length; });
    var q = [[from]], seen = {}; seen[from] = 1;
    while (q.length) {
      var p = q.shift(), last = p[p.length - 1];
      for (var i = 0; i < words.length; i++) {
        var w = words[i]; if (seen[w]) continue;
        var diff = 0; for (var k = 0; k < w.length; k++) if (w[k] !== last[k]) diff++;
        if (diff !== 1) continue;
        var np = p.concat([w]);
        if (w === target) return np[1];
        seen[w] = 1; q.push(np);
      }
    }
    return null;
  }
  function render(msg) {
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Шагов: <b>' + (chain.length - 1) + '</b> (мин. ' + cur.opt + ')</span><span id="ldTime">' + ((Date.now() - begun) / 1000).toFixed(1) + ' с</span></div>' +
        '<div class="word-scramble" style="font-size:20px;letter-spacing:2px">' + chain.join(' → ') + '</div>' +
        '<div class="aim-hint">' + escHtml(msg) + '</div>' +
        '<div style="display:flex;gap:8px;justify-content:center;width:100%;max-width:300px">' +
          '<input id="ldInput" class="game-search" placeholder="следующее слово" maxlength="3" autocomplete="off" style="margin:0;flex:1">' +
          '<button type="button" class="mini-act on" id="ldOk">OK</button>' +
        '</div>' +
        '<div class="mini-actions">' +
          '<button type="button" class="mini-act" id="ldUndo"' + (chain.length > 1 ? '' : ' disabled') + '>Назад</button>' +
          '<button type="button" class="mini-act" id="ldHint">Подсказка</button>' +
        '</div>' +
      '</div>';
    var inp = $('#ldInput');
    $('#ldOk').onclick = function () { stepWord(inp.value); };
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') stepWord(inp.value); });
    $('#ldUndo').onclick = function () { if (chain.length > 1) { chain.pop(); render('цель: ' + cur.target); } };
    $('#ldHint').onclick = function () {
      var last = chain[chain.length - 1];
      var idx = cur.path ? cur.path.indexOf(last) : -1;
      var hint = (idx >= 0 && cur.path[idx + 1]) ? cur.path[idx + 1] : shortestStep(last, cur.target);
      render(hint ? ('Попробуй слово: ' + hint) : 'тупик — нажми «Назад»');
    };
  }
  lobby();
}

/* --- blackjack (styled suit cards + Double Down + 5 hands) --- */
function startBlackjack() {
  var chips = 100, hand = 0, bet = 20, deck = [], ph = [], dh = [], active = false, doubled = false;
  gameCleanup = function () {};
  function lobby() { gameLobby('dice', 'Блэкджек', '5 раздач со стилизованными картами и удвоением ставки (Double).', 'Начать', begin); }
  function mkDeck() {
    var d = [];
    for (var s = 0; s < 4; s++) for (var r = 1; r <= 13; r++) d.push({ s: s, r: r });
    return shuffleArr(d);
  }
  function val(h) {
    var s = 0, aces = 0;
    h.forEach(function (c) { if (c.r === 1) { s += 11; aces++; } else s += Math.min(10, c.r); });
    while (s > 21 && aces > 0) { s -= 10; aces--; }
    return s;
  }
  function begin() { chips = 100; hand = 0; deal(); }
  function deal() {
    hand++; doubled = false; bet = Math.min(chips, 20);
    if (bet <= 0 || hand > 5) {
      gameFinish({ icon: 'dice', score: chips, numScore: chips, won: chips >= 100, unit: 'фишек', rank: chips >= 220 ? 'акула' : chips >= 100 ? 'в плюсе' : 'в минусе', stats: 'Итог после 5 раздач', share: 'Блэкджек: ' + chips + ' фишек', again: begin });
      return;
    }
    deck = mkDeck(); ph = [deck.pop(), deck.pop()]; dh = [deck.pop(), deck.pop()]; active = true;
    render('');
  }
  function finishHand(msg, delta) {
    chips += delta; active = false; sfx(delta > 0 ? 'good' : delta < 0 ? 'bad' : 'tap');
    render(msg);
  }
  function hit() {
    if (!active) return;
    ph.push(deck.pop());
    if (val(ph) > 21) finishHand('Перебор! −' + bet, -bet);
    else render('');
  }
  function stand() {
    if (!active) return;
    while (val(dh) < 17) dh.push(deck.pop());
    var pv = val(ph), dv = val(dh);
    if (dv > 21 || pv > dv) finishHand('Победа! +' + bet, bet);
    else if (pv < dv) finishHand('Дилер сильнее. −' + bet, -bet);
    else finishHand('Ничья', 0);
  }
  function dbl() {
    if (!active || doubled || ph.length !== 2 || chips < bet * 2) return;
    bet *= 2; doubled = true; ph.push(deck.pop());
    if (val(ph) > 21) finishHand('Перебор! −' + bet, -bet); else stand();
  }
  function render(msg) {
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Фишки: <b>' + chips + '</b></span><span>Раздача ' + Math.min(5, hand) + '/5 · ставка ' + bet + '</span></div>' +
        '<div class="aim-hint">дилер (' + (active ? '?' : val(dh)) + ')</div>' +
        '<div class="card-row">' + dh.map(function (c, i) { return cardFaceHtml(c, active && i === 1); }).join('') + '</div>' +
        '<div class="aim-hint">ты (' + val(ph) + ')</div>' +
        '<div class="card-row">' + ph.map(function (c) { return cardFaceHtml(c, false); }).join('') + '</div>' +
        (msg ? '<div class="word-scramble" style="font-size:18px;letter-spacing:0">' + escHtml(msg) + '</div>' : '') +
        (active
          ? '<div class="mini-actions"><button type="button" class="mini-act on" id="bjHit">Ещё</button><button type="button" class="mini-act" id="bjStand">Стоп</button><button type="button" class="mini-act" id="bjDbl"' + (ph.length === 2 && chips >= bet * 2 ? '' : ' disabled') + '>Double</button></div>'
          : '<button type="button" class="g-btn" id="bjNext">' + (hand >= 5 || chips <= 0 ? 'Итог' : 'Следующая раздача') + '</button>') +
      '</div>';
    if (active) { $('#bjHit').onclick = hit; $('#bjStand').onclick = stand; $('#bjDbl').onclick = dbl; }
    else { $('#bjNext').onclick = deal; }
  }
  lobby();
}

/* --- higher / lower (styled cards) --- */
function startHigherLower() {
  var streak = 0, cur = null, prev = null, ended = false;
  gameCleanup = function () {};
  function lobby() { gameLobby('trending', 'Выше или ниже', 'Угадай, будет ли следующая карта выше или ниже текущей.', 'Начать', begin); }
  function draw() { return { s: rnd(4), r: 2 + rnd(13) }; }
  function begin() { streak = 0; cur = draw(); prev = null; ended = false; render(''); }
  function guess(dir) {
    if (ended) return;
    prev = cur; cur = draw();
    var ok = dir === 'hi' ? cur.r >= prev.r : cur.r <= prev.r;
    if (ok) { streak++; sfx('good'); render('верно! серия ' + streak); }
    else {
      ended = true; sfx('bad');
      gameFinish({ icon: 'trending', score: streak, numScore: streak, won: streak >= 4, unit: 'сер.', rank: streak >= 12 ? 'телепат' : streak >= 6 ? 'чуйка' : 'мимо', stats: 'Была серия из ' + streak + ' подряд', share: 'Выше или ниже: серия ' + streak, again: begin });
    }
  }
  function render(msg) {
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Серия: <b>' + streak + '</b></span><span>туз — старший</span></div>' +
        '<div class="card-row">' + (prev ? cardFaceHtml(prev, false) : '') + cardFaceHtml(cur, false) + '</div>' +
        '<div class="aim-hint">' + escHtml(msg || 'следующая карта выше или ниже?') + '</div>' +
        '<div class="mini-actions"><button type="button" class="mini-act on" id="hlHi">Выше ↑</button><button type="button" class="mini-act on" id="hlLo">Ниже ↓</button></div>' +
      '</div>';
    $('#hlHi').onclick = function () { guess('hi'); };
    $('#hlLo').onclick = function () { guess('lo'); };
  }
  lobby();
}

/* --- poker dice (SVG dot dice + 5 rounds) --- */
function startPokerDice() {
  var round = 0, total = 0, dice = [], held = [], rolls = 0, msg = '';
  gameCleanup = function () {};
  function lobby() { gameLobby('dice', 'Покер на костях', '5 раундов. Удерживай нужные кубики (до 3 бросков за раунд).', 'Начать', begin); }
  function roll() {
    for (var i = 0; i < 5; i++) if (!held[i]) dice[i] = 1 + rnd(6);
    rolls++; sfx('tap', rolls + 2); render();
  }
  function scoreHand() {
    var cnt = [0,0,0,0,0,0,0]; dice.forEach(function (d) { cnt[d]++; });
    var vals = cnt.slice(1).sort(function (a, b) { return b - a; });
    var sum = dice.reduce(function (a, b) { return a + b; }, 0);
    if (vals[0] === 5) return { s: 50 + sum, n: 'Покер!' };
    if (vals[0] === 4) return { s: 35 + sum, n: 'Каре' };
    if (vals[0] === 3 && vals[1] === 2) return { s: 30 + sum, n: 'Фулл-хаус' };
    if (vals[0] === 3) return { s: 18 + sum, n: 'Сет' };
    if (vals[0] === 2 && vals[1] === 2) return { s: 12 + sum, n: 'Две пары' };
    return { s: sum, n: 'Сумма' };
  }
  function take() {
    var res = scoreHand(); total += res.s; msg = res.n + ' +' + res.s; sfx('good');
    if (round >= 5) {
      gameFinish({ icon: 'dice', score: total, numScore: total, won: total >= 80, unit: 'очк', rank: total >= 180 ? 'шулер' : total >= 120 ? 'удачно' : 'хорошо', stats: '5 раундов сыграно', share: 'Покер на костях: ' + total, again: begin });
      return;
    }
    nextRound();
  }
  function nextRound() { round++; held = [false,false,false,false,false]; dice = [1,2,3,4,5]; rolls = 0; roll(); }
  function begin() { round = 0; total = 0; msg = ''; nextRound(); }
  function render() {
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Счёт: <b>' + total + '</b></span><span>Раунд ' + round + '/5 · бросок ' + rolls + '/3</span></div>' +
        '<div class="dice-row">' + dice.map(function (v, i) {
          return '<button type="button" class="dice-btn' + (held[i] ? ' held' : '') + '" data-i="' + i + '" aria-label="Кость ' + v + '">' + dieSvg(v) + '</button>';
        }).join('') + '</div>' +
        '<div class="aim-hint">' + escHtml(msg || 'тапни кубики, чтобы оставить их') + '</div>' +
        '<div class="mini-actions">' +
          '<button type="button" class="mini-act" id="pdRoll"' + (rolls >= 3 ? ' disabled' : '') + '>Бросить (' + (3 - rolls) + ')</button>' +
          '<button type="button" class="mini-act on" id="pdTake">Забрать (+' + scoreHand().s + ')</button>' +
        '</div>' +
      '</div>';
    $$('.dice-btn', gameBody).forEach(function (b) { b.onclick = function () { var i = parseInt(b.dataset.i, 10); held[i] = !held[i]; render(); }; });
    $('#pdRoll').onclick = roll;
    $('#pdTake').onclick = take;
  }
  lobby();
}

/* --- reactcolor (migrated from raw rAF to dt-safe startLoop) --- */
function startReactColor() {
  var stopFn = null, bag = timerBag(), COLORS = ['#ef4444','#3b82f6','#22c55e','#facc15'], NAMES = ['КРАСНЫЙ','СИНИЙ','ЗЕЛЁНЫЙ','ЖЁЛТЫЙ'];
  var target = 0, round = 0, times = [], shownAt = 0, active = false, curColor = 0, timer = 0;
  gameCleanup = function () { if (stopFn) stopFn(); bag.clear(); };
  function lobby() { gameLobby('aim', 'Цветной рефлекс', 'Жми только когда круг окрасится в заданный цвет. 5 раундов.', 'Начать', begin); }
  function begin() {
    if (stopFn) stopFn(); bag.clear(); round = 0; times = []; nextRound();
  }
  function nextRound() {
    if (round >= 5) {
      var avg = Math.round(times.reduce(function (a, b) { return a + b; }, 0) / times.length);
      gameFinish({ icon: 'aim', score: avg, numScore: avg, won: true, unit: 'мс', rank: avg < 300 ? 'молния' : avg < 420 ? 'чётко' : 'разогрев', stats: 'Попытки: ' + times.join(', ') + ' мс', share: 'Цветной рефлекс: ' + avg + ' мс', again: begin });
      return;
    }
    target = rnd(4); curColor = (target + 1 + rnd(3)) % 4; active = true; timer = 0.7 + Math.random() * 0.6; shownAt = 0;
    render();
    if (stopFn) stopFn();
    stopFn = startLoop(function (dt) {
      if (!active) return false;
      timer -= dt;
      if (timer <= 0) {
        if (shownAt > 0) curColor = (curColor + 1) % 4;
        else curColor = rnd(4);
        if (curColor === target && !shownAt) shownAt = performance.now ? performance.now() : Date.now();
        else if (curColor !== target) shownAt = 0;
        var dot = $('#rcDot'); if (dot) dot.style.background = COLORS[curColor];
        timer = curColor === target ? 1.1 : 0.65 + Math.random() * 0.45;
      }
      return active;
    });
  }
  function tap() {
    if (!active) return;
    if (curColor === target && shownAt > 0) {
      var ms = Math.max(80, Math.round((performance.now ? performance.now() : Date.now()) - shownAt));
      times.push(ms); round++; active = false; if (stopFn) stopFn(); sfx('good');
      bag.after(nextRound, 500);
    } else {
      sfx('bad'); haptic(18);
    }
  }
  function render() {
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Раунд ' + (round + 1) + '/5</span><span>Цель: <b>' + NAMES[target] + '</b></span></div>' +
        '<button type="button" id="rcDot" style="width:180px;height:180px;border-radius:50%;border:3px solid var(--strong);margin:20px auto;background:' + COLORS[curColor] + ';cursor:pointer" aria-label="Жми на нужный цвет"></button>' +
        '<div class="aim-hint">тапни, когда круг станет: ' + NAMES[target] + '</div>' +
      '</div>';
    $('#rcDot').onpointerdown = function (e) { e.preventDefault(); tap(); };
  }
  lobby();
}



/* --- frogger (3 lives, multi-level, swipe + D-pad) --- */
function startFrogger() {
  var N = 9, bag = timerBag(), px = 4, py = 8, lives = 3, level = 1, lanes = [], ended = false, stopStick = null;
  function kd(e) {
    if (e.key === 'ArrowUp') mv(0, -1); else if (e.key === 'ArrowDown') mv(0, 1);
    else if (e.key === 'ArrowLeft') mv(-1, 0); else if (e.key === 'ArrowRight') mv(1, 0);
  }
  function cleanup() { bag.clear(); document.removeEventListener('keydown', kd); if (stopStick) { stopStick(); stopStick = null; } }
  gameCleanup = cleanup;
  function lobby() { gameLobby('car', 'Дорога', 'Перебегай трассу с машинами. 3 жизни и растущая скорость по уровням.', 'Начать', begin); }
  function initLanes() {
    lanes = [];
    for (var y = 1; y < 8; y++) {
      if (y === 4) { lanes.push(null); continue; }
      var dir = y % 2 === 0 ? 1 : -1;
      var c0 = rnd(N); var cars = [c0, (c0 + 4) % N];
      lanes.push({ y: y, dir: dir, cars: cars, tick: 0, rate: Math.max(2, 6 - level) - (y % 2) });
    }
  }
  function begin() {
    cleanup(); px = 4; py = 8; lives = 3; level = 1; ended = false; initLanes();
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Уровень: <b id="frLvl">1</b></span><span>Жизни: <b id="frLives">3</b></span></div>' +
        '<div class="board-grid" id="frGrid" style="grid-template-columns:repeat(' + N + ',1fr);gap:2px;touch-action:none"></div>' +
        makeStickHtml('frStick') +
      '</div>';
    stopStick = mountStick($('#frStick'), function (dx, dy) { mv(dx, dy); }, { repeatMs: 145, initialDelayMs: 220 });
    var g = $('#frGrid'), st = null;
    g.addEventListener('pointerdown', function (e) {
      if (st) return;
      e.preventDefault();
      st = { x: e.clientX, y: e.clientY, pid: e.pointerId !== undefined ? e.pointerId : -1 };
      try { if (e.pointerId !== undefined && g.setPointerCapture) g.setPointerCapture(e.pointerId); } catch (ignore) {}
    });
    g.addEventListener('pointercancel', function (e) {
      if (st && e.pointerId !== undefined && st.pid !== -1 && e.pointerId !== st.pid) return;
      st = null;
    });
    g.addEventListener('pointerup', function (e) {
      if (!st) return;
      if (e.pointerId !== undefined && st.pid !== -1 && e.pointerId !== st.pid) return;
      var dx = e.clientX - st.x, dy = e.clientY - st.y; st = null;
      if (Math.abs(dx) < 16 && Math.abs(dy) < 16) return;
      if (Math.abs(dx) > Math.abs(dy)) mv(dx > 0 ? 1 : -1, 0); else mv(0, dy > 0 ? 1 : -1);
    });
    document.removeEventListener('keydown', kd); document.addEventListener('keydown', kd);
    render();
    bag.every(tick, 140);
  }
  function mv(dx, dy) {
    if (ended) return;
    px = Math.max(0, Math.min(N - 1, px + dx));
    py = Math.max(0, Math.min(N - 1, py + dy));
    sfx('tap', 2);
    if (py === 0) {
      level++; px = 4; py = 8; initLanes(); sfx('win'); haptic(12);
    } else checkHit();
    if (!ended) render();
  }
  function checkHit() {
    for (var i = 0; i < lanes.length; i++) {
      var l = lanes[i]; if (!l || l.y !== py) continue;
      if (l.cars.indexOf(px) >= 0) {
        lives--; sfx('bad'); haptic(22); px = 4; py = 8;
        if (lives <= 0) {
          ended = true; cleanup();
          gameFinish({ icon: 'car', score: level - 1, numScore: level - 1, won: level >= 2, unit: 'ур.', rank: level >= 4 ? 'гонщик' : level >= 2 ? 'перешёл!' : 'сбили', stats: 'Пройдено дорог: ' + (level - 1), share: 'Дорога: уровень ' + level, again: begin });
        }
        return;
      }
    }
  }
  function tick() {
    if (ended) return;
    lanes.forEach(function (l) {
      if (!l) return;
      l.tick++;
      if (l.tick >= l.rate) { l.tick = 0; l.cars = l.cars.map(function (c) { return (c + l.dir + N) % N; }); }
    });
    checkHit();
    if (!ended) render();
  }
  function render() {
    var html = '';
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
      var isCar = lanes.some(function (l) { return l && l.y === y && l.cars.indexOf(x) >= 0; });
      var bg = y === 0 ? 'color-mix(in srgb, var(--ok) 25%, var(--surface))' : (y === 4 || y === 8) ? 'var(--surface-2)' : 'var(--surface)';
      var inner = (x === px && y === py) ? '<span style="width:72%;height:72%;border-radius:50%;background:var(--accent)"></span>'
        : isCar ? '<span style="width:86%;height:62%;border-radius:4px;background:var(--danger)"></span>' : '';
      html += '<div style="aspect-ratio:1;display:grid;place-items:center;background:' + bg + ';border-radius:2px;pointer-events:none">' + inner + '</div>';
    }
    var lv = $('#frLvl'); if (lv) lv.textContent = String(level);
    var li = $('#frLives'); if (li) li.textContent = String(lives);
    var g = $('#frGrid'); if (g) g.innerHTML = html;
  }
  lobby();
}

/* --- pacman (3 lives, 4 corner power pellets + edible ghosts, swipe + D-pad) --- */
function startPacman() {
  var MAP = [
    '###########',
    '#o...#...o#',
    '#.#..#..#.#',
    '#.........#',
    '#.#.#.#.#.#',
    '#...# #...#',
    '#.#.###.#.#',
    '#.........#',
    '#.#..#..#.#',
    '#o...#...o#',
    '###########'
  ];
  var N = 11, bag = timerBag(), px = 5, py = 7, dir = [0, 0], dots = {}, powers = {}, ghosts = [], frightT = 0, score = 0, lives = 3, level = 1, ended = false, stopStick = null;
  function kd(e) {
    if (e.key === 'ArrowUp') dir = [0, -1]; else if (e.key === 'ArrowDown') dir = [0, 1];
    else if (e.key === 'ArrowLeft') dir = [-1, 0]; else if (e.key === 'ArrowRight') dir = [1, 0];
  }
  function cleanup() { bag.clear(); document.removeEventListener('keydown', kd); if (stopStick) { stopStick(); stopStick = null; } }
  gameCleanup = cleanup;
  function lobby() { gameLobby('pac', 'Пакман', 'Собирай точки и угловые энерджайзеры — тогда призраков можно съесть! 3 жизни.', 'Начать', begin); }
  function resetBoard() {
    dots = {}; powers = {};
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
      if (MAP[y][x] === '.') dots[x + ',' + y] = 1;
      if (MAP[y][x] === 'o') powers[x + ',' + y] = 1;
    }
    px = 5; py = 7; dir = [0, 0]; frightT = 0;
    ghosts = [{ x: 1, y: 3 }, { x: 9, y: 3 }];
  }
  function begin() {
    cleanup(); score = 0; lives = 3; level = 1; ended = false; resetBoard();
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Счёт: <b id="pmScore">0</b></span><span id="pmInfo">Ур.1 · жизни: 3</span></div>' +
        '<div class="board-grid" id="pmGrid" style="grid-template-columns:repeat(' + N + ',1fr);gap:0;touch-action:none"></div>' +
        makeStickHtml('pmStick') +
      '</div>';
    stopStick = mountStick($('#pmStick'), function (dx, dy) { dir = [dx, dy]; }, { repeatMs: 0 });
    var g = $('#pmGrid'), st = null;
    g.addEventListener('pointerdown', function (e) {
      if (st) return;
      e.preventDefault();
      st = { x: e.clientX, y: e.clientY, pid: e.pointerId !== undefined ? e.pointerId : -1 };
      try { if (e.pointerId !== undefined && g.setPointerCapture) g.setPointerCapture(e.pointerId); } catch (ignore) {}
    });
    g.addEventListener('pointercancel', function (e) {
      if (st && e.pointerId !== undefined && st.pid !== -1 && e.pointerId !== st.pid) return;
      st = null;
    });
    g.addEventListener('pointerup', function (e) {
      if (!st) return;
      if (e.pointerId !== undefined && st.pid !== -1 && e.pointerId !== st.pid) return;
      var dx = e.clientX - st.x, dy = e.clientY - st.y; st = null;
      if (Math.abs(dx) < 16 && Math.abs(dy) < 16) return;
      dir = Math.abs(dx) > Math.abs(dy) ? [dx > 0 ? 1 : -1, 0] : [0, dy > 0 ? 1 : -1];
    });
    document.removeEventListener('keydown', kd); document.addEventListener('keydown', kd);
    render();
    bag.every(tick, 220);
  }
  function isWall(x, y) { return x < 0 || y < 0 || x >= N || y >= N || MAP[y][x] === '#'; }
  function tick() {
    if (ended) return;
    if (dir[0] || dir[1]) {
      var nx = px + dir[0], ny = py + dir[1];
      if (!isWall(nx, ny)) { px = nx; py = ny; }
    }
    var pk = px + ',' + py;
    if (dots[pk]) { delete dots[pk]; score += 10; sfx('tap', 4); }
    if (powers[pk]) { delete powers[pk]; score += 30; frightT = 22; sfx('clear'); }
    if (frightT > 0) frightT--;
    function handleGhostHit(g) {
      if (g.x !== px || g.y !== py) return false;
      if (frightT > 0) { score += 100; g.x = 5; g.y = 5; sfx('clear'); return false; }
      lives--; sfx('bad'); haptic(22); px = 5; py = 7; dir = [0, 0];
      ghosts = [{ x: 1, y: 3 }, { x: 9, y: 3 }];
      if (lives <= 0) {
        ended = true; cleanup();
        gameFinish({ icon: 'pac', score: score, numScore: score, won: score >= 200, unit: 'очк', mode: 'ур. ' + level, rank: score >= 800 ? 'легенда' : score >= 400 ? 'отлично' : 'съеден', stats: 'Уровень: ' + level, share: 'Пакман: ' + score + ' очков', again: begin });
      }
      return true;
    }
    for (var gi0 = 0; gi0 < ghosts.length && !ended; gi0++) {
      if (handleGhostHit(ghosts[gi0])) break;
    }
    if (ended) return;
    var lostLife = false;
    for (var gi = 0; gi < ghosts.length && !ended && !lostLife; gi++) {
      var g = ghosts[gi];
      var opts = [[1,0],[-1,0],[0,1],[0,-1]].filter(function (d) { return !isWall(g.x + d[0], g.y + d[1]); });
      if (!opts.length) continue;
      opts.sort(function (a, b) {
        var da = Math.abs(g.x + a[0] - px) + Math.abs(g.y + a[1] - py);
        var db = Math.abs(g.x + b[0] - px) + Math.abs(g.y + b[1] - py);
        return frightT > 0 ? db - da : (rnd(4) === 0 ? Math.random() - 0.5 : da - db);
      });
      g.x += opts[0][0]; g.y += opts[0][1];
      if (handleGhostHit(g)) lostLife = true;
    }
    if (ended) return;
    if (!Object.keys(dots).length && !Object.keys(powers).length) {
      level++; score += 150; resetBoard(); sfx('win');
    }
    render();
  }
  function render() {
    var html = '';
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
      var k = x + ',' + y, inner = '';
      var hasG = ghosts.some(function (g) { return g.x === x && g.y === y; });
      if (MAP[y][x] === '#') inner = '';
      else if (x === px && y === py) inner = '<span class="pac-man"></span>';
      else if (hasG) inner = '<span class="pac-ghost"' + (frightT > 0 ? ' style="background:#38bdf8"' : '') + '></span>';
      else if (powers[k]) inner = '<span class="pac-target" style="background:#facc15"></span>';
      else if (dots[k]) inner = '<span class="pac-dot"></span>';
      html += '<div class="pac-cell' + (MAP[y][x] === '#' ? ' wall' : '') + '" style="pointer-events:none">' + inner + '</div>';
    }
    var sc = $('#pmScore'); if (sc) sc.textContent = String(score);
    var inf = $('#pmInfo'); if (inf) inf.textContent = 'Ур.' + level + ' · жизни: ' + lives;
    var g = $('#pmGrid'); if (g) g.innerHTML = html;
  }
  lobby();
}

/* --- order (Schulte table 3x3 / 4x4 / 5x5) --- */
var ORDER_SIZE = 4;
function startOrder() {
  var N = 4, nums = [], next = 1, begun = 0, bag = timerBag(), ended = false;
  gameCleanup = bag.clear;
  function lobby() {
    gameLobby('order', 'Порядок', 'Таблица Шульте: найди числа от 1 до N² на скорость.', 'Начать', begin, {
      modes: [{ id: 3, label: '3×3' }, { id: 4, label: '4×4' }, { id: 5, label: '5×5' }],
      current: ORDER_SIZE,
      onMode: function (m) { ORDER_SIZE = m; }
    });
  }
  function begin() {
    bag.clear(); N = ORDER_SIZE; next = 1; ended = false; begun = Date.now();
    nums = shuffleArr(Array.from({ length: N * N }, function (_, i) { return i + 1; }));
    render();
    bag.every(function () { var t = $('#ordTime'); if (t && !ended) t.textContent = ((Date.now() - begun) / 1000).toFixed(1) + ' с'; }, 100);
  }
  function tap(v) {
    if (ended) return;
    if (v === next) {
      next++; sfx('tap', v % 10);
      if (next > N * N) {
        ended = true; bag.clear();
        var sec = parseFloat(((Date.now() - begun) / 1000).toFixed(1));
        gameFinish({ icon: 'order', score: sec.toFixed(1), numScore: sec, won: true, unit: 'с', mode: N + '×' + N, rank: sec < (N * N * 0.8) ? 'молния' : 'готово', stats: 'Таблица Шульте ' + N + '×' + N, share: 'Порядок ' + N + '×' + N + ': ' + sec.toFixed(1) + ' с', again: begin });
        return;
      }
      render();
    } else sfx('bad');
  }
  function render() {
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Ищи: <b>' + next + '</b></span><span id="ordTime">' + ((Date.now() - begun) / 1000).toFixed(1) + ' с</span></div>' +
        '<div class="board-grid" style="grid-template-columns:repeat(' + N + ',1fr);gap:6px">' +
          nums.map(function (v) {
            var done = v < next;
            return '<button type="button" class="board-cell' + (done ? ' ws-found' : '') + '" data-v="' + v + '" style="font-size:' + (N === 5 ? 18 : 22) + 'px">' + v + '</button>';
          }).join('') +
        '</div>' +
      '</div>';
    $$('.board-cell', gameBody).forEach(function (b) { b.onclick = function () { tap(parseInt(b.dataset.v, 10)); }; });
  }
  lobby();
}

/* --- queens (6x6 / 8x8 + timer) --- */
var QUEENS_N = 8;
function startQueens() {
  var N = 8, q = {}, begun = 0, bag = timerBag(), ended = false;
  gameCleanup = bag.clear;
  function lobby() {
    gameLobby('crown', 'Ферзи', 'Расставь ферзей так, чтобы никто не бил друг друга по линиям и диагоналям.', 'Начать', begin, {
      modes: [{ id: 6, label: '6×6' }, { id: 8, label: '8×8' }],
      current: QUEENS_N,
      onMode: function (m) { QUEENS_N = m; }
    });
  }
  function begin() { bag.clear(); N = QUEENS_N; q = {}; ended = false; begun = Date.now(); render(); bag.every(function () { var t = $('#qqTime'); if (t) t.textContent = Math.round((Date.now() - begun) / 1000) + ' с'; }, 500); }
  function render() {
    var count = 0, anyBad = false, cells = '';
    for (var i = 0; i < N * N; i++) {
      var has = !!q[i]; if (has) count++;
      var bad = has && MonoCore.queensConflicts(q, i, N).length > 0;
      if (bad) anyBad = true;
      var shade = (Math.floor(i / N) + (i % N)) % 2 === 0 ? 'chk-dark' : '';
      cells += '<button type="button" class="board-cell ' + shade + (bad ? ' sudoku-bad' : '') + '" data-i="' + i + '" style="font-size:22px">' + (has ? '♛' : '') + '</button>';
    }
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Ферзи: <b>' + count + '/' + N + '</b></span><span id="qqTime">' + Math.round((Date.now() - begun) / 1000) + ' с</span></div>' +
        '<div class="board-grid" style="grid-template-columns:repeat(' + N + ',1fr);gap:2px">' + cells + '</div>' +
        '<div class="aim-hint">' + (anyBad ? 'есть бьющие пары' : 'поставь всех ферзей без конфликтов') + '</div>' +
        '<button type="button" class="mini-act" id="qqReset">Очистить</button>' +
      '</div>';
    $$('.board-cell', gameBody).forEach(function (b) {
      b.onclick = function () {
        if (ended) return;
        var idx = parseInt(b.dataset.i, 10);
        if (q[idx]) delete q[idx]; else q[idx] = true;
        sfx('tap');
        var cnt = Object.keys(q).length;
        var ok = cnt === N && Object.keys(q).every(function (k) { return MonoCore.queensConflicts(q, parseInt(k, 10), N).length === 0; });
        if (ok) {
          ended = true; bag.clear();
          var sec = Math.round((Date.now() - begun) / 1000);
          gameFinish({ icon: 'crown', score: sec, numScore: sec, won: true, unit: 'с', mode: N + '×' + N, rank: 'задача решена', stats: N + ' ферзей за ' + sec + ' с', share: 'Ферзи ' + N + '×' + N + ' за ' + sec + ' с', again: begin });
          return;
        }
        render();
      };
    });
    $('#qqReset').onclick = function () { q = {}; render(); };
  }
  lobby();
}



/* =====================================================================
   FINAL UPGRADED CLASSICS (100% alignment with GAME_INFO & Scoreboard)
   ===================================================================== */

/* --- lights (move counter + par + Reset) --- */
var LIGHTS_N = 3;
function startLights() {
  var N = LIGHTS_N, g = [], moves = 0, ended = false;
  gameCleanup = function () {};
  function lobby() {
    gameLobby('grid', 'Погаси свет', 'Нажатие переключает клетку и соседей. Погаси все клетки за минимум ходов.', 'Начать', begin, {
      modes: [{ id: 3, label: '3×3' }, { id: 4, label: '4×4' }, { id: 5, label: '5×5' }],
      current: LIGHTS_N,
      onMode: function (m) { LIGHTS_N = m; }
    });
  }
  function flip(i) {
    var r = Math.floor(i / N), c = i % N;
    [[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(function (d) {
      var nr = r + d[0], nc = c + d[1];
      if (nr >= 0 && nc >= 0 && nr < N && nc < N) g[nr * N + nc] ^= 1;
    });
  }
  function begin() {
    N = LIGHTS_N; moves = 0; ended = false;
    g = new Array(N * N).fill(0);
    var clicks = N === 3 ? 5 : N === 4 ? 7 : 9;
    for (var k = 0; k < clicks; k++) flip(rnd(N * N));
    if (g.every(function (v) { return v === 0; })) flip(rnd(N * N));
    render();
  }
  function tap(i) {
    if (ended) return;
    flip(i); moves++; sfx('tap', 3);
    if (g.every(function (v) { return v === 0; })) {
      ended = true;
      gameFinish({
        icon: 'grid', score: moves, numScore: moves, won: true, unit: 'ход',
        mode: N + '×' + N,
        rank: moves <= N * N ? 'логик!' : 'погасил всё',
        stats: 'Поле ' + N + '×' + N + ' погашено за ' + moves + ' ходов',
        share: 'Погаси свет ' + N + '×' + N + ': ' + moves + ' ходов',
        again: begin
      });
      return;
    }
    render();
  }
  function render() {
    var lit = g.filter(Boolean).length;
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Ходов: <b>' + moves + '</b></span><span>Горит: <b>' + lit + '</b></span></div>' +
        '<div class="board-grid" style="grid-template-columns:repeat(' + N + ',1fr);gap:6px;max-width:290px">' +
          g.map(function (v, i) {
            return '<button type="button" class="board-cell" data-i="' + i + '" style="background:' + (v ? 'var(--accent)' : 'var(--surface)') + ';border-color:' + (v ? 'var(--accent)' : 'var(--border-strong)') + '" aria-label="Клетка ' + (i + 1) + '"></button>';
          }).join('') +
        '</div>' +
        '<div class="mini-actions"><button type="button" class="mini-act" id="lgReset">Новое поле</button></div>' +
      '</div>';
    $$('.board-cell', gameBody).forEach(function (b) { b.onclick = function () { tap(parseInt(b.dataset.i, 10)); }; });
    $('#lgReset').onclick = begin;
  }
  lobby();
}

/* --- p15 (multi-tile strip slide + swipe) --- */
var P15_N = 4;
function startP15() {
  var N = P15_N, tiles = [], moves = 0, begun = 0, bag = timerBag(), ended = false;
  gameCleanup = bag.clear;
  function lobby() {
    gameLobby('puzzle', 'Пятнашки', 'Тапай любую плитку в строке или столбце с пустой — сдвинется весь ряд!', 'Начать', begin, {
      modes: [{ id: 3, label: '3×3' }, { id: 4, label: '4×4' }],
      current: P15_N,
      onMode: function (m) { P15_N = m; }
    });
  }
  function isSolved() {
    for (var i = 0; i < N * N - 1; i++) if (tiles[i] !== i + 1) return false;
    return tiles[N * N - 1] === 0;
  }
  function begin() {
    bag.clear(); N = P15_N; moves = 0; ended = false; begun = Date.now();
    tiles = []; for (var i = 1; i < N * N; i++) tiles.push(i); tiles.push(0);
    var blank = N * N - 1;
    for (var k = 0; k < N * N * 12; k++) {
      var br = Math.floor(blank / N), bc = blank % N, opts = [];
      if (br > 0) opts.push(blank - N); if (br < N - 1) opts.push(blank + N);
      if (bc > 0) opts.push(blank - 1); if (bc < N - 1) opts.push(blank + 1);
      var pick = opts[rnd(opts.length)];
      tiles[blank] = tiles[pick]; tiles[pick] = 0; blank = pick;
    }
    if (isSolved()) { tiles[N * N - 1] = tiles[N * N - 2]; tiles[N * N - 2] = 0; }
    render();
    bag.every(function () { var t = $('#p15Time'); if (t && !ended) t.textContent = ((Date.now() - begun) / 1000).toFixed(1) + ' с'; }, 100);
  }
  function tap(idx) {
    if (ended) return;
    var blank = tiles.indexOf(0);
    var r = Math.floor(idx / N), c = idx % N, br = Math.floor(blank / N), bc = blank % N;
    if (r === br && c !== bc) {
      var step = c < bc ? -1 : 1;
      for (var col = bc; col !== c; col += step) tiles[r * N + col] = tiles[r * N + col + step];
      tiles[idx] = 0; moves++; sfx('tap', 2);
    } else if (c === bc && r !== br) {
      var stepR = r < br ? -1 : 1;
      for (var row = br; row !== r; row += stepR) tiles[row * N + c] = tiles[(row + stepR) * N + c];
      tiles[idx] = 0; moves++; sfx('tap', 2);
    } else return;
    if (isSolved()) {
      ended = true; bag.clear();
      var sec = ((Date.now() - begun) / 1000).toFixed(1);
      gameFinish({ icon: 'puzzle', score: moves, numScore: moves, won: true, unit: 'ход', mode: N + '×' + N, rank: moves <= (N === 3 ? 25 : 65) ? 'быстро' : 'собрано', stats: 'Время: ' + sec + ' с', share: 'Пятнашки ' + N + '×' + N + ': ' + moves + ' ходов', again: begin });
      return;
    }
    render();
  }
  function render() {
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Ходов: <b>' + moves + '</b></span><span id="p15Time">' + ((Date.now() - begun) / 1000).toFixed(1) + ' с</span></div>' +
        '<div class="board-grid" id="p15Grid" style="grid-template-columns:repeat(' + N + ',1fr);gap:6px;max-width:300px;touch-action:none">' +
          tiles.map(function (v, i) {
            var ok = v > 0 && v === i + 1;
            return v ? '<button type="button" class="board-cell' + (ok ? ' ws-found' : '') + '" data-i="' + i + '" style="font-size:22px;font-weight:700">' + v + '</button>'
              : '<div style="aspect-ratio:1"></div>';
          }).join('') +
        '</div>' +
      '</div>';
    var g = $('#p15Grid'), st = null, didSwipe = false;
    $$('.board-cell', gameBody).forEach(function (b) { b.onclick = function () { if (didSwipe) { didSwipe = false; return; } tap(parseInt(b.dataset.i, 10)); }; });
    g.addEventListener('pointerdown', function (e) {
      if (st) return;
      didSwipe = false;
      st = { x: e.clientX, y: e.clientY, pid: e.pointerId !== undefined ? e.pointerId : -1 };
      try { if (e.pointerId !== undefined && g.setPointerCapture) g.setPointerCapture(e.pointerId); } catch (ignore) {}
    });
    g.addEventListener('pointercancel', function (e) {
      if (st && e.pointerId !== undefined && st.pid !== -1 && e.pointerId !== st.pid) return;
      st = null; didSwipe = false;
    });
    g.addEventListener('pointerup', function (e) {
      if (!st) return;
      if (e.pointerId !== undefined && st.pid !== -1 && e.pointerId !== st.pid) return;
      var dx = e.clientX - st.x, dy = e.clientY - st.y; st = null;
      if (Math.abs(dx) < 22 && Math.abs(dy) < 22) return;
      didSwipe = true;
      var blank = tiles.indexOf(0), br = Math.floor(blank / N), bc = blank % N;
      var tr = br, tc = bc;
      if (Math.abs(dx) > Math.abs(dy)) tc = dx > 0 ? bc - 1 : bc + 1;
      else tr = dy > 0 ? br - 1 : br + 1;
      if (tr >= 0 && tc >= 0 && tr < N && tc < N) tap(tr * N + tc);
    });
  }
  lobby();
}

/* --- battleship (Hunt + Target smart AI + fleet counter) --- */
function startBattleship() {
  var N = 6, FLEET = [3, 2, 2, 1], pGrid = [], eGrid = [], pShot = [], eShot = [], targetQ = [], over = false, msg = '';
  gameCleanup = function () {};
  function lobby() { gameLobby('boat', 'Морской бой', 'Флот: 3, 2, 2, 1. ИИ использует режим добивания (Hunt + Target).', 'Начать', begin); }
  function placeFleet() {
    var g = new Array(N * N).fill(0);
    FLEET.forEach(function (len) {
      for (var t = 0; t < 200; t++) {
        var h = rnd(2) === 0, r = rnd(N), c = rnd(N);
        if (h && c + len > N) continue;
        if (!h && r + len > N) continue;
        var ok = true;
        for (var i = 0; i < len; i++) {
          var rr = r + (h ? 0 : i), cc = c + (h ? i : 0);
          for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
            var nr = rr + dy, nc = cc + dx;
            if (nr >= 0 && nc >= 0 && nr < N && nc < N && g[nr * N + nc]) ok = false;
          }
        }
        if (ok) {
          for (var j = 0; j < len; j++) g[(r + (h ? 0 : j)) * N + (c + (h ? j : 0))] = len;
          break;
        }
      }
    });
    return g;
  }
  function begin() {
    pGrid = placeFleet(); eGrid = placeFleet();
    pShot = new Array(N * N).fill(0); eShot = new Array(N * N).fill(0);
    targetQ = []; over = false; msg = 'стреляй по вражескому полю';
    render();
  }
  function remainDecks(g, s) {
    var cnt = 0;
    for (var i = 0; i < N * N; i++) if (g[i] > 0 && s[i] !== 2) cnt++;
    return cnt;
  }
  function aiShoot() {
    var pick = -1;
    while (targetQ.length) {
      var cand = targetQ.shift();
      if (!eShot[cand]) { pick = cand; break; }
    }
    if (pick < 0) {
      var parity = [], rest = [];
      for (var i = 0; i < N * N; i++) {
        if (!eShot[i]) {
          if ((Math.floor(i / N) + (i % N)) % 2 === 0) parity.push(i);
          else rest.push(i);
        }
      }
      var pool = parity.length ? parity : rest;
      pick = pool[rnd(pool.length)];
    }
    if (pick === undefined || pick < 0) return;
    if (pGrid[pick] > 0) {
      eShot[pick] = 2; sfx('bad');
      var r = Math.floor(pick / N), c = pick % N;
      [[0,1],[0,-1],[1,0],[-1,0]].forEach(function (d) {
        var nr = r + d[0], nc = c + d[1];
        if (nr >= 0 && nc >= 0 && nr < N && nc < N && !eShot[nr * N + nc]) targetQ.push(nr * N + nc);
      });
    } else {
      eShot[pick] = 1;
    }
    if (remainDecks(pGrid, eShot) === 0) {
      over = true;
      gameFinish({ icon: 'boat', score: 'утоп', numScore: 0, won: false, rank: 'поражение', stats: 'Твой флот потоплен', share: 'Морской бой: поражение', again: begin });
    }
  }
  function shoot(i) {
    if (over || pShot[i]) return;
    if (eGrid[i] > 0) {
      pShot[i] = 2; msg = 'Попадание!'; sfx('clear'); haptic(12);
      if (remainDecks(eGrid, pShot) === 0) {
        over = true;
        gameFinish({ icon: 'boat', score: 'потоп', numScore: 1, won: true, rank: 'победа', stats: 'Все вражеские корабли на дне!', share: 'Морской бой: победа!', again: begin });
        return;
      }
    } else {
      pShot[i] = 1; msg = 'Мимо — ход ИИ'; sfx('tap');
      aiShoot();
    }
    if (!over) render();
  }
  function render() {
    var eLeft = remainDecks(eGrid, pShot), pLeft = remainDecks(pGrid, eShot);
    var eHtml = eGrid.map(function (_, i) {
      var st = pShot[i], bg = st === 2 ? 'var(--danger)' : st === 1 ? 'var(--surface-3)' : 'var(--surface)';
      return '<button type="button" class="board-cell" data-i="' + i + '" style="background:' + bg + (st === 2 ? ';color:#fff' : '') + ';font-size:15px">' + (st === 2 ? '×' : st === 1 ? '·' : '') + '</button>';
    }).join('');
    var pHtml = pGrid.map(function (v, i) {
      var st = eShot[i], bg = st === 2 ? 'var(--danger)' : v ? 'color-mix(in srgb, var(--accent) 45%, var(--surface))' : st === 1 ? 'var(--surface-3)' : 'var(--surface)';
      return '<div style="aspect-ratio:1;display:grid;place-items:center;border:1px solid var(--border);border-radius:3px;background:' + bg + (st === 2 ? ';color:#fff' : '') + ';font-size:12px">' + (st === 2 ? '×' : st === 1 ? '·' : '') + '</div>';
    }).join('');
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Враг: <b>' + eLeft + '</b> палуб</span><span>Ты: <b>' + pLeft + '</b> палуб</span></div>' +
        '<div class="board-grid" style="grid-template-columns:repeat(6,1fr);gap:3px;max-width:290px">' + eHtml + '</div>' +
        '<div class="aim-hint">' + escHtml(msg) + '</div>' +
        '<div class="board-grid" style="grid-template-columns:repeat(6,1fr);gap:2px;max-width:168px">' + pHtml + '</div>' +
      '</div>';
    $$('.board-cell', gameBody).forEach(function (b) { b.onclick = function () { shoot(parseInt(b.dataset.i, 10)); }; });
  }
  lobby();
}

/* --- checkers (mandatory capture + multi-jump chains + kings + 2-ply AI) --- */
function startCheckers() {
  var b = [], kings = {}, sel = -1, lockIdx = -1, aiLockIdx = -1, turn = 1, bag = timerBag(), over = false, quiet = 0;
  gameCleanup = bag.clear;
  function lobby() { gameLobby('checkers', 'Шашки', 'Обязательное взятие, цепочки ударов и дамки. Ты — лаймовые снизу.', 'Начать', begin); }
  function begin() {
    bag.clear();
    b = new Array(64).fill(0); kings = {}; sel = -1; lockIdx = -1; aiLockIdx = -1; turn = 1; over = false; quiet = 0;
    for (var y = 0; y < 3; y++) for (var x = 0; x < 8; x++) if ((x + y) % 2 === 1) b[y * 8 + x] = 2;
    for (var y2 = 5; y2 < 8; y2++) for (var x2 = 0; x2 < 8; x2++) if ((x2 + y2) % 2 === 1) b[y2 * 8 + x2] = 1;
    render();
  }
  function dirsFor(idx, side, ks) {
    if (ks[idx]) return [[-1,-1],[1,-1],[-1,1],[1,1]];
    return side === 1 ? [[-1,-1],[-1,1]] : [[1,-1],[1,1]];
  }
  function capsFrom(state, ks, idx, side) {
    var r = Math.floor(idx / 8), c = idx % 8, opp = side === 1 ? 2 : 1, out = [];
    dirsFor(idx, side, ks).forEach(function (d) {
      var mr = r + d[0], mc = c + d[1], jr = r + d[0] * 2, jc = c + d[1] * 2;
      if (jr >= 0 && jc >= 0 && jr < 8 && jc < 8 && state[mr * 8 + mc] === opp && state[jr * 8 + jc] === 0) {
        out.push({ from: idx, to: jr * 8 + jc, cap: mr * 8 + mc });
      }
    });
    return out;
  }
  function movesForSide(state, ks, side) {
    var caps = [], step = [];
    for (var i = 0; i < 64; i++) {
      if (state[i] !== side) continue;
      caps = caps.concat(capsFrom(state, ks, i, side));
      var r = Math.floor(i / 8), c = i % 8;
      dirsFor(i, side, ks).forEach(function (d) {
        var nr = r + d[0], nc = c + d[1];
        if (nr >= 0 && nc >= 0 && nr < 8 && nc < 8 && state[nr * 8 + nc] === 0) step.push({ from: i, to: nr * 8 + nc, cap: -1 });
      });
    }
    return caps.length ? caps : step;
  }
  function applyMove(state, ks, mv, side) {
    state[mv.to] = side; state[mv.from] = 0;
    if (ks[mv.from]) { delete ks[mv.from]; ks[mv.to] = 1; }
    if (mv.cap >= 0) { state[mv.cap] = 0; delete ks[mv.cap]; }
    var tr = Math.floor(mv.to / 8);
    if ((side === 1 && tr === 0) || (side === 2 && tr === 7)) ks[mv.to] = 1;
  }
  function evalBoard(state, ks) {
    var s = 0;
    for (var i = 0; i < 64; i++) {
      if (state[i] === 2) s += ks[i] ? 5 : 2 + Math.floor(i / 8) * 0.1;
      else if (state[i] === 1) s -= ks[i] ? 5 : 2 + (7 - Math.floor(i / 8)) * 0.1;
    }
    return s;
  }
  function finishCheck(nextSide) {
    var c1 = b.filter(function (v) { return v === 1; }).length;
    var c2 = b.filter(function (v) { return v === 2; }).length;
    if (c1 === 0 || (nextSide === 1 && movesForSide(b, kings, 1).length === 0)) {
      over = true; bag.clear(); gameFinish({ icon: 'checkers', score: 'ИИ', numScore: 0, won: false, rank: 'поражение', stats: 'Осталось фигур: ' + c1, share: 'Шашки: поражение', again: begin }); return true;
    }
    if (c2 === 0 || (nextSide === 2 && movesForSide(b, kings, 2).length === 0)) {
      over = true; bag.clear(); gameFinish({ icon: 'checkers', score: 'ты', numScore: 1, won: true, rank: 'победа', stats: 'Осталось фигур: ' + c1, share: 'Шашки: победа!', again: begin }); return true;
    }
    if (quiet >= 40) {
      over = true; bag.clear(); gameFinish({ icon: 'checkers', score: c1 > c2 ? 'ты' : c1 < c2 ? 'ИИ' : '=', numScore: c1 > c2 ? 1 : 0, won: c1 > c2, rank: c1 === c2 ? 'ничья' : 'по материалу', stats: '40 ходов без взятий', share: 'Шашки: ничья', again: begin }); return true;
    }
    return false;
  }
  function aiTurn() {
    if (over) return;
    var mvs = aiLockIdx >= 0 ? capsFrom(b, kings, aiLockIdx, 2) : movesForSide(b, kings, 2);
    if (!mvs.length) { aiLockIdx = -1; finishCheck(2); return; }
    var bestMv = mvs[0], bestSc = -999;
    mvs.forEach(function (mv) {
      var nb = b.slice(), nk = Object.assign({}, kings);
      applyMove(nb, nk, mv, 2);
      // 2-ply lookahead: worst human reply
      var hm = movesForSide(nb, nk, 1);
      var sc = evalBoard(nb, nk);
      if (hm.length) {
        var minH = 999;
        hm.forEach(function (h) {
          var nb2 = nb.slice(), nk2 = Object.assign({}, nk);
          applyMove(nb2, nk2, h, 1);
          var e = evalBoard(nb2, nk2);
          if (e < minH) minH = e;
        });
        sc = minH;
      }
      if (sc > bestSc) { bestSc = sc; bestMv = mv; }
    });
    applyMove(b, kings, bestMv, 2);
    quiet = bestMv.cap >= 0 ? 0 : quiet + 1;
    if (bestMv.cap >= 0 && capsFrom(b, kings, bestMv.to, 2).length) {
      aiLockIdx = bestMv.to;
      render();
      bag.after(function () { if (!over) aiTurn(); }, 220);
      return;
    }
    aiLockIdx = -1; turn = 1;
    if (!finishCheck(1)) render();
  }
  function tap(i) {
    if (over || turn !== 1) return;
    var legal = lockIdx >= 0 ? capsFrom(b, kings, lockIdx, 1) : movesForSide(b, kings, 1);
    if (sel >= 0) {
      var mv = legal.find(function (m) { return m.from === sel && m.to === i; });
      if (mv) {
        applyMove(b, kings, mv, 1);
        quiet = mv.cap >= 0 ? 0 : quiet + 1;
        sfx(mv.cap >= 0 ? 'clear' : 'tap');
        if (mv.cap >= 0 && capsFrom(b, kings, mv.to, 1).length) {
          lockIdx = mv.to; sel = mv.to; render(); return;
        }
        lockIdx = -1; sel = -1;
        if (finishCheck(2)) return;
        turn = 2;
        render();
        bag.after(function () { if (!over) aiTurn(); }, 220);
        return;
      }
    }
    if (lockIdx < 0 && b[i] === 1 && legal.some(function (m) { return m.from === i; })) {
      sel = i; render();
    }
  }
  function render() {
    var legal = lockIdx >= 0 ? capsFrom(b, kings, lockIdx, 1) : movesForSide(b, kings, 1);
    var dests = {};
    if (sel >= 0) legal.filter(function (m) { return m.from === sel; }).forEach(function (m) { dests[m.to] = 1; });
    var mustCap = legal.some(function (m) { return m.cap >= 0; });
    var html = b.map(function (v, i) {
      var dark = (Math.floor(i / 8) + (i % 8)) % 2 === 1;
      var cls = 'board-cell' + (dark ? ' chk-dark' : '') + (i === sel ? ' sel' : '');
      var inner = v === 1 ? '<span style="width:74%;height:74%;border-radius:50%;background:var(--accent);display:grid;place-items:center;color:var(--on-accent);font-size:12px">' + (kings[i] ? '♛' : '') + '</span>'
        : v === 2 ? '<span style="width:74%;height:74%;border-radius:50%;background:var(--danger);display:grid;place-items:center;color:#fff;font-size:12px">' + (kings[i] ? '♛' : '') + '</span>'
        : dests[i] ? '<span class="rev-hint"></span>' : '';
      return '<button type="button" class="' + cls + '" data-i="' + i + '">' + inner + '</button>';
    }).join('');
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Ты — лайм</span><span>' + (mustCap ? 'обязательное взятие!' : 'твой ход') + '</span></div>' +
        '<div class="board-grid" style="grid-template-columns:repeat(8,1fr);gap:1px">' + html + '</div>' +
      '</div>';
    $$('.board-cell', gameBody).forEach(function (el) { el.onclick = function () { tap(parseInt(el.dataset.i, 10)); }; });
  }
  lobby();
}

/* --- nonogram (Fill / X-mark toggle + drag paint + 16 5x5 + 10 8x8) --- */
var NONO_SIZE = 5, NONO_LAST = -1;
function startNonogram() {
  var P5 = [
    { n: 'Крест', g: [[0,1,0,1,0],[1,1,1,1,1],[0,1,1,1,0],[0,0,1,0,0],[0,0,0,0,0]] },
    { n: 'Плюс', g: [[0,0,1,0,0],[0,0,1,0,0],[1,1,1,1,1],[0,0,1,0,0],[0,0,1,0,0]] },
    { n: 'Смайл', g: [[0,1,0,1,0],[0,1,0,1,0],[0,0,0,0,0],[1,0,0,0,1],[0,1,1,1,0]] },
    { n: 'Рамка', g: [[1,1,1,1,1],[1,0,0,0,1],[1,0,1,0,1],[1,0,0,0,1],[1,1,1,1,1]] },
    { n: 'Стрела', g: [[0,0,1,0,0],[0,1,1,1,0],[1,0,1,0,1],[0,0,1,0,0],[0,0,1,0,0]] },
    { n: 'Дом', g: [[0,0,1,0,0],[0,1,1,1,0],[1,1,1,1,1],[1,0,0,0,1],[1,1,1,1,1]] },
    { n: 'Кубок', g: [[1,1,1,1,1],[1,1,1,1,1],[0,1,1,1,0],[0,0,1,0,0],[0,1,1,1,0]] },
    { n: 'Ромб', g: [[0,0,1,0,0],[0,1,0,1,0],[1,0,0,0,1],[0,1,0,1,0],[0,0,1,0,0]] },
    { n: 'Корабль', g: [[0,0,1,0,0],[0,1,1,0,0],[0,0,1,0,0],[1,1,1,1,1],[0,1,1,1,0]] },
    { n: 'Ёлка', g: [[0,0,1,0,0],[0,1,1,1,0],[0,0,1,0,0],[1,1,1,1,1],[0,0,1,0,0]] },
    { n: 'Буква Т', g: [[1,1,1,1,1],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0]] },
    { n: 'Буква Н', g: [[1,0,0,0,1],[1,0,0,0,1],[1,1,1,1,1],[1,0,0,0,1],[1,0,0,0,1]] },
    { n: 'Часы', g: [[1,1,1,1,1],[0,1,1,1,0],[0,0,1,0,0],[0,1,1,1,0],[1,1,1,1,1]] },
    { n: 'Шахматы', g: [[1,0,1,0,1],[0,1,0,1,0],[1,0,1,0,1],[0,1,0,1,0],[1,0,1,0,1]] },
    { n: 'Волна', g: [[1,1,0,0,0],[0,1,1,0,0],[0,0,1,1,0],[0,0,0,1,1],[0,0,0,0,1]] },
    { n: 'Якорь', g: [[0,0,1,0,0],[0,1,1,1,0],[0,0,1,0,0],[1,0,1,0,1],[0,1,1,1,0]] }
  ];
  var P8 = [
    { n: 'Сердце', g: [[0,1,1,0,0,1,1,0],[1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1],[0,1,1,1,1,1,1,0],[0,0,1,1,1,1,0,0],[0,0,0,1,1,0,0,0],[0,0,0,0,0,0,0,0]] },
    { n: 'Кристалл', g: [[0,0,0,1,1,0,0,0],[0,0,1,1,1,1,0,0],[0,1,1,1,1,1,1,0],[1,1,1,1,1,1,1,1],[0,1,1,1,1,1,1,0],[0,0,1,1,1,1,0,0],[0,0,0,1,1,0,0,0],[0,0,0,0,0,0,0,0]] },
    { n: 'Гриб', g: [[0,0,1,1,1,1,0,0],[0,1,1,1,1,1,1,0],[1,1,0,1,1,0,1,1],[1,1,1,1,1,1,1,1],[0,0,1,1,1,1,0,0],[0,0,1,1,1,1,0,0],[0,0,1,1,1,1,0,0],[0,0,1,1,1,1,0,0]] },
    { n: 'Кот', g: [[1,0,0,0,0,0,0,1],[1,1,0,0,0,0,1,1],[1,1,1,1,1,1,1,1],[1,0,1,1,1,1,0,1],[1,1,1,1,1,1,1,1],[0,1,1,0,0,1,1,0],[0,0,1,1,1,1,0,0],[0,0,0,1,1,0,0,0]] },
    { n: 'Окно', g: [[1,1,1,1,1,1,1,1],[1,0,0,1,1,0,0,1],[1,0,0,1,1,0,0,1],[1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1],[1,0,0,1,1,0,0,1],[1,0,0,1,1,0,0,1],[1,1,1,1,1,1,1,1]] },
    { n: 'Звезда', g: [[0,0,0,1,1,0,0,0],[0,0,1,1,1,1,0,0],[1,1,1,1,1,1,1,1],[0,1,1,1,1,1,1,0],[0,0,1,1,1,1,0,0],[0,1,1,0,0,1,1,0],[1,1,0,0,0,0,1,1],[0,0,0,0,0,0,0,0]] },
    { n: 'Башня', g: [[1,0,1,1,1,1,0,1],[1,1,1,1,1,1,1,1],[0,1,1,0,0,1,1,0],[0,1,1,1,1,1,1,0],[0,1,1,0,0,1,1,0],[0,1,1,1,1,1,1,0],[1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1]] },
    { n: 'Ель', g: [[0,0,0,1,1,0,0,0],[0,0,1,1,1,1,0,0],[0,1,1,1,1,1,1,0],[0,0,1,1,1,1,0,0],[0,1,1,1,1,1,1,0],[1,1,1,1,1,1,1,1],[0,0,0,1,1,0,0,0],[0,0,0,1,1,0,0,0]] },
    { n: 'Маска', g: [[0,1,1,1,1,1,1,0],[1,1,1,1,1,1,1,1],[1,0,0,1,1,0,0,1],[1,1,1,1,1,1,1,1],[1,1,1,0,0,1,1,1],[0,1,1,1,1,1,1,0],[0,0,1,0,0,1,0,0],[0,0,0,1,1,0,0,0]] },
    { n: 'Куб', g: [[0,0,1,1,1,1,1,1],[0,1,0,0,0,0,1,1],[1,1,1,1,1,1,0,1],[1,0,0,0,0,1,0,1],[1,0,0,0,0,1,0,1],[1,0,0,0,0,1,1,0],[1,1,1,1,1,1,0,0],[0,0,0,0,0,0,0,0]] }
  ];
  var N = NONO_SIZE, cur = P5[0], state = [], markX = false, painting = false, paintVal = 1, begun = 0, bag = timerBag(), ended = false;
  function onUp() { painting = false; }
  gameCleanup = function () { bag.clear(); document.removeEventListener('pointerup', onUp); document.removeEventListener('pointercancel', onUp); };
  function lobby() {
    gameLobby('image', 'Нонограмма', '16 рисунков 5×5 и 10 рисунков 8×8. Есть режим крестиков и протяжка пальцем.', 'Начать', begin, {
      modes: [{ id: 5, label: '5×5' }, { id: 8, label: '8×8' }],
      current: NONO_SIZE,
      onMode: function (m) { NONO_SIZE = m; }
    });
  }
  function clueOf(arr) {
    var out = [], run = 0;
    arr.forEach(function (v) { if (v) run++; else if (run) { out.push(run); run = 0; } });
    if (run) out.push(run);
    return out.length ? out.join(' ') : '0';
  }
  function begin() {
    bag.clear(); N = NONO_SIZE; var bank = N === 5 ? P5 : P8;
    var idx = rnd(bank.length); if (bank.length > 1 && idx === NONO_LAST) idx = (idx + 1) % bank.length;
    NONO_LAST = idx; cur = bank[idx];
    state = new Array(N * N).fill(0); markX = false; painting = false; paintVal = 1; begun = Date.now(); ended = false;
    document.removeEventListener('pointerup', onUp); document.removeEventListener('pointercancel', onUp); document.addEventListener('pointerup', onUp); document.addEventListener('pointercancel', onUp);
    render();
    bag.every(function () { var t = $('#nnTime'); if (t && !ended) t.textContent = ((Date.now() - begun) / 1000).toFixed(1) + ' с'; }, 100);
  }
  function paintCell(el, i, val) {
    if (ended || !el || state[i] === val) return;
    state[i] = val;
    el.style.background = val === 1 ? 'var(--accent)' : 'var(--surface)';
    el.textContent = val === 2 ? '×' : '';
    sfx('tap');
    var ok = true;
    for (var r = 0; r < N && ok; r++) {
      var sRow = []; for (var c0 = 0; c0 < N; c0++) sRow.push(state[r * N + c0] === 1 ? 1 : 0);
      if (clueOf(sRow) !== clueOf(cur.g[r])) ok = false;
    }
    for (var c = 0; c < N && ok; c++) {
      var sCol = [], gCol = [];
      for (var r0 = 0; r0 < N; r0++) { sCol.push(state[r0 * N + c] === 1 ? 1 : 0); gCol.push(cur.g[r0][c]); }
      if (clueOf(sCol) !== clueOf(gCol)) ok = false;
    }
    if (ok) {
      ended = true; painting = false; bag.clear();
      var sec = parseFloat(((Date.now() - begun) / 1000).toFixed(1));
      gameFinish({ icon: 'image', score: sec.toFixed(1), numScore: sec, won: true, unit: 'с', mode: N + '×' + N, rank: '«' + cur.n + '»', stats: 'Нонограмма ' + N + '×' + N + ' собрана', share: 'Нонограмма «' + cur.n + '» за ' + sec.toFixed(1) + ' с', again: begin });
    }
  }
  function render() {
    var rowClues = cur.g.map(clueOf);
    var colClues = [];
    for (var c = 0; c < N; c++) colClues.push(clueOf(cur.g.map(function (r) { return r[c]; })));
    var html = '<div id="nnGrid" style="display:grid;grid-template-columns:48px repeat(' + N + ',1fr);gap:2px;width:min(100%,360px);margin:0 auto;touch-action:none">';
    html += '<div></div>' + colClues.map(function (cl) { return '<div style="font-family:var(--mono);font-size:12px;color:var(--muted);text-align:center;align-self:end;line-height:1.1">' + cl.split(' ').join('<br>') + '</div>'; }).join('');
    for (var r = 0; r < N; r++) {
      html += '<div style="font-family:var(--mono);font-size:12px;color:var(--muted);display:flex;align-items:center;justify-content:flex-end;padding-right:4px">' + rowClues[r] + '</div>';
      for (var col = 0; col < N; col++) {
        var idx = r * N + col, v = state[idx];
        var bg = v === 1 ? 'var(--accent)' : 'var(--surface)';
        html += '<button type="button" class="board-cell" data-i="' + idx + '" style="background:' + bg + ';font-size:14px;color:var(--muted)">' + (v === 2 ? '×' : '') + '</button>';
      }
    }
    html += '</div>';
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Нонограмма ' + N + '×' + N + '</span><span id="nnTime">' + ((Date.now() - begun) / 1000).toFixed(1) + ' с</span></div>' +
        html +
        '<div class="mini-actions">' +
          '<button type="button" class="mini-act' + (!markX ? ' on' : '') + '" id="nnFill">Заливка</button>' +
          '<button type="button" class="mini-act' + (markX ? ' on' : '') + '" id="nnX">Крестик ×</button>' +
        '</div>' +
      '</div>';
    var gr = $('#nnGrid');
    if (gr) {
      gr.addEventListener('pointerdown', function (e) {
        var btn = e.target && e.target.closest ? e.target.closest('.board-cell[data-i]') : null;
        if (!btn) return;
        e.preventDefault();
        var i = parseInt(btn.dataset.i, 10);
        paintVal = markX ? (state[i] === 2 ? 0 : 2) : (state[i] === 1 ? 0 : 1);
        painting = true;
        paintCell(btn, i, paintVal);
      });
      gr.addEventListener('pointermove', function (e) {
        if (!painting) return;
        var hit = document.elementFromPoint(e.clientX, e.clientY);
        var btn = hit && hit.closest ? hit.closest('#nnGrid .board-cell[data-i]') : null;
        if (!btn) return;
        paintCell(btn, parseInt(btn.dataset.i, 10), paintVal);
      });
    }
    $('#nnFill').onclick = function () { markX = false; render(); };
    $('#nnX').onclick = function () { markX = true; render(); };
  }
  lobby();
}

/* --- mahjong (4 distinct layouts + Hint + Shuffle) --- */
var MJ_LAYOUT = 0;
function startMahjong() {
  var POOL = ['bolt','palette','touch','music','trophy','aim','bug','calc','order','spell','help','flight'];
  var LAYOUTS = [
    { n: 'Классика', rows: [[1,1,1,1,1,1],[1,1,1,1,1,1],[1,1,1,1,1,1],[1,1,1,1,1,1]] },
    { n: 'Пирамида', rows: [[0,0,1,1,0,0],[0,1,1,1,1,0],[1,1,1,1,1,1],[1,1,1,1,1,1]] },
    { n: 'Мост', rows: [[1,1,1,1,1,1],[1,0,1,1,0,1],[1,0,1,1,0,1],[1,1,1,1,1,1]] },
    { n: 'Крест', rows: [[0,1,1,1,1,0],[1,1,1,1,1,1],[1,1,1,1,1,1],[0,1,1,1,1,0]] }
  ];
  var tiles = [], sel = null, hintPair = [], moves = 0, ended = false;
  gameCleanup = function () {};
  function lobby() {
    gameLobby('grid', 'Маджонг-лайт', '4 раскладки, подсказка и перемешивание. Убирай пары свободных плиток.', 'Начать', begin, {
      modes: LAYOUTS.map(function (l, i) { return { id: i, label: l.n }; }),
      current: MJ_LAYOUT,
      onMode: function (m) { MJ_LAYOUT = m; }
    });
  }
  function begin() {
    var mask = LAYOUTS[MJ_LAYOUT % LAYOUTS.length].rows;
    var coords = [];
    for (var r = 0; r < 4; r++) for (var c = 0; c < 6; c++) if (mask[r][c]) coords.push([r, c]);
    var icons = [];
    for (var i = 0; i < coords.length / 2; i++) { var ic = POOL[i % POOL.length]; icons.push(ic, ic); }
    shuffleArr(icons);
    tiles = [[null,null,null,null,null,null],[null,null,null,null,null,null],[null,null,null,null,null,null],[null,null,null,null,null,null]];
    coords.forEach(function (pt, idx) { tiles[pt[0]][pt[1]] = icons[idx]; });
    sel = null; hintPair = []; moves = 0; ended = false;
    if (!findPair()) shuffleLeft(); else render();
  }
  function isFree(r, c) {
    if (!tiles[r][c]) return false;
    return (c === 0 || !tiles[r][c - 1]) || (c === 5 || !tiles[r][c + 1]);
  }
  function findPair() {
    var free = [];
    for (var r = 0; r < 4; r++) for (var c = 0; c < 6; c++) if (isFree(r, c)) free.push([r, c]);
    for (var i = 0; i < free.length; i++) for (var j = i + 1; j < free.length; j++) {
      if (tiles[free[i][0]][free[i][1]] === tiles[free[j][0]][free[j][1]]) return [free[i], free[j]];
    }
    return null;
  }
  function shuffleLeft() {
    var vals = [], pts = [];
    for (var r = 0; r < 4; r++) for (var c = 0; c < 6; c++) if (tiles[r][c]) { vals.push(tiles[r][c]); pts.push([r, c]); }
    for (var att = 0; att < 40; att++) {
      shuffleArr(vals);
      pts.forEach(function (pt, i) { tiles[pt[0]][pt[1]] = vals[i]; });
      if (findPair()) break;
    }
    if (!findPair() && pts.length >= 2) {
      var freePts = pts.filter(function (pt) { return isFree(pt[0], pt[1]); });
      if (freePts.length >= 2) {
        var a = freePts[0], b = freePts[1], targetIc = tiles[a[0]][a[1]];
        var matchPt = pts.find(function (pt) { return !(pt[0] === a[0] && pt[1] === a[1]) && tiles[pt[0]][pt[1]] === targetIc; });
        if (matchPt) { var tmp = tiles[b[0]][b[1]]; tiles[b[0]][b[1]] = tiles[matchPt[0]][matchPt[1]]; tiles[matchPt[0]][matchPt[1]] = tmp; }
      }
    }
    sel = null; hintPair = []; render();
  }
  function tap(r, c) {
    if (ended || !isFree(r, c)) return;
    hintPair = [];
    if (!sel) { sel = [r, c]; sfx('tap'); render(); return; }
    if (sel[0] === r && sel[1] === c) { sel = null; render(); return; }
    if (tiles[sel[0]][sel[1]] === tiles[r][c]) {
      tiles[sel[0]][sel[1]] = null; tiles[r][c] = null; sel = null; moves++; sfx('clear');
      var left = 0; for (var y = 0; y < 4; y++) for (var x = 0; x < 6; x++) if (tiles[y][x]) left++;
      if (left === 0) {
        ended = true;
        gameFinish({ icon: 'grid', score: moves, numScore: moves, won: true, unit: 'ход', mode: LAYOUTS[MJ_LAYOUT].n, rank: 'собрано!', stats: 'Раскладка: ' + LAYOUTS[MJ_LAYOUT].n, share: 'Маджонг (' + LAYOUTS[MJ_LAYOUT].n + '): ' + moves + ' ходов', again: begin });
        return;
      }
      if (!findPair()) { shuffleLeft(); return; }
    } else { moves++; sel = [r, c]; sfx('bad'); }
    render();
  }
  function render() {
    var html = '';
    for (var r = 0; r < 4; r++) for (var c = 0; c < 6; c++) {
      var ic = tiles[r][c];
      if (!ic) { html += '<div></div>'; continue; }
      var free = isFree(r, c);
      var isSel = sel && sel[0] === r && sel[1] === c;
      var isHint = hintPair.some(function (p) { return p[0] === r && p[1] === c; });
      html += '<button type="button" class="board-cell mah-tile' + (isSel ? ' sel' : '') + (isHint ? ' ws-found' : '') + '" data-r="' + r + '" data-c="' + c + '" style="opacity:' + (free ? 1 : 0.45) + ';padding:6px">' + (ICONS[ic] || ICONS.grid) + '</button>';
    }
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>' + LAYOUTS[MJ_LAYOUT].n + '</span><span>Ходов: <b>' + moves + '</b></span></div>' +
        '<div class="board-grid" style="grid-template-columns:repeat(6,1fr);gap:4px;max-width:336px">' + html + '</div>' +
        '<div class="mini-actions">' +
          '<button type="button" class="mini-act" id="mjHint">Подсказка</button>' +
          '<button type="button" class="mini-act" id="mjShuf">Перемешать</button>' +
        '</div>' +
      '</div>';
    $$('.board-cell', gameBody).forEach(function (b) { b.onclick = function () { tap(parseInt(b.dataset.r, 10), parseInt(b.dataset.c, 10)); }; });
    $('#mjHint').onclick = function () { var p = findPair(); if (p) { hintPair = p; render(); } else shuffleLeft(); };
    $('#mjShuf').onclick = shuffleLeft;
  }
  lobby();
}

/* --- maze (Classic / Fog-of-war + visited trail) --- */
var MAZE_SIZE = 9, MAZE_FOG = false;
function startMaze() {
  var N = MAZE_SIZE, MAP = [], vis = {}, bag = timerBag(), px = 1, py = 1, begun = 0, ended = false, stopStick = null;
  function kd(e) {
    if (e.key === 'ArrowUp') move('up'); else if (e.key === 'ArrowDown') move('down');
    else if (e.key === 'ArrowLeft') move('left'); else if (e.key === 'ArrowRight') move('right');
  }
  function cleanup() { bag.clear(); document.removeEventListener('keydown', kd); if (stopStick) { stopStick(); stopStick = null; } }
  gameCleanup = cleanup;
  function generate(sz) {
    var grid = Array.from({ length: sz }, function () { return new Array(sz).fill('#'); });
    function carve(cx, cy) {
      grid[cy][cx] = '.';
      shuffleArr([[0,-2],[2,0],[0,2],[-2,0]]).forEach(function (d) {
        var nx = cx + d[0], ny = cy + d[1];
        if (nx > 0 && ny > 0 && nx < sz - 1 && ny < sz - 1 && grid[ny][nx] === '#') {
          grid[cy + d[1] / 2][cx + d[0] / 2] = '.';
          carve(nx, ny);
        }
      });
    }
    carve(1, 1); grid[sz - 2][sz - 2] = 'E';
    return grid;
  }
  function lobby() {
    gameLobby('route', 'Лабиринт', 'Классика или туман войны (видимость 2 клетки вокруг игрока).', 'Начать', begin, {
      modes: [{ id: 'c', label: 'Классика' }, { id: 'f', label: 'Туман' }],
      current: MAZE_FOG ? 'f' : 'c',
      onMode: function (m) { MAZE_FOG = m === 'f'; }
    });
  }
  function begin() {
    cleanup(); N = MAZE_SIZE; MAP = generate(N); px = 1; py = 1; vis = { '1,1': 1 }; begun = Date.now(); ended = false;
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span id="mzTitle">' + (MAZE_FOG ? 'Туман' : 'Лабиринт') + ' ' + N + '×' + N + '</span><span id="mzTime">0.0 с</span></div>' +
        '<div class="board-grid" id="mzGrid" style="grid-template-columns:repeat(' + N + ',1fr);gap:1px;touch-action:none"></div>' +
        makeStickHtml('mzStick') +
      '</div>';
    stopStick = mountStick($('#mzStick'), function (dx, dy, key) { move(key); }, { repeatMs: 145, initialDelayMs: 210 });
    var g = $('#mzGrid'), st = null;
    g.addEventListener('pointerdown', function (e) {
      if (st) return;
      e.preventDefault();
      st = { x: e.clientX, y: e.clientY, pid: e.pointerId !== undefined ? e.pointerId : -1 };
      try { if (e.pointerId !== undefined && g.setPointerCapture) g.setPointerCapture(e.pointerId); } catch (ignore) {}
    });
    g.addEventListener('pointercancel', function (e) {
      if (st && e.pointerId !== undefined && st.pid !== -1 && e.pointerId !== st.pid) return;
      st = null;
    });
    g.addEventListener('pointerup', function (e) {
      if (!st) return;
      if (e.pointerId !== undefined && st.pid !== -1 && e.pointerId !== st.pid) return;
      var dx = e.clientX - st.x, dy = e.clientY - st.y; st = null;
      if (Math.abs(dx) < 16 && Math.abs(dy) < 16) return;
      move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
    });
    document.removeEventListener('keydown', kd); document.addEventListener('keydown', kd);
    render();
    bag.every(function () { var t = $('#mzTime'); if (t && !ended) t.textContent = ((Date.now() - begun) / 1000).toFixed(1) + ' с'; }, 100);
  }
  function move(d) {
    if (ended) return;
    var nx = px + (d === 'right' ? 1 : d === 'left' ? -1 : 0);
    var ny = py + (d === 'down' ? 1 : d === 'up' ? -1 : 0);
    if (nx < 0 || ny < 0 || nx >= N || ny >= N || MAP[ny][nx] === '#') return;
    px = nx; py = ny; vis[px + ',' + py] = 1; sfx('tap', 2);
    if (MAP[py][px] === 'E') {
      ended = true; cleanup();
      var sec = parseFloat(((Date.now() - begun) / 1000).toFixed(1));
      gameFinish({ icon: 'route', score: sec.toFixed(1), numScore: sec, won: true, unit: 'с', mode: MAZE_FOG ? 'туман' : 'классика', rank: sec < 15 ? 'быстро' : 'прошёл', stats: 'Лабиринт ' + N + '×' + N + (MAZE_FOG ? ' (в тумане)' : ''), share: 'Лабиринт за ' + sec.toFixed(1) + ' с', again: begin });
      return;
    }
    render();
  }
  function render() {
    var html = '';
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
      var dark = MAZE_FOG && Math.abs(x - px) + Math.abs(y - py) > 2;
      var ch = MAP[y][x], inner = '';
      if (dark) { html += '<div class="pac-cell wall" style="background:#070a0f;pointer-events:none"></div>'; continue; }
      if (x === px && y === py) inner = '<span class="pac-man"></span>';
      else if (ch === 'E') inner = '<span class="pac-target"></span>';
      else if (vis[x + ',' + y]) inner = '<span class="pac-dot" style="opacity:.4"></span>';
      html += '<div class="pac-cell' + (ch === '#' ? ' wall' : '') + '" style="pointer-events:none">' + inner + '</div>';
    }
    var g = $('#mzGrid');
    if (g) g.innerHTML = html;
  }
  lobby();
}

/* --- remember (140 words + tap-from-decoy-grid, no keyboard) --- */
var REM_CNT = 6;
function startRemember() {
  var POOL = ["фокус","отдых","музыка","ритм","книга","таймер","облако","спорт","ветер","звук","блокнот","память","минута","перерыв","помидор","экран","мысль","слово","пилот","крыло","багаж","компас","остров","дорога","ракета","звезда","пламя","радуга","камень","дерево","сокол","дельфин","тигр","медведь","яблоко","вишня","груша","лимон","арбуз","тыква","кофе","чайник","тарелка","ложка","вилка","кресло","диван","лампа","штора","зеркало","мост","башня","город","улица","парк","рынок","музей","театр","гараж","вокзал","школа","урок","ручка","пенал","карта","атлас","глобус","циркуль","тетрадь","книжка","весна","лето","осень","зима","дождь","гроза","метель","туман","рассвет","закат","волна","берег","песок","маяк","якорь","парус","лодка","корабль","катер","штурвал","космос","орбита","комета","галактика","туманность","спутник","зенит","горизонт","луна","марс","гитара","скрипка","флейта","пианино","барабан","аккорд","мелодия","песня","голос","сцена","художник","краска","кисть","холст","картина","портрет","эскиз","палитра","форма","линия","футбол","теннис","хоккей","шахматы","боулинг","бегун","финиш","старт","кубок","медаль","число","задача","логика","ребус","секрет","загадка","ответ","победа","рекорд","успех"];
  var bag = timerBag(), target = [], options = [], picked = {}, ended = false;
  gameCleanup = bag.clear;
  function lobby() {
    gameLobby('grid', 'Запомни слова', 'Запомни слова за 5 секунд и выбери их среди лишних.', 'Начать', begin, {
      modes: [{ id: 6, label: '6 слов' }, { id: 8, label: '8 слов' }],
      current: REM_CNT,
      onMode: function (m) { REM_CNT = m; }
    });
  }
  function begin() {
    bag.clear(); ended = false; picked = {};
    var sh = shuffleArr(POOL.slice());
    target = sh.slice(0, REM_CNT);
    options = shuffleArr(target.concat(sh.slice(REM_CNT, REM_CNT * 2)));
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Запомни</span><span id="rmCd">5 с</span></div>' +
        '<div class="cn-grid" style="grid-template-columns:repeat(2,1fr);max-width:300px;margin:16px auto">' +
          target.map(function (w) { return '<div class="cn-tile sel" style="display:grid;place-items:center">' + w + '</div>'; }).join('') +
        '</div>' +
      '</div>';
    var left = 5;
    bag.every(function () {
      left--; var cd = $('#rmCd'); if (cd) cd.textContent = Math.max(0, left) + ' с';
      if (left <= 0) { bag.clear(); showQuiz(); }
    }, 1000);
  }
  function showQuiz() {
    var cnt = Object.keys(picked).filter(function (k) { return picked[k]; }).length;
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Выбери ' + REM_CNT + ' слов</span><span>Отмечено: ' + cnt + '</span></div>' +
        '<div class="cn-grid" style="grid-template-columns:repeat(3,1fr)">' +
          options.map(function (w) {
            return '<button type="button" class="cn-tile' + (picked[w] ? ' sel' : '') + '" data-w="' + w + '">' + w + '</button>';
          }).join('') +
        '</div>' +
        '<button type="button" class="g-btn" id="rmCheck"' + (cnt === REM_CNT ? '' : ' disabled') + '>Проверить</button>' +
      '</div>';
    $$('.cn-tile', gameBody).forEach(function (b) {
      b.onclick = function () {
        var w = b.dataset.w;
        if (picked[w]) delete picked[w];
        else if (Object.keys(picked).filter(function (k) { return picked[k]; }).length < REM_CNT) picked[w] = 1;
        sfx('tap'); showQuiz();
      };
    });
    var ck = $('#rmCheck');
    if (ck) ck.onclick = function () {
      var got = target.filter(function (w) { return !!picked[w]; }).length;
      gameFinish({ icon: 'grid', score: got, numScore: got, won: got >= REM_CNT - 1, unit: 'из ' + REM_CNT, mode: REM_CNT + ' слов', rank: got === REM_CNT ? 'память 100%!' : got >= REM_CNT - 2 ? 'хорошо' : 'тренируйся', stats: 'Было: ' + target.join(', '), share: 'Запомни слова: ' + got + '/' + REM_CNT, again: begin });
    };
  }
  lobby();
}

/* --- simon (musical synth tones + speed modes) --- */
var SIMON_STEP = 520;
function startSimon() {
  var bag = timerBag(), seq = [], idx = 0, accepting = false, score = 0;
  var FREQS = [261.6, 329.6, 392.0, 523.2];
  var COLS = ['#ef4444','#3b82f6','#22c55e','#facc15'];
  gameCleanup = bag.clear;
  function lobby() {
    gameLobby('eq', 'Саймон', 'Повторяй растущую музыкальную последовательность вспышек.', 'Начать', begin, {
      modes: [{ id: 680, label: 'Спокойно' }, { id: 520, label: 'Норма' }, { id: 360, label: 'Быстро' }],
      current: SIMON_STEP,
      onMode: function (m) { SIMON_STEP = m; }
    });
  }
  function note(i) {
    if (settings.sound) { try { ensureAudio(); tone(FREQS[i], 0, 0.2, 'sine', 0.1); } catch (e) {} }
  }
  function flash(i) {
    var b = $('[data-s="' + i + '"]', gameBody);
    if (b) { b.style.filter = 'brightness(1.55)'; b.style.transform = 'scale(0.96)'; bag.after(function () { if (b) { b.style.filter = ''; b.style.transform = ''; } }, Math.floor(SIMON_STEP * 0.58)); }
    note(i);
  }
  function playSeq() {
    accepting = false; idx = 0;
    var hs = $('#smHint'); if (hs) hs.textContent = 'смотри…';
    seq.forEach(function (v, k) { bag.after(function () { flash(v); }, 350 + k * SIMON_STEP); });
    bag.after(function () { accepting = true; var h = $('#smHint'); if (h) h.textContent = 'повтори (' + seq.length + ')'; }, 400 + seq.length * SIMON_STEP);
  }
  function begin() {
    bag.clear(); seq = []; score = 0;
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Уровень: <b id="smLvl">1</b></span><span id="smHint">смотри…</span></div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;width:min(82vw,280px);margin:14px auto">' +
          COLS.map(function (c, i) { return '<button type="button" data-s="' + i + '" style="aspect-ratio:1;border-radius:16px;border:none;background:' + c + ';opacity:.78;cursor:pointer" aria-label="Кнопка ' + (i + 1) + '"></button>'; }).join('') +
        '</div>' +
      '</div>';
    $$('[data-s]', gameBody).forEach(function (b) {
      b.onpointerdown = function (e) {
        e.preventDefault();
        if (!accepting) return;
        var k = parseInt(b.dataset.s, 10); flash(k);
        if (k !== seq[idx]) {
          accepting = false; bag.clear(); sfx('bad');
          gameFinish({ icon: 'eq', score: score, numScore: score, won: score >= 4, unit: 'ур.', rank: score >= 10 ? 'феномен' : score >= 6 ? 'отлично' : 'ошибка', stats: 'Повторено уровней: ' + score, share: 'Саймон: ' + score + ' уровней', again: begin });
          return;
        }
        idx++;
        if (idx >= seq.length) {
          score = seq.length; accepting = false;
          var lv = $('#smLvl'); if (lv) lv.textContent = String(score + 1);
          seq.push(rnd(4));
          bag.after(playSeq, 550);
        }
      };
    });
    seq.push(rnd(4)); playSeq();
  }
  lobby();
}

/* --- mancala (compact 412px-safe + 2-ply lookahead AI) --- */
function startMancala() {
  var pits = [], over = false, turn = 0, bag = timerBag(), msg = 'твой ход — выбери нижнюю лунку';
  gameCleanup = bag.clear;
  function lobby() { gameLobby('eco', 'Манкала', 'Собирай камни в правый магазин. Попадание в свой магазин даёт ещё ход!', 'Начать', begin); }
  function begin() { bag.clear(); turn = 0; pits = [4,4,4,4,4,4,0,4,4,4,4,4,4,0]; over = false; msg = 'твой ход'; render(); }
  function sow(state, idx, side) {
    var n = state[idx]; state[idx] = 0; var p = idx;
    var oppStore = side === 0 ? 13 : 6, myStore = side === 0 ? 6 : 13;
    while (n > 0) {
      p = (p + 1) % 14;
      if (p === oppStore) continue;
      state[p]++; n--;
    }
    var extra = p === myStore;
    if (!extra && state[p] === 1 && ((side === 0 && p >= 0 && p <= 5) || (side === 1 && p >= 7 && p <= 12))) {
      var opp = 12 - p;
      if (state[opp] > 0) { state[myStore] += state[opp] + 1; state[opp] = 0; state[p] = 0; }
    }
    return extra;
  }
  function checkEnd() {
    var s0 = pits.slice(0, 6).reduce(function (a, b) { return a + b; }, 0);
    var s1 = pits.slice(7, 13).reduce(function (a, b) { return a + b; }, 0);
    if (s0 > 0 && s1 > 0) return false;
    pits[6] += s0; pits[13] += s1;
    for (var i = 0; i < 6; i++) { pits[i] = 0; pits[i + 7] = 0; }
    over = true;
    var win = pits[6] > pits[13];
    gameFinish({ icon: 'eco', score: pits[6] + ':' + pits[13], numScore: win ? 1 : 0, won: win, rank: win ? 'победа' : pits[6] === pits[13] ? 'ничья' : 'поражение', stats: 'Твой магазин: ' + pits[6] + ' · ИИ: ' + pits[13], share: 'Манкала: ' + pits[6] + ':' + pits[13], again: begin });
    return true;
  }
  function aiTurn() {
    if (over) return;
    var opts = []; for (var i = 7; i <= 12; i++) if (pits[i] > 0) opts.push(i);
    if (!opts.length) { checkEnd(); return; }
    var best = opts[0], bestSc = -999;
    opts.forEach(function (idx) {
      var np = pits.slice();
      var ex = sow(np, idx, 1);
      var sc = (np[13] - np[6]) + (ex ? 6 : 0);
      if (sc > bestSc) { bestSc = sc; best = idx; }
    });
    var again = sow(pits, best, 1);
    if (checkEnd()) return;
    if (again) { msg = 'ИИ ходит ещё раз'; render(); bag.after(function () { if (!over) aiTurn(); }, 300); }
    else { turn = 0; msg = 'твой ход'; render(); }
  }
  function tap(i) {
    if (over || turn !== 0 || pits[i] <= 0) return;
    var again = sow(pits, i, 0); sfx('tap', 3);
    if (checkEnd()) return;
    if (again) { msg = 'ещё ход!'; render(); }
    else { turn = 1; msg = 'думает ИИ…'; render(); bag.after(function () { if (!over) aiTurn(); }, 300); }
  }
  function render() {
    gameBody.innerHTML =
      '<div class="word-play" style="width:100%;max-width:380px">' +
        '<div class="mini-top"><span>ИИ: <b>' + pits[13] + '</b></span><span>Ты: <b>' + pits[6] + '</b></span></div>' +
        '<div class="mancala">' +
          '<div class="store"><b>' + pits[13] + '</b><small>ИИ</small></div>' +
          '<div class="mancala-pits">' +
            [12,11,10,9,8,7].map(function (i) { return '<div class="pit" style="opacity:.75">' + pits[i] + '</div>'; }).join('') +
            [0,1,2,3,4,5].map(function (i) { return '<button type="button" class="pit" data-i="' + i + '">' + pits[i] + '</button>'; }).join('') +
          '</div>' +
          '<div class="store"><b>' + pits[6] + '</b><small>Ты</small></div>' +
        '</div>' +
        '<div class="aim-hint">' + escHtml(msg) + '</div>' +
      '</div>';
    $$('button.pit', gameBody).forEach(function (b) { b.onclick = function () { tap(parseInt(b.dataset.i, 10)); }; });
  }
  lobby();
}

/* --- nim (XOR Nim-sum Master mode vs Casual) --- */
var NIM_MODE = 'master';
function startNim() {
  var pile = 15, over = false, msg = 'возьми 1–3 камня';
  gameCleanup = function () {};
  function lobby() {
    gameLobby('terrain', 'Ним', 'Кто заберёт последний камень — проиграл! Мастер знает формулу Нима.', 'Начать', begin, {
      modes: [{ id: 'casual', label: 'Новичок' }, { id: 'master', label: 'Мастер' }],
      current: NIM_MODE,
      onMode: function (m) { NIM_MODE = m; }
    });
  }
  function begin() { pile = 15; over = false; msg = 'возьми 1–3 камня'; render(); }
  function take(n) {
    if (over || n > pile) return;
    pile -= n; sfx('tap', n);
    if (pile <= 0) {
      over = true;
      gameFinish({ icon: 'terrain', score: 'ИИ', numScore: 0, won: false, mode: NIM_MODE, rank: 'поражение', stats: 'Ты забрал последний камень', share: 'Ним: поражение', again: begin });
      return;
    }
    var ai = NIM_MODE === 'master' ? ((pile - 1) % 4 || (1 + rnd(Math.min(3, pile)))) : (1 + rnd(Math.min(3, pile)));
    pile -= ai;
    if (pile <= 0) {
      over = true;
      gameFinish({ icon: 'terrain', score: 'ты', numScore: 1, won: true, mode: NIM_MODE, rank: 'победа', stats: 'ИИ забрал последний камень', share: 'Ним (' + NIM_MODE + '): победа!', again: begin });
      return;
    }
    msg = 'ИИ взял ' + ai + ' · осталось ' + pile;
    render();
  }
  function render() {
    var toks = ''; for (var i = 0; i < pile; i++) toks += '<span class="nim-token"></span>';
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Камней: <b>' + pile + '</b></span><span>' + (NIM_MODE === 'master' ? 'мастер' : 'новичок') + '</span></div>' +
        '<div class="nim-pile" style="justify-content:center;flex-wrap:wrap">' + toks + '</div>' +
        '<div class="aim-hint">' + escHtml(msg) + '</div>' +
        '<div class="mini-actions">' + [1,2,3].map(function (n) { return '<button type="button" class="mini-act on" data-n="' + n + '"' + (n > pile ? ' disabled' : '') + '>Взять ' + n + '</button>'; }).join('') + '</div>' +
      '</div>';
    $$('[data-n]', gameBody).forEach(function (b) { b.onclick = function () { take(parseInt(b.dataset.n, 10)); }; });
  }
  lobby();
}

/* --- tower (shows optimal minimum moves 2^n - 1) --- */
var TOWER_N = 4;
function startTower() {
  var rods = [[],[],[]], sel = -1, moves = 0, ended = false;
  gameCleanup = function () {};
  function lobby() {
    gameLobby('layers', 'Ханойская башня', 'Перенеси все диски на правый стержень. Оптимум: 2^n − 1 ходов.', 'Начать', begin, {
      modes: [{ id: 3, label: '3 диска' }, { id: 4, label: '4 диска' }, { id: 5, label: '5 дисков' }],
      current: TOWER_N,
      onMode: function (m) { TOWER_N = m; }
    });
  }
  function begin() {
    rods = [[],[],[]]; sel = -1; moves = 0; ended = false;
    for (var i = TOWER_N; i >= 1; i--) rods[0].push(i);
    render();
  }
  function tap(r) {
    if (ended) return;
    if (sel < 0) { if (rods[r].length) { sel = r; sfx('tap'); render(); } return; }
    if (sel === r) { sel = -1; render(); return; }
    var d = rods[sel][rods[sel].length - 1];
    var dstTop = rods[r][rods[r].length - 1] || 99;
    if (d < dstTop) {
      rods[sel].pop(); rods[r].push(d); moves++; sel = -1; sfx('tap', r + 2);
      if (rods[2].length === TOWER_N) {
        ended = true;
        var opt = Math.pow(2, TOWER_N) - 1;
        gameFinish({ icon: 'layers', score: moves, numScore: moves, won: true, unit: 'ход', mode: TOWER_N + ' д.', rank: moves === opt ? 'идеально!' : 'перенесено', stats: 'Оптимум: ' + opt + ' ходов', share: 'Ханойская башня (' + TOWER_N + '): ' + moves + ' ходов', again: begin });
        return;
      }
    } else { sfx('bad'); sel = -1; }
    render();
  }
  function render() {
    var opt = Math.pow(2, TOWER_N) - 1;
    var html = rods.map(function (rod, ri) {
      var disks = rod.slice().reverse().map(function (d) {
        var w = 24 + d * 14;
        return '<div style="width:' + w + '%;height:20px;border-radius:6px;background:var(--accent);margin:2px auto"></div>';
      }).join('');
      return '<button type="button" data-r="' + ri + '" style="flex:1;min-height:170px;display:flex;flex-direction:column;justify-content:flex-end;padding:8px 4px;border:2px solid ' + (sel === ri ? 'var(--accent)' : 'var(--border)') + ';border-radius:10px;background:var(--surface);cursor:pointer">' + disks + '</button>';
    }).join('');
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Ходов: <b>' + moves + '</b></span><span>Оптимум: <b>' + opt + '</b></span></div>' +
        '<div style="display:flex;gap:8px;width:100%;max-width:340px;margin:0 auto">' + html + '</div>' +
      '</div>';
    $$('[data-r]', gameBody).forEach(function (b) { b.onclick = function () { tap(parseInt(b.dataset.r, 10)); }; });
  }
  lobby();
}

/* --- dots (smart box-avoiding AI + 3x3/4x4/5x5) --- */
var DOTS_N = 3;
function startDots() {
  var N = DOTS_N, H = [], V = [], box = [], turn = 1, bag = timerBag(), over = false;
  gameCleanup = bag.clear;
  function lobby() {
    gameLobby('grid', 'Точки и квадраты', 'Соединяй точки и закрывай квадраты раньше умного ИИ.', 'Начать', begin, {
      modes: [{ id: 3, label: '3×3' }, { id: 4, label: '4×4' }, { id: 5, label: '5×5' }],
      current: DOTS_N,
      onMode: function (m) { DOTS_N = m; }
    });
  }
  function begin() {
    bag.clear(); N = DOTS_N; over = false; turn = 1;
    H = new Array((N + 1) * N).fill(0);
    V = new Array(N * (N + 1)).fill(0);
    box = new Array(N * N).fill(0);
    render();
  }
  function sidesOf(r, c) {
    return (H[r * N + c] ? 1 : 0) + (H[(r + 1) * N + c] ? 1 : 0) + (V[r * (N + 1) + c] ? 1 : 0) + (V[r * (N + 1) + c + 1] ? 1 : 0);
  }
  function placeEdge(t, idx, side) {
    if (t === 'h') H[idx] = 1; else V[idx] = 1;
    var gained = 0;
    for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
      if (!box[r * N + c] && sidesOf(r, c) === 4) { box[r * N + c] = side; gained++; }
    }
    return gained;
  }
  function checkEnd() {
    if (box.indexOf(0) >= 0) return false;
    over = true;
    var s1 = box.filter(function (v) { return v === 1; }).length;
    var s2 = box.filter(function (v) { return v === 2; }).length;
    var won = s1 > s2;
    gameFinish({ icon: 'grid', score: s1 + ':' + s2, numScore: won ? 1 : 0, won: won, mode: N + '×' + N, rank: won ? 'победа' : s1 === s2 ? 'ничья' : 'поражение', stats: 'Квадратов: ты ' + s1 + ' · ИИ ' + s2, share: 'Точки и квадраты ' + N + '×' + N + ': ' + s1 + ':' + s2, again: begin });
    return true;
  }
  function countRisk(t, idx) {
    if (t === 'h') H[idx] = 1; else V[idx] = 1;
    var take = 0, give = 0;
    for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
      if (box[r * N + c]) continue;
      var s = sidesOf(r, c);
      if (s === 4) take++;
      else if (s === 3) give++;
    }
    if (t === 'h') H[idx] = 0; else V[idx] = 0;
    return { take: take, give: give };
  }
  function aiTurn() {
    if (over || turn !== 2) return;
    var moves = [];
    for (var i = 0; i < H.length; i++) if (!H[i]) moves.push({ t: 'h', i: i });
    for (var j = 0; j < V.length; j++) if (!V[j]) moves.push({ t: 'v', i: j });
    if (!moves.length) { checkEnd(); return; }
    var takes = moves.filter(function (m) { return countRisk(m.t, m.i).take > 0; });
    var safe = moves.filter(function (m) { return countRisk(m.t, m.i).give === 0; });
    var pick = takes.length ? takes[rnd(takes.length)] : safe.length ? safe[rnd(safe.length)] : moves[rnd(moves.length)];
    var g = placeEdge(pick.t, pick.i, 2);
    if (checkEnd()) return;
    if (g > 0) { render(); bag.after(function () { if (!over) aiTurn(); }, 220); }
    else { turn = 1; render(); }
  }
  function tapEdge(t, idx) {
    if (over || turn !== 1) return;
    if (t === 'h' ? H[idx] : V[idx]) return;
    var g = placeEdge(t, idx, 1); sfx(g ? 'clear' : 'tap');
    if (checkEnd()) return;
    if (!g) { turn = 2; render(); bag.after(function () { if (!over) aiTurn(); }, 220); }
    else render();
  }
  function render() {
    var s1 = box.filter(function (v) { return v === 1; }).length;
    var s2 = box.filter(function (v) { return v === 2; }).length;
    var step = N === 5 ? 46 : N === 4 ? 56 : 70;
    var grid = '<div style="display:grid;grid-template-columns:' + Array.from({ length: N }, function () { return '12px ' + step + 'px'; }).join(' ') + ' 12px;justify-content:center;align-items:center;margin:8px auto">';
    for (var r = 0; r <= N; r++) {
      for (var c = 0; c < N; c++) {
        grid += '<span style="width:10px;height:10px;border-radius:50%;background:var(--strong);margin:auto"></span>';
        var hi = r * N + c;
        grid += '<button type="button" class="db-edge db-h" data-t="h" data-i="' + hi + '" style="width:100%;height:26px;border:none;background:transparent;padding:0;display:grid;place-items:center;cursor:pointer"><span style="width:100%;height:6px;border-radius:3px;background:' + (H[hi] ? 'var(--accent)' : 'var(--border)') + '"></span></button>';
      }
      grid += '<span style="width:10px;height:10px;border-radius:50%;background:var(--strong);margin:auto"></span>';
      if (r < N) {
        for (var c2 = 0; c2 < N; c2++) {
          var vi = r * (N + 1) + c2;
          grid += '<button type="button" class="db-edge db-v" data-t="v" data-i="' + vi + '" style="width:26px;height:' + step + 'px;border:none;background:transparent;padding:0;display:grid;place-items:center;cursor:pointer"><span style="width:6px;height:100%;border-radius:3px;background:' + (V[vi] ? 'var(--accent)' : 'var(--border)') + '"></span></button>';
          var bv = box[r * N + c2];
          grid += '<div style="height:' + step + 'px;border-radius:6px;background:' + (bv === 1 ? 'color-mix(in srgb, var(--accent) 28%, transparent)' : bv === 2 ? 'color-mix(in srgb, var(--danger) 28%, transparent)' : 'transparent') + ';display:grid;place-items:center;font-family:var(--mono);font-size:12px">' + (bv === 1 ? 'Т' : bv === 2 ? 'И' : '') + '</div>';
        }
        var vr = r * (N + 1) + N;
        grid += '<button type="button" class="db-edge db-v" data-t="v" data-i="' + vr + '" style="width:26px;height:' + step + 'px;border:none;background:transparent;padding:0;display:grid;place-items:center;cursor:pointer"><span style="width:6px;height:100%;border-radius:3px;background:' + (V[vr] ? 'var(--accent)' : 'var(--border)') + '"></span></button>';
      }
    }
    grid += '</div>';
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Ты: <b>' + s1 + '</b></span><span>ИИ: <b>' + s2 + '</b></span></div>' +
        grid +
        '<div class="aim-hint">' + (turn === 1 ? 'твой ход' : 'ход ИИ…') + '</div>' +
      '</div>';
    $$('[data-t]', gameBody).forEach(function (b) { b.onclick = function () { tapEdge(b.dataset.t, parseInt(b.dataset.i, 10)); }; });
  }
  lobby();
}

/* --- peg (legal jump destination highlight + Undo) --- */
function startPeg() {
  var valid = {}, b = {}, sel = null, undo = [], moves = 0, ended = false;
  gameCleanup = function () {};
  function lobby() { gameLobby('drop', 'Пэг-сола', 'Прыгай шашкой через соседнюю, чтобы оставить минимум. Есть подсветка и отмена.', 'Начать', begin); }
  function key(r, c) { return r + ',' + c; }
  function begin() {
    valid = {}; b = {}; sel = null; undo = []; moves = 0; ended = false;
    for (var r = 0; r < 7; r++) for (var c = 0; c < 7; c++) {
      if ((r < 2 || r > 4) && (c < 2 || c > 4)) continue;
      valid[key(r, c)] = 1;
      b[key(r, c)] = (r === 3 && c === 3) ? 0 : 1;
    }
    render();
  }
  function jumpsFrom(r, c) {
    var out = [];
    [[0,2],[0,-2],[2,0],[-2,0]].forEach(function (d) {
      var nr = r + d[0], nc = c + d[1], mr = r + d[0] / 2, mc = c + d[1] / 2;
      if (valid[key(nr, nc)] && b[key(mr, mc)] === 1 && b[key(nr, nc)] === 0) out.push([nr, nc, mr, mc]);
    });
    return out;
  }
  function anyMove() {
    return Object.keys(valid).some(function (k) {
      var p = k.split(',').map(Number);
      return b[k] === 1 && jumpsFrom(p[0], p[1]).length > 0;
    });
  }
  function tap(r, c) {
    if (ended) return;
    var k = key(r, c);
    if (sel) {
      var j = jumpsFrom(sel[0], sel[1]).find(function (x) { return x[0] === r && x[1] === c; });
      if (j) {
        undo.push({ b: Object.assign({}, b), m: moves });
        b[key(sel[0], sel[1])] = 0; b[key(j[2], j[3])] = 0; b[k] = 1;
        moves++; sel = null; sfx('tap', 3);
        if (!anyMove()) {
          ended = true;
          var left = Object.keys(b).filter(function (x) { return b[x] === 1; }).length;
          gameFinish({ icon: 'drop', score: left, numScore: left, won: left <= 6, unit: 'ост.', rank: left === 1 ? 'гений!' : left <= 3 ? 'отлично' : 'ходы вышли', stats: 'Ходов: ' + moves + ' · осталось шашек: ' + left, share: 'Пэг-сола: осталось ' + left, again: begin });
          return;
        }
        render(); return;
      }
    }
    if (b[k] === 1) { sel = [r, c]; render(); }
    else { sel = null; render(); }
  }
  function render() {
    var left = Object.keys(b).filter(function (x) { return b[x] === 1; }).length;
    var dests = {};
    if (sel) jumpsFrom(sel[0], sel[1]).forEach(function (j) { dests[key(j[0], j[1])] = 1; });
    var html = '';
    for (var r = 0; r < 7; r++) for (var c = 0; c < 7; c++) {
      var k = key(r, c);
      if (!valid[k]) { html += '<div></div>'; continue; }
      var isSel = sel && sel[0] === r && sel[1] === c;
      var cls = 'board-cell peg-cell' + (b[k] ? ' on' : '') + (dests[k] ? ' avail' : '') + (isSel ? ' sel' : '');
      html += '<button type="button" class="' + cls + '" data-r="' + r + '" data-c="' + c + '">' + (b[k] ? '<span style="width:52%;height:52%;border-radius:50%;background:var(--accent)"></span>' : '') + '</button>';
    }
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Осталось: <b>' + left + '</b></span><span>Ходов: ' + moves + '</span></div>' +
        '<div class="board-grid" style="grid-template-columns:repeat(7,1fr);gap:4px;max-width:340px">' + html + '</div>' +
        '<div class="mini-actions"><button type="button" class="mini-act" id="pgUndo"' + (undo.length ? '' : ' disabled') + '>Отмена</button><button type="button" class="mini-act" id="pgReset">Заново</button></div>' +
      '</div>';
    $$('.board-cell', gameBody).forEach(function (el) { el.onclick = function () { tap(parseInt(el.dataset.r, 10), parseInt(el.dataset.c, 10)); }; });
    $('#pgUndo').onclick = function () { if (undo.length) { var u = undo.pop(); b = u.b; moves = u.m; sel = null; render(); } };
    $('#pgReset').onclick = begin;
  }
  lobby();
}

/* --- gomoku (threat-scoring AI + last-move highlight) --- */
var GOMOKU_AI = 'smart';
function startGomoku() {
  var N = 9, b = [], over = false, last = -1;
  gameCleanup = function () {};
  function lobby() {
    gameLobby('gomoku', 'Пять в ряд', 'Собери 5 камней в ряд на поле 9×9 раньше ИИ.', 'Начать', begin, {
      modes: [{ id: 'easy', label: 'Легко' }, { id: 'smart', label: 'Умный ИИ' }],
      current: GOMOKU_AI,
      onMode: function (m) { GOMOKU_AI = m; }
    });
  }
  function begin() { b = new Array(N * N).fill(0); over = false; last = -1; render(); }
  function checkWin(idx, m) {
    var r0 = Math.floor(idx / N), c0 = idx % N;
    return [[1,0],[0,1],[1,1],[1,-1]].some(function (d) {
      var cnt = 1;
      for (var s = 1; s < 5; s++) { var r = r0 + d[0]*s, c = c0 + d[1]*s; if (r<0||c<0||r>=N||c>=N||b[r*N+c]!==m) break; cnt++; }
      for (var s2 = 1; s2 < 5; s2++) { var r2 = r0 - d[0]*s2, c2 = c0 - d[1]*s2; if (r2<0||c2<0||r2>=N||c2>=N||b[r2*N+c2]!==m) break; cnt++; }
      return cnt >= 5;
    });
  }
  function scoreCell(idx, m) {
    var r0 = Math.floor(idx / N), c0 = idx % N, sc = 0;
    [[1,0],[0,1],[1,1],[1,-1]].forEach(function (d) {
      var cnt = 1, open = 0;
      for (var s = 1; s < 5; s++) { var r = r0 + d[0]*s, c = c0 + d[1]*s; if (r<0||c<0||r>=N||c>=N) break; if (b[r*N+c]===m) cnt++; else { if (!b[r*N+c]) open++; break; } }
      for (var s2 = 1; s2 < 5; s2++) { var r2 = r0 - d[0]*s2, c2 = c0 - d[1]*s2; if (r2<0||c2<0||r2>=N||c2>=N) break; if (b[r2*N+c2]===m) cnt++; else { if (!b[r2*N+c2]) open++; break; } }
      if (cnt >= 5) sc += 100000;
      else if (cnt === 4 && open) sc += 4000;
      else if (cnt === 3 && open === 2) sc += 400;
      else if (cnt === 3 && open === 1) sc += 80;
      else if (cnt === 2 && open === 2) sc += 20;
      else sc += cnt;
    });
    return sc;
  }
  function aiTurn() {
    var best = -1, bestSc = -1;
    for (var i = 0; i < N * N; i++) {
      if (b[i]) continue;
      var sc = GOMOKU_AI === 'smart' ? scoreCell(i, 2) * 1.1 + scoreCell(i, 1) : rnd(20);
      if (sc > bestSc) { bestSc = sc; best = i; }
    }
    if (best < 0) return;
    b[best] = 2; last = best;
    if (checkWin(best, 2)) {
      over = true; gameFinish({ icon: 'gomoku', score: '○', numScore: 0, won: false, mode: GOMOKU_AI, rank: 'поражение', stats: 'ИИ собрал 5 в ряд', share: 'Пять в ряд: поражение', again: begin }); return;
    }
    if (b.indexOf(0) < 0) {
      over = true; gameFinish({ icon: 'gomoku', score: '=', numScore: 0, won: false, mode: GOMOKU_AI, rank: 'ничья', stats: 'Поле заполнено', share: 'Пять в ряд: ничья', again: begin }); return;
    }
    render();
  }
  function tap(i) {
    if (over || b[i]) return;
    b[i] = 1; last = i; sfx('tap', 4);
    if (checkWin(i, 1)) {
      over = true; gameFinish({ icon: 'gomoku', score: '×', numScore: 1, won: true, mode: GOMOKU_AI, rank: 'пять в ряд', stats: 'Победа!', share: 'Пять в ряд: победа!', again: begin }); return;
    }
    if (b.indexOf(0) < 0) {
      over = true; gameFinish({ icon: 'gomoku', score: '=', numScore: 0, won: false, mode: GOMOKU_AI, rank: 'ничья', stats: 'Поле заполнено', share: 'Пять в ряд: ничья', again: begin }); return;
    }
    aiTurn();
  }
  function render() {
    var html = b.map(function (v, i) {
      var cls = 'board-cell' + (i === last ? ' last-mv' : '');
      var inner = v === 1 ? '<span style="width:68%;height:68%;border-radius:50%;background:var(--accent)"></span>'
        : v === 2 ? '<span style="width:68%;height:68%;border-radius:50%;background:var(--danger)"></span>' : '';
      return '<button type="button" class="' + cls + '" data-i="' + i + '">' + inner + '</button>';
    }).join('');
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>Ты — лайм</span><span>ИИ — красный</span></div>' +
        '<div class="board-grid" style="grid-template-columns:repeat(9,1fr);gap:1px">' + html + '</div>' +
      '</div>';
    $$('.board-cell', gameBody).forEach(function (el) { el.onclick = function () { tap(parseInt(el.dataset.i, 10)); }; });
  }
  lobby();
}



/* =====================================================================
   KEPT & COMPATIBLE GAMES, QUIZ BANKS & INFO DIALOG
   ===================================================================== */


var MATH_OPS = ['+', '−', '×', '÷'], MATH_MODE = 'all';
var AIM_COUNT = 15;
var MEM_PAIRS = 8;
var QUIZ_TOPIC = 'mix';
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
  { q: 'Антоним слова «светлый»?', a: 'тёмный', w: ['ясный','бледный','светящийся'] },
  { q: 'Антоним слова «широкий»?', a: 'узкий', w: ['просторный','глубокий','длинный'] },
  { q: 'Антоним слова «высокий»?', a: 'низкий', w: ['крутой','длинный','толстый'] }
];
var QUIZ_SYNONYMS = [
  { q: 'Синоним слова «счастливый»?', a: 'радостный', w: ['грустный','усталый','спокойный'] },
  { q: 'Синоним слова «большой»?', a: 'огромный', w: ['крошечный','узкий','низкий'] },
  { q: 'Синоним слова «красивый»?', a: 'прекрасный', w: ['страшный','обычный','скромный'] },
  { q: 'Синоним слова «трудный»?', a: 'сложный', w: ['лёгкий','простой','ясный'] },
  { q: 'Синоним слова «начало»?', a: 'старт', w: ['конец','середина','край'] },
  { q: 'Синоним слова «друг»?', a: 'приятель', w: ['враг','сосед','знакомый'] },
  { q: 'Синоним слова «храбрый»?', a: 'смелый', w: ['боязливый','тихий','ловкий'] },
  { q: 'Синоним слова «быстрый»?', a: 'скорый', w: ['медленный','вялый','тихий'] },
  { q: 'Синоним слова «холодный»?', a: 'ледяной', w: ['тёплый','влажный','душный'] },
  { q: 'Синоним слова «умный»?', a: 'мудрый', w: ['глупый','тихий','весёлый'] },
  { q: 'Синоним слова «дом»?', a: 'жилище', w: ['двор','парк','мост'] },
  { q: 'Синоним слова «путь»?', a: 'дорога', w: ['тупик','стена','овраг'] }
];
var QUIZ_TRANSLATE = [
  { q: 'Как переводится «apple»?', a: 'яблоко', w: ['груша','слива','вишня'] },
  { q: 'Как переводится «house»?', a: 'дом', w: ['дерево','улица','комната'] },
  { q: 'Как переводится «water»?', a: 'вода', w: ['воздух','сок','молоко'] },
  { q: 'Как переводится «book»?', a: 'книга', w: ['ручка','тетрадь','письмо'] },
  { q: 'Как переводится «timer»?', a: 'таймер', w: ['часы','секундомер','будильник'] },
  { q: 'Как переводится «game»?', a: 'игра', w: ['спорт','матч','турнир'] },
  { q: 'Как переводится «music»?', a: 'музыка', w: ['песня','нота','звук'] },
  { q: 'Как переводится «friend»?', a: 'друг', w: ['брат','сосед','враг'] },
  { q: 'Как переводится «window»?', a: 'окно', w: ['дверь','стена','пол'] },
  { q: 'Как переводится «river»?', a: 'река', w: ['озеро','море','ручей'] },
  { q: 'Как переводится «forest»?', a: 'лес', w: ['поле','гора','сад'] },
  { q: 'Как переводится «morning»?', a: 'утро', w: ['вечер','ночь','полдень'] }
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
  { q: 'Первый закон Ньютона — про…', a: 'инерцию', w: ['гравитацию','трение','магнит'] },
  { q: 'Химический символ золота?', a: 'Au', w: ['Ag','Fe','Gd'] },
  { q: 'Какой газ преобладает в атмосфере Земли?', a: 'азот', w: ['кислород','углекислый газ','аргон'] }
];
var QUIZ_HISTORY = [
  { q: 'Первый человек в космосе?', a: 'Гагарин', w: ['Терешкова','Армстронг','Титов'] },
  { q: 'Год окончания Второй мировой?', a: '1945', w: ['1941','1943','1950'] },
  { q: 'Год крещения Руси?', a: '988', w: ['862','1054','1147'] },
  { q: 'Первый президент США?', a: 'Вашингтон', w: ['Линкольн','Джефферсон','Адамс'] },
  { q: 'Куликовская битва была в…', a: '1380', w: ['1240','1382','1480'] },
  { q: 'Первый полёт братьев Райт — год?', a: '1903', w: ['1899','1914','1930'] },
  { q: 'Колумб достиг Америки в…', a: '1492', w: ['1500','1453','1517'] },
  { q: 'Октябрьская революция — год?', a: '1917', w: ['1905','1922','1914'] },
  { q: 'Кто изобрёл книгопечатание в Европе?', a: 'Гутенберг', w: ['Галилей','Да Винчи','Ньютон'] },
  { q: 'Год первого полёта человека на Луну?', a: '1969', w: ['1961','1965','1972'] },
  { q: 'Бородинское сражение произошло в…', a: '1812', w: ['1805','1825','1854'] },
  { q: 'Столица Древнего Египта во времена Нового царства?', a: 'Фивы', w: ['Карфаген','Вавилон','Спарта'] }
];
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
  { q: 'Фудзияма — вулкан в какой стране?', a: 'Японии', w: ['Китае','Корее','Индонезии'] },
  { q: 'Самое глубокое озеро мира?', a: 'Байкал', w: ['Танганьика','Верхнее','Виктория'] },
  { q: 'На каком материке находится река Амазонка?', a: 'Южная Америка', w: ['Африка','Азия','Северная Америка'] }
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
  { q: 'Детёныш курицы?', a: 'цыплёнок', w: ['утёнок','гусёнок','котёнок'] },
  { q: 'Самое быстрое наземное животное?', a: 'гепард', w: ['лев','антилопа','волк'] },
  { q: 'Самое крупное животное на Земле?', a: 'синий кит', w: ['африканский слон','кашалот','косатка'] }
];
var QUIZ_FOOD = [
  { q: 'Главный ингредиент гуляша?', a: 'говядина', w: ['свинина','курица','баранина'] },
  { q: 'Из чего делают оливковое масло?', a: 'оливок', w: ['подсолнечника','кукурузы','льна'] },
  { q: 'Страна происхождения пиццы?', a: 'Италия', w: ['Франция','США','Греция'] },
  { q: 'Какой овощ — основа борща?', a: 'свёкла', w: ['морковь','капуста','чеснок'] },
  { q: 'Что добавляют в тесто для подъёма?', a: 'дрожжи', w: ['соль','уксус','масло'] },
  { q: 'Какая специя дороже золота?', a: 'шафран', w: ['ваниль','кардамон','мускат'] },
  { q: 'Из чего делают какао-напиток?', a: 'бобов какао', w: ['кофейных зёрен','чая','цикория'] },
  { q: 'Какой продукт получают из молока ферментацией?', a: 'кефир', w: ['масло','сливки','сгущёнку'] },
  { q: 'Зерно для манной каши?', a: 'пшеница', w: ['рис','овёс','гречка'] },
  { q: 'Традиционный ингредиент хумуса?', a: 'нут', w: ['фасоль','чечевица','горох'] },
  { q: 'Из какой крупы готовят плов?', a: 'рис', w: ['гречка','пшено','булгур'] },
  { q: 'Японское блюдо из риса и рыбы?', a: 'суши', w: ['рамен','удон','темпура'] }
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
  { q: 'Перчатка и бита — экипировка какого спорта?', a: 'бейсбол', w: ['крикет','софтбол','лакрос'] },
  { q: 'Сколько игроков в волейбольной команде на площадке?', a: '6', w: ['5','7','8'] },
  { q: 'Какой удар в боксе самый короткий и быстрый?', a: 'джеб', w: ['хук','апперкот','свинг'] }
];
var QUIZ_BODY = [
  { q: 'Сколько костей у взрослого человека?', a: '206', w: ['186','226','256'] },
  { q: 'Самая большая кость человека?', a: 'бедренная', w: ['плечевая','большеберцовая','тазовая'] },
  { q: 'Сколько камер у сердца?', a: '4', w: ['2','3','5'] },
  { q: 'Самый большой орган человека?', a: 'кожа', w: ['печень','мозг','сердце'] },
  { q: 'Сколько зубов у взрослого?', a: '32', w: ['28','30','36'] },
  { q: 'Нормальная температура тела?', a: '36.6', w: ['36.0','37.2','38.0'] },
  { q: 'Что переносит кислород в крови?', a: 'эритроциты', w: ['тромбоциты','лейкоциты','плазма'] },
  { q: 'Какой орган очищает кровь?', a: 'почки', w: ['печень','селезёнка','лёгкие'] },
  { q: 'Сколько пар рёбер у человека?', a: '12', w: ['10','14','8'] },
  { q: 'Какая мышца самая сильная по удельной силе?', a: 'жевательная', w: ['бицепс','икроножная','плечевая'] },
  { q: 'Где находится самый маленький сустав и косточки?', a: 'в ухе', w: ['в кисти','в стопе','в носу'] },
  { q: 'Какой витамин вырабатывается кожей на солнце?', a: 'D', w: ['C','B12','A'] }
];
var QUIZ_SPACE = [
  { q: 'Ближайшая к Солнцу планета?', a: 'Меркурий', w: ['Венера','Марс','Земля'] },
  { q: 'Красная планета — это…', a: 'Марс', w: ['Венера','Юпитер','Сатурн'] },
  { q: 'Спутник Земли?', a: 'Луна', w: ['Фобос','Европа','Титан'] },
  { q: 'Самая большая планета?', a: 'Юпитер', w: ['Сатурн','Нептун','Уран'] },
  { q: 'Планета с самыми заметными кольцами?', a: 'Сатурн', w: ['Юпитер','Марс','Венера'] },
  { q: 'Расстояние от Земли до Солнца примерно?', a: '150 млн км', w: ['15 млн км','1.5 млрд км','15 млрд км'] },
  { q: 'Спектральный тип нашего Солнца?', a: 'жёлтый карлик', w: ['гигант','белый карлик','нейтронная'] },
  { q: 'Сколько планет в Солнечной системе?', a: '8', w: ['7','9','10'] },
  { q: 'Самая горячая планета Солнечной системы?', a: 'Венера', w: ['Меркурий','Марс','Юпитер'] },
  { q: 'Ближайшая к Земле галактика-соседка?', a: 'Андромеды', w: ['Треугольника','Сомбреро','Водоворот'] },
  { q: 'Как называется крупнейший вулкан на Марсе?', a: 'Олимп', w: ['Этна','Везувий','Фудзи'] },
  { q: 'Первый искусственный спутник Земли запущен в…', a: '1957', w: ['1961','1953','1969'] }
];
var QUIZ_CINEMA = [
  { q: '«Титаник» снял режиссёр…', a: 'Кэмерон', w: ['Спилберг','Нолан','Тарантино'] },
  { q: 'Премию «Оскар» вручает…', a: 'Киноакадемия США', w: ['жюри Канн','Гильдия актёров','BAFTA'] },
  { q: 'Братья Люмьер показали первый фильм в…', a: '1895', w: ['1889','1901','1927'] },
  { q: 'Джек Воробей — герой фильма…', a: '«Пираты Карибского моря»', w: ['«Хоббит»','«Аватар»','«Гладиатор»'] },
  { q: '«Криминальное чтиво» снял…', a: 'Тарантино', w: ['Нолан','Спилберг','Скорсезе'] },
  { q: 'Форреста Гампа сыграл актёр…', a: 'Том Хэнкс', w: ['Брэд Питт','Лео ДиКаприо','Джонни Депп'] },
  { q: 'Жанр «Матрицы» прежде всего…', a: 'фантастика', w: ['драма','комедия','вестерн'] },
  { q: 'Мультфильм «Простоквашино» — это…', a: 'советский мультсериал', w: ['американский фильм','японское аниме','спектакль'] },
  { q: '«Интерстеллар» снял режиссёр…', a: 'Нолан', w: ['Финчер','Скотт','Кэмерон'] },
  { q: 'Кто снял фильм «Унесённые призраками»?', a: 'Миядзаки', w: ['Синкай','Отомо','Такахата'] },
  { q: 'Кто сыграл Нео в «Матрице»?', a: 'Киану Ривз', w: ['Брэд Питт','Том Круз','Уилл Смит'] },
  { q: 'Какой режиссёр снял «Парк юрского периода»?', a: 'Спилберг', w: ['Лукас','Земикис','Кэмерон'] }
];
var QUIZ_MUSIC = [
  { q: 'Сколько струн у классической гитары?', a: '6', w: ['4','5','7'] },
  { q: '«Лунную сонату» написал…', a: 'Бетховен', w: ['Моцарт','Бах','Чайковский'] },
  { q: 'Королём инструментов называют…', a: 'орган', w: ['рояль','скрипку','арфу'] },
  { q: 'Сколько клавиш у пианино?', a: '88', w: ['76','84','96'] },
  { q: '«Времена года» написал…', a: 'Вивальди', w: ['Гендель','Бах','Глюк'] },
  { q: 'Самый маленький инструмент смычковой группы?', a: 'скрипка', w: ['альт','виолончель','контрабас'] },
  { q: 'Сколько нот в октаве (без повтора верхней)?', a: '7', w: ['5','6','8'] },
  { q: 'Темп «аллегро» — это…', a: 'быстро', w: ['медленно','умеренно','очень тихо'] },
  { q: 'Сколько струн у скрипки?', a: '4', w: ['3','5','6'] },
  { q: 'Кто написал балет «Лебединое озеро»?', a: 'Чайковский', w: ['Прокофьев','Стравинский','Рахманинов'] },
  { q: 'Обозначение тихого звучания в нотах?', a: 'piano (p)', w: ['forte (f)','staccato','legato'] },
  { q: 'Как называется высокий женский голос?', a: 'сопрано', w: ['альт','баритон','тенор'] }
];
function closeInfo() {
  var sc = $('#infoScrim');
  if (!sc) return;
  sc.classList.remove('show');
  setTimeout(function () { if (!sc.classList.contains('show')) sc.hidden = true; }, 220);
}
function showGameInfo(gid) {
  var def = GAMES[gid];
  if (!def) return;
  var text = GAME_INFO[gid] || 'Открой игру и нажми «Начать».';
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

function startAim() {
  var hits = 0, misses = 0, total = AIM_COUNT, begun = 0, bag = timerBag(), ended = false;
  gameCleanup = bag.clear;
  function lobby() {
    gameLobby('aim', 'Меткий глаз', 'Попадай по целям. Промахи считаются.', 'Начать', begin, {
      modes: [{ id: 10, label: '10 целей' }, { id: 15, label: '15 целей' }, { id: 25, label: '25 целей' }],
      current: AIM_COUNT,
      onMode: function (m) { AIM_COUNT = total = m; }
    });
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
    var tw = b.offsetWidth || 64, th = b.offsetHeight || 64, pad = 8;
    var w = Math.max(0, r.width - tw - pad * 2), h = Math.max(0, r.height - th - pad * 2);
    b.style.left = (pad + Math.random() * w) + 'px';
    b.style.top = (pad + Math.random() * h) + 'px';
  }
  function hit() {
    if (ended) return;
    hits++; haptic(5);
    var h = $('#aimHits'); if (h) h.textContent = hits + ' / ' + total;
    if (hits >= total) {
      ended = true; bag.clear();
      var ms = Date.now() - begun;
      var acc = Math.round(hits / (hits + misses) * 100);
      var perTarget = ms / total;
      var rank = perTarget < 600 ? 'снайпер' : perTarget < 950 ? 'твёрдая рука' : 'не спеши';
      gameFinish({
        icon: 'aim', score: (ms / 1000).toFixed(1), numScore: parseFloat((ms / 1000).toFixed(1)), won: true, unit: 'с', mode: total + ' целей', rank: rank,
        stats: 'Точность: ' + acc + '% · Промахи: ' + misses,
        share: 'Меткий глаз: ' + total + ' целей за ' + (ms / 1000).toFixed(1) + ' с, точность ' + acc + '% — ' + rank,
        again: begin
      });
    } else place();
  }
  lobby();
}

function startWhack() {
  var score = 0, left = 20000, active = -1, bomb = false, bag = timerBag(), spawnTimer = null, ended = false;
  function clearSpawn() { if (spawnTimer) { clearTimeout(spawnTimer); spawnTimer = null; } }
  gameCleanup = function () { clearSpawn(); bag.clear(); };
  function lobby() {
    gameLobby('bug', 'Не нажми', 'Жми по кротам с лапой (+1), не трогай бомбы с крестом (−2). 20 секунд.', 'Начать', begin);
  }
  function begin() {
    clearSpawn(); bag.clear(); ended = false; score = 0; left = 20000; active = -1;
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
    clearSpawn();
    spawnTimer = bag.after(function () { if (!ended) spawn(); }, bomb ? 900 : 1300);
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

function startMath() {
  var score = 0, left = 20000, bag = timerBag(), ended = false, answer = 0, locked = false;
  gameCleanup = bag.clear;
  function applyMode(m) {
    MATH_MODE = m;
    MATH_OPS = m === 'all' ? ['+', '−', '×', '÷'] : [m];
  }
  function lobby() {
    gameLobby('calc', 'Счёт', '20 секунд. Выбирай правильный ответ. Ошибка — минус очко.', 'Начать', begin, {
      modes: [
        { id: 'all', label: 'Всё' },
        { id: '+', label: '+' },
        { id: '−', label: '−' },
        { id: '×', label: '×' },
        { id: '÷', label: '÷' }
      ],
      current: MATH_MODE,
      onMode: applyMode
    });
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
    var opts = shuffleArr([answer].concat(cand.slice(0, 3)));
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
      icon: 'calc', score: score, unit: 'очков', mode: MATH_MODE === 'all' ? 'Всё' : MATH_MODE, rank: rank,
      stats: '20 секунд · ошибка −1',
      share: 'Счёт: ' + score + ' очков за 20 секунд — ' + rank,
      again: begin
    });
  }
  lobby();
}

function startMemory() {
  var bag = timerBag(), deck = [], open = [], lock = false, matched = 0, moves = 0, begun = 0, ended = false;
  var pool = ['bolt', 'palette', 'touch', 'music', 'trophy', 'route', 'flag', 'flight', 'aim', 'bug', 'calc', 'order', 'spell', 'help', 'block', 'star', 'car', 'pac', 'search', 'check'];
  gameCleanup = bag.clear;
  function lobby() {
    gameLobby('grid', 'Пары', 'Открывай по две карточки и находи пары. Меньше ходов — лучше.', 'Начать', begin, {
      modes: [{ id: 6, label: '6 пар' }, { id: 8, label: '8 пар' }, { id: 12, label: '12 пар' }],
      current: MEM_PAIRS,
      onMode: function (m) { MEM_PAIRS = m; }
    });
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
          icon: 'grid', score: moves, numScore: moves, won: true, unit: 'ходов', mode: MEM_PAIRS + ' пар', rank: rank,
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
    bag.clear();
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
    { v: ['ромб','куб','шар','пирамида'], odd: 'ромб' },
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
    while (bases.length < 4) { var n = 2 + rnd(9); if (bases.indexOf(n) < 0 && bases.every(function (b) { return b !== n * n && b * b !== n; })) bases.push(n); }
    cur = [];
    bases.forEach(function (n) { cur.push({ v: n, k: n }); cur.push({ v: n * n, k: n }); });
    shuffleArr(cur);
    first = null; lock = false;
    var grid = $('#prGrid'); if (!grid) return;
    grid.innerHTML = cur.map(function (c, i) { return '<button class="mem-card pairs-card" data-i="' + i + '">' + c.v + '</button>'; }).join('');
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

function startChimp() {
  var bag = timerBag(), round = 0, passed = 0, hidden = false, ended = false, next = 1, cells = [];
  gameCleanup = bag.clear;
  function lobby() { gameLobby('calc', 'Числовой шимпанзе', 'Запомни позиции цифр и нажми их по возрастанию. Первый тап скрывает остальные!', 'Начать', begin); }
  function begin() {
    bag.clear(); ended = false; round = 0; passed = 0; hidden = false; next = 1;
    gameBody.innerHTML =
      '<div class="ord-play">' +
        '<div class="mini-top"><span>Раунд: <b id="chRound">1</b>/8</span><span id="chState">запомни</span></div>' +
        '<div class="ord-grid" id="chGrid"></div>' +
      '</div>';
    startRound();
  }
  function hideRemaining() {
    hidden = true;
    $$('#chGrid .ord-cell:not(.done)').forEach(function (b) { b.textContent = ''; b.classList.add('hidden'); });
    var s2 = $('#chState'); if (s2) s2.textContent = 'жми по порядку';
  }
  function startRound() {
    bag.clear(); hidden = false;
    round++; next = 1;
    var count = Math.min(12, 3 + round);
    var pool = []; for (var k = 1; k <= count; k++) pool.push(k);
    cells = shuffleArr(pool);
    var grid = $('#chGrid'); if (!grid) return;
    grid.style.gridTemplateColumns = count > 9 ? 'repeat(3,1fr)' : 'repeat(3,1fr)';
    grid.innerHTML = cells.map(function (n) { return '<button class="ord-cell" data-n="' + n + '">' + n + '</button>'; }).join('');
    var r = $('#chRound'); if (r) r.textContent = round;
    var st = $('#chState'); if (st) st.textContent = 'запомни';
    $$('.ord-cell', grid).forEach(function (b) {
      b.addEventListener('click', function () { tap(parseInt(b.dataset.n, 10), b); });
    });
    bag.after(hideRemaining, 1400);
  }
  function tap(n, btn) {
    if (ended || !n || btn.classList.contains('done')) return;
    if (n === next) {
      btn.textContent = String(n);
      btn.classList.remove('hidden');
      btn.classList.add('done');
      if (!hidden) { bag.clear(); hideRemaining(); }
      next++; haptic(5); blip();
      if (next > cells.length) {
        passed++;
        if (passed >= 8) { finish(true); }
        else { bag.after(startRound, 350); }
      }
    } else {
      finish(false);
    }
  }
  function finish(wonAll) {
    ended = true; bag.clear();
    var rank = passed >= 8 ? 'супер-шимпанзе' : passed >= 5 ? 'шимпанзе' : passed >= 3 ? 'хорошая память' : 'забывчивый';
    gameFinish({
      icon: 'calc', score: passed, numScore: passed, won: passed >= 3, unit: 'раундов', rank: rank,
      stats: wonAll ? 'Все 8 раундов пройдены!' : 'Ошибся на раунде ' + round,
      share: 'Числовой шимпанзе: прошёл ' + passed + ' раундов',
      again: begin
    });
  }
  lobby();
}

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

function startQuiz() {
  var TOPICS = [
    { id: 'mix', label: 'Случайная', items: null },
    { id: 'capitals', label: 'Столицы', items: QUIZ_CAPITALS },
    { id: 'antonyms', label: 'Антонимы', items: QUIZ_ANTONYMS },
    { id: 'synonyms', label: 'Синонимы', items: QUIZ_SYNONYMS },
    { id: 'translate', label: 'Переведи', items: QUIZ_TRANSLATE },
    { id: 'science', label: 'Наука', items: QUIZ_SCIENCE },
    { id: 'history', label: 'История', items: QUIZ_HISTORY },
    { id: 'geography', label: 'География', items: QUIZ_GEOGRAPHY },
    { id: 'animals', label: 'Животные', items: QUIZ_ANIMALS },
    { id: 'food', label: 'Еда', items: QUIZ_FOOD },
    { id: 'sport', label: 'Спорт', items: QUIZ_SPORT },
    { id: 'body', label: 'Тело', items: QUIZ_BODY },
    { id: 'space', label: 'Космос', items: QUIZ_SPACE },
    { id: 'cinema', label: 'Кино', items: QUIZ_CINEMA },
    { id: 'music', label: 'Музыка', items: QUIZ_MUSIC }
  ];
  var bag = timerBag(), items = [], idx = 0, score = 0, wrong = 0, ended = false, locked = false, curLabel = 'Случайная';
  gameCleanup = bag.clear;
  function poolFor(id) {
    if (id === 'mix') {
      var all = [];
      for (var i = 1; i < TOPICS.length; i++) all = all.concat(TOPICS[i].items);
      return all;
    }
    for (var j = 1; j < TOPICS.length; j++) if (TOPICS[j].id === id) return TOPICS[j].items.slice();
    return QUIZ_CAPITALS.slice();
  }
  function lobby() {
    gameLobby('help', 'Викторина', '10 вопросов по выбранной теме. Три ошибки — конец раунда.', 'Начать', begin, {
      modes: TOPICS.map(function (t) { return { id: t.id, label: t.label }; }),
      current: QUIZ_TOPIC,
      onMode: function (m) { QUIZ_TOPIC = m; }
    });
  }
  function begin() {
    bag.clear(); ended = false; locked = false; score = 0; wrong = 0; idx = 0;
    for (var i = 0; i < TOPICS.length; i++) if (TOPICS[i].id === QUIZ_TOPIC) curLabel = TOPICS[i].label;
    var pool = poolFor(QUIZ_TOPIC);
    items = shuffleArr(pool).slice(0, Math.min(10, pool.length));
    renderQ();
  }
  function renderQ() {
    locked = false;
    var cur = items[idx];
    var opts = shuffleArr([cur.a].concat(cur.w));
    gameBody.innerHTML =
      '<div class="word-play">' +
        '<div class="mini-top"><span>' + escHtml(curLabel) + ' · <b>' + (idx + 1) + ' / ' + items.length + '</b></span><span>ошибки: <b>' + wrong + '</b></span></div>' +
        '<div class="math-expr" style="font-size:var(--text-xl);letter-spacing:0;padding:var(--sp-5)">' + escHtml(cur.q) + '</div>' +
        '<div class="math-grid">' + opts.map(function (o) {
          return '<button class="math-opt" data-v="' + escHtml(o) + '" style="font-size:var(--text-md)">' + escHtml(o) + '</button>';
        }).join('') + '</div>' +
      '</div>';
    $$('#gameBody .math-opt').forEach(function (b) {
      b.addEventListener('click', function () { answer(b.dataset.v, b); });
    });
  }
  function answer(v, btn) {
    if (ended || locked) return;
    locked = true;
    var cur = items[idx];
    if (v === cur.a) {
      score++;
      btn.classList.add('correct');
      blip();
      haptic(6);
    } else {
      wrong++;
      btn.classList.add('wrong');
      $$('#gameBody .math-opt').forEach(function (b) {
        if (b.dataset.v === cur.a) b.classList.add('answer-ok');
      });
      haptic(15);
      if (wrong >= 3) {
        ended = true;
        bag.clear();
        bag.after(finish, 550);
        return;
      }
    }
    idx++;
    if (idx >= items.length) {
      ended = true;
      bag.clear();
      bag.after(finish, 420);
      return;
    }
    bag.after(renderQ, 420);
  }
  function finish() {
    var rk = score >= 9 ? 'знаток' : score >= 6 ? 'эрудит' : score >= 3 ? 'неплохо' : 'ещё раз';
    gameFinish({
      icon: 'help', score: score, numScore: score, won: wrong < 3 && score > 0, unit: 'верных', mode: curLabel, rank: rk,
      stats: curLabel + ' · ошибок: ' + wrong + ' из ' + items.length,
      share: 'Викторина (' + curLabel + '): ' + score + ' верных — ' + rk,
      again: begin
    });
  }
  lobby();
}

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
    var ok = v === big;
    if (ok) { score++; blip(); haptic(5); }
    else { score = Math.max(0, score - 1); haptic(15); }
    btn.classList.remove('correct', 'wrong');
    btn.classList.add(ok ? 'correct' : 'wrong');
    bag.after(function () { btn.classList.remove('correct', 'wrong'); }, 150);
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

function startReactSound() {
  var bag = timerBag(), round = 0, times = [], stage = null, goAt = 0, goTimer = null, phase = 'idle';
  gameCleanup = function () { bag.clear(); clearTimeout(goTimer); };
  function lobby() { gameLobby('bell', 'Слушай и жми', 'Три попытки. Жми, как только услышишь сигнал.', 'Начать', begin); }
  function begin() {
    bag.clear(); clearTimeout(goTimer); goTimer = null; round = 0; times = [];
    nextRound();
  }
  function nextRound() {
    phase = 'waiting';
    gameBody.innerHTML =
      '<div class="g-wrap">' +
        '<div class="rx-meta">Попытка ' + (times.length + 1) + ' из 3</div>' +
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
      if (times.length >= 3) bag.after(finish, 800); else bag.after(nextRound, 800);
    }
  }
  function finish() {
    var sum = 0;
    times.forEach(function (v) { sum += v; });
    var avg = times.length ? Math.round(sum / times.length) : 999;
    var best = times.length ? Math.min.apply(null, times) : 999;
    var rank = avg < 260 ? 'слух как у летучей мыши' : avg < 360 ? 'быстрый слух' : 'ещё раз';
    gameFinish({
      icon: 'bell', score: avg, numScore: avg, won: true, unit: 'мс', rank: rank,
      stats: 'Лучшая: ' + best + ' мс',
      share: 'Слушай и жми: ' + avg + ' мс в среднем — ' + rank,
      again: begin
    });
  }
  lobby();
}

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
      var tag = '';
      if (LADDERS[n]) { cls += ' geese-ladder'; tag = '<span class="geese-tag">↑' + LADDERS[n] + '</span>'; }
      else if (SNAKES[n]) { cls += ' geese-snake'; tag = '<span class="geese-tag">↓' + SNAKES[n] + '</span>'; }
      else if (n < 30 && n % 6 === 0) { cls += ' geese-goose'; tag = '<span class="geese-tag">★</span>'; }
      var inner = '<span class="geese-num">' + n + '</span>' + tag;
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
    var np = pos + dice, note = '';
    if (np > 30) np = 60 - np;
    if (LADDERS[np]) { note = ' · лестница ' + np + '→' + LADDERS[np]; np = LADDERS[np]; }
    else if (SNAKES[np]) { note = ' · змея ' + np + '→' + SNAKES[np]; np = SNAKES[np]; }
    return { pos: np, note: note };
  }
  function playerRoll() {
    if (over || busy || turn !== 'me') return;
    busy = true;
    var d = 1 + rnd(6);
    var mv = applyMove(me, d); me = mv.pos;
    haptic(6);
    if (me >= 30) { over = true; bag.clear(); return finish(true); }
    if (me % 6 === 0) { busy = false; render('выпало ' + d + mv.note + ' — гусь, ещё ход'); return; }
    turn = 'ai';
    render('выпало ' + d + mv.note);
    bag.after(aiRoll, 650);
  }
  function aiRoll() {
    if (over) return;
    var d = 1 + rnd(6);
    var mv = applyMove(ai, d); ai = mv.pos;
    haptic(4);
    if (ai >= 30) { over = true; bag.clear(); return finish(false); }
    if (ai % 6 === 0) { render('ИИ: ' + d + mv.note + ' — гусь, ещё ход'); bag.after(aiRoll, 650); return; }
    turn = 'me'; busy = false;
    render('ИИ выбросил ' + d + mv.note + ' — твой ход');
  }
  function finish(won) {
    gameFinish({
      icon: 'flight', score: won ? me : ai, scoreLabel: won ? 'Победа (' + me + ':' + ai + ')' : 'Поражение', numScore: won ? 1 : 0, won: won, unit: won ? 'твоя клетка' : 'клетка ИИ', rank: won ? 'первый у финиша' : 'ИИ быстрее',
      stats: 'Ты: ' + me + ' · ИИ: ' + ai,
      share: 'Гуси: ' + (won ? 'победил' : 'проиграл ИИ') + ' (' + me + ':' + ai + ')',
      again: begin
    });
  }
  lobby();
}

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
    var palette = ['var(--accent)', 'var(--danger)', 'var(--ok)', 'var(--strong)'];
    var ci = rnd(palette.length);
    var color = palette[ci];
    var mode = rnd(2); // 0 shape, 1 color
    oddIdx = rnd(9);
    var otherKind = (kind + 1 + rnd(2)) % 3;
    var otherColor = palette[(ci + 1 + rnd(palette.length - 1)) % palette.length];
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
