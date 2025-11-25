import { GameConfig } from '../../shared/constants.js';

/**
 * Create initial game state
 * @param {Object[]} players
 * @param {Object[]} teams
 * @param {Object[]} monsters
 * @returns {Object}
 */
export function createGameState(players, teams, monsters) {
  // First 3 monsters become active
  const activeMonsters = monsters.slice(0, GameConfig.ACTIVE_MONSTER_SLOTS).map((monster, index) => {
    monster.slotIndex = index;
    return monster;
  });
  
  // Rest go to queue
  const monsterQueue = monsters.slice(GameConfig.ACTIVE_MONSTER_SLOTS);
  
  return {
    players,
    teams,
    monsterQueue,
    activeMonsters,
    roundNumber: 1,
    turnOrder: [], // Will be set based on priority allocation
    pendingActions: [], // Player actions for current round
    eventLog: [],
    isGameOver: false,
  };
}

/**
 * Add an event to the log
 * @param {Object} gameState
 * @param {string} message
 * @param {Object} details - Optional additional details
 */
export function logEvent(gameState, message, details = {}) {
  gameState.eventLog.push({
    round: gameState.roundNumber,
    timestamp: Date.now(),
    message,
    details,
  });
}

/**
 * Get the current round's log
 * @param {Object} gameState
 * @returns {Object[]}
 */
export function getCurrentRoundLog(gameState) {
  return gameState.eventLog.filter(e => e.round === gameState.roundNumber);
}

/**
 * Check if game is over (all monsters defeated)
 * @param {Object} gameState
 * @returns {boolean}
 */
export function isGameOver(gameState) {
  const hasActiveMonsters = gameState.activeMonsters.some(m => m !== null);
  const hasQueuedMonsters = gameState.monsterQueue.length > 0;
  return !hasActiveMonsters && !hasQueuedMonsters;
}

/**
 * Replace a defeated monster in a slot
 * @param {Object} gameState
 * @param {number} slotIndex
 * @param {Object} transferredEffects - Status effects to transfer
 * @returns {Object|null} New monster or null if queue is empty
 */
export function replaceMonster(gameState, slotIndex, transferredEffects = []) {
  if (gameState.monsterQueue.length === 0) {
    gameState.activeMonsters[slotIndex] = null;
    return null;
  }
  
  const newMonster = gameState.monsterQueue.shift();
  newMonster.slotIndex = slotIndex;
  newMonster.statusEffects = [...transferredEffects];
  gameState.activeMonsters[slotIndex] = newMonster;
  
  return newMonster;
}



