// SALT & CINDER — engine. Pure logic, no DOM: the same module the browser
// plays is the module the cold-play harness drives headlessly to a full run.
// One sharp mechanic: every card you play leaves CINDER in your discard.
// Cinder cards are dead weight — unless you burn them: playing a card whose
// text says "kindle" ignites every cinder in discard for damage and energy.
// Your deck literally smoulders; the longer the fight, the hotter it gets,
// and the more clogged your hand becomes. Greed and fuel are the same pile.

export function mulberry(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const CARDS = {
  strike:    { name: 'Salt Strike', cost: 1, kind: 'attack', icon: '⚔', hue: 18,  text: 'Deal 6 damage.', dmg: 6 },
  guard:     { name: 'Brine Guard', cost: 1, kind: 'skill',  icon: '⛨', hue: 205, text: 'Gain 7 block.', block: 7 },
  ember:    { name: 'Ember Flick', cost: 0, kind: 'attack', icon: '✦', hue: 32,  text: 'Deal 3 damage. Draw 1.', dmg: 3, draw: 1 },
  kindle:    { name: 'Kindle', cost: 1, kind: 'skill', icon: '♨', hue: 8,   text: 'Ignite ALL cinder in discard: 4 damage each, +1 energy per 2.', kindle: true },
  saltwall:  { name: 'Salt Wall', cost: 2, kind: 'skill', icon: '▦', hue: 190, text: 'Gain 14 block. Gain 1 Salt.', block: 14, salt: 1 },
  lance:     { name: 'Cinder Lance', cost: 2, kind: 'attack', icon: '➶', hue: 0,  text: 'Deal 11 damage. +2 per cinder in discard.', dmg: 11, perCinder: 2 },
  sift:      { name: 'Sift the Ash', cost: 1, kind: 'skill', icon: '≋', hue: 260, text: 'Draw 2. Exhaust 1 cinder from discard, gain 1 energy.', draw: 2, sift: true },
  brinebite: { name: 'Brine Bite', cost: 1, kind: 'attack', icon: '☠', hue: 130, text: 'Deal 4 damage. Apply 3 Poison.', dmg: 4, poison: 3 },
  pyre:      { name: 'Walking Pyre', cost: 2, kind: 'power', icon: '♛', hue: 45,  text: 'Power: at turn start, ignite 1 cinder for 5 damage.', power: 'pyre' },
  tide:      { name: 'Second Tide', cost: 1, kind: 'skill', icon: '〜', hue: 175, text: 'Gain 5 block. Draw 1. +1 energy next turn.', block: 5, draw: 1, nextEnergy: 1 },
  execution: { name: 'Salt Execution', cost: 3, kind: 'attack', icon: '✂', hue: 350, text: 'Deal 18 damage. If it kills, heal 6.', dmg: 18, healOnKill: 6 },
  mirror:    { name: 'Mirror of Brine', cost: 1, kind: 'skill', icon: '◐', hue: 220, text: 'Gain block equal to enemy intent. Draw 1.', mirror: true, draw: 1 },
  feast:     { name: 'Ash Feast', cost: 1, kind: 'skill', icon: '♨', hue: 90,  text: 'Exhaust up to 3 cinder: heal 3 each.', feast: true },
  storm:     { name: 'Cinder Storm', cost: 2, kind: 'attack', icon: '❋', hue: 275, text: 'Deal 5 damage to ALL enemies. Twice if 4+ cinder.', dmg: 5, all: true, storm: true },
  anchor:    { name: 'Anchor Drop', cost: 2, kind: 'attack', icon: '⚓', hue: 200, text: 'Deal 9 damage. Enemy loses 4 Strength.', dmg: 9, weaken: 4 },
  veil:      { name: 'Veil of Smoke', cost: 0, kind: 'skill', icon: '☁', hue: 240, text: 'Gain 4 block. Exhaust.', block: 4, exhaust: true },
  tithe:     { name: 'Blood Tithe', cost: 0, kind: 'skill', icon: '♥', hue: 330, text: 'Lose 3 HP. Gain 2 energy. Draw 1.', selfDmg: 3, energy: 2, draw: 1 },
  cathedral: { name: 'Salt Cathedral', cost: 3, kind: 'power', icon: '♜', hue: 55,  text: 'Power: block no longer expires. +2 Salt.', power: 'cathedral', salt: 2 },
  cinder:    { name: 'Cinder', cost: 9, kind: 'cinder', icon: '·', hue: 20,  text: 'Dead weight. Kindle it, sift it, feast on it — or drown in it.', unplayable: true },
};
export const REWARD_POOL = ['kindle','lance','sift','brinebite','pyre','tide','execution','mirror','feast','storm','anchor','veil','tithe','cathedral','saltwall','ember'];
export const RELICS = [
  { id: 'kettle', name: 'Black Kettle', icon: '♨', text: 'Start each fight with 2 cinder already smouldering.' },
  { id: 'bellows', name: 'Copper Bellows', icon: '≋', text: 'Kindle deals +2 damage per cinder.' },
  { id: 'tideglass', name: 'Tide Glass', icon: '◐', text: '+1 energy on turn 1 of every fight.' },
  { id: 'saltheart', name: 'Salt Heart', icon: '♥', text: 'Heal 4 after every fight.' },
  { id: 'ashcloak', name: 'Ash Cloak', icon: '☁', text: 'Start each fight with 8 block.' },
  { id: 'ledger', name: 'Burned Ledger', icon: '▦', text: 'Card rewards offer 4 choices instead of 3.' },
];
export const ENEMIES = [
  { id: 'gull', name: 'Grave Gull', icon: '🕊', hp: 34, moves: [['peck', 7], ['screech', 0], ['peck', 9]] },
  { id: 'crab', name: 'Cathedral Crab', icon: '🦀', hp: 52, moves: [['claw', 9], ['shell', 0], ['claw', 12]] },
  { id: 'widow', name: 'Brine Widow', icon: '🕷', hp: 44, moves: [['bite', 8], ['web', 5], ['bite', 11]] },
  { id: 'bell', name: 'Drowned Bell', icon: '🔔', hp: 68, moves: [['toll', 11], ['toll', 13], ['silence', 0]] },
  { id: 'saint', name: 'Saint of Ash', icon: '♛', hp: 96, moves: [['judge', 14], ['absolve', 0], ['judge', 17], ['pyre', 10]] },
  { id: 'leviathan', name: 'THE SALT LEVIATHAN', icon: '🐋', hp: 150, moves: [['breach', 16], ['undertow', 9], ['breach', 20], ['sing', 0]] },
];

let uid = 1;
export function makeCard(id, upgraded = false) { return { uid: uid++, id, up: upgraded }; }
export function cardDef(c) {
  const d = { ...CARDS[c.id] };
  if (c.up) { if (d.dmg) d.dmg += 3; if (d.block) d.block += 3; d.name += '+'; }
  return d;
}

export function newRun(seed = 1) {
  const rng = mulberry(seed * 7919 + 13);
  const deck = [];
  for (let i = 0; i < 5; i++) deck.push(makeCard('strike'));
  for (let i = 0; i < 4; i++) deck.push(makeCard('guard'));
  deck.push(makeCard('ember'), makeCard('kindle'), makeCard('kindle'), makeCard('tide'), makeCard('sift'));
  const rows = [];
  const kinds = ['fight','fight','event','fight','shop','elite','rest','fight','event','elite','rest','boss'];
  for (let r = 0; r < kinds.length; r++) {
    const n = r === kinds.length - 1 ? 1 : 2 + Math.floor(rng() * 2);
    const row = [];
    for (let i = 0; i < n; i++) {
      let k = kinds[r];
      if (r > 0 && r < kinds.length - 1 && rng() < 0.22) k = ['fight','event','shop','rest'][Math.floor(rng() * 4)];
      row.push({ kind: k, row: r, col: i, done: false });
    }
    rows.push(row);
  }
  return {
    seed, rng, hp: 86, maxHp: 86, gold: 99, salt: 0, deck, relics: [], potions: ['ember tonic'],
    rows, atRow: -1, screen: 'map', fight: null, log: ['The tide left a deck on the shore. It is still warm.'],
    kills: 0, floors: 0, over: false, won: false, reward: null, shopStock: null, event: null,
  };
}

function shuffle(rng, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

export function startFight(run, kind) {
  const depth = run.atRow;
  const pool = kind === 'boss' ? [ENEMIES[5]] : kind === 'elite' ? [ENEMIES[3], ENEMIES[4]] : ENEMIES.slice(0, 3 + Math.min(2, Math.floor(depth / 4)));
  const count = kind === 'boss' || kind === 'elite' ? 1 : (run.rng() < 0.35 && depth > 1 ? 2 : 1);
  const foes = [];
  for (let i = 0; i < count; i++) {
    const base = pool[Math.floor(run.rng() * pool.length)];
    const scale = 0.82 + depth * 0.045 + (kind === 'elite' ? 0.25 : 0);
    foes.push({ ...base, hp: Math.round(base.hp * scale), maxHp: Math.round(base.hp * scale), block: 0, poison: 0, weak: 0, moveIdx: Math.floor(run.rng() * base.moves.length), intent: null });
  }
  const drawPile = shuffle(run.rng, run.deck.map(c => ({ ...c })));
  const f = {
    kind, foes, drawPile, hand: [], discard: [], exhaust: [], energy: 3, maxEnergy: 3,
    block: run.relics.includes('ashcloak') ? 8 : 0, turn: 0, powers: [], nextEnergy: 0, target: 0, over: false,
  };
  if (run.relics.includes('kettle')) f.discard.push(makeCard('cinder'), makeCard('cinder'));
  run.fight = f; run.screen = 'fight';
  beginTurn(run);
  run.log.push(`${foes.map(x => x.name).join(' + ')} rises from the brine.`);
  return f;
}

export function cindersIn(f) { return f.discard.filter(c => c.id === 'cinder').length; }

function drawCards(run, n) {
  const f = run.fight;
  for (let i = 0; i < n; i++) {
    if (!f.drawPile.length) { f.drawPile = shuffle(run.rng, f.discard); f.discard = []; }
    if (!f.drawPile.length) return;
    if (f.hand.length < 10) f.hand.push(f.drawPile.pop());
  }
}

function damageFoe(run, foe, amount) {
  let dmg = Math.max(0, amount);
  const absorbed = Math.min(foe.block, dmg); foe.block -= absorbed; dmg -= absorbed;
  foe.hp -= dmg;
  if (foe.hp <= 0 && !foe.dead) { foe.dead = true; run.kills++; run.log.push(`${foe.name} dissolves into salt.`); }
  return dmg;
}

export function beginTurn(run) {
  const f = run.fight;
  f.turn++;
  if (!f.powers.includes('cathedral')) f.block = 0;
  f.energy = f.maxEnergy + f.nextEnergy + (f.turn === 1 && run.relics.includes('tideglass') ? 1 : 0);
  f.nextEnergy = 0;
  if (f.powers.includes('pyre')) {
    const i = f.discard.findIndex(c => c.id === 'cinder');
    if (i >= 0) { f.discard.splice(i, 1); const t = f.foes.find(x => !x.dead); if (t) { damageFoe(run, t, 5); run.log.push('Walking Pyre ignites a cinder: 5 damage.'); } }
  }
  for (const foe of f.foes) {
    if (foe.dead) continue;
    if (foe.poison > 0) { damageFoe(run, foe, foe.poison); foe.poison = Math.max(0, foe.poison - 1); }
    const mv = foe.moves[foe.moveIdx % foe.moves.length];
    foe.intent = { name: mv[0], dmg: Math.max(0, mv[1] - foe.weak) };
  }
  drawCards(run, 5);
  checkFightEnd(run);
}

export function playCard(run, handIdx, targetIdx = null) {
  const f = run.fight;
  if (!f || f.over) return false;
  const card = f.hand[handIdx];
  if (!card) return false;
  const d = cardDef(card);
  if (d.unplayable || d.cost > f.energy) return false;
  const target = f.foes[targetIdx ?? f.target] && !f.foes[targetIdx ?? f.target].dead
    ? f.foes[targetIdx ?? f.target] : f.foes.find(x => !x.dead);
  f.energy -= d.cost;
  f.hand.splice(handIdx, 1);
  if (d.selfDmg) run.hp -= d.selfDmg;
  if (d.energy) f.energy += d.energy;
  if (d.nextEnergy) f.nextEnergy += d.nextEnergy;
  if (d.salt) run.salt += d.salt;
  if (d.block) f.block += d.block;
  if (d.mirror && target) f.block += target.intent ? target.intent.dmg : 0;
  if (d.power && !f.powers.includes(d.power)) f.powers.push(d.power);
  if (d.kindle) {
    const n = cindersIn(f);
    const per = 4 + (run.relics.includes('bellows') ? 2 : 0);
    f.discard = f.discard.filter(c => c.id !== 'cinder');
    if (target && n) damageFoe(run, target, per * n);
    f.energy += Math.floor(n / 2);
    run.log.push(`Kindle ignites ${n} cinder for ${per * n} damage.`);
  }
  if (d.sift) {
    const i = f.discard.findIndex(c => c.id === 'cinder');
    if (i >= 0) { f.exhaust.push(f.discard.splice(i, 1)[0]); f.energy += 1; }
  }
  if (d.feast) {
    let eaten = 0;
    f.discard = f.discard.filter(c => { if (c.id === 'cinder' && eaten < 3) { eaten++; return false; } return true; });
    run.hp = Math.min(run.maxHp, run.hp + eaten * 3);
    run.log.push(`Ash Feast: ${eaten} cinder, +${eaten * 3} HP.`);
  }
  if (d.dmg) {
    let dmg = d.dmg + (d.perCinder ? d.perCinder * cindersIn(f) : 0);
    const hits = d.storm && cindersIn(f) >= 4 ? 2 : 1;
    for (let h = 0; h < hits; h++) {
      if (d.all) for (const foe of f.foes) if (!foe.dead) damageFoe(run, foe, dmg);
      else if (target && !target.dead) damageFoe(run, target, dmg);
    }
    if (d.healOnKill && target && target.dead) run.hp = Math.min(run.maxHp, run.hp + d.healOnKill);
  }
  if (d.poison && target) target.poison += d.poison;
  if (d.weaken && target) target.weak += d.weaken;
  if (d.draw) drawCards(run, d.draw);
  // THE mechanic: every played card leaves a cinder behind.
  if (d.exhaust || d.power) f.exhaust.push(card);
  else { f.discard.push(card); f.discard.push(makeCard('cinder')); }
  if (run.hp <= 0) { run.hp = 0; run.over = true; run.screen = 'dead'; }
  checkFightEnd(run);
  return true;
}

export function endTurn(run) {
  const f = run.fight;
  if (!f || f.over) return;
  f.discard.push(...f.hand); f.hand = [];
  for (const foe of f.foes) {
    if (foe.dead || !foe.intent) continue;
    if (foe.intent.dmg > 0) {
      const absorbed = Math.min(f.block, foe.intent.dmg);
      f.block -= absorbed;
      run.hp -= foe.intent.dmg - absorbed;
      run.log.push(`${foe.name} ${foe.intent.name}: ${foe.intent.dmg - absorbed} damage through block.`);
    } else if (foe.intent.name === 'shell' || foe.intent.name === 'absolve' || foe.intent.name === 'sing') {
      foe.block += 10; run.log.push(`${foe.name} hardens (+10 block).`);
    } else if (foe.intent.name === 'screech' || foe.intent.name === 'silence') {
      f.discard.push(makeCard('cinder')); run.log.push(`${foe.name} shakes ash into your discard (+1 cinder).`);
    }
    foe.moveIdx++;
  }
  if (run.hp <= 0) { run.hp = 0; run.over = true; run.screen = 'dead'; return; }
  beginTurn(run);
}

function checkFightEnd(run) {
  const f = run.fight;
  if (!f || f.over) return;
  if (f.foes.every(x => x.dead)) {
    f.over = true;
    const gold = 18 + Math.floor(run.rng() * 22) + (f.kind === 'elite' ? 35 : 0) + (f.kind === 'boss' ? 120 : 0);
    run.gold += gold;
    run.hp = Math.min(run.maxHp, run.hp + 3 + (run.relics.includes('saltheart') ? 4 : 0));
    if (f.kind === 'boss') { run.won = true; run.over = true; run.screen = 'victory'; run.log.push('The Leviathan sings once, then is only salt.'); return; }
    const n = run.relics.includes('ledger') ? 4 : 3;
    const choices = [];
    while (choices.length < n) { const id = REWARD_POOL[Math.floor(run.rng() * REWARD_POOL.length)]; if (!choices.includes(id)) choices.push(id); }
    run.reward = { gold, choices, relic: f.kind === 'elite' ? RELICS.find(r => !run.relics.includes(r.id)) : null };
    run.screen = 'reward';
  }
}

export function takeReward(run, idx) {
  if (run.reward && idx >= 0 && run.reward.choices[idx]) run.deck.push(makeCard(run.reward.choices[idx]));
  if (run.reward && run.reward.relic) run.relics.push(run.reward.relic.id);
  run.reward = null; run.fight = null; run.screen = 'map';
}

export function enterNode(run, node) {
  run.atRow = node.row; run.floors++; node.done = true;
  if (node.kind === 'fight' || node.kind === 'elite' || node.kind === 'boss') startFight(run, node.kind);
  else if (node.kind === 'rest') { run.screen = 'rest'; }
  else if (node.kind === 'shop') {
    const stock = [];
    while (stock.length < 5) { const id = REWARD_POOL[Math.floor(run.rng() * REWARD_POOL.length)]; if (!stock.find(s => s.id === id)) stock.push({ id, price: 45 + Math.floor(run.rng() * 55) }); }
    run.shopStock = stock; run.screen = 'shop';
  } else {
    run.event = [
      { title: 'The Confessional of Ash', body: 'A booth of fused salt. Something inside is still warm, and it knows your name.', a: 'Confess a card (remove a Strike, heal 8)', b: 'Take the warm thing (+1 relic, lose 6 HP)' },
      { title: 'A Lighthouse, Lit From Inside', body: 'The lamp burns with no oil. The stairs are made of discarded hands of cards.', a: 'Climb (upgrade a random card)', b: 'Warm your hands (heal 14)' },
      { title: 'The Ferryman of Cinders', body: 'He poles a boat of pressed ash. "One memory," he says. "Any size."', a: 'Pay 40 gold (gain 2 Salt, draw a rare card)', b: 'Refuse (gain 25 gold from the shore)' },
    ][Math.floor(run.rng() * 3)];
    run.screen = 'event';
  }
}

export function resolveEvent(run, choice) {
  const e = run.event; if (!e) return;
  if (e.title.startsWith('The Confessional')) {
    if (choice === 'a') { const i = run.deck.findIndex(c => c.id === 'strike'); if (i >= 0) run.deck.splice(i, 1); run.hp = Math.min(run.maxHp, run.hp + 8); }
    else { const r = RELICS.find(x => !run.relics.includes(x.id)); if (r) run.relics.push(r.id); run.hp -= 6; }
  } else if (e.title.startsWith('A Lighthouse')) {
    if (choice === 'a') { const c = run.deck[Math.floor(run.rng() * run.deck.length)]; if (c) c.up = true; }
    else run.hp = Math.min(run.maxHp, run.hp + 14);
  } else {
    if (choice === 'a' && run.gold >= 40) { run.gold -= 40; run.salt += 2; run.deck.push(makeCard('cathedral')); }
    else run.gold += 25;
  }
  run.event = null;
  if (run.hp <= 0) { run.hp = 0; run.over = true; run.screen = 'dead'; } else run.screen = 'map';
}

// Greedy cold-play bot: proves a full run is winnable without a human.
export function autoPlayRun(seed = 7) {
  const run = newRun(seed);
  let guard = 0;
  while (!run.over && guard++ < 4000) {
    if (run.screen === 'map') {
      const row = run.rows[run.atRow + 1];
      if (!row) break;
      const node = row.find(n => n.kind === 'rest' && run.hp < 35) || row.find(n => n.kind === 'shop' && run.gold > 120)
        || row.find(n => n.kind === 'event') || row[0];
      enterNode(run, node);
    } else if (run.screen === 'fight') {
      const f = run.fight;
      let acted = true, inner = 0;
      while (acted && !f.over && !run.over && inner++ < 40) {
        acted = false;
        const order = f.hand.map((c, i) => [cardDef(c), i]).filter(([d]) => !d.unplayable && d.cost <= f.energy)
          .sort((a, b) => (b[0].kindle && cindersIn(f) >= 3 ? 99 : (b[0].dmg || 0) + (b[0].block || 0)) - (a[0].kindle && cindersIn(f) >= 3 ? 99 : (a[0].dmg || 0) + (a[0].block || 0)));
        for (const [d, i] of order) {
          if (d.kindle && cindersIn(f) < 3) continue;
          if (playCard(run, i)) { acted = true; break; }
        }
      }
      if (!f.over && !run.over) endTurn(run);
    } else if (run.screen === 'reward') takeReward(run, 0);
    else if (run.screen === 'rest') { run.hp = Math.min(run.maxHp, run.hp + 22); run.screen = 'map'; }
    else if (run.screen === 'shop') {
      const s = run.shopStock.find(x => x.price <= run.gold);
      if (s) { run.gold -= s.price; run.deck.push(makeCard(s.id)); }
      run.shopStock = null; run.screen = 'map';
    } else if (run.screen === 'event') resolveEvent(run, run.hp > 30 ? 'a' : 'b');
    else break;
  }
  return run;
}
