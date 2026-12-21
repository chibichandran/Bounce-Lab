/**
 * Bounce Lab — Player Character & Sprite System (Phase 03)
 * Futuristic energy-powered laboratory droid ("VOLT-09") with a modular
 * Canvas 2D sprite renderer, consistent proportions, and state-driven animations.
 */
(function (root) {
  "use strict";

  const BounceLab = (root.BounceLab = root.BounceLab || {});

  const ANIMATION_STATES = Object.freeze({
    IDLE: "idle",
    JUMP: "jump",
    FALL: "fall",
    BOUNCE: "bounce"
  });

  class Player {
    constructor(config = {}) {
      // Position represents the bottom-center anchor on the chamber floor
      this.x = config.x ?? 640;
      this.y = config.y ?? 624;

      // Consistent logical bounding dimensions
      this.width = config.width ?? 54;
      this.height = config.height ?? 74;
      this.scale = config.scale ?? 1;
      this.facing = config.facing ?? 1; // 1 = right, -1 = left

      // Prepared physics properties (used in Phase 04)
      this.vx = 0;
      this.vy = 0;
      this.grounded = true;
      this.active = false;

      // Animation state machine
      this.animState = ANIMATION_STATES.IDLE;
      this.elapsedTime = 0;
      this.stateTime = 0;
      this.blinkTimer = 0;
      this.isBlinking = false;

      // Procedural pose parameters
      this.pose = {
        bobY: 0,
        squashX: 1,
        squashY: 1,
        tilt: 0,
        armOffsetY: 0,
        thrusterIntensity: 0.65,
        corePulse: 0.5
      };

      // Ambient energy motes emitted by the character
      this.energyMotes = this.createEnergyMotes(8);
    }

    init() {
      this.active = true;
      this.animState = ANIMATION_STATES.IDLE;
      this.elapsedTime = 0;
      this.stateTime = 0;
      return true;
    }

    setPosition(x, y) {
      this.x = x;
      this.y = y;
    }

    setAnimationState(nextState) {
      if (!Object.values(ANIMATION_STATES).includes(nextState)) return;
      if (this.animState !== nextState) {
        this.animState = nextState;
        this.stateTime = 0;
      }
    }

    createEnergyMotes(count) {
      const motes = [];
      for (let i = 0; i < count; i += 1) {
        motes.push({
          angle: (Math.PI * 2 * i) / count,
          radius: 26 + (i % 3) * 6,
          speed: 0.9 + (i % 2) * 0.45,
          size: 1.5 + (i % 3) * 0.6,
          yOffset: -24 - (i % 4) * 8
        });
      }
      return motes;
    }

    update(dt) {
      this.elapsedTime += dt;
      this.stateTime += dt;

      // Natural visor blink cycle
      this.blinkTimer += dt;
      if (!this.isBlinking && this.blinkTimer > 3.6) {
        this.isBlinking = true;
        this.blinkTimer = 0;
      } else if (this.isBlinking && this.blinkTimer > 0.14) {
        this.isBlinking = false;
        this.blinkTimer = 0;
      }

      // Update orbiting energy motes
      for (const mote of this.energyMotes) {
        mote.angle += mote.speed * dt;
      }

      this.updatePose();
    }

    updatePose() {
      const t = this.elapsedTime;

      switch (this.animState) {
        case ANIMATION_STATES.JUMP: {
          this.pose.bobY = -4;
          this.pose.squashX = 0.92;
          this.pose.squashY = 1.09;
          this.pose.tilt = 0.04 * this.facing;
          this.pose.armOffsetY = -5;
          this.pose.thrusterIntensity = 1.0;
          this.pose.corePulse = 0.85 + Math.sin(t * 10) * 0.15;
          break;
        }
        case ANIMATION_STATES.FALL: {
          this.pose.bobY = 0;
          this.pose.squashX = 0.95;
          this.pose.squashY = 1.05;
          this.pose.tilt = -0.04 * this.facing;
          this.pose.armOffsetY = -8;
          this.pose.thrusterIntensity = 0.35;
          this.pose.corePulse = 0.5 + Math.sin(t * 6) * 0.15;
          break;
        }
        case ANIMATION_STATES.BOUNCE: {
          const spring = Math.sin(Math.min(this.stateTime * 14, Math.PI));
          this.pose.bobY = 2 * spring;
          this.pose.squashX = 1 + 0.16 * spring;
          this.pose.squashY = 1 - 0.14 * spring;
          this.pose.tilt = 0;
          this.pose.armOffsetY = 4 * spring;
          this.pose.thrusterIntensity = 1.0;
          this.pose.corePulse = 1.0;
          break;
        }
        case ANIMATION_STATES.IDLE:
        default: {
          this.pose.bobY = Math.sin(t * 2.6) * 3.5;
          this.pose.squashX = 1 + Math.sin(t * 2.6) * 0.015;
          this.pose.squashY = 1 - Math.sin(t * 2.6) * 0.015;
          this.pose.tilt = Math.sin(t * 1.3) * 0.018;
          this.pose.armOffsetY = Math.sin(t * 2.6 - 0.6) * 2.5;
          this.pose.thrusterIntensity = 0.6 + Math.sin(t * 8) * 0.18;
          this.pose.corePulse = 0.55 + Math.sin(t * 3.4) * 0.25;
          break;
        }
      }
    }

    render(ctx) {
      if (!ctx) return;

      ctx.save();
      // Ground shadow & thruster glow on the chamber floor
      this.drawFloorShadow(ctx);

      // Anchor at bottom-center, apply facing, scale, squash-and-stretch, and idle bob
      ctx.translate(this.x, this.y + this.pose.bobY);
      ctx.scale(this.facing * this.scale * this.pose.squashX, this.scale * this.pose.squashY);
      ctx.rotate(this.pose.tilt);

      this.drawEnergyAura(ctx);
      this.drawThrusterJets(ctx);
      this.drawBackArm(ctx);
      this.drawLowerChassis(ctx);
      this.drawTorsoAndCore(ctx);
      this.drawHeadAndVisor(ctx);
      this.drawFrontArm(ctx);

      ctx.restore();
    }

    drawFloorShadow(ctx) {
      const hoverLift = Math.max(0, -this.pose.bobY);
      const shadowRadiusX = (26 - hoverLift * 0.6) * this.scale;
      const shadowAlpha = Math.max(0.18, 0.42 - hoverLift * 0.02);

      ctx.save();
      ctx.translate(this.x, this.y + 2);
      ctx.scale(1, 0.28);

      const shadowGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, shadowRadiusX);
      shadowGrad.addColorStop(0, `rgba(34, 211, 238, ${shadowAlpha * 0.7})`);
      shadowGrad.addColorStop(0.55, `rgba(4, 8, 21, ${shadowAlpha})`);
      shadowGrad.addColorStop(1, "rgba(0, 0, 0, 0)");

      ctx.fillStyle = shadowGrad;
      ctx.beginPath();
      ctx.arc(0, 0, shadowRadiusX, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    drawEnergyAura(ctx) {
      ctx.save();
      for (const mote of this.energyMotes) {
        const mx = Math.cos(mote.angle) * mote.radius;
        const my = mote.yOffset + Math.sin(mote.angle * 2) * 3;
        const alpha = 0.35 + 0.35 * Math.sin(mote.angle + this.elapsedTime * 2);

        ctx.fillStyle = `rgba(34, 211, 238, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(mx, my, mote.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    drawThrusterJets(ctx) {
      const power = this.pose.thrusterIntensity;
      const jetHeight = 10 + power * 10;

      ctx.save();
      for (const offsetX of [-9, 9]) {
        const grad = ctx.createLinearGradient(offsetX, -12, offsetX, -12 + jetHeight);
        grad.addColorStop(0, "rgba(224, 242, 254, 0.95)");
        grad.addColorStop(0.35, `rgba(34, 211, 238, ${0.75 * power})`);
        grad.addColorStop(1, "rgba(168, 85, 247, 0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(offsetX - 5, -12);
        ctx.lineTo(offsetX + 5, -12);
        ctx.lineTo(offsetX, -12 + jetHeight);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    drawLowerChassis(ctx) {
      ctx.save();
      // Magnetic repulsor boots / base
      for (const offsetX of [-9, 9]) {
        ctx.fillStyle = "#0f172a";
        ctx.strokeStyle = "rgba(56, 189, 248, 0.65)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(offsetX - 6.5, -20, 13, 9, 4);
        ctx.fill();
        ctx.stroke();

        // Glowing thruster nozzle ring
        ctx.fillStyle = "#22d3ee";
        ctx.fillRect(offsetX - 4, -12.5, 8, 2);
      }

      // Pelvis / waist joint
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(-12, -26, 24, 8, 3);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    drawTorsoAndCore(ctx) {
      ctx.save();

      // Main armored torso
      const torsoGrad = ctx.createLinearGradient(-18, -50, 18, -24);
      torsoGrad.addColorStop(0, "#1e293b");
      torsoGrad.addColorStop(0.55, "#0f172a");
      torsoGrad.addColorStop(1, "#090d1a");

      ctx.fillStyle = torsoGrad;
      ctx.strokeStyle = "rgba(56, 189, 248, 0.72)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-17, -49, 34, 25, 8);
      ctx.fill();
      ctx.stroke();

      // Subtle shoulder trim
      ctx.fillStyle = "rgba(34, 211, 238, 0.25)";
      ctx.fillRect(-13, -47, 26, 2.5);

      // Central energy core glow
      const coreY = -36.5;
      const pulse = this.pose.corePulse;
      const glowRadius = 11 + pulse * 5;
      const coreGlow = ctx.createRadialGradient(0, coreY, 1, 0, coreY, glowRadius);
      coreGlow.addColorStop(0, "rgba(224, 242, 254, 0.95)");
      coreGlow.addColorStop(0.35, `rgba(34, 211, 238, ${0.75 * pulse})`);
      coreGlow.addColorStop(0.75, `rgba(168, 85, 247, ${0.35 * pulse})`);
      coreGlow.addColorStop(1, "rgba(0, 0, 0, 0)");

      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(0, coreY, glowRadius, 0, Math.PI * 2);
      ctx.fill();

      // Core containment ring
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, coreY, 6.2, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "#e0f2fe";
      ctx.beginPath();
      ctx.arc(0, coreY, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    drawHeadAndVisor(ctx) {
      ctx.save();

      // Neck connector
      ctx.fillStyle = "#334155";
      ctx.fillRect(-5, -53, 10, 5);

      // Antenna crest
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -73);
      ctx.lineTo(0, -80);
      ctx.stroke();

      ctx.fillStyle = "#22d3ee";
      ctx.beginPath();
      ctx.arc(0, -81.5, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Helmet shell
      const headGrad = ctx.createLinearGradient(-15, -74, 15, -52);
      headGrad.addColorStop(0, "#334155");
      headGrad.addColorStop(0.5, "#1e293b");
      headGrad.addColorStop(1, "#0f172a");

      ctx.fillStyle = headGrad;
      ctx.strokeStyle = "rgba(56, 189, 248, 0.8)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-15, -73, 30, 21, 9);
      ctx.fill();
      ctx.stroke();

      // Dark glass visor
      ctx.fillStyle = "#040814";
      ctx.strokeStyle = "rgba(168, 85, 247, 0.45)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(-11, -69, 22, 12, 5);
      ctx.fill();
      ctx.stroke();

      // Glowing LED eyes
      const eyeHeight = this.isBlinking ? 1.2 : 4.5;
      const eyeY = this.isBlinking ? -63.5 : -65.2;
      ctx.fillStyle = "#22d3ee";
      ctx.shadowColor = "rgba(34, 211, 238, 0.9)";
      ctx.shadowBlur = 8;

      ctx.beginPath();
      ctx.roundRect(-7, eyeY, 4.5, eyeHeight, 2);
      ctx.roundRect(2.5, eyeY, 4.5, eyeHeight, 2);
      ctx.fill();

      ctx.restore();
    }

    drawBackArm(ctx) {
      this.drawStabilizerArm(ctx, 18, -45 + this.pose.armOffsetY, 0.82);
    }

    drawFrontArm(ctx) {
      this.drawStabilizerArm(ctx, -22, -44 + this.pose.armOffsetY * 0.9, 1);
    }

    drawStabilizerArm(ctx, x, y, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "rgba(56, 189, 248, 0.65)";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.roundRect(x, y, 7, 17, 3.5);
      ctx.fill();
      ctx.stroke();

      // Energy emitter tip
      ctx.fillStyle = "#22d3ee";
      ctx.beginPath();
      ctx.arc(x + 3.5, y + 14, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  BounceLab.ANIMATION_STATES = ANIMATION_STATES;
  BounceLab.Player = Player;
})(window);
