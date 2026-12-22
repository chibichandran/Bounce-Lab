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
    },

    /**
     * Resolves solid AABB collisions against platforms (top landing, ceiling, and sides).
     */
    resolvePlatforms(entity, prevX, prevY, platforms) {
      if (!entity || !Array.isArray(platforms) || platforms.length === 0) {
        return { landed: false, impactSpeed: 0 };
      }

      const scale = entity.scale || 1;
      const halfW = (entity.width * scale) * 0.42;
      const height = entity.height * scale;
      let landed = false;
      let impactSpeed = 0;

      for (const plat of platforms) {
        if (plat.timed && plat.state === "inactive") continue;
        const left = entity.x - halfW;
        const right = entity.x + halfW;
        const top = entity.y - height;
        const bottom = entity.y;

        const overlapX = right > plat.x && left < plat.x + plat.width;

        // 1. Landing on top surface
        if (entity.vy >= 0 && overlapX && prevY <= plat.y + 6 && bottom >= plat.y) {
          impactSpeed = Math.max(impactSpeed, entity.vy);
          if (!entity.grounded) {
            landed = true;
          }
          entity.y = plat.y;
          entity.vy = 0;
          entity.grounded = true;
          continue;
        }

        // 2. Hitting underside while rising
        const prevTop = prevY - height;
        if (
          entity.vy < 0 &&
          overlapX &&
          prevTop >= plat.y + plat.height - 6 &&
          top <= plat.y + plat.height
        ) {
          entity.y = plat.y + plat.height + height;
          entity.vy = 0;
          continue;
        }

        // 3. Horizontal side collisions
        const overlapY = bottom > plat.y + 4 && top < plat.y + plat.height - 4;
        if (overlapY) {
          if (prevX + halfW <= plat.x + 6 && right > plat.x) {
            entity.x = plat.x - halfW;
            entity.vx = 0;
          } else if (prevX - halfW >= plat.x + plat.width - 6 && left < plat.x + plat.width) {
            entity.x = plat.x + plat.width + halfW;
            entity.vx = 0;
          } else if (overlapX) {
            // Minimal-penetration fallback to prevent ever getting stuck inside a platform
            const penLeft = right - plat.x;
            const penRight = plat.x + plat.width - left;
            if (penLeft < penRight) {
              entity.x = plat.x - halfW;
              if (entity.vx > 0) entity.vx = 0;
            } else {
              entity.x = plat.x + plat.width + halfW;
              if (entity.vx < 0) entity.vx = 0;
            }
          }
        }
      }

      return { landed, impactSpeed };
    },

    /**
     * Enforces left, right, and top screen boundaries cleanly.
     */
    resolveScreenBounds(entity, bounds) {
      if (!entity || !bounds) return { hitLeft: false, hitRight: false, hitTop: false };

      const scale = entity.scale || 1;
      const halfW = (entity.width * scale) * 0.5;
      const height = entity.height * scale;
      const minX = (bounds.minX ?? 0) + halfW;
      const maxX = (bounds.maxX ?? 1280) - halfW;
      const minY = (bounds.minY ?? 48) + height;

      let hitLeft = false;
      let hitRight = false;
      let hitTop = false;

      if (entity.x < minX) {
        entity.x = minX;
        if (entity.vx < 0) entity.vx = 0;
        hitLeft = true;
      } else if (entity.x > maxX) {
        entity.x = maxX;
        if (entity.vx > 0) entity.vx = 0;
        hitRight = true;
      }

      if (entity.y < minY) {
        entity.y = minY;
        if (entity.vy < 0) entity.vy = 0;
        hitTop = true;
      }

      return { hitLeft, hitRight, hitTop };
    }
  };

  BounceLab.Physics = Physics;
})(window);
