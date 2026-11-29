/* Smoke-Test im Browser: spielt ein paar hundert Frames und meldet Fehler.
   Start:  node tools\smoke-check.mjs    */
import { readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const html = readFileSync(new URL('index.html', root), 'utf8');
const runner = `
<script>
window.addEventListener('error', function (e) { console.log('FEHLER ' + e.message + ' in Zeile ' + e.lineno); });
setTimeout(function () {
  document.getElementById('start').click();
  var st = '';
  for (var i = 0; i < 4000; i++) {
    paddle.mode = 'pointer';
    paddle.target = Math.max(paddle.w / 2, Math.min(GRID.W - paddle.w / 2, ball.x + ball.vx * 0.06));
    if (game.state === 'ready' && ball.stuck) launch();
    update(1 / 60);
    render();
    st = game.state;
  }
  console.log('RAUCH ' + JSON.stringify({
    state: st, level: game.level, score: game.score, leben: game.lives,
    uebrig: game.left, geraucht: game.popped, teile: parts.length, kollapsWarteschlange: pending.length,
  }));
}, 400);
</script>`;
const f = '_smoke.html';
writeFileSync(new URL(f, root), html.replace('</body>', runner + '</body>'));

const chrome = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const page = 'file:///' + fileURLToPath(new URL(f, root)).replace(/\\/g, '/');
const r = spawnSync(chrome, ['--headless=new', '--disable-gpu', '--enable-logging=stderr', '--v=0',
  '--user-data-dir=' + process.env.TEMP + '\\smoke', '--window-size=1000,760',
  '--virtual-time-budget=6000', '--dump-dom', page],
  { encoding: 'utf8', maxBuffer: 1 << 26, timeout: 120000 });
const out = String(r.stderr || '').split(/\r?\n/).filter(l => /RAUCH |FEHLER |Uncaught/.test(l)).map(l => l.replace(/",? source:.*$/, ''));
out.forEach(l => console.log(l.replace(/^.*?(RAUCH|FEHLER|Uncaught)/, '$1')));
if (!out.length) console.log('keine Ausgabe — Chrome meldete nichts');
console.log(out.some(l => /FEHLER|Uncaught/.test(l)) ? ' smoke-check FEHLGESCHLAGEN' : ' smoke-check OK');
