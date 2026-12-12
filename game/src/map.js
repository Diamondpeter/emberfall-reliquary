// The reliquary map: a branching road of rooms climbing to the Ember
// Saint. Fight, elite, rest, shop and treasure rooms; the boss ends the run.
export const ROOM_ICON = { fight:'⚔️', elite:'💀', rest:'🔥', shop:'🪙', treasure:'🎁', boss:'👑', start:'🏮' };
export const ROOM_NAME = { fight:'Guardian Room', elite:'Elite Warden', rest:'Ember Rest',
  shop:'Relic Merchant', treasure:'Sunken Cache', boss:'The Ember Saint', start:'Lantern Gate' };

export function buildMap(rng){
  const rows = [];
  const kinds = ['fight','fight','elite','rest','shop','treasure'];
  for (let r = 0; r < 7; r++){
    const count = r === 0 ? 2 : 2 + Math.floor(rng() * 2);
    const row = [];
    for (let i = 0; i < count; i++){
      let kind = kinds[Math.floor(rng() * kinds.length)];
      if (r < 2) kind = 'fight';
      if (r === 3 && i === 0) kind = 'elite';
      if (r === 5 && i === 0) kind = 'rest';
      row.push({ id:`${r}-${i}`, row:r, col:i, kind, done:false, x:0, y:0 });
    }
    rows.push(row);
  }
  rows.push([{ id:'boss', row:7, col:0, kind:'boss', done:false, x:0, y:0 }]);
  // Lay out + connect each room to the nearest rooms in the next row.
  rows.forEach((row, r) => row.forEach((room, i) => {
    room.x = 90 + (row.length === 1 ? 1 : i) * (720 / Math.max(1, row.length - 1 || 1)) * (row.length===1?0.5:1);
    if (row.length === 1) room.x = 450;
    else room.x = 140 + i * (620 / (row.length - 1));
    room.y = 470 - r * 62;
    room.next = [];
    const nextRow = rows[r + 1];
    if (nextRow) nextRow.forEach(n => {
      if (nextRow.length === 1 || Math.abs(n.x - room.x) < 340) room.next.push(n.id);
    });
  }));
  return rows.flat();
}
export function roomById(map, id){ return map.find(r => r.id === id); }
