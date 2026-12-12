// The reliquary's drowned guardians. Each declares its intent before it
// acts, so the keeper plans the turn around the coming blow.
export const ENEMY_TYPES = {
  acolyte: { name:'Drowned Acolyte', icon:'🧟', hp:34, moves:[['attack',7],['attack',9],['buff',3],['attack',7]] },
  moth:    { name:'Cinder Moth',     icon:'🦋', hp:26, moves:[['attack',5],['attack',5],['debuff',1],['attack',8]] },
  knight:  { name:'Relic Knight',    icon:'♞',  hp:52, moves:[['attack',10],['block',8],['attack',12],['attack',8]] },
  serpent: { name:'Flood Serpent',   icon:'🐍', hp:44, moves:[['attack',6],['attack',6],['attack',13],['buff',2]] },
  warden:  { name:'Gate Warden',     icon:'🗿', hp:78, moves:[['attack',11],['attack',14],['block',12],['attack',11]] },
  saint:   { name:'The Ember Saint', icon:'👑', hp:118, moves:[['attack',13],['debuff',1],['attack',17],['block',14],['attack',13]] },
};
export const INTENT_LABEL = {
  attack: v => `⚔️ Attack ${v}`,
  block:  v => `🛡️ Block ${v}`,
  buff:   v => `⬆️ Strength +${v}`,
  debuff: () => `🌫️ Hex you`,
};
export function spawnEnemy(kind, floor){
  const base = ENEMY_TYPES[kind];
  const hp = Math.round(base.hp * (1 + floor * 0.06));
  return { kind, name:base.name, icon:base.icon, hp, maxHp:hp, block:0,
           strength:0, vuln:0, weak:0, moveIndex:0, moves:base.moves };
}
export function currentIntent(enemy){
  const [kind, value] = enemy.moves[enemy.moveIndex % enemy.moves.length];
  const shown = kind === 'attack' ? Math.max(0, value + enemy.strength - (enemy.weak>0?3:0)) : value;
  return { kind, value, label: INTENT_LABEL[kind](shown) };
}
