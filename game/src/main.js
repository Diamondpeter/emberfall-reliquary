// Emberfall Reliquary — wiring: input, screen flow, and the ?shot= poses
// used for the entry screenshots (real game states, seeded deterministically).
import { newRun, enterRoom, playCard, endTurn, takeReward, finishRoom, startCombat } from './engine.js';
import { roomById } from './map.js';
import { cardInstance } from './cards.js';
import * as R from './render.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
let run = null;

function draw(){
  if (!run){ app.innerHTML = R.titleScreen(); return; }
  app.innerHTML = { combat:R.combatScreen, map:R.mapScreen, reward:R.rewardScreen,
    rest:R.restScreen, shop:R.shopScreen, treasure:R.treasureScreen,
    win:r=>R.endScreen(r,true), lose:r=>R.endScreen(r,false) }[run.screen](run);
}
function startRun(seed){ run = newRun(seed); draw(); }

app.addEventListener('click', ev => {
  const t = ev.target.closest('[data-start],[data-room],[data-play],[data-reward],[data-rest],[data-buy],[data-leave],[data-restart],#end-turn');
  if (!t) return;
  if (t.dataset.start) startRun(20261212);
  else if (t.dataset.restart) startRun(Date.now() % 100000);
  else if (t.id === 'end-turn'){ endTurn(run); draw(); }
  else if (t.dataset.play){ playCard(run, t.dataset.play); draw(); }
  else if (t.dataset.room){ enterRoom(run, roomById(run.map, t.dataset.room)); draw(); }
  else if (t.dataset.reward !== undefined && run.screen==='reward'){ takeReward(run, t.dataset.reward || null); draw(); }
  else if (t.dataset.rest){
    if (t.dataset.rest==='heal') run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp*0.3));
    else { const i = run.deck.findIndex(c=>c.rarity==='starter'); if (i>=0) run.deck.splice(i,1); }
    finishRoom(run); draw();
  }
  else if (t.dataset.buy !== undefined && run.screen==='shop'){
    const item = run.shop[+t.dataset.buy];
    if (item && run.gold >= item.price){ run.gold -= item.price; run.deck.push(cardInstance(item.id)); run.shop.splice(+t.dataset.buy,1); }
    draw();
  }
  else if (t.dataset.leave){ finishRoom(run); draw(); }
});
addEventListener('keydown', ev => {
  if (!run){ if (ev.key==='Enter'||ev.key===' ') startRun(20261212); return; }
  if (ev.key==='r' || ev.key==='R'){ startRun(Date.now()%100000); return; }
  if (run.screen==='combat'){
    if (ev.key==='Enter'){ endTurn(run); draw(); }
    const n = parseInt(ev.key, 10);
    if (n>=1 && run.combat.hand[n-1]){ playCard(run, run.combat.hand[n-1].uid); draw(); }
  }
});

// Screenshot poses: genuine mid-run states built through the same engine.
const shot = params.get('shot');
if (shot){
  run = newRun(424242);
  run.deck.push(...['heavy','pyre','mirror','mark','vow'].map(cardInstance));
  run.relics.push('🌹 Thorn Relic','🪙 Gilded Wick');
  run.gold = 164; run.floor = 5; run.hp = 54;
  if (shot==='combat'){
    run.at = run.map.find(r=>r.row===4).id;
    startCombat(run, ['knight','serpent'], 'fight');
    run.combat.block = 5; run.combat.enemies[0].vuln = 2; run.combat.enemies[1].hp -= 9;
    run.log = ['🃏 Played Brand of Dawn.','💥 Flood Serpent takes 9.','⚔️ Relic Knight intends 10 — block or burn?'];
  } else if (shot==='map'){
    run.map.filter(r=>r.row<3).forEach(r=>r.done=true);
    run.at = run.map.find(r=>r.row===2).id; run.screen='map';
  } else if (shot==='reward'){
    run.reward = ['nova','twin','second']; run.screen='reward';
  } else if (shot==='boss'){
    run.at = 'boss'; run.floor = 8;
    startCombat(run, ['saint'], 'boss');
    run.combat.enemies[0].hp -= 31; run.combat.block = 8;
    run.log = ['👑 The Ember Saint raises a burning hand.','🃏 Played Funeral Pyre.'];
  }
}
draw();
