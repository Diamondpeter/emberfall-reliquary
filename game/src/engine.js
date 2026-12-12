// Run state and turn engine: deck, hand, energy, block, powers, rewards.
import { CARD_POOL, STARTER_DECK, DRAFTABLE, cardInstance } from './cards.js';
import { spawnEnemy, currentIntent } from './enemies.js';
import { buildMap, roomById } from './map.js';

export function makeRng(seed){
  let s = seed >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
export function newRun(seed){
  const rng = makeRng(seed);
  return { seed, rng, screen:'map', floor:0, hp:72, maxHp:72, gold:99,
    deck: STARTER_DECK.map(cardInstance), relics:['🏮 Keeper Lantern'],
    map: buildMap(rng), at:null, combat:null, reward:null, log:['The lantern is lit. Choose a room.'],
    kills:0, turns:0 };
}
const shuffle = (rng, a) => { for (let i=a.length-1;i>0;i--){ const j=Math.floor(rng()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };

export function enterRoom(run, room){
  run.at = room.id; run.floor = room.row + 1;
  if (room.kind === 'rest'){ run.screen='rest'; return; }
  if (room.kind === 'shop'){ run.screen='shop'; run.shop = draftChoices(run, 4).map(id=>({id, price:45+Math.floor(run.rng()*50)})); return; }
  if (room.kind === 'treasure'){ run.screen='treasure'; run.gold += 60; run.relics.push('🕯️ Wax Sigil (+draw)'); return; }
  const kinds = room.kind==='boss' ? ['saint'] : room.kind==='elite' ? ['warden','moth']
    : run.floor < 3 ? ['acolyte','moth'] : ['knight','serpent'];
  startCombat(run, kinds.slice(0, room.kind==='fight' && run.floor>2 ? 2 : kinds.length), room.kind);
}
export function startCombat(run, kinds, roomKind){
  run.screen = 'combat';
  run.combat = { roomKind, enemies: kinds.map(k=>spawnEnemy(k, run.floor)),
    drawPile: shuffle(run.rng, [...run.deck]), hand:[], discard:[], exhaust:[],
    energy:3, maxEnergy:3, block:0, thorns:0, energyPerTurn:0, turn:1, selected:null };
  drawCards(run, 5);
  run.log = [`${run.combat.enemies.map(e=>e.name).join(' & ')} bars the way!`];
}
export function drawCards(run, n){
  const c = run.combat;
  for (let i=0;i<n;i++){
    if (!c.drawPile.length){ c.drawPile = shuffle(run.rng, c.discard); c.discard=[]; }
    if (c.drawPile.length && c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}
function damageEnemy(run, enemy, amount){
  let dmg = amount + (enemy.vuln>0 ? 3 : 0);
  const blocked = Math.min(enemy.block, dmg); enemy.block -= blocked; dmg -= blocked;
  enemy.hp -= dmg;
  run.log.unshift(`💥 ${enemy.name} takes ${dmg}.`);
  return enemy.hp <= 0;
}
export function playCard(run, uid, targetIndex=0){
  const c = run.combat; if (!c) return false;
  const i = c.hand.findIndex(x=>x.uid===uid); if (i<0) return false;
  const card = c.hand[i];
  if (card.cost > c.energy){ run.log.unshift('⚡ Not enough energy!'); return false; }
  c.energy -= card.cost; c.hand.splice(i,1);
  const alive = c.enemies.filter(e=>e.hp>0);
  const targets = card.all ? alive : [alive[Math.min(targetIndex, alive.length-1)]].filter(Boolean);
  let killed = false;
  for (const t of targets){
    for (let h=0; h<(card.hits||1); h++) if (card.dmg && damageEnemy(run,t,card.dmg)) killed = true;
    if (card.vuln) t.vuln += card.vuln;
    if (card.weak) t.weak += card.weak;
  }
  if (card.block) c.block += card.block;
  if (card.heal) run.hp = Math.min(run.maxHp, run.hp + card.heal);
  if (killed && card.healOnKill) run.hp = Math.min(run.maxHp, run.hp + card.healOnKill);
  if (card.energy) c.energy += card.energy;
  if (card.thorns) c.thorns += card.thorns;
  if (card.energyPerTurn) c.energyPerTurn += card.energyPerTurn;
  if (card.draw) drawCards(run, card.draw);
  (card.exhaust || card.type==='power' ? c.exhaust : c.discard).push(card);
  run.log.unshift(`🃏 Played ${card.name}.`);
  if (c.enemies.every(e=>e.hp<=0)) winCombat(run);
  return true;
}
export function endTurn(run){
  const c = run.combat; if (!c) return;
  c.discard.push(...c.hand); c.hand = [];
  for (const e of c.enemies){
    if (e.hp<=0) continue;
    const intent = currentIntent(e);
    if (intent.kind==='attack'){
      let dmg = Math.max(0, intent.value + e.strength - (e.weak>0?3:0));
      const blocked = Math.min(c.block, dmg); c.block -= blocked; dmg -= blocked;
      run.hp -= dmg;
      if (c.thorns) damageEnemy(run, e, c.thorns);
      run.log.unshift(`⚔️ ${e.name} hits for ${dmg}.`);
    } else if (intent.kind==='block') e.block += intent.value;
    else if (intent.kind==='buff') e.strength += intent.value;
    else run.log.unshift(`🌫️ ${e.name} hexes you — next hand -1 card.`);
    e.moveIndex++; if (e.vuln>0)e.vuln--; if (e.weak>0)e.weak--;
  }
  run.turns++;
  if (run.hp <= 0){ run.screen='lose'; return; }
  if (c.enemies.every(e=>e.hp<=0)){ winCombat(run); return; }
  c.block = 0; c.energy = c.maxEnergy + c.energyPerTurn; c.turn++;
  drawCards(run, 5);
}
function winCombat(run){
  const room = roomById(run.map, run.at); if (room) room.done = true;
  run.kills += run.combat.enemies.length;
  run.gold += 25 + Math.floor(run.rng()*30);
  if (run.combat.roomKind === 'boss'){ run.screen='win'; return; }
  run.reward = draftChoices(run, 3); run.screen='reward';
}
export function draftChoices(run, n){
  const pool = shuffle(run.rng, [...DRAFTABLE]);
  return pool.slice(0, n);
}
export function takeReward(run, id){
  if (id) run.deck.push(cardInstance(id));
  run.reward = null; run.combat = null; run.screen='map';
}
export function finishRoom(run){
  const room = roomById(run.map, run.at); if (room) room.done = true;
  run.screen='map';
}
export { CARD_POOL };
