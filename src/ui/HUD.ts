import type { Player } from '@/entities/Player';
import { formatScore } from '@/utils/storage';

export class HUD {
  private flashScoreTimer = 0;
  private scoreDelta = 0;

  updateScore(current: number, prev: number): void {
    if (current !== prev) {
      this.scoreDelta = current - prev;
      this.flashScoreTimer = 0.5;
    }
  }

  render(
    ctx: CanvasRenderingContext2D,
    player: Player,
    wave: number,
    width: number,
    _height: number,
    dt: number
  ): void {
    this.flashScoreTimer = Math.max(0, this.flashScoreTimer - dt);

    const pad = 12;

    // Score
    ctx.save();
    ctx.font = 'bold 18px "Courier New"';
    ctx.textAlign = 'left';
    ctx.shadowColor = '#00f5ff';
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#00f5ff';
    ctx.fillText(`SCORE ${formatScore(player.score)}`, pad, 28);

    // Wave
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#ffffff';
    ctx.fillText(`WAVE ${wave.toString().padStart(2, '0')}`, width / 2, 28);

    // Lives/health
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ff4444';
    ctx.shadowColor = '#ff4444';
    const hearts = '♥'.repeat(player.health) + '♡'.repeat(player.maxHealth - player.health);
    ctx.fillText(hearts, width - pad, 28);

    // Bombs
    ctx.fillStyle = '#ff8800';
    ctx.shadowColor = '#ff8800';
    ctx.font = '14px "Courier New"';
    ctx.fillText(`BOMB: ${'◆'.repeat(player.bombs)}`, width - pad, 48);

    // Active power-ups
    if (player.activePowerUps.length > 0) {
      ctx.textAlign = 'left';
      ctx.font = '12px "Courier New"';
      let px = pad;
      for (const pu of player.activePowerUps) {
        const barWidth = 60;
        const ratio = pu.remainingTime / 8;
        const color = pu.type === 'shield'
          ? '#00f5ff'
          : pu.type === 'triple'
            ? '#ffff00'
            : pu.type === 'laser'
              ? '#ff00ff'
              : pu.type === 'speed'
                ? '#00ff88'
                : '#ff6600';

        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = color;
        ctx.shadowBlur = 4;
        ctx.fillText(pu.type.toUpperCase(), px, 52);

        ctx.fillStyle = '#333';
        ctx.shadowBlur = 0;
        ctx.fillRect(px, 55, barWidth, 4);
        ctx.fillStyle = color;
        ctx.fillRect(px, 55, barWidth * ratio, 4);
        px += barWidth + 10;
      }
    }

    // Score popup
    if (this.flashScoreTimer > 0 && this.scoreDelta > 0) {
      const alpha = this.flashScoreTimer / 0.5;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#ffff00';
      ctx.shadowColor = '#ffff00';
      ctx.shadowBlur = 12;
      ctx.font = `bold ${16 + (1 - alpha) * 8}px "Courier New"`;
      ctx.textAlign = 'left';
      ctx.fillText(`+${this.scoreDelta}`, pad, 55 + (1 - alpha) * 20);
      ctx.globalAlpha = 1;
    }

    ctx.shadowBlur = 0;
    ctx.restore();
  }

  renderWaveAnnounce(ctx: CanvasRenderingContext2D, wave: number, width: number, height: number, progress: number): void {
    const alpha = progress < 0.2
      ? progress / 0.2
      : progress > 0.8
        ? (1 - progress) / 0.2
        : 1;

    ctx.save();
    ctx.globalAlpha = alpha;

    const isBoss = wave % 5 === 0;
    const color = isBoss ? '#ff4400' : '#00f5ff';
    const text = isBoss ? `⚠ BOSS INCOMING ⚠` : `WAVE ${wave}`;

    ctx.shadowColor = color;
    ctx.shadowBlur = 30;
    ctx.fillStyle = color;
    ctx.font = `bold ${isBoss ? 48 : 40}px "Courier New"`;
    ctx.textAlign = 'center';
    ctx.fillText(text, width / 2, height / 2);

    if (isBoss) {
      ctx.font = '20px "Courier New"';
      ctx.fillStyle = '#ffaaaa';
      ctx.shadowColor = '#ffaaaa';
      ctx.shadowBlur = 15;
      ctx.fillText('PREPARE FOR COMBAT', width / 2, height / 2 + 40);
    }

    ctx.shadowBlur = 0;
    ctx.restore();
  }
}
