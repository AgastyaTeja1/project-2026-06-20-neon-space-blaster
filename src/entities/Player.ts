import type { Vec2, PowerUpType } from '@/types';
import { clamp, lerp } from '@/utils/math';

const BASE_SPEED = 4.5;
const SPEED_BOOST = 7;
const SHOOT_COOLDOWN = 0.12;
const MAX_HEALTH = 3;
const INVINCIBLE_TIME = 2.0;

export interface ActivePowerUp {
  type: PowerUpType;
  remainingTime: number;
}

export class Player {
  x: number;
  y: number;
  width = 32;
  height = 36;
  health = MAX_HEALTH;
  maxHealth = MAX_HEALTH;
  invincibleTimer = 0;
  shootCooldown = 0;
  bombs = 3;
  score = 0;
  activePowerUps: ActivePowerUp[] = [];
  private tiltX = 0;
  private thrustTrailTimer = 0;

  constructor(canvasWidth: number, canvasHeight: number) {
    this.x = canvasWidth / 2;
    this.y = canvasHeight - 80;
  }

  get isInvincible(): boolean {
    return this.invincibleTimer > 0;
  }

  get hasShield(): boolean {
    return this.activePowerUps.some((p) => p.type === 'shield');
  }

  get hasTriple(): boolean {
    return this.activePowerUps.some((p) => p.type === 'triple');
  }

  get hasLaser(): boolean {
    return this.activePowerUps.some((p) => p.type === 'laser');
  }

  get speed(): number {
    return this.activePowerUps.some((p) => p.type === 'speed') ? SPEED_BOOST : BASE_SPEED;
  }

  get canShoot(): boolean {
    return this.shootCooldown <= 0;
  }

  applyPowerUp(type: PowerUpType): void {
    if (type === 'health') {
      this.health = Math.min(this.health + 1, this.maxHealth);
      return;
    }
    if (type === 'bomb') {
      this.bombs = Math.min(this.bombs + 1, 5);
      return;
    }
    const existing = this.activePowerUps.find((p) => p.type === type);
    if (existing) {
      existing.remainingTime = 8;
    } else {
      this.activePowerUps.push({ type, remainingTime: 8 });
    }
  }

  move(dx: number, dy: number, canvasWidth: number, canvasHeight: number): void {
    const targetTilt = -dx * 15;
    this.tiltX = lerp(this.tiltX, targetTilt, 0.15);

    this.x = clamp(this.x + dx * this.speed, this.width / 2, canvasWidth - this.width / 2);
    this.y = clamp(this.y + dy * this.speed, 40, canvasHeight - 10);
  }

  moveTo(targetX: number, targetY: number, canvasWidth: number, canvasHeight: number): void {
    const dx = targetX - this.x;
    const dy = targetY - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > 2) {
      const nx = dx / dist;
      const ny = dy / dist;
      const s = Math.min(this.speed, dist);
      this.tiltX = lerp(this.tiltX, -nx * 15, 0.15);
      this.x = clamp(this.x + nx * s, this.width / 2, canvasWidth - this.width / 2);
      this.y = clamp(this.y + ny * s, 40, canvasHeight - 10);
    }
  }

  shoot(): Vec2[] {
    if (!this.canShoot) return [];
    const cooldownMultiplier = this.hasLaser ? 0.06 : this.hasTriple ? 0.1 : SHOOT_COOLDOWN;
    this.shootCooldown = cooldownMultiplier;

    if (this.hasTriple) {
      return [
        { x: this.x - 12, y: this.y - 10 },
        { x: this.x, y: this.y - 18 },
        { x: this.x + 12, y: this.y - 10 },
      ];
    }
    return [{ x: this.x, y: this.y - 18 }];
  }

  takeDamage(): boolean {
    if (this.isInvincible) return false;
    if (this.hasShield) {
      const idx = this.activePowerUps.findIndex((p) => p.type === 'shield');
      if (idx !== -1) this.activePowerUps.splice(idx, 1);
      this.invincibleTimer = 0.5;
      return false;
    }
    this.health--;
    this.invincibleTimer = INVINCIBLE_TIME;
    return true;
  }

  update(dt: number): void {
    if (this.shootCooldown > 0) this.shootCooldown -= dt;
    if (this.invincibleTimer > 0) this.invincibleTimer -= dt;
    this.tiltX = lerp(this.tiltX, 0, 0.1);
    this.thrustTrailTimer += dt;

    for (let i = this.activePowerUps.length - 1; i >= 0; i--) {
      this.activePowerUps[i]!.remainingTime -= dt;
      if (this.activePowerUps[i]!.remainingTime <= 0) {
        this.activePowerUps.splice(i, 1);
      }
    }
  }

  shouldEmitThrust(): boolean {
    if (this.thrustTrailTimer > 0.03) {
      this.thrustTrailTimer = 0;
      return true;
    }
    return false;
  }

  render(ctx: CanvasRenderingContext2D, time: number): void {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.tiltX * Math.PI) / 180);

    const flicker = this.isInvincible && Math.floor(time * 12) % 2 === 0;
    if (flicker) {
      ctx.restore();
      return;
    }

    const alpha = this.isInvincible ? 0.6 : 1;
    ctx.globalAlpha = alpha;

    if (this.hasShield) {
      ctx.strokeStyle = '#00f5ff';
      ctx.shadowColor = '#00f5ff';
      ctx.shadowBlur = 20;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.shadowColor = '#00f5ff';
    ctx.shadowBlur = 15;
    ctx.fillStyle = '#00f5ff';

    // Ship body
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(-10, 8);
    ctx.lineTo(-4, 4);
    ctx.lineTo(0, 12);
    ctx.lineTo(4, 4);
    ctx.lineTo(10, 8);
    ctx.closePath();
    ctx.fill();

    // Cockpit
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#ffffff';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.ellipse(0, -5, 4, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Engine glow
    const enginePulse = 0.7 + Math.sin(time * 20) * 0.3;
    ctx.globalAlpha = enginePulse * alpha;
    ctx.fillStyle = '#ff6600';
    ctx.shadowColor = '#ff6600';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.ellipse(-4, 12, 3, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(4, 12, 3, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    if (this.hasLaser) {
      ctx.globalAlpha = 0.4 * alpha;
      ctx.fillStyle = '#ff00ff';
      ctx.shadowColor = '#ff00ff';
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.rect(-2, -60, 4, 50);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    ctx.restore();
  }

  get hitRadius(): number {
    return 10;
  }

  addScore(points: number): void {
    this.score += points;
  }
}
