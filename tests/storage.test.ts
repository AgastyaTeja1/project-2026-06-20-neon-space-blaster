import { describe, it, expect, beforeEach, vi } from 'vitest';
import { getHighScores, saveScore, isHighScore, formatScore } from '../src/utils/storage';

// Mock localStorage
const mockStorage: Record<string, string> = {};
const localStorageMock = {
  getItem: vi.fn((key: string) => mockStorage[key] ?? null),
  setItem: vi.fn((key: string, value: string) => { mockStorage[key] = value; }),
  removeItem: vi.fn((key: string) => { delete mockStorage[key]; }),
  clear: vi.fn(() => { Object.keys(mockStorage).forEach(k => delete mockStorage[k]); }),
  length: 0,
  key: vi.fn(),
};

Object.defineProperty(global, 'localStorage', { value: localStorageMock });

describe('storage utilities', () => {
  beforeEach(() => {
    localStorageMock.clear();
    vi.clearAllMocks();
  });

  it('getHighScores returns empty array when no data', () => {
    expect(getHighScores()).toEqual([]);
  });

  it('saveScore stores and retrieves a score', () => {
    const entry = { name: 'TEST', score: 5000, wave: 3, date: '2026-01-01' };
    const result = saveScore(entry);
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject(entry);
  });

  it('saveScore sorts by score descending', () => {
    saveScore({ name: 'A', score: 1000, wave: 1, date: '2026-01-01' });
    saveScore({ name: 'B', score: 5000, wave: 3, date: '2026-01-01' });
    saveScore({ name: 'C', score: 2500, wave: 2, date: '2026-01-01' });
    const scores = getHighScores();
    expect(scores[0]?.score).toBe(5000);
    expect(scores[1]?.score).toBe(2500);
    expect(scores[2]?.score).toBe(1000);
  });

  it('saveScore keeps only top 10 scores', () => {
    for (let i = 0; i < 12; i++) {
      saveScore({ name: `P${i}`, score: i * 1000, wave: i, date: '2026-01-01' });
    }
    const scores = getHighScores();
    expect(scores.length).toBeLessThanOrEqual(10);
  });

  it('isHighScore returns true when fewer than 10 scores', () => {
    expect(isHighScore(100)).toBe(true);
  });

  it('isHighScore returns true when score beats last entry', () => {
    for (let i = 0; i < 10; i++) {
      saveScore({ name: `P${i}`, score: (i + 1) * 1000, wave: 1, date: '2026-01-01' });
    }
    expect(isHighScore(999999)).toBe(true);
  });

  it('isHighScore returns false when score is too low', () => {
    for (let i = 0; i < 10; i++) {
      saveScore({ name: `P${i}`, score: (i + 1) * 1000, wave: 1, date: '2026-01-01' });
    }
    expect(isHighScore(1)).toBe(false);
  });

  it('formatScore pads to 7 digits', () => {
    expect(formatScore(42)).toBe('0000042');
    expect(formatScore(1234567)).toBe('1234567');
  });
});
