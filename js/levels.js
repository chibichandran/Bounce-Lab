/**
 * Bounce Lab — Levels Module (Phase 06)
 * Chamber registry, configurable bounce pads, and futuristic pad rendering.
 */
(function (root) {
  "use strict";

  const BounceLab = (root.BounceLab = root.BounceLab || {});

  const PLATFORM_THEMES = {
    standard: {
      top: "#22d3ee",
      bodyTop: "#13203d",
      bodyBottom: "#0a1124",
      glow: "rgba(34, 211, 238,"
    },
    elevated: {
      top: "#60a5fa",
      bodyTop: "#172546",
      bodyBottom: "#0b1329",
      glow: "rgba(59, 130, 246,"
    },
    narrow: {
      top: "#c084fc",
      bodyTop: "#221642",
      bodyBottom: "#0e0a21",
      glow: "rgba(168, 85, 247,"
    }
  };

  const PAD_THEMES = {
    standard: {
      primary: "#22d3ee",
      secondary: "#0891b2",
      glow: "rgba(34, 211, 238,",
      chevrons: 1,
      label: "STD"
    },
    power: {
      primary: "#60a5fa",
      secondary: "#2563eb",
      glow: "rgba(59, 130, 246,",
      chevrons: 2,
      label: "PWR"
    },
    energy: {
      primary: "#e879f9",
      secondary: "#9333ea",
      glow: "rgba(168, 85, 247,",
      chevrons: 3,
      label: "NRG"
    }
  };

  const Levels = {
    currentIndex: 0,
    elapsedTime: 0,
    registry: [
      {
        id: "sector-01",
        name: "Calibration Chamber",
        objective: "Reach the Exit Portal using the three bounce pads.",
        theme: "neon-lab",
        spawn: { x: 100, y: 624 },
        goal: { x: 1135, y: 260, radius: 34, label: "EXIT" },
        tutorialPrompts: [
          { x: 100, y: 558, title: "MOVE", text: "A / D or ← / →", color: "#22d3ee" },
          { x: 205, y: 454, title: "JUMP", text: "SPACE / W / ↑", color: "#60a5fa" },
          { x: 280, y: 552, title: "STANDARD PAD", text: "Normal Bounce", color: "#22d3ee" },
          { x: 640, y: 552, title: "POWER PAD", text: "Stronger Bounce", color: "#60a5fa" },
          { x: 1005, y: 552, title: "ENERGY PAD", text: "High-Energy Bounce", color: "#e879f9" }
        ],
        platforms: [
          { id: "plat-1", type: "standard", x: 110, y: 500, width: 190, height: 18 },
          { id: "plat-2", type: "elevated", x: 380, y: 400, width: 200, height: 18 },
          { id: "plat-3", type: "narrow", x: 690, y: 310, width: 120, height: 16 },
          { id: "plat-4", type: "elevated", x: 880, y: 420, width: 170, height: 18 },
          { id: "plat-5", type: "narrow", x: 520, y: 210, width: 140, height: 16 },
          { id: "plat-exit", type: "standard", x: 1060, y: 260, width: 150, height: 18 }
        ],
        bouncePads: [
          {
            id: "pad-standard",
            type: "standard",
            x: 220,
            y: 608,
            width: 120,
            height: 16,
            activation: 0
          },
          {
            id: "pad-power",
            type: "power",
            x: 580,
            y: 608,
            width: 120,
            height: 16,
            activation: 0
          },
          {
            id: "pad-energy",
            type: "energy",
            x: 940,
            y: 608,
            width: 130,
            height: 16,
            activation: 0
          }
        ],
        collectibles: [
          { id: "c1-1", type: "crystal", x: 205, y: 460, points: 50, collected: false },
          { id: "c1-2", type: "crystal", x: 480, y: 360, points: 50, collected: false },
          { id: "c1-3", type: "core", x: 750, y: 270, points: 100, collected: false },
          { id: "c1-token", type: "token", x: 590, y: 168, points: 250, collected: false }
        ],
        checkpoints: [
          { id: "cp-1", x: 480, y: 400, activated: false }
        ]
      },
      {
        id: "sector-02",
        name: "Pulse Reactor",
        objective: "Ascend the reactor core to reach the Exit Portal.",
        theme: "pulse-reactor",
        spawn: { x: 110, y: 624 },
        goal: { x: 1140, y: 170, radius: 34, label: "EXIT" },
        tutorialPrompts: [],
        platforms: [
          { id: "r-plat-1", type: "standard", x: 50, y: 510, width: 170, height: 18 },
          { id: "r-plat-2", type: "elevated", x: 300, y: 410, width: 160, height: 18 },
          { id: "r-plat-3", type: "narrow", x: 540, y: 315, width: 115, height: 16 },
          { id: "r-plat-4", type: "narrow", x: 740, y: 240, width: 115, height: 16 },
          { id: "r-plat-5", type: "elevated", x: 430, y: 520, width: 160, height: 18 },
          { id: "r-plat-6", type: "elevated", x: 860, y: 390, width: 170, height: 18 },
          {
            id: "r-plat-timed",
            type: "narrow",
            x: 910,
            y: 265,
            width: 115,
            height: 16,
            timed: true,
            period: 5.0,
            activeDuration: 3.1,
            warnDuration: 0.9,
            offset: 0,
            state: "active"
          },
          { id: "r-plat-exit", type: "standard", x: 1065, y: 170, width: 150, height: 18 }
        ],
        bouncePads: [
          {
            id: "r-pad-std",
            type: "standard",
            x: 240,
            y: 608,
            width: 115,
            height: 16,
            activation: 0
          },
          {
            id: "r-pad-pwr",
            type: "power",
            x: 620,
            y: 608,
            width: 120,
            height: 16,
            activation: 0
          },
          {
            id: "r-pad-nrg",
            type: "energy",
            x: 910,
            y: 374,
            width: 110,
            height: 16,
            activation: 0
          }
        ],
        hazards: [
          {
            id: "hz-orb-1",
            type: "plasma-orb",
            startX: 310,
            startY: 575,
            endX: 560,
            endY: 575,
            x: 310,
            y: 575,
            radius: 13,
            speed: 1.5,
            phase: 0
          },
          {
            id: "hz-laser-1",
            type: "laser-barrier",
            x1: 500,
            y1: 210,
            x2: 500,
            y2: 390,
            thickness: 6,
            period: 4.0,
            warnStart: 1.9,
            activeStart: 2.7,
            offset: 0,
            state: "idle"
          },
          {
            id: "hz-rot-1",
            type: "rotating-hazard",
            cx: 640,
            cy: 300,
            length: 78,
            thickness: 7,
            speed: 1.05,
            baseAngle: 0,
            angle: 0
          },
          {
            id: "hz-pulse-1",
            type: "energy-pulse",
            x: 800,
            y: 520,
            maxRadius: 62,
            period: 4.2,
            warnStart: 2.0,
            activeStart: 2.9,
            offset: 0.8,
            state: "idle",
            currentRadius: 0
          }
        ],
        collectibles: [
          { id: "c2-1", type: "crystal", x: 135, y: 470, points: 50, collected: false },
          { id: "c2-2", type: "crystal", x: 380, y: 370, points: 50, collected: false },
          { id: "c2-3", type: "core", x: 597, y: 275, points: 100, collected: false },
          { id: "c2-token", type: "token", x: 797, y: 196, points: 250, collected: false }
        ],
        checkpoints: [
          { id: "cp-2", x: 597, y: 315, activated: false }
        ]
      }
    ],

    init() {
      this.currentIndex = 0;
      this.elapsedTime = 0;
      return true;
    },

    getCurrentLevel() {
      return this.registry[this.currentIndex] || null;
    },

    hasNextLevel() {
      return this.currentIndex + 1 < this.registry.length;
    },

    nextLevel() {
      if (this.hasNextLevel()) {
        this.currentIndex += 1;
        return true;
      }
      return false;
    },

    setLevel(index) {
      if (index >= 0 && index < this.registry.length) {
        this.currentIndex = index;
        return true;
      }
      return false;
    },

    getBouncePads() {
      const level = this.getCurrentLevel();
      return level && Array.isArray(level.bouncePads) ? level.bouncePads : [];
    },

    getPlatforms() {
      const level = this.getCurrentLevel();
      return level && Array.isArray(level.platforms) ? level.platforms : [];
    },

    getHazards() {
      const level = this.getCurrentLevel();
      return level && Array.isArray(level.hazards) ? level.hazards : [];
    },

    getCollectibles() {
      const level = this.getCurrentLevel();
      return level && Array.isArray(level.collectibles) ? level.collectibles : [];
    },

    resetCollectibles() {
      for (const item of this.getCollectibles()) {
        item.collected = false;
      }
    },

    renderCollectibles(ctx) {
      const items = this.getCollectibles();
      if (!ctx || items.length === 0) return;
      for (const item of items) {
        if (item.collected) continue;
        const bob = Math.sin(this.elapsedTime * 3.8 + item.x * 0.03) * 5;
        const y = item.y + bob;
        ctx.save();
        ctx.translate(item.x, y);
        if (item.type === "token") {
          ctx.fillStyle = "rgba(250, 204, 21, 0.25)";
          ctx.beginPath();
          ctx.arc(0, 0, 20, 0, Math.PI * 2);
          ctx.fill();
          ctx.rotate(this.elapsedTime * 1.8);
          ctx.fillStyle = "#facc15";
          ctx.strokeStyle = "#fef9c3";
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let i = 0; i < 6; i += 1) {
            const a = (Math.PI / 3) * i;
            const px = Math.cos(a) * 11;
            const py = Math.sin(a) * 11;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (item.type === "core") {
          ctx.fillStyle = "rgba(168, 85, 247, 0.28)";
          ctx.beginPath();
          ctx.arc(0, 0, 17, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#c084fc";
          ctx.strokeStyle = "#f3e8ff";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.fillStyle = "rgba(34, 211, 238, 0.24)";
          ctx.beginPath();
          ctx.arc(0, 0, 15, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#22d3ee";
          ctx.strokeStyle = "#e0f2fe";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(0, -10);
          ctx.lineTo(7, 0);
          ctx.lineTo(0, 10);
          ctx.lineTo(-7, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }
    },

    checkCollectiblePickup(player) {
      if (!player) return [];
      const items = this.getCollectibles();
      const picked = [];
      const pCenterY = player.y - (player.height * (player.scale || 1)) * 0.5;
      for (const item of items) {
        if (item.collected) continue;
        if (Math.hypot(player.x - item.x, pCenterY - item.y) <= 32) {
          item.collected = true;
          picked.push(item);
        }
      }
      return picked;
    },

    getCheckpoints() {
      const level = this.getCurrentLevel();
      return level && Array.isArray(level.checkpoints) ? level.checkpoints : [];
    },

    resetCheckpoints() {
      for (const cp of this.getCheckpoints()) {
        cp.activated = false;
      }
    },

    renderCheckpoints(ctx) {
      const cps = this.getCheckpoints();
      if (!ctx || cps.length === 0) return;
      const pulse = 0.5 + 0.5 * Math.sin(this.elapsedTime * 4);
      for (const cp of cps) {
        ctx.save();
        const color = cp.activated ? "#22d3ee" : "rgba(148, 163, 184, 0.55)";
        // Vertical pole
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cp.x, cp.y);
        ctx.lineTo(cp.x, cp.y - 42);
        ctx.stroke();

        // Beacon diamond
        ctx.fillStyle = cp.activated
          ? `rgba(34, 211, 238, ${(0.75 + pulse * 0.25).toFixed(2)})`
          : "rgba(148, 163, 184, 0.35)";
        ctx.beginPath();
        ctx.moveTo(cp.x, cp.y - 54);
        ctx.lineTo(cp.x + 8, cp.y - 44);
        ctx.lineTo(cp.x, cp.y - 34);
        ctx.lineTo(cp.x - 8, cp.y - 44);
        ctx.closePath();
        ctx.fill();

        if (cp.activated) {
          ctx.font = '700 8px "Cascadia Code", "Consolas", monospace';
          ctx.fillStyle = "#22d3ee";
          ctx.textAlign = "center";
          ctx.fillText("CP", cp.x, cp.y - 60);
        }
        ctx.restore();
      }
    },

    checkCheckpointActivation(player) {
      if (!player) return null;
      const pCenterY = player.y - (player.height * (player.scale || 1)) * 0.5;
      for (const cp of this.getCheckpoints()) {
        if (cp.activated) continue;
        if (Math.hypot(player.x - cp.x, pCenterY - (cp.y - 24)) <= 36) {
          cp.activated = true;
          return cp;
        }
      }
      return null;
    },

    update(dt) {
      this.elapsedTime += dt;
      const pads = this.getBouncePads();
      for (const pad of pads) {
        if (pad.activation > 0) {
          pad.activation = Math.max(0, pad.activation - dt * 3.4);
        }
      }
      const platforms = this.getPlatforms();
      for (const plat of platforms) {
        if (!plat.timed) continue;
        const period = plat.period ?? 5.0;
        const activeDur = plat.activeDuration ?? 3.1;
        const warnDur = plat.warnDuration ?? 0.9;
        const cycle = (this.elapsedTime + (plat.offset ?? 0)) % period;
        if (cycle < activeDur - warnDur) {
          plat.state = "active";
        } else if (cycle < activeDur) {
          plat.state = "warning";
        } else {
          plat.state = "inactive";
        }
      }
    },

    renderPlatforms(ctx) {
      const platforms = this.getPlatforms();
      if (!ctx || platforms.length === 0) return;

      for (const plat of platforms) {
        this.drawPlatform(ctx, plat);
      }
    },

    drawPlatform(ctx, plat) {
      const theme = PLATFORM_THEMES[plat.type] || PLATFORM_THEMES.standard;
      const pulse = 0.55 + 0.45 * Math.sin(this.elapsedTime * 3 + plat.x * 0.015);

      ctx.save();

      if (plat.timed && plat.state === "inactive") {
        ctx.strokeStyle = "rgba(192, 132, 252, 0.28)";
        ctx.lineWidth = 1.4;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.roundRect(plat.x, plat.y, plat.width, plat.height, 5);
        ctx.stroke();
        ctx.restore();
        return;
      }

      if (plat.timed && plat.state === "warning") {
        ctx.globalAlpha = 0.45 + 0.45 * Math.abs(Math.sin(this.elapsedTime * 12));
      }

      // Subtle underside ambient glow
      const underGlow = ctx.createLinearGradient(0, plat.y + plat.height, 0, plat.y + plat.height + 22);
      underGlow.addColorStop(0, `${theme.glow} ${(0.18 + pulse * 0.1).toFixed(2)})`);
      underGlow.addColorStop(1, `${theme.glow} 0)`);
      ctx.fillStyle = underGlow;
      ctx.fillRect(plat.x + 8, plat.y + plat.height, plat.width - 16, 22);

      // Metallic deck body
      const bodyGrad = ctx.createLinearGradient(0, plat.y, 0, plat.y + plat.height);
      bodyGrad.addColorStop(0, theme.bodyTop);
      bodyGrad.addColorStop(1, theme.bodyBottom);

      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = `${theme.glow} 0.45)`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(plat.x, plat.y, plat.width, plat.height, 5);
      ctx.fill();
      ctx.stroke();

      // Glowing top neon rail
      ctx.fillStyle = theme.top;
      ctx.shadowColor = theme.top;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.roundRect(plat.x + 3, plat.y + 1, plat.width - 6, 3, 1.5);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Energy nodes on ends
      for (const nodeX of [plat.x + 10, plat.x + plat.width - 10]) {
        ctx.fillStyle = `${theme.glow} ${(0.5 + pulse * 0.4).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(nodeX, plat.y + plat.height * 0.58, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    },

    renderBouncePads(ctx) {
      const pads = this.getBouncePads();
      if (!ctx || pads.length === 0) return;

      for (const pad of pads) {
        this.drawBouncePad(ctx, pad);
      }
    },

    drawBouncePad(ctx, pad) {
      const theme = PAD_THEMES[pad.type] || PAD_THEMES.standard;
      const pulse = 0.55 + 0.45 * Math.sin(this.elapsedTime * 4 + pad.x * 0.02);
      const act = pad.activation || 0;
      const compressY = act * 4;
      const drawY = pad.y + compressY;
      const drawH = Math.max(10, pad.height - compressY);

      ctx.save();

      // Ambient upward glow aura
      const auraGrad = ctx.createLinearGradient(0, drawY - 34 - act * 18, 0, drawY + drawH);
      auraGrad.addColorStop(0, `${theme.glow} 0)`);
      auraGrad.addColorStop(1, `${theme.glow} ${(0.22 + pulse * 0.14 + act * 0.35).toFixed(2)})`);
      ctx.fillStyle = auraGrad;
      ctx.fillRect(pad.x - 8, drawY - 34 - act * 18, pad.width + 16, 34 + act * 18 + drawH);

      // Metallic lab housing base
      ctx.fillStyle = "#0b1224";
      ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(pad.x, drawY, pad.width, drawH, 6);
      ctx.fill();
      ctx.stroke();

      // Glowing top energy surface
      ctx.fillStyle = theme.primary;
      ctx.shadowColor = theme.primary;
      ctx.shadowBlur = 10 + act * 14;
      ctx.beginPath();
      ctx.roundRect(pad.x + 6, drawY + 2, pad.width - 12, 4.5, 2.5);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Inner pulsing core strip
      ctx.fillStyle = `${theme.glow} ${(0.45 + pulse * 0.35).toFixed(2)})`;
      ctx.fillRect(pad.x + 16, drawY + drawH - 5, pad.width - 32, 2.2);

      // Floating upward chevron indicators
      const centerX = pad.x + pad.width * 0.5;
      for (let i = 0; i < theme.chevrons; i += 1) {
        const floatOffset = ((this.elapsedTime * 18 + i * 7) % 18);
        const cy = drawY - 6 - floatOffset;
        const alpha = Math.max(0, 1 - floatOffset / 18) * (0.6 + act * 0.4);

        ctx.strokeStyle = `${theme.glow} ${alpha.toFixed(2)})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(centerX - 7, cy + 4);
        ctx.lineTo(centerX, cy);
        ctx.lineTo(centerX + 7, cy + 4);
        ctx.stroke();
      }

      // Subtle pad type tag
      ctx.font = '600 9px "Cascadia Code", "Consolas", monospace';
      ctx.fillStyle = "rgba(226, 232, 240, 0.55)";
      ctx.textAlign = "center";
      ctx.fillText(theme.label, centerX, drawY + drawH + 11);

      ctx.restore();
    },

    renderSpawnMarker(ctx) {
      const level = this.getCurrentLevel();
      if (!ctx || !level || !level.spawn) return;
      const { x, y } = level.spawn;
      const pulse = 0.55 + 0.45 * Math.sin(this.elapsedTime * 3);

      ctx.save();
      ctx.fillStyle = `rgba(34, 211, 238, ${(0.14 + pulse * 0.1).toFixed(2)})`;
      ctx.strokeStyle = `rgba(34, 211, 238, ${(0.45 + pulse * 0.3).toFixed(2)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(x - 36, y - 5, 72, 6, 3);
      ctx.fill();
      ctx.stroke();

      ctx.font = '700 9px "Cascadia Code", "Consolas", monospace';
      ctx.fillStyle = "rgba(34, 211, 238, 0.78)";
      ctx.textAlign = "center";
      ctx.fillText("START", x, y + 14);
      ctx.restore();
    },

    renderGoalPortal(ctx) {
      const level = this.getCurrentLevel();
      if (!ctx || !level || !level.goal) return;
      const { x, y, radius = 34, label = "EXIT" } = level.goal;
      const centerY = y - radius - 8;
      const pulse = 0.5 + 0.5 * Math.sin(this.elapsedTime * 4);

      ctx.save();

      // Outer radiant aura
      const aura = ctx.createRadialGradient(x, centerY, radius * 0.2, x, centerY, radius * 1.9);
      aura.addColorStop(0, `rgba(34, 211, 238, ${(0.35 + pulse * 0.2).toFixed(2)})`);
      aura.addColorStop(0.55, `rgba(168, 85, 247, ${(0.22 + pulse * 0.12).toFixed(2)})`);
      aura.addColorStop(1, "rgba(168, 85, 247, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(x, centerY, radius * 1.9, 0, Math.PI * 2);
      ctx.fill();

      // Rotating outer ring
      ctx.save();
      ctx.translate(x, centerY);
      ctx.rotate(this.elapsedTime * 1.4);
      ctx.strokeStyle = "#22d3ee";
      ctx.lineWidth = 2.6;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Inner swirling core ring
      ctx.save();
      ctx.translate(x, centerY);
      ctx.rotate(-this.elapsedTime * 2.2);
      ctx.strokeStyle = "#e879f9";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.68, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Core energy disc
      ctx.fillStyle = `rgba(232, 244, 255, ${(0.22 + pulse * 0.18).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(x, centerY, radius * 0.42, 0, Math.PI * 2);
      ctx.fill();

      // Label above portal
      ctx.font = '700 11px "Cascadia Code", "Consolas", monospace';
      ctx.fillStyle = "#e8f4ff";
      ctx.textAlign = "center";
      ctx.fillText(label, x, centerY - radius - 10);

      ctx.restore();
    },

    renderTutorialPrompts(ctx, player) {
      const level = this.getCurrentLevel();
      if (!ctx || !level || !Array.isArray(level.tutorialPrompts)) return;

      for (const prompt of level.tutorialPrompts) {
        const dist = player ? Math.hypot(player.x - prompt.x, player.y - prompt.y) : 999;
        const focus = Math.max(0, Math.min(1, 1 - (dist - 90) / 240));
        const alpha = 0.28 + focus * 0.68;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = '700 10px "Cascadia Code", "Consolas", monospace';
        ctx.textAlign = "center";
        ctx.fillStyle = prompt.color || "#22d3ee";
        ctx.fillText(prompt.title, prompt.x, prompt.y);

        ctx.font = '500 10px "Segoe UI", system-ui, sans-serif';
        ctx.fillStyle = "#e2e8f0";
        ctx.fillText(prompt.text, prompt.x, prompt.y + 13);
        ctx.restore();
      }
    },

    checkGoalReached(player) {
      const level = this.getCurrentLevel();
      if (!player || !level || !level.goal) return false;
      const { x, y, radius = 34 } = level.goal;
      const portalCenterY = y - radius - 8;
      const playerCenterY = player.y - (player.height * (player.scale || 1)) * 0.5;
      return Math.hypot(player.x - x, playerCenterY - portalCenterY) <= radius + 16;
    }
  };

  BounceLab.PAD_THEMES = PAD_THEMES;
  BounceLab.Levels = Levels;
})(window);
