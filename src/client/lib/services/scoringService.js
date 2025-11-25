import { addVP } from '../models/Player.js';
import { calculateTeamAverageVP } from '../models/Team.js';

/**
 * Award VP to player for killing a monster
 * @param {Object} player
 * @param {Object} monster - The defeated monster
 */
export function awardKillVP(player, monster) {
  addVP(player, monster.maxHp);
}

/**
 * Calculate final scores for all teams
 * @param {Object[]} teams
 * @param {Object[]} players
 * @returns {Object[]} Sorted array of team results
 */
export function calculateFinalScores(teams, players) {
  const teamScores = teams.map(team => {
    const totalVP = team.playerIds.reduce((sum, playerId) => {
      const player = players.find(p => p.id === playerId);
      return sum + (player ? player.vp : 0);
    }, 0);
    
    const avgVP = calculateTeamAverageVP(team, players);
    
    const teamPlayers = team.playerIds.map(playerId => {
      const player = players.find(p => p.id === playerId);
      return {
        id: player.id,
        name: player.name,
        vp: player.vp,
      };
    });
    
    return {
      teamId: team.id,
      teamName: team.name,
      totalVP,
      avgVP,
      players: teamPlayers,
    };
  });
  
  // Sort by average VP (descending)
  return teamScores.sort((a, b) => b.avgVP - a.avgVP);
}

/**
 * Get player rankings
 * @param {Object[]} players
 * @returns {Object[]} Sorted array of player results
 */
export function getPlayerRankings(players) {
  return [...players]
    .map(p => ({
      id: p.id,
      name: p.name,
      teamId: p.teamId,
      vp: p.vp,
    }))
    .sort((a, b) => b.vp - a.vp);
}



