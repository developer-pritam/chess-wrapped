// Sharing: the share button turns the card on screen into a picture, and the last card is one picture that sums it all up.
// Both can be shared, copied or downloaded. Also the phone / desktop view switch.
// cards.js fills it in with summary(S) = { site, who, when, title, line, stats: [[big, small], …], chart: { label, list: [{ n, label }] }, link }
const IMG = { w: 1080, h: 1920 };
let picture = null;                                       // the finished image, ready before anyone presses a button

const summaryCard = () => `<section class="s t-ink s-sum" data-id="summary"><div class="hd"><div class="kick rv">Your summary</div><h2>That’s a <em>wrap.</em></h2></div><div class="viz"><img id="sum" class="pop" width="${IMG.w}" height="${IMG.h}" alt=""></div>
<div class="ft"><div class="acts rv"><button class="act main" id="imgShare" hidden>Share</button><button class="act" id="imgCopy" hidden>Copy image</button><button class="act" id="imgSave">Download</button></div><p class="hold" id="imgHold" hidden>Press and hold the picture to save it.</p><button class="act plain rv" id="again">Watch again</button></div></section>`;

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

// Share / Copy / Download buttons for one picture. get() returns the finished PNG, or null while it is being made.
// inside apps such as Instagram the browser often blocks downloads: offer press-and-hold there
const IN_APP = /Instagram|FBAN|FBAV|Threads|TikTok|musical_ly/i.test(navigator.userAgent);
function wire(id, get, name) {
  const el = k => document.getElementById(id + k), file = () => new File([get()], name(), { type: 'image/png' }), done = (b, t) => { const was = b.dataset.t ||= b.textContent; b.textContent = t; clearTimeout(b.t); b.t = setTimeout(() => { b.textContent = was; }, 1800); };
  el('Share').addEventListener('click', async () => { if (!get()) return; try { await navigator.share({ files: [file()] }); } catch (e) { if (e.name !== 'AbortError') done(el('Share'), 'Try download'); } });
  el('Copy').addEventListener('click', async () => { if (!get()) return; try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': get() })]); done(el('Copy'), 'Copied'); } catch { done(el('Copy'), 'Try download'); } });
  el('Save').addEventListener('click', () => { if (!get()) return; const a = document.createElement('a'), u = URL.createObjectURL(get()); a.href = u; a.download = name(); a.click(); setTimeout(() => URL.revokeObjectURL(u), 10000); done(el('Save'), 'Saved'); });
  return () => {                                          // call when the picture is ready: shows what this browser can do
    let can = false; try { can = !!navigator.canShare && navigator.canShare({ files: [file()] }); } catch {}
    el('Share').hidden = !can; el('Copy').hidden = !(navigator.clipboard && window.ClipboardItem); el('Save').hidden = IN_APP; el('Hold').hidden = !IN_APP;
  };
}

let DATA;
const fileName = part => [DATA.site, part].filter(Boolean).join(' ').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.png';
function setUpSummary(D) {
  DATA = D; const ready = wire('img', () => picture, () => fileName());
  drawSummary(document.getElementById('sum'), D).then(ready);
}

// ---- a picture of the card on screen ----
const dataUrl = async url => { const r = await fetch(url); if (!r.ok) throw Error(r.status); const b = await r.blob(); return new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = no; f.readAsDataURL(b); }); };
const fontFiles = new Map();
// the page's web fonts, limited to the letters this card uses, packed so they work inside a picture
async function fontRules(text) {
  try {
    const css = await (await fetch(document.querySelector('link[href*="fonts.googleapis"][rel="stylesheet"]').href)).text(), codes = [...new Set([...(text + text.toUpperCase())].map(c => c.codePointAt(0)))];
    const used = css.match(/@font-face\s*{[^}]*}/g).filter(b => { const r = /unicode-range:([^;}]+)/.exec(b); return !r || r[1].split(',').some(p => { const [a, z] = p.trim().slice(2).split('-').map(h => parseInt(h, 16)); return codes.some(c => c >= a && c <= (z || a)); }); });
    return (await Promise.all(used.map(async b => { const u = /url\(([^)]+)\)/.exec(b)[1]; if (!fontFiles.has(u)) fontFiles.set(u, dataUrl(u)); return b.replace(u, await fontFiles.get(u)); }))).join('\n');
  } catch { return ''; }
}
async function cardPicture(card) {
  const live = document.getElementById('stage'), across = live.clientWidth > live.clientHeight * 1.1, W = across ? 1920 : 1080, H = across ? 1080 : 1920, foot = across ? 84 : 124, NS = 'http://www.w3.org/2000/svg';
  const box = (cls, css, text) => { const d = document.createElement('div'); d.className = cls; d.style.cssText = css; if (text) d.textContent = text; return d; };
  const copy = card.cloneNode(true), from = [...card.querySelectorAll('*')], to = [...copy.querySelectorAll('*')], fg = getComputedStyle(card).getPropertyValue('--fg'); copy.classList.add('on');
  await Promise.all(from.map(async (e, i) => {
    if (e.dataset && e.dataset.n) to[i].textContent = fmt(+e.dataset.n);        // counters show their final number
    if (e.tagName === 'IMG') try { to[i].src = await dataUrl(e.currentSrc || e.src); } catch { to[i].src = ''; to[i].style.display = 'none'; }
    if (e.tagName === 'CANVAS') try { to[i].style.background = `url(${e.toDataURL()}) 0 0/100% 100% no-repeat`; } catch {}
  }));
  // hidden names are replaced, not blurred, so they can't be read back from the picture
  if (document.body.classList.contains('hide')) copy.querySelectorAll('.nm').forEach(e => { e.textContent = '•'.repeat(Math.max(3, Math.min(10, e.textContent.length))); });
  const all = box('js', `width:${W}px;height:${H}px;position:relative;overflow:hidden;color:#f7efe3;font-family:Figtree,system-ui,sans-serif;background:#0d0b0a`), stage = box('', `width:${W}px;height:${H - foot}px;border-radius:0;box-shadow:none`), who = card.querySelector('.yr') ? '' : [DATA.who, DATA.site].filter(Boolean).join('  ·  ');
  stage.id = 'stage'; stage.append(copy, box('', `position:absolute;z-index:5;left:${across ? 60 : 72}px;right:60px;top:${across ? 40 : 52}px;font:600 ${across ? 28 : 34}px/1.2 Figtree,system-ui,sans-serif;color:${fg};white-space:nowrap;overflow:hidden;text-overflow:ellipsis`, who));
  const own = 'Make yours: ' + DATA.link; all.append(stage, box('', `position:absolute;left:0;right:0;bottom:0;height:${foot}px;line-height:${foot}px;text-align:center;font-weight:800;font-size:${Math.min(across ? 32 : 40, 1700 / own.length)}px`, own));
  // every animation is shown finished, and buttons are left out
  const style = document.createElement('style'); style.textContent = await fontRules(all.textContent) + document.querySelector('style').textContent + '\n*,*::before,*::after{animation-delay:-100s!important;animation-play-state:paused!important;transition:none!important}.cta,.ui{display:none!important}' + (across ? '.stk{display:none!important}' : ''); all.prepend(style);
  const svg = document.createElementNS(NS, 'svg'), fo = document.createElementNS(NS, 'foreignObject'); for (const e of [svg, fo]) { e.setAttribute('width', W); e.setAttribute('height', H); } fo.append(all); svg.append(fo);
  const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')); await im.decode();
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H; x.drawImage(im, 0, 0);
  if (/AppleWebKit/.test(navigator.userAgent) && !/Chrome\//.test(navigator.userAgent)) for (let i = 0; i < 2; i++) { await new Promise(r => setTimeout(r, 160)); x.drawImage(im, 0, 0); }      // Safari paints fonts and pictures a moment later
  return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(Error('no picture')), 'image/png'));
}

// ---- the share sheet: shows the picture first, then the buttons ----
let shot = null, shotOf = null, turn = 0, sheetReady, sheetClosed, sheetFrom;
async function renderSheet() {
  const el = k => document.getElementById('sh' + k), mine = ++turn; shot = null; el('Pic').hidden = true; el('Acts').hidden = true; el('Hold').hidden = true; el('Msg').hidden = false; el('Msg').textContent = 'Making your picture…';
  const last = shotOf.classList.contains('s-sum'); el('Names').hidden = last || !shotOf.querySelector('.nm'); el('Names').textContent = document.body.classList.contains('hide') ? 'Show names' : 'Hide names';
  let b = null; try { b = last ? picture : await cardPicture(shotOf); } catch (e) { console.warn(e); }
  if (mine !== turn) return; if (!b) { el('Msg').textContent = 'This browser couldn’t make the picture. A screenshot works too.'; return; }
  const f = new FileReader(); f.onload = () => { if (mine !== turn) return; shot = b; el('Pic').src = f.result; el('Pic').hidden = false; el('Msg').hidden = true; el('Acts').hidden = false; sheetReady(); }; f.readAsDataURL(b);
}
function openSheet(card, onClose) {
  let sh = document.getElementById('sheet');
  if (!sh) {
    document.getElementById('stage').insertAdjacentHTML('beforeend', `<div id="sheet" role="dialog" aria-modal="true" aria-label="Share this card" hidden><button id="shClose" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><img id="shPic" alt="Picture of this card" hidden><p id="shMsg" role="status"></p><div class="acts" id="shActs" hidden><button class="act main" id="shShare" hidden>Share</button><button class="act" id="shCopy" hidden>Copy image</button><button class="act" id="shSave">Download</button></div><p class="hold" id="shHold" hidden>Press and hold the picture to save it.</p><button class="act plain" id="shNames" hidden>Hide names</button></div>`);
    sh = document.getElementById('sheet'); sheetReady = wire('sh', () => shot, () => fileName(shotOf.classList.contains('s-sum') ? '' : shotOf.dataset.id || 'card-' + ([...document.querySelectorAll('section.s')].indexOf(shotOf) + 1)));
    document.getElementById('shClose').addEventListener('click', closeSheet); sh.addEventListener('click', e => { if (e.target === sh) closeSheet(); });
    document.getElementById('shNames').addEventListener('click', () => { document.body.classList.toggle('hide'); renderSheet(); });
    addEventListener('keydown', e => {                    // while it is open, keys belong to the sheet
      if (sh.hidden || e.metaKey || e.ctrlKey || e.altKey) return; e.stopImmediatePropagation(); if (e.key === 'Escape') closeSheet();
      if (e.key === 'Tab') { const L = [...sh.querySelectorAll('button')].filter(b => b.offsetWidth), i = L.indexOf(document.activeElement); e.preventDefault(); L[(i + (e.shiftKey ? -1 : 1) + L.length) % L.length].focus(); }
    }, true);
  }
  shotOf = card; sheetClosed = onClose; sheetFrom = document.activeElement; sh.hidden = false; document.getElementById('shClose').focus({ preventScroll: true }); renderSheet();
}
function closeSheet() { const sh = document.getElementById('sheet'); if (sh.hidden) return; sh.hidden = true; turn++; if (sheetFrom && sheetFrom.focus) sheetFrom.focus({ preventScroll: true }); if (sheetClosed) sheetClosed(); }

// ---- phone or desktop view: big screens start with the phone view, and the choice is remembered ----
const isWide = () => document.documentElement.classList.contains('wide');
function setView(wide, save) {
  document.documentElement.classList.toggle('wide', wide); if (save) try { localStorage.setItem('wrapped-view', wide ? 'wide' : 'phone'); } catch {}
  const b = document.getElementById('bView'); if (!b) return; const t = wide ? 'Phone view' : 'Desktop view'; b.setAttribute('aria-label', t); b.title = t + ' (V)';
  b.querySelector('path').setAttribute('d', wide ? 'M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm0 3v12h8V5zm3 13.500v1.500h2v-1.500z' : 'M3 4h18a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1h-7v2h3v2H7v-2h3v-2H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zm1 2v9h16V6z');
}
let saved = null; try { saved = localStorage.getItem('wrapped-view'); } catch {}
setView(saved === 'wide');
