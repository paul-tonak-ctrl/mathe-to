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

/* PDF ohne Bibliotheken: Jede Seite wird als SVG mit eingebettetem HTML gezeichnet, als JPEG gespeichert und in ein
   einfaches PDF gesetzt. Das Stylesheet der Seite wird als Ganzes mitgegeben – nicht die berechneten Stile jedes
   einzelnen Elements (das waren 18 MB je Seite und dauerte Sekunden). */
const PW = 794, PH = 1123, SCALE = 3;                       // A4 in CSS-Pixeln; 3 = 288 dpi
const fontData = {};                                        // schon eingebettete Schriften (Adresse -> data:-URL)
const dataURL = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(blob); });
/* alle Regeln der Seite, dazu nur die Schriften, die auf dem Blatt wirklich vorkommen */
async function pageCSS() {
  const clean = s => s.replace(/["']/g, '').toLowerCase(), weight = w => w === 'bold' ? '700' : w === 'normal' ? '400' : w;
  const key = f => [clean(f.family), weight(f.weight), f.style].join('|');
  const used = new Set([...document.fonts].filter(f => f.status === 'loaded').map(key));
  const css = [], faces = [];
  for (const sh of document.styleSheets) for (const r of sh.cssRules) {
    if (r.type !== CSSRule.FONT_FACE_RULE) { css.push(r.cssText); continue; }
    const g = n => r.style.getPropertyValue(n), m = /url\(["']?([^"')]+\.woff2)["']?\)/.exec(g('src'));
    if (m && used.has(key({ family: g('font-family'), weight: g('font-weight') || '400', style: g('font-style') || 'normal' })))
      faces.push({ url: new URL(m[1], sh.href || location.href).href, head: 'font-family:' + g('font-family') + ';font-weight:' + (g('font-weight') || 400) + ';font-style:' + (g('font-style') || 'normal') });
  }
  const ff = await Promise.all(faces.map(async f => {
    if (!fontData[f.url]) { const res = await fetch(f.url); if (!res.ok) throw new Error(f.url); fontData[f.url] = await dataURL(await res.blob()); }
    return '@font-face{' + f.head + ';src:url(' + fontData[f.url] + ') format("woff2")}';
  }));
  return ff.join('\n') + '\n' + css.join('\n');
}
async function pageJPEG(pg, css, cls) {
  const box = document.createElement('div'); box.className = cls;
  const st = document.createElement('style'); st.textContent = css; box.append(st, pg.cloneNode(true));
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + PW * SCALE + '" height="' + PH * SCALE + '" viewBox="0 0 ' + PW + ' ' + PH + '"><foreignObject width="100%" height="100%">' + new XMLSerializer().serializeToString(box) + '</foreignObject></svg>';
  const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await img.decode();
  const c = document.createElement('canvas'); c.width = PW * SCALE; c.height = PH * SCALE;
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
  const blob = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .9)); if (!blob) throw new Error('JPEG');
  const out = { w: c.width, h: c.height, data: new Uint8Array(await blob.arrayBuffer()) };
  c.width = c.height = 0;                                   // Speicher sofort freigeben (iPhone)
  return out;
}
/* PDF nur aus ganzseitigen JPEG-Bildern (A4) */
function pdfFile(imgs, title) {
  const enc = new TextEncoder(), parts = [], pos = []; let len = 0;
  const put = d => { const u = typeof d === 'string' ? enc.encode(d) : d; parts.push(u); len += u.length; };
  const obj = (n, body, data) => { pos[n] = len; put(n + ' 0 obj\n' + body); if (data) { put('\nstream\n'); put(data); put('\nendstream'); } put('\nendobj\n'); };
  const hex = t => '<FEFF' + [...Array(t.length).keys()].map(i => t.charCodeAt(i).toString(16).padStart(4, '0')).join('').toUpperCase() + '>';
  put('%PDF-1.4\n'); put(new Uint8Array([37, 226, 227, 207, 211, 10]));
  obj(1, '<</Type/Catalog/Pages 2 0 R>>');
  obj(2, '<</Type/Pages/Count ' + imgs.length + '/Kids[' + imgs.map((_, i) => 4 + 3 * i + ' 0 R').join(' ') + ']>>');
  obj(3, '<</Title' + hex(title) + '/Author' + hex('mathe-to') + '>>');
  imgs.forEach((im, i) => {
    const n = 4 + 3 * i, draw = enc.encode('q 595.28 0 0 841.89 0 0 cm /B Do Q');
    obj(n, '<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</B ' + (n + 2) + ' 0 R>>>>/Contents ' + (n + 1) + ' 0 R>>');
    obj(n + 1, '<</Length ' + draw.length + '>>', draw);
    obj(n + 2, '<</Type/XObject/Subtype/Image/Width ' + im.w + '/Height ' + im.h + '/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ' + im.data.length + '>>', im.data);
  });
  const x = len, size = 4 + 3 * imgs.length;
  put('xref\n0 ' + size + '\n0000000000 65535 f \n'); for (let n = 1; n < size; n++) put(String(pos[n]).padStart(10, '0') + ' 00000 n \n');
  put('trailer\n<</Size ' + size + '/Root 1 0 R/Info 3 0 R>>\nstartxref\n' + x + '\n%%EOF\n');
  const out = new Uint8Array(len); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}
/* html: innerHTML der Blätter; mode 'A' Aufgaben / 'L' Lösung; progress(i, n) für die Anzeige */
async function makePDF(html, mode, title, progress) {
  const cls = mode === 'L' ? 'show-lsg' : '', stage = document.createElement('div');
  stage.className = cls; stage.style.cssText = 'position:fixed;left:-12000px;top:0'; stage.innerHTML = html; document.body.appendChild(stage);
  try {
    stage.getBoundingClientRect(); await document.fonts.ready;       // Schriften anfordern, die nur auf diesem Blatt vorkommen
    const css = await pageCSS(), pgs = [...stage.querySelectorAll('.pg')], imgs = [];
    for (let i = 0; i < pgs.length; i++) { if (progress) progress(i, pgs.length); imgs.push(await pageJPEG(pgs[i], css, cls)); }
    return pdfFile(imgs, title);
  } finally { stage.remove(); }
}
/* Druckdatei (nur für die claude.ai-Vorschau ohne echtes PDF) */
function sheetDoc(base, html, mode, title) {
  return `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>${title}</title><link rel="stylesheet" href="${base}katex/katex.min.css"><style>${$('sheetcss').textContent} body{margin:0;background:#888}@media screen{.pg{margin:10px auto}}</style></head><body><div class="${mode === 'L' ? 'show-lsg' : ''}">${html}</div><script>addEventListener('load',function(){setTimeout(function(){print()},600)})<\/script></body></html>`;
}

return { fitPages, makePDF, sheetDoc };
})();
