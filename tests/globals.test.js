const fs = require('fs');
const path = require('path');
const assert = require('assert');

const ROOT = path.join(__dirname, '..', 'assets');

// Classic scripts share the global scope. Declaring `var history` at the top
// level collides with Window.history, which has a getter and no setter, so the
// assignment throws and the rest of the file never runs. jsdom allows it; a
// real WebView does not. These names are either read-only or too easy to
// shadow by accident.
const WINDOW_NAMES = [
  'history', 'location', 'top', 'parent', 'self', 'window', 'document',
  'navigator', 'screen', 'frames', 'length', 'closed', 'name', 'status',
  'origin', 'external', 'event', 'localStorage', 'sessionStorage'
];

const files = ['app.js', 'games.js', 'boot.js'];
let checked = 0;

files.forEach(function (file) {
  const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
  text.split('\n').forEach(function (line, i) {
    const m = /^(?:var|let|const|function)\s+([A-Za-z_$][A-Za-z0-9_$]*)/.exec(line);
    if (!m) return;
    const name = m[1];
    assert(WINDOW_NAMES.indexOf(name) === -1,
      file + ':' + (i + 1) + ' declares top-level `' + name + '`, which collides with window.' + name);
    checked++;
  });
});

assert(checked > 200, 'expected the three scripts to declare many top-level names, found ' + checked);
console.log('GLOBAL SCOPE TESTS PASSED (' + checked + ' declarations checked)');
