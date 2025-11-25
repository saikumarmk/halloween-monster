/**
 * Sort players by their priority values (descending)
 * @param {Object[]} players
 * @param {Map<string, number>} priorityMap - Map of playerId to priority value
 * @returns {string[]} Ordered array of player IDs
 */
export function sortByPriority(players, priorityMap) {
  const sorted = [...players].sort((a, b) => {
    const priorityA = priorityMap.get(a.id) || 0;
    const priorityB = priorityMap.get(b.id) || 0;
    return priorityB - priorityA; // Descending order
  });
  
  return sorted.map(p => p.id);
}

/**
 * Apply change order moves to turn order
 * Processes moves in submission order (first to last)
 * @param {string[]} turnOrder - Current turn order (array of player IDs)
 * @param {Array<{playerId: string, newPosition: number}>} changeOrderMoves
 * @returns {string[]} Updated turn order
 */
export function applyChangeOrderMoves(turnOrder, changeOrderMoves) {
  let order = [...turnOrder];
  
  // Process each change order move in submission order
  changeOrderMoves.forEach(move => {
    const { playerId, newPosition } = move;
    
    // Remove player from current position
    const currentIndex = order.indexOf(playerId);
    if (currentIndex !== -1) {
      order.splice(currentIndex, 1);
    }
    
    // Convert from 1-indexed (user-facing) to 0-indexed (internal)
    const zeroIndexedPosition = newPosition - 1;
    const insertIndex = Math.max(0, Math.min(zeroIndexedPosition, order.length));
    order.splice(insertIndex, 0, playerId);
  });
  
  return order;
}

/**
 * Determine final turn order for a round
 * @param {Object[]} players
 * @param {Map<string, number>} priorityMap - Map of playerId to priority
 * @param {Array<{playerId: string, newPosition: number}>} changeOrderMoves
 * @param {string[]} tieBreakOrder - Order of players who tied (for VP ties)
 * @returns {string[]} Final turn order
 */
export function determineTurnOrder(players, priorityMap, changeOrderMoves = [], tieBreakOrder = []) {
  // Step 1: Sort by priority
  let turnOrder = sortByPriority(players, priorityMap);
  
  // Step 2: Apply tie-break order if provided
  if (tieBreakOrder && tieBreakOrder.length > 0) {
    turnOrder = applyTieBreaks(turnOrder, priorityMap, tieBreakOrder);
  }
  
  // Step 3: Apply change order moves
  if (changeOrderMoves.length > 0) {
    turnOrder = applyChangeOrderMoves(turnOrder, changeOrderMoves);
  }
  
  return turnOrder;
}

/**
 * Apply tie-break ordering for players with same priority
 * @param {string[]} turnOrder
 * @param {Map<string, number>} priorityMap
 * @param {string[]} tieBreakOrder - Desired order for tied players
 * @returns {string[]}
 */
function applyTieBreaks(turnOrder, priorityMap, tieBreakOrder) {
  // Group players by priority
  const priorityGroups = new Map();
  
  turnOrder.forEach(playerId => {
    const priority = priorityMap.get(playerId) || 0;
    if (!priorityGroups.has(priority)) {
      priorityGroups.set(priority, []);
    }
    priorityGroups.get(priority).push(playerId);
  });
  
  // For each group with ties, apply the tie-break order
  priorityGroups.forEach((playerIds, priority) => {
    if (playerIds.length > 1) {
      // Sort this group according to tieBreakOrder
      playerIds.sort((a, b) => {
        const indexA = tieBreakOrder.indexOf(a);
        const indexB = tieBreakOrder.indexOf(b);
        
        // If both in tie-break order, use that order
        if (indexA !== -1 && indexB !== -1) {
          return indexA - indexB;
        }
        // If only one is in tie-break order, prioritize it
        if (indexA !== -1) return -1;
        if (indexB !== -1) return 1;
        // Otherwise maintain current order
        return 0;
      });
    }
  });
  
  // Reconstruct turn order from priority groups
  const result = [];
  const sortedPriorities = Array.from(priorityGroups.keys()).sort((a, b) => b - a);
  
  sortedPriorities.forEach(priority => {
    result.push(...priorityGroups.get(priority));
  });
  
  return result;
}

/**
 * Validate priority allocations for a team
 * @param {Object} team
 * @param {Map<string, number>} priorityMap
 * @param {number} totalPoints - Total points team should allocate
 * @returns {boolean}
 */
export function validateTeamPriorities(team, priorityMap, totalPoints) {
  const teamTotal = team.playerIds.reduce((sum, playerId) => {
    return sum + (priorityMap.get(playerId) || 0);
  }, 0);
  
  return teamTotal === totalPoints;
}



