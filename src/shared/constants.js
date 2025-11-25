// Card types
export const CardType = {
  DAGGER: 'Dagger',
  DUAL_SWORDS: 'DualSwords',
  POISON: 'Poison',
  ICE: 'Ice',
  GRENADE: 'Grenade',
  TIME_BOMB: 'TimeBomb',
  CHANGE_ORDER: 'ChangeOrder',
};

// Card damage values
export const CardDamage = {
  [CardType.DAGGER]: 3,
  [CardType.DUAL_SWORDS]: { oneSlot: 4, twoSlots: 2 },
  [CardType.POISON]: 1, // initial + per round
  [CardType.ICE]: 3,
  [CardType.GRENADE]: 6,
  [CardType.TIME_BOMB]: 10,
};

// Status effect types
export const StatusEffectType = {
  POISON: 'Poison',
  ICE_IMMUNE: 'IceImmune',
  TIME_BOMB: 'TimeBomb',
};

// Default monster configuration
export const DEFAULT_MONSTERS = [
  { name: 'Zombie', maxHp: 8, dropPool: [CardType.POISON, CardType.GRENADE] },
  { name: 'Skeleton', maxHp: 6, dropPool: [CardType.ICE, CardType.DUAL_SWORDS] },
  { name: 'Ghost', maxHp: 10, dropPool: [CardType.TIME_BOMB, CardType.POISON] },
  { name: 'Vampire', maxHp: 12, dropPool: [CardType.GRENADE, CardType.ICE] },
  { name: 'Werewolf', maxHp: 14, dropPool: [CardType.TIME_BOMB, CardType.DUAL_SWORDS] },
  { name: 'Mummy', maxHp: 9, dropPool: [CardType.POISON, CardType.GRENADE] },
  { name: 'Witch', maxHp: 7, dropPool: [CardType.ICE, CardType.POISON] },
  { name: 'Frankenstein', maxHp: 15, dropPool: [CardType.TIME_BOMB, CardType.GRENADE] },
  { name: 'Demon', maxHp: 11, dropPool: [CardType.DUAL_SWORDS, CardType.ICE] },
  { name: 'Ghoul', maxHp: 8, dropPool: [CardType.POISON, CardType.DUAL_SWORDS] },
  { name: 'Banshee', maxHp: 10, dropPool: [CardType.ICE, CardType.TIME_BOMB] },
  { name: 'Gargoyle', maxHp: 13, dropPool: [CardType.GRENADE, CardType.DUAL_SWORDS] },
  { name: 'Lich', maxHp: 16, dropPool: [CardType.TIME_BOMB, CardType.GRENADE] },
];

// Game configuration defaults
export const GameConfig = {
  ACTIVE_MONSTER_SLOTS: 3,
  INITIAL_CHANGE_ORDER_CARDS: 1,
  MIN_DROPS_PER_MONSTER: 1,
  MAX_DROPS_PER_MONSTER: 2,
};



