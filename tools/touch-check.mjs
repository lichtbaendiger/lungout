/* Prüft, ob die Touch-Regeln (Bildschirmknöpfe, Drehhinweis) auf einem
   simulierten Touchgerät greifen. Start: node tools\_check_touch.mjs */
import { readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const html = readFileSync(new URL('index.html', root), 'utf8');
const probe = `<script>
setTimeout(function () {
  var stage = document.querySelector('.stage').getBoundingClientRect();
  var b = document.querySelector('.touchbtns').getBoundingClientRect();
  var hint = getComputedStyle(document.querySelector('.hint')).display;
  console.log('MQ ' + JSON.stringify({
    hoverNone: matchMedia('(hover: none)').matches,
    pointerCoarse: matchMedia('(pointer: coarse)').matches,
    TOUCH: (typeof TOUCH !== 'undefined') ? TOUCH : 'nicht definiert',
    touchKnepfe: getComputedStyle(document.querySelector('.touchbtns')).display,
    knopfeErreichbar: b.height > 30 && b.bottom <= stage.bottom + 60,
    kbdHinweise: getComputedStyle(document.querySelector('.kbdhint')).display,
    drehHinweis: hint,
  }));
}, 400);
</script>`;
const f = '_touch.html';
writeFileSync(new URL(f, root), html.replace('</body>', probe + '</body>'));

const chrome = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const page = 'file:///' + fileURLToPath(new URL(f, root)).replace(/\\/g, '/');
for (const args of [
  ['ohne Touch-Emulation', ['--window-size=390,844']],
  ['mit Touch-Emulation', ['--window-size=390,844', '--touch-events=enabled',
    '--blink-settings=primaryPointerType=1,availablePointerTypes=1,primaryHoverType=1,availableHoverTypes=1']],
]) {
  const r = spawnSync(chrome, ['--headless=new', '--disable-gpu', '--enable-logging=stderr', '--v=0',
    '--user-data-dir=' + process.env.TEMP + '\\touch-' + args[0].split(' ')[0],
    '--virtual-time-budget=2000', '--dump-dom'].concat(args[1]).concat([page]),
    { encoding: 'utf8', maxBuffer: 1 << 26, timeout: 60000 });
  const line = String(r.stderr || '').split(/\r?\n/).find(l => l.includes('MQ {'));
  console.log('=== ' + args[0]);
  console.log('   ' + (line ? line.replace(/^.*?(MQ \{)/, '$1').replace(/",? source:.*$/, '') : 'keine Ausgabe'));
}
