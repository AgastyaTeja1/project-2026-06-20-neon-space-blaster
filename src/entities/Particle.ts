import type { ParticleOptions } from '@/types';
import { randomRange, fromAngle } from '@/utils/math';

export interface ParticleData {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  gravity: number;
  alpha: number;
}

export class ParticleSystem {
  private particles: ParticleData[] = [];

  emit(opts: ParticleOptions): void {
    for (let i = 0; i < opts.count; i++) {
      const angle = randomRange(0, Math.PI * 2);
      const speed = randomRange(opts.speed * 0.3, opts.speed);
      const vel = fromAngle(angle, speed);
      this.particles.push({
        x: opts.x + randomRange(-3, 3),
        y: opts.y + randomRange(-3, 3),
        vx: vel.x,
        vy: vel.y,
        life: opts.lifetime,
        maxLife: opts.lifetime,
        size: randomRange(opts.size * 0.5, opts.size),
        color: opts.color,
        gravity: opts.gravity ?? 0,
        alpha: 1,
      });
    }
  }

  emitThrust(x: number, y: number): void {
    for (let i = 0; i < 3; i++) {
      const angle = Math.PI / 2 + randomRange(-0.3, 0.3);
      const speed = randomRange(1, 3);
      const vel = fromAngle(angle, speed);
      this.particles.push({
        x: x + randomRange(-2, 2),
        y,
        vx: vel.x,
        vy: vel.y,
        life: randomRange(0.15, 0.35),
        maxLife: 0.35,
        size: randomRange(2, 5),
        color: randomRange(0, 1) > 0.5 ? '#ff6600' : '#ffaa00',
        gravity: 0.5,
        alpha: 1,
      });
    }
  }

  emitTrail(x: number, y: number, color: string): void {
    this.particles.push({
      x,
      y,
      vx: randomRange(-0.5, 0.5),
      vy: randomRange(-0.5, 0.5),
      life: 0.2,
      maxLife: 0.2,
      size: randomRange(1, 3),
      color,
      gravity: 0,
      alpha: 0.7,
    });
  }

  update(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i]!;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.life -= dt;
      p.alpha = Math.max(0, p.life / p.maxLife);
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    for (const p of this.particles) {
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = p.size * 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    ctx.restore();
  }

  clear(): void {
    this.particles = [];
  }

  get count(): number {
    return this.particles.length;
  }
}
