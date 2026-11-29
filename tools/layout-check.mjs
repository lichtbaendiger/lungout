/* Prüft Handy-Layouts: bettet eine Sonde-Kopie von index.html in einen iframe
   echter Gerätebreite ein (Headless-Chrome erzwingt sonst min. 500 px Fenstersize).
   Start:  node tools\_check_mobile.mjs    */
import { readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const html = readFileSync(new URL('index.html', root), 'utf8');

const probe = `
<script>
function mess(art) {
  var stage = document.querySelector('.stage').getBoundingClientRect();
  var btn = document.getElementById('start');
  var b = btn ? btn.getBoundingClientRect() : null;
  var subs = Array.prototype.filter.call(document.querySelectorAll('.card .sub'), function (e) { return getComputedStyle(e).display !== 'none'; });
  var sub = subs[0];
  return {
    art: art,
    knopf: b ? Math.round(b.width) + 'x' + Math.round(b.height) : 'KEINER',
    knopfInBuehne: b ? (b.top >= stage.top - 1 && b.bottom <= stage.bottom + 1 && b.height >= 40) : false,
    uberschneidetStatistik: b ? Array.prototype.some.call(document.querySelectorAll('.stats, .card .sub'), function (e) {
      var r = e.getBoundingClientRect();
      return r.width > 0 && b.bottom > r.top + 2 && b.top < r.bottom - 2 && b.right > r.left + 2 && b.left < r.right - 2;
    }) : false,
    textVariante: sub ? sub.className.replace('sub ', '') + ' ' + getComputedStyle(sub).fontSize : 'keiner',
    textQuilltUeber: sub ? (sub.scrollHeight > sub.clientHeight + 2) : false,
  };
}
setTimeout(function () {
  console.log('PROBE ' + JSON.stringify({ viewport: innerWidth + 'x' + innerHeight,
    buhne: (function () { var s = document.querySelector('.stage').getBoundingClientRect(); return Math.round(s.width) + 'x' + Math.round(s.height); })(),
    SeiteScrollbar: document.documentElement.scrollHeight > innerHeight + 2,
    touchKnepfe: (function () {
      var e = document.querySelector('.touchbtns'), r = e.getBoundingClientRect();
      return getComputedStyle(e).display + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) +
        ' y=' + Math.round(r.top) + '..' + Math.round(r.bottom) +
        ' imViewport=' + (r.height > 30 ? (r.bottom <= innerHeight - 1 && r.top >= 0) : 'keine');
    })(),
    drehHinweis: getComputedStyle(document.querySelector('.hint')).display }));
  ['menu', 'clear', 'over', 'win'].forEach(function (art) {
    game.popped = 431; game.score = 24150;
    showOverlay(art);
    console.log('PROBE ' + JSON.stringify(mess(art)));
  });
  showOverlay('menu');
${process.argv[2] === 'fotos' ? '' : `  var btn = document.getElementById('start');
  if (btn) btn.click();
  setTimeout(function () {
    console.log('PROBE nach KLICK state=' + game.state + ' overlayVersteckt=' + overlay.hidden);
  }, 200);`}
}, 500);
</script>`;
const probeFile = '_probe.html';
writeFileSync(new URL(probeFile, root), html.replace('</body>', probe + '</body>'));

const chrome = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const TOUCH = process.argv[2] === 'touch'
  ? ['--touch-events=enabled', '--blink-settings=primaryPointerType=1,availablePointerTypes=1,primaryHoverType=1,availableHoverTypes=1']
  : [];
const frames = [
  ['iphone-se-hoch', 375, 667],
  ['pixel-hoch', 412, 846],
  ['fb-in-app-klein', 320, 560],
  ['handy-quer', 846, 390],
  ['desktop-1100x900', 1076, 876],
  ['desktop-kurz', 1256, 696],
];

for (const [name, fw, fh] of frames) {
  const frameFile = '_frame_' + name + '.html';
  writeFileSync(new URL(frameFile, root), `<!doctype html><html lang="de"><head><meta charset="utf-8">
<style>body{margin:0;background:#222}iframe{display:block;border:1px solid #777;background:#000}</style>
</head><body><iframe src="${probeFile}" width="${fw}" height="${fh}"></iframe></body></html>`);

  const shot = fileURLToPath(new URL('_check_' + name + '.png', root));
  const page = 'file:///' + fileURLToPath(new URL(frameFile, root)).replace(/\\/g, '/');
  const r = spawnSync(chrome, ['--headless=new', '--disable-gpu', '--enable-logging=stderr', '--v=0',
    '--user-data-dir=' + process.env.TEMP + '\\probe-' + name,
    '--window-size=' + (fw + 24) + ',' + (fh + 24),
    '--hide-scrollbars', '--virtual-time-budget=2200', '--screenshot=' + shot].concat(TOUCH).concat([page]),
    { encoding: 'utf8', maxBuffer: 1 << 26, timeout: 60000 });

  const lines = String(r.stderr || '').split(/\r?\n/)
    .filter(l => /PROBE\d?[ {"]/.test(l) && !l.includes('console.log'))
    .map(l => l.replace(/^.*?(PROBE)/, '$1').replace(/",? source:.*$/, ''));
  console.log('=== ' + name + '  (' + fw + 'x' + fh + ')');
  lines.forEach(l => console.log('   ' + l));
  if (!lines.length) console.log('   KEINE MESSWERT' + (r.error ? ' — ' + r.error.message : ''));
}
console.log('Screenshots: _check_<name>.png');
