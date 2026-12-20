/**
 * Bounce Lab — Player Module (Phase 01 Foundation)
 * Prepared structure for player state, controls, and rendering in future phases.
 */
(function (root) {
  "use strict";

  const BounceLab = (root.BounceLab = root.BounceLab || {});

  class Player {
    constructor(config = {}) {
      this.x = config.x ?? 0;
      this.y = config.y ?? 0;
      this.width = config.width ?? 40;
      this.height = config.height ?? 40;
      this.vx = 0;
      this.vy = 0;
      this.active = false;
    }

    init() {
      this.active = false;
      return true;
    }

    update(_deltaTime) {
      // Player movement will be implemented in future phases.
    }

    render(_ctx) {
      // Player sprite/entity rendering will be implemented in future phases.
    }
  }

  BounceLab.Player = Player;
})(window);
