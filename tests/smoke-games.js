const fs = require('fs');
const assert = require('assert');
const { JSDOM, VirtualConsole } = require('jsdom');

const dir = require('path').join(__dirname, '..', 'assets') + '/';
let html = fs.readFileSync(dir + 'index.html', 'utf8');
const css = fs.readFileSync(dir + 'styles.css', 'utf8');
const files = {
  core: 'core.js',
  app: 'app.js',
  games: 'games.js',
  pArcade: 'pack-arcade.js',
  pPuzzle: 'pack-puzzle.js',
  pBoard: 'pack-board.js',
  pCards: 'pack-cards.js',
  pBrain: 'pack-brain.js',
  boot: 'boot.js'
};
const src = {};
for (const k in files) src[k] = fs.readFileSync(dir + files[k], 'utf8');
const allGameSrc = [src.games, src.pArcade, src.pPuzzle, src.pBoard, src.pCards, src.pBrain].join('\n');

html = html.replace('<link rel="stylesheet" href="styles.css">', () => '<style>' + css + '</style>');
html = html.replace('<script src="core.js"></script>', () => '<script>' + src.core + '</script>');
html = html.replace('<script src="app.js"></script>', () => '<script>' + src.app + '</script>');
html = html.replace('<script src="boot.js"></script>', () => '<script>' + allGameSrc + '\n' + src.boot + '</script>');

const errs = [];
const vc = new VirtualConsole();
vc.on('jsdomError', (e) => {
  if (!/Not implemented|getContext/.test(e.message)) errs.push(e.message);
});

const dom = new JSDOM(html, {
  url: 'http://localhost/',
  runScripts: 'dangerously',
  pretendToBeVisual: true,
  virtualConsole: vc
});
const w = dom.window, d = w.document;
w.addEventListener('error', (e) => errs.push('win:' + e.message));

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  await wait(250);
  const defs = w.GAME_DEFS || [];
  const ids = Object.keys(w.GAMES || {});
  if (ids.length !== 180) errs.push('expected 180 games, found ' + ids.length);
  if (defs.length !== ids.length) errs.push('GAME_DEFS length ' + defs.length + ' != GAMES keys ' + ids.length);

  // Verify unique titles, valid icons, valid tags
  const validTags = new Set(['аркады', 'логика', 'настолки', 'карты', 'слова', 'реакция']);
  const seenTitles = new Set();
  for (const def of defs) {
    if (seenTitles.has(def.title)) errs.push('duplicate game title: ' + def.title);
    seenTitles.add(def.title);
    if (!w.ICONS || !w.ICONS[def.icon]) errs.push('missing icon "' + def.icon + '" for game ' + def.id);
    if (!validTags.has(def.tag)) errs.push('invalid tag "' + def.tag + '" for game ' + def.id);
  }

  // Zero direct localStorage and zero emoji in any pack file
  const emojiRe = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{2604}\u{2614}\u{2615}\u{26C4}-\u{26C8}\u{26CE}-\u{26CF}\u{26F0}-\u{26FA}\u{26FD}\u{2702}\u{2705}\u{2708}-\u{270D}\u{2728}\u{274C}\u{274E}\u{2753}-\u{2755}\u{2757}\u{2795}-\u{2797}\u{27B0}\u{27BF}]/u;
  for (const pk of ['pArcade', 'pPuzzle', 'pBoard', 'pCards', 'pBrain']) {
    if (/localStorage/.test(src[pk])) errs.push(files[pk] + ' accesses localStorage directly');
    if (emojiRe.test(src[pk])) errs.push(files[pk] + ' contains emoji');
  }

  // Verify every game has GAME_INFO + GAME_SCORE_META, opens lobby, starts cleanly, and closes cleanly
  let opened = 0, started = 0;
  for (const id of ids) {
    try {
      if (!w.GAME_INFO || !w.GAME_INFO[id] || w.GAME_INFO[id].length < 10) {
        errs.push('missing GAME_INFO for: ' + id);
      }
      if (!w.GAME_SCORE_META || !w.GAME_SCORE_META[id] || !w.GAME_SCORE_META[id].dir) {
        errs.push('missing GAME_SCORE_META for: ' + id);
      }
      w.openGame(id);
      await wait(8);
      const body = d.getElementById('gameBody');
      if (!body || !body.innerHTML.trim()) errs.push('empty lobby: ' + id);
      const startBtn = d.getElementById('gStart') || d.querySelector('#gameBody .g-btn');
      if (startBtn) {
        startBtn.click();
        await wait(16);
        if (!body.innerHTML.trim()) errs.push('empty gameplay body after start: ' + id);
        started++;
      } else {
        errs.push('missing start button in lobby: ' + id);
      }
      w.closeGame();
      await wait(3);
      opened++;
    } catch (e) {
      errs.push('game ' + id + ': ' + e.message);
      try { w.closeGame(); } catch (ignore) {}
    }
  }

  // Targeted invariant: no nested buttons in .game-tile and 44x44 .gt-info class
  const nested = d.querySelectorAll('.game-tile button button');
  if (nested.length) errs.push('found nested buttons inside .game-tile: ' + nested.length);
  const infoBtns = d.querySelectorAll('.game-tile .gt-info');
  if (infoBtns.length !== ids.length) errs.push('expected ' + ids.length + ' .gt-info buttons, got ' + infoBtns.length);

  // Targeted invariant: zero raw rAF game loops outside startLoop / CSS class reveal across games.js + all 5 packs
  const rawRafs = [...allGameSrc.matchAll(/requestAnimationFrame\(/g)].length;
  if (rawRafs > 4) errs.push('unexpected raw requestAnimationFrame count: ' + rawRafs);

  // Targeted invariant: Wordle — >= 300 strictly 5-letter unique words
  const wordleSlice = src.games.slice(src.games.indexOf('function startWordle()'));
  const wordleWordsMatch = wordleSlice.match(/var WORDS = (\[[^\]]+\]);/);
  if (!wordleWordsMatch) errs.push('wordle WORDS array not found');
  else {
    const words = JSON.parse(wordleWordsMatch[1]);
    const badWords = words.filter((x) => x.length !== 5);
    if (badWords.length) errs.push('wordle contains non-5-letter words: ' + badWords.join(','));
    if (words.length < 300) errs.push('wordle word list too small: ' + words.length);
    if (new Set(words).size !== words.length) errs.push('wordle has duplicate words');
    const fb = w.MonoCore.wordleFeedback('слово', 'сXXXX');
    if (fb[0] !== 'exact') errs.push('wordle exact match overwritten: ' + JSON.stringify(fb));
  }

  // Targeted invariants: viral puzzle packs & expanded word banks
  if (!w.CONN_PACKS || w.CONN_PACKS.length < 25) errs.push('connections packs < 25');
  if (!w.FLOW_PUZZLES || w.FLOW_PUZZLES.length < 18) errs.push('flow puzzles < 18');
  if (!w.ZIP_PUZZLES || w.ZIP_PUZZLES.length < 15) errs.push('zip puzzles < 15');
  if (!w.SOKO_LEVELS || w.SOKO_LEVELS.length < 15) errs.push('sokoban levels < 15');

  // Targeted invariant: universal gameFinish -> gameProgress scoreboard persistence & lobby display
  try {
    w.localStorage.removeItem('pomo.v2.gameProgress');
    w.openGame('blockblast');
    w.gameFinish({ icon: 'block', score: 1250, numScore: 1250, won: true, unit: 'очк', rank: 'отлично', stats: 'test', again: () => {} });
    const badge = d.querySelector('#gameBody .new-record-badge');
    if (!badge) errs.push('gameFinish did not render .new-record-badge on first high score');
    const gp = JSON.parse(w.localStorage.getItem('pomo.v2.gameProgress') || '{}');
    if (!gp.blockblast || gp.blockblast.best !== 1250 || gp.blockblast.stars !== 2) {
      errs.push('gameProgress persistence mismatch: ' + JSON.stringify(gp.blockblast));
    }
    w.closeGame();
    // Re-open lobby -> must render personal scoreboard card
    w.openGame('blockblast');
    if (!d.querySelector('#gameBody .lobby-board')) errs.push('lobby did not render personal .lobby-board');
    w.closeGame();
    // Tile must display best score and stars
    const gpSumText = d.getElementById('gpSummary').textContent;
    if (!gpSumText.includes('1 / 180')) errs.push('gpSummary did not update: ' + gpSumText);
  } catch (e) { errs.push('scoreboard invariant: ' + e.message); }

  // Targeted invariant: Queens — 1 queen has 0 bad cells; valid 8-queens triggers win
  try {
    w.openGame('queens');
    d.getElementById('gStart').click();
    await wait(10);
    const qCells = d.querySelectorAll('#gameBody .board-cell');
    qCells[0].click();
    if (d.querySelectorAll('#gameBody .sudoku-bad').length !== 0) {
      errs.push('queens: single queen flagged as conflicting with itself');
    }
    d.getElementById('qqReset').click();
    const sol = [0, 4, 7, 5, 2, 6, 1, 3];
    for (let r = 0; r < 8; r++) {
      d.querySelectorAll('#gameBody .board-cell')[r * 8 + sol[r]].click();
    }
    await wait(10);
    if (!d.querySelector('#gameBody .g-result')) errs.push('queens: valid 8-queens solution did not win');
    w.closeGame();
  } catch (e) { errs.push('queens invariant: ' + e.message); }

  // Targeted invariant: Ladder — accepts any valid 1-letter word & supports undo
  try {
    w.openGame('ladder');
    d.getElementById('gStart').click();
    await wait(10);
    const inp = d.getElementById('ldInput');
    const hint = d.querySelector('#gameBody .word-scramble').textContent.trim();
    const dict = ['сок','бок','бой','вой','пир','пар','пан','дым','дам','там','сам','кит','сон','рос','мот','рот','код','род','вес','ток','шар','лук','сом','рак','бор','пол','вор','том','сыр','мир','вол','ряд','вид','бак','пук','тис','лик','бот','дом','лоб','кол'];
    const validStep = dict.find((cand) => {
      if (cand.length !== hint.length) return false;
      let diff = 0;
      for (let i = 0; i < cand.length; i++) if (cand[i] !== hint[i]) diff++;
      return diff === 1;
    });
    if (validStep) {
      inp.value = validStep;
      d.getElementById('ldOk').click();
      await wait(10);
      if (!d.querySelector('#gameBody .g-result')) {
        const chainTxt = d.querySelector('#gameBody .word-scramble').textContent;
        if (!chainTxt.includes(validStep)) errs.push('ladder did not append entered word: ' + validStep);
        d.getElementById('ldUndo').click();
        await wait(10);
        const undoneTxt = d.querySelector('#gameBody .word-scramble').textContent;
        if (undoneTxt.includes(validStep)) errs.push('ladder undo failed');
      }
    }
    w.closeGame();
  } catch (e) { errs.push('ladder invariant: ' + e.message); }

  // Targeted invariant: Quiz — all 14 banks >= 10 questions, double-click locked
  try {
    const qMatches = [...src.games.matchAll(/var (QUIZ_[A-Z]+) = \[([\s\S]*?)\n\];/g)];
    if (qMatches.length !== 14) errs.push('expected 14 quiz banks, got ' + qMatches.length);
    qMatches.forEach(([, name, body]) => {
      const cnt = (body.match(/\{\s*q:/g) || []).length;
      if (cnt < 10) errs.push(name + ' has only ' + cnt + ' questions');
    });
    w.openGame('quiz');
    d.getElementById('gStart').click();
    await wait(10);
    const opts = d.querySelectorAll('#gameBody .math-opt');
    opts[0].click();
    opts[1].click();
    await wait(500);
    const miniTop = d.querySelector('#gameBody .mini-top');
    if (miniTop && /3 \/ 10/.test(miniTop.textContent)) errs.push('quiz double-click skipped a question');
    w.closeGame();
  } catch (e) { errs.push('quiz invariant: ' + e.message); }

  // Targeted invariant: Mines — mine click reveals .mine cells before result screen
  try {
    w.openGame('mines');
    d.getElementById('gStart').click();
    await wait(10);
    // Open safe cell first, then click others looking for mine
    const firstCells = d.querySelectorAll('#gameBody .mine-cell');
    if (firstCells.length) firstCells[0].click();
    await wait(10);
    for (let i = 1; i < 36; i++) {
      const cells = d.querySelectorAll('#gameBody .mine-cell');
      if (!cells.length || d.querySelector('#gameBody .g-result')) break;
      if (!cells[i].classList.contains('open')) {
        cells[i].click();
        if (d.querySelectorAll('#gameBody .mine-cell.mine').length > 0) {
          if (d.querySelector('#gameBody .g-result')) {
            errs.push('mines: immediately replaced board with result before showing mines');
          }
          break;
        }
      }
    }
    w.closeGame();
  } catch (e) { errs.push('mines invariant: ' + e.message); }

  // Quality rating invariant (regression test from 6.17)
  try {
    const day = w.todayStr();
    const seeded = { s: 3, m: 75 };
    w.localStorage.setItem('pomo.v2.history', JSON.stringify({ [day]: seeded }));
    w.historyMap = JSON.parse(JSON.stringify({ [day]: seeded }));
    w.showQualityRow();
    const btn = d.querySelector('.quality-btn');
    if (!btn) errs.push('quality row did not render');
    else {
      btn.click();
      const raw = w.localStorage.getItem('pomo.v2.history');
      const rec = (raw ? JSON.parse(raw) : {})[day];
      if (!rec || rec.s !== 3 || rec.m !== 75) errs.push('quality rating overwrote the day: ' + JSON.stringify(rec));
      else if (!Array.isArray(rec.q) || !rec.q.length) errs.push('quality rating was not saved');
    }
  } catch (e) { errs.push('quality rating: ' + e.message); }

  // Targeted playable checks: maze, sokoban, crossword, sudoku, nonogram, viral games
  for (const id of ['maze', 'sokoban', 'crossword', 'sudoku', 'nonogram', 'blockblast', 'watersort', 'connections', 'flow', 'zip', 'solitaire']) {
    try {
      w.openGame(id);
      d.getElementById('gStart').click();
      await wait(15);
      if (id === 'crossword' && !d.querySelector('#gameBody .cw-clues')) errs.push('crossword missing clues');
      if (id === 'sudoku' && !d.querySelector('#gameBody .sudoku-br')) errs.push('sudoku missing block borders');
      if (id === 'sudoku' && !d.getElementById('sdPencil')) errs.push('sudoku missing pencil mode');
      if (id === 'sokoban' && !d.getElementById('skUndo')) errs.push('sokoban missing undo button');
      if (id === 'blockblast' && d.querySelectorAll('#bbGrid .bb-cell').length !== 64) errs.push('blockblast grid != 64');
      if (id === 'watersort' && d.querySelectorAll('.ws-tube').length < 6) errs.push('watersort tubes missing');
      if (id === 'connections' && d.querySelectorAll('.cn-tile').length !== 16) errs.push('connections tiles != 16');
      w.closeGame();
      await wait(5);
    } catch (e) { errs.push('playable ' + id + ': ' + e.message); }
  }

  // Targeted regressions from 80-game Chromium playtest
  try {
    ['.wordle-key', '.rx-zone', '.tp-pad', '.st-btns', '.mini-act svg', '.board-cell.chk-dark', '.board-cell svg'].forEach((sel) => {
      if (!css.includes(sel)) errs.push('styles.css missing rule: ' + sel);
    });
    if (/\.db-[hv]::after/.test(css)) errs.push('styles.css still has stale .db-h/.db-v ::after intercept rule');
    if (!/\.wordle-grid\s*\{[^}]*grid-template-columns:\s*repeat\(5,\s*1fr\)/.test(css)) errs.push('.wordle-grid missing repeat(5, 1fr)');
    w.openGame('mahjong');
    d.getElementById('gStart').click();
    await wait(10);
    if (d.querySelectorAll('#gameBody .mah-tile').length < 12) errs.push('mahjong tiles missing .mah-tile class');
    w.closeGame();
    w.openGame('watersort');
    d.getElementById('gStart').click();
    await wait(10);
    const ts = d.querySelectorAll('.ws-tube');
    const beforeWs = d.querySelector('.ws-grid').innerHTML;
    ts[0].click();
    d.querySelectorAll('.ws-tube')[ts.length - 1].click();
    if (!d.getElementById('gameBody').textContent.includes('Ходов: 1')) errs.push('watersort did not count move 1');
    d.getElementById('wsUndo').click();
    if (!d.getElementById('gameBody').textContent.includes('Ходов: 0')) errs.push('watersort undo did not decrement moves to 0');
    if (d.querySelector('.ws-grid').innerHTML !== beforeWs) errs.push('watersort undo did not revert tubes');
    w.closeGame();
    for (const sid of ['snake', 'sokoban', 'frogger', 'pacman', 'maze']) {
      w.openGame(sid);
      d.getElementById('gStart').click();
      await wait(10);
      if (!d.querySelector('#gameBody .vstick .vstick-knob')) errs.push(sid + ' missing virtual thumbstick');
      if (d.querySelector('#gameBody .ctl-row .snake-btn')) errs.push(sid + ' still has legacy .ctl-row arrow buttons');
      w.closeGame();
      await wait(5);
    }
    // Targeted playable checks across the 5 new packs (100 new games)
    const packChecks = [
      'doodle', 'bubble', 'pinball',
      'kakuro', 'pipes', 'rushhour', 'match3',
      'chessmini', 'hex', 'lines98',
      'spider', 'durak', 'farkle', 'setcards',
      'spellingbee', 'boggle', 'melodyecho', 'circledraw', 'countdown'
    ];
    for (const pid of packChecks) {
      w.openGame(pid);
      const sb = d.getElementById('gStart');
      if (!sb) { errs.push('pack check missing #gStart: ' + pid); w.closeGame(); continue; }
      sb.click();
      await wait(15);
      const body = d.getElementById('gameBody');
      if (!body || !body.innerHTML.trim()) errs.push('pack check empty body: ' + pid);
      if (pid === 'doodle' || pid === 'bubble' || pid === 'pinball' || pid === 'circledraw') {
        if (!d.getElementById('gCanvas') && !body.textContent.includes('Нужен экран')) errs.push(pid + ' missing #gCanvas');
      }
      if (pid === 'spellingbee' && !d.querySelector('#gameBody .pk-hive-btn')) errs.push('spellingbee missing .pk-hive-btn');
      if (pid === 'melodyecho' && d.querySelectorAll('#gameBody .pk-piano button').length !== 7) errs.push('melodyecho piano keys != 7');
      w.closeGame();
      await wait(5);
    }
  } catch (e) { errs.push('playtest regressions: ' + e.message); }

  console.log('opened', opened, 'started', started, '/', ids.length, 'errors', errs.length);
  errs.slice(0, 15).forEach((e) => console.log('ERR', e));
  process.exit(errs.length ? 1 : 0);
})();
