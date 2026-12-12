// Emberfall Reliquary — the card pool. Every card is a relic-shard the
// lantern-keeper carries into the drowned reliquary: strikes burn, wards
// hold, and the rare ember cards bend the turn itself.
export const CARD_POOL = {
  spark:      { name:'Spark Lash',    cost:1, type:'attack', icon:'🔥', rarity:'starter', text:'Deal 6 damage.', dmg:6 },
  guard:      { name:'Cinder Guard',  cost:1, type:'skill',  icon:'🛡️', rarity:'starter', text:'Gain 5 Block.', block:5 },
  kindle:     { name:'Kindle',        cost:0, type:'skill',  icon:'🕯️', rarity:'starter', text:'Gain 1 Energy. Draw 1.', energy:1, draw:1 },
  flurry:     { name:'Ash Flurry',    cost:1, type:'attack', icon:'🌪️', rarity:'common',  text:'Deal 3 damage twice.', dmg:3, hits:2 },
  bulwark:    { name:'Stone Bulwark', cost:2, type:'skill',  icon:'🧱', rarity:'common',  text:'Gain 11 Block.', block:11 },
  siphon:     { name:'Ember Siphon',  cost:1, type:'attack', icon:'🩸', rarity:'common',  text:'Deal 5. Heal 2 if it kills.', dmg:5, healOnKill:2 },
  mark:       { name:'Brand of Dawn', cost:1, type:'skill',  icon:'☀️', rarity:'common',  text:'Enemy takes +3 from attacks (Vulnerable 2).', vuln:2 },
  weaken:     { name:'Smoke Veil',    cost:1, type:'skill',  icon:'🌫️', rarity:'common',  text:'Enemy deals 3 less (Weak 2).', weak:2 },
  heavy:      { name:'Reliquary Maul',cost:2, type:'attack', icon:'🔨', rarity:'uncommon',text:'Deal 14 damage.', dmg:14 },
  mirror:     { name:'Mirror Ward',   cost:1, type:'skill',  icon:'🪞', rarity:'uncommon',text:'Gain 6 Block. Draw 2.', block:6, draw:2 },
  pyre:       { name:'Funeral Pyre',  cost:2, type:'attack', icon:'⚱️', rarity:'uncommon',text:'Deal 8 to ALL enemies.', dmg:8, all:true },
  surge:      { name:'Lantern Surge', cost:0, type:'skill',  icon:'🏮', rarity:'uncommon',text:'Gain 2 Energy. Exhaust.', energy:2, exhaust:true },
  thorns:     { name:'Thorn Relic',   cost:1, type:'power',  icon:'🌹', rarity:'uncommon',text:'Power: attackers take 3.', thorns:3 },
  vow:        { name:'Vow of Embers', cost:1, type:'power',  icon:'📿', rarity:'rare',    text:'Power: +1 Energy each turn.', energyPerTurn:1 },
  nova:       { name:'Dawn Nova',     cost:3, type:'attack', icon:'💥', rarity:'rare',    text:'Deal 22. Gain 8 Block.', dmg:22, block:8 },
  second:     { name:'Second Dawn',   cost:2, type:'skill',  icon:'🌅', rarity:'rare',    text:'Heal 8. Draw 2. Exhaust.', heal:8, draw:2, exhaust:true },
  twin:       { name:'Twin Flames',   cost:1, type:'attack', icon:'♊', rarity:'rare',    text:'Deal 4 twice. Draw 1.', dmg:4, hits:2, draw:1 },
  anchor:     { name:'Soul Anchor',   cost:1, type:'skill',  icon:'⚓', rarity:'common',  text:'Gain 7 Block. Heal 1.', block:7, heal:1 },
};
export const STARTER_DECK = ['spark','spark','spark','spark','guard','guard','guard','guard','kindle','flurry'];
export const DRAFTABLE = Object.keys(CARD_POOL).filter(id => CARD_POOL[id].rarity !== 'starter');
export function cardInstance(id){ return { id, ...CARD_POOL[id], uid: Math.random().toString(36).slice(2,9) }; }
