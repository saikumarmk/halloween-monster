import { StatusEffectType } from '../../shared/constants.js';

/**
 * Create a Poison status effect
 * @param {number} damagePerRound
 * @returns {Object}
 */
export function createPoisonEffect(damagePerRound = 1) {
  return {
    type: StatusEffectType.POISON,
    damagePerRound,
  };
}

/**
 * Create an Ice Immune status effect
 * @param {number} untilRound - Round number when immunity expires
 * @returns {Object}
 */
export function createIceImmuneEffect(untilRound) {
  return {
    type: StatusEffectType.ICE_IMMUNE,
    untilRound,
  };
}

/**
 * Create a Time Bomb status effect
 * @param {number} triggerRound - Round when bomb explodes
 * @param {number} damage
 * @param {string} ownerPlayerId
 * @returns {Object}
 */
export function createTimeBombEffect(triggerRound, damage, ownerPlayerId) {
  return {
    type: StatusEffectType.TIME_BOMB,
    triggerRound,
    damage,
    ownerPlayerId,
  };
}



