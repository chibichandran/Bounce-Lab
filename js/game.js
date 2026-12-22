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
      this.hazards = BounceLab.Hazards;
      this.showTutorialPrompts = true;
      this.difficulty = "normal";
      this.reducedShake = false;
      this.reducedEffects = false;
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
      this.player.onBounce = (padType) => this.recordBounce(padType);
      this.player.onLand = () => this.recordLanding();
      this.levelResults = {};
      this.lifetimeStats = { totalPlaytime: 0, totalBounces: 0, totalCollectibles: 0 };
      this.loadProgress();
      this.resetLevel();
      this.resize();
      this.startLoop();
      return true;
    }

    loadProgress() {
      try {
        const raw = root.localStorage.getItem("bounceLabProgress");
        if (!raw) return;
        const data = JSON.parse(raw);
        if (data && typeof data === "object") {
          if (data.levelResults && typeof data.levelResults === "object") {
            this.levelResults = data.levelResults;
          }
          if (data.lifetimeStats && typeof data.lifetimeStats === "object") {
            this.lifetimeStats = {
              totalPlaytime: Number(data.lifetimeStats.totalPlaytime) || 0,
              totalBounces: Number(data.lifetimeStats.totalBounces) || 0,
              totalCollectibles: Number(data.lifetimeStats.totalCollectibles) || 0
            };
          }
        }
      } catch (_err) {
        this.levelResults = {};
        this.lifetimeStats = { totalPlaytime: 0, totalBounces: 0, totalCollectibles: 0 };
      }
    }

    saveProgress() {
      try {
        root.localStorage.setItem(
          "bounceLabProgress",
          JSON.stringify({
            levelResults: this.levelResults,
            lifetimeStats: this.lifetimeStats
          })
        );
      } catch (_err) {
        // Ignore storage errors
      }
    }

    resetProgress() {
      this.levelResults = {};
      this.lifetimeStats = { totalPlaytime: 0, totalBounces: 0, totalCollectibles: 0 };
      try {
        root.localStorage.removeItem("bounceLabProgress");
      } catch (_err) {
        // Ignore storage errors
      }
    }

    formatTime(seconds) {
      const total = Math.max(0, Math.floor(seconds));
      const m = String(Math.floor(total / 60)).padStart(2, "0");
      const s = String(total % 60).padStart(2, "0");
      return `${m}:${s}`;
    }

    getRating(time, score) {
      if (time <= 25 && score >= 350) return "GOLD";
      if (time <= 45 && score >= 280) return "SILVER";
      return "BRONZE";
    }

    recordBounce(padType) {
      if (this.state !== "active" || this.levelComplete) return;
      this.bounceCount += 1;
      this.lifetimeStats.totalBounces += 1;
      const pts = padType === "energy" ? 40 : padType === "power" ? 25 : 15;
      this.score += pts;
      if (padType === "energy") {
        this.triggerShake(6, 0.2);
      } else if (padType === "power") {
        this.triggerShake(3.5, 0.14);
      }
      this.spawnBounceParticles(padType);
      if (BounceLab.Achievements) BounceLab.Achievements.unlock("first_bounce");
      if (BounceLab.Audio) BounceLab.Audio.playBounce(padType);
    }

    triggerShake(intensity, duration) {
      if (this.reducedShake) return;
      this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
      this.shakeTime = Math.max(this.shakeTime, duration);
    }

    spawnBounceParticles(padType) {
      if (this.reducedEffects || this.completionParticles.length >= 140) return;
      const count = padType === "energy" ? 16 : padType === "power" ? 10 : 6;
      const colors =
        padType === "energy"
          ? ["#60a5fa", "#a855f7", "#e879f9"]
          : padType === "power"
            ? ["#22d3ee", "#60a5fa"]
            : ["#93c5fd", "#22d3ee"];
      for (let i = 0; i < count; i += 1) {
        const angle = -Math.PI * (0.15 + Math.random() * 0.7);
        const speed = 80 + Math.random() * 140;
        this.completionParticles.push({
          x: this.player.x + (Math.random() - 0.5) * 24,
          y: this.player.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: 1.8 + Math.random() * 2.2,
          color: colors[i % colors.length],
          life: 0.35 + Math.random() * 0.25,
          maxLife: 0.6
        });
      }
    }

    recordLanding() {
      if (this.state !== "active" || this.levelComplete) return;
      this.landingCount += 1;
      this.score += 10;
      if (this.landingCount >= 5 && BounceLab.Achievements) {
        BounceLab.Achievements.unlock("perfect_landing");
      }
      if (BounceLab.Audio) BounceLab.Audio.playLand();
    }

    resetLevel() {
      const level = this.levels.getCurrentLevel();
      const spawn = (level && level.spawn) || { x: this.logicalWidth * 0.5, y: this.logicalHeight - 96 };
      this.player.setPosition(spawn.x, spawn.y);
      this.player.vx = 0;
      this.player.vy = 0;
      this.player.grounded = true;
      this.levelTimer = 0;
      this.score = 0;
      this.bounceCount = 0;
      this.landingCount = 0;
      this.introTimer = 2.8;
      this.levelComplete = false;
      this.completionParticles = [];
      this.hazardHitFlash = 0;
      this.shakeTime = 0;
      this.shakeIntensity = 0;
      this.trailTimer = 0;
      this.activeCheckpoint = null;
      this.checkpointNoticeTimer = 0;
      this.collectedCount = 0;
      this.achievementNotice = null;
      this.achievementNoticeTimer = 0;
      if (this.hazards && typeof this.hazards.reset === "function") {
        this.hazards.reset();
      }
      if (this.levels && typeof this.levels.resetCollectibles === "function") {
        this.levels.resetCollectibles();
      }
      if (this.levels && typeof this.levels.resetCheckpoints === "function") {
        this.levels.resetCheckpoints();
      }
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

    togglePause() {
      if (this.levelComplete) return;
      if (this.state === "active") {
        this.state = "paused";
        this.player.setActive(false);
      } else if (this.state === "paused") {
        this.state = "active";
        this.player.setActive(true);
      }
      if (typeof this.onPauseChange === "function") {
        this.onPauseChange(this.state === "paused");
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
      if (this.state === "paused") {
        return;
      }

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

      const levelHazards = this.levels.getHazards();
      if (this.hazards && typeof this.hazards.update === "function") {
        this.hazards.update(dt, levelHazards);
      }
      if (this.hazardHitFlash > 0) {
        this.hazardHitFlash = Math.max(0, this.hazardHitFlash - dt * 2.5);
      }
      if (this.checkpointNoticeTimer > 0) {
        this.checkpointNoticeTimer = Math.max(0, this.checkpointNoticeTimer - dt);
      }
      if (this.achievementNoticeTimer > 0) {
        this.achievementNoticeTimer = Math.max(0, this.achievementNoticeTimer - dt);
      }
      if (this.shakeTime > 0) {
        this.shakeTime = Math.max(0, this.shakeTime - dt);
        if (this.shakeTime === 0) this.shakeIntensity = 0;
      }

      if (!this.reducedEffects && this.state === "active" && !this.levelComplete && !this.player.grounded) {
        this.trailTimer += dt;
        if (this.trailTimer >= 0.04 && this.completionParticles.length < 140) {
          this.trailTimer = 0;
          const skin = this.player.getSkin ? this.player.getSkin() : { primary: "#22d3ee", secondary: "#e879f9" };
          this.completionParticles.push({
            x: this.player.x + (Math.random() - 0.5) * 10,
            y: this.player.y - 12,
            vx: (Math.random() - 0.5) * 18,
            vy: 15 + Math.random() * 25,
            radius: 2 + Math.random() * 1.5,
            color: this.player.vy < -600 ? skin.secondary : skin.primary,
            life: 0.28,
            maxLife: 0.28
          });
        }
      }

      this.player.update(dt);

      if (this.state === "active" && !this.levelComplete && this.levels.checkCollectiblePickup) {
        const picked = this.levels.checkCollectiblePickup(this.player);
        for (const item of picked) {
          this.score += item.points || 50;
          this.collectedCount += 1;
          this.lifetimeStats.totalCollectibles += 1;
          if (this.collectedCount >= 3 && BounceLab.Achievements) {
            BounceLab.Achievements.unlock("crystal_hunter");
          }
          if (BounceLab.Audio) BounceLab.Audio.playCollect(item.type);
          const color = item.type === "token" ? "#facc15" : item.type === "core" ? "#c084fc" : "#22d3ee";
          for (let i = 0; i < 10 && this.completionParticles.length < 140; i += 1) {
            const a = (Math.PI * 2 * i) / 10;
            this.completionParticles.push({
              x: item.x,
              y: item.y,
              vx: Math.cos(a) * 90,
              vy: Math.sin(a) * 90,
              radius: 2.2,
              color,
              life: 0.4,
              maxLife: 0.4
            });
          }
        }
      }

      if (
        this.state === "active" &&
        !this.levelComplete &&
        this.levels.checkCheckpointActivation
      ) {
        const cp = this.levels.checkCheckpointActivation(this.player);
        if (cp) {
          this.activeCheckpoint = cp;
          this.checkpointNoticeTimer = 1.8;
          if (BounceLab.Achievements) BounceLab.Achievements.unlock("hazard_survivor");
          if (BounceLab.Audio) BounceLab.Audio.playCheckpoint();
        }
      }

      if (
        this.state === "active" &&
        !this.levelComplete &&
        this.hazards &&
        this.hazards.checkCollision(this.player, levelHazards)
      ) {
        if (BounceLab.Audio) BounceLab.Audio.playHazardHit();
        if (this.activeCheckpoint) {
          this.player.setPosition(this.activeCheckpoint.x, this.activeCheckpoint.y);
          this.player.vx = 0;
          this.player.vy = 0;
          this.player.grounded = true;
          this.hazards.triggered = false;
        } else {
          this.resetLevel();
        }
        this.hazardHitFlash = 0.65;
        return;
      }

      if (
        this.state === "active" &&
        !this.levelComplete &&
        this.levels.checkGoalReached(this.player)
      ) {
        this.levelComplete = true;
        this.player.setActive(false);
        this.player.vx = 0;
        this.player.vy = 0;
        this.score += 250;
        const level = this.levels.getCurrentLevel();
        const levelId = level ? level.id : `level-${this.levels.currentIndex}`;
        const rating = this.getRating(this.levelTimer, this.score);
        const prev = this.levelResults[levelId];
        this.lifetimeStats.totalPlaytime += this.levelTimer;
        this.levelResults[levelId] = {
          score: prev ? Math.max(prev.score || 0, this.score) : this.score,
          time: prev ? Math.min(prev.time || Infinity, this.levelTimer) : this.levelTimer,
          bounces: this.bounceCount,
          landings: this.landingCount,
          rating: prev && prev.rating === "GOLD" ? "GOLD" : rating
        };
        this.saveProgress();
        this.spawnCompletionParticles();
        if (BounceLab.Achievements) {
          if (levelId === "sector-02") BounceLab.Achievements.unlock("reactor_master");
          if (this.levelTimer < 25) BounceLab.Achievements.unlock("speed_runner");
        }
        if (BounceLab.Audio) BounceLab.Audio.playLevelComplete();
        if (typeof this.onLevelComplete === "function") {
          this.onLevelComplete({
            levelName: (level || {}).name || "Calibration Chamber",
            time: this.levelTimer,
            formattedTime: this.formatTime(this.levelTimer),
            score: this.score,
            bounces: this.bounceCount,
            landings: this.landingCount,
            rating,
            hasNextLevel: this.levels.hasNextLevel()
          });
        }
      }

      if (this.completionParticles.length > 0) {
        for (let i = this.completionParticles.length - 1; i >= 0; i -= 1) {
          const p = this.completionParticles[i];
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.life -= dt;
          if (p.life <= 0) {
            this.completionParticles.splice(i, 1);
          }
        }
      }
    }

    spawnCompletionParticles() {
      const level = this.levels.getCurrentLevel();
      const goal = level && level.goal ? level.goal : { x: 1135, y: 260, radius: 34 };
      const cx = goal.x;
      const cy = goal.y - (goal.radius || 34) - 8;
      const colors = ["#22d3ee", "#60a5fa", "#e879f9", "#e8f4ff"];
      for (let i = 0; i < 28; i += 1) {
        const angle = (Math.PI * 2 * i) / 28 + Math.random() * 0.2;
        const speed = 70 + Math.random() * 140;
        this.completionParticles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: 2 + Math.random() * 2.5,
          color: colors[i % colors.length],
          life: 0.7 + Math.random() * 0.5,
          maxLife: 1.2
        });
      }
    }

    render() {
      const ctx = this.ctx;
      const w = this.logicalWidth;
      const h = this.height || this.logicalHeight;

      ctx.save();
      if (this.shakeTime > 0 && this.shakeIntensity > 0) {
        const sx = (Math.random() - 0.5) * 2 * this.shakeIntensity;
        const sy = (Math.random() - 0.5) * 2 * this.shakeIntensity;
        ctx.translate(sx, sy);
      }

      // Render layered futuristic laboratory environment
      const currentLevel = this.levels.getCurrentLevel();
      this.environment.render(ctx, currentLevel ? currentLevel.theme : "neon-lab");

      // Render spawn marker, platforms, interactive bounce pads, and exit portal
      this.levels.renderSpawnMarker(ctx);
      this.levels.renderPlatforms(ctx);
      this.levels.renderBouncePads(ctx);
      this.levels.renderCheckpoints(ctx);
      this.levels.renderCollectibles(ctx);
      this.levels.renderGoalPortal(ctx);

      // Render subtle glowing containment boundaries
      this.renderArenaBounds(ctx);

      // Render active moving hazards (Level 2: Pulse Reactor)
      if (this.hazards && typeof this.hazards.render === "function") {
        this.hazards.render(ctx, this.levels.getHazards());
      }

      // Render contextual tutorial prompts
      if (this.state === "active" && !this.levelComplete && this.showTutorialPrompts) {
        this.levels.renderTutorialPrompts(ctx, this.player);
      }

      // Render subtle skin aura ring and player character
      const skin = this.player.getSkin ? this.player.getSkin() : { primary: "#22d3ee", secondary: "#60a5fa" };
      ctx.save();
      ctx.strokeStyle = skin.primary;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(this.player.x, this.player.y - 36, 30, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      this.player.render(ctx);

      // Active/paused HUD readout inside canvas
      if (this.state === "active" || this.state === "paused") {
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
        ctx.fillStyle = "rgba(34, 211, 238, 0.9)";
        ctx.textAlign = "left";
        ctx.fillText(
          `SCORE ${String(this.score).padStart(4, "0")}   BOUNCES ${this.bounceCount}   LANDINGS ${this.landingCount}`,
          38,
          32
        );

        ctx.fillStyle = "rgba(226, 232, 240, 0.85)";
        ctx.textAlign = "right";
        ctx.fillText(`TIME ${this.formatTime(this.levelTimer)}`, w - 38, 32);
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
          ctx.fillText(level ? level.name.toUpperCase() : "CHAMBER", w * 0.5, 114);

          ctx.font = '500 12px "Cascadia Code", "Consolas", monospace';
          ctx.fillStyle = "#22d3ee";
          ctx.fillText("OBJECTIVE: REACH THE EXIT PORTAL", w * 0.5, 136);
          ctx.restore();
        }

        // Completion burst particles
        for (const p of this.completionParticles) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Brief hazard collision impact flash
        if (this.hazardHitFlash > 0) {
          ctx.save();
          ctx.fillStyle = `rgba(244, 63, 94, ${(this.hazardHitFlash * 0.45).toFixed(2)})`;
          ctx.fillRect(0, 0, w, h);
          ctx.restore();
        }

        if (this.checkpointNoticeTimer > 0) {
          ctx.save();
          ctx.globalAlpha = Math.min(1, this.checkpointNoticeTimer / 0.5);
          ctx.font = '700 13px "Cascadia Code", "Consolas", monospace';
          ctx.fillStyle = "#22d3ee";
          ctx.textAlign = "center";
          ctx.fillText("CHECKPOINT ACTIVATED", w * 0.5, 62);
          ctx.restore();
        }

        if (this.achievementNoticeTimer > 0 && this.achievementNotice) {
          ctx.save();
          ctx.globalAlpha = Math.min(1, this.achievementNoticeTimer / 0.6);
          ctx.fillStyle = "rgba(9, 14, 32, 0.9)";
          ctx.strokeStyle = "#facc15";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(w * 0.5 - 165, 76, 330, 36, 8);
          ctx.fill();
          ctx.stroke();
          ctx.font = '700 12px "Cascadia Code", "Consolas", monospace';
          ctx.fillStyle = "#facc15";
          ctx.textAlign = "center";
          ctx.fillText(`${this.achievementNotice.icon} UNLOCKED: ${this.achievementNotice.title.toUpperCase()}`, w * 0.5, 99);
          ctx.restore();
        }
      }
      ctx.restore();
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
