import { generateId } from '../../shared/utils.js';
import { CardType, GameConfig } from '../../shared/constants.js';

/**
 * Create a new player
 * @param {string} name - Player name
 * @param {string} teamId - Team ID
 * @returns {Object} Player object
 */
export function createPlayer(name, teamId) {
  return {
    id: generateId(),
    name,
    teamId,
    vp: 0,
    hand: [], // Special damage cards picked up from drops
    changeOrderCards: GameConfig.INITIAL_CHANGE_ORDER_CARDS,
    usedChangeOrderThisRound: false,
  };
}

/**
 * Add a card to player's hand
 * @param {Object} player
 * @param {string} cardType
 */
export function addCardToHand(player, cardType) {
  player.hand.push(cardType);
}

/**
 * Remove a card from player's hand
 * @param {Object} player
 * @param {string} cardType
 * @returns {boolean} Success
 */
export function removeCardFromHand(player, cardType) {
  const index = player.hand.indexOf(cardType);
  if (index !== -1) {
    player.hand.splice(index, 1);
    return true;
  }
  return false;
}

/**
 * Add VP to player
 * @param {Object} player
 * @param {number} amount
 */
export function addVP(player, amount) {
  player.vp += amount;
}

/**
 * Use a change order card
 * @param {Object} player
 * @returns {boolean} Success
 */
export function useChangeOrderCard(player) {
  if (player.changeOrderCards > 0 && !player.usedChangeOrderThisRound) {
    player.changeOrderCards--;
    player.usedChangeOrderThisRound = true;
    return true;
  }
  return false;
}

/**
 * Reset round-specific player state
 * @param {Object} player
 */
export function resetPlayerRound(player) {
  player.usedChangeOrderThisRound = false;
}



