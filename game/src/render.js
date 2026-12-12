// All screens as DOM: combat with a fanned hand and declared intents,
// the branching room map, card draft, rest, shop and the run's end.
import { CARD_POOL } from './cards.js';
import { currentIntent } from './enemies.js';
import { ROOM_ICON, ROOM_NAME, roomById } from './map.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export function topBar(run){
  return `<header id="topbar">
    <div class="brand">🏮 EMBERFALL RELIQUARY</div>
    <div class="stat hp">❤️ ${run.hp}/${run.maxHp}</div>
    <div class="stat">🪙 ${run.gold}</div>
    <div class="stat">🃏 Deck ${run.deck.length}</div>
    <div class="stat">🗺️ Floor ${Math.max(1,run.floor)}/8</div>
    <div class="relics">${run.relics.map(esc).join(' · ')}</div>
  </header>`;
}
export function cardHtml(card, attrs=''){
  return `<button class="card ${card.type} ${card.rarity}" ${attrs} title="${esc(card.name)}">
    <span class="cost">${card.cost}</span>
    <span class="card-name">${esc(card.name)}</span>
    <span class="card-icon">${card.icon}</span>
    <span class="card-type">${card.type}</span>
    <span class="card-text">${esc(card.text)}</span>
  </button>`;
}
function enemyHtml(e, i){
  const intent = currentIntent(e);
  const pct = Math.max(0, Math.round(100*e.hp/e.maxHp));
  return `<div class="enemy ${e.hp<=0?'dead':''}" data-enemy="${i}">
    <div class="intent ${intent.kind}">${intent.label}</div>
    <div class="enemy-icon">${e.icon}</div>
    <div class="enemy-name">${esc(e.name)}</div>
    <div class="hpbar"><i style="width:${pct}%"></i><span>${Math.max(0,e.hp)}/${e.maxHp}${e.block?` 🛡️${e.block}`:''}</span></div>
    <div class="status">${e.vuln?`☀️ Vulnerable ${e.vuln} `:''}${e.weak?`🌫️ Weak ${e.weak} `:''}${e.strength?`⬆️ +${e.strength}`:''}</div>
  </div>`;
}
export function combatScreen(run){
  const c = run.combat;
  const fan = c.hand.map((card,i)=>{
    const mid = (c.hand.length-1)/2, rot = (i-mid)*5, lift = Math.abs(i-mid)*-6;
    return `<div class="fan-slot" style="transform:rotate(${rot}deg) translateY(${lift}px)">
      ${cardHtml(card, `data-play="${card.uid}" ${card.cost>c.energy?'disabled':''}`)}
      <kbd>${i+1}</kbd></div>`;
  }).join('');
  return `${topBar(run)}
  <main id="combat">
    <section id="arena">
      <div class="keeper"><div class="keeper-icon">🧙</div><div class="enemy-name">Lantern Keeper</div>
        <div class="hpbar player"><i style="width:${Math.round(100*run.hp/run.maxHp)}%"></i><span>❤️ ${run.hp}/${run.maxHp}${c.block?` 🛡️ ${c.block} Block`:''}</span></div>
        <div class="status">${c.thorns?`🌹 Thorns ${c.thorns} `:''}${c.energyPerTurn?`📿 +${c.energyPerTurn} Energy/turn`:''}</div></div>
      <div id="enemies">${c.enemies.map(enemyHtml).join('')}</div>
    </section>
    <div id="log">${run.log.slice(0,3).map(esc).join('<br>')}</div>
    <section id="hand-row">
      <div class="pile">🂠<b>${c.drawPile.length}</b><small>Draw pile</small></div>
      <div id="energy"><span>${c.energy}</span><small>/${c.maxEnergy+c.energyPerTurn} ENERGY</small></div>
      <div id="hand">${fan || '<p class="empty-hand">Hand empty — end the turn.</p>'}</div>
      <div class="pile">🗑️<b>${c.discard.length}</b><small>Discard</small></div>
      <button id="end-turn">End Turn ⏎</button>
    </section>
    <p class="hint">Click a card (or press 1–${c.hand.length}) to play it · attacks hit the leftmost living enemy · read the intent, then plan</p>
  </main>`;
}
export function mapScreen(run){
  const reachable = new Set();
  if (!run.at) run.map.filter(r=>r.row===0).forEach(r=>reachable.add(r.id));
  else { const cur = roomById(run.map, run.at); (cur?.next||[]).forEach(id=>reachable.add(id)); }
  const lines = run.map.flatMap(r => (r.next||[]).map(id=>{
    const n = roomById(run.map,id);
    return `<line x1="${r.x}" y1="${r.y}" x2="${n.x}" y2="${n.y}" class="${r.done?'traveled':''}"/>`;
  })).join('');
  const nodes = run.map.map(r=>`<button class="room ${r.kind} ${r.done?'done':''} ${run.at===r.id?'here':''}"
      style="left:${r.x-34}px;top:${r.y-34}px" data-room="${r.id}" ${reachable.has(r.id)&&!r.done?'':'disabled'}
      title="${ROOM_NAME[r.kind]}"><span>${ROOM_ICON[r.kind]}</span><small>${ROOM_NAME[r.kind]}</small></button>`).join('');
  return `${topBar(run)}<main id="map-screen">
    <h1>The road to the Ember Saint</h1>
    <p class="sub">Pick a glowing room. Draft cards after fights, rest to heal, spend gold — and do not let the lantern go out.</p>
    <div id="map"><svg viewBox="0 0 900 540" preserveAspectRatio="none">${lines}</svg>${nodes}</div>
    <div class="legend">⚔️ Fight · 💀 Elite · 🔥 Rest · 🪙 Shop · 🎁 Cache · 👑 Boss — the run ends at the crown</div>
  </main>`;
}
export function rewardScreen(run){
  return `${topBar(run)}<main class="panel-screen"><h1>🏆 Room cleared! +gold</h1>
    <p class="sub">Draft one card into your deck (${run.deck.length} cards), or skip to keep it lean.</p>
    <div class="draft">${run.reward.map(id=>cardHtml({id,...CARD_POOL[id]},`data-reward="${id}"`)).join('')}</div>
    <button class="big" data-reward="">Skip draft →</button></main>`;
}
export function restScreen(run){
  return `${topBar(run)}<main class="panel-screen"><h1>🔥 Ember Rest</h1>
    <p class="sub">The lantern steadies. Heal 30% of your health, or upgrade your deck by removing a starter card.</p>
    <div class="choices"><button class="big" data-rest="heal">❤️ Heal ${Math.round(run.maxHp*0.3)}</button>
    <button class="big" data-rest="trim">✂️ Trim a starter card</button></div></main>`;
}
export function shopScreen(run){
  return `${topBar(run)}<main class="panel-screen"><h1>🪙 Relic Merchant</h1>
    <p class="sub">“Gold for embers, keeper. Fair trade.” You hold 🪙 ${run.gold}.</p>
    <div class="draft">${run.shop.map((s,i)=>`<div class="shop-item">${cardHtml({id:s.id,...CARD_POOL[s.id]},`data-buy="${i}" ${run.gold<s.price?'disabled':''}`)}<b>🪙 ${s.price}</b></div>`).join('')}</div>
    <button class="big" data-leave="1">Leave shop →</button></main>`;
}
export function treasureScreen(run){
  return `${topBar(run)}<main class="panel-screen"><h1>🎁 Sunken Cache</h1>
    <p class="sub">+60 gold and a Wax Sigil relic, still warm under the floodwater.</p>
    <button class="big" data-leave="1">Take it and climb →</button></main>`;
}
export function endScreen(run, won){
  return `${topBar(run)}<main class="panel-screen end"><h1>${won?'🌅 DAWN BREAKS — YOU WIN':'🕯️ THE LANTERN GOES OUT'}</h1>
    <p class="sub">${won?'The Ember Saint bows and the reliquary drains into morning.':'The flood takes another keeper. The deck remembers.'}</p>
    <div class="run-stats"><span>⚔️ Kills ${run.kills}</span><span>🃏 Deck ${run.deck.length}</span>
    <span>🪙 Gold ${run.gold}</span><span>🔁 Turns ${run.turns}</span><span>❤️ HP ${Math.max(0,run.hp)}/${run.maxHp}</span></div>
    <button class="big" data-restart="1">🏮 New run (R)</button></main>`;
}
export function titleScreen(){
  return `<main id="title"><div class="title-lantern">🏮</div>
    <h1>EMBERFALL<br>RELIQUARY</h1>
    <p>A roguelike deckbuilder: climb 8 floors of a drowned reliquary,<br>
    read every enemy's intent, draft relic-cards, and face the Ember Saint.</p>
    <button class="big glow" data-start="1">▶ Light the lantern</button>
    <p class="hint">Mouse or keys 1–9 play cards · Enter ends turn · R restarts</p></main>`;
}
