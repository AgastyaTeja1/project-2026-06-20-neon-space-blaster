import { describe, it, expect, beforeEach } from 'vitest';
import { Player } from '../src/entities/Player';

describe('Player', () => {
  let player: Player;

  beforeEach(() => {
    player = new Player(400, 700);
  });

  it('initializes centered horizontally', () => {
    expect(player.x).toBe(200);
  });

  it('starts with full health', () => {
    expect(player.health).toBe(player.maxHealth);
    expect(player.health).toBe(3);
  });

  it('starts with 3 bombs', () => {
    expect(player.bombs).toBe(3);
  });

  it('starts with score 0', () => {
    expect(player.score).toBe(0);
  });

  it('addScore increases score', () => {
    player.addScore(500);
    expect(player.score).toBe(500);
  });

  it('takeDamage reduces health', () => {
    const hit = player.takeDamage();
    expect(hit).toBe(true);
    expect(player.health).toBe(2);
  });

  it('becomes invincible after taking damage', () => {
    player.takeDamage();
    expect(player.isInvincible).toBe(true);
  });

  it('invincible player cannot take damage again', () => {
    player.takeDamage();
    const secondHit = player.takeDamage();
    expect(secondHit).toBe(false);
    expect(player.health).toBe(2);
  });

  it('shield absorbs damage without health loss', () => {
    player.applyPowerUp('shield');
    expect(player.hasShield).toBe(true);
    const hit = player.takeDamage();
    expect(hit).toBe(false);
    expect(player.health).toBe(3);
    expect(player.hasShield).toBe(false);
  });

  it('health powerup increases health', () => {
    player.takeDamage();
    player.update(3); // clear invincibility
    player.applyPowerUp('health');
    expect(player.health).toBe(3);
  });

  it('health capped at maxHealth', () => {
    player.applyPowerUp('health');
    expect(player.health).toBe(3);
  });

  it('bomb powerup increases bombs', () => {
    player.applyPowerUp('bomb');
    expect(player.bombs).toBe(4);
  });

  it('bomb capped at 5', () => {
    player.applyPowerUp('bomb');
    player.applyPowerUp('bomb');
    player.applyPowerUp('bomb');
    expect(player.bombs).toBe(5);
  });

  it('triple powerup detected', () => {
    player.applyPowerUp('triple');
    expect(player.hasTriple).toBe(true);
  });

  it('laser powerup detected', () => {
    player.applyPowerUp('laser');
    expect(player.hasLaser).toBe(true);
  });

  it('speed powerup increases speed', () => {
    const baseSpeed = player.speed;
    player.applyPowerUp('speed');
    expect(player.speed).toBeGreaterThan(baseSpeed);
  });

  it('shoot returns fire positions when cooldown is 0', () => {
    const positions = player.shoot();
    expect(positions.length).toBeGreaterThan(0);
  });

  it('triple shot returns 3 positions', () => {
    player.applyPowerUp('triple');
    const positions = player.shoot();
    expect(positions.length).toBe(3);
  });

  it('canShoot is false after shooting', () => {
    player.shoot();
    expect(player.canShoot).toBe(false);
  });

  it('canShoot becomes true after cooldown', () => {
    player.shoot();
    player.update(1.0);
    expect(player.canShoot).toBe(true);
  });

  it('move clamps to canvas bounds', () => {
    player.move(-100, 0, 400, 700);
    expect(player.x).toBeGreaterThanOrEqual(player.width / 2);
  });

  it('hitRadius is positive', () => {
    expect(player.hitRadius).toBeGreaterThan(0);
  });
});
