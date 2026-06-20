import { Enemy } from '@/entities/Enemy';
import type { EnemyType } from '@/types';
import { randomRange, randomInt } from '@/utils/math';

interface WaveFormation {
  type: EnemyType;
  positions: Array<{ x: number; y: number }>;
}

function getFormationV(
  type: EnemyType,
  count: number,
  canvasWidth: number
): WaveFormation {
  const positions = [];
  const centerX = canvasWidth / 2;
  const spread = Math.min(50, canvasWidth / (count + 1));
  for (let i = 0; i < count; i++) {
    positions.push({
      x: centerX + (i - Math.floor(count / 2)) * spread,
      y: -60 - Math.abs(i - Math.floor(count / 2)) * 25,
    });
  }
  return { type, positions };
}

function getFormationGrid(
  type: EnemyType,
  cols: number,
  rows: number,
  canvasWidth: number
): WaveFormation {
  const positions = [];
  const startX = (canvasWidth - (cols - 1) * 55) / 2;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      positions.push({ x: startX + c * 55, y: -80 - r * 50 });
    }
  }
  return { type, positions };
}

function getFormationDiamond(type: EnemyType, canvasWidth: number): WaveFormation {
  const cx = canvasWidth / 2;
  return {
    type,
    positions: [
      { x: cx, y: -80 },
      { x: cx - 55, y: -130 },
      { x: cx + 55, y: -130 },
      { x: cx - 110, y: -180 },
      { x: cx, y: -180 },
      { x: cx + 110, y: -180 },
      { x: cx - 55, y: -230 },
      { x: cx + 55, y: -230 },
      { x: cx, y: -280 },
    ],
  };
}

export class WaveSystem {
  private wave = 0;
  private canvasWidth: number;
  private canvasHeight: number;

  constructor(canvasWidth: number, canvasHeight: number) {
    this.canvasWidth = canvasWidth;
    this.canvasHeight = canvasHeight;
  }

  get currentWave(): number {
    return this.wave;
  }

  isBossWave(wave: number): boolean {
    return wave > 0 && wave % 5 === 0;
  }

  advance(): number {
    this.wave++;
    return this.wave;
  }

  spawnWave(wave: number): Enemy[] {
    const formations = this.getFormationsForWave(wave);
    const enemies: Enemy[] = [];

    for (const formation of formations) {
      for (const pos of formation.positions) {
        const enemy = new Enemy(pos.x, pos.y, formation.type);
        const formTargetY = randomRange(
          this.canvasHeight * 0.08,
          this.canvasHeight * 0.45
        );
        enemy.setFormationTarget(pos.x, formTargetY);
        enemies.push(enemy);
      }
    }

    return enemies;
  }

  private getFormationsForWave(wave: number): WaveFormation[] {
    if (wave === 1) {
      return [getFormationV('drone', 5, this.canvasWidth)];
    }
    if (wave === 2) {
      return [getFormationGrid('drone', 4, 2, this.canvasWidth)];
    }
    if (wave === 3) {
      return [
        getFormationV('drone', 4, this.canvasWidth),
        getFormationV('fighter', 3, this.canvasWidth),
      ];
    }
    if (wave === 4) {
      return [getFormationDiamond('drone', this.canvasWidth)];
    }

    // Wave 5 = boss (handled separately)
    const difficulty = Math.floor((wave - 1) / 5);
    const tier = wave % 5;

    const types: EnemyType[] = difficulty === 0
      ? ['drone', 'fighter']
      : difficulty === 1
        ? ['drone', 'fighter', 'bomber']
        : difficulty === 2
          ? ['fighter', 'bomber', 'stealth']
          : ['bomber', 'stealth', 'elite'];

    const result: WaveFormation[] = [];

    if (tier === 1) {
      const t = types[0] ?? 'drone';
      result.push(getFormationV(t, 5 + difficulty, this.canvasWidth));
    } else if (tier === 2) {
      const t1 = types[0] ?? 'drone';
      const t2 = types[1] ?? 'fighter';
      result.push(getFormationGrid(t1, 4, 2, this.canvasWidth));
      result.push(getFormationV(t2, 3, this.canvasWidth));
    } else if (tier === 3) {
      const t = types[Math.min(1, types.length - 1)] ?? 'fighter';
      result.push(getFormationDiamond(t, this.canvasWidth));
    } else if (tier === 4) {
      for (const t of types) {
        result.push(getFormationV(t, 3 + difficulty, this.canvasWidth));
      }
    }

    if (result.length === 0) {
      const t = types[randomInt(0, types.length - 1)] ?? 'drone';
      result.push(getFormationGrid(t, 4 + difficulty, 2, this.canvasWidth));
    }

    return result;
  }

  getWaveSpeedMultiplier(wave: number): number {
    return 20 + Math.min(wave * 8, 80);
  }

  shouldSpawnAsteroid(wave: number): boolean {
    return wave >= 3 && Math.random() < 0.003;
  }

  getPowerUpDropChance(wave: number): number {
    return 0.2 + Math.min(wave * 0.01, 0.15);
  }
}
