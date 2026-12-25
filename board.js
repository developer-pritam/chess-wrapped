// Draws a chess board on a canvas, and replays a game on it. The pieces are simple shapes drawn for this page.
const PIECE = {
  p: 'M22.500 7a7 7 0 0 1 4.700 12.200h2.300v3.600h-2.700c.5 5.200 2.300 8.700 6.200 11.700v5.500h-21v-5.500c3.900-3 5.700-6.500 6.200-11.700h-2.700v-3.600h2.300A7 7 0 0 1 22.500 7z',
  r: 'M10 7h5.500v4h4.200V7h5.600v4h4.200V7H35v9.500l-4 3.300.9 12.200 3.600 3v5h-26v-5l3.600-3 .9-12.200-4-3.300z',
  n: 'M20.500 5l3.200 4.300C32 11 36.500 18 36.500 28v12h-24v-4c0-6 8-9 8.500-14.500-3 2-5.500 2.500-7.500 4.500l-3 2.500-4-3.800L12 14c1.500-2.800 3.500-4.500 6.500-5.200z',
  b: 'M22.500 4a3.300 3.300 0 0 1 2.300 5.700c5 3.700 7.700 8 7.700 12.300 0 3.300-1.600 6-4.500 8l1.500 4.500 6 2V40h-26v-3.500l6-2L17 30c-2.900-2-4.500-4.700-4.500-8 0-4.300 2.700-8.600 7.700-12.300A3.300 3.300 0 0 1 22.500 4zm-1.600 10.500v3.700h-3.700v3.200h3.700V27h3.200v-5.600h3.700v-3.200h-3.700v-3.700z',
  q: 'M22.500 4a3 3 0 0 1 1.700 5.500l4 9.500 5.500-7.800a2.900 2.900 0 1 1 3.700.6L33.500 30l1.500 4.500V40H10v-5.500l1.500-4.500L7.600 11.800a2.900 2.900 0 1 1 3.700-.6l5.500 7.800 4-9.500A3 3 0 0 1 22.500 4z',
  k: 'M20.700 3h3.600v3.200h3.200v3.500h-3.200v4.100c2-1.900 4.500-2.800 7-2.800 4.500 0 7.700 3.200 7.700 7.500 0 4.500-3 8-6 11.500l1.500 4.500V40h-24v-5.500L12 30c-3-3.500-6-7-6-11.500C6 14.200 9.200 11 13.700 11c2.500 0 5 .9 7 2.800V9.700h-3.200V6.200h3.200z' };
const SHAPE = Object.fromEntries(Object.entries(PIECE).map(([k, d]) => [k, new Path2D(d)]));

// pos: 64 letters. look: { light, dark, white, black, line, mark }
function drawBoard(x, left, top, size, pos, look, flip = false, move = null, slide = 1) {
  const c = size / 8, at = s => [left + (flip ? 7 - s % 8 : s % 8) * c, top + (flip ? s >> 3 : 7 - (s >> 3)) * c];
  x.fillStyle = look.light; x.fillRect(left, top, size, size); x.fillStyle = look.dark;
  for (let s = 0; s < 64; s++) if (((s >> 3) + s) % 2 === 0) { const [a, b] = at(s); x.fillRect(a, b, c, c); }
  if (move) { x.fillStyle = look.mark; for (const s of move.slice(0, 2)) { const [a, b] = at(s); x.fillRect(a, b, c, c); } }
  for (let s = 0; s < 64; s++) if (pos[s]) {
    let [a, b] = at(s); if (move && s === move[1] && slide < 1) { const [f, g] = at(move[0]); a = f + (a - f) * slide; b = g + (b - g) * slide; }
    const white = pos[s] < 'a', p = SHAPE[pos[s].toLowerCase()];
    x.save(); x.translate(a, b); x.scale(c / 45, c / 45); x.lineJoin = 'round'; x.lineWidth = 3; x.strokeStyle = white ? look.black : look.white; x.stroke(p); x.fillStyle = white ? look.white : look.black; x.fill(p); x.restore();
  }
}

// Replay a game on a canvas in about `ms`. It slows down for the last three moves. Returns nothing; stops when stop() is true.
function replay(canvas, game, look, stop, ms = 5200, still = false) {
  const all = positions(game), n = all.length - 1, size = canvas.width, x = canvas.getContext('2d'), flip = game.color === 'black';
  const weight = i => i > n - 3 ? 5 : 1, sum = all.slice(1).reduce((a, _, i) => a + weight(i + 1), 0), t0 = performance.now() + 700;
  const ends = []; let acc = 0; for (let i = 1; i <= n; i++) ends.push(acc += weight(i) / sum * ms);
  const show = (i, k) => drawBoard(x, 0, 0, size, all[i].b, look, flip, all[i].m, k);
  if (still) return show(n, 1);
  (function frame(t) {
    if (stop()) return; const u = t - t0, i = ends.findIndex(e => u < e);
    if (u < 0) show(0, 1); else if (i < 0) return show(n, 1); else { const from = i ? ends[i - 1] : 0; show(i + 1, 1 - Math.pow(1 - Math.min(1, (u - from) / Math.min(260, ends[i] - from)), 3)); }
    requestAnimationFrame(frame);
  })(performance.now());
}
