/**
 * Bounce Lab — Levels Module (Phase 01 Foundation)
 * Registry structure for upcoming chambers, platforms, and level data.
 */
(function (root) {
  "use strict";

  const BounceLab = (root.BounceLab = root.BounceLab || {});

  const Levels = {
    currentIndex: 0,
    registry: [
      {
        id: "sector-01",
        name: "Calibration Chamber",
        theme: "neon-lab",
        platforms: [],
        spawn: { x: 160, y: 520 }
      }
    ],

    init() {
      this.currentIndex = 0;
      return true;
    },

    getCurrentLevel() {
      return this.registry[this.currentIndex] || null;
    }
  };

  BounceLab.Levels = Levels;
})(window);
