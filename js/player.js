/**
 * Bounce Lab — Player Character, Movement & Controls (Phase 03 + Phase 04)
 * Futuristic energy-powered laboratory droid ("VOLT-09") with responsive
 * platformer controls, smooth acceleration/deceleration, and state-driven animations.
 */
(function (root) {
  "use strict";

  const BounceLab = (root.BounceLab = root.BounceLab || {});

  const ANIMATION_STATES = Object.freeze({
    IDLE: "idle",
    RUN: "run",
    JUMP: "jump",
    FALL: "fall",
    BOUNCE: "bounce"
  });

  class InputController {
    constructor() {
      this.keys = {
        left: false,
        right: false,
        jump: false
      };
      this.jumpPressed = false;
      this.boundKeyDown = this.onKeyDown.bind(this);
      this.boundKeyUp = this.onKeyUp.bind(this);
      this.boundBlur = this.reset.bind(this);
      this.attached = false;
    }

    attach() {
      if (this.attached) return;
      window.addEventListener("keydown", this.boundKeyDown);
      window.addEventListener("keyup", this.boundKeyUp);
      window.addEventListener("blur", this.boundBlur);
      this.attached = true;
    }

    detach() {
      if (!this.attached) return;
      window.removeEventListener("keydown", this.boundKeyDown);
      window.removeEventListener("keyup", this.boundKeyUp);
      window.removeEventListener("blur", this.boundBlur);
      this.attached = false;
    }

    reset() {
      this.keys.left = false;
      this.keys.right = false;
      this.keys.jump = false;
      this.jumpPressed = false;
    }

    onKeyDown(event) {
      const code = event.code;
      if (code === "ArrowLeft" || code === "KeyA") {
        this.keys.left = true;
      } else if (code === "ArrowRight" || code === "KeyD") {
        this.keys.right = true;
      } else if (code === "Space" || code === "ArrowUp" || code === "KeyW") {
        if (!this.keys.jump) {
          this.jumpPressed = true;
        }
        this.keys.jump = true;
        if (BounceLab.instance && BounceLab.instance.state === "active") {
          event.preventDefault();
        }
      }
    }

    onKeyUp(event) {
      const code = event.code;
      if (code === "ArrowLeft" || code === "KeyA") {
        this.keys.left = false;
      } else if (code === "ArrowRight" || code === "KeyD") {
        this.keys.right = false;
      } else if (code === "Space" || code === "ArrowUp" || code === "KeyW") {
        this.keys.jump = false;
      }
    }

    consumeJumpPress() {
      const pressed = this.jumpPressed;
      this.jumpPressed = false;
      return pressed;
    }
  }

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

      // World boundaries
      this.bounds = {
        minX: config.minX ?? 24,
        maxX: config.maxX ?? 1256,
        groundY: config.groundY ?? 624
      };

      // Movement & jump tuning
      this.vx = 0;
      this.vy = 0;
      this.maxSpeed = config.maxSpeed ?? 360;
      this.groundAccel = config.groundAccel ?? 2400;
      this.groundDecel = config.groundDecel ?? 2200;
      this.airAccel = config.airAccel ?? 1650;
      this.airDecel = config.airDecel ?? 650;
      this.gravity = config.gravity ?? 1650;
      this.jumpVelocity = config.jumpVelocity ?? -640;

      this.grounded = true;
      this.active = false;
      this.input = new InputController();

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
      this.active = false;
      this.animState = ANIMATION_STATES.IDLE;
      this.elapsedTime = 0;
      this.stateTime = 0;
      this.input.attach();
      return true;
    }

    setActive(isActive) {
      this.active = Boolean(isActive);
      if (!this.active) {
        this.input.reset();
      }
    }

    setPosition(x, y) {
      this.x = x;
      this.y = y;
    }

    setBounds(minX, maxX, groundY) {
      this.bounds.minX = minX;
      this.bounds.maxX = maxX;
      this.bounds.groundY = groundY;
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

      if (this.active) {
        this.updateMovement(dt);
      }

      this.syncAnimationState();

      // Update orbiting energy motes
      for (const mote of this.energyMotes) {
        mote.angle += mote.speed * dt;
      }

      this.updatePose();
    }

    updateMovement(dt) {
      const moveDir = (this.input.keys.right ? 1 : 0) - (this.input.keys.left ? 1 : 0);
      const accel = this.grounded ? this.groundAccel : this.airAccel;
      const decel = this.grounded ? this.groundDecel : this.airDecel;

      if (moveDir !== 0) {
        this.facing = moveDir;
        // Extra responsiveness when reversing direction
        const reversing = this.vx !== 0 && Math.sign(this.vx) !== moveDir;
        const stepAccel = reversing ? accel * 1.65 : accel;
        this.vx += moveDir * stepAccel * dt;
        this.vx = Math.max(-this.maxSpeed, Math.min(this.maxSpeed, this.vx));
      } else {
        // Smooth deceleration to a clean stop
        const decelAmount = decel * dt;
        if (Math.abs(this.vx) <= decelAmount) {
          this.vx = 0;
        } else {
          this.vx -= Math.sign(this.vx) * decelAmount;
        }
      }

      // Jump trigger when grounded
      if (this.input.consumeJumpPress() && this.grounded) {
        this.vy = this.jumpVelocity;
        this.grounded = false;
      }

      // Apply gravity while airborne
      if (!this.grounded) {
        this.vy += this.gravity * dt;
      }

      // Integrate position
      this.x += this.vx * dt;
      this.y += this.vy * dt;

      // Clamp to horizontal chamber boundaries
      const halfW = (this.width * this.scale) * 0.5;
      const minBound = this.bounds.minX + halfW;
      const maxBound = this.bounds.maxX - halfW;

      if (this.x < minBound) {
        this.x = minBound;
        this.vx = 0;
      } else if (this.x > maxBound) {
        this.x = maxBound;
        this.vx = 0;
      }

      // Ground plane contact
      if (this.y >= this.bounds.groundY) {
        this.y = this.bounds.groundY;
        this.vy = 0;
        this.grounded = true;
      }
    }

    syncAnimationState() {
      if (!this.grounded) {
        if (this.vy < 0) {
          this.setAnimationState(ANIMATION_STATES.JUMP);
        } else {
          this.setAnimationState(ANIMATION_STATES.FALL);
        }
        return;
      }

      if (Math.abs(this.vx) >= 12) {
        this.setAnimationState(ANIMATION_STATES.RUN);
      } else {
        this.setAnimationState(ANIMATION_STATES.IDLE);
      }
    }

    updatePose() {
      const t = this.elapsedTime;
      const speedRatio = Math.min(1, Math.abs(this.vx) / this.maxSpeed);

      switch (this.animState) {
        case ANIMATION_STATES.RUN: {
          this.pose.bobY = Math.sin(t * 14) * 2.5 - 2;
          this.pose.squashX = 1 + Math.sin(t * 14) * 0.03;
          this.pose.squashY = 1 - Math.sin(t * 14) * 0.03;
          this.pose.tilt = 0.09 * speedRatio;
          this.pose.armOffsetY = Math.sin(t * 14 + Math.PI * 0.5) * 4.5;
          this.pose.thrusterIntensity = 0.85 + Math.sin(t * 18) * 0.15;
          this.pose.corePulse = 0.75 + Math.sin(t * 8) * 0.2;
          break;
        }
        case ANIMATION_STATES.JUMP: {
          this.pose.bobY = -4;
          this.pose.squashX = 0.92;
          this.pose.squashY = 1.09;
          this.pose.tilt = 0.04;
          this.pose.armOffsetY = -5;
          this.pose.thrusterIntensity = 1.0;
          this.pose.corePulse = 0.85 + Math.sin(t * 10) * 0.15;
          break;
        }
        case ANIMATION_STATES.FALL: {
          this.pose.bobY = 0;
          this.pose.squashX = 0.95;
          this.pose.squashY = 1.05;
          this.pose.tilt = -0.04;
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
      const groundY = this.bounds.groundY;
      const heightAboveGround = Math.max(0, groundY - this.y);
      const hoverLift = Math.max(0, -this.pose.bobY) + heightAboveGround * 0.18;
      const shadowRadiusX = Math.max(10, (26 - hoverLift * 0.45) * this.scale);
      const shadowAlpha = Math.max(0.1, 0.42 - hoverLift * 0.008);

      ctx.save();
      ctx.translate(this.x, groundY + 2);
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
      for (const offsetX of [-9, 9]) {
        ctx.fillStyle = "#0f172a";
        ctx.strokeStyle = "rgba(56, 189, 248, 0.65)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(offsetX - 6.5, -20, 13, 9, 4);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#22d3ee";
        ctx.fillRect(offsetX - 4, -12.5, 8, 2);
      }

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

      ctx.fillStyle = "rgba(34, 211, 238, 0.25)";
      ctx.fillRect(-13, -47, 26, 2.5);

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

      ctx.fillStyle = "#334155";
      ctx.fillRect(-5, -53, 10, 5);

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

      ctx.fillStyle = "#040814";
      ctx.strokeStyle = "rgba(168, 85, 247, 0.45)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(-11, -69, 22, 12, 5);
      ctx.fill();
      ctx.stroke();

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

      ctx.fillStyle = "#22d3ee";
      ctx.beginPath();
      ctx.arc(x + 3.5, y + 14, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  BounceLab.ANIMATION_STATES = ANIMATION_STATES;
  BounceLab.InputController = InputController;
  BounceLab.Player = Player;
})(window);
