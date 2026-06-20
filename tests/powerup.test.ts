import { describe, it, expect } from 'vitest';
import { PowerUp, getRandomPowerUpType } from '../src/entities/PowerUp';
import type { PowerUpType } from '../src/types';

const VALID_TYPES: PowerUpType[] = ['triple', 'shield', 'speed', 'bomb', 'health', 'laser'];

describe('getRandomPowerUpType', () => {
  it('returns a valid PowerUpType', () => {
    for (let i = 0; i < 50; i++) {
      expect(VALID_TYPES).toContain(getRandomPowerUpType());
    }
  });
});

describe('PowerUp entity', () => {
  it('initializes with correct position and type', () => {
    const pu = new PowerUp(100, 200, 'shield');
    expect(pu.x).toBe(100);
    expect(pu.y).toBe(200);
    expect(pu.type).toBe('shield');
    expect(pu.alive).toBe(true);
  });

  it('falls downward on update', () => {
    const pu = new PowerUp(100, 100, 'health');
    pu.update(0.1, 800);
    expect(pu.y).toBeGreaterThan(100);
  });

  it('marks itself dead when it exits canvas', () => {
    const pu = new PowerUp(100, 750, 'bomb');
    pu.update(1.0, 700);
    expect(pu.alive).toBe(false);
  });

  it('hitRadius is positive', () => {
    const pu = new PowerUp(50, 50, 'triple');
    expect(pu.hitRadius).toBeGreaterThan(0);
  });

  it('stays alive while within canvas', () => {
    const pu = new PowerUp(100, 200, 'laser');
    pu.update(0.5, 800);
    expect(pu.alive).toBe(true);
  });
});
