export interface Vec2 {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type EnemyType = 'drone' | 'fighter' | 'bomber' | 'stealth' | 'elite';
export type PowerUpType = 'triple' | 'shield' | 'speed' | 'bomb' | 'health' | 'laser';
export type GameState = 'menu' | 'playing' | 'paused' | 'gameover' | 'bosswarn';

export interface ScoreEntry {
  name: string;
  score: number;
  wave: number;
  date: string;
}

export interface GameConfig {
  width: number;
  height: number;
  targetFPS: number;
}

export interface EnemyConfig {
  type: EnemyType;
  health: number;
  speed: number;
  scoreValue: number;
  shootInterval: number;
  color: string;
  size: number;
}

export interface BossPhase {
  healthThreshold: number;
  speed: number;
  shootInterval: number;
  bulletPattern: 'spread' | 'circle' | 'aimed' | 'spiral';
}

export interface ParticleOptions {
  x: number;
  y: number;
  count: number;
  speed: number;
  color: string;
  lifetime: number;
  size: number;
  gravity?: number;
}

export interface InputState {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  fire: boolean;
  bomb: boolean;
  pause: boolean;
  mouseX: number;
  mouseY: number;
  mouseActive: boolean;
  touchActive: boolean;
  touchX: number;
  touchY: number;
}
