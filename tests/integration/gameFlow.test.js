import { describe, it, expect, beforeEach } from 'vitest';
import { createPlayer } from '../../src/server/models/Player.js';
import { createTeam, addPlayerToTeam } from '../../src/server/models/Team.js';
import { createMonster } from '../../src/server/models/Monster.js';
import { createGameState } from '../../src/server/models/GameState.js';
import { processRound } from '../../src/server/gameEngine.js';
import { CardType } from '../../src/shared/constants.js';
import { calculateFinalScores } from '../../src/server/services/scoringService.js';

describe('Game Flow Integration Tests', () => {
  let gameState;
  let players;
  let teams;

  beforeEach(() => {
    // Create teams
    const team1 = createTeam('Team A');
    const team2 = createTeam('Team B');
    teams = [team1, team2];

    // Create players
    const player1 = createPlayer('Alice', team1.id);
    const player2 = createPlayer('Bob', team1.id);
    const player3 = createPlayer('Charlie', team2.id);
    
    addPlayerToTeam(team1, player1.id);
    addPlayerToTeam(team1, player2.id);
    addPlayerToTeam(team2, player3.id);
    
    players = [player1, player2, player3];

    // Create monsters (just 6 for faster tests)
    const monsters = [
      createMonster('Zombie', 3, [CardType.POISON]),
      createMonster('Skeleton', 4, [CardType.ICE]),
      createMonster('Ghost', 5, [CardType.GRENADE]),
      createMonster('Vampire', 6, [CardType.TIME_BOMB]),
      createMonster('Werewolf', 7, [CardType.DUAL_SWORDS]),
      createMonster('Mummy', 8, [CardType.POISON]),
    ];

    gameState = createGameState(players, teams, monsters);
  });

  describe('Basic Round Resolution', () => {
    it('should process a simple round with dagger attacks', () => {
      const actions = [
        { playerId: players[0].id, cardType: CardType.DAGGER, targetSlot: 1 },
        { playerId: players[1].id, cardType: CardType.DAGGER, targetSlot: 1 },
        { playerId: players[2].id, cardType: CardType.DAGGER, targetSlot: 1 },
      ];

      const priorityMap = new Map([
        [players[0].id, 10],
        [players[1].id, 5],
        [players[2].id, 8],
      ]);

      const results = processRound(gameState, actions, priorityMap);

      expect(results.roundNumber).toBe(1);
      expect(results.actionResults).toHaveLength(3);
      expect(results.gameOver).toBe(false);
      
      // Zombie should be dead after 3 dagger hits (3 + 3 + 3 = 9 damage on 3 HP)
      expect(gameState.activeMonsters[0].name).not.toBe('Zombie');
    });

    it('should award VP to the killing player', () => {
      const actions = [
        { playerId: players[0].id, cardType: CardType.DAGGER, targetSlot: 1 }, // 3 damage, kills Zombie (3 HP)
        { playerId: players[1].id, cardType: CardType.DAGGER, targetSlot: 2 },
        { playerId: players[2].id, cardType: CardType.DAGGER, targetSlot: 3 },
      ];

      const priorityMap = new Map([
        [players[0].id, 10],
        [players[1].id, 5],
        [players[2].id, 8],
      ]);

      processRound(gameState, actions, priorityMap);

      expect(players[0].vp).toBe(3); // Killed Zombie with 3 max HP
    });

    it('should replace defeated monsters with queued monsters', () => {
      const initialSlot1Monster = gameState.activeMonsters[0].name;
      
      const actions = [
        { playerId: players[0].id, cardType: CardType.GRENADE, targetSlot: 1 }, // 6 damage, kills Zombie
        { playerId: players[1].id, cardType: CardType.DAGGER, targetSlot: 2 },
        { playerId: players[2].id, cardType: CardType.DAGGER, targetSlot: 3 },
      ];

      const priorityMap = new Map([
        [players[0].id, 10],
        [players[1].id, 5],
        [players[2].id, 8],
      ]);

      processRound(gameState, actions, priorityMap);

      expect(gameState.activeMonsters[0].name).not.toBe(initialSlot1Monster);
      expect(gameState.monsterQueue.length).toBe(2); // Started with 3 in queue, one moved to active
    });
  });

  describe('Status Effects', () => {
    it('should apply poison and deal damage at start of next round', () => {
      // Give player1 a poison card
      players[0].hand.push(CardType.POISON);

      const actions = [
        { playerId: players[0].id, cardType: CardType.POISON, targetSlot: 1 },
        { playerId: players[1].id, cardType: CardType.DAGGER, targetSlot: 2 },
        { playerId: players[2].id, cardType: CardType.DAGGER, targetSlot: 3 },
      ];

      const priorityMap = new Map([
        [players[0].id, 10],
        [players[1].id, 5],
        [players[2].id, 8],
      ]);

      processRound(gameState, actions, priorityMap);

      const monsterAfterRound1 = gameState.activeMonsters[0];
      expect(monsterAfterRound1.statusEffects.some(e => e.type === 'Poison')).toBe(true);

      // Round 2: poison should deal damage
      const actions2 = [
        { playerId: players[0].id, cardType: CardType.DAGGER, targetSlot: 2 },
        { playerId: players[1].id, cardType: CardType.DAGGER, targetSlot: 2 },
        { playerId: players[2].id, cardType: CardType.DAGGER, targetSlot: 2 },
      ];

      const results2 = processRound(gameState, actions2, priorityMap);
      
      expect(results2.startOfRoundEvents.some(e => e.type === 'poison_damage')).toBe(true);
    });

    it('should apply ice immunity and block damage', () => {
      players[0].hand.push(CardType.ICE);

      // Use slot 2 (Skeleton with 4 HP) so it doesn't die from ice attack
      const actions = [
        { playerId: players[0].id, cardType: CardType.ICE, targetSlot: 2 },
        { playerId: players[1].id, cardType: CardType.DAGGER, targetSlot: 2 }, // Should be blocked
        { playerId: players[2].id, cardType: CardType.DAGGER, targetSlot: 2 }, // Should be blocked
      ];

      const priorityMap = new Map([
        [players[0].id, 10],
        [players[1].id, 5],
        [players[2].id, 8],
      ]);

      const initialMonster = gameState.activeMonsters[1]; // Slot 2
      const initialHp = initialMonster.currentHp;
      
      processRound(gameState, actions, priorityMap);

      // Monster should only have taken 3 damage from ice, not the 6 from two daggers
      // Also verify it's the same monster (not replaced)
      expect(gameState.activeMonsters[1].id).toBe(initialMonster.id);
      expect(gameState.activeMonsters[1].currentHp).toBe(initialHp - 3);
    });

    it('should trigger time bombs on the next round', () => {
      players[0].hand.push(CardType.TIME_BOMB);

      const actions = [
        { playerId: players[0].id, cardType: CardType.TIME_BOMB, targetSlot: 2 },
        { playerId: players[1].id, cardType: CardType.DAGGER, targetSlot: 3 },
        { playerId: players[2].id, cardType: CardType.DAGGER, targetSlot: 3 },
      ];

      const priorityMap = new Map([
        [players[0].id, 10],
        [players[1].id, 5],
        [players[2].id, 8],
      ]);

      processRound(gameState, actions, priorityMap);

      // Time bomb planted, should not explode yet
      const monster = gameState.activeMonsters[1];
      expect(monster.statusEffects.some(e => e.type === 'TimeBomb')).toBe(true);

      // Round 2: bomb should explode
      const actions2 = [
        { playerId: players[0].id, cardType: CardType.DAGGER, targetSlot: 3 },
        { playerId: players[1].id, cardType: CardType.DAGGER, targetSlot: 3 },
        { playerId: players[2].id, cardType: CardType.DAGGER, targetSlot: 3 },
      ];

      const results2 = processRound(gameState, actions2, priorityMap);
      
      expect(results2.startOfRoundEvents.some(e => e.type === 'timebomb_explosion')).toBe(true);
    });
  });

  describe('Change Order', () => {
    it('should allow players to change turn order', () => {
      const actions = [
        { playerId: players[0].id, cardType: CardType.CHANGE_ORDER, newPosition: 3 }, // 1-indexed: move to position 3
        { playerId: players[1].id, cardType: CardType.DAGGER, targetSlot: 1 },
        { playerId: players[2].id, cardType: CardType.DAGGER, targetSlot: 1 },
      ];

      const priorityMap = new Map([
        [players[0].id, 10], // Normally would go first
        [players[1].id, 5],
        [players[2].id, 8],
      ]);

      const results = processRound(gameState, actions, priorityMap);

      // Alice should NOT be first in turn order due to change order
      expect(results.turnOrder[0]).not.toBe(players[0].id);
    });
  });

  describe('Game Completion', () => {
    it('should end game when all monsters are defeated', () => {
      // Kill all monsters quickly
      let round = 1;
      
      while (!gameState.isGameOver && round < 20) {
        const actions = [
          { playerId: players[0].id, cardType: CardType.GRENADE, targetSlot: 1 },
          { playerId: players[1].id, cardType: CardType.GRENADE, targetSlot: 2 },
          { playerId: players[2].id, cardType: CardType.GRENADE, targetSlot: 3 },
        ];

        // Give them infinite grenades for testing
        players[0].hand = [CardType.GRENADE];
        players[1].hand = [CardType.GRENADE];
        players[2].hand = [CardType.GRENADE];

        const priorityMap = new Map([
          [players[0].id, 10],
          [players[1].id, 5],
          [players[2].id, 8],
        ]);

        const results = processRound(gameState, actions, priorityMap);
        
        if (results.gameOver) {
          expect(gameState.isGameOver).toBe(true);
          expect(gameState.monsterQueue.length).toBe(0);
          expect(gameState.activeMonsters.every(m => m === null)).toBe(true);
          break;
        }
        
        round++;
      }

      expect(gameState.isGameOver).toBe(true);
    });

    it('should calculate correct final scores', () => {
      // Manually set VP for testing
      players[0].vp = 20;
      players[1].vp = 10;
      players[2].vp = 30;

      const finalScores = calculateFinalScores(teams, players);

      expect(finalScores).toHaveLength(2);
      
      // Team B (Charlie: 30 VP, avg = 30) should win
      expect(finalScores[0].teamName).toBe('Team B');
      expect(finalScores[0].avgVP).toBe(30);
      
      // Team A (Alice: 20, Bob: 10, avg = 15) should be second
      expect(finalScores[1].teamName).toBe('Team A');
      expect(finalScores[1].avgVP).toBe(15);
    });
  });

  describe('Edge Cases', () => {
    it('should handle monster with 0 HP correctly', () => {
      gameState.activeMonsters[0].currentHp = 1;

      const actions = [
        { playerId: players[0].id, cardType: CardType.DAGGER, targetSlot: 1 },
        { playerId: players[1].id, cardType: CardType.DAGGER, targetSlot: 1 }, // Should redirect
        { playerId: players[2].id, cardType: CardType.DAGGER, targetSlot: 1 }, // Should redirect
      ];

      const priorityMap = new Map([
        [players[0].id, 10],
        [players[1].id, 5],
        [players[2].id, 8],
      ]);

      const results = processRound(gameState, actions, priorityMap);

      // All actions should resolve without errors
      expect(results.actionResults).toHaveLength(3);
    });

    it('should handle empty monster slot', () => {
      // Manually set all monsters to null
      gameState.activeMonsters = [null, null, null];
      gameState.monsterQueue = [];

      const actions = [
        { playerId: players[0].id, cardType: CardType.DAGGER, targetSlot: 1 },
        { playerId: players[1].id, cardType: CardType.DAGGER, targetSlot: 2 },
        { playerId: players[2].id, cardType: CardType.DAGGER, targetSlot: 3 },
      ];

      const priorityMap = new Map([
        [players[0].id, 10],
        [players[1].id, 5],
        [players[2].id, 8],
      ]);

      const results = processRound(gameState, actions, priorityMap);

      expect(results.gameOver).toBe(true);
    });
  });
});

