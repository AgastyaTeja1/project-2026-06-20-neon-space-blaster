import { describe, it, expect, beforeEach } from 'vitest';
import { BulletSystem } from '../src/entities/Bullet';

describe('BulletSystem', () => {
  let bs: BulletSystem;

  beforeEach(() => {
    bs = new BulletSystem();
  });

  it('starts with no bullets', () => {
    expect(bs.getPlayerBullets()).toHaveLength(0);
    expect(bs.getEnemyBullets()).toHaveLength(0);
  });

  it('spawns player bullet', () => {
    bs.spawn({ x: 100, y: 100 }, { x: 0, y: -10 }, true);
    expect(bs.getPlayerBullets()).toHaveLength(1);
  });

  it('spawns enemy bullet', () => {
    bs.spawn({ x: 100, y: 100 }, { x: 0, y: 5 }, false);
    expect(bs.getEnemyBullets()).toHaveLength(1);
  });

  it('bullet moves after update', () => {
    bs.spawn({ x: 100, y: 100 }, { x: 5, y: -10 }, true);
    bs.update(0.016, 400, 700);
    const bullets = bs.getPlayerBullets();
    expect(bullets[0]?.x).toBeCloseTo(105);
    expect(bullets[0]?.y).toBeCloseTo(90);
  });

  it('bullet dies when off screen', () => {
    bs.spawn({ x: 200, y: -100 }, { x: 0, y: -10 }, true);
    for (let i = 0; i < 100; i++) {
      bs.update(0.1, 400, 700);
    }
    expect(bs.getPlayerBullets()).toHaveLength(0);
  });

  it('killBullet removes bullet from active list', () => {
    bs.spawn({ x: 100, y: 100 }, { x: 0, y: -10 }, true);
    const bullets = bs.getPlayerBullets();
    bs.killBullet(bullets[0]!);
    bs.update(0.016, 400, 700);
    expect(bs.getPlayerBullets()).toHaveLength(0);
  });

  it('killAllEnemy removes all enemy bullets', () => {
    for (let i = 0; i < 5; i++) {
      bs.spawn({ x: i * 50, y: 100 }, { x: 0, y: 5 }, false);
    }
    expect(bs.getEnemyBullets()).toHaveLength(5);
    bs.killAllEnemy();
    bs.update(0.016, 400, 700);
    expect(bs.getEnemyBullets()).toHaveLength(0);
  });

  it('spawnSpread creates correct number of bullets', () => {
    bs.spawnSpread({ x: 200, y: 400 }, 8, 0.6, 3);
    expect(bs.getPlayerBullets()).toHaveLength(3);
  });

  it('spawnCircle creates correct number of enemy bullets', () => {
    bs.spawnCircle({ x: 200, y: 100 }, 3, 8);
    expect(bs.getEnemyBullets()).toHaveLength(8);
  });

  it('clear removes all bullets', () => {
    bs.spawn({ x: 100, y: 100 }, { x: 0, y: -10 }, true);
    bs.spawn({ x: 100, y: 100 }, { x: 0, y: 5 }, false);
    bs.clear();
    expect(bs.getPlayerBullets()).toHaveLength(0);
    expect(bs.getEnemyBullets()).toHaveLength(0);
  });

  it('laser bullet has larger radius', () => {
    bs.spawn({ x: 100, y: 100 }, { x: 0, y: -12 }, true, 2, true);
    const bullets = bs.getPlayerBullets();
    expect(bullets[0]?.radius).toBeGreaterThan(3);
  });
});
