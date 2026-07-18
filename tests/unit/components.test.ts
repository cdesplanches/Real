import { describe, it, expect } from 'vitest';
import {
  createTransform,
  createHealth,
  takeDamage,
  heal,
  createCombat,
  createInventory,
  addItem,
  removeItem,
} from '@real-engine/core';

describe('Components', () => {
  describe('Transform', () => {
    it('should create with default values', () => {
      const t = createTransform();
      expect(t.position).toEqual([0, 0, 0]);
      expect(t.rotation).toEqual([0, 0, 0, 1]);
      expect(t.scale).toEqual([1, 1, 1]);
    });

    it('should create with overrides', () => {
      const t = createTransform({ position: [1, 2, 3] });
      expect(t.position).toEqual([1, 2, 3]);
      expect(t.scale).toEqual([1, 1, 1]);
    });
  });

  describe('Health', () => {
    it('should create with max health', () => {
      const h = createHealth(100);
      expect(h.current).toBe(100);
      expect(h.max).toBe(100);
      expect(h.isDead).toBe(false);
    });

    it('should take damage', () => {
      const h = createHealth(100);
      const damaged = takeDamage(h, 30);
      expect(damaged.current).toBe(70);
      expect(damaged.isDead).toBe(false);
    });

    it('should die when health reaches 0', () => {
      const h = createHealth(100);
      const dead = takeDamage(h, 100);
      expect(dead.current).toBe(0);
      expect(dead.isDead).toBe(true);
    });

    it('should heal', () => {
      const h = createHealth(100);
      const damaged = takeDamage(h, 50);
      const healed = heal(damaged, 25);
      expect(healed.current).toBe(75);
    });

    it('should not heal above max', () => {
      const h = createHealth(100);
      const healed = heal(h, 50);
      expect(healed.current).toBe(100);
    });
  });

  describe('Combat', () => {
    it('should create with stats', () => {
      const c = createCombat(25, 15, 1.5);
      expect(c.damage).toBe(25);
      expect(c.range).toBe(15);
      expect(c.attackSpeed).toBe(1.5);
      expect(c.attackTimer).toBe(0);
    });
  });

  describe('Inventory', () => {
    it('should create empty inventory', () => {
      const inv = createInventory(20, 100);
      expect(inv.items).toHaveLength(0);
      expect(inv.slots).toBe(20);
    });

    it('should add items', () => {
      const inv = createInventory(20, 100);
      const withItem = addItem(inv, { id: 'sword', name: 'Sword', weight: 5, quantity: 1 });
      expect(withItem.items).toHaveLength(1);
      expect(withItem.items[0].name).toBe('Sword');
    });

    it('should stack same items', () => {
      const inv = createInventory(20, 100);
      const withItem = addItem(inv, { id: 'ammo', name: 'Ammo', weight: 1, quantity: 10 });
      const withMore = addItem(withItem, { id: 'ammo', name: 'Ammo', weight: 1, quantity: 5 });
      expect(withMore.items).toHaveLength(1);
      expect(withMore.items[0].quantity).toBe(15);
    });

    it('should remove items', () => {
      const inv = createInventory(20, 100);
      const withItem = addItem(inv, { id: 'potion', name: 'Potion', weight: 1, quantity: 5 });
      const without = removeItem(withItem, 'potion', 2);
      expect(without.items[0].quantity).toBe(3);
    });
  });
});
