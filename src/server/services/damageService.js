import { CardType, CardDamage } from '../../shared/constants.js';
import { applyDamage, hasImmunity } from '../models/Monster.js';

/**
 * Apply damage from a card to a monster
 * @param {Object} monster - Target monster
 * @param {string} cardType - Type of card being used
 * @param {Object} options - Additional options (e.g., dualSwordsMode)
 * @returns {number} Actual damage dealt (0 if immune)
 */
export function applyCardDamage(monster, cardType, options = {}) {
  // Check for immunity
  if (hasImmunity(monster)) {
    return 0;
  }
  
  let damage = 0;
  
  switch (cardType) {
    case CardType.DAGGER:
      damage = CardDamage[CardType.DAGGER];
      break;
      
    case CardType.DUAL_SWORDS:
      damage = options.twoSlots 
        ? CardDamage[CardType.DUAL_SWORDS].twoSlots 
        : CardDamage[CardType.DUAL_SWORDS].oneSlot;
      break;
      
    case CardType.POISON:
      damage = CardDamage[CardType.POISON]; // Initial damage only
      break;
      
    case CardType.ICE:
      damage = CardDamage[CardType.ICE];
      break;
      
    case CardType.GRENADE:
      damage = CardDamage[CardType.GRENADE];
      break;
      
    case CardType.TIME_BOMB:
      damage = 0; // Time bomb doesn't deal immediate damage
      break;
      
    default:
      damage = 0;
  }
  
  if (damage > 0) {
    applyDamage(monster, damage);
  }
  
  return damage;
}

/**
 * Calculate total damage for display purposes
 * @param {string} cardType
 * @param {Object} options
 * @returns {number}
 */
export function calculateCardDamage(cardType, options = {}) {
  switch (cardType) {
    case CardType.DAGGER:
      return CardDamage[CardType.DAGGER];
      
    case CardType.DUAL_SWORDS:
      return options.twoSlots 
        ? CardDamage[CardType.DUAL_SWORDS].twoSlots 
        : CardDamage[CardType.DUAL_SWORDS].oneSlot;
      
    case CardType.POISON:
      return CardDamage[CardType.POISON];
      
    case CardType.ICE:
      return CardDamage[CardType.ICE];
      
    case CardType.GRENADE:
      return CardDamage[CardType.GRENADE];
      
    case CardType.TIME_BOMB:
      return CardDamage[CardType.TIME_BOMB];
      
    default:
      return 0;
  }
}



