import { describe, it, expect, beforeEach } from 'vitest';
import {
  sortByPriority,
  applyChangeOrderMoves,
  determineTurnOrder,
  validateTeamPriorities,
} from '../../src/server/services/turnOrderService.js';
import { createPlayer } from '../../src/server/models/Player.js';
import { createTeam } from '../../src/server/models/Team.js';

describe('turnOrderService', () => {
  let players;
  let priorityMap;

  beforeEach(() => {
    const team1 = createTeam('Team A');
    const team2 = createTeam('Team B');
    
    players = [
      createPlayer('Alice', team1.id),
      createPlayer('Bob', team1.id),
      createPlayer('Charlie', team2.id),
      createPlayer('Diana', team2.id),
    ];

    priorityMap = new Map([
      [players[0].id, 10], // Alice
      [players[1].id, 5],  // Bob
      [players[2].id, 8],  // Charlie
      [players[3].id, 3],  // Diana
    ]);
  });

  describe('sortByPriority', () => {
    it('should sort players by priority in descending order', () => {
      const order = sortByPriority(players, priorityMap);
      
      expect(order).toEqual([
        players[0].id, // Alice (10)
        players[2].id, // Charlie (8)
        players[1].id, // Bob (5)
        players[3].id, // Diana (3)
      ]);
    });

    it('should handle equal priorities', () => {
      priorityMap.set(players[1].id, 10); // Bob now has same as Alice
      
      const order = sortByPriority(players, priorityMap);
      
      expect(order).toHaveLength(4);
      expect([order[0], order[1]]).toContain(players[0].id);
      expect([order[0], order[1]]).toContain(players[1].id);
    });

    it('should handle missing priorities as 0', () => {
      const newPlayer = createPlayer('Eve', players[0].teamId);
      const allPlayers = [...players, newPlayer];
      
      const order = sortByPriority(allPlayers, priorityMap);
      
      expect(order[order.length - 1]).toBe(newPlayer.id);
    });
  });

  describe('applyChangeOrderMoves', () => {
    it('should move player to new position', () => {
      const initialOrder = [players[0].id, players[1].id, players[2].id, players[3].id];
      const moves = [{ playerId: players[3].id, newPosition: 1 }]; // 1-indexed: move to first position
      
      const newOrder = applyChangeOrderMoves(initialOrder, moves);
      
      expect(newOrder[0]).toBe(players[3].id);
      expect(newOrder).toHaveLength(4);
    });

    it('should handle multiple change order moves in sequence', () => {
      const initialOrder = [players[0].id, players[1].id, players[2].id, players[3].id];
      const moves = [
        { playerId: players[3].id, newPosition: 1 }, // 1-indexed: move to first position
        { playerId: players[0].id, newPosition: 3 }, // 1-indexed: move to third position
      ];
      
      const newOrder = applyChangeOrderMoves(initialOrder, moves);
      
      expect(newOrder).toHaveLength(4);
      expect(newOrder).toContain(players[0].id);
      expect(newOrder).toContain(players[3].id);
    });

    it('should clamp position to valid range', () => {
      const initialOrder = [players[0].id, players[1].id, players[2].id];
      const moves = [{ playerId: players[0].id, newPosition: 100 }];
      
      const newOrder = applyChangeOrderMoves(initialOrder, moves);
      
      expect(newOrder[newOrder.length - 1]).toBe(players[0].id);
    });

    it('should handle invalid positions (treat like position 1)', () => {
      const initialOrder = [players[0].id, players[1].id, players[2].id];
      const moves = [{ playerId: players[2].id, newPosition: 0 }]; // Invalid 1-indexed, will clamp to first
      
      const newOrder = applyChangeOrderMoves(initialOrder, moves);
      
      expect(newOrder[0]).toBe(players[2].id);
    });
  });

  describe('determineTurnOrder', () => {
    it('should combine priority sort and change order moves', () => {
      const moves = [{ playerId: players[3].id, newPosition: 1 }]; // 1-indexed: move to first position
      
      const order = determineTurnOrder(players, priorityMap, moves);
      
      expect(order[0]).toBe(players[3].id); // Diana moved to first
      expect(order).toHaveLength(4);
    });

    it('should work without change order moves', () => {
      const order = determineTurnOrder(players, priorityMap, []);
      
      expect(order).toEqual([
        players[0].id, // Alice (10)
        players[2].id, // Charlie (8)
        players[1].id, // Bob (5)
        players[3].id, // Diana (3)
      ]);
    });

    it('should apply tie-break order for equal priorities', () => {
      priorityMap.set(players[0].id, 10);
      priorityMap.set(players[1].id, 10);
      
      const tieBreakOrder = [players[1].id, players[0].id];
      
      const order = determineTurnOrder(players, priorityMap, [], tieBreakOrder);
      
      expect(order[0]).toBe(players[1].id);
      expect(order[1]).toBe(players[0].id);
    });
  });

  describe('validateTeamPriorities', () => {
    it('should validate correct team allocation', () => {
      const team = createTeam('Team A');
      team.playerIds = [players[0].id, players[1].id];
      
      const map = new Map([
        [players[0].id, 10],
        [players[1].id, 8],
      ]);
      
      const valid = validateTeamPriorities(team, map, 18);
      
      expect(valid).toBe(true);
    });

    it('should reject incorrect allocation', () => {
      const team = createTeam('Team A');
      team.playerIds = [players[0].id, players[1].id];
      
      const map = new Map([
        [players[0].id, 10],
        [players[1].id, 8],
      ]);
      
      const valid = validateTeamPriorities(team, map, 20);
      
      expect(valid).toBe(false);
    });
  });
});



