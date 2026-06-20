import type { Vec2 } from '@/types';

export interface BulletData {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  damage: number;
  isPlayer: boolean;
  isLaser: boolean;
  alive: boolean;
  age: number;
}

export class BulletSystem {
  private bullets: BulletData[] = [];

  spawn(
    pos: Vec2,
    vel: Vec2,
    isPlayer: boolean,
    damage = 1,
    isLaser = false,
    color?: string
  ): void {
    const defaultColor = isPlayer ? (isLaser ? '#ff00ff' : '#00f5ff') : '#ff4400';
    this.bullets.push({
      x: pos.x,
      y: pos.y,
      vx: vel.x,
      vy: vel.y,
      radius: isLaser ? 4 : isPlayer ? 3 : 2.5,
      color: color ?? defaultColor,
      damage,
      isPlayer,
      isLaser,
      alive: true,
      age: 0,
    });
  }

  spawnSpread(pos: Vec2, speed: number, spreadAngle: number, count: number): void {
    const angleStep = spreadAngle / (count - 1);
    const startAngle = -Math.PI / 2 - spreadAngle / 2;
    for (let i = 0; i < count; i++) {
      const angle = startAngle + i * angleStep;
      this.spawn(
        pos,
        { x: Math.cos(angle) * speed, y: Math.sin(angle) * speed },
        true,
        1
      );
    }
  }

  spawnCircle(pos: Vec2, speed: number, count: number): void {
    const angleStep = (Math.PI * 2) / count;
    for (let i = 0; i < count; i++) {
      const angle = i * angleStep;
      this.spawn(
        pos,
        { x: Math.cos(angle) * speed, y: Math.sin(angle) * speed },
        false,
        1
      );
    }
  }

  update(dt: number, width: number, height: number): void {
    for (const b of this.bullets) {
      if (!b.alive) continue;
      b.x += b.vx;
      b.y += b.vy;
      b.age += dt;
      if (b.x < -20 || b.x > width + 20 || b.y < -20 || b.y > height + 20 || b.age > 5) {
        b.alive = false;
      }
    }
    this.compact();
  }

  private compact(): void {
    const alive = this.bullets.filter((b) => b.alive);
    if (alive.length < this.bullets.length * 0.7) {
      this.bullets = alive;
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    for (const b of this.bullets) {
      if (!b.alive) continue;
      ctx.beginPath();
      ctx.shadowColor = b.color;
      ctx.shadowBlur = b.radius * 4;
      ctx.fillStyle = b.color;

      if (b.isLaser) {
        const len = 18;
        const angle = Math.atan2(b.vy, b.vx);
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(angle);
        ctx.fillRect(-len / 2, -b.radius / 2, len, b.radius);
        ctx.restore();
      } else {
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 0.3;
        ctx.beginPath();
        ctx.arc(b.x + b.vx * -2, b.y + b.vy * -2, b.radius * 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
    ctx.shadowBlur = 0;
    ctx.restore();
  }

  getPlayerBullets(): BulletData[] {
    return this.bullets.filter((b) => b.alive && b.isPlayer);
  }

  getEnemyBullets(): BulletData[] {
    return this.bullets.filter((b) => b.alive && !b.isPlayer);
  }

  killBullet(b: BulletData): void {
    b.alive = false;
  }

  killAllEnemy(): void {
    for (const b of this.bullets) {
      if (!b.isPlayer) b.alive = false;
    }
  }

  clear(): void {
    this.bullets = [];
  }
}
