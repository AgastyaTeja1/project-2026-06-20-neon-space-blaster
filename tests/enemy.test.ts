import { describe, it, expect } from 'vitest';
import { Enemy } from '../src/entities/Enemy';

describe('Enemy', () => {
  it('initializes drone correctly', () => {
    const e = new Enemy(100, -50, 'drone');
    expect(e.type).toBe('drone');
    expect(e.alive).toBe(true);
    expect(e.health).toBe(1);
    expect(e.scoreValue).toBe(100);
  });

  it('initializes elite with higher stats', () => {
    const e = new Enemy(100, -50, 'elite');
    expect(e.health).toBeGreaterThan(1);
    expect(e.scoreValue).toBeGreaterThan(200);
  });

  it('takeDamage reduces health', () => {
    const e = new Enemy(100, -50, 'fighter');
    e.takeDamage(1);
    expect(e.health).toBe(1);
    expect(e.alive).toBe(true);
  });

  it('takeDamage kills enemy at zero health', () => {
    const e = new Enemy(100, -50, 'drone');
    const killed = e.takeDamage(1);
    expect(killed).toBe(true);
    expect(e.alive).toBe(false);
  });

  it('overkill damage also kills enemy', () => {
    const e = new Enemy(100, -50, 'bomber');
    const killed = e.takeDamage(99);
    expect(killed).toBe(true);
    expect(e.alive).toBe(false);
  });

  it('hitRadius is positive', () => {
    const e = new Enemy(100, 100, 'fighter');
    expect(e.hitRadius).toBeGreaterThan(0);
  });

  it('getShootOrigin returns position near enemy', () => {
    const e = new Enemy(200, 200, 'fighter');
    const origin = e.getShootOrigin();
    expect(Math.abs(origin.x - 200)).toBeLessThan(50);
  });

  it('getShootVelocity returns non-zero velocity toward player', () => {
    const e = new Enemy(200, 100, 'fighter');
    const vel = e.getShootVelocity({ x: 200, y: 600 });
    expect(vel.y).toBeGreaterThan(0);
  });

  it('shouldShoot returns false for drones', () => {
    const e = new Enemy(100, 100, 'drone');
    // Drones have 0 shoot interval, should never shoot
    let shot = false;
    for (let i = 0; i < 100; i++) {
      if (e.shouldShoot(0.1)) shot = true;
    }
    expect(shot).toBe(false);
  });

  it('shouldShoot eventually fires for fighter', () => {
    const e = new Enemy(100, 100, 'fighter');
    // Fighter has ~2.5s interval
    let shot = false;
    for (let i = 0; i < 100; i++) {
      if (e.shouldShoot(0.1)) shot = true;
    }
    expect(shot).toBe(true);
  });
});
