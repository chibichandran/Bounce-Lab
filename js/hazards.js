/**
 * Bounce Lab — Hazards Module (Phase 12)
 * Implements Plasma Orbs, Laser Barriers, Rotating Energy Hazards,
 * and Energy Pulse Zones for Level 2: Pulse Reactor.
 */
(function (root) {
  "use strict";

  const BounceLab = (root.BounceLab = root.BounceLab || {});

  function distToSegmentSq(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return (px - x1) * (px - x1) + (py - y1) * (py - y1);
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    const projX = x1 + t * dx;
    const projY = y1 + t * dy;
    return (px - projX) * (px - projX) + (py - projY) * (py - projY);
  }

  const Hazards = {
    elapsedTime: 0,
    triggered: false,

    reset() {
      this.elapsedTime = 0;
      this.triggered = false;
    },

    update(dt, hazards) {
      this.elapsedTime += dt;
      if (!Array.isArray(hazards)) return;

      for (const h of hazards) {
        if (h.type === "plasma-orb") {
          const speed = h.speed ?? 1.6;
          const phase = h.phase ?? 0;
          const t = 0.5 + 0.5 * Math.sin(this.elapsedTime * speed + phase);
          h.x = h.startX + (h.endX - h.startX) * t;
          h.y = h.startY + (h.endY - h.startY) * t;
        } else if (h.type === "laser-barrier") {
          const cycle = (this.elapsedTime + (h.offset ?? 0)) % (h.period ?? 3.6);
          const warnAt = h.warnStart ?? 1.6;
          const activeAt = h.activeStart ?? 2.3;
          if (cycle >= activeAt) {
            h.state = "active";
          } else if (cycle >= warnAt) {
            h.state = "warning";
          } else {
            h.state = "idle";
          }
        } else if (h.type === "rotating-hazard") {
          h.angle = (h.baseAngle ?? 0) + this.elapsedTime * (h.speed ?? 1.0);
        } else if (h.type === "energy-pulse") {
          const cycle = (this.elapsedTime + (h.offset ?? 0)) % (h.period ?? 4.0);
          const warnAt = h.warnStart ?? 2.0;
          const activeAt = h.activeStart ?? 2.8;
          if (cycle >= activeAt) {
            h.state = "active";
            const p = Math.min(1, (cycle - activeAt) / Math.max(0.2, (h.period ?? 4.0) - activeAt));
            h.currentRadius = (h.maxRadius ?? 68) * (0.4 + 0.6 * Math.sin(p * Math.PI));
          } else if (cycle >= warnAt) {
            h.state = "warning";
            h.currentRadius = (h.maxRadius ?? 68) * 0.25;
          } else {
            h.state = "idle";
            h.currentRadius = 0;
          }
        }
      }
    },

    checkCollision(player, hazards) {
      if (!player || this.triggered || !Array.isArray(hazards) || hazards.length === 0) {
        return null;
      }

      const scale = player.scale || 1;
      const px = player.x;
      const py = player.y - (player.height * scale) * 0.5;
      const pRadius = Math.min(player.width, player.height) * scale * 0.32;

      for (const h of hazards) {
        if (h.type === "plasma-orb") {
          const r = (h.radius ?? 14) + pRadius;
          if (Math.hypot(px - h.x, py - h.y) <= r) {
            this.triggered = true;
            return h;
          }
        } else if (h.type === "laser-barrier" && h.state === "active") {
          const distSq = distToSegmentSq(px, py, h.x1, h.y1, h.x2, h.y2);
          const hitR = (h.thickness ?? 6) * 0.5 + pRadius;
          if (distSq <= hitR * hitR) {
            this.triggered = true;
            return h;
          }
        } else if (h.type === "rotating-hazard") {
          const len = h.length ?? 95;
          const x2 = h.cx + Math.cos(h.angle) * len;
          const y2 = h.cy + Math.sin(h.angle) * len;
          const distSq = distToSegmentSq(px, py, h.cx, h.cy, x2, y2);
          const hitR = (h.thickness ?? 8) * 0.5 + pRadius;
          if (distSq <= hitR * hitR) {
            this.triggered = true;
            return h;
          }
        } else if (h.type === "energy-pulse" && h.state === "active") {
          const r = (h.currentRadius ?? 0) + pRadius * 0.65;
          if (Math.hypot(px - h.x, py - h.y) <= r) {
            this.triggered = true;
            return h;
          }
        }
      }

      return null;
    },

    render(ctx, hazards) {
      if (!ctx || !Array.isArray(hazards) || hazards.length === 0) return;

      for (const h of hazards) {
        if (h.type === "plasma-orb") {
          this.drawPlasmaOrb(ctx, h);
        } else if (h.type === "laser-barrier") {
          this.drawLaserBarrier(ctx, h);
        } else if (h.type === "rotating-hazard") {
          this.drawRotatingHazard(ctx, h);
        } else if (h.type === "energy-pulse") {
          this.drawEnergyPulse(ctx, h);
        }
      }
    },

    drawPlasmaOrb(ctx, h) {
      const r = h.radius ?? 14;
      const pulse = 0.7 + 0.3 * Math.sin(this.elapsedTime * 8);

      ctx.save();
      // Subtle track line
      ctx.strokeStyle = "rgba(244, 63, 94, 0.22)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.moveTo(h.startX, h.startY);
      ctx.lineTo(h.endX, h.endY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Outer energy glow
      const glow = ctx.createRadialGradient(h.x, h.y, r * 0.2, h.x, h.y, r * 2.1);
      glow.addColorStop(0, "rgba(255, 241, 242, 0.95)");
      glow.addColorStop(0.35, `rgba(244, 63, 94, ${(0.85 * pulse).toFixed(2)})`);
      glow.addColorStop(1, "rgba(244, 63, 94, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(h.x, h.y, r * 2.1, 0, Math.PI * 2);
      ctx.fill();

      // Core orb
      ctx.fillStyle = "#ffe4e6";
      ctx.beginPath();
      ctx.arc(h.x, h.y, r * 0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },

    drawLaserBarrier(ctx, h) {
      ctx.save();
      // Emitter nodes
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#f43f5e";
      ctx.lineWidth = 1.5;
      for (const [ex, ey] of [[h.x1, h.y1], [h.x2, h.y2]]) {
        ctx.beginPath();
        ctx.arc(ex, ey, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      if (h.state === "warning") {
        const blink = 0.35 + 0.55 * Math.abs(Math.sin(this.elapsedTime * 16));
        ctx.strokeStyle = `rgba(251, 146, 60, ${blink.toFixed(2)})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(h.x1, h.y1);
        ctx.lineTo(h.x2, h.y2);
        ctx.stroke();
      } else if (h.state === "active") {
        ctx.strokeStyle = "rgba(244, 63, 94, 0.45)";
        ctx.lineWidth = (h.thickness ?? 6) * 2.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(h.x1, h.y1);
        ctx.lineTo(h.x2, h.y2);
        ctx.stroke();

        ctx.strokeStyle = "#ffe4e6";
        ctx.lineWidth = (h.thickness ?? 6) * 0.7;
        ctx.beginPath();
        ctx.moveTo(h.x1, h.y1);
        ctx.lineTo(h.x2, h.y2);
        ctx.stroke();
      }
      ctx.restore();
    },

    drawRotatingHazard(ctx, h) {
      const len = h.length ?? 95;
      const x2 = h.cx + Math.cos(h.angle) * len;
      const y2 = h.cy + Math.sin(h.angle) * len;

      ctx.save();
      // Anchor pivot
      ctx.fillStyle = "#1e1b4b";
      ctx.strokeStyle = "#a855f7";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(h.cx, h.cy, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Glowing energy arm
      ctx.strokeStyle = "rgba(244, 63, 94, 0.4)";
      ctx.lineWidth = (h.thickness ?? 8) * 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(h.cx, h.cy);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      ctx.strokeStyle = "#fda4af";
      ctx.lineWidth = (h.thickness ?? 8) * 0.65;
      ctx.beginPath();
      ctx.moveTo(h.cx, h.cy);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      // Tip orb
      ctx.fillStyle = "#ffe4e6";
      ctx.beginPath();
      ctx.arc(x2, y2, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },

    drawEnergyPulse(ctx, h) {
      ctx.save();
      if (h.state === "warning") {
        const blink = 0.3 + 0.5 * Math.abs(Math.sin(this.elapsedTime * 12));
        ctx.strokeStyle = `rgba(251, 146, 60, ${blink.toFixed(2)})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.maxRadius ?? 68, 0, Math.PI * 2);
        ctx.stroke();
      } else if (h.state === "active") {
        const r = h.currentRadius ?? 0;
        const grad = ctx.createRadialGradient(h.x, h.y, r * 0.1, h.x, h.y, r);
        grad.addColorStop(0, "rgba(244, 63, 94, 0.12)");
        grad.addColorStop(0.75, "rgba(244, 63, 94, 0.38)");
        grad.addColorStop(1, "rgba(251, 113, 133, 0.78)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(h.x, h.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#fda4af";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();
    }
  };

  BounceLab.Hazards = Hazards;
})(window);
