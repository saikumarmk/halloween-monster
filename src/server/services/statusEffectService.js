import { StatusEffectType, CardDamage } from '../../shared/constants.js';
import { 
  addStatusEffect, 
  removeStatusEffect, 
  getStatusEffects,
  applyDamage,
  isAlive 
} from '../models/Monster.js';
import { 
  createPoisonEffect, 
  createIceImmuneEffect, 
  createTimeBombEffect 
} from '../models/StatusEffect.js';

/**
 * Apply poison status to monster
 * @param {Object} monster
 */
export function applyPoison(monster) {
  addStatusEffect(monster, createPoisonEffect(CardDamage.Poison));
}

/**
 * Apply ice immunity to monster
 * @param {Object} monster
 * @param {number} currentRound
 */
export function applyIceImmunity(monster, currentRound) {
  addStatusEffect(monster, createIceImmuneEffect(currentRound + 1));
}

/**
 * Apply time bomb to monster
 * @param {Object} monster
 * @param {number} currentRound
 * @param {string} playerId
 */
export function applyTimeBomb(monster, currentRound, playerId) {
  addStatusEffect(
    monster, 
    createTimeBombEffect(currentRound + 1, CardDamage.TimeBomb, playerId)
  );
}

/**
 * Process poison damage at start of round
 * @param {Object} monster
 * @returns {number} Damage dealt
 */
export function processPoisonDamage(monster) {
  const poisonEffects = getStatusEffects(monster, StatusEffectType.POISON);
  let totalDamage = 0;
  
  poisonEffects.forEach(effect => {
    applyDamage(monster, effect.damagePerRound);
    totalDamage += effect.damagePerRound;
  });
  
  return totalDamage;
}

/**
 * Process time bomb explosions at start of round
 * @param {Object} monster
 * @param {number} currentRound
 * @returns {Array<{playerId: string, damage: number}>} Array of explosions
 */
export function processTimeBombExplosions(monster, currentRound) {
  const timeBombs = getStatusEffects(monster, StatusEffectType.TIME_BOMB);
  const explosions = [];
  
  timeBombs.forEach(bomb => {
    if (bomb.triggerRound === currentRound) {
      applyDamage(monster, bomb.damage);
      explosions.push({
        playerId: bomb.ownerPlayerId,
        damage: bomb.damage,
      });
    }
  });
  
  // Remove exploded bombs
  monster.statusEffects = monster.statusEffects.filter(
    effect => effect.type !== StatusEffectType.TIME_BOMB || effect.triggerRound !== currentRound
  );
  
  return explosions;
}

/**
 * Clean up expired status effects
 * @param {Object} monster
 * @param {number} currentRound
 */
export function cleanupExpiredEffects(monster, currentRound) {
  monster.statusEffects = monster.statusEffects.filter(effect => {
    // Remove ice immunity if expired
    if (effect.type === StatusEffectType.ICE_IMMUNE && effect.untilRound <= currentRound) {
      return false;
    }
    return true;
  });
}

/**
 * Get all time bomb effects from a monster (for transfer)
 * @param {Object} monster
 * @returns {Object[]}
 */
export function getTimeBombsForTransfer(monster) {
  return getStatusEffects(monster, StatusEffectType.TIME_BOMB);
}

/**
 * Get status summary for display
 * @param {Object} monster
 * @returns {Object}
 */
export function getStatusSummary(monster) {
  const poisonCount = getStatusEffects(monster, StatusEffectType.POISON).length;
  const hasImmunity = getStatusEffects(monster, StatusEffectType.ICE_IMMUNE).length > 0;
  const timeBombCount = getStatusEffects(monster, StatusEffectType.TIME_BOMB).length;
  
  return {
    poison: poisonCount,
    iceImmune: hasImmunity,
    timeBombs: timeBombCount,
  };
}



