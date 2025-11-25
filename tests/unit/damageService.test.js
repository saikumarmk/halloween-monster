import { describe, it, expect, beforeEach } from 'vitest';
import { applyCardDamage, calculateCardDamage } from '../../src/server/services/damageService.js';
import { createMonster } from '../../src/server/models/Monster.js';
import { CardType, CardDamage } from '../../src/shared/constants.js';
import { addStatusEffect } from '../../src/server/models/Monster.js';
import { createIceImmuneEffect } from '../../src/server/models/StatusEffect.js';

describe('damageService', () => {
  let monster;

  beforeEach(() => {
    monster = createMonster('TestMonster', 20, []);
  });

  describe('applyCardDamage', () => {
    it('should apply dagger damage correctly', () => {
      const damage = applyCardDamage(monster, CardType.DAGGER);
      
      expect(damage).toBe(3);
      expect(monster.currentHp).toBe(17);
    });

    it('should apply grenade damage correctly', () => {
      const damage = applyCardDamage(monster, CardType.GRENADE);
      
      expect(damage).toBe(6);
      expect(monster.currentHp).toBe(14);
    });

    it('should apply ice damage correctly', () => {
      const damage = applyCardDamage(monster, CardType.ICE);
      
      expect(damage).toBe(3);
      expect(monster.currentHp).toBe(17);
    });

    it('should apply poison damage correctly', () => {
      const damage = applyCardDamage(monster, CardType.POISON);
      
      expect(damage).toBe(1);
      expect(monster.currentHp).toBe(19);
    });

    it('should apply dual swords damage in one-slot mode', () => {
      const damage = applyCardDamage(monster, CardType.DUAL_SWORDS, { twoSlots: false });
      
      expect(damage).toBe(4);
      expect(monster.currentHp).toBe(16);
    });

    it('should apply dual swords damage in two-slot mode', () => {
      const damage = applyCardDamage(monster, CardType.DUAL_SWORDS, { twoSlots: true });
      
      expect(damage).toBe(2);
      expect(monster.currentHp).toBe(18);
    });

    it('should not apply time bomb damage immediately', () => {
      const damage = applyCardDamage(monster, CardType.TIME_BOMB);
      
      expect(damage).toBe(0);
      expect(monster.currentHp).toBe(20);
    });

    it('should not damage immune monsters', () => {
      addStatusEffect(monster, createIceImmuneEffect(2));
      
      const damage = applyCardDamage(monster, CardType.DAGGER);
      
      expect(damage).toBe(0);
      expect(monster.currentHp).toBe(20);
    });

    it('should not reduce HP below 0', () => {
      monster.currentHp = 2;
      
      const damage = applyCardDamage(monster, CardType.GRENADE);
      
      expect(monster.currentHp).toBe(0);
    });
  });

  describe('calculateCardDamage', () => {
    it('should calculate correct damage values for all card types', () => {
      expect(calculateCardDamage(CardType.DAGGER)).toBe(3);
      expect(calculateCardDamage(CardType.GRENADE)).toBe(6);
      expect(calculateCardDamage(CardType.ICE)).toBe(3);
      expect(calculateCardDamage(CardType.POISON)).toBe(1);
      expect(calculateCardDamage(CardType.TIME_BOMB)).toBe(10);
      expect(calculateCardDamage(CardType.DUAL_SWORDS, { twoSlots: false })).toBe(4);
      expect(calculateCardDamage(CardType.DUAL_SWORDS, { twoSlots: true })).toBe(2);
    });
  });
});



