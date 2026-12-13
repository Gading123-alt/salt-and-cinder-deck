// SALT & CINDER — presentation. Canvas brine-and-ember backdrop, DOM cards,
// keyboard 1-9 to play, E to end turn, click a foe to target it.
// Screenshot modes (?shot=title|map|fight|reward) stage a rich real state
// from the engine itself, so the dossier shows the game that actually runs.
import { newRun, enterNode, playCard, endTurn, takeReward, resolveEvent, cardDef, cindersIn, CARDS, RELICS } from './engine.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
let run = newRun(Number(params.get('seed') || 7));
let started = false;

// ---- backdrop: layered brine, salt flats, drifting embers, film grain ----
const cv = document.getElementById('bg'), ctx = cv.getContext('2d');
let W, H, embers = [];
function resize() {
  W = cv.width = innerWidth; H = cv.height = innerHeight;
  embers = Array.from({ length: 260 }, (_, i) => ({ x: (i * 137.5) % W, y: (i * 89.3) % H, r: 0.6 + (i % 5) * 0.5, s: 0.15 + (i % 7) * 0.06, p: i * 1.7 }));
}
addEventListener('resize', resize); resize();
function paint(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#070b16'); g.addColorStop(0.45, '#12203a'); g.addColorStop(0.72, '#2a1c14'); g.addColorStop(1, '#0b0e14');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // moon + halo
  const mx = W * 0.82, my = H * 0.16;
  const halo = ctx.createRadialGradient(mx, my, 10, mx, my, 240);
  halo.addColorStop(0, 'rgba(255,233,176,.85)'); halo.addColorStop(0.25, 'rgba(255,190,90,.28)'); halo.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = halo; ctx.fillRect(mx - 260, my - 260, 520, 520);
  ctx.fillStyle = '#f7e7bd'; ctx.beginPath(); ctx.arc(mx, my, 44, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(180,150,90,.35)';
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(mx - 26 + (i * 13) % 52, my - 20 + (i * 17) % 44, 3 + (i % 4) * 2.4, 0, 7); ctx.fill(); }
  // salt-flat ridges, three depths
  for (let layer = 0; layer < 3; layer++) {
    ctx.beginPath();
    const base = H * (0.58 + layer * 0.13);
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 14) {
      const y = base + Math.sin(x * 0.004 + layer * 2.1) * 34 + Math.sin(x * 0.021 + layer) * 9 + Math.sin(x * 0.11) * 2.2;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H); ctx.closePath();
    ctx.fillStyle = ['#1b2a44', '#241a12', '#0d0f16'][layer]; ctx.fill();
    ctx.strokeStyle = `rgba(255,${170 - layer * 30},90,${0.35 - layer * 0.09})`; ctx.lineWidth = 1.4; ctx.stroke();
  }
  // cathedral spires on the horizon
  ctx.fillStyle = '#0a0f1c';
  for (let i = 0; i < 14; i++) {
    const x = (i / 14) * W + Math.sin(i * 7.3) * 26, h = 60 + ((i * 53) % 130), w = 16 + (i % 3) * 9;
    ctx.fillRect(x, H * 0.60 - h, w, h);
    ctx.beginPath(); ctx.moveTo(x - 3, H * 0.60 - h); ctx.lineTo(x + w / 2, H * 0.60 - h - 34 - (i % 4) * 9); ctx.lineTo(x + w + 3, H * 0.60 - h); ctx.fill();
    ctx.fillStyle = 'rgba(255,190,90,.75)';
    for (let wy = 0; wy < 4; wy++) if ((i + wy) % 3) ctx.fillRect(x + w / 2 - 2, H * 0.60 - h + 14 + wy * 22, 4, 7);
    ctx.fillStyle = '#0a0f1c';
  }
  // embers
  for (const e of embers) {
    const y = (e.y - t * e.s * 0.06) % H, x = e.x + Math.sin(t * 0.001 + e.p) * 16;
    ctx.fillStyle = `rgba(255,${140 + Math.floor(70 * Math.sin(e.p + t * 0.004))},60,${0.35 + 0.4 * Math.abs(Math.sin(e.p))})`;
    ctx.beginPath(); ctx.arc(x, y < 0 ? y + H : y, e.r, 0, 7); ctx.fill();
  }
  // grain
  ctx.fillStyle = 'rgba(255,255,255,.05)';
  for (let i = 0; i < 900; i++) ctx.fillRect((i * 613.7 + t * 0.01) % W, (i * 389.1) % H, 1.3, 1.3);
  if (!params.has('shot')) requestAnimationFrame(paint);
}
requestAnimationFrame(paint);

// ---- rendering ----
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function header() {
  const relics = run.relics.map(id => { const r = RELICS.find(x => x.id === id); return `<span class="pill" title="${esc(r.text)}">${r.icon} ${esc(r.name)}</span>`; }).join('');
  return `<header><h1>SALT &amp; CINDER<small>EVERY CARD BURNS TWICE</small></h1>
  <div class="stats"><span class="pill">♥ <b>${run.hp}/${run.maxHp}</b></span><span class="pill">◉ <b>${run.gold}</b> gold</span>
  <span class="pill">▦ <b>${run.salt}</b> salt</span><span class="pill">🂠 <b>${run.deck.length}</b> deck</span>
  <span class="pill">floor <b>${Math.max(0, run.atRow + 1)}/12</b></span>${relics}</div></header>`;
}
function cardHtml(card, i, playable) {
  const d = cardDef(card);
  const cant = !playable || d.unplayable || (run.fight && d.cost > run.fight.energy);
  return `<div class="card ${cant ? 'cant' : ''} ${card.id === 'cinder' ? 'cinder' : ''}" style="--h:${d.hue}" data-play="${i}" title="key ${i + 1}">
    <div class="cost">${d.unplayable ? '—' : d.cost}</div><div class="art">${d.icon}</div>
    <h3>${esc(d.name)}</h3><div class="kind">${d.kind}</div><p>${esc(d.text)}</p></div>`;
}
function logHtml() { return `<div id="log">${run.log.slice(-3).map(esc).join('<br>')}</div>`; }
function footer() { return `<footer><span>keys 1–9 play a card · E ends the turn · click a foe to aim</span><span>seed ${run.seed} · kills ${run.kills} · the deck smoulders</span></footer>`; }

function render() {
  if (!started) {
    app.innerHTML = `${header()}<div id="main"><div class="title-screen">
      <div class="big">SALT &amp; CINDER</div><div class="sub">EVERY CARD BURNS TWICE</div>
      <p style="font-size:19px;max-width:760px;margin:auto;line-height:1.55">A roguelike deckbuilder on a drowned salt flat. Every card you play leaves
      <b style="color:#ffb84d">cinder</b> in your discard — dead weight that clogs your hand, until you <b style="color:#ffb84d">kindle</b> it all at once.</p>
      <div class="rules">
        <div><b>♨ The smoulder</b>Played cards drop cinder into discard. Long fights bury you in ash — or arm you with it.</div>
        <div><b>⚔ Intents, honestly</b>Every foe shows its next move. Block the toll, race the screech, mirror the breach.</div>
        <div><b>🐋 Twelve floors</b>Fights, elites, shops, rests and confessions of ash — then the Salt Leviathan sings.</div>
      </div>
      <button id="start">▶ &nbsp;BEGIN THE RUN</button>
      <p style="margin-top:14px;color:#b8a888">mouse + keyboard · fully offline · one run, no saves, no mercy</p>
    </div></div>${footer()}`;
    document.getElementById('start').onclick = () => { started = true; render(); };
    return;
  }
  let body = '';
  if (run.screen === 'map') {
    const icons = { fight: '⚔', elite: '♛', boss: '🐋', shop: '◉', rest: '♨', event: '?' };
    body = `<div class="map">${run.rows.map((row, r) => `<div class="maprow">${row.map((n, i) =>
      `<div class="node ${n.kind} ${r === run.atRow + 1 ? 'avail' : ''} ${n.done ? 'done' : ''}" data-node="${r}:${i}" title="${n.kind}">${icons[n.kind]}</div>`).join('')}</div>`).join('')}</div>
      <p style="text-align:center;font-size:18px;margin-top:12px">Choose the next floor — the Leviathan waits at the top. ⚔ fight · ♛ elite · ◉ shop · ♨ rest · ? confession</p>`;
  } else if (run.screen === 'fight') {
    const f = run.fight;
    body = `<div class="foes">${f.foes.map((foe, i) => foe.dead ? '' : `<div class="foe ${i === f.target ? 'target' : ''}" data-target="${i}">
      <div class="intent">${foe.intent && foe.intent.dmg ? `⚔ ${esc(foe.intent.name)} for ${foe.intent.dmg}` : `✦ ${esc(foe.intent ? foe.intent.name : '…')}`}${foe.poison ? ` · ☠ ${foe.poison}` : ''}${foe.block ? ` · ⛨ ${foe.block}` : ''}</div>
      <div class="body">${foe.icon}</div><div class="name">${esc(foe.name)}</div>
      <div class="hpbar"><i style="width:${Math.max(0, foe.hp / foe.maxHp * 100)}%"></i><span>${Math.max(0, foe.hp)} / ${foe.maxHp}</span></div></div>`).join('')}</div>
      <div class="hero"><span class="face">🧂</span><span>♥ <b>${run.hp}/${run.maxHp}</b></span><span>⛨ block <b>${f.block}</b></span>
      <span>⚡ energy <b>${f.energy}/${f.maxEnergy}</b></span><span>♨ cinder in discard <b>${cindersIn(f)}</b></span>
      <span>draw <b>${f.drawPile.length}</b> · discard <b>${f.discard.length}</b> · turn <b>${f.turn}</b></span>
      ${f.powers.length ? `<span>powers: ${f.powers.join(', ')}</span>` : ''}</div>
      <div id="hand">${f.hand.map((c, i) => cardHtml(c, i, true)).join('') || '<p style="font-size:18px">No cards — end the turn and draw.</p>'}</div>
      <div class="controls"><button id="end">END TURN (E) ⏭</button></div>`;
  } else if (run.screen === 'reward') {
    body = `<div class="panel"><h2>SPOILS OF SALT</h2><p>+${run.reward.gold} gold${run.reward.relic ? ` · relic: <b>${esc(run.reward.relic.name)}</b> — ${esc(run.reward.relic.text)}` : ''}. Take one card into the deck:</p>
      <div class="choices">${run.reward.choices.map((id, i) => cardHtml({ id, up: false }, i, true)).join('')}</div>
      <div class="controls" style="margin-top:18px"><button id="skip">SKIP — KEEP THE DECK LEAN</button></div></div>`;
  } else if (run.screen === 'shop') {
    body = `<div class="panel" style="max-width:1060px"><h2>THE ASH MERCHANT</h2><p>“Everything here burned once. That is why it is honest.” You carry ◉ ${run.gold}.</p>
      <div class="shopgrid" style="margin-top:16px">${run.shopStock.map((s, i) => `<div>${cardHtml({ id: s.id, up: false }, i, run.gold >= s.price)}<div class="price">◉ ${s.price}</div></div>`).join('')}</div>
      <div class="controls" style="margin-top:18px"><button id="leave">LEAVE THE STALL</button></div></div>`;
  } else if (run.screen === 'rest') {
    body = `<div class="panel"><h2>♨ A QUIET FIRE</h2><p>Salt crackles. Nobody is trying to kill you, briefly. ♥ ${run.hp}/${run.maxHp}</p>
      <div class="choices"><button id="heal">REST — HEAL 22</button><button id="smith">SMITH — UPGRADE A CARD</button></div></div>`;
  } else if (run.screen === 'event') {
    body = `<div class="panel"><h2>${esc(run.event.title)}</h2><p>${esc(run.event.body)}</p>
      <div class="choices"><button id="eva">${esc(run.event.a)}</button><button id="evb">${esc(run.event.b)}</button></div></div>`;
  } else if (run.screen === 'victory') {
    body = `<div class="panel"><h2>🐋 THE LEVIATHAN IS SALT</h2><p>You kindled the whole shore and walked out of the ash with ♥ ${run.hp}, ◉ ${run.gold},
      ${run.kills} kills and a deck of ${run.deck.length} that will never quite cool down.</p>
      <div class="choices"><button id="again">▶ NEW RUN</button></div></div>`;
  } else if (run.screen === 'dead') {
    body = `<div class="panel"><h2>☠ BURIED IN CINDER</h2><p>Floor ${run.atRow + 1} of 12 · ${run.kills} kills · the tide takes the deck back, still warm.</p>
      <div class="choices"><button id="again">▶ TRY ANOTHER SEED</button></div></div>`;
  }
  app.innerHTML = `${header()}<div id="main">${body}</div>${logHtml()}${footer()}`;
  wire();
}

function wire() {
  app.querySelectorAll('[data-node]').forEach(el => el.onclick = () => {
    const [r, i] = el.dataset.node.split(':').map(Number);
    if (r === run.atRow + 1) { enterNode(run, run.rows[r][i]); render(); }
  });
  app.querySelectorAll('[data-target]').forEach(el => el.onclick = () => { run.fight.target = Number(el.dataset.target); render(); });
  app.querySelectorAll('[data-play]').forEach(el => el.onclick = () => {
    const i = Number(el.dataset.play);
    if (run.screen === 'fight') { playCard(run, i); render(); }
    else if (run.screen === 'reward') { takeReward(run, i); render(); }
    else if (run.screen === 'shop') {
      const s = run.shopStock[i];
      if (s && run.gold >= s.price) { run.gold -= s.price; run.deck.push({ uid: Date.now() + i, id: s.id, up: false }); run.shopStock.splice(i, 1); }
      render();
    }
  });
  const on = (id, fn) => { const el = document.getElementById(id); if (el) el.onclick = fn; };
  on('end', () => { endTurn(run); render(); });
  on('skip', () => { takeReward(run, -1); render(); });
  on('leave', () => { run.shopStock = null; run.screen = 'map'; render(); });
  on('heal', () => { run.hp = Math.min(run.maxHp, run.hp + 22); run.screen = 'map'; render(); });
  on('smith', () => { const c = run.deck.find(x => !x.up && x.id !== 'cinder'); if (c) c.up = true; run.screen = 'map'; render(); });
  on('eva', () => { resolveEvent(run, 'a'); render(); });
  on('evb', () => { resolveEvent(run, 'b'); render(); });
  on('again', () => { run = newRun(Math.floor(Math.random() * 99999) + 1); started = true; render(); });
}
addEventListener('keydown', e => {
  if (!started) { if (e.key === 'Enter' || e.key === ' ') { started = true; render(); } return; }
  if (run.screen !== 'fight') return;
  if (e.key >= '1' && e.key <= '9') { playCard(run, Number(e.key) - 1); render(); }
  if (e.key === 'e' || e.key === 'E' || e.key === ' ') { endTurn(run); render(); }
});

// ---- staged screenshot states, built by really playing the engine ----
const shot = params.get('shot');
if (shot === 'map') { started = true; enterNode(run, run.rows[0][0]); run.screen = 'map'; run.atRow = 2; run.rows[0].forEach(n => n.done = true); run.rows[1].forEach(n => n.done = true); run.rows[2].forEach(n => n.done = true); run.relics = ['kettle', 'tideglass']; run.gold = 214; }
if (shot === 'fight') {
  started = true; run.relics = ['kettle', 'bellows']; run.atRow = 5; run.gold = 187;
  enterNode(run, { kind: 'elite', row: 5, col: 0, done: true });
  // play a few real cards so cinder, block and intents are all on screen
  for (let k = 0; k < 3; k++) { const i = run.fight.hand.findIndex(c => !CARDS[c.id].unplayable && CARDS[c.id].cost <= run.fight.energy && c.id !== 'kindle'); if (i >= 0) playCard(run, i); }
  endTurn(run); // fresh hand of five, cinder already smouldering in discard
}
if (shot === 'reward') {
  started = true; run.atRow = 6; run.gold = 263; run.relics = ['kettle'];
  run.reward = { gold: 74, choices: ['kindle', 'storm', 'cathedral'], relic: RELICS[1] }; run.screen = 'reward';
}
render();
window.__salt = { get run() { return run; }, playCard, endTurn };
