/**
 * Sushil Kumar — Live Playable 2D Canvas Arcade Game
 * Built with HTML5 Canvas, Web Audio API Synthesizer, and Particle Physics
 */

class MiniArcadeGame {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    
    this.width = 400;
    this.height = 500;
    this.score = 0;
    this.highScore = parseInt(localStorage.getItem('sk_game_highscore') || '0', 10);
    this.lives = 3;
    this.combo = 0;
    this.isRunning = false;
    this.isGameOver = false;
    
    // Player Paddle / Defense Ship
    this.player = {
      x: 175,
      y: 460,
      width: 60,
      height: 12,
      speed: 7,
      color: '#5eead4'
    };

    // Ball / Energy Orb
    this.ball = {
      x: 200,
      y: 350,
      radius: 6,
      dx: 4,
      dy: -4,
      speed: 5,
      color: '#38bdf8'
    };

    // Grid of Bricks / Cyber Nodes
    this.brickRowCount = 5;
    this.brickColumnCount = 6;
    this.brickWidth = 52;
    this.brickHeight = 16;
    this.brickPadding = 8;
    this.brickOffsetTop = 50;
    this.brickOffsetLeft = 22;
    this.bricks = [];

    // Particles
    this.particles = [];

    // Keyboard state
    this.keys = { left: false, right: false };

    // Audio Context (Synthesized Audio)
    this.audioCtx = null;

    this.initControls();
    this.initBricks();
  }

  initAudio() {
    if (!this.audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        this.audioCtx = new AudioContext();
      }
    }
  }

  playTone(freq, type = 'sine', duration = 0.1) {
    if (!this.audioCtx) return;
    try {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.audioCtx.currentTime);
      gain.gain.setValueAtTime(0.15, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start();
      osc.stop(this.audioCtx.currentTime + duration);
    } catch (e) {
      // Audio autoplay policy
    }
  }

  initBricks() {
    const colors = ['#f43f5e', '#fb923c', '#facc15', '#4ade80', '#2dd4bf'];
    this.bricks = [];
    for (let c = 0; c < this.brickColumnCount; c++) {
      this.bricks[c] = [];
      for (let r = 0; r < this.brickRowCount; r++) {
        this.bricks[c][r] = {
          x: 0,
          y: 0,
          status: 1,
          color: colors[r % colors.length],
          points: (this.brickRowCount - r) * 10
        };
      }
    }
  }

  initControls() {
    window.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') this.keys.right = true;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') this.keys.left = true;
    });

    window.addEventListener('keyup', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') this.keys.right = false;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') this.keys.left = false;
    });

    // Mouse & Touch Tracking on Canvas
    const handleMove = (clientX) => {
      if (!this.canvas) return;
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = this.canvas.width / rect.width;
      const relativeX = (clientX - rect.left) * scaleX;
      this.player.x = Math.max(0, Math.min(this.canvas.width - this.player.width, relativeX - this.player.width / 2));
    };

    this.canvas.addEventListener('mousemove', (e) => handleMove(e.clientX));
    this.canvas.addEventListener('touchmove', (e) => {
      if (e.touches[0]) handleMove(e.touches[0].clientX);
    }, { passive: true });

    // On-screen mobile thumb controls
    const btnLeft = document.getElementById('btn-touch-left');
    const btnRight = document.getElementById('btn-touch-right');
    if (btnLeft) {
      const startLeft = (e) => { e.preventDefault(); this.keys.left = true; };
      const endLeft = (e) => { e.preventDefault(); this.keys.left = false; };
      btnLeft.addEventListener('pointerdown', startLeft);
      btnLeft.addEventListener('pointerup', endLeft);
      btnLeft.addEventListener('pointerleave', endLeft);
      btnLeft.addEventListener('pointercancel', endLeft);
    }
    if (btnRight) {
      const startRight = (e) => { e.preventDefault(); this.keys.right = true; };
      const endRight = (e) => { e.preventDefault(); this.keys.right = false; };
      btnRight.addEventListener('pointerdown', startRight);
      btnRight.addEventListener('pointerup', endRight);
      btnRight.addEventListener('pointerleave', endRight);
      btnRight.addEventListener('pointercancel', endRight);
    }
  }

  spawnParticles(x, y, color) {
    for (let i = 0; i < 12; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 4 + 1;
      this.particles.push({
        x: x,
        y: y,
        dx: Math.cos(angle) * speed,
        dy: Math.sin(angle) * speed,
        radius: Math.random() * 3 + 1,
        color: color,
        alpha: 1,
        decay: Math.random() * 0.03 + 0.02
      });
    }
  }

  start() {
    this.initAudio();
    this.score = 0;
    this.lives = 3;
    this.combo = 0;
    this.isGameOver = false;
    this.isRunning = true;
    this.resetBall();
    this.initBricks();
    this.updateUI();
    this.loop();
  }

  resetBall() {
    this.ball.x = this.player.x + this.player.width / 2;
    this.ball.y = this.player.y - 12;
    this.ball.dx = (Math.random() > 0.5 ? 1 : -1) * 3.5;
    this.ball.dy = -4;
  }

  updateUI() {
    const scoreEl = document.getElementById('game-score');
    const livesEl = document.getElementById('game-lives');
    const comboEl = document.getElementById('game-combo');
    const highscoreEl = document.getElementById('game-highscore');

    if (scoreEl) scoreEl.textContent = this.score;
    if (livesEl) livesEl.textContent = '❤️'.repeat(Math.max(0, this.lives));
    if (comboEl) comboEl.textContent = `x${this.combo}`;
    if (highscoreEl) highscoreEl.textContent = this.highScore;
  }

  collisionDetection() {
    let activeBricks = 0;
    for (let c = 0; c < this.brickColumnCount; c++) {
      for (let r = 0; r < this.brickRowCount; r++) {
        const b = this.bricks[c][r];
        if (b.status === 1) {
          activeBricks++;
          if (
            this.ball.x > b.x &&
            this.ball.x < b.x + this.brickWidth &&
            this.ball.y > b.y &&
            this.ball.y < b.y + this.brickHeight
          ) {
            this.ball.dy = -this.ball.dy;
            b.status = 0;
            this.combo++;
            const pointsEarned = b.points * this.combo;
            this.score += pointsEarned;
            if (this.score > this.highScore) {
              this.highScore = this.score;
              localStorage.setItem('sk_game_highscore', this.highScore);
            }
            this.spawnParticles(b.x + this.brickWidth / 2, b.y + this.brickHeight / 2, b.color);
            this.playTone(300 + this.combo * 40, 'triangle', 0.08);
            this.updateUI();
          }
        }
      }
    }

    if (activeBricks === 0) {
      // Victory / Next Wave
      this.playTone(600, 'sine', 0.2);
      this.initBricks();
      this.ball.dx *= 1.1;
      this.ball.dy *= 1.1;
    }
  }

  update() {
    if (!this.isRunning || this.isGameOver) return;

    // Move player with keys
    if (this.keys.right && this.player.x < this.canvas.width - this.player.width) {
      this.player.x += this.player.speed;
    } else if (this.keys.left && this.player.x > 0) {
      this.player.x -= this.player.speed;
    }

    // Ball Wall Collision
    if (this.ball.x + this.ball.dx > this.canvas.width - this.ball.radius || this.ball.x + this.ball.dx < this.ball.radius) {
      this.ball.dx = -this.ball.dx;
      this.playTone(220, 'sine', 0.04);
    }
    if (this.ball.y + this.ball.dy < this.ball.radius) {
      this.ball.dy = -this.ball.dy;
      this.playTone(220, 'sine', 0.04);
    } else if (this.ball.y + this.ball.dy > this.player.y - this.ball.radius) {
      // Check collision with player paddle
      if (this.ball.x > this.player.x - 4 && this.ball.x < this.player.x + this.player.width + 4) {
        // Calculate bounce angle based on where ball hits paddle
        const hitOffset = (this.ball.x - (this.player.x + this.player.width / 2)) / (this.player.width / 2);
        this.ball.dx = hitOffset * 5.5;
        this.ball.dy = -Math.abs(this.ball.dy);
        this.combo = 0; // reset combo on paddle hit
        this.playTone(440, 'square', 0.06);
        this.updateUI();
      } else if (this.ball.y > this.canvas.height) {
        // Lost life
        this.lives--;
        this.combo = 0;
        this.playTone(150, 'sawtooth', 0.25);
        this.updateUI();
        if (this.lives <= 0) {
          this.isGameOver = true;
          this.isRunning = false;
        } else {
          this.resetBall();
        }
      }
    }

    this.ball.x += this.ball.dx;
    this.ball.y += this.ball.dy;

    this.collisionDetection();

    // Update Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.dx;
      p.y += p.dy;
      p.alpha -= p.decay;
      if (p.alpha <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  draw() {
    this.ctx.fillStyle = '#090d16';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Subtle Grid Background
    this.ctx.strokeStyle = 'rgba(30, 41, 59, 0.4)';
    this.ctx.lineWidth = 1;
    for (let x = 0; x < this.canvas.width; x += 20) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, this.canvas.height);
      this.ctx.stroke();
    }
    for (let y = 0; y < this.canvas.height; y += 20) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(this.canvas.width, y);
      this.ctx.stroke();
    }

    // Draw Bricks
    for (let c = 0; c < this.brickColumnCount; c++) {
      for (let r = 0; r < this.brickRowCount; r++) {
        const b = this.bricks[c][r];
        if (b.status === 1) {
          const brickX = c * (this.brickWidth + this.brickPadding) + this.brickOffsetLeft;
          const brickY = r * (this.brickHeight + this.brickPadding) + this.brickOffsetTop;
          b.x = brickX;
          b.y = brickY;
          
          this.ctx.fillStyle = b.color;
          this.ctx.shadowColor = b.color;
          this.ctx.shadowBlur = 8;
          this.ctx.beginPath();
          this.ctx.roundRect(brickX, brickY, this.brickWidth, this.brickHeight, 3);
          this.ctx.fill();
        }
      }
    }
    this.ctx.shadowBlur = 0;

    // Draw Player
    this.ctx.fillStyle = this.player.color;
    this.ctx.shadowColor = '#5eead4';
    this.ctx.shadowBlur = 12;
    this.ctx.beginPath();
    this.ctx.roundRect(this.player.x, this.player.y, this.player.width, this.player.height, 6);
    this.ctx.fill();
    this.ctx.shadowBlur = 0;

    // Draw Ball
    this.ctx.beginPath();
    this.ctx.arc(this.ball.x, this.ball.y, this.ball.radius, 0, Math.PI * 2);
    this.ctx.fillStyle = this.ball.color;
    this.ctx.shadowColor = '#38bdf8';
    this.ctx.shadowBlur = 10;
    this.ctx.fill();
    this.ctx.closePath();
    this.ctx.shadowBlur = 0;

    // Draw Particles
    for (const p of this.particles) {
      this.ctx.save();
      this.ctx.globalAlpha = Math.max(0, p.alpha);
      this.ctx.fillStyle = p.color;
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.restore();
    }

    // Game Over Overlay
    if (this.isGameOver) {
      this.ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

      this.ctx.fillStyle = '#f43f5e';
      this.ctx.font = 'bold 24px monospace';
      this.ctx.textAlign = 'center';
      this.ctx.fillText('SYSTEM OVERLOAD', this.canvas.width / 2, this.canvas.height / 2 - 20);

      this.ctx.fillStyle = '#e2e8f0';
      this.ctx.font = '14px monospace';
      this.ctx.fillText(`Final Score: ${this.score}`, this.canvas.width / 2, this.canvas.height / 2 + 15);
      this.ctx.fillText('Click Restart to Play Again', this.canvas.width / 2, this.canvas.height / 2 + 45);
    }
  }

  loop() {
    if (!this.isRunning) return;
    this.update();
    this.draw();
    requestAnimationFrame(() => this.loop());
  }

  stop() {
    this.isRunning = false;
  }
}

// Global initialization
window.initArcadeModal = function() {
  const modal = document.getElementById('game-modal');
  const openBtns = document.querySelectorAll('.open-game-btn');
  const closeBtns = document.querySelectorAll('.close-game-btn');
  const restartBtn = document.getElementById('game-restart-btn');

  let gameInstance = null;

  openBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (modal) {
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
        if (!gameInstance) {
          gameInstance = new MiniArcadeGame('arcade-canvas');
        }
        gameInstance.start();
      }
    });
  });

  closeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if (modal) {
        modal.classList.add('hidden');
        document.body.style.overflow = '';
        if (gameInstance) {
          gameInstance.stop();
        }
      }
    });
  });

  if (restartBtn) {
    restartBtn.addEventListener('click', () => {
      if (gameInstance) {
        gameInstance.start();
      }
    });
  }

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.add('hidden');
        document.body.style.overflow = '';
        if (gameInstance) gameInstance.stop();
      }
    });
  }
};

document.addEventListener('DOMContentLoaded', () => {
  if (typeof window.initArcadeModal === 'function') {
    window.initArcadeModal();
  }
});
