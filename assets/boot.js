'use strict';
/* ---------- boot ---------- */
restoreState();
buildSoundList();
buildFlavorRow();
if (typeof buildGameGrid === 'function' && typeof initGameFilters === 'function') {
  initGameFilters();
  buildGameGrid();
  gamesInitialized = true;
}
initOnboarding();
var nt = $('#navTimer'), ng = $('#navGames');
if (nt) nt.addEventListener('click', function () { setTab('timer'); });
if (ng) ng.addEventListener('click', function () { setTab('games'); });
buildRingTicks();
window.addEventListener('resize', function () { measureRing(); positionThumb(); });
requestAnimationFrame(function () { measureRing(); positionThumb(); });
applyTheme();
syncSettingsUI();
render();
