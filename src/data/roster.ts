export const ROSTER = [
  { id: "kazuo",   name: "KAZUO",   origin: "JAPAN",  height: "175cm", weight: "68kg",   style: "Karate",               move: "Shockwave",           stats: { hp:7,  atk:7,  spd:7,  stun:7,  reach:6  } },
  { id: "riku",    name: "RIKU",    origin: "USA",    height: "175cm", weight: "72kg",   style: "Karate",               move: "Flame Upper",         stats: { hp:7,  atk:7,  spd:8,  stun:7,  reach:6  } },
  { id: "mei-lin", name: "MEI-LIN", origin: "CHINA",  height: "169cm", weight: "Secret", style: "Chinese Martial Arts",  move: "Lightning Kick",      stats: { hp:6,  atk:5,  spd:10, stun:5,  reach:7  } },
  { id: "cole",    name: "COLE",    origin: "USA",    height: "182cm", weight: "86kg",   style: "Martial Arts",          move: "Sonic Boom",          stats: { hp:8,  atk:7,  spd:6,  stun:8,  reach:7  } },
  { id: "volt",    name: "VOLT",    origin: "BRAZIL", height: "192cm", weight: "98kg",   style: "Feral Movement",        move: "Electric Thunder",    stats: { hp:8,  atk:8,  spd:8,  stun:6,  reach:6  } },
  { id: "boris",   name: "BORIS",   origin: "USSR",   height: "214cm", weight: "115kg",  style: "Pro Wrestling",         move: "Spinning Piledriver", stats: { hp:10, atk:10, spd:3,  stun:10, reach:8  } },
  { id: "ravi",    name: "RAVI",    origin: "INDIA",  height: "176cm", weight: "48kg",   style: "Yoga",                  move: "Yoga Fire",           stats: { hp:6,  atk:6,  spd:4,  stun:5,  reach:10 } },
  { id: "goro",    name: "GORO",    origin: "JAPAN",  height: "185cm", weight: "137kg",  style: "Sumo",                  move: "Tidal Slap",          stats: { hp:9,  atk:9,  spd:4,  stun:9,  reach:6  } },
] as const;

export type Fighter = typeof ROSTER[number];
