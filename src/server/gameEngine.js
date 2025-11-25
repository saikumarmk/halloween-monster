import { CardType } from '../shared/constants.js';
import { 
  isAlive, 
  dropCards, 
  hasImmunity,
  transferTimeBombs 
} from './models/Monster.js';
import { 
  resetPlayerRound, 
  removeCardFromHand, 
  addCardToHand,
  useChangeOrderCard 
} from './models/Player.js';
import { 
  logEvent, 
  isGameOver as checkGameOver, 
  replaceMonster 
} from './models/GameState.js';
import { applyCardDamage } from './services/damageService.js';
import { 
  applyPoison, 
  applyIceImmunity, 
  applyTimeBomb,
  processPoisonDamage,
  processTimeBombExplosions,
  cleanupExpiredEffects,
  getTimeBombsForTransfer 
} from './services/statusEffectService.js';
import { awardKillVP } from './services/scoringService.js';
import { determineTurnOrder } from './services/turnOrderService.js';

/**
 * Process start-of-round status effects (poison, time bombs)
 * @param {Object} gameState
 * @returns {Object[]} Array of events
 */
export function processStartOfRoundEffects(gameState) {
  const events = [];
  
  gameState.activeMonsters.forEach((monster, slotIndex) => {
    if (!monster) return;
    
    // Process poison damage
    const poisonDamage = processPoisonDamage(monster);
    if (poisonDamage > 0) {
      events.push({
        type: 'poison_damage',
        slotIndex,
        monsterId: monster.id,
        monsterName: monster.name,
        damage: poisonDamage,
        remainingHp: monster.currentHp,
      });
      
      logEvent(
        gameState,
        `${monster.name} in Slot ${slotIndex + 1} took ${poisonDamage} poison damage`,
        { slotIndex, damage: poisonDamage }
      );
      
      // Check if monster died from poison
      if (!isAlive(monster)) {
        const deathEvent = handleMonsterDeath(gameState, monster, slotIndex, null);
        events.push(deathEvent);
      }
    }
    
    // Process time bomb explosions
    const explosions = processTimeBombExplosions(monster, gameState.roundNumber);
    explosions.forEach(explosion => {
      events.push({
        type: 'timebomb_explosion',
        slotIndex,
        monsterId: monster.id,
        monsterName: monster.name,
        playerId: explosion.playerId,
        damage: explosion.damage,
        remainingHp: monster.currentHp,
      });
      
      const player = gameState.players.find(p => p.id === explosion.playerId);
      logEvent(
        gameState,
        `${player.name}'s Time Bomb exploded on ${monster.name} for ${explosion.damage} damage`,
        { slotIndex, playerId: explosion.playerId, damage: explosion.damage }
      );
      
      // Check if monster died from time bomb
      if (!isAlive(monster)) {
        const deathEvent = handleMonsterDeath(gameState, monster, slotIndex, explosion.playerId);
        events.push(deathEvent);
      }
    });
  });
  
  return events;
}

/**
 * Handle monster death and replacement
 * @param {Object} gameState
 * @param {Object} monster
 * @param {number} slotIndex
 * @param {string|null} killerPlayerId
 * @returns {Object} Death event
 */
function handleMonsterDeath(gameState, monster, slotIndex, killerPlayerId) {
  const event = {
    type: 'monster_death',
    slotIndex,
    monsterId: monster.id,
    monsterName: monster.name,
    monsterMaxHp: monster.maxHp,
    killerPlayerId,
    drops: [],
    replacement: null,
  };
  
  // Award VP to killer
  if (killerPlayerId) {
    const killer = gameState.players.find(p => p.id === killerPlayerId);
    if (killer) {
      awardKillVP(killer, monster);
      event.vpAwarded = monster.maxHp;
      
      logEvent(
        gameState,
        `${killer.name} defeated ${monster.name} and earned ${monster.maxHp} VP`,
        { playerId: killerPlayerId, vp: monster.maxHp }
      );
    }
  }
  
  // Drop cards
  const droppedCards = dropCards(monster);
  event.drops = droppedCards;
  
  if (droppedCards.length > 0 && killerPlayerId) {
    const killer = gameState.players.find(p => p.id === killerPlayerId);
    droppedCards.forEach(cardType => {
      addCardToHand(killer, cardType);
    });
    
    logEvent(
      gameState,
      `${killer.name} received: ${droppedCards.join(', ')}`,
      { playerId: killerPlayerId, drops: droppedCards }
    );
  }
  
  // Transfer time bombs to new monster
  const timeBombs = getTimeBombsForTransfer(monster);
  
  // Replace monster
  const newMonster = replaceMonster(gameState, slotIndex, timeBombs);
  if (newMonster) {
    event.replacement = {
      monsterId: newMonster.id,
      monsterName: newMonster.name,
      maxHp: newMonster.maxHp,
    };
    
    logEvent(
      gameState,
      `${newMonster.name} (${newMonster.currentHp} HP) appeared in Slot ${slotIndex + 1}`,
      { slotIndex, monsterId: newMonster.id }
    );
    
    if (timeBombs.length > 0) {
      logEvent(
        gameState,
        `${timeBombs.length} Time Bomb(s) transferred to ${newMonster.name}`,
        { slotIndex, bombCount: timeBombs.length }
      );
    }
  } else {
    logEvent(gameState, `Slot ${slotIndex + 1} is now empty`, { slotIndex });
  }
  
  return event;
}

/**
 * Process a single player action
 * @param {Object} gameState
 * @param {Object} action - Player's action
 * @returns {Object} Action result
 */
function processPlayerAction(gameState, action) {
  const { playerId, cardType, targetSlot, secondaryTargetSlot } = action;
  const player = gameState.players.find(p => p.id === playerId);
  const slotIndex = targetSlot - 1; // Convert to 0-indexed
  
  const result = {
    playerId,
    playerName: player.name,
    cardType,
    targetSlot,
    events: [],
  };
  
  // Get target monster (may have changed if previous actions killed it)
  let monster = gameState.activeMonsters[slotIndex];
  
  if (!monster) {
    result.events.push({
      type: 'no_target',
      message: `Slot ${targetSlot} is empty`,
    });
    logEvent(gameState, `${player.name}'s action fizzled - Slot ${targetSlot} is empty`);
    return result;
  }
  
  // Check if monster is immune
  if (hasImmunity(monster) && cardType !== CardType.CHANGE_ORDER) {
    result.events.push({
      type: 'immune',
      monsterName: monster.name,
      message: `${monster.name} is immune to damage`,
    });
    logEvent(gameState, `${player.name}'s ${cardType} was blocked - ${monster.name} is immune`);
    return result;
  }
  
  // Remove card from hand if it's a special card
  if (cardType !== CardType.DAGGER && cardType !== CardType.CHANGE_ORDER) {
    removeCardFromHand(player, cardType);
  }
  
  // Apply card effect
  switch (cardType) {
    case CardType.DAGGER:
    case CardType.GRENADE:
      applyDaggerOrGrenade(gameState, player, monster, slotIndex, cardType, result);
      break;
      
    case CardType.DUAL_SWORDS:
      applyDualSwords(gameState, player, action, result);
      break;
      
    case CardType.POISON:
      applyPoisonCard(gameState, player, monster, slotIndex, result);
      break;
      
    case CardType.ICE:
      applyIceCard(gameState, player, monster, slotIndex, result);
      break;
      
    case CardType.TIME_BOMB:
      applyTimeBombCard(gameState, player, monster, slotIndex, result);
      break;
  }
  
  return result;
}

function applyDaggerOrGrenade(gameState, player, monster, slotIndex, cardType, result) {
  const damage = applyCardDamage(monster, cardType);
  
  result.events.push({
    type: 'damage',
    monsterName: monster.name,
    damage,
    remainingHp: monster.currentHp,
  });
  
  logEvent(
    gameState,
    `${player.name} used ${cardType} on ${monster.name} for ${damage} damage (${monster.currentHp}/${monster.maxHp} HP)`,
    { playerId: player.id, slotIndex, damage }
  );
  
  if (!isAlive(monster)) {
    const deathEvent = handleMonsterDeath(gameState, monster, slotIndex, player.id);
    result.events.push(deathEvent);
  }
}

function applyDualSwords(gameState, player, action, result) {
  const { targetSlot, secondaryTargetSlot } = action;
  
  if (secondaryTargetSlot) {
    // Two-slot mode
    const slot1 = targetSlot - 1;
    const slot2 = secondaryTargetSlot - 1;
    
    [slot1, slot2].forEach(slotIndex => {
      const monster = gameState.activeMonsters[slotIndex];
      if (!monster) return;
      
      const damage = applyCardDamage(monster, CardType.DUAL_SWORDS, { twoSlots: true });
      
      result.events.push({
        type: 'damage',
        slotIndex: slotIndex + 1,
        monsterName: monster.name,
        damage,
        remainingHp: monster.currentHp,
      });
      
      logEvent(
        gameState,
        `${player.name} used Dual Swords on ${monster.name} for ${damage} damage`,
        { playerId: player.id, slotIndex, damage }
      );
      
      if (!isAlive(monster)) {
        const deathEvent = handleMonsterDeath(gameState, monster, slotIndex, player.id);
        result.events.push(deathEvent);
      }
    });
  } else {
    // One-slot mode
    const slotIndex = targetSlot - 1;
    const monster = gameState.activeMonsters[slotIndex];
    if (!monster) return;
    
    const damage = applyCardDamage(monster, CardType.DUAL_SWORDS, { twoSlots: false });
    
    result.events.push({
      type: 'damage',
      monsterName: monster.name,
      damage,
      remainingHp: monster.currentHp,
    });
    
    logEvent(
      gameState,
      `${player.name} used Dual Swords on ${monster.name} for ${damage} damage`,
      { playerId: player.id, slotIndex, damage }
    );
    
    if (!isAlive(monster)) {
      const deathEvent = handleMonsterDeath(gameState, monster, slotIndex, player.id);
      result.events.push(deathEvent);
    }
  }
}

function applyPoisonCard(gameState, player, monster, slotIndex, result) {
  const damage = applyCardDamage(monster, CardType.POISON);
  applyPoison(monster);
  
  result.events.push({
    type: 'poison_applied',
    monsterName: monster.name,
    initialDamage: damage,
    remainingHp: monster.currentHp,
  });
  
  logEvent(
    gameState,
    `${player.name} poisoned ${monster.name} for ${damage} damage (poisoned)`,
    { playerId: player.id, slotIndex }
  );
  
  if (!isAlive(monster)) {
    const deathEvent = handleMonsterDeath(gameState, monster, slotIndex, player.id);
    result.events.push(deathEvent);
  }
}

function applyIceCard(gameState, player, monster, slotIndex, result) {
  const damage = applyCardDamage(monster, CardType.ICE);
  applyIceImmunity(monster, gameState.roundNumber);
  
  result.events.push({
    type: 'ice_applied',
    monsterName: monster.name,
    damage,
    remainingHp: monster.currentHp,
  });
  
  logEvent(
    gameState,
    `${player.name} used Ice on ${monster.name} for ${damage} damage (now immune)`,
    { playerId: player.id, slotIndex, damage }
  );
  
  if (!isAlive(monster)) {
    const deathEvent = handleMonsterDeath(gameState, monster, slotIndex, player.id);
    result.events.push(deathEvent);
  }
}

function applyTimeBombCard(gameState, player, monster, slotIndex, result) {
  applyTimeBomb(monster, gameState.roundNumber, player.id);
  
  result.events.push({
    type: 'timebomb_applied',
    monsterName: monster.name,
  });
  
  logEvent(
    gameState,
    `${player.name} planted a Time Bomb on ${monster.name}`,
    { playerId: player.id, slotIndex }
  );
}

/**
 * Process all player actions for a round
 * @param {Object} gameState
 * @param {Object[]} actions - All player actions
 * @param {Map<string, number>} priorityMap - Player priorities
 * @param {string[]} tieBreakOrder - Tie-break order
 * @returns {Object} Round results
 */
export function processRound(gameState, actions, priorityMap, tieBreakOrder = []) {
  const results = {
    roundNumber: gameState.roundNumber,
    startOfRoundEvents: [],
    turnOrder: [],
    actionResults: [],
    endOfRoundEvents: [],
    gameOver: false,
  };
  
  // Reset player round state
  gameState.players.forEach(player => resetPlayerRound(player));
  
  // Determine turn order
  const changeOrderMoves = actions
    .filter(a => a.cardType === CardType.CHANGE_ORDER)
    .map(a => ({
      playerId: a.playerId,
      newPosition: a.newPosition,
    }));
  
  // Process change order card usage
  changeOrderMoves.forEach(move => {
    const player = gameState.players.find(p => p.id === move.playerId);
    useChangeOrderCard(player);
  });
  
  const turnOrder = determineTurnOrder(
    gameState.players,
    priorityMap,
    changeOrderMoves,
    tieBreakOrder
  );
  
  gameState.turnOrder = turnOrder;
  results.turnOrder = turnOrder;
  
  logEvent(gameState, `Turn order: ${turnOrder.map(id => {
    const p = gameState.players.find(player => player.id === id);
    return p.name;
  }).join(' → ')}`);
  
  // Process start-of-round effects
  results.startOfRoundEvents = processStartOfRoundEffects(gameState);
  
  // Process each player's actions in turn order (dagger first, then special card)
  turnOrder.forEach(playerId => {
    const playerActions = actions.filter(a => a.playerId === playerId && a.cardType !== CardType.CHANGE_ORDER);
    
    // Process in order: Dagger first, then special cards
    const daggerAction = playerActions.find(a => a.cardType === CardType.DAGGER);
    const specialActions = playerActions.filter(a => a.cardType !== CardType.DAGGER);
    
    // Always process dagger first
    if (daggerAction) {
      const actionResult = processPlayerAction(gameState, daggerAction);
      results.actionResults.push(actionResult);
    }
    
    // Then process special cards
    specialActions.forEach(action => {
      const actionResult = processPlayerAction(gameState, action);
      results.actionResults.push(actionResult);
    });
  });
  
  // Clean up expired effects
  gameState.activeMonsters.forEach(monster => {
    if (monster) {
      cleanupExpiredEffects(monster, gameState.roundNumber);
    }
  });
  
  // Check if game is over
  results.gameOver = checkGameOver(gameState);
  gameState.isGameOver = results.gameOver;
  
  if (!results.gameOver) {
    gameState.roundNumber++;
  }
  
  return results;
}

