import type { ScoreEntry } from '@/types';

const SCORES_KEY = 'nsb_highscores';
const MAX_SCORES = 10;

export function getHighScores(): ScoreEntry[] {
  try {
    const raw = localStorage.getItem(SCORES_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as ScoreEntry[];
  } catch {
    return [];
  }
}

export function saveScore(entry: ScoreEntry): ScoreEntry[] {
  const scores = getHighScores();
  scores.push(entry);
  scores.sort((a, b) => b.score - a.score);
  const trimmed = scores.slice(0, MAX_SCORES);
  try {
    localStorage.setItem(SCORES_KEY, JSON.stringify(trimmed));
  } catch {
    // localStorage may be unavailable
  }
  return trimmed;
}

export function isHighScore(score: number): boolean {
  const scores = getHighScores();
  if (scores.length < MAX_SCORES) return true;
  return score > (scores[scores.length - 1]?.score ?? 0);
}

export function formatScore(score: number): string {
  return score.toLocaleString('en-US', { minimumIntegerDigits: 7, useGrouping: false });
}
