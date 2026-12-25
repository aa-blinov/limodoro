const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { JSDOM, VirtualConsole } = require('jsdom');

const ASSETS = path.join(__dirname, '..', 'assets');
const baseHtml = fs.readFileSync(path.join(ASSETS, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(ASSETS, 'styles.css'), 'utf8');
const coreSrc = fs.readFileSync(path.join(ASSETS, 'core.js'), 'utf8');
const appSrc = fs.readFileSync(path.join(ASSETS, 'app.js'), 'utf8');
const bootSrc = fs.readFileSync(path.join(ASSETS, 'boot.js'), 'utf8');

function makeEnv(opts) {
  opts = opts || {};
  let html = baseHtml
    .replace('<link rel="stylesheet" href="styles.css">', () => '<style>' + css + '</style>')
    .replace('<script src="core.js"></script>', () => '<script>' + coreSrc + '</script>')
    .replace('<script src="app.js"></script>', () => '<script>' + appSrc + '</script>')
    .replace('<script src="boot.js"></script>', () => '<script>' + bootSrc + '</script>');

  const errs = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => {
    if (!/Not implemented|getContext|Could not load link|Could not load script/.test(e.message)) {
      errs.push(e.message);
    }
  });

  const bridgeCalls = [];
  let alarmFlag = !!opts.nativeAlarm;
  let notifGranted = opts.notifGranted !== undefined ? opts.notifGranted : true;

  const dom = new JSDOM(html, {
    url: 'http://localhost/',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    virtualConsole: vc,
    beforeParse(win) {
      if (opts.seedStorage) {
        Object.keys(opts.seedStorage).forEach((k) => {
          win.localStorage.setItem(k, typeof opts.seedStorage[k] === 'string'
            ? opts.seedStorage[k]
            : JSON.stringify(opts.seedStorage[k]));
        });
      }
      win.NativeBridge = {
        startTimer(...args) { bridgeCalls.push({ fn: 'startTimer', args }); return opts.startTimerResult !== false; },
        updateTimerConfig(...args) { bridgeCalls.push({ fn: 'updateTimerConfig', args }); },
        stopTimer() { bridgeCalls.push({ fn: 'stopTimer' }); },
        consumeNativeAlarm() {
          bridgeCalls.push({ fn: 'consumeNativeAlarm' });
          const v = alarmFlag;
          alarmFlag = false;
          return v;
        },
        playSound(id) { bridgeCalls.push({ fn: 'playSound', args: [id] }); },
        buzz(csv) { bridgeCalls.push({ fn: 'buzz', args: [csv] }); },
        buzzPower(csv, p) { bridgeCalls.push({ fn: 'buzzPower', args: [csv, p] }); },
        setTheme(t) { bridgeCalls.push({ fn: 'setTheme', args: [t] }); },
        hasCustomSound() { return !!opts.hasCustom; },
        hasNotifPermission() { return notifGranted; },
        requestNotifPermission() { bridgeCalls.push({ fn: 'requestNotifPermission' }); notifGranted = true; },
        share(text) { bridgeCalls.push({ fn: 'share', args: [text] }); }
      };
      // Stub FileReader for backup import test
      const pendingRafs = [];
      win.requestAnimationFrame = (cb) => {
        const id = setTimeout(() => {
          const idx = pendingRafs.indexOf(id);
          if (idx >= 0) pendingRafs.splice(idx, 1);
          if (win.document) cb();
        }, 0);
        pendingRafs.push(id);
        return id;
      };
      const origClose = win.close.bind(win);
      win.__closeClean = () => {
        while (pendingRafs.length) clearTimeout(pendingRafs.pop());
        origClose();
      };
      win.addEventListener('error', (e) => errs.push('win:' + e.message));
    }
  });

  return {
    dom: { window: Object.assign(dom.window, { close: dom.window.__closeClean }) },
    win: dom.window,
    doc: dom.window.document,
    errs,
    bridgeCalls,
    setAlarm(v) { alarmFlag = v; }
  };
}

let passed = 0;
function check(cond, msg) {
  assert(cond, msg);
  passed++;
}

async function run() {
  // 1. Timer lifecycle + single alarm path (nativeConsumeAlarm === false plays once)
  {
    const env = makeEnv({ nativeAlarm: false });
    const { win, doc, bridgeCalls } = env;
    win.start();
    check(win.S.running === true, 'start sets running');
    const stCall = bridgeCalls.find((c) => c.fn === 'startTimer');
    check(!!stCall && stCall.args.length === 7, 'startTimer passes 7 args');
    check(stCall.args[1] === 'focus', 'startTimer passes phase');

    // Live config update when changing sound / haptics / vibPower while running
    bridgeCalls.length = 0;
    const swSound = doc.getElementById('swSound');
    swSound.checked = false;
    swSound.dispatchEvent(new win.Event('change'));
    check(bridgeCalls.some((c) => c.fn === 'updateTimerConfig' && c.args[1] === false),
      'toggling swSound while running calls updateTimerConfig');

    swSound.checked = true;
    swSound.dispatchEvent(new win.Event('change'));

    // Complete when native did NOT fire
    bridgeCalls.length = 0;
    win.complete();
    check(win.S.finished === true && win.S.running === false, 'complete sets finished');
    check(win.stats.sessions === 1, 'complete increments stats.sessions');
    check(bridgeCalls.filter((c) => c.fn === 'playSound').length === 1, 'plays sound once when native did not fire');
    check(!doc.getElementById('qualityRow').hidden, 'shows qualityRow after focus completion');

    // Cycle to long break on interval
    win.settings.interval = 2;
    win.cycle = 2;
    check(win.nextPhase(true) === 'long', 'nextPhase hits long break on interval');

    // Complete when native DID fire -> suppresses JS playSound
    win.setPhase('focus');
    win.start();
    env.setAlarm(true);
    bridgeCalls.length = 0;
    win.complete();
    check(bridgeCalls.filter((c) => c.fn === 'playSound').length === 0, 'suppresses duplicate sound when native alarm fired');
    check(bridgeCalls.some((c) => c.fn === 'stopTimer'), 'calls stopTimer on complete');

    // Reset ambience guard when sound off
    let ctxCreated = false;
    win.AudioContext = function () { ctxCreated = true; throw new Error('should not create'); };
    win.settings.sound = false;
    win.settings.ambience = 'rain';
    win.startAmbience();
    check(!ctxCreated, 'startAmbience respects settings.sound === false');

    // Clean up timers
    win.clearAdvance();
    check(env.errs.length === 0, 'no errors in lifecycle test: ' + env.errs.join('; '));
    env.dom.window.close();
  }

  // 2. Tick 0 (60m / 12 o'clock) is NOT dimmed in focus mode
  {
    const env = makeEnv();
    const ticks = env.doc.querySelectorAll('#ringTicks .tick');
    check(ticks.length === 60, '60 ring ticks rendered');
    check(!ticks[0].classList.contains('off'), 'tick 0 (60m) is bright in focus mode');
    check(ticks[1].classList.contains('off'), 'tick 1 is dimmed in focus mode');
    env.win.setPhase('short');
    check(ticks[0].classList.contains('off'), 'tick 0 is dimmed in short break');
    env.dom.window.close();
  }

  // 3. restoreState records completed focus session in BOTH stats AND historyMap + shows qualityRow
  {
    const now = Date.now();
    const env = makeEnv({
      seedStorage: {
        'pomo.v2.onboarded': '1',
        'pomo.v2.state': {
          phase: 'focus',
          total: 1500000,
          remain: 1000,
          running: true,
          finished: false,
          savedAt: now - 5000
        }
      }
    });
    const day = env.win.todayStr();
    const hist = JSON.parse(env.win.localStorage.getItem('pomo.v2.history') || '{}');
    check(env.win.stats.sessions === 1, 'restoreState increments today stats.sessions');
    check(hist[day] && hist[day].s === 1 && hist[day].m === 25, 'restoreState calls recordHistory');
    check(!env.doc.getElementById('qualityRow').hidden, 'restoreState shows qualityRow');
    env.win.clearAdvance();
    env.dom.window.close();
  }

  // 4. window.__back priority order
  {
    const env = makeEnv({ seedStorage: { 'pomo.v2.onboarded': '1' } });
    const { win, doc } = env;
    check(win.__back() === false, '__back returns false at root timer tab');

    // Switch to games tab
    win.setTab('games');
    check(win.currentTab === 'games', 'switched to games tab');

    // Settings open on games tab: __back closes settings FIRST without leaving games tab
    win.openSettings();
    await new Promise((r) => setTimeout(r, 15));
    check(doc.getElementById('settingsSheet').classList.contains('open'), 'settings opened');
    check(win.__back() === true, '__back consumed by settings');
    check(!doc.getElementById('settingsSheet').classList.contains('open'), 'settings closed');
    check(win.currentTab === 'games', 'stayed on games tab after closing settings');

    // Fake active game on games tab: __back closes game FIRST without leaving games tab
    let closedGame = false;
    win.currentGame = 'reaction';
    win.closeGame = () => { closedGame = true; win.currentGame = null; };
    check(win.__back() === true, '__back consumed by open game');
    check(closedGame, 'closeGame was called');
    check(win.currentTab === 'games', 'stayed on games tab after closing game');

    // Scoreboard open on games tab: __back closes scoreboard FIRST
    const sb = doc.getElementById('scoreboardScrim');
    sb.hidden = false;
    check(win.__back() === true, '__back consumed by scoreboardScrim');
    check(sb.hidden === true, 'scoreboardScrim closed by __back');

    // Now on games tab with nothing open: __back switches back to timer
    check(win.__back() === true, '__back consumed by games tab');
    check(win.currentTab === 'timer', 'switched back to timer tab');

    // Dialog open on timer tab: __back cancels dialog
    let dialogOkCalled = false;
    win.openDialog('Test', 'Body', () => { dialogOkCalled = true; });
    check(win.__back() === true, '__back consumed by dialog');
    check(!dialogOkCalled, 'dialog cancelled, not confirmed');

    // Lazy loader appended script tag for games.js on switching to games
    const lazyScripts = Array.from(doc.querySelectorAll('script')).filter((s) => s.src && s.src.includes('games.js'));
    check(lazyScripts.length === 1, 'setTab(games) lazily appended games.js script tag');
    env.dom.window.close();
  }

  // 5. #resetStats asks for confirmation and clears stats, cycle AND today's historyMap
  {
    const env = makeEnv({ seedStorage: { 'pomo.v2.onboarded': '1' } });
    const { win, doc } = env;
    const day = win.todayStr();
    win.cycle = 3;
    win.stats = { date: day, sessions: 3, minutes: 75 };
    win.historyMap = { [day]: { s: 3, m: 75, q: [5] }, '2026-01-01': { s: 2, m: 50 } };
    win.MonoStore.setJSON('pomo.v2.history', win.historyMap);

    doc.getElementById('resetStats').click();
    check(!doc.getElementById('dialogScrim').hidden, 'resetStats opens confirmation dialog');
    check(win.stats.sessions === 3, 'stats untouched before confirmation');
    doc.getElementById('dlgOk').click();
    check(win.stats.sessions === 0 && win.cycle === 0, 'stats and cycle zeroed after confirm');
    const histAfter = JSON.parse(win.localStorage.getItem('pomo.v2.history') || '{}');
    check(!histAfter[day], 'today entry removed from historyMap');
    check(histAfter['2026-01-01'] && histAfter['2026-01-01'].s === 2, 'past days preserved in historyMap');
    env.dom.window.close();
  }

  // 6. Backup import roundtrip via validateBackup + confirmation dialog (including gameProgress)
  {
    const env = makeEnv({ seedStorage: { 'pomo.v2.onboarded': '1' } });
    const { win, doc } = env;
    const tk = win.todayStr();
    const backup = {
      app: 'Limodoro',
      exportedAt: tk,
      settings: { focusMin: 40, shortMin: 7, longMin: 20, interval: 3, goal: 6, theme: 'light', flavor: 'mango', soundId: 'bell', vibPower: 0.5, ambience: 'off', autoStart: false, sound: true, haptics: true, breathing: true },
      stats: { date: tk, sessions: 4, minutes: 160 },
      cycle: 4,
      history: { [tk]: { s: 4, m: 160, q: [5, 4] } },
      gameProgress: {
        blockblast: {
          plays: 3, wins: 2, streak: 1, bestStreak: 2, best: 1200, unit: 'очк',
          dir: 'high', stars: 2, level: 0, lastPlayed: tk,
          board: [{ v: 1200, label: '1200 очк', mode: '', date: tk, won: true }]
        }
      }
    };
    const origFR = win.FileReader;
    win.FileReader = function () {
      this.readAsText = () => {
        this.result = JSON.stringify(backup);
        this.onload();
      };
    };
    const fileInput = doc.getElementById('importFile');
    Object.defineProperty(fileInput, 'files', { value: [{ name: 'backup.json' }], configurable: true });
    fileInput.dispatchEvent(new win.Event('change'));
    check(!doc.getElementById('dialogScrim').hidden, 'import opens confirmation dialog');
    check(doc.getElementById('dlgOk').textContent === 'Импортировать', 'import dialog uses non-danger Импортировать label');
    check(!doc.getElementById('dlgOk').classList.contains('danger'), 'import confirm button is not red danger');
    doc.getElementById('dlgOk').click();
    check(win.settings.focusMin === 40 && win.settings.flavor === 'mango', 'import restored settings');
    check(win.stats.sessions === 4 && win.cycle === 4, 'import restored stats and cycle');
    check(env.doc.documentElement.dataset.theme === 'light', 'import applied theme');
    const restoredGp = JSON.parse(win.localStorage.getItem('pomo.v2.gameProgress') || '{}');
    check(restoredGp.blockblast && restoredGp.blockblast.best === 1200 && restoredGp.blockblast.stars === 2, 'import restored gameProgress');

    // Invalid backup rejected cleanly without opening confirm dialog
    win.FileReader = function () {
      this.readAsText = () => {
        this.result = '{"app":"WrongApp"}';
        this.onload();
      };
    };
    fileInput.dispatchEvent(new win.Event('change'));
    check(doc.getElementById('toast').textContent.indexOf('Некорректный') !== -1, 'invalid backup shows error toast');
    win.FileReader = origFR;
    env.dom.window.close();
  }

  // 7. Ring drag changes only the current session, never settings.focusMin
  {
    const env = makeEnv({ seedStorage: { 'pomo.v2.onboarded': '1' } });
    const { win, doc } = env;
    const origFocus = win.settings.focusMin;
    const ring = doc.getElementById('ring');
    ring.getBoundingClientRect = () => ({ left: 0, top: 0, width: 300, height: 300 });
    function PE(type, x, y) {
      const ev = new win.Event(type, { bubbles: true, cancelable: true });
      ev.pointerId = 1; ev.clientX = x; ev.clientY = y;
      return ev;
    }
    ring.dispatchEvent(PE('pointerdown', 150, 10));
    ring.dispatchEvent(PE('pointermove', 290, 150)); // +90 deg = +15 min
    ring.dispatchEvent(PE('pointerup', 290, 150));
    check(Math.round(win.S.total / 60000) === 40, 'ring drag changed current session to 40 min');
    check(win.settings.focusMin === origFocus, 'ring drag did NOT mutate settings.focusMin');
    env.dom.window.close();
  }

  // 8. Notification permission banner shown only when NativeBridge reports false
  {
    const env = makeEnv({ seedStorage: { 'pomo.v2.onboarded': '1' }, notifGranted: false });
    env.win.syncSettingsUI();
    check(!env.doc.getElementById('notifRow').hidden, 'notifRow shown when permission missing');
    env.doc.getElementById('notifAllow').click();
    check(env.bridgeCalls.some((c) => c.fn === 'requestNotifPermission'), 'notifAllow requests permission');
    env.win.__refreshNotifUI();
    check(env.doc.getElementById('notifRow').hidden, 'notifRow hidden after permission granted');
    env.dom.window.close();
  }

  // 9. Theme migration preserves explicit light theme when flavor missing
  {
    const env = makeEnv({
      seedStorage: {
        'pomo.v2.onboarded': '1',
        'pomo.v2.settings': { theme: 'light', focusMin: 30 }
      }
    });
    check(env.win.settings.theme === 'light', 'migration keeps saved light theme');
    check(env.win.settings.flavor === 'original', 'migration sets default flavor');
    env.dom.window.close();
  }

  // 10. Instant theme switching, light flavor dots, non-mutating #testHaptic, lazy #fx, unified logo
  {
    const env = makeEnv({ seedStorage: { 'pomo.v2.onboarded': '1' } });
    const { win, doc, bridgeCalls } = env;

    // #fx starts hidden and unallocated while idle
    check(doc.getElementById('fx').hidden === true, '#fx canvas stays hidden on initial load');

    // Brand mark uses unified logo.png and onboarding step 0 renders .ob-logo
    const markImg = doc.querySelector('.brand-mark img[src="logo.png"]');
    check(!!markImg, 'topbar brand-mark renders logo.png');
    win.openOnboarding();
    check(!!doc.querySelector('#obArt img.ob-logo[src="logo.png"]'), 'onboarding step 0 renders .ob-logo');
    win.closeOnboarding();

    // Rapid dark <-> light toggles never drop clicks
    const themeBtn = doc.getElementById('themeBtn');
    const startTheme = doc.documentElement.dataset.theme;
    bridgeCalls.length = 0;
    themeBtn.click();
    themeBtn.click();
    themeBtn.click();
    themeBtn.click();
    check(doc.documentElement.dataset.theme === startTheme, '4 rapid theme toggles do not drop clicks');
    check(bridgeCalls.filter((c) => c.fn === 'setTheme').length === 4, 'NativeBridge.setTheme called once per actual theme change');

    // Switch to light and verify flavor dot colors adapt for high contrast on light surface
    themeBtn.click();
    const expectedAfterClick = startTheme === 'dark' ? 'light' : 'dark';
    check(doc.documentElement.dataset.theme === expectedAfterClick, 'switched to opposite theme');
    const uwDot = doc.querySelector('#flavorRow .flavor-dot[data-flavor="ultra-white"]');
    check(!!uwDot, 'ultra-white flavor dot exists');
    if (expectedAfterClick === 'light') {
      check(/rgb\(93,\s*98,\s*107\)|#5d626b/i.test(uwDot.style.background), 'ultra-white dot uses dark slate #5d626b on light theme: ' + uwDot.style.background);
    }

    // Flavor switch updates dataset.flavor without redundantly calling NativeBridge.setTheme
    bridgeCalls.length = 0;
    const mangoDot = doc.querySelector('#flavorRow .flavor-dot[data-flavor="mango"]');
    mangoDot.click();
    check(doc.documentElement.dataset.flavor === 'mango', 'flavor click updated dataset.flavor');
    check(bridgeCalls.filter((c) => c.fn === 'setTheme').length === 0, 'flavor click does not redundantly call NativeBridge.setTheme');

    // #testHaptic triggers vibration even when settings.haptics === false without mutating settings
    win.settings.haptics = false;
    bridgeCalls.length = 0;
    doc.getElementById('testHaptic').click();
    check(bridgeCalls.some((c) => c.fn === 'buzzPower' || c.fn === 'buzz'), '#testHaptic triggers buzz even when haptics disabled');
    check(win.settings.haptics === false, '#testHaptic does NOT mutate settings.haptics');

    env.dom.window.close();
  }

  console.log('APP CONTROLLER TESTS PASSED (' + passed + ' assertions)');
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
