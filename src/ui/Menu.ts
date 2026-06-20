import type { ScoreEntry } from '@/types';
import { getHighScores } from '@/utils/storage';

export class Menu {
  private time = 0;
  private selectedDifficulty: 'easy' | 'normal' | 'hard' = 'normal';
  private pulseTimer = 0;

  update(dt: number): void {
    this.time += dt;
    this.pulseTimer += dt;
  }

  renderMain(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    _onStartGame: () => void,
    canStart: boolean
  ): void {
    // Background gradient
    const grad = ctx.createRadialGradient(width / 2, height / 2, 50, width / 2, height / 2, height);
    grad.addColorStop(0, '#0f0020');
    grad.addColorStop(1, '#000008');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Animated title
    const titleScale = 1 + Math.sin(this.time * 2) * 0.03;
    ctx.save();
    ctx.translate(width / 2, height * 0.22);
    ctx.scale(titleScale, titleScale);

    ctx.font = `bold ${Math.floor(width * 0.075)}px "Courier New"`;
    ctx.textAlign = 'center';

    // Glow layers
    for (let i = 3; i >= 0; i--) {
      ctx.shadowColor = '#00f5ff';
      ctx.shadowBlur = 10 + i * 12;
      ctx.fillStyle = i === 0 ? '#ffffff' : '#00f5ff';
      ctx.fillText('⚡ NEON SPACE', 0, 0);
      ctx.fillText('BLASTER', 0, Math.floor(width * 0.09));
    }

    ctx.restore();

    // Tagline
    ctx.font = `${Math.floor(width * 0.022)}px "Courier New"`;
    ctx.fillStyle = '#aaaacc';
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.textAlign = 'center';
    ctx.fillText('Survive. Adapt. Obliterate.', width / 2, height * 0.42);

    // Controls info
    const cy = height * 0.52;
    ctx.font = `14px "Courier New"`;
    ctx.fillStyle = '#666688';
    const controls = [
      '🎮 ARROWS / WASD — Move',
      '🔥 SPACE / Z / Click — Fire',
      '💣 X / SHIFT / Right-click — Bomb',
      '⏸ P / ESC — Pause',
      '📱 Touch: drag to move, tap to fire',
    ];
    for (let i = 0; i < controls.length; i++) {
      ctx.fillText(controls[i]!, width / 2, cy + i * 22);
    }

    // Start prompt
    const blink = Math.floor(this.pulseTimer * 2) % 2 === 0;
    if (blink || !canStart) {
      ctx.font = `bold 22px "Courier New"`;
      ctx.fillStyle = '#00f5ff';
      ctx.shadowColor = '#00f5ff';
      ctx.shadowBlur = 20;
      ctx.fillText('[ PRESS SPACE / CLICK TO START ]', width / 2, height * 0.82);
    }

    // High scores
    const scores = getHighScores().slice(0, 5);
    if (scores.length > 0) {
      ctx.shadowBlur = 0;
      ctx.font = '13px "Courier New"';
      ctx.fillStyle = '#ffcc00';
      ctx.shadowColor = '#ffcc00';
      ctx.shadowBlur = 6;
      ctx.fillText('— HIGH SCORES —', width / 2, height * 0.88);
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#888899';
      ctx.font = '12px "Courier New"';
      for (let i = 0; i < scores.length; i++) {
        const s = scores[i]!;
        ctx.fillText(
          `${(i + 1).toString().padStart(2)}. ${s.name.padEnd(8)} ${s.score.toString().padStart(8)} W${s.wave}`,
          width / 2,
          height * 0.91 + i * 18
        );
      }
    }

    ctx.shadowBlur = 0;
  }

  renderPaused(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.shadowColor = '#00f5ff';
    ctx.shadowBlur = 25;
    ctx.fillStyle = '#00f5ff';
    ctx.font = `bold 48px "Courier New"`;
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', width / 2, height / 2 - 20);

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#aaaacc';
    ctx.font = '18px "Courier New"';
    ctx.fillText('Press P or ESC to resume', width / 2, height / 2 + 30);
    ctx.restore();
  }

  renderGameOver(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    score: number,
    wave: number,
    isHighScore: boolean
  ): void {
    ctx.fillStyle = 'rgba(0,0,0,0.85)';
    ctx.fillRect(0, 0, width, height);

    ctx.save();

    // Game over title
    ctx.shadowColor = '#ff0000';
    ctx.shadowBlur = 30;
    ctx.fillStyle = '#ff2222';
    ctx.font = `bold 56px "Courier New"`;
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', width / 2, height * 0.28);

    // Stats
    ctx.shadowColor = '#ffffff';
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#ffffff';
    ctx.font = '24px "Courier New"';
    ctx.fillText(`SCORE: ${score.toLocaleString()}`, width / 2, height * 0.42);
    ctx.fillText(`WAVE: ${wave}`, width / 2, height * 0.5);

    if (isHighScore) {
      const hs = Math.floor(this.time * 3) % 2 === 0;
      if (hs) {
        ctx.shadowColor = '#ffff00';
        ctx.shadowBlur = 20;
        ctx.fillStyle = '#ffff00';
        ctx.font = 'bold 26px "Courier New"';
        ctx.fillText('✨ NEW HIGH SCORE! ✨', width / 2, height * 0.6);
      }
    }

    // High scores table
    const scores = getHighScores().slice(0, 5);
    if (scores.length > 0) {
      ctx.shadowBlur = 4;
      ctx.fillStyle = '#aaaacc';
      ctx.font = '14px "Courier New"';
      for (let i = 0; i < scores.length; i++) {
        const s = scores[i]!;
        const isNew = s.score === score && s.wave === wave;
        ctx.fillStyle = isNew ? '#ffff00' : '#888899';
        ctx.fillText(
          `${(i + 1).toString().padStart(2)}. ${s.name.padEnd(8)} ${s.score.toString().padStart(8)} W${s.wave}`,
          width / 2,
          height * 0.7 + i * 20
        );
      }
    }

    // Restart
    const blink = Math.floor(this.pulseTimer * 2) % 2 === 0;
    if (blink) {
      ctx.shadowColor = '#00f5ff';
      ctx.shadowBlur = 15;
      ctx.fillStyle = '#00f5ff';
      ctx.font = 'bold 20px "Courier New"';
      ctx.fillText('[ PRESS SPACE / CLICK TO RESTART ]', width / 2, height * 0.9);
    }

    ctx.shadowBlur = 0;
    ctx.restore();
  }

  renderBossWarn(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    progress: number
  ): void {
    const alpha = Math.sin(progress * Math.PI * 6) * 0.5 + 0.5;

    ctx.save();
    ctx.globalAlpha = alpha * 0.3;
    ctx.fillStyle = '#ff0000';
    ctx.fillRect(0, 0, width, height);
    ctx.globalAlpha = 1;

    ctx.shadowColor = '#ff4400';
    ctx.shadowBlur = 30;
    ctx.fillStyle = '#ff4400';
    ctx.font = `bold ${Math.floor(width * 0.085)}px "Courier New"`;
    ctx.textAlign = 'center';
    ctx.fillText('⚠ WARNING ⚠', width / 2, height * 0.42);

    ctx.shadowColor = '#ffaa00';
    ctx.shadowBlur = 15;
    ctx.fillStyle = '#ffaa00';
    ctx.font = `bold 28px "Courier New"`;
    ctx.fillText('BOSS APPROACHING', width / 2, height * 0.55);

    ctx.shadowBlur = 0;
    ctx.restore();
  }

  getDifficulty(): 'easy' | 'normal' | 'hard' {
    return this.selectedDifficulty;
  }
}

export function renderNameEntry(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  name: string,
  cursor: boolean
): void {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.7)';
  ctx.fillRect(width / 2 - 160, height / 2 - 60, 320, 120);
  ctx.strokeStyle = '#00f5ff';
  ctx.lineWidth = 2;
  ctx.shadowColor = '#00f5ff';
  ctx.shadowBlur = 10;
  ctx.strokeRect(width / 2 - 160, height / 2 - 60, 320, 120);

  ctx.fillStyle = '#ffffff';
  ctx.font = '16px "Courier New"';
  ctx.textAlign = 'center';
  ctx.shadowBlur = 0;
  ctx.fillText('ENTER YOUR NAME', width / 2, height / 2 - 30);

  ctx.font = 'bold 28px "Courier New"';
  ctx.fillStyle = '#00f5ff';
  ctx.shadowColor = '#00f5ff';
  ctx.shadowBlur = 8;
  ctx.fillText(name + (cursor ? '_' : ''), width / 2, height / 2 + 10);

  ctx.font = '13px "Courier New"';
  ctx.fillStyle = '#888888';
  ctx.shadowBlur = 0;
  ctx.fillText('ENTER to confirm, BACKSPACE to delete', width / 2, height / 2 + 45);

  ctx.restore();
}

// Keep ScoreEntry in scope for the import in storage.ts
export type { ScoreEntry };
