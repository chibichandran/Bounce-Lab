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
      this.player = new BounceLab.Player({
        x: this.logicalWidth * 0.5,
        y: this.logicalHeight - 96
      });
      this.environment = new BounceLab.Environment(this.logicalWidth, this.logicalHeight);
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
      if (this.player && typeof this.player.setActive === "function") {
        this.player.setActive(nextState === "active");
      }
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

      this.environment.update(dt);
      this.levels.update(dt);
      this.physics.step(dt);
      this.player.update(dt);
    }

    render() {
      const ctx = this.ctx;
      const w = this.logicalWidth;
      const h = this.height || this.logicalHeight;

      // Render layered futuristic laboratory environment
      this.environment.render(ctx);

      // Render platforms and interactive bounce pads
      this.levels.renderPlatforms(ctx);
      this.levels.renderBouncePads(ctx);

      // Render player character above pads and background
      this.player.render(ctx);

      // Active-stage minimal readout inside canvas
      if (this.state === "active") {
        const level = this.levels.getCurrentLevel();
        ctx.save();
        ctx.font = '600 13px "Cascadia Code", "Consolas", monospace';
        ctx.fillStyle = "rgba(34, 211, 238, 0.78)";
        ctx.textAlign = "center";
        ctx.fillText(
          `${level ? level.name.toUpperCase() : "CHAMBER"}  //  LABORATORY ENVIRONMENT ACTIVE`,
          w * 0.5,
          h - 38
        );
        ctx.restore();
      }
    }
  }

  BounceLab.Game = Game;
})(window);
