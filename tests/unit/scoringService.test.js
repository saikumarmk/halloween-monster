import { describe, it, expect, beforeEach } from 'vitest';
import {
  awardKillVP,
  calculateFinalScores,
  getPlayerRankings,
} from '../../src/server/services/scoringService.js';
import { createPlayer } from '../../src/server/models/Player.js';
import { createTeam, addPlayerToTeam } from '../../src/server/models/Team.js';
import { createMonster } from '../../src/server/models/Monster.js';

describe('scoringService', () => {
  describe('awardKillVP', () => {
    it('should award VP equal to monster max HP', () => {
      const player = createPlayer('Alice', 'team1');
      const monster = createMonster('Zombie', 8, []);
      
      awardKillVP(player, monster);
      
      expect(player.vp).toBe(8);
    });

    it('should accumulate VP from multiple kills', () => {
      const player = createPlayer('Alice', 'team1');
      const monster1 = createMonster('Zombie', 8, []);
      const monster2 = createMonster('Vampire', 12, []);
      
      awardKillVP(player, monster1);
      awardKillVP(player, monster2);
      
      expect(player.vp).toBe(20);
    });
  });

  describe('calculateFinalScores', () => {
    it('should calculate team scores correctly', () => {
      const team1 = createTeam('Team A');
      const team2 = createTeam('Team B');
      
      const player1 = createPlayer('Alice', team1.id);
      const player2 = createPlayer('Bob', team1.id);
      const player3 = createPlayer('Charlie', team2.id);
      
      player1.vp = 20;
      player2.vp = 10;
      player3.vp = 25;
      
      addPlayerToTeam(team1, player1.id);
      addPlayerToTeam(team1, player2.id);
      addPlayerToTeam(team2, player3.id);
      
      const results = calculateFinalScores([team1, team2], [player1, player2, player3]);
      
      expect(results).toHaveLength(2);
      
      // Team B should be first (higher avg)
      expect(results[0].teamName).toBe('Team B');
      expect(results[0].avgVP).toBe(25);
      expect(results[0].totalVP).toBe(25);
      
      // Team A should be second
      expect(results[1].teamName).toBe('Team A');
      expect(results[1].avgVP).toBe(15);
      expect(results[1].totalVP).toBe(30);
    });

    it('should handle equal average VPs', () => {
      const team1 = createTeam('Team A');
      const team2 = createTeam('Team B');
      
      const player1 = createPlayer('Alice', team1.id);
      const player2 = createPlayer('Bob', team2.id);
      
      player1.vp = 20;
      player2.vp = 20;
      
      addPlayerToTeam(team1, player1.id);
      addPlayerToTeam(team2, player2.id);
      
      const results = calculateFinalScores([team1, team2], [player1, player2]);
      
      expect(results[0].avgVP).toBe(results[1].avgVP);
    });
  });

  describe('getPlayerRankings', () => {
    it('should rank players by VP in descending order', () => {
      const player1 = createPlayer('Alice', 'team1');
      const player2 = createPlayer('Bob', 'team1');
      const player3 = createPlayer('Charlie', 'team2');
      
      player1.vp = 15;
      player2.vp = 25;
      player3.vp = 10;
      
      const rankings = getPlayerRankings([player1, player2, player3]);
      
      expect(rankings).toHaveLength(3);
      expect(rankings[0].name).toBe('Bob');
      expect(rankings[0].vp).toBe(25);
      expect(rankings[1].name).toBe('Alice');
      expect(rankings[2].name).toBe('Charlie');
    });
  });
});



