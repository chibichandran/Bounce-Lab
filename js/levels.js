/**
 * Bounce Lab — Levels Module (Phase 06)
 * Chamber registry, configurable bounce pads, and futuristic pad rendering.
 */
(function (root) {
  "use strict";

  const BounceLab = (root.BounceLab = root.BounceLab || {});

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
        theme: "neon-lab",
        platforms: [],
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
        spawn: { x: 160, y: 520 }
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

    getBouncePads() {
      const level = this.getCurrentLevel();
      return level && Array.isArray(level.bouncePads) ? level.bouncePads : [];
    },

    update(dt) {
      this.elapsedTime += dt;
      const pads = this.getBouncePads();
      for (const pad of pads) {
        if (pad.activation > 0) {
          pad.activation = Math.max(0, pad.activation - dt * 3.4);
        }
      }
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
    }
  };

  BounceLab.PAD_THEMES = PAD_THEMES;
  BounceLab.Levels = Levels;
})(window);
