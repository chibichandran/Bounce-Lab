/**
 * Bounce Lab — Achievement & Badge System (Phase 23)
 * Tracks, unlocks, and persists achievements in localStorage.
 */
(function (root) {
  "use strict";

  const BounceLab = (root.BounceLab = root.BounceLab || {});
  const STORAGE_KEY = "bounceLabAchievements";

  const DEFINITIONS = [
    { id: "first_bounce", title: "First Bounce", desc: "Use any bounce pad.", icon: "⚡" },
    { id: "crystal_hunter", title: "Crystal Hunter", desc: "Collect 3 rewards.", icon: "💎" },
    { id: "perfect_landing", title: "Perfect Landing", desc: "Complete 5 landings.", icon: "🎯" },
    { id: "hazard_survivor", title: "Hazard Survivor", desc: "Activate a checkpoint.", icon: "🛡️" },
    { id: "reactor_master", title: "Reactor Master", desc: "Complete Pulse Reactor.", icon: "☢️" },
    { id: "speed_runner", title: "Speed Runner", desc: "Finish a level in under 25s.", icon: "⏱️" }
  ];

  const Achievements = {
    unlocked: {},
    onUnlock: null,

    init() {
      try {
        const raw = root.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          this.unlocked = JSON.parse(raw) || {};
        }
      } catch (_err) {
        this.unlocked = {};
      }
    },

    save() {
      try {
        root.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.unlocked));
      } catch (_err) {
        // Ignore storage errors
      }
    },

    unlock(id) {
      if (this.unlocked[id]) return false;
      const def = DEFINITIONS.find((a) => a.id === id);
      if (!def) return false;
      this.unlocked[id] = true;
      this.save();
      if (typeof this.onUnlock === "function") {
        this.onUnlock(def);
      }
      return true;
    },

    getAll() {
      return DEFINITIONS.map((def) => ({
        ...def,
        unlocked: Boolean(this.unlocked[def.id])
      }));
    }
  };

  BounceLab.Achievements = Achievements;
})(window);
