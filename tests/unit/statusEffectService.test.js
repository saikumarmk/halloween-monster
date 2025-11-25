import { describe, it, expect, beforeEach } from 'vitest';
import {
  applyPoison,
  applyIceImmunity,
  applyTimeBomb,
  processPoisonDamage,
  processTimeBombExplosions,
  cleanupExpiredEffects,
  getStatusSummary,
} from '../../src/server/services/statusEffectService.js';
import { createMonster } from '../../src/server/models/Monster.js';
import { StatusEffectType } from '../../src/shared/constants.js';

describe('statusEffectService', () => {
  let monster;

  beforeEach(() => {
    monster = createMonster('TestMonster', 20, []);
  });

  describe('applyPoison', () => {
    it('should add poison status to monster', () => {
      applyPoison(monster);
      
      expect(monster.statusEffects).toHaveLength(1);
      expect(monster.statusEffects[0].type).toBe(StatusEffectType.POISON);
      expect(monster.statusEffects[0].damagePerRound).toBe(1);
    });

    it('should stack multiple poison effects', () => {
      applyPoison(monster);
      applyPoison(monster);
      
      expect(monster.statusEffects).toHaveLength(2);
    });
  });

  describe('applyIceImmunity', () => {
    it('should add ice immunity status', () => {
      applyIceImmunity(monster, 1);
      
      expect(monster.statusEffects).toHaveLength(1);
      expect(monster.statusEffects[0].type).toBe(StatusEffectType.ICE_IMMUNE);
      expect(monster.statusEffects[0].untilRound).toBe(2);
    });
  });

  describe('applyTimeBomb', () => {
    it('should add time bomb status', () => {
      applyTimeBomb(monster, 1, 'player123');
      
      expect(monster.statusEffects).toHaveLength(1);
      expect(monster.statusEffects[0].type).toBe(StatusEffectType.TIME_BOMB);
      expect(monster.statusEffects[0].triggerRound).toBe(2);
      expect(monster.statusEffects[0].damage).toBe(10);
      expect(monster.statusEffects[0].ownerPlayerId).toBe('player123');
    });
  });

  describe('processPoisonDamage', () => {
    it('should apply poison damage at start of round', () => {
      applyPoison(monster);
      
      const damage = processPoisonDamage(monster);
      
      expect(damage).toBe(1);
      expect(monster.currentHp).toBe(19);
    });

    it('should apply stacked poison damage', () => {
      applyPoison(monster);
      applyPoison(monster);
      
      const damage = processPoisonDamage(monster);
      
      expect(damage).toBe(2);
      expect(monster.currentHp).toBe(18);
    });

    it('should return 0 if no poison effects', () => {
      const damage = processPoisonDamage(monster);
      
      expect(damage).toBe(0);
      expect(monster.currentHp).toBe(20);
    });
  });

  describe('processTimeBombExplosions', () => {
    it('should trigger time bombs on correct round', () => {
      applyTimeBomb(monster, 1, 'player123');
      
      const explosions = processTimeBombExplosions(monster, 2);
      
      expect(explosions).toHaveLength(1);
      expect(explosions[0].playerId).toBe('player123');
      expect(explosions[0].damage).toBe(10);
      expect(monster.currentHp).toBe(10);
    });

    it('should not trigger time bombs before their round', () => {
      applyTimeBomb(monster, 1, 'player123');
      
      const explosions = processTimeBombExplosions(monster, 1);
      
      expect(explosions).toHaveLength(0);
      expect(monster.currentHp).toBe(20);
    });

    it('should remove exploded bombs', () => {
      applyTimeBomb(monster, 1, 'player123');
      
      processTimeBombExplosions(monster, 2);
      
      expect(monster.statusEffects).toHaveLength(0);
    });

    it('should handle multiple time bombs', () => {
      applyTimeBomb(monster, 1, 'player1');
      applyTimeBomb(monster, 1, 'player2');
      
      const explosions = processTimeBombExplosions(monster, 2);
      
      expect(explosions).toHaveLength(2);
      expect(monster.currentHp).toBe(0);
    });
  });

  describe('cleanupExpiredEffects', () => {
    it('should remove expired ice immunity', () => {
      applyIceImmunity(monster, 1);
      
      cleanupExpiredEffects(monster, 2);
      
      expect(monster.statusEffects).toHaveLength(0);
    });

    it('should not remove active ice immunity', () => {
      applyIceImmunity(monster, 2);
      
      cleanupExpiredEffects(monster, 2);
      
      expect(monster.statusEffects).toHaveLength(1);
    });

    it('should not affect poison or time bombs', () => {
      applyPoison(monster);
      applyTimeBomb(monster, 1, 'player123');
      
      cleanupExpiredEffects(monster, 2);
      
      expect(monster.statusEffects).toHaveLength(2);
    });
  });

  describe('getStatusSummary', () => {
    it('should return correct status summary', () => {
      applyPoison(monster);
      applyPoison(monster);
      applyIceImmunity(monster, 2);
      applyTimeBomb(monster, 1, 'player1');
      
      const summary = getStatusSummary(monster);
      
      expect(summary.poison).toBe(2);
      expect(summary.iceImmune).toBe(true);
      expect(summary.timeBombs).toBe(1);
    });

    it('should return empty summary for clean monster', () => {
      const summary = getStatusSummary(monster);
      
      expect(summary.poison).toBe(0);
      expect(summary.iceImmune).toBe(false);
      expect(summary.timeBombs).toBe(0);
    });
  });
});



