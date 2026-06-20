import type { InputState } from '@/types';

export class InputSystem {
  private state: InputState = {
    left: false,
    right: false,
    up: false,
    down: false,
    fire: false,
    bomb: false,
    pause: false,
    mouseX: 0,
    mouseY: 0,
    mouseActive: false,
    touchActive: false,
    touchX: 0,
    touchY: 0,
  };

  private canvas: HTMLCanvasElement;
  private fireHeld = false;
  private pauseConsumed = false;
  private bombConsumed = false;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.bindEvents();
  }

  private bindEvents(): void {
    window.addEventListener('keydown', this.onKeyDown.bind(this));
    window.addEventListener('keyup', this.onKeyUp.bind(this));
    this.canvas.addEventListener('mousemove', this.onMouseMove.bind(this));
    this.canvas.addEventListener('mousedown', this.onMouseDown.bind(this));
    this.canvas.addEventListener('mouseup', this.onMouseUp.bind(this));
    this.canvas.addEventListener('touchstart', this.onTouchStart.bind(this), { passive: false });
    this.canvas.addEventListener('touchmove', this.onTouchMove.bind(this), { passive: false });
    this.canvas.addEventListener('touchend', this.onTouchEnd.bind(this));
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  private onKeyDown(e: KeyboardEvent): void {
    switch (e.code) {
      case 'ArrowLeft':
      case 'KeyA':
        this.state.left = true;
        break;
      case 'ArrowRight':
      case 'KeyD':
        this.state.right = true;
        break;
      case 'ArrowUp':
      case 'KeyW':
        this.state.up = true;
        break;
      case 'ArrowDown':
      case 'KeyS':
        this.state.down = true;
        break;
      case 'Space':
      case 'KeyZ':
        this.state.fire = true;
        e.preventDefault();
        break;
      case 'KeyX':
      case 'ShiftLeft':
      case 'ShiftRight':
        this.state.bomb = true;
        break;
      case 'Escape':
      case 'KeyP':
        this.state.pause = true;
        break;
    }
  }

  private onKeyUp(e: KeyboardEvent): void {
    switch (e.code) {
      case 'ArrowLeft':
      case 'KeyA':
        this.state.left = false;
        break;
      case 'ArrowRight':
      case 'KeyD':
        this.state.right = false;
        break;
      case 'ArrowUp':
      case 'KeyW':
        this.state.up = false;
        break;
      case 'ArrowDown':
      case 'KeyS':
        this.state.down = false;
        break;
      case 'Space':
      case 'KeyZ':
        this.state.fire = false;
        this.fireHeld = false;
        break;
      case 'KeyX':
      case 'ShiftLeft':
      case 'ShiftRight':
        this.state.bomb = false;
        this.bombConsumed = false;
        break;
      case 'Escape':
      case 'KeyP':
        this.state.pause = false;
        this.pauseConsumed = false;
        break;
    }
  }

  private getCanvasPos(clientX: number, clientY: number): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }

  private onMouseMove(e: MouseEvent): void {
    const pos = this.getCanvasPos(e.clientX, e.clientY);
    this.state.mouseX = pos.x;
    this.state.mouseY = pos.y;
    this.state.mouseActive = true;
  }

  private onMouseDown(e: MouseEvent): void {
    if (e.button === 0) {
      this.state.fire = true;
      this.fireHeld = true;
    }
    if (e.button === 2) {
      this.state.bomb = true;
    }
  }

  private onMouseUp(e: MouseEvent): void {
    if (e.button === 0) {
      this.state.fire = false;
      this.fireHeld = false;
    }
    if (e.button === 2) {
      this.state.bomb = false;
      this.bombConsumed = false;
    }
  }

  private onTouchStart(e: TouchEvent): void {
    e.preventDefault();
    const touch = e.touches[0];
    if (!touch) return;
    const pos = this.getCanvasPos(touch.clientX, touch.clientY);
    this.state.touchX = pos.x;
    this.state.touchY = pos.y;
    this.state.touchActive = true;
    this.state.mouseActive = false;
    this.state.fire = true;

    if (e.touches.length >= 2) {
      this.state.bomb = true;
    }
  }

  private onTouchMove(e: TouchEvent): void {
    e.preventDefault();
    const touch = e.touches[0];
    if (!touch) return;
    const pos = this.getCanvasPos(touch.clientX, touch.clientY);
    this.state.touchX = pos.x;
    this.state.touchY = pos.y;
  }

  private onTouchEnd(e: TouchEvent): void {
    if (e.touches.length === 0) {
      this.state.touchActive = false;
      this.state.fire = false;
      this.fireHeld = false;
    }
    this.state.bomb = false;
    this.bombConsumed = false;
  }

  getState(): Readonly<InputState> {
    return this.state;
  }

  consumePause(): boolean {
    if (this.state.pause && !this.pauseConsumed) {
      this.pauseConsumed = true;
      return true;
    }
    return false;
  }

  consumeBomb(): boolean {
    if (this.state.bomb && !this.bombConsumed) {
      this.bombConsumed = true;
      return true;
    }
    return false;
  }

  isFiring(): boolean {
    return this.state.fire || this.fireHeld;
  }

  destroy(): void {
    window.removeEventListener('keydown', this.onKeyDown.bind(this));
    window.removeEventListener('keyup', this.onKeyUp.bind(this));
  }
}
