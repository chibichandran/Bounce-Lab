/**
 * Bounce Lab — Physics Module (Phase 01 Foundation)
 * Central configuration and placeholder structure for future physics systems.
 */
(function (root) {
  "use strict";

  const BounceLab = (root.BounceLab = root.BounceLab || {});

  const Physics = {
    constants: {
      gravity: 0, // Reserved for Phase 02+
      maxVelocityX: 0,
      maxVelocityY: 0,
      friction: 0,
      bounceRestitution: 0
    },

    init() {
      // Ready for physics simulation setup in upcoming phases.
      return true;
    },

    step(_deltaTime) {
      // No active entity physics in Phase 01.
    }
  };

  BounceLab.Physics = Physics;
})(window);
