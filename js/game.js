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
      this.resetLevel();
      this.resize();
      this.startLoop();
      return true;
    }

    resetLevel() {
      const level = this.levels.getCurrentLevel();
      const spawn = (level && level.spawn) || { x: this.logicalWidth * 0.5, y: this.logicalHeight - 96 };
      this.player.setPosition(spawn.x, spawn.y);
      this.player.vx = 0;
      this.player.vy = 0;
      this.player.grounded = true;
      this.levelTimer = 0;
      this.introTimer = 2.8;
      this.levelComplete = false;
      if (this.state === "active") {
        this.player.setActive(true);
      }
    }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.logicalWidth * dpr);
      this.canvas.height = Math.round(this.logicalHeight * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    setState(nextState) {
      this.state = nextState;
      if (nextState === "active") {
        this.resetLevel();
      }
      if (this.player && typeof this.player.setActive === "function") {
        this.player.setActive(nextState === "active" && !this.levelComplete);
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

      if (this.state === "active" && !this.levelComplete) {
        this.levelTimer += dt;
        if (this.introTimer > 0) {
          this.introTimer = Math.max(0, this.introTimer - dt);
        }
      }

      this.player.update(dt);

      if (
        this.state === "active" &&
        !this.levelComplete &&
        this.levels.checkGoalReached(this.player)
      ) {
        this.levelComplete = true;
        this.player.setActive(false);
        this.player.vx = 0;
        this.player.vy = 0;
      }
    }

    render() {
      const ctx = this.ctx;
      const w = this.logicalWidth;
      const h = this.height || this.logicalHeight;

      // Render layered futuristic laboratory environment
      this.environment.render(ctx);

      // Render spawn marker, platforms, interactive bounce pads, and exit portal
      this.levels.renderSpawnMarker(ctx);
      this.levels.renderPlatforms(ctx);
      this.levels.renderBouncePads(ctx);
      this.levels.renderGoalPortal(ctx);

      // Render subtle glowing containment boundaries
      this.renderArenaBounds(ctx);

      // Render contextual tutorial prompts
      if (this.state === "active" && !this.levelComplete) {
        this.levels.renderTutorialPrompts(ctx, this.player);
      }

      // Render player character above pads and background
      this.player.render(ctx);

      // Active-stage HUD readout inside canvas
      if (this.state === "active") {
        const level = this.levels.getCurrentLevel();
        ctx.save();
        ctx.font = '600 13px "Cascadia Code", "Consolas", monospace';
        ctx.fillStyle = "rgba(34, 211, 238, 0.85)";
        ctx.textAlign = "center";
        ctx.fillText(
          `${level ? level.name.toUpperCase() : "CHAMBER"}  //  ${level && level.objective ? level.objective.toUpperCase() : "ACTIVE"}`,
          w * 0.5,
          h - 38
        );
        ctx.font = '600 12px "Cascadia Code", "Consolas", monospace';
        ctx.fillStyle = "rgba(226, 232, 240, 0.72)";
        ctx.textAlign = "right";
        ctx.fillText(`TIME ${this.levelTimer.toFixed(1)}s`, w - 38, 32);
        ctx.restore();

        // Brief level introduction banner
        if (this.introTimer > 0) {
          const alpha = Math.min(1, this.introTimer / 0.8);
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = "rgba(5, 8, 20, 0.72)";
          ctx.strokeStyle = "rgba(34, 211, 238, 0.55)";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(w * 0.5 - 220, 82, 440, 68, 12);
          ctx.fill();
          ctx.stroke();

          ctx.font = '700 22px "Segoe UI", system-ui, sans-serif';
          ctx.fillStyle = "#e8f4ff";
          ctx.textAlign = "center";
          ctx.fillText("CALIBRATION CHAMBER", w * 0.5, 114);

          ctx.font = '500 12px "Cascadia Code", "Consolas", monospace';
          ctx.fillStyle = "#22d3ee";
          ctx.fillText("OBJECTIVE: REACH THE EXIT PORTAL", w * 0.5, 136);
          ctx.restore();
        }

        // Level complete overlay
        if (this.levelComplete) {
          ctx.save();
          ctx.fillStyle = "rgba(4, 7, 19, 0.68)";
          ctx.fillRect(0, 0, w, h);

          ctx.fillStyle = "rgba(9, 14, 32, 0.92)";
          ctx.strokeStyle = "rgba(34, 211, 238, 0.75)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(w * 0.5 - 240, h * 0.5 - 92, 480, 184, 16);
          ctx.fill();
          ctx.stroke();

          ctx.font = '700 12px "Cascadia Code", "Consolas", monospace';
          ctx.fillStyle = "#22d3ee";
          ctx.textAlign = "center";
          ctx.fillText("SECTOR 01 COMPLETE", w * 0.5, h * 0.5 - 42);

          ctx.font = '800 28px "Segoe UI", system-ui, sans-serif';
          ctx.fillStyle = "#e8f4ff";
          ctx.fillText("CALIBRATION CHAMBER", w * 0.5, h * 0.5 - 6);

          ctx.font = '600 15px "Cascadia Code", "Consolas", monospace';
          ctx.fillStyle = "#a855f7";
          ctx.fillText(`COMPLETION TIME: ${this.levelTimer.toFixed(2)}s`, w * 0.5, h * 0.5 + 30);

          ctx.font = '500 12px "Cascadia Code", "Consolas", monospace';
          ctx.fillStyle = "rgba(226, 232, 240, 0.75)";
          ctx.fillText("Press R to replay Calibration Chamber", w * 0.5, h * 0.5 + 64);
          ctx.restore();
        }
      }
    }

    renderArenaBounds(ctx) {
      const bounds = this.player ? this.player.bounds : { minX: 24, maxX: 1256, minY: 48, groundY: 624 };
      const pulse = 0.25 + 0.12 * Math.sin(this.elapsedTime * 2.5);

      ctx.save();
      ctx.strokeStyle = `rgba(34, 211, 238, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      // Left & right containment rails
      ctx.moveTo(bounds.minX, bounds.minY);
      ctx.lineTo(bounds.minX, bounds.groundY);
      ctx.moveTo(bounds.maxX, bounds.minY);
      ctx.lineTo(bounds.maxX, bounds.groundY);
      // Top containment rail
      ctx.moveTo(bounds.minX, bounds.minY);
      ctx.lineTo(bounds.maxX, bounds.minY);
      ctx.stroke();
      ctx.restore();
    }
  }

  BounceLab.Game = Game;
})(window);
