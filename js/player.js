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
      this.defaultBindings = {
        left: ["ArrowLeft", "KeyA"],
        right: ["ArrowRight", "KeyD"],
        jump: ["Space", "ArrowUp", "KeyW"]
      };
      this.bindings = { ...this.defaultBindings };
      this.padPrevJump = false;
      this.padPrevPause = false;
      try {
        const saved = root.localStorage.getItem("bounceLabKeybindings");
        if (saved) this.bindings = { ...this.defaultBindings, ...JSON.parse(saved) };
      } catch (_err) {
        // Ignore storage errors
      }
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

    setBinding(action, code) {
      if (!this.bindings[action] || !code) return;
      this.bindings[action] = [code];
      try {
        root.localStorage.setItem("bounceLabKeybindings", JSON.stringify(this.bindings));
      } catch (_err) {
        // Ignore storage errors
      }
    }

    restoreDefaults() {
      this.bindings = {
        left: [...this.defaultBindings.left],
        right: [...this.defaultBindings.right],
        jump: [...this.defaultBindings.jump]
      };
      try {
        root.localStorage.removeItem("bounceLabKeybindings");
      } catch (_err) {
        // Ignore storage errors
      }
    }

    pollGamepad() {
      if (!root.navigator || typeof root.navigator.getGamepads !== "function") return;
      const pads = root.navigator.getGamepads();
      const pad = Array.from(pads || []).find(Boolean);
      if (!pad) return;
      const axisX = pad.axes && pad.axes.length > 0 ? pad.axes[0] : 0;
      const dpadLeft = Boolean(pad.buttons && pad.buttons[14] && pad.buttons[14].pressed);
      const dpadRight = Boolean(pad.buttons && pad.buttons[15] && pad.buttons[15].pressed);
      this.keys.left = dpadLeft || axisX < -0.35 || this.keys.left;
      this.keys.right = dpadRight || axisX > 0.35 || this.keys.right;
      const jumpDown = Boolean(pad.buttons && pad.buttons[0] && pad.buttons[0].pressed);
      if (jumpDown && !this.padPrevJump) {
        this.jumpPressed = true;
      }
      this.padPrevJump = jumpDown;
      const pauseDown = Boolean(pad.buttons && pad.buttons[9] && pad.buttons[9].pressed);
      if (pauseDown && !this.padPrevPause && BounceLab.instance) {
        BounceLab.instance.togglePause();
      }
      this.padPrevPause = pauseDown;
    }

    onKeyDown(event) {
      const code = event.code;
      if (this.bindings.left.includes(code)) {
        this.keys.left = true;
      } else if (this.bindings.right.includes(code)) {
        this.keys.right = true;
      } else if (this.bindings.jump.includes(code)) {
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
      if (this.bindings.left.includes(code)) {
        this.keys.left = false;
      } else if (this.bindings.right.includes(code)) {
        this.keys.right = false;
      } else if (this.bindings.jump.includes(code)) {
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
        minY: config.minY ?? 48,
        groundY: config.groundY ?? 624
      };

      // Movement & jump tuning (reads from BounceLab.Physics when available)
      const phys = BounceLab.Physics ? BounceLab.Physics.constants : {};
      this.vx = 0;
      this.vy = 0;
      this.maxSpeed = config.maxSpeed ?? 360;
      this.groundAccel = config.groundAccel ?? 2400;
      this.groundDecel = config.groundDecel ?? 2200;
      this.airAccel = config.airAccel ?? 1650;
      this.airDecel = config.airDecel ?? 650;
      this.jumpVelocity = config.jumpVelocity ?? phys.jumpVelocity ?? -670;
      this.coyoteDuration = phys.coyoteTime ?? 0.09;
      this.jumpBufferDuration = phys.jumpBufferTime ?? 0.1;

      this.grounded = true;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.skinId = "neon-blue";
      try {
        const savedSkin = root.localStorage.getItem("bounceLabPlayerSkin");
        if (savedSkin) this.skinId = savedSkin;
      } catch (_err) {
        // Ignore storage errors
      }
      this.active = false;
      this.input = new InputController();

      // Animation state machine
      this.animState = ANIMATION_STATES.IDLE;
      this.elapsedTime = 0;
      this.stateTime = 0;
      this.blinkTimer = 0;
      this.isBlinking = false;

      // Procedural pose & squash-and-stretch impulse
      this.squashImpulseX = 0;
      this.squashImpulseY = 0;
      this.pose = {
        bobY: 0,
        squashX: 1,
        squashY: 1,
        tilt: 0,
        armOffsetY: 0,
        thrusterIntensity: 0.65,
        corePulse: 0.5
      };

      // Ambient energy motes & jump/landing burst effects
      this.energyMotes = this.createEnergyMotes(8);
      this.burstParticles = [];
      this.shockwaves = [];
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

    setSkin(skinId) {
      if (!BounceLab.PLAYER_SKINS || !BounceLab.PLAYER_SKINS[skinId]) return;
      this.skinId = skinId;
      try {
        root.localStorage.setItem("bounceLabPlayerSkin", skinId);
      } catch (_err) {
        // Ignore storage errors
      }
    }

    getSkin() {
      const skins = BounceLab.PLAYER_SKINS || {};
      return skins[this.skinId] || { id: "neon-blue", name: "Neon Blue", primary: "#22d3ee", secondary: "#60a5fa" };
    }

    setPosition(x, y) {
      this.x = x;
      this.y = y;
    }

    setBounds(minX, maxX, groundY, minY) {
      this.bounds.minX = minX;
      this.bounds.maxX = maxX;
      this.bounds.groundY = groundY;
      if (typeof minY === "number") {
        this.bounds.minY = minY;
      }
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
        if (this.input && typeof this.input.pollGamepad === "function") {
          this.input.pollGamepad();
        }
        this.updateMovement(dt);
      }

      this.syncAnimationState();

      // Update orbiting energy motes & transient burst effects
      for (const mote of this.energyMotes) {
        mote.angle += mote.speed * dt;
      }
      this.updateEffects(dt);

      // Decay squash-and-stretch impulses smoothly
      const decay = Math.exp(-12 * dt);
      this.squashImpulseX *= decay;
      this.squashImpulseY *= decay;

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

      // Jump buffering & coyote time for responsive, single-jump control
      if (this.input.consumeJumpPress()) {
        this.jumpBufferTimer = this.jumpBufferDuration;
      } else {
        this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
      }

      if (this.grounded) {
        this.coyoteTimer = this.coyoteDuration;
      } else {
        this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
      }

      if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
        this.vy = this.jumpVelocity;
        this.grounded = false;
        this.coyoteTimer = 0;
        this.jumpBufferTimer = 0;
        this.triggerTakeoffEffect();
      }

      // Sub-stepped physics integration for frame-rate independent stability
      const safeDt = Math.min(dt, 0.05);
      const maxSubStep = 1 / 120;
      const steps = Math.max(1, Math.ceil(safeDt / maxSubStep));
      const subDt = safeDt / steps;

      const bouncePads = BounceLab.Levels ? BounceLab.Levels.getBouncePads() : [];
      const platforms = BounceLab.Levels ? BounceLab.Levels.getPlatforms() : [];
      this.lastBoundsHit = { hitLeft: false, hitRight: false, hitTop: false };

      for (let i = 0; i < steps; i += 1) {
        if (BounceLab.Physics && typeof BounceLab.Physics.applyGravity === "function") {
          BounceLab.Physics.applyGravity(this, subDt);
        }

        const prevX = this.x;
        const prevY = this.y;
        this.x += this.vx * subDt;
        this.y += this.vy * subDt;

        this.grounded = false;

        if (BounceLab.Physics && typeof BounceLab.Physics.resolveBouncePads === "function") {
          const { bounced, pad } = BounceLab.Physics.resolveBouncePads(this, prevY, bouncePads);
          if (bounced && pad) {
            this.coyoteTimer = 0;
            this.jumpBufferTimer = 0;
            this.triggerBounceEffect(pad.type);
          }
        }

        if (BounceLab.Physics && typeof BounceLab.Physics.resolvePlatforms === "function") {
          const { landed, impactSpeed } = BounceLab.Physics.resolvePlatforms(
            this,
            prevX,
            prevY,
            platforms
          );
          if (landed) {
            this.triggerLandingEffect(impactSpeed);
          }
        }

        if (BounceLab.Physics && typeof BounceLab.Physics.resolveScreenBounds === "function") {
          const hit = BounceLab.Physics.resolveScreenBounds(this, this.bounds);
          if (hit.hitLeft) this.lastBoundsHit.hitLeft = true;
          if (hit.hitRight) this.lastBoundsHit.hitRight = true;
          if (hit.hitTop) this.lastBoundsHit.hitTop = true;
        }

        if (BounceLab.Physics && typeof BounceLab.Physics.resolveGroundCollision === "function") {
          const { landed, impactSpeed } = BounceLab.Physics.resolveGroundCollision(
            this,
            this.bounds.groundY
          );
          if (landed) {
            this.triggerLandingEffect(impactSpeed);
          }
        }
      }
    }

    syncAnimationState() {
      if (!this.grounded) {
        if (this.animState === ANIMATION_STATES.BOUNCE && this.stateTime < 0.16 && this.vy < 0) {
          return;
        }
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

      this.pose.squashX = Math.max(0.75, Math.min(1.3, this.pose.squashX + this.squashImpulseX));
      this.pose.squashY = Math.max(0.75, Math.min(1.3, this.pose.squashY + this.squashImpulseY));
    }

    triggerTakeoffEffect() {
      if (BounceLab.Audio && typeof BounceLab.Audio.playJump === "function") {
        BounceLab.Audio.playJump();
      }
      this.squashImpulseX = -0.14;
      this.squashImpulseY = 0.16;
      this.spawnBurst(this.x, this.y - 4, 7, -1);
      this.shockwaves.push({
        x: this.x,
        y: this.y,
        radius: 6,
        maxRadius: 28,
        alpha: 0.75,
        color: "rgba(34, 211, 238,"
      });
    }

    triggerLandingEffect(impactSpeed) {
      if (typeof this.onLand === "function" && impactSpeed > 60) {
        this.onLand(impactSpeed);
      }
      const intensity = Math.min(1, impactSpeed / 700);
      this.squashImpulseX = 0.18 * intensity;
      this.squashImpulseY = -0.16 * intensity;
      this.spawnBurst(this.x, this.bounds.groundY - 2, 8, 1);
      this.shockwaves.push({
        x: this.x,
        y: this.bounds.groundY,
        radius: 8,
        maxRadius: 34 + intensity * 14,
        alpha: 0.55 + intensity * 0.3,
        color: "rgba(168, 85, 247,"
      });
    }

    triggerBounceEffect(padType) {
      if (typeof this.onBounce === "function") {
        this.onBounce(padType);
      }
      this.setAnimationState(ANIMATION_STATES.BOUNCE);
      const powerScale = padType === "energy" ? 1.35 : padType === "power" ? 1.15 : 1;
      this.squashImpulseX = -0.18 * powerScale;
      this.squashImpulseY = 0.2 * powerScale;

      const color =
        padType === "energy"
          ? "rgba(232, 121, 249,"
          : padType === "power"
            ? "rgba(96, 165, 250,"
            : "rgba(34, 211, 238,";

      this.spawnBurst(this.x, this.y - 2, padType === "energy" ? 14 : 10, -1, color);
      this.shockwaves.push({
        x: this.x,
        y: this.y,
        radius: 8,
        maxRadius: 36 * powerScale,
        alpha: 0.9,
        color
      });
    }

    spawnBurst(x, y, count, dir, color = "rgba(34, 211, 238,") {
      for (let i = 0; i < count; i += 1) {
        const spread = (Math.random() - 0.5) * 200;
        this.burstParticles.push({
          x: x + (Math.random() - 0.5) * 18,
          y,
          vx: spread,
          vy: dir === -1 ? 45 + Math.random() * 110 : -(45 + Math.random() * 110),
          life: 0,
          maxLife: 0.26 + Math.random() * 0.22,
          size: 1.7 + Math.random() * 2,
          color
        });
      }
    }

    updateEffects(dt) {
      for (let i = this.burstParticles.length - 1; i >= 0; i -= 1) {
        const p = this.burstParticles[i];
        p.life += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= Math.exp(-4 * dt);
        if (p.life >= p.maxLife) {
          this.burstParticles.splice(i, 1);
        }
      }

      for (let i = this.shockwaves.length - 1; i >= 0; i -= 1) {
        const s = this.shockwaves[i];
        s.radius += 110 * dt;
        s.alpha -= 2.2 * dt;
        if (s.alpha <= 0 || s.radius >= s.maxRadius) {
          this.shockwaves.splice(i, 1);
        }
      }
    }

    render(ctx) {
      if (!ctx) return;

      ctx.save();
      // Ground shadow & thruster glow on the chamber floor
      this.drawFloorShadow(ctx);
      this.drawEffects(ctx);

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

    drawEffects(ctx) {
      ctx.save();
      for (const s of this.shockwaves) {
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.scale(1, 0.28);
        ctx.strokeStyle = `${s.color} ${Math.max(0, s.alpha).toFixed(2)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, s.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      for (const p of this.burstParticles) {
        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.fillStyle = `${p.color || "rgba(34, 211, 238,"} ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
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
  const PLAYER_SKINS = Object.freeze({
    "neon-blue": { id: "neon-blue", name: "Neon Blue", primary: "#22d3ee", secondary: "#60a5fa" },
    "reactor-purple": { id: "reactor-purple", name: "Reactor Purple", primary: "#c084fc", secondary: "#a855f7" },
    "cyber-gold": { id: "cyber-gold", name: "Cyber Gold", primary: "#facc15", secondary: "#fb923c" },
    plasma: { id: "plasma", name: "Plasma", primary: "#f43f5e", secondary: "#e879f9" }
  });

  BounceLab.PLAYER_SKINS = PLAYER_SKINS;
  BounceLab.Player = Player;
})(window);
