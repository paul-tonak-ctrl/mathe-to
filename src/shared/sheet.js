/* mathe-to · gemeinsame Blatt-Werkzeuge für alle Themenseiten: Verkleinern auf schmalen Bildschirmen, PDF */
var MTS = (function () {
'use strict';
const $ = id => document.getElementById(id);

/* Schmale Bildschirme: Blatt in voller Größe setzen und nur optisch verkleinern (transform statt zoom).
   So bleibt das Layout identisch mit Desktop und PDF; Handy-Browser vergrößern keine winzigen Schriften
   (Mindestschriftgröße) und runden Karos/Bruchstriche nicht auf halbe Pixel. */
function fitPages(wrapId, pagesId) {
  const wrap = $(wrapId), pg = $(pagesId);
  function fit() {
    const w = wrap.clientWidth, pw = 210 * 96 / 25.4, z = Math.min(1, (w - 4) / pw);
    if (z < 1) { pg.style.width = (w / z) + 'px'; pg.style.transform = 'scale(' + z + ')'; const h = Math.ceil(pg.offsetHeight * z) + 'px'; if (wrap.style.height !== h) wrap.style.height = h; }
    else { pg.style.width = ''; pg.style.transform = ''; wrap.style.height = ''; }
  }
  const obs = new ResizeObserver(() => requestAnimationFrame(fit)); obs.observe(wrap); obs.observe(pg);
  return fit;
}

/* PDF: Bibliotheken erst beim ersten Klick laden (Seite bleibt schnell) */
const loadJS = src => new Promise((ok, no) => { const e = document.createElement('script'); e.src = src; e.onload = ok; e.onerror = () => no(new Error(src)); document.head.appendChild(e); });
let fontCSS = null;
async function fontEmbed(base) {
  if (fontCSS) return fontCSS;
  const css = await (await fetch(base + 'katex/katex.min.css')).text();
  const faces = css.match(/@font-face\{[^}]*\}/g) || [];
  const out = [];
  for (const f of faces) {
    const m = /url\((fonts\/[^)]+\.woff2)\)/.exec(f); if (!m) continue;
    const buf = await (await fetch(base + 'katex/' + m[1])).arrayBuffer(); let bin = ''; const u = new Uint8Array(buf);
    for (let i = 0; i < u.length; i += 8192) bin += String.fromCharCode.apply(null, u.subarray(i, i + 8192));
    out.push(f.replace(/src:[^;}]*/, 'src:url(data:font/woff2;base64,' + btoa(bin) + ') format("woff2")'));
  }
  return fontCSS = out.join('\n');
}
/* html: innerHTML der Blätter; mode 'A' Aufgaben / 'L' Lösung; progress(i, n) für die Anzeige */
async function makePDF(base, html, mode, title, progress) {
  if (!window.htmlToImage) await loadJS(base + 'lib/html-to-image.js');
  if (!window.PDFLib) await loadJS(base + 'lib/pdf-lib.min.js');
  const stage = document.createElement('div'); stage.className = mode === 'L' ? 'show-lsg' : ''; stage.style.cssText = 'position:fixed;left:-12000px;top:0'; stage.innerHTML = html; document.body.appendChild(stage);
  try {
    const fe = await fontEmbed(base); const doc = await PDFLib.PDFDocument.create();
    doc.setTitle(title); doc.setAuthor('mathe-to');
    const pgs = [...stage.querySelectorAll('.pg')];
    for (let i = 0; i < pgs.length; i++) {
      if (progress) progress(i, pgs.length);
      const url = await htmlToImage.toJpeg(pgs[i], { pixelRatio: 3, quality: .9, backgroundColor: '#ffffff', fontEmbedCSS: fe, cacheBust: false });
      const bin = atob(url.split(',')[1]), u8 = new Uint8Array(bin.length); for (let k = 0; k < bin.length; k++) u8[k] = bin.charCodeAt(k);
      const img = await doc.embedJpg(u8);
      const p = doc.addPage([595.28, 841.89]); p.drawImage(img, { x: 0, y: 0, width: 595.28, height: 841.89 });
    }
    return await doc.save();
  } finally { stage.remove(); }
}
/* Druckdatei (nur für die claude.ai-Vorschau ohne echtes PDF) */
function sheetDoc(base, html, mode, title) {
  return `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>${title}</title><link rel="stylesheet" href="${base}katex/katex.min.css"><style>${$('sheetcss').textContent} body{margin:0;background:#888}@media screen{.pg{margin:10px auto}}</style></head><body><div class="${mode === 'L' ? 'show-lsg' : ''}">${html}</div><script>addEventListener('load',function(){setTimeout(function(){print()},600)})<\/script></body></html>`;
}

return { fitPages, makePDF, sheetDoc };
})();
