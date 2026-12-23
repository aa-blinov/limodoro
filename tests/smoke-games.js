const fs = require('fs');
const assert = require('assert');
const { JSDOM, VirtualConsole } = require('jsdom');

const dir = require('path').join(__dirname, '..', 'assets') + '/';
let html = fs.readFileSync(dir + 'index.html', 'utf8');
const css = fs.readFileSync(dir + 'styles.css', 'utf8');
const files = { core: 'core.js', app: 'app.js', games: 'games.js', boot: 'boot.js' };
const src = {};
for (const k in files) src[k] = fs.readFileSync(dir + files[k], 'utf8');

html = html.replace('<link rel="stylesheet" href="styles.css">', () => '<style>' + css + '</style>');
html = html.replace('<script src="core.js"></script>', () => '<script>' + src.core + '</script>');
html = html.replace('<script src="app.js"></script>', () => '<script>' + src.app + '</script>');
html = html.replace('<script src="boot.js"></script>', () => '<script>' + src.games + '\n' + src.boot + '</script>');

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
  const ids = Object.keys(w.GAMES || {});
  if (ids.length !== 72) errs.push('expected 72 consolidated games, found ' + ids.length);

  // Verify every game has a non-generic GAME_INFO entry, opens lobby, starts cleanly, and closes cleanly
  let opened = 0, started = 0;
  for (const id of ids) {
    try {
      if (!w.GAME_INFO || !w.GAME_INFO[id] || w.GAME_INFO[id].length < 10) {
        errs.push('missing GAME_INFO for: ' + id);
      }
      w.openGame(id);
      await wait(12);
      const body = d.getElementById('gameBody');
      if (!body || !body.innerHTML.trim()) errs.push('empty lobby: ' + id);
      const startBtn = d.getElementById('gStart') || d.querySelector('#gameBody .g-btn');
      if (startBtn) {
        startBtn.click();
        await wait(28);
        if (!body.innerHTML.trim()) errs.push('empty gameplay body after start: ' + id);
        started++;
      } else {
        errs.push('missing start button in lobby: ' + id);
      }
      w.closeGame();
      await wait(5);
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

  // Targeted invariant: Wordle — every word strictly 5 letters, exact matches never overwritten as absent
  const wordleSlice = src.games.slice(src.games.indexOf('function startWordle()'));
  const wordleWordsMatch = wordleSlice.match(/var WORDS = (\[[^\]]+\]);/);
  if (!wordleWordsMatch) errs.push('wordle WORDS array not found');
  else {
    const words = JSON.parse(wordleWordsMatch[1]);
    const badWords = words.filter((x) => x.length !== 5);
    if (badWords.length) errs.push('wordle contains non-5-letter words: ' + badWords.join(','));
    if (words.length < 50) errs.push('wordle word list too small: ' + words.length);
    const fb = w.MonoCore.wordleFeedback('слово', 'сXXXX');
    if (fb[0] !== 'exact') errs.push('wordle exact match overwritten: ' + JSON.stringify(fb));
  }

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
    const dict = ['сок','бок','бой','вой','пир','пар','пан','дым','дам','там','сам','кит','сон','рос','мот','рот','код','род','вес','ток','шар','лук','сом','рак'];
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
    opts[1].click(); // rapid double-click should be ignored by locked guard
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
    let hitMine = false;
    for (let i = 0; i < 36 && !hitMine; i++) {
      const cells = d.querySelectorAll('#gameBody .mine-cell');
      if (!cells.length || d.querySelector('#gameBody .g-result')) break;
      if (!cells[i].classList.contains('open')) {
        cells[i].click();
        if (d.querySelectorAll('#gameBody .mine-cell.mine').length > 0) {
          hitMine = true;
          if (d.querySelector('#gameBody .g-result')) {
            errs.push('mines: immediately replaced board with result before showing mines');
          }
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

  // Targeted playable checks: maze, sokoban, crossword, sudoku, nonogram
  for (const id of ['maze', 'sokoban', 'crossword', 'sudoku', 'nonogram']) {
    try {
      w.openGame(id);
      d.getElementById('gStart').click();
      await wait(15);
      if (id === 'crossword' && !d.querySelector('#gameBody .cw-clues')) errs.push('crossword missing clues');
      if (id === 'sudoku' && !d.querySelector('#gameBody .sudoku-br')) errs.push('sudoku missing block borders');
      if (id === 'sokoban' && !d.getElementById('skUndo')) errs.push('sokoban missing undo button');
      w.closeGame();
      await wait(5);
    } catch (e) { errs.push('playable ' + id + ': ' + e.message); }
  }

  console.log('opened', opened, 'started', started, '/', ids.length, 'errors', errs.length);
  errs.slice(0, 15).forEach((e) => console.log('ERR', e));
  process.exit(errs.length ? 1 : 0);
})();
