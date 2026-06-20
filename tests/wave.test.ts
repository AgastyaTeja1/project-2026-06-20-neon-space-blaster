import { describe, it, expect } from 'vitest';
import { WaveSystem } from '../src/systems/WaveSystem';

describe('WaveSystem', () => {
  const w = new WaveSystem(400, 700);

  it('starts at wave 0', () => {
    expect(w.currentWave).toBe(0);
  });

  it('advance increments wave', () => {
    const wave = w.advance();
    expect(wave).toBe(1);
    expect(w.currentWave).toBe(1);
  });

  it('isBossWave detects multiples of 5', () => {
    expect(w.isBossWave(5)).toBe(true);
    expect(w.isBossWave(10)).toBe(true);
    expect(w.isBossWave(15)).toBe(true);
  });

  it('isBossWave returns false for non-multiples', () => {
    expect(w.isBossWave(1)).toBe(false);
    expect(w.isBossWave(3)).toBe(false);
    expect(w.isBossWave(7)).toBe(false);
    expect(w.isBossWave(0)).toBe(false);
  });

  it('spawnWave returns enemies for wave 1', () => {
    const ws2 = new WaveSystem(400, 700);
    ws2.advance();
    const enemies = ws2.spawnWave(1);
    expect(enemies.length).toBeGreaterThan(0);
  });

  it('spawnWave for wave 2 returns enemies', () => {
    const ws = new WaveSystem(400, 700);
    const enemies = ws.spawnWave(2);
    expect(enemies.length).toBeGreaterThan(0);
  });

  it('getWaveSpeedMultiplier increases with wave', () => {
    const s1 = w.getWaveSpeedMultiplier(1);
    const s5 = w.getWaveSpeedMultiplier(5);
    const s10 = w.getWaveSpeedMultiplier(10);
    expect(s5).toBeGreaterThan(s1);
    expect(s10).toBeGreaterThan(s5);
  });

  it('getPowerUpDropChance increases with wave', () => {
    const c1 = w.getPowerUpDropChance(1);
    const c10 = w.getPowerUpDropChance(10);
    expect(c10).toBeGreaterThan(c1);
  });

  it('getPowerUpDropChance stays within bounds', () => {
    for (let i = 1; i <= 50; i++) {
      const c = w.getPowerUpDropChance(i);
      expect(c).toBeGreaterThan(0);
      expect(c).toBeLessThanOrEqual(1);
    }
  });

  it('shouldSpawnAsteroid returns false for wave < 3', () => {
    // With 0% probability for wave 1, it should always be false
    let anyTrue = false;
    for (let i = 0; i < 100; i++) {
      if (w.shouldSpawnAsteroid(1)) anyTrue = true;
      if (w.shouldSpawnAsteroid(2)) anyTrue = true;
    }
    expect(anyTrue).toBe(false);
  });
});
