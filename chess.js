// Reads a player's public Chess.com games for one year and counts them. No key, no server: the browser asks Chess.com.
// Used by index.html as: const stats = await loadYear("username")
const API = 'https://api.chess.com/pub/player/';

async function ask(url) {
  for (let wait = 1500; ; wait *= 2) {
    const r = await fetch(url);
    if (r.status === 404) throw new Error('Chess.com doesn’t know that username. Check the spelling.');
    if (r.status === 429 && wait < 20000) { await new Promise(f => setTimeout(f, wait)); continue; }   // asked too fast: wait, try again
    if (!r.ok) throw new Error('Chess.com didn’t answer (error ' + r.status + '). Try again in a minute.');
    return r.json();
  }
}

async function loadYear(name, progress = () => {}) {
  const user = name.trim().replace(/^@/, '').toLowerCase(), now = new Date();
  progress('Finding ' + user);
  const player = await ask(API + encodeURIComponent(user));
  const { archives } = await ask(API + encodeURIComponent(user) + '/games/archives');
  const year = now.getMonth() < 1 ? now.getFullYear() - 1 : now.getFullYear();      // in January, show the year that just ended
  const months = archives.filter(u => u.includes(`/games/${year}/`)), games = [];
  if (!months.length) throw new Error(`No games by ${player.username} in ${year}.`);
  for (const u of months) { progress(`Reading month ${months.indexOf(u) + 1} of ${months.length} · ${games.length.toLocaleString()} games`); games.push(...(await ask(u)).games); }
  return countYear(games, player, year);
}

// ---------- moves ----------
// Chess.com packs each move into two characters. Unpack them into [from, to, promotion], squares 0 (a1) to 63 (h8).
const TCN = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?{~}(^)[_]@#$,./&-*++=';
function unpack(tcn) {
  const out = [];
  for (let i = 0; i + 1 < tcn.length; i += 2) {
    const from = TCN.indexOf(tcn[i]); let to = TCN.indexOf(tcn[i + 1]), promo = '';
    if (to > 63) { promo = 'qnrbkp'[Math.floor((to - 64) / 3)]; to = from + (from < 16 ? -8 : 8) + (to - 1) % 3 - 1; }
    out.push([from, to, promo]);
  }
  return out;
}
// A position is 64 letters, capitals for White, '' for empty.
function readFen(fen) {
  const b = Array(64).fill(''); let r = 7, f = 0;
  for (const c of fen.split(' ')[0]) { if (c === '/') { r--; f = 0; } else if (c > '0' && c < '9') f += +c; else b[r * 8 + f++] = c; }
  return b;
}
function play1(b, [from, to, promo]) {
  const p = b[from], q = b[to], k = p.toLowerCase(), side = Math.sign(to - from), row = from - from % 8; b = b.slice();
  if (k === 'k' && q && (q === q.toUpperCase()) === (p === p.toUpperCase())) {          // Chess960 castling: king onto its own rook
    b[from] = b[to] = ''; b[row + (side > 0 ? 6 : 2)] = p; b[row + (side > 0 ? 5 : 3)] = q; return b;
  }
  if (k === 'k' && Math.abs(to - from) === 2) { const rook = side > 0 ? row + 7 : row; b[to - side] = b[rook]; b[rook] = ''; }
  if (k === 'p' && !q && (to - from) % 8) b[row + to % 8] = '';                          // en passant
  b[from] = ''; b[to] = promo ? (p === 'P' ? promo.toUpperCase() : promo) : p; return b;
}
function positions(game) {   // every position of a game, first to last
  const all = [{ b: readFen(game.start), m: null }];
  for (const m of unpack(game.tcn)) all.push({ b: play1(all.at(-1).b, m), m });
  return all;
}

// ---------- counting ----------
function openingName(url) {
  const words = decodeURIComponent((url || '').split('/').pop()).replace(/-\d.*$/, '').replace(/\.\.\..*$/, '').split('-').filter(Boolean);
  const stop = words.findIndex(w => /^(Defense|Opening|Game|Attack|Gambit|System)$/.test(w));
  return words.slice(0, stop < 0 ? 3 : stop + 1).join(' ').replace('Queens', 'Queen’s').replace('Kings', 'King’s').replace('Bishops', 'Bishop’s').replace('Caro Kann', 'Caro-Kann').replace('Undefined', '');
}
const dayOf = t => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12).getTime(); };

function countYear(raw, player, year) {
  const me = player.username.toLowerCase();
  const G = raw.filter(g => g.white && g.black && g.end_time).map(g => {
    const mine = g.white.username.toLowerCase() === me ? 'white' : 'black', other = mine === 'white' ? 'black' : 'white', tag = k => (new RegExp(`\\[${k} "([^"]*)"`).exec(g.pgn || '') || [])[1] || '';
    const end = g.end_time * 1000, start = Date.parse(tag('UTCDate').replace(/\./g, '-') + 'T' + tag('UTCTime') + 'Z');
    const res = g[mine].result === 'win' ? 'W' : g[other].result === 'win' ? 'L' : 'D';
    return { end, res, color: mine, how: g[res === 'W' ? other : mine].result, opp: g[other].username, my: g[mine].rating, their: g[other].rating, speed: g.time_class, base: parseInt(g.time_control) || 0,
      secs: g.time_class === 'daily' || !start ? 0 : Math.min(3 * 3600, Math.max(0, (end - start) / 1000)), opening: openingName(g.eco || tag('ECOUrl')), rated: g.rated, rules: g.rules,
      acc: g.accuracies ? g.accuracies[mine] : null,
      tcn: g.tcn || '', plies: (g.tcn || '').length / 2, start: g.initial_setup || 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', fen: g.fen };
  }).sort((a, b) => a.end - b.end);
  if (!G.length) throw new Error('No finished games found for that year.');
  const of = r => G.filter(g => g.res === r), W = of('W'), L = of('L'), D = of('D');
  const group = (list, key) => { const m = new Map(); for (const g of list) { const k = key(g); if (!k) continue; const x = m.get(k) || { key: k, n: 0, W: 0, L: 0, D: 0 }; x.n++; x[g.res]++; m.set(k, x); } return [...m.values()].sort((a, b) => b.n - a.n); };
  const streak = r => { let best = [], run = []; for (const g of G) { run = g.res === r ? [...run, g] : []; if (run.length > best.length) best = run; } return best.length ? { n: best.length, from: best[0].end, to: best.at(-1).end } : { n: 0 }; };
  const days = group(G, g => dayOf(g.end)), std = g => g.rules === 'chess' && g.tcn, first = new Date(G[0].end), last = new Date(G.at(-1).end);
  const months = []; for (let m = first.getMonth(); m <= last.getMonth(); m++) months.push({ at: new Date(year, m, 1), n: G.filter(g => new Date(g.end).getMonth() === m).length });
  const hours = Array.from({ length: 24 }, (_, h) => { const x = G.filter(g => new Date(g.end).getHours() === h); return { n: x.length, w: x.filter(g => g.res === 'W').length }; });
  const pick = (list, score) => list.reduce((a, g) => !a || score(g) > score(a) ? g : a, null);
  const worst = pick(L.filter(std).filter(g => g.plies > 10), g => (g.my - g.their) * 1e6 - G.indexOf(g));
  const ways = list => group(list, g => ({ resigned: 'by resignation', checkmated: 'by checkmate', timeout: 'on time', abandoned: 'walked away' }[g.how] || 'another way')).map(x => [x.key, x.n]);
  const speeds = group(G, g => g.speed), peaks = speeds.filter(s => s.key !== 'daily').map(s => { const x = G.filter(g => g.speed === s.key && g.rated && g.rules === 'chess').map(g => g.my); return x.length > 4 ? { speed: s.key, first: x[0], last: x.at(-1), top: Math.max(...x) } : null; }).filter(Boolean);
  // Chess.com's own accuracy score, 0 to 100. Games under 10 moves each are left out: they score high for nothing.
  const scored = G.filter(g => g.acc != null && g.plies >= 20 && g.rules === 'chess'), mean = list => list.length ? list.reduce((a, g) => a + g.acc, 0) / list.length : null;
  const accuracy = scored.length < 5 ? null : { n: scored.length, mean: mean(scored), win: mean(scored.filter(g => g.res === 'W')), loss: mean(scored.filter(g => g.res === 'L')), top: pick(scored, g => g.acc), low: pick(scored, g => -g.acc),
    bands: [[0, 60, '<60'], [60, 70, '60s'], [70, 80, '70s'], [80, 90, '80s'], [90, 101, '90+']].map(([a, b, label]) => ({ label, n: scored.filter(g => g.acc >= a && g.acc < b).length })) };
  return { user: player.username, avatar: player.avatar || '', title: player.title || '', year, first, last, total: G.length, W: W.length, D: D.length, L: L.length,
    span: Math.round((dayOf(last) - dayOf(new Date(year, 0, 1))) / 864e5) + 1, days: days.length, big: days[0], hoursPlayed: G.reduce((a, g) => a + g.secs, 0) / 3600, moves: Math.round(G.reduce((a, g) => a + g.plies, 0) / 2),
    months, hours, accuracy, winRun: streak('W'), lossRun: streak('L'), openings: group(G, g => g.opening).slice(0, 6), rivals: group(G, g => g.opp).slice(0, 6), people: group(G, g => g.opp).length,
    best: pick(W.filter(std).filter(g => g.plies > 10), g => g.their), mate: pick(W.filter(g => std(g) && g.how === 'checkmated'), g => -g.plies), worst, worstTimes: worst ? L.filter(g => g.opp === worst.opp).length : 0,
    ways: ways(W), peaks, fast: G.filter(g => g.base && g.base <= 300 && g.speed !== 'daily').length / G.length, clock: W.filter(g => g.how === 'timeout').length / (W.length || 1) };
}
