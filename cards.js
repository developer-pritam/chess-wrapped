// Turns the numbers from chess.js into the cards. Add, drop or reword a card here.
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = n => Number(n || 0).toLocaleString();
const pct = (a, b) => Math.floor(a / (b || 1) * 100);
const day = d => new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'long' });
const hour = h => `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`;
const plural = (n, word) => `${fmt(n)} ${word}${n === 1 ? '' : 's'}`;
const nm = s => `<span class="nm">${esc(s)}</span>`;

const bars = (list, small) => { const max = Math.max(...list.map(x => x.n), 1); let done; return `<div class="chart${small ? ' hours' : ''}">${list.map((x, i) => { const top = x.n === max && !done && (done = true); return `<div class="c${top ? ' pk' : ''}">${!small || top ? `<span class="v">${fmt(x.n)}</span>` : ''}<div class="b" style="--h:${(x.n / max).toFixed(4)};--i:${i}"></div><span class="l">${x.label}</span></div>`; }).join('')}</div>`; };
const rows = list => { const max = Math.max(...list.map(r => r[2])) || 1; return `<div class="rows">${list.map(([name, right, n, badge], i) => `<div class="row rv"><span class="n">${i + 1}</span><span class="who">${name}${badge ? `<small>${badge}</small>` : ''}</span><span class="ct">${right}</span><span class="track"></span><span class="bar" style="width:${(n / max * 100).toFixed(1)}%;--i:${i}"></span></div>`).join('')}</div>`; };
const tile = (big, small, fill, cls = 'rv') => `<div class="tile ${fill ? 'fill ' : ''}${cls}"><b>${big}</b><span>${small}</span></div>`;
const board = (key, a, b) => `<div class="board rv"><div class="side"><span>${a}</span></div><canvas width="720" height="720" data-game="${key}"></canvas><div class="side"><span>${b}</span></div></div>`;
const card = (theme, id, kick, o) => `<section class="s t-${theme} ${o.cls || ''}" data-id="${id}" ${o.tick ? `data-tick="${esc(o.tick)}"` : ''} ${o.stk ? `data-stk="${esc(o.stk)}"` : ''} ${o.fx ? `data-fx="${o.fx}"` : ''}><div class="hd"><div class="kick rv">${kick}</div>${o.hd || ''}</div><div class="viz">${o.viz || ''}</div><div class="ft">${o.ft ? `<p class="rv">${o.ft}</p>` : ''}${o.end || ''}</div></section>`;

function persona(S) {
  const night = [23, 0, 1, 2, 3].reduce((a, h) => a + S.hours[h].n, 0) / S.total;
  if (S.fast >= .95 && S.total > 300) return ['Speed Addict', `${Math.floor(S.fast * 100)}% of your games were five minutes a side or less.`];
  if (night > .35) return ['Midnight Knight', 'Your best ideas arrive after 11 pm. So do your blunders.'];
  if (S.clock > .35) return ['Clock Thief', `${pct(S.clock, 1)}% of your wins came because the other clock ran out.`];
  if (S.D / S.total > .12) return ['Peace Treaty', `${plural(S.D, 'draw')}. You shake hands more than you checkmate.`];
  if (S.total > 1500) return ['Board Resident', 'You don’t play chess. You live there.'];
  if (S.lossRun.n >= 8) return ['One More Game', `You once lost ${S.lossRun.n} in a row, and kept clicking New Game.`];
  return ['Quiet Assassin', 'Few games, no fuss, plenty of damage.'];
}

// The numbers on the shareable picture. No opponents' names.
function summary(S) {
  const [title, line] = persona(S), hrs = Math.floor(S.hoursPlayed), top = S.peaks[0];
  return { site: 'Chess Wrapped', who: (S.title ? S.title + ' ' : '') + S.user, when: String(S.year), title: 'The ' + title, line, link: 'developerpritam.in/chess-wrapped',
    stats: [[fmt(S.total), S.total === 1 ? 'game' : 'games'], [pct(S.W, S.total) + '%', 'won'], hrs ? [fmt(hrs), hrs === 1 ? 'hour of chess' : 'hours of chess'] : [fmt(S.days), S.days === 1 ? 'day played' : 'days played'], [fmt(S.winRun.n), S.winRun.n === 1 ? 'win in a row' : 'wins in a row'], ...(top ? [[fmt(top.top), `top ${top.speed} rating`]] : []), ...(S.accuracy ? [[S.accuracy.mean.toFixed(1) + '%', 'accuracy']] : [])],
    chart: { label: 'Games by hour', list: S.hours.map((h, i) => ({ n: h.n, label: i % 6 ? '' : hour(i) })) } };
}

function buildCards(S) {
  const out = [], add = (...a) => out.push(card(...a)), month = d => d.toLocaleDateString(undefined, { month: 'long' });
  const topMonth = S.months.reduce((a, b) => b.n > a.n ? b : a), hrs = Math.floor(S.hoursPlayed), nonstop = S.hoursPlayed / 24;
  add('tomato', 'cover', 'Your year on Chess.com', { cls: 's-cover', tick: `${S.year} Wrapped ♞ ${S.user} ♞`, fx: 'pieces',
    hd: `<div class="me rv">${S.avatar ? `<img src="${esc(S.avatar)}" alt="">` : ''}<b>${S.title ? `<i>${esc(S.title)}</i> ` : ''}${esc(S.user)}</b></div><div><div class="yr" aria-label="${S.year}">${[...String(S.year)].map(d => `<span>${d}</span>`).join('')}</div><h1>Wrapped</h1></div>`,
    viz: '<button class="cta" id="start">Play my year</button>', ft: `Counted from your public games, <b>${day(S.first)} to ${day(S.last)}</b>.` });
  add('ink', 'games', 'Games', { tick: 'New game ♟ New game ♟', stk: `${S.days}|days`, fx: 'pieces', hd: '<h2>You sat down for</h2>', viz: `<div class="big" data-n="${S.total}">${fmt(S.total)}</div><h2>${S.total === 1 ? 'game.' : 'games.'}</h2>`,
    ft: `You played on <b>${fmt(S.days)} of ${S.span} days</b>. Your biggest was <b>${day(+S.big.key)}</b>, with ${plural(S.big.n, 'game')}.` });
  if (hrs > 1) add('cobalt', 'time', 'Time at the board', { tick: 'Tick tock ♜ Tick tock ♜', fx: 'clock', hd: `<div class="big" data-n="${hrs}">${fmt(hrs)}</div><h2>hours of chess.</h2>`,
    viz: `<div class="tiles">${nonstop >= 1 ? tile(nonstop.toFixed(nonstop < 10 ? 1 : 0), 'days, if you never stopped', 1) : tile(fmt(Math.round(S.hoursPlayed / 2)), 'films you could have watched', 1)}${tile(fmt(S.moves), 'moves in your games')}</div>`, ft: 'From the first move to the last, daily games not counted.' });
  add('night', 'months', 'Games by month', { tick: `${month(topMonth.at)} ♝ ${month(topMonth.at)} ♝`, hd: `<h2>${month(topMonth.at)} was <em>serious.</em></h2>`, viz: bars(S.months.map(m => ({ n: m.n, label: month(m.at)[0] }))), ft: `That’s <b>${plural(topMonth.n, 'game')}</b> in one month.` });
  add('sun', 'results', 'Results', { tick: 'Win ♛ Lose ♙ Draw ♗', hd: `<h2>You won <em>${pct(S.W, S.total)}%</em> of them.</h2>`,
    viz: `<div class="tri rv"><i style="flex:${S.W}" class="w"></i><i style="flex:${S.D}" class="d"></i><i style="flex:${S.L}" class="l"></i></div><div class="tiles three">${tile(fmt(S.W), 'won', 1)}${tile(fmt(S.D), 'drawn')}${tile(fmt(S.L), 'lost')}</div>`, ft: S.ways.length ? `Most of your wins came <b>${S.ways[0][0]}</b> (${fmt(S.ways[0][1])}).` : '' });
  if (S.accuracy) { const A = S.accuracy, p = x => x.toFixed(1).replace('.0', '') + '%'; add('night', 'accuracy', 'Accuracy', { tick: 'Best move ♕ Oops ♟', hd: `<h2>You played at <em>${p(A.mean)}</em> accuracy.</h2>`, viz: bars(A.bands),
    ft: `Your cleanest game scored <b>${p(A.top.acc)}</b>. Your messiest scored <b>${p(A.low.acc)}</b>.${A.win && A.loss ? ` You average ${p(A.win)} when you win and ${p(A.loss)} when you lose.` : ''}` }); }
  if (S.winRun.n > 2) add('mint', 'streak', 'Longest win streak', { tick: 'Won ♛ Won ♛ Won ♛', stk: 'In a|row', fx: 'pieces', hd: `<div class="big" data-n="${S.winRun.n}">${S.winRun.n}</div><h2>wins in a row.</h2>`,
    viz: `<div class="pips">${Array.from({ length: Math.min(100, S.winRun.n) }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div>`, ft: `From <b>${day(S.winRun.from)} to ${day(S.winRun.to)}</b>. Your longest losing streak was ${S.lossRun.n}.` });
  const busy = S.hours.map((h, i) => ({ ...h, i })).filter(h => h.n >= Math.max(5, S.total * .01)).sort((a, b) => a.w / a.n - b.w / b.n);
  if (busy.length > 2) { const bad = busy[0], good = busy.at(-1); add('ink', 'hours', 'Games by hour', { cls: 'rosy', tick: `${hour(bad.i)}? No. ♟ ${hour(bad.i)}? No. ♟`, fx: 'clock', hd: `<h2>Don’t play at <em>${hour(bad.i)}.</em></h2>`,
    viz: bars(S.hours.map((h, i) => ({ n: h.n, label: i % 6 ? '' : hour(i).replace(' ', '').replace('m', '') })), true), ft: `You win <b>${pct(bad.w, bad.n)}%</b> then. At ${hour(good.i)} you win <b>${pct(good.w, good.n)}%</b>.` }); }
  if (S.openings.length > 2) add('rose', 'openings', 'Openings', { tick: S.openings.slice(0, 3).map(o => o.key).join(' ♗ ') + ' ♗', hd: '<h2>How your games <em>begin.</em></h2>', viz: rows(S.openings.map(o => [esc(o.key), fmt(o.n), o.n, `${pct(o.W, o.n)}% won`])) });
  if (S.rivals.length > 2 && S.rivals[0].n > 2) add('cobalt', 'rivals', 'Rivals', { tick: 'Rematch? ♞ Rematch? ♞', hd: '<h2>The people you <em>can’t quit.</em></h2>', viz: rows(S.rivals.map(r => [nm(r.key), `${r.W}–${r.L}`, r.n])), ft: `Your wins, then theirs. You faced ${plural(S.people, 'player')} this year.` });
  if (S.mate) add('paper', 'mate', 'Fastest checkmate', { tick: 'Checkmate ♚ Checkmate ♚', hd: `<h2>Over in <em>${plural(Math.ceil(S.mate.plies / 2), 'move')}.</em></h2>`, viz: board('mate', nm(S.mate.opp) + ` (${S.mate.their})`, `You (${S.mate.my})`) });
  if (S.best) add('mint', 'best', 'Biggest scalp', { tick: `${S.best.their} ♛ ${S.best.their} ♛`, hd: `<h2>You beat a <em>${fmt(S.best.their).replace(/\D/g, '')}.</em></h2>`, viz: board('best', nm(S.best.opp) + ` (${S.best.their})`, `You (${S.best.my})`) });
  if (S.worst) { const gap = S.worst.my - S.worst.their; add('ink', 'worst', 'We need to talk about this one', { cls: 'red', tick: 'Ouch ♟ Ouch ♟ Ouch ♟', hd: `<h2>You lost to <em>${gap > 0 ? `a ${S.worst.their}.` : 'only stronger players.'}</em></h2>`, viz: board('worst', nm(S.worst.opp) + ` (${S.worst.their})`, `You (${S.worst.my})`),
    ft: gap > 0 ? `That’s <b>${fmt(gap)} points</b> below you.${S.worstTimes > 1 ? ` It happened <b>${S.worstTimes} times</b>.` : ''}${S.worst.rated ? '' : ' It was a casual game, but still.'}` : '' }); }
  const [title, line] = persona(S);
  add('tomato', 'end', `Your ${S.year} chess title`, { cls: 's-end', tick: `Good game ♚ ${S.year} ♚`, hd: `<h2>The ${title}</h2><p class="rv">${line}</p>`,
    viz: `<div class="tiles">${tile(fmt(S.total), 'games', 1, 'pop')}${tile(fmt(S.W), 'wins', 1, 'pop')}${hrs ? tile(fmt(hrs), hrs === 1 ? 'hour' : 'hours', 0, 'pop') : tile(fmt(S.days), S.days === 1 ? 'day' : 'days', 0, 'pop')}${S.peaks[0] ? tile(S.peaks[0].top, `top ${S.peaks[0].speed} rating`, 0, 'pop') : tile(S.winRun.n, 'best streak', 0, 'pop')}</div>` });
  return out.join('');
}
