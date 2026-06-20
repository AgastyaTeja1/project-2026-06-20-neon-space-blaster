import { randomRange } from '@/utils/math';

interface Star {
  x: number;
  y: number;
  speed: number;
  size: number;
  opacity: number;
}

export class StarField {
  private stars: Star[] = [];
  private width: number;
  private height: number;

  constructor(width: number, height: number, count = 180) {
    this.width = width;
    this.height = height;
    for (let i = 0; i < count; i++) {
      this.stars.push(this.createStar(true));
    }
  }

  private createStar(randomY = false): Star {
    return {
      x: randomRange(0, this.width),
      y: randomY ? randomRange(0, this.height) : -5,
      speed: randomRange(0.3, 1.5),
      size: randomRange(0.5, 2.5),
      opacity: randomRange(0.3, 1),
    };
  }

  update(): void {
    for (const star of this.stars) {
      star.y += star.speed;
      if (star.y > this.height + 5) {
        Object.assign(star, this.createStar(false));
      }
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    for (const star of this.stars) {
      ctx.globalAlpha = star.opacity;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  resize(width: number, height: number): void {
    this.width = width;
    this.height = height;
  }
}
