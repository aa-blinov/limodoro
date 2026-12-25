'use strict';

var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var html = document.documentElement;

var PHASE = {
  focus: { big: 'ФОКУС', key: 'focusMin' },
  short: { big: 'ПЕРЕРЫВ', key: 'shortMin' },
  long: { big: 'ОТДЫХ', key: 'longMin' }
};


var ICONS = {
  bolt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 21h-1l1-7H7.5c-.58 0-.57-.32-.38-.66.19-.34.05-.08.07-.12C8.48 10.94 10.42 7.54 13 3h1l-1 7h3.5c.49 0 .56.33.47.51l-.07.15C12.96 17.55 11 21 11 21z"/></svg>',
  palette: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0 0 18c.83 0 1.5-.67 1.5-1.5 0-.39-.15-.74-.39-1.01-.23-.26-.38-.61-.38-.99 0-.83.67-1.5 1.5-1.5H16c2.76 0 5-2.24 5-5 0-4.42-4.03-8-9-8zm-5.5 9c-.83 0-1.5-.67-1.5-1.5S5.67 9 6.5 9 8 9.67 8 10.5 7.33 12 6.5 12zm3-4C8.67 8 8 7.33 8 6.5S8.67 5 9.5 5s1.5.67 1.5 1.5S10.33 8 9.5 8zm5 0c-.83 0-1.5-.67-1.5-1.5S13.67 5 14.5 5s1.5.67 1.5 1.5S15.33 8 14.5 8zm3 4c-.83 0-1.5-.67-1.5-1.5S16.67 9 17.5 9s1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/></svg>',
  layers: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 2 7l10 5 10-5-10-5zM2 12l10 5 10-5-2 1.7L12 19.2 4 13.7 2 12zm0 5l10 5 10-5-2 1.7L12 24.2 4 18.7 2 17z"/></svg>',
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>',
  car: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z"/></svg>',
  pac: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 1 0 10 10h-7z"/></svg>',
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 14h-.79l-.28-.27a6.5 6.5 0 1 0-.7.7l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0A4.5 4.5 0 1 1 14 9.5 4.5 4.5 0 0 1 9.5 14z"/></svg>',
  image: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg>',
  archive: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.54 5.23l-1.39-1.68C18.88 3.21 18.47 3 18 3H6c-.47 0-.88.21-1.16.55L3.46 5.23C3.17 5.57 3 6.02 3 6.5V19c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6.5c0-.48-.17-.93-.46-1.27zM12.24 11H18v2h-5.76v1.5H9.76V13H4v-2h5.76v1.5h2.48V11z"/></svg>',
  dice: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM7.5 18c-.83 0-1.5-.67-1.5-1.5S6.67 15 7.5 15s1.5.67 1.5 1.5S8.33 18 7.5 18zm0-9C6.67 9 6 8.33 6 7.5S6.67 6 7.5 6 9 6.67 9 7.5 8.33 9 7.5 9zm4.5 4.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm4.5 4.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm0-9c-.83 0-1.5-.67-1.5-1.5S15.67 6 16.5 6s1.5.67 1.5 1.5S17.33 9 16.5 9z"/></svg>',
  chevUp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.41 15.41 12 10.83l4.59 4.58L18 14l-6-6-6 6z"/></svg>',
  chevDown: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.41 8.59 12 13.17l4.59-4.58L18 10l-6 6-6-6z"/></svg>',
  chevLeft: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z"/></svg>',
  chevRight: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>',
  pets: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 13.5c2.5 0 5.5 2.5 6 6 .3 2-1.5 3-3 3-1.2 0-1.9-.5-3-.5s-1.8.5-3 .5c-1.5 0-3.3-1-3-3 .5-3.5 3.5-6 6-6zM6.5 8C5.67 8 5 8.67 5 9.5S5.67 11 6.5 11 8 10.33 8 9.5 7.33 8 6.5 8zm11 0C16.67 8 16 8.67 16 9.5s.67 1.5 1.5 1.5 1.5-.67 1.5-1.5S18.33 8 17.5 8zM9.5 3C8.67 3 8 3.67 8 4.5S8.67 6 9.5 6 11 5.33 11 4.5 10.33 3 9.5 3zm5 0c-.83 0-1.5.67-1.5 1.5S13.67 6 14.5 6 16 5.33 16 4.5 15.33 3 14.5 3z"/></svg>',
  trending: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 18.49l6-6.01 4 4L22 8l-1.41-1.41-7.09 7.97-4-4L2 16.99l1.5 1.5z"/></svg>',
  crown: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 16 3 6l5.5 4L12 4l3.5 6L21 6l-2 10H5zm0 2h14v2H5z"/></svg>',
  person: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5zm0 2c-3.8 0-8 1.9-8 5v2h16v-2c0-3.1-4.2-5-8-5z"/></svg>',
  touch: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11.24V7.5C9 6.12 10.12 5 11.5 5S14 6.12 14 7.5v3.74c1.21-.81 2-2.18 2-3.74C16 5.01 13.99 3 11.5 3S7 5.01 7 7.5c0 1.56.79 2.93 2 3.74zm9.84 4.63l-4.54-2.26c-.17-.07-.35-.11-.54-.11H13v-6c0-.83-.67-1.5-1.5-1.5S10 6.67 10 7.5v10.74l-3.43-.72c-.08-.01-.15-.03-.24-.03-.31 0-.59.13-.79.33l-.79.8 4.94 4.94c.27.27.65.44 1.06.44h6.79c.75 0 1.33-.55 1.44-1.28l.75-5.27c.01-.07.02-.14.02-.2 0-.62-.38-1.16-.91-1.38z"/></svg>',
  trophy: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94A5.01 5.01 0 0 0 11 15.9V19H7v2h10v-2h-4v-3.1a5.01 5.01 0 0 0 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z"/></svg>',
  music: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6z"/></svg>',
  notif: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/></svg>',
  bell: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.58 4.08 6.15 2.65C3.75 4.48 2.17 7.3 2.03 10.5h2c.15-2.65 1.43-4.97 3.55-6.42zm12.39 6.42h2c-.15-3.2-1.73-6.02-4.12-7.85l-1.42 1.43c2.11 1.45 3.39 3.77 3.54 6.42zM18 11c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2v-5zm-6 11c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2z"/></svg>',
  piano: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 11.5c0 .83-.67 1.5-1.5 1.5S11 15.33 11 14.5V9h3v5.5zm5 0c0 .83-.67 1.5-1.5 1.5S16 15.33 16 14.5V9h3v5.5z"/></svg>',
  eq: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 18h2V6H7v12zm4 4h2V2h-2v20zm-8-8h2v-4H3v4zm12 4h2V6h-2v12zm4-8v4h2v-4h-2z"/></svg>',
  album: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 14.5c-2.49 0-4.5-2.01-4.5-4.5S9.51 7.5 12 7.5s4.5 2.01 4.5 4.5-2.01 4.5-4.5 4.5zm0-5.5c-.55 0-1 .45-1 1s.45 1 1 1 1-.45 1-1-.45-1-1-1z"/></svg>',
  eco: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.05 8.05c-2.73 2.73-2.73 7.15-.02 9.88 1.47-3.4 4.09-6.24 7.36-7.93-2.77 2.34-4.71 5.61-5.39 9.32 2.6 1.23 5.8.78 7.95-1.37C19.43 14.47 20 4 20 4S9.53 4.57 6.05 8.05z"/></svg>',
  upload: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 16h6v-6h4l-7-7-7 7h4zM5 18h14v2H5z"/></svg>',
  reversi: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 1 0 20z"/><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
  gomoku: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="2.6"/></svg>',
  terrain: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6l-3.75 5 2.85 3.8-1.6 1.2C9.81 13.75 7 10 7 10l-6 8h22L14 6z"/></svg>',
  boat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 21c-1.39 0-2.78-.47-4-1.32-2.21 1.37-4.79 2.09-8 2.09-3.21 0-5.79-.72-8-2.09C1.22 20.53.61 21 0 21v-2s1.24-.18 2-1c1.34-.39 2.42-.5 4-.5 3.61 0 5.63.72 8.17 2.07 1.18-.66 2.57-1.07 4.33-1.07s3.15.41 4.33 1.07c2.54-1.35 4.56-2.07 8.17-2.07 1.58 0 2.66.11 4 .5.76.82 2 1 2 1v2c-.61 0-1.22-.47-2-1.32zM4.87 6.17l1-.71L3.58 2.5c-.14-.18-.25-.31-.34-.42C2.91 1.64 2.06 1 2 1l-.5.01L2 3.5c.87.88 1.72 1.66 2.87 2.67zM22.5 3.5 23 1l-.5-.01c-.06 0-.91.64-1.24 1.08-.09.11-.2.24-.34.42l-2.29 2.96 1 .71c1.15-1.01 2-1.79 2.87-2.66zM11 3h8v4.5h-8zm-6 3.3v2.7h14v-4.5H7.6L5 6.3z"/></svg>',
  drop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2s6 6.5 6 11a6 6 0 1 1-12 0c0-4.5 6-11 6-11z"/></svg>',
  checkers: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.5"/></svg>',
  aim: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm8.94 3A8.994 8.994 0 0 0 13 3.06V1h-2v2.06A8.994 8.994 0 0 0 3.06 11H1v2h2.06A8.994 8.994 0 0 0 11 20.94V23h2v-2.06A8.994 8.994 0 0 0 20.94 13H23v-2h-2.06zM12 19c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z"/></svg>',
  bug: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 8h-2.81a5.985 5.985 0 0 0-1.82-1.96L17 4.41 15.59 3l-2.17 2.17C12.96 5.06 12.49 5 12 5c-.49 0-.96.06-1.41.17L8.41 3 7 4.41l1.62 1.63C7.88 6.55 7.04 7.15 6.5 8H4v2h2.06c-.04.33-.06.66-.06 1s.02.67.06 1H4v2h2.5c.55.85 1.38 1.45 2.12 1.96L7 17.59 8.41 19l2.17-2.17c.45.11.92.17 1.41.17s.96-.06 1.41-.17L15.59 19 17 17.59l-1.62-1.63c.74-.51 1.57-1.11 2.12-1.96H20v-2h-2.06c.04-.33.06-.66.06-1s-.02-.67-.06-1H20V8zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z"/></svg>',
  calc: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-8.5 14h-2v-2h2v2zm0-4h-2v-2h2v2zm0-4h-2V7h2v2zm4.5 8h-2v-2h2v2zm0-4h-2v-2h2v2zm0-4h-2V7h2v2z"/></svg>',
  order: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 17h2v.5H3v1h1v.5H2v1h3v-4H2v1zm1-9h1V4H2v1h1v3zm-1 3h1.8L2 13.1v.9h3v-1H3.2L5 10.9V10H2v1zm5-6v2h14V5H7zm0 14h14v-2H7v2zm0-6h14v-2H7v2z"/></svg>',
  grid: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h8v8H3V3zm10 0h8v8h-8V3zM3 13h8v8H3v-8zm10 0h8v8h-8v-8z"/></svg>',
  spell: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.45 16h2.09L9.43 3H7.57L2.46 16h2.09l1.12-3h5.64l1.14 3zm-6.02-5L8.5 5.48 10.57 11H6.43zm15.16.59-8.09 8.09L9.83 16l-1.41 1.41 5.09 5.09L23 13l-1.41-1.41z"/></svg>',
  help: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 18h2v-2h-2v2zm1-16C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-2.21 0-4 1.79-4 4h2c0-1.1.9-2 2-2s2 .9 2 2c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5 0-2.21-1.79-4-4-4z"/></svg>',
  ttt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 2H4c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM8 20H4v-4h4v4zm0-6H4v-4h4v4zm0-6H4V4h4v4zm6 12h-4v-4h4v4zm0-6h-4v-4h4v4zm0-6h-4V4h4v4zm6 12h-4v-4h4v4zm0-6h-4v-4h4v4zm0-6h-4V4h4v4z"/></svg>',
  merge: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h4V4H4v4zm6 12h4v-4h-4v4zm-6 0h4v-4H4v4zm0-6h4v-4H4v4zm6 0h4v-4h-4v4zm6-10v4h4V4h-4zm-6 4h4V4h-4v4zm6 6h4v-4h-4v4zm0 6h4v-4h-4v4z"/></svg>',
  route: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 15.18V7c0-2.21-1.79-4-4-4s-4 1.79-4 4v10c0 1.1-.9 2-2 2s-2-.9-2-2V8.82C8.16 8.4 9 7.3 9 6c0-1.66-1.34-3-3-3S3 4.34 3 6c0 1.3.84 2.4 2 2.82V17c0 2.21 1.79 4 4 4s4-1.79 4-4V7c0-1.1.9-2 2-2s2 .9 2 2v8.18c-1.16.42-2 1.52-2 2.82 0 1.66 1.34 3 3 3s3-1.34 3-3c0-1.3-.84-2.4-2-2.82z"/></svg>',
  flag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.4 6 14 4H5v17h2v-7h5.6l.4 2h7V6z"/></svg>',
  puzzle: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 11H19V7c0-1.1-.9-2-2-2h-4V3.5C13 2.12 11.88 1 10.5 1S8 2.12 8 3.5V5H4c-1.1 0-2 .9-2 2v3.8h1.5c1.49 0 2.7 1.21 2.7 2.7s-1.21 2.7-2.7 2.7H2V20c0 1.1.9 2 2 2h3.8v-1.5c0-1.49 1.21-2.7 2.7-2.7s2.7 1.21 2.7 2.7V22H17c1.1 0 2-.9 2-2v-4h1.5c1.38 0 2.5-1.12 2.5-2.5S21.88 11 20.5 11z"/></svg>',
  key: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.65 10C11.83 7.67 9.61 6 7 6c-3.31 0-6 2.69-6 6s2.69 6 6 6c2.61 0 4.83-1.67 5.65-4H17v4h4v-4h2v-4H12.65zM7 14c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z"/></svg>',
  block: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h8v8H4V4zm0 12h8v4H4v-4zm12-8h4v4h-4V8zm0 8h4v8h-4v-8z"/></svg>',
  flight: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>',
  pong: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="3" height="16" rx="1"/><rect x="18" y="4" width="3" height="16" rx="1"/><circle cx="12" cy="12" r="2.4"/></svg>',
  timer: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 1H9v2h6V1zm-4 13h2V8h-2v6zm8.03-6.61 1.42-1.42c-.43-.51-.9-.99-1.41-1.41l-1.42 1.42A8.962 8.962 0 0 0 12 4c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9c0-2.12-.74-4.07-1.97-5.61zM12 20c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z"/></svg>',
  coffee: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 3H4v10c0 2.21 1.79 4 4 4h6c2.21 0 4-1.79 4-4v-3h2c1.11 0 2-.89 2-2V5c0-1.11-.89-2-2-2zm0 5h-2V5h2v3zM2 21h18v-2H2v2z"/></svg>',
  celebration: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 22l14-5-9-9-5 14zm10.35-2.35L5.17 17.5l2.18-6.1 5.1 5.1-2.1 6.15zM14.53 12.53l5.59-5.59c.49-.49 1.28-.49 1.77 0 .49.49.49 1.28 0 1.77l-5.59 5.59-1.77-1.77zM13.5 10.5l-.88-.88 5.59-5.59c.49-.49 1.28-.49 1.77 0 .49.49.49 1.28 0 1.77L13.5 10.5zM16 2h2v3h-2zM21 7h3v2h-3zM15.34 7.34l2.83-2.83 1.41 1.41-2.83 2.83z"/></svg>',
  bomb: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 1 21 6.5V15l-5.5 5.5H6.5L1 15V6.5L6.5 1h9zM13 13V6h-2v7h2zm0 4v-2h-2v2h2z"/></svg>',
  circle: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z"/></svg>',
  water: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2v2h1v14a4 4 0 0 0 8 0V4h1V2H7zm3 2h4v6h-4V4zm0 8h4v6a2 2 0 1 1-4 0v-6z"/></svg>',
  link: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z"/></svg>',
  spark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 9l1.25-2.75L23 5l-2.75-1.25L19 1l-1.25 2.75L15 5l2.75 1.25L19 9zm-7.5.5L9 4 6.5 9.5 1 12l5.5 2.5L9 20l2.5-5.5L17 12l-5.5-2.5zM19 15l-1.25 2.75L15 19l2.75 1.25L19 23l1.25-2.75L23 19l-2.75-1.25L19 15z"/></svg>',
  cards: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h10a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zm0 2v11h10V9H5zm4-6h10a2 2 0 0 1 2 2v11h-2V5H9V3zm1 9l2 2.5-2 2.5-2-2.5 2-2.5z"/></svg>',
  undo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.5 8c-2.65 0-5.05.99-6.9 2.6L2 7v9h9l-3.62-3.62c1.39-1.16 3.16-1.88 5.12-1.88 3.54 0 6.55 2.31 7.6 5.5l2.37-.78C21.08 11.03 17.15 8 12.5 8z"/></svg>',
  hint: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7z"/></svg>',
  starOutline: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24zM12 15.4l-3.76 2.27 1-4.28-3.32-2.88 4.38-.38L12 6.1l1.71 4.04 4.38.38-3.32 2.88 1 4.28L12 15.4z"/></svg>'
};

var DEF = {
  focusMin: 25, shortMin: 5, longMin: 15, interval: 4,
  autoStart: false, sound: true, haptics: true, breathing: true, theme: 'dark',
  soundId: 'chime', customName: '', flavor: 'original', vibPower: 1,
  task: '', goal: 8, ambience: 'off'
};
var KEY = 'pomo.v2.settings';
var STATK = 'pomo.v2.stats';
var CYCK = 'pomo.v2.cycle';
var STATEK = 'pomo.v2.state';

var MonoCore = window.MonoCore;
var MonoStore = MonoCore.makeStorage((function () { try { return window.localStorage; } catch (e) { return null; } })());
var pad = MonoCore.pad;
var clamp = MonoCore.clamp;
var fmt = MonoCore.fmt;
var plural = MonoCore.plural;

function readJSON(k) { return MonoStore.getJSON(k); }

var storedSettings = readJSON(KEY) || {};
var settings = Object.assign({}, DEF, storedSettings);
if (storedSettings.flavor === undefined) {
  settings.flavor = 'original';
  MonoStore.setJSON(KEY, settings);
}
var stats = readJSON(STATK) || {};
var cycle = parseInt(MonoStore.get(CYCK), 10) || 0;

function todayStr() {
  var d = new Date();
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
}
if (stats.date !== todayStr()) stats = { date: todayStr(), sessions: 0, minutes: 0 };
var HISTK = 'pomo.v2.history';
var historyMap = readJSON(HISTK) || {};
(function seedHistory() {
  var k = todayStr();
  if (!historyMap[k] || historyMap[k].s < stats.sessions) {
    historyMap[k] = { s: stats.sessions, m: stats.minutes };
    MonoStore.setJSON(HISTK, historyMap);
  }
})();

function saveSettings() { MonoStore.setJSON(KEY, settings); }
var saveTimer = null;
function saveSoon() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(function () { saveTimer = null; saveSettings(); }, 180);
}
function saveStats() { MonoStore.setJSON(STATK, stats); }
function saveCycle() { MonoStore.set(CYCK, String(cycle)); }

var R = 140;
var C = 2 * Math.PI * R;

var S = {
  phase: 'focus',
  total: settings.focusMin * 60000,
  remain: settings.focusMin * 60000,
  running: false,
  finished: false,
  endAt: 0,
  timer: null
};
var advanceTimer = null;

var els = {
  time: $('#time'),
  phaseLabel: $('#phaseLabel'),
  ringSub: $('#ringSub'),
  ringProg: $('#ringProg'),
  ringThumb: $('#ringThumb'),
  mainBtn: $('#mainBtn'),
  hint: $('#hint'),
  ring: $('#ring'),
  bubble: $('#dragBubble'),
  brandSub: $('#brandSub'),
  upNext: $('#upNext'),
  themeIcon: $('#themeIcon'),
  themeMeta: document.querySelector('meta[name="theme-color"]'),
  modeBtns: $$('#modes .seg'),
  themeSegBtns: $$('#themeSeg [data-theme-val]'),
  flavorName: $('#flavorName'),
  statSessions: $('#statSessions'),
  statMinutes: $('#statMinutes')
};

els.ringProg.setAttribute('stroke-dasharray', C.toFixed(2));
els.ringProg.setAttribute('stroke-dashoffset', '0');

function msFor(p) { return Math.max(1, Math.round(settings[PHASE[p].key] * 60000)); }

function setText(el, txt) {
  if (el && el.textContent !== txt) el.textContent = txt;
}

function nextInfo() {
  var next;
  if (S.phase === 'focus') next = ((cycle + 1) % settings.interval === 0) ? 'long' : 'short';
  else next = 'focus';
  var label = next === 'focus' ? 'фокус' : next === 'short' ? 'перерыв' : 'отдых';
  var mins = settings[next === 'focus' ? 'focusMin' : next === 'short' ? 'shortMin' : 'longMin'];
  return { next: next, label: label, mins: mins };
}

function announce(msg) {
  var l = $('#liveStatus');
  if (l) l.textContent = msg;
}

var ringSize = 0;
var lastThumbTransform = '';
var lastThumbOpacity = '';
function measureRing() {
  ringSize = els.ring ? els.ring.clientWidth : 0;
}
function positionThumb() {
  var th = els.ringThumb;
  if (!th) return;
  if (ringSize < 60) {
    if (lastThumbOpacity !== '0') {
      lastThumbOpacity = '0';
      th.style.opacity = '0';
    }
    return;
  }
  var pct = clamp(S.remain / 3600000, 0, 1);
  var a = pct * Math.PI * 2;
  var r = ringSize * 0.4375;
  var tr = 'translate(' + (Math.sin(a) * r).toFixed(1) + 'px,' + (-Math.cos(a) * r).toFixed(1) + 'px)';
  if (tr !== lastThumbTransform) {
    lastThumbTransform = tr;
    th.style.transform = tr;
  }
  if (lastThumbOpacity !== '1') {
    lastThumbOpacity = '1';
    th.style.opacity = '1';
  }
}

function buildRingTicks() {
  var g = $('#ringTicks');
  if (!g) return;
  var out = '';
  for (var i = 0; i < 60; i++) {
    var major = i % 5 === 0;
    var quarter = i % 15 === 0;
    var a = i * 6 * Math.PI / 180;
    var r1 = major ? 145 : 150;
    var r2 = 157;
    var x1 = 160 + Math.cos(a) * r1, y1 = 160 + Math.sin(a) * r1;
    var x2 = 160 + Math.cos(a) * r2, y2 = 160 + Math.sin(a) * r2;
    out += '<line class="tick' + (major ? ' major' : '') + (quarter ? ' quarter' : '') + '" x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '"/>';
  }
  g.innerHTML = out;
}

var lastTickBounds = '';
function updateTickBounds() {
  var bounds = S.phase === 'focus' ? [5, 60] : S.phase === 'short' ? [1, 20] : [5, 40];
  var key = bounds.join('-');
  if (key === lastTickBounds) return;
  lastTickBounds = key;
  $$('#ringTicks .tick').forEach(function (t, i) {
    t.classList.toggle('off', !MonoCore.ringTickInBounds(i, bounds[0], bounds[1]));
  });
}

var lastModePhase = null;
var lastDash = '';

function render() {
  setText(els.time, fmt(S.remain));
  setText(els.phaseLabel, PHASE[S.phase].big);
  setText(els.ringSub,
    S.phase === 'focus' ? 'сессия ' + ((cycle % settings.interval) + 1) + ' из ' + settings.interval
      : S.phase === 'short' ? 'короткий перерыв' : 'длинный отдых');

  var pct = clamp(S.remain / 3600000, 0, 1);
  var dash = (C * (1 - pct)).toFixed(2);
  if (dash !== lastDash) {
    lastDash = dash;
    els.ringProg.setAttribute('stroke-dashoffset', dash);
  }

  var label;
  if (S.finished) label = 'Далее';
  else if (S.running) label = 'Пауза';
  else if (S.remain < S.total) label = 'Продолжить';
  else label = 'Старт';
  setText(els.mainBtn, label);

  var hintText;
  if (S.running) hintText = S.phase === 'focus' ? 'Дыши ровно — ты в потоке' : 'Отдыхай, но не теряй ритм';
  else if (S.finished) hintText = S.phase === 'focus' ? 'Фокус завершён' : 'Перерыв завершён';
  else if (S.phase !== 'focus') hintText = 'Мини-игры — чтобы переключиться';
  else hintText = 'тяни по кругу · только эта сессия';
  setText(els.hint, hintText);

  var b = document.body;
  b.dataset.phase = S.phase;
  b.classList.toggle('running', S.running);
  b.classList.toggle('finished', S.finished);
  b.classList.toggle('nobreath', !settings.breathing);

  setText(els.statSessions, String(stats.sessions));
  setText(els.statMinutes, String(stats.minutes));

  if (lastModePhase !== S.phase) {
    lastModePhase = S.phase;
    els.modeBtns.forEach(function (x) {
      var on = x.dataset.phase === S.phase;
      x.classList.toggle('on', on);
      x.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }

  setText(els.brandSub, stats.sessions
    ? stats.sessions + ' ' + plural(stats.sessions, 'сессия', 'сессии', 'сессий') + ' · ' + stats.minutes + ' мин'
    : 'фокус и отдых');

  var ni = nextInfo();
  setText(els.upNext, 'далее · ' + ni.label + ' ' + ni.mins + ' мин');

  positionThumb();
  updateTickBounds();
}

function saveState() {
  var rem = S.remain;
  if (S.running) rem = Math.max(0, S.endAt - Date.now());
  MonoStore.setJSON(STATEK, {
    phase: S.phase,
    total: S.total,
    remain: rem,
    running: S.running,
    finished: S.finished,
    savedAt: Date.now()
  });
}

function nativeStart() {
  try {
    if (window.NativeBridge && window.NativeBridge.startTimer) {
      var lbl = (settings.task || '').trim().slice(0, 40) || PHASE[S.phase].big.toLowerCase();
      var ok = window.NativeBridge.startTimer(
        lbl,
        S.phase,
        S.remain,
        settings.soundId,
        !!settings.sound,
        !!settings.haptics,
        settings.vibPower === 0.5 ? 0.5 : 1
      );
      if (ok === false) toast('Фоновый таймер недоступен — проверь уведомления');
    }
  } catch (e) {}
}

function nativeUpdateConfig() {
  if (!S.running) return;
  try {
    if (window.NativeBridge && window.NativeBridge.updateTimerConfig) {
      window.NativeBridge.updateTimerConfig(
        settings.soundId,
        !!settings.sound,
        !!settings.haptics,
        settings.vibPower === 0.5 ? 0.5 : 1
      );
    }
  } catch (e) {}
}

function nativeStop() {
  try {
    if (window.NativeBridge && window.NativeBridge.stopTimer) window.NativeBridge.stopTimer();
  } catch (e) {}
}

function nativeConsumeAlarm() {
  try {
    return !!(window.NativeBridge && window.NativeBridge.consumeNativeAlarm && window.NativeBridge.consumeNativeAlarm());
  } catch (e) { return false; }
}

function recordHistory(minutes) {
  var k = todayStr();
  historyMap[k] = MonoCore.mergeHistoryRecord(historyMap, k, 1, minutes, null);
  MonoStore.setJSON(HISTK, historyMap);
}

function showQualityRow() {
  var row = $('#qualityRow');
  if (!row) return;
  var btns = $('#qualityBtns');
  if (btns && !btns.children.length) {
    btns.innerHTML = [1, 2, 3, 4, 5].map(function (n) {
      return '<button class="quality-btn" data-q="' + n + '">' + n + '</button>';
    }).join('');
    $$('.quality-btn', btns).forEach(function (b) {
      b.addEventListener('click', function () {
        var k = todayStr();
        historyMap[k] = MonoCore.mergeHistoryRecord(historyMap, k, 0, 0, parseInt(b.dataset.q, 10));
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

function dateKeyMinus(daysAgo) { return MonoCore.dateKeyMinus(daysAgo, Date.now()); }

function renderStats() {
  var goal = settings.goal || 8;
  var gl = $('#goalLine'), gf = $('#goalFill');
  if (gl) gl.textContent = 'цель дня: ' + stats.sessions + ' из ' + goal;
  if (gf) gf.style.width = Math.min(100, Math.round(stats.sessions / goal * 100)) + '%';
  var chart = $('#weekChart');
  if (chart) {
    var maxS = Math.max(goal, 1);
    var counts = [];
    for (var i = 6; i >= 0; i--) {
      var k = dateKeyMinus(i);
      var v = (historyMap[k] && historyMap[k].s) || 0;
      if (i === 0) v = Math.max(v, stats.sessions);
      counts.push(v);
      if (v > maxS) maxS = v;
    }
    var days = ['вс','пн','вт','ср','чт','пт','сб'];
    var html = '';
    for (var j = 6; j >= 0; j--) {
      var kk = dateKeyMinus(j);
      var pp = kk.split('-');
      var wd = days[new Date(+pp[0], +pp[1] - 1, +pp[2]).getDay()];
      var hpx = Math.max(4, Math.round((counts[6 - j] / maxS) * 64));
      html += '<div class="week-col' + (j === 0 ? ' today' : '') + '"><b>' + counts[6 - j] + '</b><i class="wb" style="height:' + hpx + 'px"></i><span>' + wd + '</span></div>';
    }
    chart.innerHTML = html;
  }
  var wt = $('#weekText');
  if (wt) {
    var ts = 0, tm = 0;
    for (var q = 6; q >= 0; q--) {
      var rec2 = historyMap[dateKeyMinus(q)];
      if (rec2) { ts += rec2.s || 0; tm += rec2.m || 0; }
    }
    var qs = [];
    for (var qq = 6; qq >= 0; qq--) {
      var rq = historyMap[dateKeyMinus(qq)];
      if (rq && rq.q) qs = qs.concat(rq.q);
    }
    var avgQ = qs.length ? (qs.reduce(function (a, b) { return a + b; }, 0) / qs.length).toFixed(1) : null;
    wt.textContent = '7 дней: ' + ts + ' сессий · ' + tm + ' мин' + (avgQ ? ' · оценка ' + avgQ : '');
  }
}

function stopTimer() {
  if (S.timer) { clearInterval(S.timer); S.timer = null; }
}
function clearAdvance() {
  if (advanceTimer) { clearTimeout(advanceTimer); advanceTimer = null; }
}

function start() {
  if (S.running) return;
  ensureAudio();
  if (stats.date !== todayStr()) {
    stats = { date: todayStr(), sessions: 0, minutes: 0 };
    saveStats();
  }
  if (S.finished) { S.finished = false; S.remain = S.total; }
  if (S.remain <= 0) S.remain = S.total;
  S.running = true;
  S.finished = false;
  lastMinuteMark = Math.floor(S.remain / 60000);
  lastSecMark = -1;
  S.endAt = Date.now() + S.remain;
  stopTimer();
  S.timer = setInterval(tick, 250);
  buzz('confirm');
  render();
  saveState();
  nativeStart();
  if (S.phase === 'focus') startAmbience();
  hideQualityRow();
}

function pause() {
  if (!S.running) return;
  S.remain = Math.max(0, S.endAt - Date.now());
  S.running = false;
  stopTimer();
  buzz('double');
  render();
  saveState();
  nativeStop();
  stopAmbience();
}

function reset() {
  stopTimer();
  clearAdvance();
  S.running = false;
  S.finished = false;
  S.remain = S.total;
  render();
  saveState();
  nativeStop();
  stopAmbience();
}

var lastMinuteMark = -1;
var lastSecMark = -1;
function tick() {
  if (document.hidden) return;
  S.remain = Math.max(0, S.endAt - Date.now());
  if (S.remain <= 0) { complete(); return; }
  var mins = Math.floor(S.remain / 60000);
  if (mins !== lastMinuteMark) {
    if (lastMinuteMark !== -1 && mins < lastMinuteMark) buzz('minute');
    lastMinuteMark = mins;
  }
  if (S.remain <= 3000) {
    var sec = Math.ceil(S.remain / 1000);
    if (sec !== lastSecMark) { lastSecMark = sec; buzz('last'); }
  } else lastSecMark = -1;
  render();
}

function complete() {
  stopTimer();
  var wasFocus = S.phase === 'focus';
  S.running = false;
  S.finished = true;
  S.remain = 0;
  render();

  if (wasFocus) {
    if (stats.date !== todayStr()) stats = { date: todayStr(), sessions: 0, minutes: 0 };
    cycle++;
    stats.sessions++;
    stats.minutes += Math.round(S.total / 60000);
    saveStats();
    saveCycle();
    recordHistory(Math.round(S.total / 60000));
    renderStats();
    render();
    showQualityRow();
    toast('Фокус завершён — время перерыва');
  } else {
    toast('Перерыв окончен — возвращаемся в фокус');
  }

  var nativeFired = nativeConsumeAlarm();
  nativeStop();
  stopAmbience();
  if (!nativeFired) {
    playAlarm();
    buzz('done');
  }
  confetti();

  saveState();
  clearAdvance();
  advanceTimer = setTimeout(function () {
    if (S.finished && !S.running) advance(settings.autoStart);
  }, 1100);
}

function nextPhase(completed) {
  return MonoCore.nextPhaseLogic(S.phase, cycle, settings.interval, completed);
}

function advance(auto) {
  clearAdvance();
  var next = nextPhase(true);
  setPhase(next);
  if (auto) start();
}

function setPhase(p) {
  clearAdvance();
  stopTimer();
  S.phase = p;
  S.total = msFor(p);
  S.remain = S.total;
  S.running = false;
  S.finished = false;
  render();
  saveState();
  nativeStop();
  stopAmbience();
  announce(PHASE[p].big.toLowerCase() + ' · ' + Math.round(msFor(p) / 60000) + ' мин');
}

var pendingPhase = null;
function requestPhase(p) {
  if (p === S.phase) return;
  if (S.running || (!S.finished && S.remain < S.total)) {
    pendingPhase = p;
    openDialog('Сменить режим?', 'Текущая сессия сбросится. Длительности в настройках останутся.', function () {
      var np = pendingPhase;
      pendingPhase = null;
      if (np) setPhase(np);
      buzz('tap');
    });
  } else {
    setPhase(p);
    buzz('tap');
  }
}

function openDialog(title, text, onOk, okLabel, isDanger) {
  var sc = $('#dialogScrim');
  if (!sc) { onOk(); return; }
  $('#dlgTitle').textContent = title;
  $('#dlgText').textContent = text;
  var ok = $('#dlgOk'), cancel = $('#dlgCancel');
  if (ok) {
    ok.textContent = okLabel || 'Сбросить';
    ok.classList.toggle('danger', isDanger !== false);
  }
  sc.hidden = false;
  requestAnimationFrame(function () { sc.classList.add('show'); });
  function close() {
    sc.classList.remove('show');
    setTimeout(function () { if (!sc.classList.contains('show')) sc.hidden = true; }, 220);
    ok.onclick = null; cancel.onclick = null; sc.onclick = null;
  }
  ok.onclick = function () { close(); onOk(); };
  cancel.onclick = close;
  sc.onclick = function (e) { if (e.target === sc) close(); };
}

function manualAdvance() {
  clearAdvance();
  stopTimer();
  var next = nextPhase(false);
  setPhase(next);
  buzz('warn');
  toast(next === 'focus' ? 'Пропуск — снова фокус' : 'Пропуск — перерыв');
}

/* ---------- audio ---------- */
var actx = null;
function ensureAudio() {
  try {
    if (!actx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) actx = new AC();
    }
    if (actx && actx.state === 'suspended') actx.resume();
  } catch (e) {}
}
function tone(freq, delay, dur, type, vol) {
  if (!actx) return;
  var t0 = actx.currentTime + delay;
  var o = actx.createOscillator();
  var g = actx.createGain();
  o.type = type || 'sine';
  o.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(actx.destination);
  o.start(t0); o.stop(t0 + dur + 0.05);
}
function playGameTone(kind, step) {
  if (!settings || !settings.sound) return;
  try {
    ensureAudio();
    if (!actx) return;
    var s = Math.max(0, Math.min(12, step || 0));
    if (kind === 'tap') tone(440 + s * 22, 0, 0.045, 'triangle', 0.05);
    else if (kind === 'good') { tone(523, 0, 0.08, 'sine', 0.07); tone(659, 0.05, 0.1, 'sine', 0.07); }
    else if (kind === 'bad') { tone(190, 0, 0.12, 'sawtooth', 0.05); tone(150, 0.08, 0.14, 'sawtooth', 0.04); }
    else if (kind === 'merge') { var f = 330 * Math.pow(1.09, s); tone(f, 0, 0.1, 'sine', 0.08); tone(f * 1.5, 0.04, 0.1, 'triangle', 0.04); }
    else if (kind === 'clear') { tone(523, 0, 0.09, 'triangle', 0.07); tone(659, 0.05, 0.09, 'triangle', 0.07); tone(784, 0.1, 0.14, 'sine', 0.08); }
    else if (kind === 'win') { tone(523, 0, 0.12, 'sine', 0.08); tone(659, 0.09, 0.12, 'sine', 0.08); tone(784, 0.18, 0.22, 'sine', 0.09); }
    else if (kind === 'record') { tone(523, 0, 0.1, 'triangle', 0.08); tone(659, 0.07, 0.1, 'triangle', 0.08); tone(784, 0.14, 0.12, 'triangle', 0.08); tone(1046, 0.22, 0.28, 'sine', 0.1); }
    else if (kind === 'over') { tone(330, 0, 0.14, 'sine', 0.06); tone(262, 0.11, 0.18, 'sine', 0.06); tone(196, 0.22, 0.26, 'sine', 0.06); }
  } catch (e) {}
}
function chirp(delay, f1, f2, dur, vol) {
  if (!actx) return;
  var t0 = actx.currentTime + delay;
  var o = actx.createOscillator();
  var g = actx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(f1, t0);
  o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol || 0.05, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(actx.destination);
  o.start(t0); o.stop(t0 + dur + 0.03);
}

function playSynth(id) {
  ensureAudio();
  if (!actx) return;
  id = id || 'chime';
  if (id === 'bell') {
    tone(880, 0, 1.9, 'sine', 0.13);
    tone(1760, 0, 1.1, 'sine', 0.05);
    tone(2640, 0, 0.6, 'sine', 0.02);
    tone(440, 0, 2.1, 'sine', 0.05);
  } else if (id === 'marimba') {
    var notes = [523.25, 659.25, 783.99, 1046.5];
    for (var i = 0; i < notes.length; i++) {
      tone(notes[i], i * 0.11, 0.34, 'triangle', 0.13);
      tone(notes[i] * 2, i * 0.11, 0.18, 'sine', 0.035);
    }
  } else if (id === 'digital') {
    var d = [0, 0.14, 0.38, 0.52];
    for (var j = 0; j < d.length; j++) tone(j % 2 ? 1174.66 : 880, d[j], 0.09, 'square', 0.055);
  } else if (id === 'gong') {
    tone(110, 0, 2.8, 'sine', 0.2);
    tone(164.81, 0, 2.3, 'sine', 0.1);
    tone(220, 0, 1.9, 'sine', 0.06);
    tone(111.6, 0, 2.8, 'sine', 0.05);
  } else if (id === 'birds') {
    chirp(0.02, 2300, 3300, 0.1, 0.05);
    chirp(0.16, 3200, 2200, 0.09, 0.04);
    chirp(0.48, 2500, 3500, 0.11, 0.05);
    chirp(0.63, 3300, 2400, 0.09, 0.04);
  } else {
    var soft = [523.25, 659.25, 783.99, 1046.5];
    for (var k = 0; k < soft.length; k++) tone(soft[k], k * 0.1, 0.42, 'triangle', 0.16);
  }
}

function nativeHasCustom() {
  try {
    return !!(window.NativeBridge && window.NativeBridge.hasCustomSound && window.NativeBridge.hasCustomSound());
  } catch (e) { return false; }
}

function playCustom() {
  try {
    if (window.NativeBridge && window.NativeBridge.playCustomSound) {
      window.NativeBridge.playCustomSound();
      return true;
    }
  } catch (e) {}
  return false;
}

function playSoundPreview(id) {
  var safeId = MonoCore.isValidSoundId(id) ? id : 'chime';
  try {
    if (window.NativeBridge && window.NativeBridge.playSound) {
      window.NativeBridge.playSound(safeId);
      return true;
    }
  } catch (e) {}
  if (safeId === 'custom') {
    if (nativeHasCustom() && playCustom()) return true;
    playSynth('chime');
    return true;
  }
  playSynth(safeId);
  return true;
}

function playAlarm(force) {
  if (!settings.sound && !force) return;
  playSoundPreview(settings.soundId);
}
function blip() {
  if (!settings.sound) return;
  ensureAudio();
  tone(940, 0, 0.07, 'sine', 0.07);
}

var HAPTIC = MonoCore.HAPTIC;
function nativeBuzz(p) {
  var csv = Array.isArray(p) ? p.join(',') : String(p);
  try {
    if (window.NativeBridge && window.NativeBridge.buzzPower) {
      window.NativeBridge.buzzPower(csv, settings.vibPower === 0.5 ? 0.5 : 1);
      return true;
    }
    if (window.NativeBridge && window.NativeBridge.buzz) {
      window.NativeBridge.buzz(csv);
      return true;
    }
  } catch (e) {}
  return false;
}
function buzz(name, force) {
  if (!settings.haptics && !force) return;
  var p = MonoCore.scalePattern(HAPTIC[name] || [0, 8], settings.vibPower);
  if (nativeBuzz(p)) return;
  if (navigator.vibrate) { try { navigator.vibrate(p); } catch (e) {} }
}
function haptic(p) {
  if (!settings.haptics) return;
  var pat = Array.isArray(p) ? p : [0, Math.max(4, Number(p) || 8)];
  if (nativeBuzz(MonoCore.scalePattern(pat, settings.vibPower))) return;
  if (navigator.vibrate) { try { navigator.vibrate(pat); } catch (e) {} }
}

/* ---------- ambience ---------- */
var ambNodes = null;
function startAmbience() {
  stopAmbience();
  if (!settings.sound || settings.ambience === 'off') return;
  ensureAudio();
  if (!actx) return;
  var sr = actx.sampleRate;
  var len = 6 * sr;
  var fade = Math.min(Math.floor(0.25 * sr), Math.floor(len / 4));
  var buf = actx.createBuffer(1, len, sr);
  var ch = buf.getChannelData(0);
  var total = len + fade;
  var raw = new Float32Array(total);
  if (settings.ambience === 'brown') {
    var last = 0;
    for (var i = 0; i < total; i++) {
      var white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      raw[i] = last * 3.5;
    }
  } else {
    for (var j = 0; j < total; j++) raw[j] = Math.random() * 2 - 1;
  }
  for (var m = 0; m < len; m++) ch[m] = raw[m];
  for (var f = 0; f < fade; f++) {
    var t = f / fade;
    var a = Math.cos(t * Math.PI * 0.5);
    var b = Math.sin(t * Math.PI * 0.5);
    ch[f] = raw[len + f] * a + raw[f] * b;
  }
  var src = actx.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  var filter = actx.createBiquadFilter();
  filter.type = settings.ambience === 'rain' ? 'bandpass' : 'lowpass';
  filter.frequency.value = settings.ambience === 'rain' ? 1600 : 420;
  filter.Q.value = 0.6;
  var gain = actx.createGain();
  gain.gain.value = 0.0001;
  gain.gain.linearRampToValueAtTime(settings.ambience === 'rain' ? 0.07 : 0.15, actx.currentTime + 0.9);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(actx.destination);
  src.start();
  ambNodes = { src: src, gain: gain };
}
function stopAmbience() {
  if (!ambNodes || !actx) { ambNodes = null; return; }
  var n = ambNodes;
  ambNodes = null;
  try {
    n.gain.gain.cancelScheduledValues(actx.currentTime);
    n.gain.gain.linearRampToValueAtTime(0.0001, actx.currentTime + 0.25);
    setTimeout(function () { try { n.src.stop(); } catch (e) {} }, 320);
  } catch (e) {}
}

/* ---------- toast ---------- */
var toastTimer = null;
function toast(msg) {
  var el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2400);
}

/* ---------- confetti ---------- */
var fx = $('#fx');
var fctx = null;
var fw = 0, fh = 0, dpr = 1;
var parts = [];
var raf = null;
function resizeFx() {
  dpr = Math.min(2, window.devicePixelRatio || 1);
  fw = window.innerWidth; fh = window.innerHeight;
  if (!fx) return;
  fx.width = Math.floor(fw * dpr);
  fx.height = Math.floor(fh * dpr);
  fx.style.width = fw + 'px';
  fx.style.height = fh + 'px';
  if (fctx) fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', function () {
  if (parts.length > 0) resizeFx();
});

function confetti() {
  if (!fx) return;
  if (!fctx) { try { fctx = fx.getContext('2d'); } catch (e) { fctx = null; } }
  if (!fctx) return;
  fx.hidden = false;
  resizeFx();
  var cs = getComputedStyle(html);
  var colors = [
    cs.getPropertyValue('--accent').trim() || '#95d600',
    cs.getPropertyValue('--strong').trim() || '#e9ecef',
    cs.getPropertyValue('--ok').trim() || '#2fa66a',
    cs.getPropertyValue('--danger').trim() || '#e06c75',
    '#ffe012'
  ];
  var cx = fw / 2, cy = fh * 0.36;
  for (var i = 0; i < 110; i++) {
    var a = Math.random() * Math.PI * 2;
    var sp = 2.5 + Math.random() * 8;
    parts.push({
      x: cx, y: cy,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 3.5,
      w: 4 + Math.random() * 7,
      h: 5 + Math.random() * 8,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 1
    });
  }
  if (!raf) raf = requestAnimationFrame(stepFx);
}
function stepFx() {
  if (!fctx) { raf = null; return; }
  fctx.clearRect(0, 0, fw, fh);
  var alive = false;
  for (var i = parts.length - 1; i >= 0; i--) {
    var p = parts[i];
    p.vy += 0.22;
    p.vx *= 0.992;
    p.x += p.vx;
    p.y += p.vy;
    p.rot += p.vr;
    p.life -= 0.009;
    if (p.life <= 0 || p.y > fh + 40) { parts.splice(i, 1); continue; }
    alive = true;
    fctx.save();
    fctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    fctx.translate(p.x, p.y);
    fctx.rotate(p.rot);
    fctx.fillStyle = p.color;
    fctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    fctx.restore();
  }
  if (alive) raf = requestAnimationFrame(stepFx);
  else {
    fctx.clearRect(0, 0, fw, fh);
    fx.width = 0;
    fx.height = 0;
    fx.hidden = true;
    raf = null;
  }
}

/* ---------- drag-to-set ring ---------- */
var drag = null;
function angleAt(e, rect) {
  var cx = rect.left + rect.width / 2;
  var cy = rect.top + rect.height / 2;
  var dx = e.clientX - cx;
  var dy = e.clientY - cy;
  var deg = Math.atan2(dx, -dy) * 180 / Math.PI;
  return (deg + 360) % 360;
}
function showBubble(e, minutes) {
  var rect = els.ring.getBoundingClientRect();
  els.bubble.textContent = minutes + ' мин';
  els.bubble.style.left = (e.clientX - rect.left) + 'px';
  els.bubble.style.top = (e.clientY - rect.top) + 'px';
  els.bubble.hidden = false;
}
var lastTick = 0;
els.ring.addEventListener('pointerdown', function (e) {
  if (S.running) return;
  e.preventDefault();
  var rect = els.ring.getBoundingClientRect();
  drag = {
    id: e.pointerId,
    rect: rect,
    last: angleAt(e, rect),
    acc: 0,
    min: Math.round(S.total / 60000),
    startMin: Math.round(S.total / 60000),
    moved: false,
  };
  try { els.ring.setPointerCapture(e.pointerId); } catch (err) {}
});
els.ring.addEventListener('pointermove', function (e) {
  if (!drag || e.pointerId !== drag.id) return;
  e.preventDefault();
  var a = angleAt(e, drag.rect);
  var d = a - drag.last;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  drag.last = a;
  drag.acc += d;
  var bounds = S.phase === 'focus' ? [5, 60] : S.phase === 'short' ? [1, 20] : [5, 40];
  var m = clamp(Math.round(drag.startMin + drag.acc / 6), bounds[0], bounds[1]);
  if (m !== drag.min) {
    if (!drag.moved) {
      drag.moved = true;
      clearAdvance();
      els.ring.classList.add('dragging');
      S.finished = false;
      S.remain = S.total;
      buzz('tick');
    }
    drag.min = m;
    S.total = m * 60000;
    S.remain = S.total;
    render();
    var now = performance.now();
    if (now - lastTick > 20) {
      lastTick = now;
      buzz(m % 5 === 0 ? 'soft' : 'tick');
    }
  }
  if (drag.moved) showBubble(e, m);
});
function endDrag(e) {
  if (!drag || (e && e.pointerId !== drag.id)) return;
  var mins = drag.min, changed = mins !== drag.startMin, moved = drag.moved;
  drag = null;
  els.ring.classList.remove('dragging');
  els.bubble.hidden = true;
  if (moved) {
    buzz(changed ? 'confirm' : 'soft');
    render();
    saveState();
  }
}
els.ring.addEventListener('pointerup', endDrag);
els.ring.addEventListener('pointercancel', endDrag);

/* ---------- theme ---------- */
var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
var MOON = 'M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.39 5.39 0 0 1-4.4 2.26 5.4 5.4 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z';
var SUN = 'M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.99 4.58a.996.996 0 0 0-1.41 0 .996.996 0 0 0 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41L5.99 4.58zm12.37 12.37a.996.996 0 0 0-1.41 0 .996.996 0 0 0 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0a.996.996 0 0 0 0-1.41l-1.06-1.06zm1.06-10.96a.996.996 0 0 0 0-1.41.996.996 0 0 0-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06zM7.05 18.36a.996.996 0 0 0 0-1.41.996.996 0 0 0-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06z';

var lastAppliedTheme = null;
var lastAppliedFlavor = null;
var themeSwitchRaf = 0;

function applyTheme(instant) {
  var sysDark = mq && mq.matches;
  var t = settings.theme === 'system' ? (sysDark ? 'dark' : 'light') : settings.theme;
  if (t !== 'dark' && t !== 'light') t = 'dark';
  var flavor = settings.flavor || 'original';
  var themeChanged = t !== lastAppliedTheme;
  var flavorChanged = flavor !== lastAppliedFlavor;
  if (instant && (themeChanged || flavorChanged)) {
    html.classList.add('theme-switching');
    if (themeSwitchRaf && window.cancelAnimationFrame) cancelAnimationFrame(themeSwitchRaf);
    themeSwitchRaf = requestAnimationFrame(function () {
      themeSwitchRaf = requestAnimationFrame(function () {
        themeSwitchRaf = 0;
        html.classList.remove('theme-switching');
      });
    });
  }
  if (themeChanged) {
    html.dataset.theme = t;
    html.style.colorScheme = t;
    if (els.themeIcon) els.themeIcon.setAttribute('d', t === 'dark' ? SUN : MOON);
    if (els.themeMeta) els.themeMeta.setAttribute('content', t === 'dark' ? '#13171f' : '#f5f5ef');
    try {
      if (window.NativeBridge && window.NativeBridge.setTheme) window.NativeBridge.setTheme(t);
    } catch (e) {}
    lastAppliedTheme = t;
  }
  if (flavorChanged) {
    html.dataset.flavor = flavor;
    lastAppliedFlavor = flavor;
  }
  syncThemeSeg();
  syncFlavorUI();
}
if (mq && mq.addEventListener) {
  mq.addEventListener('change', function () { if (settings.theme === 'system') applyTheme(true); });
}
$('#themeBtn').addEventListener('click', function () {
  var next = html.dataset.theme === 'dark' ? 'light' : 'dark';
  switchTheme(next);
});

function switchTheme(pref) {
  var resolved = pref === 'system' ? ((mq && mq.matches) ? 'dark' : 'light') : pref;
  if (resolved !== 'dark' && resolved !== 'light') resolved = 'dark';
  settings.theme = pref;
  saveSettings();
  var changed = resolved !== lastAppliedTheme;
  applyTheme(changed);
  if (changed) buzz('tap');
}

/* ---------- settings ---------- */
var sliderMap = [
  { range: '#focusRange', out: '#focusVal', key: 'focusMin', phase: 'focus' },
  { range: '#shortRange', out: '#shortVal', key: 'shortMin', phase: 'short' },
  { range: '#longRange', out: '#longVal', key: 'longMin', phase: 'long' }
];

function syncNotifUI() {
  var row = $('#notifRow');
  if (!row) return;
  var hasBridge = !!(window.NativeBridge && window.NativeBridge.hasNotifPermission);
  if (!hasBridge) { row.hidden = true; return; }
  var granted = true;
  try { granted = !!window.NativeBridge.hasNotifPermission(); } catch (e) { granted = true; }
  row.hidden = granted;
}
window.__refreshNotifUI = syncNotifUI;

function syncSettingsUI() {
  sliderMap.forEach(function (m) {
    var inp = $(m.range), out = $(m.out);
    if (inp) inp.value = settings[m.key];
    if (out) out.textContent = settings[m.key] + ' мин';
  });
  var iv = $('#intVal'); if (iv) iv.textContent = settings.interval;
  var gv = $('#goalVal'); if (gv) gv.textContent = settings.goal;
  var sw = { swAuto: 'autoStart', swSound: 'sound', swHaptic: 'haptics', swBreath: 'breathing' };
  Object.keys(sw).forEach(function (id) {
    var el = $('#' + id);
    if (el) el.checked = !!settings[sw[id]];
  });
  syncThemeSeg();
  syncVibSeg();
  syncAmbSeg();
  syncNotifUI();
  renderStats();
  syncFlavorUI();
  syncSoundUI();
  els.statSessions.textContent = stats.sessions;
  els.statMinutes.textContent = stats.minutes;
}

function syncVibSeg() {
  $$('#vibSeg [data-vib]').forEach(function (b) {
    b.classList.toggle('on', parseFloat(b.dataset.vib) === (settings.vibPower === 0.5 ? 0.5 : 1));
  });
}

function syncThemeSeg() {
  els.themeSegBtns.forEach(function (b) {
    b.classList.toggle('on', b.dataset.themeVal === settings.theme);
  });
}

var FLAVORS = [
  { id: 'original', name: 'original', dark: '#95d600', light: '#4e7000' },
  { id: 'ultra-white', name: 'ultra-white', dark: '#f0f1f3', light: '#5d626b' },
  { id: 'khaos', name: 'khaos', dark: '#ff8a00', light: '#a85700' },
  { id: 'mango', name: 'mango', dark: '#19bcd9', light: '#0b6d7f' },
  { id: 'vr46', name: 'vr46', dark: '#ffe012', light: '#7a6a00' },
  { id: 'ultra-black', name: 'ultra-black', dark: '#ce69d6', light: '#7d1f8a' }
];
var FLAVOR_MAP = {};
FLAVORS.forEach(function (f) { FLAVOR_MAP[f.id] = f; });

function buildFlavorRow() {
  var row = $('#flavorRow');
  if (!row) return;
  row.innerHTML = '';
  var isLight = html.dataset.theme === 'light';
  FLAVORS.forEach(function (f) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'flavor-dot';
    b.dataset.flavor = f.id;
    b.style.background = isLight ? f.light : f.dark;
    b.setAttribute('aria-label', f.name);
    b.title = f.name;
    b.addEventListener('click', function () {
      settings.flavor = f.id;
      saveSettings();
      applyTheme(true);
      haptic(6);
    });
    row.appendChild(b);
  });
}

function syncFlavorUI() {
  var isLight = html.dataset.theme === 'light';
  var cur = settings.flavor || 'original';
  $$('#flavorRow .flavor-dot').forEach(function (b) {
    var f = FLAVOR_MAP[b.dataset.flavor];
    if (f) b.style.background = isLight ? f.light : f.dark;
    b.classList.toggle('on', b.dataset.flavor === cur);
  });
  setText(els.flavorName, cur);
}

var SOUNDS = [
  { id: 'chime', name: 'Мягкий', icon: 'notif' },
  { id: 'bell', name: 'Колокольчик', icon: 'bell' },
  { id: 'marimba', name: 'Маримба', icon: 'piano' },
  { id: 'digital', name: 'Цифровой', icon: 'eq' },
  { id: 'gong', name: 'Гонг', icon: 'album' },
  { id: 'birds', name: 'Птицы', icon: 'eco' }
];

function buildSoundList() {
  var list = $('#soundList');
  if (!list) return;
  var h = '';
  SOUNDS.forEach(function (s) {
    h += '<button class="sound-row" data-sound="' + s.id + '">' +
      '<span class="s-ico">' + (ICONS[s.icon] || ICONS.music) + '</span>' +
      '<span class="s-name">' + s.name + '</span>' +
      '<span class="s-check">' + ICONS.check + '</span></button>';
  });
  h += '<button class="sound-row" data-sound="custom" id="customRow">' +
    '<span class="s-ico">' + ICONS.upload + '</span>' +
    '<span class="s-name">Свой звук<small id="customName">не загружен</small></span>' +
    '<span class="s-check">' + ICONS.check + '</span></button>';
  list.innerHTML = h;
  $$('.sound-row', list).forEach(function (row) {
    row.addEventListener('click', function () {
      var id = row.dataset.sound;
      haptic(5);
      if (id === 'custom') {
        if (nativeHasCustom()) {
          settings.soundId = 'custom';
          saveSettings();
          syncSoundUI();
          nativeUpdateConfig();
          if (!playSoundPreview('custom')) playSynth('chime');
        } else {
          pickSoundFile();
        }
        return;
      }
      settings.soundId = id;
      saveSettings();
      syncSoundUI();
      nativeUpdateConfig();
      playSoundPreview(id);
    });
  });
}

function syncSoundUI() {
  $$('#soundList .sound-row').forEach(function (r) {
    r.classList.toggle('on', r.dataset.sound === settings.soundId);
  });
  var cn = $('#customName');
  if (cn) {
    cn.textContent = nativeHasCustom()
      ? (settings.customName || 'загружен')
      : (settings.customName ? settings.customName + ' — файла нет' : 'не загружен');
  }
}

function pickSoundFile() {
  haptic(6);
  if (window.NativeBridge && window.NativeBridge.pickSound) {
    try { window.NativeBridge.pickSound(); return; } catch (e) {}
  }
  toast('Загрузка звука недоступна');
}

window.__soundPicked = function (name) {
  if (!name) { toast('Файл не выбран'); return; }
  settings.customName = name;
  settings.soundId = 'custom';
  settings.sound = true;
  saveSettings();
  nativeUpdateConfig();
  syncSettingsUI();
  toast('Звук «' + name + '» сохранён');
  setTimeout(function () { playAlarm(true); }, 150);
};

sliderMap.forEach(function (m) {
  var inp = $(m.range);
  if (!inp) return;
  inp.addEventListener('change', saveSettings);
  inp.addEventListener('input', function () {
    var v = parseInt(inp.value, 10);
    settings[m.key] = v;
    $(m.out).textContent = v + ' мин';
    saveSoon();
    if (S.phase === m.phase && !S.running) {
      S.total = msFor(S.phase);
      S.remain = S.total;
      S.finished = false;
      render();
    }
    saveState();
  });
});

$('#intMinus').addEventListener('click', function () {
  settings.interval = clamp(settings.interval - 1, 2, 8);
  saveSettings(); syncSettingsUI(); render(); saveState(); haptic(5);
});
$('#intPlus').addEventListener('click', function () {
  settings.interval = clamp(settings.interval + 1, 2, 8);
  saveSettings(); syncSettingsUI(); render(); saveState(); haptic(5);
});

$$('#vibSeg [data-vib]').forEach(function (b) {
  b.addEventListener('click', function () {
    settings.vibPower = parseFloat(b.dataset.vib);
    saveSettings();
    syncVibSeg();
    nativeUpdateConfig();
    buzz('confirm');
  });
});

var switchMap = { swAuto: 'autoStart', swSound: 'sound', swHaptic: 'haptics', swBreath: 'breathing' };
Object.keys(switchMap).forEach(function (id) {
  var el = $('#' + id);
  if (!el) return;
  el.addEventListener('change', function () {
    var key = switchMap[id];
    settings[key] = el.checked;
    saveSettings();
    if (key === 'sound') {
      if (!el.checked) stopAmbience();
      else if (S.running && S.phase === 'focus') startAmbience();
    }
    if (key === 'sound' || key === 'haptics') nativeUpdateConfig();
    render();
    haptic(5);
  });
});

$$('#themeSeg [data-theme-val]').forEach(function (b) {
  b.addEventListener('click', function () { switchTheme(b.dataset.themeVal); });
});

$('#pickSound').addEventListener('click', pickSoundFile);

$('#testHaptic').addEventListener('click', function () {
  buzz('confirm', true);
  setTimeout(function () { buzz('done', true); }, 380);
});

$('#exportStats').addEventListener('click', function () {
  var data = {
    app: 'Limodoro',
    exportedAt: todayStr(),
    settings: settings,
    stats: stats,
    cycle: cycle,
    history: historyMap,
    gameProgress: MonoStore.getJSON('pomo.v2.gameProgress') || {}
  };
  var text = JSON.stringify(data, null, 2);
  try {
    if (window.NativeBridge && window.NativeBridge.share) { window.NativeBridge.share(text); return; }
  } catch (e) {}
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(function () { toast('Статистика скопирована'); }, function () { toast('Не удалось скопировать'); });
    return;
  }
  toast('Экспорт недоступен');
});

var importBtn = $('#importStats'), importFile = $('#importFile');
if (importBtn && importFile) {
  importBtn.addEventListener('click', function () {
    importFile.value = '';
    importFile.click();
  });
  importFile.addEventListener('change', function () {
    var file = importFile.files && importFile.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var parsed = null;
      try { parsed = JSON.parse(String(reader.result || '')); } catch (e) { parsed = null; }
      var res = MonoCore.validateBackup(parsed);
      if (!res.ok) {
        toast('Некорректный файл резервной копии');
        return;
      }
      var days = Object.keys(res.history).length;
      var totalS = 0;
      Object.keys(res.history).forEach(function (k) { totalS += res.history[k].s || 0; });
      var gpCount = res.gameProgress ? Object.keys(res.gameProgress).length : 0;
      var gpNote = gpCount ? ' Игровой прогресс: ' + gpCount + ' ' + plural(gpCount, 'игра', 'игры', 'игр') + '.' : '';
      openDialog(
        'Импортировать копию?',
        'Будут заменены настройки и история (' + days + ' ' + plural(days, 'день', 'дня', 'дней') + ', ' + totalS + ' ' + plural(totalS, 'сессия', 'сессии', 'сессий') + ').' + gpNote,
        function () {
          settings = Object.assign({}, DEF, res.settings);
          historyMap = res.history;
          cycle = res.cycle;
          var tk = todayStr();
          if (res.stats.date === tk) {
            stats = { date: tk, sessions: res.stats.sessions, minutes: res.stats.minutes };
          } else {
            var todayRec = historyMap[tk];
            stats = { date: tk, sessions: (todayRec && todayRec.s) || 0, minutes: (todayRec && todayRec.m) || 0 };
          }
          saveSettings();
          saveStats();
          saveCycle();
          MonoStore.setJSON(HISTK, historyMap);
          if (res.gameProgress) {
            MonoStore.setJSON('pomo.v2.gameProgress', res.gameProgress);
            if (typeof refreshGamesProgressUI === 'function') refreshGamesProgressUI();
            if (typeof buildGameGrid === 'function') buildGameGrid();
          }
          if (!S.running) {
            S.total = msFor(S.phase);
            S.remain = S.total;
            S.finished = false;
            saveState();
          } else {
            nativeUpdateConfig();
          }
          applyTheme();
          syncSettingsUI();
          render();
          toast('Статистика восстановлена');
          buzz('confirm');
        },
        'Импортировать',
        false
      );
    };
    reader.onerror = function () { toast('Не удалось прочитать файл'); };
    reader.readAsText(file);
  });
}

$('#resetDefaults').addEventListener('click', function () {
  settings.focusMin = DEF.focusMin;
  settings.shortMin = DEF.shortMin;
  settings.longMin = DEF.longMin;
  settings.interval = DEF.interval;
  settings.autoStart = DEF.autoStart;
  saveSettings();
  if (!S.running) {
    S.total = msFor(S.phase);
    S.remain = S.total;
    S.finished = false;
  }
  syncSettingsUI();
  render();
  saveState();
  toast('Базовые: фокус ' + DEF.focusMin + ' · перерыв ' + DEF.shortMin + ' · отдых ' + DEF.longMin + ' · каждые ' + DEF.interval);
  buzz('confirm');
});

$('#resetStats').addEventListener('click', function () {
  openDialog(
    'Сбросить прогресс?',
    'Обнулятся сегодняшние сессии, цикл и столбец за сегодня. Прошлые дни останутся.',
    function () {
      cycle = 0;
      stats = { date: todayStr(), sessions: 0, minutes: 0 };
      delete historyMap[todayStr()];
      saveCycle();
      saveStats();
      MonoStore.setJSON(HISTK, historyMap);
      hideQualityRow();
      syncSettingsUI();
      render();
      toast('Прогресс сброшен');
      haptic(10);
    }
  );
});

var scrim = $('#scrim');
var sheet = $('#settingsSheet');
function openSettings() {
  syncSettingsUI();
  scrim.hidden = false;
  sheet.setAttribute('aria-hidden', 'false');
  requestAnimationFrame(function () {
    scrim.classList.add('show');
    sheet.classList.add('open');
  });
  haptic(6);
}
function closeSettings() {
  saveSettings();
  scrim.classList.remove('show');
  sheet.classList.remove('open');
  sheet.setAttribute('aria-hidden', 'true');
  setTimeout(function () { if (!sheet.classList.contains('open')) scrim.hidden = true; }, 320);
}

var sheetDrag = null;
function sheetDown(e) {
  if (!sheet.classList.contains('open')) return;
  if (e.target && e.target.closest && e.target.closest('button, a, input, label, select')) return;
  sheetDrag = { id: e.pointerId, y: e.clientY, t: performance.now(), dy: 0 };
  sheet.classList.add('dragging');
  try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
}
function sheetMove(e) {
  if (!sheetDrag || e.pointerId !== sheetDrag.id) return;
  e.preventDefault();
  var dy = Math.max(0, e.clientY - sheetDrag.y);
  sheetDrag.dy = dy;
  sheet.style.transform = 'translateY(' + dy + 'px)';
  scrim.style.opacity = String(Math.max(0, 1 - dy / 440));
}
function sheetUp(e) {
  if (!sheetDrag || (e && e.pointerId !== sheetDrag.id)) return;
  var dy = sheetDrag.dy || 0;
  var dt = Math.max(1, performance.now() - sheetDrag.t);
  var v = dy / dt;
  sheetDrag = null;
  sheet.classList.remove('dragging');
  sheet.style.transform = '';
  scrim.style.opacity = '';
  if (dy > 110 || v > 0.55) closeSettings();
}
$$('.handle, .sheet-head').forEach(function (el) {
  el.addEventListener('pointerdown', sheetDown);
  el.addEventListener('pointermove', sheetMove, { passive: false });
  el.addEventListener('pointerup', sheetUp);
  el.addEventListener('pointercancel', sheetUp);
});
$('#settingsBtn').addEventListener('click', openSettings);
$('#closeSettings').addEventListener('click', closeSettings);
scrim.addEventListener('click', closeSettings);

/* ---------- main controls ---------- */
$('#mainBtn').addEventListener('click', function () {
  if (S.finished) {
    clearAdvance();
    advance(true);
    return;
  }
  if (S.running) pause(); else start();
});
$('#resetBtn').addEventListener('click', function () { reset(); buzz('soft'); });
$('#skipBtn').addEventListener('click', manualAdvance);

$$('#modes .seg').forEach(function (b) {
  b.addEventListener('click', function () { requestPhase(b.dataset.phase); });
});

document.addEventListener('visibilitychange', function () {
  if (document.hidden) {
    if (S.running) stopTimer();
    saveState();
    saveSettings();
  } else if (S.running && !S.timer) {
    S.timer = setInterval(tick, 250);
    tick();
  }
});
window.addEventListener('pagehide', function () { saveSettings(); saveState(); });
window.addEventListener('beforeunload', function () { saveSettings(); saveState(); });

/* ---------- restore ---------- */
function restoreState() {
  var st = readJSON(STATEK);
  var out = MonoCore.computeRestoreOutcome(st, Date.now(), st && PHASE[st.phase] ? msFor(st.phase) : msFor('focus'));
  if (out.status === 'none') return;
  S.phase = out.phase;
  S.total = out.total;
  S.running = false;
  S.finished = false;

  if (out.status === 'running') {
    S.remain = out.remain;
    S.running = true;
    S.endAt = Date.now() + out.remain;
    S.timer = setInterval(tick, 250);
    nativeStart();
  } else if (out.status === 'completed') {
    S.remain = 0;
    S.finished = true;
    if (S.phase === 'focus') {
      if (stats.date !== todayStr()) stats = { date: todayStr(), sessions: 0, minutes: 0 };
      cycle++;
      stats.sessions++;
      stats.minutes += out.addedMinutes;
      saveStats();
      saveCycle();
      recordHistory(out.addedMinutes);
      renderStats();
      showQualityRow();
    }
    saveState();
    nativeConsumeAlarm();
    toast('Таймер завершился, пока приложение было закрыто');
    clearAdvance();
    advanceTimer = setTimeout(function () {
      if (S.finished && !S.running) advance(settings.autoStart);
    }, 1800);
  } else if (out.status === 'finished') {
    S.remain = 0;
    S.finished = true;
    clearAdvance();
    advanceTimer = setTimeout(function () {
      if (S.finished && !S.running) advance(settings.autoStart);
    }, 1400);
  } else {
    S.remain = out.remain;
  }
}

var GAME_PACKS = ['pack-arcade.js', 'pack-puzzle.js', 'pack-board.js', 'pack-cards.js', 'pack-brain.js'];
var gamesInitialized = false;
var gamesLoading = false;
var gamesPacksLoaded = false;
var gamesCallbacks = [];
function finishGamesInit() {
  if (!gamesInitialized && typeof buildGameGrid === 'function') {
    if (typeof initGameFilters === 'function') initGameFilters();
    buildGameGrid();
    gamesInitialized = true;
  }
  while (gamesCallbacks.length) {
    var fn = gamesCallbacks.shift();
    try { fn(); } catch (e) {}
  }
}
function ensureGamesLoaded(cb) {
  if (typeof cb === 'function') gamesCallbacks.push(cb);
  if (typeof buildGameGrid === 'function' && (gamesPacksLoaded || (typeof GAME_DEFS !== 'undefined' && GAME_DEFS.length >= 180))) {
    finishGamesInit();
    return;
  }
  if (gamesLoading) return;
  gamesLoading = true;
  var grid = $('#gameGrid');
  if (grid && !grid.children.length) {
    grid.innerHTML = '<p class="games-loading">Загрузка игр…</p>';
  }
  function loadPacks() {
    var rem = GAME_PACKS.length;
    if (!rem) {
      gamesPacksLoaded = true;
      gamesLoading = false;
      finishGamesInit();
      return;
    }
    var done = function () {
      rem--;
      if (rem <= 0) {
        gamesPacksLoaded = true;
        gamesLoading = false;
        finishGamesInit();
      }
    };
    for (var i = 0; i < GAME_PACKS.length; i++) {
      var p = document.createElement('script');
      p.src = GAME_PACKS[i];
      p.async = true;
      p.onload = done;
      p.onerror = done;
      document.body.appendChild(p);
    }
  }
  if (typeof buildGameGrid === 'function') {
    loadPacks();
    return;
  }
  var sc = document.createElement('script');
  sc.src = 'games.js';
  sc.async = true;
  sc.onload = function () {
    loadPacks();
  };
  sc.onerror = function () {
    gamesLoading = false;
    gamesCallbacks.length = 0;
    if (grid) grid.innerHTML = '<p class="games-loading">Не удалось загрузить игры</p>';
  };
  document.body.appendChild(sc);
}

var currentTab = 'timer';
function setTab(name) {
  if (name === currentTab) return;
  currentTab = name;
  var tv = $('#main'), gv = $('#viewGames'), nt = $('#navTimer'), ng = $('#navGames');
  var showTimer = name === 'timer';
  if (tv) tv.hidden = !showTimer;
  if (gv) gv.hidden = showTimer;
  var dock = $('#dock');
  if (dock) dock.hidden = !showTimer;
  if (nt) { nt.classList.toggle('on', showTimer); if (showTimer) nt.setAttribute('aria-current', 'page'); else nt.removeAttribute('aria-current'); }
  if (ng) { ng.classList.toggle('on', !showTimer); if (!showTimer) ng.setAttribute('aria-current', 'page'); else ng.removeAttribute('aria-current'); }
  if (showTimer) { measureRing(); positionThumb(); }
  else ensureGamesLoaded();
  haptic(6);
}

var OB_KEY = 'pomo.v2.onboarded';
var OB_STEPS = [
  { logo: true, icon: 'timer', title: 'Limodoro', text: 'Помодоро: фокус, короткий перерыв и длинный отдых после четырёх сессий. Всё считается само.' },
  { icon: 'touch', title: 'Длительность', text: 'Тяни точку по кольцу — минуты видны по отсечкам. Точные значения меняются в настройках.' },
  { icon: 'grid', title: 'Игры', text: 'Во вкладке «Игры» 180 офлайн мини-игр для перерыва. Таймер сам встанет на паузу, пока играешь.' },
  { icon: 'bell', title: 'Фоновый режим', text: 'Таймер работает и с погашенным экраном: уведомление и сигнал в конце этапа.' }
];
var obIndex = 0;
function renderOnboarding() {
  var st = OB_STEPS[obIndex];
  var art = $('#obArt');
  if (art) art.innerHTML = st.logo
    ? '<img class="ob-logo" src="logo.png" alt="Limodoro" width="120" height="120">'
    : (ICONS[st.icon] || '');
  var t = $('#obTitle'); if (t) t.textContent = st.title;
  var p = $('#obText'); if (p) p.textContent = st.text;
  var dots = '';
  for (var i = 0; i < OB_STEPS.length; i++) dots += '<i class="' + (i === obIndex ? 'on' : '') + '"></i>';
  var d = $('#obDots'); if (d) d.innerHTML = dots;
  var n = $('#obNext'); if (n) n.textContent = obIndex >= OB_STEPS.length - 1 ? 'Начать' : 'Далее';
}
function openOnboarding() {
  var el = $('#onboard');
  if (!el) return;
  obIndex = 0;
  renderOnboarding();
  el.hidden = false;
}
function closeOnboarding() {
  var el = $('#onboard');
  if (el) el.hidden = true;
  MonoStore.set(OB_KEY, '1');
}
function initOnboarding() {
  var next = $('#obNext'), skip = $('#obSkip');
  if (next) next.addEventListener('click', function () {
    if (obIndex >= OB_STEPS.length - 1) { closeOnboarding(); buzz('confirm'); return; }
    obIndex++; renderOnboarding(); buzz('tap');
  });
  if (skip) skip.addEventListener('click', function () { closeOnboarding(); buzz('tap'); });
  var replay = $('#replayOnboarding');
  if (replay) replay.addEventListener('click', function () {
    closeSettings();
    setTimeout(openOnboarding, 260);
  });
  var seen = MonoStore.get(OB_KEY);
  if (!seen) openOnboarding();
}
window.__back = function () {
  var obEl = $('#onboard');
  if (obEl && !obEl.hidden) { closeOnboarding(); return true; }
  var isc = $('#infoScrim');
  if (isc && !isc.hidden) { if (typeof closeInfo === 'function') closeInfo(); else isc.hidden = true; return true; }
  var dlg = $('#dialogScrim');
  if (dlg && !dlg.hidden) { var c = $('#dlgCancel'); if (c) c.click(); return true; }
  var sb = $('#scoreboardScrim');
  if (sb && !sb.hidden) { if (typeof closeScoreboard === 'function') closeScoreboard(); else sb.hidden = true; return true; }
  if (typeof currentGame !== 'undefined' && currentGame && typeof closeGame === 'function') { closeGame(); return true; }
  if (sheet && (sheet.classList.contains('open') || sheet.getAttribute('aria-hidden') === 'false')) { closeSettings(); return true; }
  if (currentTab === 'games') { setTab('timer'); return true; }
  return false;
};

var giBtn = $('#gameInfo');
if (giBtn) giBtn.addEventListener('click', function () {
  if (typeof currentGame !== 'undefined' && currentGame && typeof showGameInfo === 'function') {
    showGameInfo(currentGame);
  }
});

function syncAmbSeg() {
  $$('#ambSeg [data-amb]').forEach(function (b) {
    b.classList.toggle('on', b.dataset.amb === (settings.ambience || 'off'));
  });
}

var gmBtn = $('#goalMinus'), gpBtn = $('#goalPlus');
if (gmBtn) gmBtn.addEventListener('click', function () {
  settings.goal = clamp((settings.goal || 8) - 1, 1, 16);
  saveSettings(); syncSettingsUI(); haptic(5);
});
if (gpBtn) gpBtn.addEventListener('click', function () {
  settings.goal = clamp((settings.goal || 8) + 1, 1, 16);
  saveSettings(); syncSettingsUI(); haptic(5);
});

$$('#ambSeg [data-amb]').forEach(function (b) {
  b.addEventListener('click', function () {
    settings.ambience = b.dataset.amb;
    saveSettings();
    syncAmbSeg();
    if (S.running && S.phase === 'focus' && settings.sound) startAmbience();
    else stopAmbience();
    buzz('tap');
  });
});

var notifAllowBtn = $('#notifAllow');
if (notifAllowBtn) {
  notifAllowBtn.addEventListener('click', function () {
    try {
      if (window.NativeBridge && window.NativeBridge.requestNotifPermission) {
        window.NativeBridge.requestNotifPermission();
      }
    } catch (e) {}
    buzz('tap');
  });
}
