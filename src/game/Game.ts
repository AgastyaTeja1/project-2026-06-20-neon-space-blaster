import { Player } from '@/entities/Player';
import { Enemy } from '@/entities/Enemy';
import { Boss } from '@/entities/Boss';
import { BulletSystem } from '@/entities/Bullet';
import { ParticleSystem } from '@/entities/Particle';
import { PowerUp, getRandomPowerUpType } from '@/entities/PowerUp';
import { Asteroid } from '@/entities/Asteroid';
import { InputSystem } from '@/systems/InputSystem';
import { AudioSystem } from '@/systems/AudioSystem';
import { WaveSystem } from '@/systems/WaveSystem';
import { StarField } from '@/systems/StarField';
import { HUD } from '@/ui/HUD';
import { Menu, renderNameEntry } from '@/ui/Menu';
import type { GameState } from '@/types';
import { circlesOverlap } from '@/utils/math';
import { saveScore, isHighScore } from '@/utils/storage';

export class Game {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width: number;
  private height: number;

  private state: GameState = 'menu';
  private time = 0;
  private dt = 0;
  private lastTime = 0;
  private screenShake = 0;
  private screenShakeX = 0;
  private screenShakeY = 0;
  private animFrameId = 0;

  private player!: Player;
  private enemies: Enemy[] = [];
  private boss: Boss | null = null;
  private bullets!: BulletSystem;
  private particles!: ParticleSystem;
  private powerUps: PowerUp[] = [];
  private asteroids: Asteroid[] = [];

  private input!: InputSystem;
  private audio!: AudioSystem;
  private waveSystem!: WaveSystem;
  private starField!: StarField;
  private hud!: HUD;
  private menu!: Menu;

  private wave = 0;
  private waveAnnounceTimer = 0;
  private waveTransitionTimer = 0;
  private bossWarnTimer = 0;
  private isBossWave = false;
  private nameEntry = false;
  private playerName = 'PILOT';
  private nameCursorBlink = 0;
  private scoreBeforeGameOver = 0;
  private waveBeforeGameOver = 0;
  private isNewHighScore = false;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');
    this.ctx = ctx;
    this.width = canvas.width;
    this.height = canvas.height;
    this.init();
  }

  private init(): void {
    this.input = new InputSystem(this.canvas);
    this.audio = new AudioSystem();
    this.audio.init();
    this.waveSystem = new WaveSystem(this.width, this.height);
    this.starField = new StarField(this.width, this.height);
    this.hud = new HUD();
    this.menu = new Menu();
    this.bullets = new BulletSystem();
    this.particles = new ParticleSystem();
    document.addEventListener('keydown', this.onKeyDown.bind(this));
  }

  private onKeyDown(e: KeyboardEvent): void {
    if (this.nameEntry) {
      if (e.key === 'Enter' && this.playerName.length > 0) {
        this.finishNameEntry();
      } else if (e.key === 'Backspace') {
        this.playerName = this.playerName.slice(0, -1);
      } else if (e.key.length === 1 && this.playerName.length < 8) {
        this.playerName = (this.playerName + e.key.toUpperCase()).replace(/[^A-Z0-9]/g, '');
      }
      e.preventDefault();
    }
  }

  private finishNameEntry(): void {
    this.nameEntry = false;
    saveScore({
      name: this.playerName || 'PILOT',
      score: this.scoreBeforeGameOver,
      wave: this.waveBeforeGameOver,
      date: new Date().toISOString().slice(0, 10),
    });
    this.state = 'gameover';
  }

  startGame(): void {
    this.audio.resume();
    this.state = 'playing';
    this.wave = 0;
    this.time = 0;
    this.player = new Player(this.width, this.height);
    this.enemies = [];
    this.boss = null;
    this.bullets.clear();
    this.particles.clear();
    this.powerUps = [];
    this.asteroids = [];
    this.startNextWave();
  }

  private startNextWave(): void {
    const newWave = this.waveSystem.advance();
    this.wave = newWave;
    this.isBossWave = this.waveSystem.isBossWave(newWave);
    this.waveAnnounceTimer = 2.5;
    this.waveTransitionTimer = 2.5;
    this.enemies = [];
    this.bullets.clear();
    this.powerUps = [];

    if (this.isBossWave) {
      this.bossWarnTimer = 2;
      this.state = 'bosswarn';
      this.audio.playBossWarning();
      setTimeout(() => {
        if (this.state === 'bosswarn') {
          this.boss = new Boss(this.width, newWave);
          this.state = 'playing';
        }
      }, 2200);
    } else {
      this.boss = null;
      this.enemies = this.waveSystem.spawnWave(newWave);
      this.audio.playWaveClear();
    }
  }

  private triggerScreenShake(intensity: number): void {
    this.screenShake = Math.max(this.screenShake, intensity);
  }

  update(dt: number): void {
    this.dt = dt;
    this.time += dt;
    this.menu.update(dt);

    if (this.screenShake > 0) {
      this.screenShake -= dt * 8;
      const s = Math.max(0, this.screenShake);
      this.screenShakeX = (Math.random() - 0.5) * s * 12;
      this.screenShakeY = (Math.random() - 0.5) * s * 12;
    } else {
      this.screenShakeX = 0;
      this.screenShakeY = 0;
    }

    if (this.state === 'menu') {
      this.starField.update();
      this.handleMenuInput();
    } else if (this.state === 'playing') {
      this.starField.update();
      this.updateGame();
    } else if (this.state === 'paused') {
      this.handlePauseInput();
    } else if (this.state === 'gameover') {
      this.starField.update();
      this.nameCursorBlink += dt;
      this.handleGameOverInput();
    } else if (this.state === 'bosswarn') {
      this.starField.update();
      this.bossWarnTimer -= dt;
    }
  }

  private handleMenuInput(): void {
    const input = this.input.getState();
    if (input.fire || (input.mouseActive && input.fire)) {
      this.startGame();
    }
  }

  private handlePauseInput(): void {
    if (this.input.consumePause()) {
      this.state = 'playing';
    }
  }

  private handleGameOverInput(): void {
    if (this.nameEntry) return;
    const input = this.input.getState();
    if (input.fire) {
      this.state = 'menu';
    }
  }

  private updateGame(): void {
    const input = this.input.getState();

    // Pause
    if (this.input.consumePause()) {
      this.state = 'paused';
      return;
    }

    // Player movement
    let dx = 0;
    let dy = 0;
    if (input.left) dx -= 1;
    if (input.right) dx += 1;
    if (input.up) dy -= 1;
    if (input.down) dy += 1;

    if (input.touchActive) {
      this.player.moveTo(input.touchX, input.touchY, this.width, this.height);
    } else if (input.mouseActive) {
      this.player.moveTo(input.mouseX, input.mouseY - 40, this.width, this.height);
    } else if (dx !== 0 || dy !== 0) {
      const len = Math.sqrt(dx * dx + dy * dy);
      this.player.move(dx / len, dy / len, this.width, this.height);
    }

    // Player shooting
    if (this.input.isFiring()) {
      const spawnPoints = this.player.shoot();
      for (const sp of spawnPoints) {
        const isLaser = this.player.hasLaser;
        this.bullets.spawn(sp, { x: 0, y: -12 }, true, isLaser ? 2 : 1, isLaser);
      }
      if (spawnPoints.length > 0) {
        this.audio.playShoot();
      }
    }

    // Bomb
    if (this.input.consumeBomb() && this.player.bombs > 0) {
      this.player.bombs--;
      this.audio.playBomb();
      this.triggerScreenShake(1.5);
      this.bullets.killAllEnemy();
      // Damage all enemies
      for (const enemy of this.enemies) {
        const killed = enemy.takeDamage(99);
        if (killed) {
          this.onEnemyKilled(enemy);
        }
      }
      if (this.boss) {
        const bossKilled = this.boss.takeDamage(30);
        if (bossKilled) this.onBossKilled();
      }
      // Big explosion effect
      this.particles.emit({
        x: this.width / 2,
        y: this.height / 2,
        count: 80,
        speed: 8,
        color: '#ff8800',
        lifetime: 1.0,
        size: 5,
      });
    }

    // Player thrust particles
    if (this.player.shouldEmitThrust()) {
      this.particles.emitThrust(this.player.x, this.player.y + 18);
    }

    this.player.update(this.dt);

    // Spawn asteroids
    if (this.waveSystem.shouldSpawnAsteroid(this.wave)) {
      this.asteroids.push(
        new Asteroid(Math.random() * this.width, -40)
      );
    }

    // Update asteroids
    for (let i = this.asteroids.length - 1; i >= 0; i--) {
      const ast = this.asteroids[i]!;
      ast.update(this.dt, this.width, this.height);
      if (!ast.alive) {
        this.asteroids.splice(i, 1);
      }
    }

    // Update enemies
    const waveSpeed = this.waveSystem.getWaveSpeedMultiplier(this.wave);
    const playerPos = { x: this.player.x, y: this.player.y };
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const enemy = this.enemies[i]!;
      enemy.update(this.dt, playerPos, this.height, waveSpeed * this.dt);
      if (!enemy.alive) {
        this.enemies.splice(i, 1);
        continue;
      }
      // Enemy shooting
      if (enemy.shouldShoot(this.dt)) {
        const origin = enemy.getShootOrigin();
        const vel = enemy.getShootVelocity(playerPos);
        this.bullets.spawn(origin, vel, false);
        this.audio.playEnemyShoot();
      }
    }

    // Update boss
    if (this.boss) {
      this.boss.update(this.dt);
      if (this.boss.shouldShoot(this.dt)) {
        const shots = this.boss.getShots(playerPos);
        for (const shot of shots) {
          this.bullets.spawn(shot.origin, shot.velocity, false, 1);
        }
      }
    }

    // Update bullets
    this.bullets.update(this.dt, this.width, this.height);

    // Update power-ups
    for (let i = this.powerUps.length - 1; i >= 0; i--) {
      const pu = this.powerUps[i]!;
      pu.update(this.dt, this.height);
      if (!pu.alive) {
        this.powerUps.splice(i, 1);
      }
    }

    // Update particles
    this.particles.update(this.dt);

    // Update HUD
    const prevScore = this.player.score;
    this.hud.updateScore(this.player.score, prevScore);

    // Announce timer
    if (this.waveAnnounceTimer > 0) {
      this.waveAnnounceTimer -= this.dt;
    }

    // --- COLLISION DETECTION ---
    this.checkPlayerBulletVsEnemies();
    this.checkPlayerBulletVsBoss();
    this.checkPlayerBulletVsAsteroids();
    this.checkEnemyBulletVsPlayer();
    this.checkEnemiesVsPlayer();
    this.checkPowerUpsVsPlayer();
    this.checkAsteroidsVsPlayer();

    // Wave complete check
    if (!this.isBossWave && this.enemies.length === 0 && this.waveTransitionTimer <= 0) {
      this.waveTransitionTimer = 1.5;
    }
    if (this.waveTransitionTimer > 0 && !this.isBossWave && this.enemies.length === 0) {
      this.waveTransitionTimer -= this.dt;
      if (this.waveTransitionTimer <= 0) {
        this.startNextWave();
      }
    }
    if (this.isBossWave && this.boss && !this.boss.alive) {
      if (this.waveTransitionTimer <= 0) this.waveTransitionTimer = 2;
      this.waveTransitionTimer -= this.dt;
      if (this.waveTransitionTimer <= 0) {
        this.startNextWave();
      }
    }
  }

  private onEnemyKilled(enemy: Enemy): void {
    this.player.addScore(enemy.scoreValue);
    this.audio.playExplosion('small');
    this.particles.emit({
      x: enemy.x,
      y: enemy.y,
      count: 15,
      speed: 3,
      color: enemy.color,
      lifetime: 0.6,
      size: 3,
    });
    this.triggerScreenShake(0.3);

    if (Math.random() < this.waveSystem.getPowerUpDropChance(this.wave)) {
      this.powerUps.push(new PowerUp(enemy.x, enemy.y, getRandomPowerUpType()));
    }
  }

  private onBossKilled(): void {
    if (!this.boss) return;
    this.player.addScore(this.boss.scoreValue);
    this.audio.playExplosion('large');
    this.triggerScreenShake(2.5);
    for (let i = 0; i < 5; i++) {
      setTimeout(() => {
        if (!this.boss) return;
        this.particles.emit({
          x: this.boss.x + (Math.random() - 0.5) * 80,
          y: this.boss.y + (Math.random() - 0.5) * 60,
          count: 30,
          speed: 6,
          color: '#ff4400',
          lifetime: 1.2,
          size: 6,
        });
      }, i * 200);
    }
  }

  private checkPlayerBulletVsEnemies(): void {
    const pBullets = this.bullets.getPlayerBullets();
    for (const bullet of pBullets) {
      for (const enemy of this.enemies) {
        if (!enemy.alive) continue;
        if (circlesOverlap(bullet.x, bullet.y, bullet.radius, enemy.x, enemy.y, enemy.hitRadius)) {
          this.bullets.killBullet(bullet);
          const killed = enemy.takeDamage(bullet.damage);
          if (killed) this.onEnemyKilled(enemy);
          else {
            this.particles.emitTrail(enemy.x, enemy.y, enemy.color);
          }
          break;
        }
      }
    }
  }

  private checkPlayerBulletVsBoss(): void {
    if (!this.boss || !this.boss.alive) return;
    for (const bullet of this.bullets.getPlayerBullets()) {
      if (
        circlesOverlap(bullet.x, bullet.y, bullet.radius, this.boss.x, this.boss.y, this.boss.hitRadius)
      ) {
        this.bullets.killBullet(bullet);
        const killed = this.boss.takeDamage(bullet.damage);
        if (killed) this.onBossKilled();
        else {
          this.particles.emitTrail(this.boss.x, this.boss.y, '#ff4400');
        }
      }
    }
  }

  private checkPlayerBulletVsAsteroids(): void {
    for (const bullet of this.bullets.getPlayerBullets()) {
      for (let i = this.asteroids.length - 1; i >= 0; i--) {
        const ast = this.asteroids[i]!;
        if (
          circlesOverlap(bullet.x, bullet.y, bullet.radius, ast.x, ast.y, ast.hitRadius)
        ) {
          this.bullets.killBullet(bullet);
          ast.alive = false;
          const children = ast.split();
          this.asteroids.push(...children);
          this.asteroids.splice(i, 1);
          this.player.addScore(50);
          this.particles.emit({
            x: ast.x,
            y: ast.y,
            count: 8,
            speed: 2,
            color: '#8888aa',
            lifetime: 0.4,
            size: 2,
          });
          break;
        }
      }
    }
  }

  private checkEnemyBulletVsPlayer(): void {
    if (this.player.isInvincible) return;
    for (const bullet of this.bullets.getEnemyBullets()) {
      if (
        circlesOverlap(
          bullet.x, bullet.y, bullet.radius,
          this.player.x, this.player.y, this.player.hitRadius
        )
      ) {
        this.bullets.killBullet(bullet);
        const hit = this.player.takeDamage();
        if (hit) {
          this.audio.playDamage();
          this.triggerScreenShake(0.8);
          this.particles.emit({
            x: this.player.x,
            y: this.player.y,
            count: 10,
            speed: 3,
            color: '#ff4444',
            lifetime: 0.5,
            size: 3,
          });
          if (this.player.health <= 0) this.triggerGameOver();
        }
        break;
      }
    }
  }

  private checkEnemiesVsPlayer(): void {
    if (this.player.isInvincible) return;
    for (const enemy of this.enemies) {
      if (!enemy.alive) continue;
      if (
        circlesOverlap(
          enemy.x, enemy.y, enemy.hitRadius,
          this.player.x, this.player.y, this.player.hitRadius
        )
      ) {
        enemy.alive = false;
        const hit = this.player.takeDamage();
        if (hit) {
          this.audio.playDamage();
          this.triggerScreenShake(0.8);
          this.particles.emit({
            x: this.player.x,
            y: this.player.y,
            count: 12,
            speed: 4,
            color: '#ff4444',
            lifetime: 0.5,
            size: 3,
          });
          if (this.player.health <= 0) this.triggerGameOver();
        }
      }
    }
  }

  private checkPowerUpsVsPlayer(): void {
    for (const pu of this.powerUps) {
      if (!pu.alive) continue;
      if (
        circlesOverlap(pu.x, pu.y, pu.hitRadius, this.player.x, this.player.y, 20)
      ) {
        pu.alive = false;
        this.player.applyPowerUp(pu.type);
        this.audio.playPowerUp();
        this.particles.emit({
          x: pu.x,
          y: pu.y,
          count: 12,
          speed: 3,
          color: '#ffff00',
          lifetime: 0.5,
          size: 3,
        });
      }
    }
  }

  private checkAsteroidsVsPlayer(): void {
    if (this.player.isInvincible) return;
    for (const ast of this.asteroids) {
      if (!ast.alive) continue;
      if (
        circlesOverlap(ast.x, ast.y, ast.hitRadius, this.player.x, this.player.y, this.player.hitRadius)
      ) {
        ast.alive = false;
        const hit = this.player.takeDamage();
        if (hit) {
          this.audio.playDamage();
          this.triggerScreenShake(0.8);
          if (this.player.health <= 0) this.triggerGameOver();
        }
      }
    }
  }

  private triggerGameOver(): void {
    this.audio.playGameOver();
    this.scoreBeforeGameOver = this.player.score;
    this.waveBeforeGameOver = this.wave;
    this.isNewHighScore = isHighScore(this.player.score);

    if (this.isNewHighScore) {
      this.nameEntry = true;
      this.playerName = '';
      this.state = 'gameover';
    } else {
      this.state = 'gameover';
    }
  }

  render(): void {
    const ctx = this.ctx;

    ctx.save();
    ctx.translate(this.screenShakeX, this.screenShakeY);

    // Background
    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(-10, -10, this.width + 20, this.height + 20);

    this.starField.render(ctx);

    if (this.state === 'menu') {
      this.menu.renderMain(ctx, this.width, this.height, () => this.startGame(), true);
    } else if (this.state === 'bosswarn') {
      const prog = 1 - this.bossWarnTimer / 2;
      this.menu.renderBossWarn(ctx, this.width, this.height, prog);
    } else if (this.state === 'playing' || this.state === 'paused') {
      // Game objects
      this.asteroids.forEach((a) => a.render(ctx));
      this.powerUps.forEach((p) => p.render(ctx));
      this.particles.render(ctx);
      this.enemies.forEach((e) => e.render(ctx));
      if (this.boss?.alive) this.boss.render(ctx, this.time);
      this.bullets.render(ctx);
      this.player.render(ctx, this.time);
      this.hud.render(ctx, this.player, this.wave, this.width, this.height, this.dt);

      // Wave announce
      if (this.waveAnnounceTimer > 0) {
        const progress = 1 - this.waveAnnounceTimer / 2.5;
        this.hud.renderWaveAnnounce(ctx, this.wave, this.width, this.height, progress);
      }

      if (this.state === 'paused') {
        this.menu.renderPaused(ctx, this.width, this.height);
      }
    } else if (this.state === 'gameover') {
      this.menu.renderGameOver(
        ctx,
        this.width,
        this.height,
        this.scoreBeforeGameOver,
        this.waveBeforeGameOver,
        this.isNewHighScore
      );
      if (this.nameEntry) {
        renderNameEntry(
          ctx,
          this.width,
          this.height,
          this.playerName,
          Math.floor(this.nameCursorBlink * 2) % 2 === 0
        );
      }
    }

    ctx.restore();
  }

  loop(timestamp: number): void {
    const dt = Math.min((timestamp - this.lastTime) / 1000, 0.05);
    this.lastTime = timestamp;
    this.update(dt);
    this.render();
    this.animFrameId = requestAnimationFrame(this.loop.bind(this));
  }

  start(timestamp: number): void {
    this.lastTime = timestamp;
    this.animFrameId = requestAnimationFrame(this.loop.bind(this));
    const loadingEl = document.getElementById('loading');
    if (loadingEl) {
      loadingEl.style.transition = 'opacity 0.5s';
      loadingEl.style.opacity = '0';
      setTimeout(() => {
        if (loadingEl.parentNode) loadingEl.remove();
      }, 600);
    }
  }

  destroy(): void {
    cancelAnimationFrame(this.animFrameId);
  }

  resize(width: number, height: number): void {
    this.width = width;
    this.height = height;
    this.starField.resize(width, height);
  }
}
