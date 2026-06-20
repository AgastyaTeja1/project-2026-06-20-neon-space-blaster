import { randomRange, randomInt } from '@/utils/math';

export class Asteroid {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  rotation = 0;
  rotationSpeed: number;
  alive = true;
  private points: Array<{ x: number; y: number }> = [];

  constructor(x: number, y: number, radius?: number) {
    this.x = x;
    this.y = y;
    this.radius = radius ?? randomRange(14, 32);
    this.vx = randomRange(-0.8, 0.8);
    this.vy = randomRange(0.6, 1.8);
    this.rotationSpeed = randomRange(-0.02, 0.02);
    this.generateShape();
  }

  private generateShape(): void {
    const numPoints = randomInt(7, 11);
    for (let i = 0; i < numPoints; i++) {
      const angle = (i * Math.PI * 2) / numPoints;
      const r = this.radius * randomRange(0.7, 1.1);
      this.points.push({ x: Math.cos(angle) * r, y: Math.sin(angle) * r });
    }
  }

  update(_dt: number, canvasWidth: number, canvasHeight: number): void {
    this.x += this.vx;
    this.y += this.vy;
    this.rotation += this.rotationSpeed;

    if (this.x < -60) this.x = canvasWidth + 50;
    if (this.x > canvasWidth + 60) this.x = -50;
    if (this.y > canvasHeight + 60) {
      this.alive = false;
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);

    ctx.fillStyle = '#4a4a6a';
    ctx.strokeStyle = '#8888aa';
    ctx.shadowColor = '#6666aa';
    ctx.shadowBlur = 6;
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    if (this.points.length > 0) {
      ctx.moveTo(this.points[0]!.x, this.points[0]!.y);
      for (let i = 1; i < this.points.length; i++) {
        ctx.lineTo(this.points[i]!.x, this.points[i]!.y);
      }
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.restore();
  }

  get hitRadius(): number {
    return this.radius * 0.85;
  }

  split(): Asteroid[] {
    if (this.radius < 16) return [];
    const child1 = new Asteroid(
      this.x + randomRange(-8, 8),
      this.y + randomRange(-8, 8),
      this.radius * 0.55
    );
    const child2 = new Asteroid(
      this.x + randomRange(-8, 8),
      this.y + randomRange(-8, 8),
      this.radius * 0.55
    );
    child1.vx = this.vx + randomRange(-1, 1);
    child1.vy = this.vy + randomRange(0.2, 1);
    child2.vx = this.vx + randomRange(-1, 1);
    child2.vy = this.vy + randomRange(0.2, 1);
    return [child1, child2];
  }
}
