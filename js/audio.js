/**
 * Bounce Lab — Centralized Audio Manager (Phase 17)
 * Synthesizes futuristic background music and sound effects using the Web Audio API.
 * Saves user preferences in localStorage and respects browser autoplay policies.
 */
(function (root) {
  "use strict";

  const BounceLab = (root.BounceLab = root.BounceLab || {});
  const STORAGE_KEY = "bounceLabAudioSettings";

  const TRACKS = {
    menu: { tempoMs: 420, notes: [220, 261.63, 329.63, 293.66], wave: "sine", vol: 0.08 },
    level1: { tempoMs: 260, notes: [261.63, 329.63, 392.0, 523.25, 392.0, 329.63], wave: "triangle", vol: 0.09 },
    level2: { tempoMs: 210, notes: [196.0, 233.08, 293.66, 392.0, 311.13, 233.08], wave: "sawtooth", vol: 0.055 }
  };

  const AudioManager = {
    ctx: null,
    masterGain: null,
    musicGain: null,
    sfxGain: null,
    musicTimer: null,
    musicStep: 0,
    currentTrack: null,
    paused: false,
    settings: {
      masterVolume: 0.8,
      musicVolume: 0.5,
      sfxVolume: 0.8,
      muted: false,
      musicEnabled: true,
      sfxEnabled: true
    },

    init() {
      this.loadSettings();
      return true;
    },

    loadSettings() {
      try {
        const raw = root.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          this.settings = { ...this.settings, ...parsed };
        }
      } catch (_err) {
        // Ignore storage access errors
      }
    },

    saveSettings() {
      try {
        root.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.settings));
      } catch (_err) {
        // Ignore storage access errors
      }
    },

    unlock() {
      const AudioCtx = root.AudioContext || root.webkitAudioContext;
      if (!AudioCtx) return false;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.musicGain = this.ctx.createGain();
        this.sfxGain = this.ctx.createGain();
        this.musicGain.connect(this.masterGain);
        this.sfxGain.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);
        this.applyVolumes();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return true;
    },

    applyVolumes() {
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const master = this.settings.muted ? 0 : this.settings.masterVolume;
      const music = this.settings.musicEnabled ? this.settings.musicVolume * (this.paused ? 0.28 : 1) : 0;
      const sfx = this.settings.sfxEnabled ? this.settings.sfxVolume : 0;
      this.masterGain.gain.setTargetAtTime(master, now, 0.03);
      this.musicGain.gain.setTargetAtTime(music, now, 0.05);
      this.sfxGain.gain.setTargetAtTime(sfx, now, 0.02);
    },

    updateSetting(key, value) {
      if (!(key in this.settings)) return;
      this.settings[key] = value;
      this.saveSettings();
      this.applyVolumes();
    },

    setPaused(isPaused) {
      this.paused = Boolean(isPaused);
      this.applyVolumes();
    },

    setMusicTrack(trackName) {
      if (this.currentTrack === trackName && this.musicTimer !== null) return;
      this.stopMusic();
      this.currentTrack = trackName;
      const track = TRACKS[trackName];
      if (!track || !this.unlock()) return;
      this.musicStep = 0;
      this.musicTimer = root.setInterval(() => {
        if (!this.ctx || this.ctx.state !== "running" || this.settings.muted || !this.settings.musicEnabled) {
          return;
        }
        const freq = track.notes[this.musicStep % track.notes.length];
        this.musicStep += 1;
        this.playTone(freq, track.tempoMs / 1000 * 0.72, track.wave, track.vol, this.musicGain);
      }, track.tempoMs);
    },

    stopMusic() {
      if (this.musicTimer !== null) {
        root.clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
    },

    playTone(freq, duration, wave = "sine", volume = 0.14, targetNode = null, endFreq = null) {
      if (!this.ctx || !targetNode) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(targetNode);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    },

    playJump() {
      if (!this.unlock()) return;
      this.playTone(260, 0.14, "triangle", 0.18, this.sfxGain, 540);
    },

    playBounce(padType) {
      if (!this.unlock()) return;
      if (padType === "energy") {
        this.playTone(320, 0.28, "sawtooth", 0.15, this.sfxGain, 980);
      } else if (padType === "power") {
        this.playTone(280, 0.22, "triangle", 0.2, this.sfxGain, 760);
      } else {
        this.playTone(240, 0.18, "sine", 0.22, this.sfxGain, 580);
      }
    },

    playLand() {
      if (!this.unlock()) return;
      this.playTone(130, 0.09, "sine", 0.14, this.sfxGain, 65);
    },

    playHazardHit() {
      if (!this.unlock()) return;
      this.playTone(220, 0.28, "sawtooth", 0.22, this.sfxGain, 75);
    },

    playCollect(type) {
      if (!this.unlock()) return;
      if (type === "token") {
        this.playTone(660, 0.16, "triangle", 0.2, this.sfxGain, 1180);
      } else if (type === "core") {
        this.playTone(520, 0.14, "sine", 0.18, this.sfxGain, 880);
      } else {
        this.playTone(460, 0.11, "sine", 0.16, this.sfxGain, 740);
      }
    },

    playCheckpoint() {
      if (!this.unlock()) return;
      this.playTone(440, 0.14, "triangle", 0.16, this.sfxGain, 660);
    },

    playClick() {
      if (!this.unlock()) return;
      this.playTone(580, 0.055, "sine", 0.1, this.sfxGain, 760);
    },

    playLevelComplete() {
      if (!this.unlock()) return;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        root.setTimeout(() => {
          this.playTone(freq, 0.26, "triangle", 0.18, this.sfxGain);
        }, idx * 100);
      });
    }
  };

  BounceLab.Audio = AudioManager;
})(window);
