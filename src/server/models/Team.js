import { generateId } from '../../shared/utils.js';

/**
 * Create a new team
 * @param {string} name - Team name
 * @returns {Object} Team object
 */
export function createTeam(name) {
  return {
    id: generateId(),
    name,
    playerIds: [],
  };
}

/**
 * Add a player to team
 * @param {Object} team
 * @param {string} playerId
 */
export function addPlayerToTeam(team, playerId) {
  if (!team.playerIds.includes(playerId)) {
    team.playerIds.push(playerId);
  }
}

/**
 * Calculate team's total VP
 * @param {Object} team
 * @param {Object[]} players - All players
 * @returns {number}
 */
export function calculateTeamVP(team, players) {
  return team.playerIds.reduce((sum, playerId) => {
    const player = players.find(p => p.id === playerId);
    return sum + (player ? player.vp : 0);
  }, 0);
}

/**
 * Calculate team's average VP
 * @param {Object} team
 * @param {Object[]} players - All players
 * @returns {number}
 */
export function calculateTeamAverageVP(team, players) {
  if (team.playerIds.length === 0) return 0;
  return calculateTeamVP(team, players) / team.playerIds.length;
}



