import type { PowerUpType } from '@/types';
import { randomChoice } from '@/utils/math';

const POWERUP_COLORS: Record<PowerUpType, string> = {
  triple: '#ffff00',
  shield: '#00f5ff',
  speed: '#00ff88',
  bomb: '#ff6600',
  health: '#ff0055',
  laser: '#ff00ff',
};

const POWERUP_LABELS: Record<PowerUpType, string> = {
  triple: '3X',
  shield: 'SH',
  speed: 'SP',
  bomb: 'BM',
  health: '♥',
  laser: 'LZ',
};

const POWERUP_WEIGHTS: Array<{ type: PowerUpType; weight: number }> = [
  { type: 'triple', weight: 20 },
  { type: 'shield', weight: 18 },
  { type: 'speed', weight: 15 },
  { type: 'bomb', weight: 15 },
  { type: 'health', weight: 20 },
  { type: 'laser', weight: 12 },
];

export function getRandomPowerUpType(): PowerUpType {
  const total = POWERUP_WEIGHTS.reduce((s, w) => s + w.weight, 0);
  let r = Math.random() * total;
  for (const { type, weight } of POWERUP_WEIGHTS) {
    r -= weight;
    if (r <= 0) return type;
  }
  return randomChoice(['triple', 'shield', 'speed', 'bomb', 'health', 'laser'] as PowerUpType[]);
}

export class PowerUp {
  x: number;
  y: number;
  type: PowerUpType;
  alive = true;
  private time = 0;
  private fallSpeed = 1.5;

  constructor(x: number, y: number, type: PowerUpType) {
    this.x = x;
    this.y = y;
    this.type = type;
  }

  update(dt: number, canvasHeight: number): void {
    this.time += dt;
    this.y += this.fallSpeed;
    if (this.y > canvasHeight + 30) {
      this.alive = false;
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    const color = POWERUP_COLORS[this.type];
    const label = POWERUP_LABELS[this.type];
    const size = 14;
    const pulse = 1 + Math.sin(this.time * 5) * 0.15;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.scale(pulse, pulse);

    ctx.shadowColor = color;
    ctx.shadowBlur = 15;
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.fillStyle = `${color}22`;
    ctx.beginPath();
    ctx.roundRect(-size, -size, size * 2, size * 2, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.shadowBlur = 8;
    ctx.font = `bold ${size * 0.9}px "Courier New"`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, 0);

    ctx.shadowBlur = 0;
    ctx.restore();
  }

  get hitRadius(): number {
    return 14;
  }
}
