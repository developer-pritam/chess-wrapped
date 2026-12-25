// The last card: one picture that sums it all up, with share, copy and download. Also the phone / desktop view switch.
// cards.js fills it in with summary(S) = { site, who, when, title, line, stats: [[big, small], …], chart: { label, list: [{ n, label }] }, link }
const IMG = { w: 1080, h: 1920 };
let picture = null;                                       // the finished image, ready before anyone presses a button

const summaryCard = () => `<section class="s t-ink s-sum" data-id="summary"><div class="hd"><div class="kick rv">Your summary</div><h2>That’s a <em>wrap.</em></h2></div><div class="viz"><img id="sum" class="pop" width="${IMG.w}" height="${IMG.h}" alt=""></div>
<div class="ft"><div class="acts rv"><button class="act main" id="imgShare" hidden>Share</button><button class="act" id="imgCopy" hidden>Copy image</button><button class="act" id="imgSave">Download</button></div><p class="hold" id="hold" hidden>Press and hold the picture to save it.</p><button class="act plain rv" id="again">Watch again</button></div></section>`;

async function drawSummary(img, D) {
  const c = document.createElement('canvas'); c.width = IMG.w; c.height = IMG.h;
  await Promise.all(['400 40px Anton', '500 40px Figtree', '600 40px Figtree', '800 40px Figtree'].map(f => document.fonts.load(f, 'Aa1').catch(() => {})));
  const x = c.getContext('2d'), css = getComputedStyle(document.documentElement), v = n => css.getPropertyValue(n).trim(), INK = v('--ink'), PAPER = v('--paper'), MAIN = v('--tomato'), W = IMG.w, M = 76, IN = W - 2 * M;
  const wrap = (t, max) => { const out = ['']; for (const w of String(t).split(' ')) { const n = (out.at(-1) + ' ' + w).trim(); if (x.measureText(n).width <= max || !out.at(-1)) out[out.length - 1] = n; else out.push(w); } return out; };
  const fit = (t, font, size, max) => { do x.font = font.replace('$', size); while (x.measureText(t).width > max && (size -= 2) > 14); return size; };
  const box = (a, b, w, h, r, col) => { x.fillStyle = col; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };
  x.fillStyle = MAIN; x.fillRect(0, 0, W, IMG.h); x.fillStyle = INK; x.globalAlpha = .06; for (let r = 0; r < 11; r++) for (let q = r % 2; q < 6; q += 2) x.fillRect(q * 180, r * 180, 180, 180); x.globalAlpha = 1;
  // name and dates
  x.textBaseline = 'alphabetic'; box(M, 104, 64, 9, 4, PAPER); x.fillStyle = INK; x.letterSpacing = '5px'; x.font = '600 34px Figtree'; x.fillText(D.site.toUpperCase(), M + 88, 121); x.letterSpacing = '0px';
  const who = [D.who, D.when].filter(Boolean).join('  ·  '); fit(who, '800 $px Figtree', 38, IN); x.fillText(who, M, 184);
  // title: as big as fits on two lines
  let size = 212, lines; do { size -= 4; x.font = `400 ${size}px Anton`; lines = wrap(D.title.toUpperCase(), IN); } while ((lines.length > 2 || lines.some(l => x.measureText(l).width > IN)) && size > 60);
  let y = 224; for (const l of lines) { y += size * 1.02; x.fillText(l, M - 4, y); }
  x.font = '500 42px Figtree'; y += 28; for (const l of wrap(D.line, IN).slice(0, 3)) { y += 54; x.fillText(l, M, y); }
  // tiles from the bottom up, so the chart takes whatever room is left
  const S = D.stats.slice(0, D.stats.length - D.stats.length % 2).slice(0, 6), rows = S.length / 2, TH = 174, G = 22, TW = (IN - G) / 2, foot = IMG.h - 190, top = foot - rows * (TH + G);
  S.forEach(([big, small], i) => { const a = M + (i % 2) * (TW + G), b = top + Math.floor(i / 2) * (TH + G), full = i < 2; if (full) box(a, b, TW, TH, 28, INK); else { x.strokeStyle = INK; x.lineWidth = 5; x.beginPath(); x.roundRect(a + 2.5, b + 2.5, TW - 5, TH - 5, 26); x.stroke(); }
    x.fillStyle = full ? MAIN : INK; fit(String(big), '400 $px Anton', 92, TW - 60); x.fillText(big, a + 30, b + 108); x.fillStyle = full ? PAPER : INK; fit(small, '600 $px Figtree', 32, TW - 60); x.fillText(small, a + 30, b + 150); });
  // chart
  const cy = y + 44, ch = top - G - cy, L = D.chart.list; if (ch > 170 && L.length) { box(M, cy, IN, ch, 28, INK); x.fillStyle = PAPER; x.font = '600 30px Figtree'; x.fillText(D.chart.label, M + 32, cy + 52);
    const max = Math.max(...L.map(b => b.n), 1), bw = (IN - 64) / L.length, bh = ch - 82 - 62 - 34, base = cy + ch - 58, peak = L.findIndex(b => b.n === max);
    L.forEach((b, i) => { const h = Math.max(4, bh * b.n / max), a = M + 32 + i * bw; x.globalAlpha = i === peak ? 1 : .34; x.fillStyle = i === peak ? MAIN : PAPER; x.beginPath(); x.roundRect(a + bw * .1, base - h, bw * .8, h, [6, 6, 0, 0]); x.fill(); x.globalAlpha = 1; x.textAlign = 'center';
      if (i === peak) { x.font = '400 40px Anton'; const t = Number(b.n).toLocaleString(), half = x.measureText(t).width / 2; x.fillText(t, Math.min(M + IN - 24 - half, Math.max(M + 24 + half, a + bw / 2)), base - h - 14); } if (b.label) { x.fillStyle = PAPER; x.font = '600 26px Figtree'; x.fillText(b.label, a + bw / 2, base + 38); } x.textAlign = 'left'; }); }
  // where to make your own
  box(M, IMG.h - 172, IN, 92, 46, INK); x.fillStyle = PAPER; const f = `Make yours: ${D.link}`; fit(f, '800 $px Figtree', 38, IN - 70); x.textAlign = 'center'; x.fillText(f, W / 2, IMG.h - 113); x.textAlign = 'left';
  img.alt = `${D.title}. ${D.line} ${S.map(s => s.join(' ')).join(', ')}.`;
  img.src = c.toDataURL('image/png');                     // a real picture, so press-and-hold can save it
  picture = await new Promise(r => c.toBlob(r, 'image/png'));
}

function setUpSummary(D) {
  const el = i => document.getElementById(i), file = () => new File([picture], D.site.toLowerCase().replace(/\s+/g, '-') + '.png', { type: 'image/png' }), done = (b, t) => { const was = b.dataset.t ||= b.textContent; b.textContent = t; clearTimeout(b.t); b.t = setTimeout(() => { b.textContent = was; }, 1800); };
  const ready = drawSummary(el('sum'), D);
  ready.then(() => { try { if (navigator.canShare && navigator.canShare({ files: [file()] })) el('imgShare').hidden = false; } catch {} if (navigator.clipboard && window.ClipboardItem) el('imgCopy').hidden = false; });
  // browsers inside apps such as Instagram often block downloads: offer press-and-hold there
  if (/Instagram|FBAN|FBAV|Threads|TikTok|musical_ly/i.test(navigator.userAgent)) { el('imgSave').hidden = true; el('hold').hidden = false; }
  el('imgShare').addEventListener('click', async () => { try { await navigator.share({ files: [file()] }); } catch (e) { if (e.name !== 'AbortError') done(el('imgShare'), 'Try download'); } });
  el('imgCopy').addEventListener('click', async () => { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': picture })]); done(el('imgCopy'), 'Copied'); } catch { done(el('imgCopy'), 'Try download'); } });
  el('imgSave').addEventListener('click', async () => { await ready; const a = document.createElement('a'), u = URL.createObjectURL(picture); a.href = u; a.download = file().name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 10000); done(el('imgSave'), 'Saved'); });
}

// ---- phone or desktop view: big screens start with the phone view, and the choice is remembered ----
const isWide = () => document.documentElement.classList.contains('wide');
function setView(wide, save) {
  document.documentElement.classList.toggle('wide', wide); if (save) try { localStorage.setItem('wrapped-view', wide ? 'wide' : 'phone'); } catch {}
  const b = document.getElementById('bView'); if (!b) return; const t = wide ? 'Phone view' : 'Desktop view'; b.setAttribute('aria-label', t); b.title = t + ' (V)';
  b.querySelector('path').setAttribute('d', wide ? 'M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm0 3v12h8V5zm3 13.500v1.500h2v-1.500z' : 'M3 4h18a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1h-7v2h3v2H7v-2h3v-2H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zm1 2v9h16V6z');
}
let saved = null; try { saved = localStorage.getItem('wrapped-view'); } catch {}
setView(saved === 'wide');
