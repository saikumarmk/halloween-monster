import { generateId, randomSelect } from '../../shared/utils.js';
import { GameConfig } from '../../shared/constants.js';

/**
 * Create a new monster
 * @param {string} name - Monster name
 * @param {number} maxHp - Maximum HP
 * @param {string[]} dropPool - Array of card types this monster can drop
 * @returns {Object} Monster object
 */
export function createMonster(name, maxHp, dropPool = []) {
  return {
    id: generateId(),
    name,
    maxHp,
    currentHp: maxHp,
    slotIndex: null,
    statusEffects: [],
    dropPool,
  };
}

/**
 * Apply damage to monster
 * @param {Object} monster
 * @param {number} damage
 */
export function applyDamage(monster, damage) {
  monster.currentHp = Math.max(0, monster.currentHp - damage);
}

/**
 * Check if monster is alive
 * @param {Object} monster
 * @returns {boolean}
 */
export function isAlive(monster) {
  return monster.currentHp > 0;
}

/**
 * Add a status effect to monster
 * @param {Object} monster
 * @param {Object} effect
 */
export function addStatusEffect(monster, effect) {
  monster.statusEffects.push(effect);
}

/**
 * Remove status effects of a specific type
 * @param {Object} monster
 * @param {string} type
 */
export function removeStatusEffect(monster, type) {
  monster.statusEffects = monster.statusEffects.filter(e => e.type !== type);
}

/**
 * Get status effects of a specific type
 * @param {Object} monster
 * @param {string} type
 * @returns {Object[]}
 */
export function getStatusEffects(monster, type) {
  return monster.statusEffects.filter(e => e.type === type);
}

/**
 * Check if monster has immunity to damage
 * @param {Object} monster
 * @returns {boolean}
 */
export function hasImmunity(monster) {
  return monster.statusEffects.some(e => e.type === 'IceImmune');
}

/**
 * Drop cards from monster (random selection from drop pool)
 * @param {Object} monster
 * @returns {string[]} Array of dropped card types
 */
export function dropCards(monster) {
  if (!monster.dropPool || monster.dropPool.length === 0) {
    return [];
  }
  
  const dropCount = Math.floor(
    Math.random() * (GameConfig.MAX_DROPS_PER_MONSTER - GameConfig.MIN_DROPS_PER_MONSTER + 1)
  ) + GameConfig.MIN_DROPS_PER_MONSTER;
  
  return randomSelect(monster.dropPool, Math.min(dropCount, monster.dropPool.length));
}

/**
 * Transfer time bomb effects to another monster
 * @param {Object} fromMonster
 * @param {Object} toMonster
 */
export function transferTimeBombs(fromMonster, toMonster) {
  const timeBombs = getStatusEffects(fromMonster, 'TimeBomb');
  timeBombs.forEach(bomb => {
    addStatusEffect(toMonster, { ...bomb });
  });
}

/**
 * Assign monster to a slot
 * @param {Object} monster
 * @param {number} slotIndex - 0, 1, or 2 (representing slots 1-3)
 */
export function assignToSlot(monster, slotIndex) {
  monster.slotIndex = slotIndex;
}



