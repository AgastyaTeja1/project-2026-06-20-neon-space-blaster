import type { EnemyType, Vec2 } from '@/types';
import { randomRange, fromAngle, angleTo } from '@/utils/math';

const ENEMY_CONFIGS: Record<
  EnemyType,
  {
    health: number;
    speed: number;
    scoreValue: number;
    shootInterval: number;
    color: string;
    size: number;
  }
> = {
  drone: {
    health: 1,
    speed: 1.5,
    scoreValue: 100,
    shootInterval: 0,
    color: '#ff4444',
    size: 14,
  },
  fighter: {
    health: 2,
    speed: 2.0,
    scoreValue: 200,
    shootInterval: 2.5,
    color: '#ff8800',
    size: 18,
  },
  bomber: {
    health: 4,
    speed: 1.0,
    scoreValue: 300,
    shootInterval: 1.8,
    color: '#cc00ff',
    size: 22,
  },
  stealth: {
    health: 2,
    speed: 2.8,
    scoreValue: 400,
    shootInterval: 3.0,
    color: '#00ff88',
    size: 14,
  },
  elite: {
    health: 6,
    speed: 2.2,
    scoreValue: 600,
    shootInterval: 1.2,
    color: '#ff0066',
    size: 20,
  },
};

export class Enemy {
  x: number;
  y: number;
  type: EnemyType;
  health: number;
  maxHealth: number;
  speed: number;
  scoreValue: number;
  shootTimer: number;
  shootInterval: number;
  color: string;
  size: number;
  alive = true;
  private time = 0;
  private formationX: number;
  private formationY: number;
  private phase: 'entry' | 'formation' | 'dive' = 'entry';
  private phaseTimer = 0;
  private entrySpeed = 3;
  private alpha = 1;
  private flashTimer = 0;

  constructor(x: number, y: number, type: EnemyType) {
    this.x = x;
    this.y = y;
    this.type = type;
    const cfg = ENEMY_CONFIGS[type];
    this.health = cfg.health;
    this.maxHealth = cfg.health;
    this.speed = cfg.speed;
    this.scoreValue = cfg.scoreValue;
    this.shootInterval = cfg.shootInterval;
    this.shootTimer = randomRange(0, cfg.shootInterval);
    this.color = cfg.color;
    this.size = cfg.size;
    this.formationX = x;
    this.formationY = y;
  }

  setFormationTarget(x: number, y: number): void {
    this.formationX = x;
    this.formationY = y;
  }

  takeDamage(amount: number): boolean {
    this.health -= amount;
    this.flashTimer = 0.1;
    if (this.health <= 0) {
      this.alive = false;
      return true;
    }
    return false;
  }

  update(dt: number, playerPos: Vec2, canvasHeight: number, waveSpeed: number): void {
    this.time += dt;
    this.flashTimer = Math.max(0, this.flashTimer - dt);
    this.phaseTimer += dt;

    if (this.phase === 'entry') {
      const targetY = this.formationY;
      this.y += this.entrySpeed;
      if (this.y >= targetY) {
        this.y = targetY;
        this.phase = 'formation';
        this.phaseTimer = 0;
      }
    } else if (this.phase === 'formation') {
      const dx = this.formationX - this.x;
      const dy = this.formationY - this.y;
      this.x += dx * 0.04;
      this.y += dy * 0.04;

      this.formationY += waveSpeed * dt;

      // Weave side to side
      this.x += Math.sin(this.time * 2 + this.formationX * 0.01) * this.speed * 0.5;

      if (this.formationY > canvasHeight - 100 || this.phaseTimer > 8) {
        this.phase = 'dive';
        this.phaseTimer = 0;
      }

      if (this.type === 'stealth') {
        this.alpha = 0.3 + Math.abs(Math.sin(this.time * 3)) * 0.7;
      }
    } else if (this.phase === 'dive') {
      const angle = angleTo({ x: this.x, y: this.y }, playerPos);
      this.x += Math.cos(angle) * this.speed * 1.5;
      this.y += Math.sin(angle) * this.speed * 1.5 + 1;

      if (this.y > canvasHeight + 50) {
        this.alive = false;
      }
    }
  }

  shouldShoot(dt: number): boolean {
    if (this.shootInterval <= 0) return false;
    this.shootTimer -= dt;
    if (this.shootTimer <= 0) {
      this.shootTimer = this.shootInterval;
      return true;
    }
    return false;
  }

  getShootOrigin(): Vec2 {
    return { x: this.x, y: this.y + this.size };
  }

  getShootVelocity(playerPos: Vec2): Vec2 {
    const angle = angleTo(this.getShootOrigin(), playerPos);
    const speed = this.type === 'bomber' ? 2.5 : this.type === 'elite' ? 4 : 3;
    return fromAngle(angle, speed);
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.globalAlpha = this.alpha;

    const color = this.flashTimer > 0 ? '#ffffff' : this.color;
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 12;

    switch (this.type) {
      case 'drone':
        this.renderDrone(ctx);
        break;
      case 'fighter':
        this.renderFighter(ctx);
        break;
      case 'bomber':
        this.renderBomber(ctx);
        break;
      case 'stealth':
        this.renderStealth(ctx);
        break;
      case 'elite':
        this.renderElite(ctx);
        break;
    }

    // Health bar (if damaged)
    if (this.health < this.maxHealth) {
      const barW = this.size * 2;
      const barH = 3;
      const bx = -barW / 2;
      const by = -this.size - 8;
      ctx.fillStyle = '#333';
      ctx.shadowBlur = 0;
      ctx.fillRect(bx, by, barW, barH);
      ctx.fillStyle = '#ff4444';
      ctx.fillRect(bx, by, barW * (this.health / this.maxHealth), barH);
    }

    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    ctx.restore();
  }

  private renderDrone(ctx: CanvasRenderingContext2D): void {
    const s = this.size;
    ctx.beginPath();
    ctx.moveTo(0, s);
    ctx.lineTo(-s, -s * 0.6);
    ctx.lineTo(0, -s * 0.3);
    ctx.lineTo(s, -s * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffaaaa';
    ctx.shadowBlur = 4;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  private renderFighter(ctx: CanvasRenderingContext2D): void {
    const s = this.size;
    ctx.beginPath();
    ctx.moveTo(0, s);
    ctx.lineTo(-s, -s * 0.5);
    ctx.lineTo(-s * 0.3, 0);
    ctx.lineTo(0, -s * 0.8);
    ctx.lineTo(s * 0.3, 0);
    ctx.lineTo(s, -s * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#ffffff';
    ctx.shadowBlur = 4;
    ctx.beginPath();
    ctx.moveTo(-s * 0.5, 0);
    ctx.lineTo(s * 0.5, 0);
    ctx.stroke();
  }

  private renderBomber(ctx: CanvasRenderingContext2D): void {
    const s = this.size;
    ctx.beginPath();
    ctx.ellipse(0, 0, s, s * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.25, 0, Math.PI * 2);
    ctx.fill();
    // Wings
    ctx.fillStyle = this.color;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(-s, 0);
    ctx.lineTo(-s * 1.6, s * 0.5);
    ctx.lineTo(-s * 0.5, s * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(s, 0);
    ctx.lineTo(s * 1.6, s * 0.5);
    ctx.lineTo(s * 0.5, s * 0.3);
    ctx.closePath();
    ctx.fill();
  }

  private renderStealth(ctx: CanvasRenderingContext2D): void {
    const s = this.size;
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.lineTo(-s * 1.5, s);
    ctx.lineTo(0, s * 0.4);
    ctx.lineTo(s * 1.5, s);
    ctx.closePath();
    ctx.fill();
  }

  private renderElite(ctx: CanvasRenderingContext2D): void {
    const s = this.size;
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI * 2) / 6;
      const nx = Math.cos(angle) * s;
      const ny = Math.sin(angle) * s;
      if (i === 0) ctx.moveTo(nx, ny);
      else ctx.lineTo(nx, ny);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  get hitRadius(): number {
    return this.size * 0.85;
  }
}
