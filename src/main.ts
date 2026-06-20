import { Game } from '@/game/Game';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;

function getGameSize(): { width: number; height: number } {
  const NATIVE_RATIO = 9 / 16;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const viewRatio = vw / vh;

  let width: number;
  let height: number;

  if (viewRatio > NATIVE_RATIO) {
    height = Math.min(vh, 900);
    width = Math.round(height * NATIVE_RATIO);
  } else {
    width = Math.min(vw, 506);
    height = Math.round(width / NATIVE_RATIO);
  }

  return { width, height };
}

function resize(): void {
  const { width, height } = getGameSize();
  canvas.width = width;
  canvas.height = height;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  game?.resize(width, height);
}

let game: Game | null = null;

window.addEventListener('resize', () => {
  resize();
});

resize();
game = new Game(canvas);
requestAnimationFrame((ts) => game!.start(ts));
