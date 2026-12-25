const fs = require('fs');
const path = require('path');
const assert = require('assert');

const ROOT_DIR = path.join(__dirname, '..');
const ASSETS = path.join(ROOT_DIR, 'assets');

// Classic scripts share global scope. Declaring names that collide with
// read-only or builtin Window properties throws in real WebViews or causes
// subtle shadowing bugs.
const WINDOW_NAMES = [
  'history', 'location', 'top', 'parent', 'self', 'window', 'document',
  'navigator', 'screen', 'frames', 'length', 'closed', 'name', 'status',
  'origin', 'external', 'event', 'localStorage', 'sessionStorage',
  'open', 'close', 'focus', 'blur', 'stop', 'find', 'scroll', 'scrollTo',
  'scrollBy', 'print', 'alert', 'confirm', 'prompt', 'postMessage', 'fetch',
  'crypto', 'performance', 'caches', 'navigation', 'scheduler',
  'visualViewport', 'customElements', 'indexedDB', 'menubar', 'toolbar',
  'statusbar', 'personalbar', 'scrollbars', 'locationbar', 'opener',
  'frameElement', 'clientInformation', 'innerWidth', 'innerHeight',
  'outerWidth', 'outerHeight', 'devicePixelRatio', 'screenX', 'screenY'
];

const files = ['app.js', 'games.js', 'pack-arcade.js', 'pack-puzzle.js', 'pack-board.js', 'pack-cards.js', 'pack-brain.js', 'boot.js'];
let checked = 0;

function checkIdent(name, file, lineNo) {
  assert(WINDOW_NAMES.indexOf(name) === -1,
    file + ':' + lineNo + ' declares top-level `' + name + '`, which collides with window.' + name);
  checked++;
}

files.forEach(function (file) {
  const text = fs.readFileSync(path.join(ASSETS, file), 'utf8');
  const lines = text.split('\n');
  let braceDepth = 0;
  lines.forEach(function (raw, i) {
    const lineNo = i + 1;
    // Strip simple line comments and strings before counting braces
    const clean = raw
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\/\/.*$/, '')
      .replace(/'(?:\\.|[^'\\])*'/g, '""')
      .replace(/"(?:\\.|[^"\\])*"/g, '""');

    if (braceDepth === 0) {
      const fnMatch = /^\s*function\s+([A-Za-z_$][A-Za-z0-9_$]*)/.exec(raw);
      if (fnMatch) checkIdent(fnMatch[1], file, lineNo);

      const varMatch = /^\s*(?:var|let|const)\s+(.+)/.exec(raw);
      if (varMatch) {
        // Parse comma-separated declarators at bracket/paren depth 0
        const decls = varMatch[1].replace(/;.*$/, '');
        let d = 0, buf = '';
        for (let c = 0; c < decls.length; c++) {
          const ch = decls[c];
          if (ch === '(' || ch === '[' || ch === '{') d++;
          else if (ch === ')' || ch === ']' || ch === '}') d = Math.max(0, d - 1);
          else if (ch === ',' && d === 0) {
            const m = /^\s*([A-Za-z_$][A-Za-z0-9_$]*)/.exec(buf);
            if (m) checkIdent(m[1], file, lineNo);
            buf = '';
            continue;
          }
          buf += ch;
        }
        const tail = /^\s*([A-Za-z_$][A-Za-z0-9_$]*)/.exec(buf);
        if (tail) checkIdent(tail[1], file, lineNo);
      }
    }

    for (let k = 0; k < clean.length; k++) {
      if (clean[k] === '{') braceDepth++;
      else if (clean[k] === '}') braceDepth = Math.max(0, braceDepth - 1);
    }
  });
});

assert(checked > 150, 'expected scripts to declare many top-level names, found ' + checked);

// Verify version consistency across AndroidManifest.xml, assets/index.html, package.json
const manifest = fs.readFileSync(path.join(ROOT_DIR, 'AndroidManifest.xml'), 'utf8');
const html = fs.readFileSync(path.join(ASSETS, 'index.html'), 'utf8');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8'));

const mVer = /android:versionName="([^"]+)"/.exec(manifest);
const hVer = /<span class="ver">Limodoro ([^<]+)<\/span>/.exec(html);
assert(mVer && mVer[1], 'AndroidManifest.xml missing versionName');
assert(hVer && hVer[1], 'assets/index.html missing version label');
assert.strictEqual(hVer[1], mVer[1], 'assets/index.html version ' + hVer[1] + ' != manifest ' + mVer[1]);
assert(pkg.version === mVer[1] || pkg.version.startsWith(mVer[1] + '.'),
  'package.json version ' + pkg.version + ' does not match manifest ' + mVer[1]);

// Verify build.sh does not contain hardcoded signing password
const buildSh = fs.readFileSync(path.join(ROOT_DIR, 'scripts', 'build.sh'), 'utf8');
assert(buildSh.indexOf('cl0udly123') === -1, 'scripts/build.sh must not hardcode a keystore password');

console.log('GLOBAL SCOPE & CONFIG TESTS PASSED (' + checked + ' declarations checked, version ' + mVer[1] + ')');
