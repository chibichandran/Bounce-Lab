/**
 * Bounce Lab — Core Game Module (Phase 01 Foundation)
 * Manages the HTML5 Canvas, responsive rendering, ambient futuristic lab scene,
 * and main animation loop.
 */
(function (root) {
  "use strict";

  const BounceLab = (root.BounceLab = root.BounceLab || {});

  class Game {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.logicalWidth = 1280;
      this.logicalHeight = 720;

      this.state = "loading"; // "loading" | "ready" | "active"
      this.rafId = null;
      this.lastTimestamp = 0;
      this.elapsedTime = 0;

      // Core subsystem references
      this.physics = BounceLab.Physics;
      this.levels = BounceLab.Levels;
      this.player = new BounceLab.Player();

      // Ambient lab particles for visual depth
      this.particles = this.createParticles(44);
    }

    createParticles(count) {
      const palette = [
        "rgba(34, 211, 238, 0.55)",
        "rgba(59, 130, 246, 0.5)",
        "rgba(168, 85, 247, 0.5)"
      ];
      const list = [];
      for (let i = 0; i < count; i += 1) {
        list.push({
          x: Math.random() * this.logicalWidth,
          y: Math.random() * this.logicalHeight,
          radius: 1.2 + Math.random() * 2.4,
          speedY: -8 - Math.random() * 18,
          driftX: (Math.random() - 0.5) * 10,
          color: palette[i % palette.length],
          phase: Math.random() * Math.PI * 2
        });
      }
      return list;
    }

    init() {
      if (!this.ctx) {
        throw new Error("Could not initialize 2D rendering context.");
      }

      this.physics.init();
      this.levels.init();
      this.player.init();
      this.resize();
      this.startLoop();
      return true;
    }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.logicalWidth * dpr);
      this.canvas.height = Math.round(this.logicalHeight * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    setState(nextState) {
      this.state = nextState;
    }

    startLoop() {
      if (this.rafId !== null) return;
      this.lastTimestamp = performance.now();
      const tick = (now) => {
        const dt = Math.min((now - this.lastTimestamp) / 1000, 0.05);
        this.lastTimestamp = now;
        this.update(dt);
        this.render();
        this.rafId = window.requestAnimationFrame(tick);
      };
      this.rafId = window.requestAnimationFrame(tick);
    }

    update(dt) {
      this.elapsedTime += dt;

      this.physics.step(dt);
      this.player.update(dt);

      for (const p of this.particles) {
        p.y += p.speedY * dt;
        p.x += Math.sin(this.elapsedTime * 0.6 + p.phase) * p.driftX * dt;
        if (p.y < -12) {
          p.y = this.logicalHeight + 12;
          p.x = Math.random() * this.logicalWidth;
        }
      }
    }

    render() {
      const ctx = this.ctx;
      const w = this.logicalWidth;
      const h = this.logicalHeight;

      // 1. Deep laboratory background gradient
      const bgGrad = ctx.createLinearGradient(0, 0, w, h);
      bgGrad.addColorStop(0, "#050916");
      bgGrad.addColorStop(0.5, "#080f26");
      bgGrad.addColorStop(1, "#0b0720");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // 2. Ambient radial lighting blooms
      this.drawGlow(ctx, w * 0.22, h * 0.28, 360, "rgba(59, 130, 246, 0.14)");
      this.drawGlow(ctx, w * 0.78, h * 0.32, 340, "rgba(168, 85, 247, 0.13)");
      this.drawGlow(ctx, w * 0.5, h * 0.85, 420, "rgba(34, 211, 238, 0.12)");

      // 3. Blueprint laboratory grid
      this.drawGrid(ctx, w, h);

      // 4. Perspective floor deck line
      this.drawChamberFloor(ctx, w, h);

      // 5. Floating ambient particles
      this.drawParticles(ctx);

      // 6. Central calibration ring (subtle futuristic focal point)
      this.drawCalibrationCore(ctx, w * 0.5, h * 0.44);

      // 7. Reserved player render hook
      this.player.render(ctx);

      // 8. Active-stage minimal readout inside canvas
      if (this.state === "active") {
        const level = this.levels.getCurrentLevel();
        ctx.save();
        ctx.font = '600 13px "Cascadia Code", "Consolas", monospace';
        ctx.fillStyle = "rgba(34, 211, 238, 0.78)";
        ctx.textAlign = "center";
        ctx.fillText(
          `${level ? level.name.toUpperCase() : "CHAMBER"}  //  FOUNDATION READY FOR PHASE 02`,
          w * 0.5,
          h - 38
        );
        ctx.restore();
      }
    }

    drawGlow(ctx, x, y, radius, color) {
      const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
      grad.addColorStop(0, color);
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }

    drawGrid(ctx, w, h) {
      const step = 64;
      ctx.save();
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(34, 211, 238, 0.065)";

      ctx.beginPath();
      for (let x = 0; x <= w; x += step) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, h);
      }
      for (let y = 0; y <= h; y += step) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(w, y + 0.5);
      }
      ctx.stroke();
      ctx.restore();
    }

    drawChamberFloor(ctx, w, h) {
      const floorY = h - 96;
      ctx.save();

      // Subtle glowing horizon line
      const lineGrad = ctx.createLinearGradient(0, floorY, w, floorY);
      lineGrad.addColorStop(0, "rgba(34, 211, 238, 0)");
      lineGrad.addColorStop(0.25, "rgba(34, 211, 238, 0.55)");
      lineGrad.addColorStop(0.5, "rgba(168, 85, 247, 0.7)");
      lineGrad.addColorStop(0.75, "rgba(59, 130, 246, 0.55)");
      lineGrad.addColorStop(1, "rgba(59, 130, 246, 0)");

      ctx.strokeStyle = lineGrad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, floorY);
      ctx.lineTo(w, floorY);
      ctx.stroke();

      // Lower deck tint
      const deckGrad = ctx.createLinearGradient(0, floorY, 0, h);
      deckGrad.addColorStop(0, "rgba(34, 211, 238, 0.09)");
      deckGrad.addColorStop(1, "rgba(5, 8, 20, 0.92)");
      ctx.fillStyle = deckGrad;
      ctx.fillRect(0, floorY, w, h - floorY);

      ctx.restore();
    }

    drawParticles(ctx) {
      ctx.save();
      for (const p of this.particles) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }
      ctx.restore();
    }

    drawCalibrationCore(ctx, cx, cy) {
      const pulse = Math.sin(this.elapsedTime * 1.6) * 6;
      const angle = this.elapsedTime * 0.35;

      ctx.save();
      ctx.translate(cx, cy);

      // Outer dashed ring
      ctx.rotate(angle);
      ctx.strokeStyle = "rgba(34, 211, 238, 0.22)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([14, 10]);
      ctx.beginPath();
      ctx.arc(0, 0, 150 + pulse * 0.5, 0, Math.PI * 2);
      ctx.stroke();

      // Inner counter-rotating ring
      ctx.rotate(-angle * 2.1);
      ctx.strokeStyle = "rgba(168, 85, 247, 0.28)";
      ctx.lineWidth = 2;
      ctx.setLineDash([42, 22]);
      ctx.beginPath();
      ctx.arc(0, 0, 112 - pulse * 0.3, 0, Math.PI * 2);
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.restore();
    }
  }

  BounceLab.Game = Game;
})(window);
