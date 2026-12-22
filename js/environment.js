/**
 * Bounce Lab — Environment Module (Phase 02)
 * Renders the futuristic science laboratory backdrop, architectural structures,
 * glowing containment pods, holographic panels, and ambient particles.
 */
(function (root) {
  "use strict";

  const BounceLab = (root.BounceLab = root.BounceLab || {});

  class Environment {
    constructor(width = 1280, height = 720) {
      this.width = width;
      this.height = height;
      this.elapsedTime = 0;

      this.particles = this.createParticles(56);
      this.podBubbles = this.createPodBubbles(24);
    }

    createParticles(count) {
      const palette = [
        "rgba(34, 211, 238, 0.55)",
        "rgba(59, 130, 246, 0.5)",
        "rgba(168, 85, 247, 0.48)"
      ];
      const list = [];
      for (let i = 0; i < count; i += 1) {
        list.push({
          x: Math.random() * this.width,
          y: Math.random() * (this.height - 96),
          radius: 1 + Math.random() * 2.2,
          speedY: -7 - Math.random() * 16,
          driftX: (Math.random() - 0.5) * 12,
          color: palette[i % palette.length],
          phase: Math.random() * Math.PI * 2
        });
      }
      return list;
    }

    createPodBubbles(count) {
      const list = [];
      for (let i = 0; i < count; i += 1) {
        list.push({
          podIndex: i % 2, // 0 = left pod, 1 = right pod
          offsetX: (Math.random() - 0.5) * 26,
          yRatio: Math.random(),
          radius: 1.4 + Math.random() * 2.6,
          speed: 0.08 + Math.random() * 0.12
        });
      }
      return list;
    }

    update(dt) {
      this.elapsedTime += dt;

      for (const p of this.particles) {
        p.y += p.speedY * dt;
        p.x += Math.sin(this.elapsedTime * 0.65 + p.phase) * p.driftX * dt;
        if (p.y < -12) {
          p.y = this.height - 96;
          p.x = Math.random() * this.width;
        }
      }

      for (const b of this.podBubbles) {
        b.yRatio -= b.speed * dt;
        if (b.yRatio < 0) {
          b.yRatio = 1;
          b.offsetX = (Math.random() - 0.5) * 26;
        }
      }
    }

    render(ctx, theme = "neon-lab") {
      if (theme === "pulse-reactor") {
        this.renderPulseReactor(ctx);
        return;
      }

      const w = this.width;
      const h = this.height;
      const floorY = h - 96;

      this.drawBackdrop(ctx, w, h);
      this.drawWallPanels(ctx, w, floorY);
      this.drawGrid(ctx, w, floorY);
      this.drawOverheadGantry(ctx, w);
      this.drawContainmentPod(ctx, 96, 150, 56, floorY - 170, "rgba(34, 211, 238, 0.85)", 0);
      this.drawContainmentPod(ctx, w - 152, 150, 56, floorY - 170, "rgba(168, 85, 247, 0.85)", 1);
      this.drawHolographicPanels(ctx, w, floorY);
      this.drawCalibrationCore(ctx, w * 0.5, h * 0.44);
      this.drawChamberFloor(ctx, w, h, floorY);
      this.drawParticles(ctx);
      this.drawAmbientScanline(ctx, w, floorY);
    }

    drawBackdrop(ctx, w, h) {
      const bgGrad = ctx.createLinearGradient(0, 0, w, h);
      bgGrad.addColorStop(0, "#040815");
      bgGrad.addColorStop(0.5, "#070e24");
      bgGrad.addColorStop(1, "#0c0722");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      this.drawGlow(ctx, w * 0.16, h * 0.28, 380, "rgba(34, 211, 238, 0.11)");
      this.drawGlow(ctx, w * 0.84, h * 0.3, 380, "rgba(168, 85, 247, 0.12)");
      this.drawGlow(ctx, w * 0.5, h * 0.44, 320, "rgba(59, 130, 246, 0.1)");
    }

    drawGlow(ctx, x, y, radius, color) {
      const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
      grad.addColorStop(0, color);
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }

    drawWallPanels(ctx, w, floorY) {
      ctx.save();
      const panelCount = 5;
      const panelWidth = w / panelCount;

      for (let i = 0; i < panelCount; i += 1) {
        const x = i * panelWidth;
        ctx.fillStyle = i % 2 === 0 ? "rgba(12, 20, 46, 0.26)" : "rgba(8, 14, 34, 0.22)";
        ctx.fillRect(x + 6, 78, panelWidth - 12, floorY - 86);

        ctx.strokeStyle = "rgba(56, 189, 248, 0.08)";
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 6.5, 78.5, panelWidth - 13, floorY - 87);
      }
      ctx.restore();
    }

    drawGrid(ctx, w, floorY) {
      const step = 64;
      ctx.save();
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(34, 211, 238, 0.05)";

      ctx.beginPath();
      for (let x = 0; x <= w; x += step) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, floorY);
      }
      for (let y = 0; y <= floorY; y += step) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(w, y + 0.5);
      }
      ctx.stroke();
      ctx.restore();
    }

    drawOverheadGantry(ctx, w) {
      ctx.save();
      ctx.fillStyle = "rgba(7, 12, 28, 0.9)";
      ctx.fillRect(0, 0, w, 54);

      // Angled structural trusses
      ctx.strokeStyle = "rgba(56, 189, 248, 0.22)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let x = 0; x < w; x += 128) {
        ctx.moveTo(x, 54);
        ctx.lineTo(x + 64, 16);
        ctx.lineTo(x + 128, 54);
      }
      ctx.stroke();

      // Ceiling neon light strips
      const lightPositions = [w * 0.24, w * 0.5, w * 0.76];
      for (const lx of lightPositions) {
        const stripGrad = ctx.createLinearGradient(lx - 70, 52, lx + 70, 52);
        stripGrad.addColorStop(0, "rgba(34, 211, 238, 0)");
        stripGrad.addColorStop(0.5, "rgba(34, 211, 238, 0.75)");
        stripGrad.addColorStop(1, "rgba(34, 211, 238, 0)");
        ctx.fillStyle = stripGrad;
        ctx.fillRect(lx - 70, 51, 140, 3);

        // Soft downward light cone
        const coneGrad = ctx.createLinearGradient(lx, 54, lx, 260);
        coneGrad.addColorStop(0, "rgba(34, 211, 238, 0.08)");
        coneGrad.addColorStop(1, "rgba(34, 211, 238, 0)");
        ctx.fillStyle = coneGrad;
        ctx.beginPath();
        ctx.moveTo(lx - 48, 54);
        ctx.lineTo(lx + 48, 54);
        ctx.lineTo(lx + 110, 260);
        ctx.lineTo(lx - 110, 260);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    drawContainmentPod(ctx, x, y, width, height, accentColor, podIndex) {
      ctx.save();

      // Outer housing frame
      ctx.fillStyle = "rgba(8, 14, 34, 0.78)";
      ctx.strokeStyle = "rgba(142, 164, 200, 0.22)";
      ctx.lineWidth = 1.5;
      ctx.fillRect(x, y, width, height);
      ctx.strokeRect(x + 0.5, y + 0.5, width - 1, height - 1);

      // Inner glowing energy column
      const pulse = 0.65 + Math.sin(this.elapsedTime * 2 + podIndex * Math.PI) * 0.15;
      const innerGrad = ctx.createLinearGradient(x, y, x + width, y);
      innerGrad.addColorStop(0, "rgba(0, 0, 0, 0)");
      innerGrad.addColorStop(0.5, accentColor);
      innerGrad.addColorStop(1, "rgba(0, 0, 0, 0)");

      ctx.globalAlpha = 0.22 * pulse;
      ctx.fillStyle = innerGrad;
      ctx.fillRect(x + 6, y + 18, width - 12, height - 36);
      ctx.globalAlpha = 1;

      // Rising micro-bubbles inside pod
      for (const b of this.podBubbles) {
        if (b.podIndex !== podIndex) continue;
        const bx = x + width * 0.5 + b.offsetX;
        const by = y + 22 + b.yRatio * (height - 44);
        ctx.beginPath();
        ctx.arc(bx, by, b.radius, 0, Math.PI * 2);
        ctx.fillStyle = accentColor;
        ctx.globalAlpha = 0.45;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Top & bottom metallic caps
      ctx.fillStyle = "#101b3d";
      ctx.fillRect(x - 4, y - 8, width + 8, 16);
      ctx.fillRect(x - 4, y + height - 8, width + 8, 16);
      ctx.strokeStyle = accentColor;
      ctx.globalAlpha = 0.45;
      ctx.strokeRect(x - 3.5, y - 7.5, width + 7, 15);
      ctx.strokeRect(x - 3.5, y + height - 7.5, width + 7, 15);

      ctx.restore();
    }

    drawHolographicPanels(ctx, w, floorY) {
      this.drawTelemetryPanel(ctx, 210, floorY - 210, 148, 84, "rgba(34, 211, 238, 0.35)");
      this.drawTelemetryPanel(ctx, w - 358, floorY - 210, 148, 84, "rgba(168, 85, 247, 0.35)");
    }

    drawTelemetryPanel(ctx, x, y, width, height, borderColor) {
      ctx.save();
      ctx.fillStyle = "rgba(8, 16, 40, 0.45)";
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 1;
      ctx.fillRect(x, y, width, height);
      ctx.strokeRect(x + 0.5, y + 0.5, width - 1, height - 1);

      // Animated equalizer / diagnostic bars
      const barCount = 10;
      const barGap = 4;
      const barW = (width - 24 - barGap * (barCount - 1)) / barCount;
      for (let i = 0; i < barCount; i += 1) {
        const wave = 0.35 + 0.55 * Math.abs(Math.sin(this.elapsedTime * 2.2 + i * 0.65));
        const barH = (height - 30) * wave;
        ctx.fillStyle = i % 2 === 0 ? "rgba(34, 211, 238, 0.35)" : "rgba(59, 130, 246, 0.35)";
        ctx.fillRect(x + 12 + i * (barW + barGap), y + height - 12 - barH, barW, barH);
      }
      ctx.restore();
    }

    drawCalibrationCore(ctx, cx, cy) {
      const pulse = Math.sin(this.elapsedTime * 1.6) * 5;
      const angle = this.elapsedTime * 0.3;

      ctx.save();
      ctx.translate(cx, cy);

      ctx.rotate(angle);
      ctx.strokeStyle = "rgba(34, 211, 238, 0.2)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([14, 10]);
      ctx.beginPath();
      ctx.arc(0, 0, 152 + pulse * 0.4, 0, Math.PI * 2);
      ctx.stroke();

      ctx.rotate(-angle * 2.1);
      ctx.strokeStyle = "rgba(168, 85, 247, 0.24)";
      ctx.lineWidth = 2;
      ctx.setLineDash([40, 22]);
      ctx.beginPath();
      ctx.arc(0, 0, 114 - pulse * 0.3, 0, Math.PI * 2);
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.restore();
    }

    drawChamberFloor(ctx, w, h, floorY) {
      ctx.save();

      const lineGrad = ctx.createLinearGradient(0, floorY, w, floorY);
      lineGrad.addColorStop(0, "rgba(34, 211, 238, 0)");
      lineGrad.addColorStop(0.2, "rgba(34, 211, 238, 0.6)");
      lineGrad.addColorStop(0.5, "rgba(168, 85, 247, 0.72)");
      lineGrad.addColorStop(0.8, "rgba(59, 130, 246, 0.6)");
      lineGrad.addColorStop(1, "rgba(59, 130, 246, 0)");

      ctx.strokeStyle = lineGrad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, floorY);
      ctx.lineTo(w, floorY);
      ctx.stroke();

      const deckGrad = ctx.createLinearGradient(0, floorY, 0, h);
      deckGrad.addColorStop(0, "rgba(34, 211, 238, 0.1)");
      deckGrad.addColorStop(1, "rgba(4, 7, 18, 0.96)");
      ctx.fillStyle = deckGrad;
      ctx.fillRect(0, floorY, w, h - floorY);

      // Subtle floor perspective lines
      ctx.strokeStyle = "rgba(56, 189, 248, 0.1)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 1; i < 12; i += 1) {
        const topX = (w / 12) * i;
        const bottomX = w * 0.5 + (topX - w * 0.5) * 1.35;
        ctx.moveTo(topX, floorY);
        ctx.lineTo(bottomX, h);
      }
      ctx.stroke();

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

    drawAmbientScanline(ctx, w, floorY) {
      const scanY = ((this.elapsedTime * 36) % (floorY - 60)) + 54;
      const grad = ctx.createLinearGradient(0, scanY - 12, 0, scanY + 12);
      grad.addColorStop(0, "rgba(34, 211, 238, 0)");
      grad.addColorStop(0.5, "rgba(34, 211, 238, 0.045)");
      grad.addColorStop(1, "rgba(34, 211, 238, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, scanY - 12, w, 24);
    }

    renderPulseReactor(ctx) {
      const w = this.width;
      const h = this.height;
      const floorY = h - 96;
      const cx = w * 0.5;
      const cy = floorY * 0.48;
      const pulse = 0.5 + 0.5 * Math.sin(this.elapsedTime * 3.2);

      // Deep navy & dark purple reactor backdrop
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#040614");
      bg.addColorStop(0.55, "#0b0b28");
      bg.addColorStop(1, "#13092b");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle perspective grid
      ctx.save();
      ctx.strokeStyle = "rgba(168, 85, 247, 0.06)";
      ctx.lineWidth = 1;
      for (let x = 0; x <= w; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, floorY);
        ctx.stroke();
      }
      for (let y = 0; y <= floorY; y += 64) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      ctx.restore();

      // Animated horizontal energy pipelines
      ctx.save();
      for (const py of [130, 320, 480]) {
        ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
        ctx.fillRect(0, py - 6, w, 12);
        const flowX = ((this.elapsedTime * 160 + py * 2) % (w + 180)) - 180;
        const pipeGrad = ctx.createLinearGradient(flowX, 0, flowX + 180, 0);
        pipeGrad.addColorStop(0, "rgba(34, 211, 238, 0)");
        pipeGrad.addColorStop(0.5, "rgba(34, 211, 238, 0.55)");
        pipeGrad.addColorStop(1, "rgba(168, 85, 247, 0)");
        ctx.fillStyle = pipeGrad;
        ctx.fillRect(flowX, py - 2, 180, 4);
      }
      ctx.restore();

      // Central Energy Reactor Core
      ctx.save();
      const coreGlow = ctx.createRadialGradient(cx, cy, 18, cx, cy, 240);
      coreGlow.addColorStop(0, `rgba(34, 211, 238, ${(0.34 + pulse * 0.16).toFixed(2)})`);
      coreGlow.addColorStop(0.45, `rgba(168, 85, 247, ${(0.22 + pulse * 0.12).toFixed(2)})`);
      coreGlow.addColorStop(1, "rgba(11, 11, 40, 0)");
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, 240, 0, Math.PI * 2);
      ctx.fill();

      // Rotating outer reactor rings
      const rings = [
        { r: 155, speed: 0.45, color: "rgba(59, 130, 246, 0.55)", dash: [24, 14], width: 3 },
        { r: 122, speed: -0.75, color: "rgba(168, 85, 247, 0.65)", dash: [16, 10], width: 2.5 },
        { r: 88, speed: 1.15, color: "rgba(34, 211, 238, 0.8)", dash: [12, 8], width: 2.2 }
      ];
      for (const ring of rings) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(this.elapsedTime * ring.speed);
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = ring.width;
        ctx.setLineDash(ring.dash);
        ctx.beginPath();
        ctx.arc(0, 0, ring.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Pulsating inner core orb
      ctx.fillStyle = `rgba(224, 242, 254, ${(0.65 + pulse * 0.3).toFixed(2)})`;
      ctx.shadowColor = "#22d3ee";
      ctx.shadowBlur = 22 + pulse * 14;
      ctx.beginPath();
      ctx.arc(cx, cy, 28 + pulse * 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Subtle animated electrical arcs
      ctx.strokeStyle = `rgba(34, 211, 238, ${(0.35 + pulse * 0.35).toFixed(2)})`;
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 4; i += 1) {
        const a = this.elapsedTime * 1.8 + (Math.PI * 0.5 * i);
        const r1 = 36;
        const r2 = 84;
        const midA = a + Math.sin(this.elapsedTime * 9 + i) * 0.14;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
        ctx.lineTo(cx + Math.cos(midA) * 60, cy + Math.sin(midA) * 60);
        ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
        ctx.stroke();
      }
      ctx.restore();

      // Reactor particles
      for (const p of this.particles) {
        ctx.save();
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Chamber floor deck
      const floorGrad = ctx.createLinearGradient(0, floorY, 0, h);
      floorGrad.addColorStop(0, "#111633");
      floorGrad.addColorStop(1, "#050714");
      ctx.fillStyle = floorGrad;
      ctx.fillRect(0, floorY, w, h - floorY);

      ctx.strokeStyle = "rgba(168, 85, 247, 0.55)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, floorY);
      ctx.lineTo(w, floorY);
      ctx.stroke();
    }
  }

  BounceLab.Environment = Environment;
})(window);
