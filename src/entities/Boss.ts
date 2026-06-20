import type { Vec2 } from '@/types';
import { fromAngle, angleTo, lerp } from '@/utils/math';

const BOSS_PHASES = [
  { healthThreshold: 0.7, speed: 1.5, shootInterval: 1.2, bulletPattern: 'spread' as const },
  { healthThreshold: 0.4, speed: 2.0, shootInterval: 0.8, bulletPattern: 'circle' as const },
  { healthThreshold: 0.0, speed: 2.5, shootInterval: 0.5, bulletPattern: 'spiral' as const },
];

export interface BossShot {
  origin: Vec2;
  velocity: Vec2;
}

export class Boss {
  x: number;
  y: number;
  width: number;
  height: number;
  health: number;
  maxHealth: number;
  alive = true;
  phaseIndex = 0;
  private shootTimer = 0;
  private moveTimer = 0;
  private targetX: number;
  private spiral = 0;
  private canvasWidth: number;
  private flashTimer = 0;
  private entryComplete = false;
  private bossIndex: number;

  constructor(canvasWidth: number, wave: number) {
    this.canvasWidth = canvasWidth;
    this.bossIndex = Math.floor((wave - 1) / 5);
    this.x = canvasWidth / 2;
    this.y = -120;
    this.width = 80 + this.bossIndex * 10;
    this.height = 60 + this.bossIndex * 8;
    const baseHp = 30 + this.bossIndex * 20;
    this.health = baseHp;
    this.maxHealth = baseHp;
    this.targetX = canvasWidth / 2;
  }

  get currentPhase(): (typeof BOSS_PHASES)[0] {
    const ratio = this.health / this.maxHealth;
    for (let i = BOSS_PHASES.length - 1; i >= 0; i--) {
      if (ratio <= (BOSS_PHASES[i]?.healthThreshold ?? 1)) {
        return BOSS_PHASES[i]!;
      }
    }
    return BOSS_PHASES[0]!;
  }

  get scoreValue(): number {
    return 5000 + this.bossIndex * 2000;
  }

  takeDamage(amount: number): boolean {
    this.health -= amount;
    this.flashTimer = 0.08;
    if (this.health <= 0) {
      this.alive = false;
      this.health = 0;
      return true;
    }
    return false;
  }

  update(dt: number): void {
    this.flashTimer = Math.max(0, this.flashTimer - dt);

    if (!this.entryComplete) {
      this.y = lerp(this.y, 100, 0.03);
      if (this.y >= 95) this.entryComplete = true;
      return;
    }

    this.moveTimer += dt;
    const phase = this.currentPhase;

    if (this.moveTimer > 2.5) {
      this.targetX = 50 + Math.random() * (this.canvasWidth - 100);
      this.moveTimer = 0;
    }

    const dx = this.targetX - this.x;
    this.x += dx * 0.02 * phase.speed;

    if (this.shootTimer > 0) {
      this.shootTimer -= dt;
    }
  }

  shouldShoot(dt: number): boolean {
    if (!this.entryComplete) return false;
    this.shootTimer -= dt;
    if (this.shootTimer <= 0) {
      this.shootTimer = this.currentPhase.shootInterval;
      return true;
    }
    return false;
  }

  getShots(playerPos: Vec2): BossShot[] {
    const phase = this.currentPhase;
    const origin = { x: this.x, y: this.y + this.height / 2 };
    const shots: BossShot[] = [];

    switch (phase.bulletPattern) {
      case 'spread': {
        const angles = [-0.4, -0.2, 0, 0.2, 0.4];
        for (const offset of angles) {
          shots.push({ origin, velocity: fromAngle(Math.PI / 2 + offset, 3.5) });
        }
        break;
      }
      case 'circle': {
        const count = 12;
        for (let i = 0; i < count; i++) {
          shots.push({ origin, velocity: fromAngle((i * Math.PI * 2) / count, 3) });
        }
        break;
      }
      case 'spiral': {
        this.spiral += 0.3;
        const count = 8;
        for (let i = 0; i < count; i++) {
          shots.push({
            origin,
            velocity: fromAngle(this.spiral + (i * Math.PI * 2) / count, 3.5),
          });
        }
        const aimed = angleTo(origin, playerPos);
        shots.push({ origin, velocity: fromAngle(aimed, 4.5) });
        break;
      }
      default: {
        const aimed = angleTo(origin, playerPos);
        shots.push({ origin, velocity: fromAngle(aimed, 3.5) });
      }
    }

    return shots;
  }

  render(ctx: CanvasRenderingContext2D, time: number): void {
    ctx.save();
    ctx.translate(this.x, this.y);

    const w = this.width;
    const h = this.height;
    const phase = this.currentPhase;
    const flash = this.flashTimer > 0;
    const ratio = this.health / this.maxHealth;

    const bodyColor = flash
      ? '#ffffff'
      : ratio > 0.7
        ? '#ff4400'
        : ratio > 0.4
          ? '#ff8800'
          : '#ff0066';

    ctx.shadowColor = bodyColor;
    ctx.shadowBlur = 20 + Math.sin(time * 5) * 5;
    ctx.fillStyle = bodyColor;

    // Main body
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.6);
    ctx.lineTo(-w * 0.3, -h * 0.3);
    ctx.lineTo(-w * 0.5, 0);
    ctx.lineTo(-w * 0.35, h * 0.4);
    ctx.lineTo(0, h * 0.5);
    ctx.lineTo(w * 0.35, h * 0.4);
    ctx.lineTo(w * 0.5, 0);
    ctx.lineTo(w * 0.3, -h * 0.3);
    ctx.closePath();
    ctx.fill();

    // Wings
    ctx.fillStyle = flash ? '#ffffff' : '#cc3300';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(-w * 0.5, 0);
    ctx.lineTo(-w * 0.9, h * 0.3);
    ctx.lineTo(-w * 0.4, h * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(w * 0.5, 0);
    ctx.lineTo(w * 0.9, h * 0.3);
    ctx.lineTo(w * 0.4, h * 0.3);
    ctx.closePath();
    ctx.fill();

    // Core
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#ffffff';
    ctx.shadowBlur = 25;
    ctx.beginPath();
    ctx.arc(0, 0, 12 + Math.sin(time * 8) * 3, 0, Math.PI * 2);
    ctx.fill();

    // Gun ports
    const gunColor = flash ? '#ffffff' : '#ff8800';
    ctx.fillStyle = gunColor;
    ctx.shadowColor = gunColor;
    ctx.shadowBlur = 8;
    const ports = [-w * 0.3, -w * 0.1, w * 0.1, w * 0.3];
    for (const px of ports) {
      ctx.beginPath();
      ctx.rect(px - 3, h * 0.4, 6, 12);
      ctx.fill();
    }

    // Phase indicator rings
    if (phase === BOSS_PHASES[1] || phase === BOSS_PHASES[2]) {
      ctx.strokeStyle = '#ff0066';
      ctx.shadowColor = '#ff0066';
      ctx.shadowBlur = 15;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, w * 0.6 + Math.sin(time * 4) * 5, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.shadowBlur = 0;
    ctx.restore();

    // Health bar
    const barW = this.width * 2.5;
    const barH = 10;
    const bx = this.x - barW / 2;
    const by = this.y - this.height * 0.6 - 24;

    ctx.fillStyle = '#1a0000';
    ctx.fillRect(bx, by, barW, barH);
    const hpRatio = this.health / this.maxHealth;
    const hpColor = hpRatio > 0.6 ? '#00ff44' : hpRatio > 0.3 ? '#ffaa00' : '#ff2200';
    ctx.fillStyle = hpColor;
    ctx.shadowColor = hpColor;
    ctx.shadowBlur = 6;
    ctx.fillRect(bx, by, barW * hpRatio, barH);
    ctx.strokeStyle = '#ffffff44';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx, by, barW, barH);
    ctx.shadowBlur = 0;

    // Boss label
    ctx.fillStyle = '#ff4400';
    ctx.font = 'bold 12px "Courier New"';
    ctx.textAlign = 'center';
    ctx.fillText(`BOSS ${this.bossIndex + 1}`, this.x, by - 5);
  }

  get hitRadius(): number {
    return this.width * 0.45;
  }
}
