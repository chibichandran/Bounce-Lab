/**
 * Bounce Lab — Physics Module (Phase 05)
 * Central configurable physics constants, frame-rate independent gravity,
 * terminal velocity clamping, and ground/surface collision helpers.
 */
(function (root) {
  "use strict";

  const BounceLab = (root.BounceLab = root.BounceLab || {});

  const BOUNCE_PRESETS = Object.freeze({
    standard: { velocity: -780, label: "STANDARD" },
    power: { velocity: -960, label: "POWER" },
    energy: { velocity: -1160, label: "ENERGY" }
  });

  const Physics = {
    BOUNCE_PRESETS,
    constants: {
      gravity: 1750,
      fallGravityMultiplier: 1.38,
      maxVelocityX: 380,
      maxVelocityY: 980,
      jumpVelocity: -670,
      coyoteTime: 0.09,
      jumpBufferTime: 0.1,
      bounceRestitution: 0.85
    },

    init() {
      return true;
    },

    step(_deltaTime) {
      // Global world physics step (reserved for multi-entity simulation).
    },

    /**
     * Applies continuous, frame-rate independent downward gravity.
     * Uses a slightly stronger multiplier while falling for crisp platformer feel.
     */
    applyGravity(entity, dt) {
      if (!entity || entity.grounded) return;

      const multiplier = entity.vy > 0 ? this.constants.fallGravityMultiplier : 1;
      entity.vy += this.constants.gravity * multiplier * dt;

      if (entity.vy > this.constants.maxVelocityY) {
        entity.vy = this.constants.maxVelocityY;
      }
    },

    /**
     * Resolves floor boundary collision and reports landing impact.
     */
    resolveGroundCollision(entity, groundY) {
      if (!entity) return { landed: false, impactSpeed: 0 };

      if (entity.y >= groundY) {
        const impactSpeed = Math.max(0, entity.vy);
        const wasAirborne = !entity.grounded;
        entity.y = groundY;
        entity.vy = 0;
        entity.grounded = true;
        return { landed: wasAirborne, impactSpeed };
      }

      return { landed: false, impactSpeed: 0 };
    },

    /**
     * Detects top-surface contact with bounce pads when descending.
     * Prevents side/bottom triggers and repeated mid-air triggers.
     */
    resolveBouncePads(entity, prevY, bouncePads) {
      if (!entity || !Array.isArray(bouncePads) || entity.vy < 0) {
        return { bounced: false, pad: null, bounceVelocity: 0 };
      }

      const halfW = (entity.width * (entity.scale || 1)) * 0.35;
      const left = entity.x - halfW;
      const right = entity.x + halfW;

      for (const pad of bouncePads) {
        const withinX = right >= pad.x && left <= pad.x + pad.width;
        const crossedTop = prevY <= pad.y + 6 && entity.y >= pad.y;

        if (withinX && crossedTop) {
          const preset = BOUNCE_PRESETS[pad.type] || BOUNCE_PRESETS.standard;
          const bounceVelocity = pad.bounceVelocity ?? preset.velocity;

          entity.y = pad.y;
          entity.vy = bounceVelocity;
          entity.grounded = false;
          pad.activation = 1;

          return { bounced: true, pad, bounceVelocity };
        }
      }

      return { bounced: false, pad: null, bounceVelocity: 0 };
    }
  };

  BounceLab.Physics = Physics;
})(window);
