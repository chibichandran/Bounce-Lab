/**
 * Bounce Lab — Main Entry Point (Phase 01 Foundation)
 * Central initialization system that connects DOM elements, loading sequence,
 * and the core Game instance.
 */
(function (root) {
  "use strict";

  const BounceLab = (root.BounceLab = root.BounceLab || {});

  function initBounceLab() {
    const canvas = document.getElementById("gameCanvas");
    const startOverlay = document.getElementById("startOverlay");
    const startButton = document.getElementById("startButton");
    const loaderFill = document.getElementById("loaderFill");
    const loaderText = document.getElementById("loaderText");
    const loaderPercent = document.getElementById("loaderPercent");
    const hudStatus = document.getElementById("hudStatus");
    const hudSector = document.getElementById("hudSector");
    const pauseButton = document.getElementById("pauseButton");
    const pauseOverlay = document.getElementById("pauseOverlay");
    const pauseLevelName = document.getElementById("pauseLevelName");
    const resumeButton = document.getElementById("resumeButton");
    const pauseRestartButton = document.getElementById("pauseRestartButton");
    const pauseMenuButton = document.getElementById("pauseMenuButton");
    const resolutionLabel = document.getElementById("resolutionLabel");
    const completeOverlay = document.getElementById("completeOverlay");
    const completeLevelName = document.getElementById("completeLevelName");
    const completeScore = document.getElementById("completeScore");
    const completeTime = document.getElementById("completeTime");
    const completeBounces = document.getElementById("completeBounces");
    const completeLandings = document.getElementById("completeLandings");
    const completeRating = document.getElementById("completeRating");
    const replayButton = document.getElementById("replayButton");
    const menuButton = document.getElementById("menuButton");
    const continueButton = document.getElementById("continueButton");

    if (!canvas) {
      console.error("Bounce Lab: #gameCanvas element not found.");
      return;
    }

    const game = new BounceLab.Game(canvas);
    BounceLab.instance = game;

    try {
      game.init();
    } catch (error) {
      console.error("Bounce Lab initialization failed:", error);
      if (loaderText) {
        loaderText.textContent = "INITIALIZATION ERROR";
      }
      return;
    }

    const updateResolutionReadout = () => {
      if (!resolutionLabel) return;
      const rect = canvas.getBoundingClientRect();
      resolutionLabel.textContent = `${Math.round(rect.width)} × ${Math.round(rect.height)}`;
    };

    window.addEventListener("resize", () => {
      game.resize();
      updateResolutionReadout();
    });
    updateResolutionReadout();

    // Smooth initial loading progression
    let progress = 0;
    const statusStages = [
      { at: 20, label: "CALIBRATING CANVAS..." },
      { at: 55, label: "LINKING CORE MODULES..." },
      { at: 85, label: "PREPARING LAB CHAMBER..." },
      { at: 100, label: "SYSTEMS ONLINE" }
    ];

    const loaderTimer = window.setInterval(() => {
      progress = Math.min(100, progress + 12 + Math.floor(Math.random() * 14));
      if (loaderFill) loaderFill.style.width = `${progress}%`;
      if (loaderPercent) loaderPercent.textContent = `${progress}%`;

      const stage = statusStages.find((s) => progress <= s.at) || statusStages[statusStages.length - 1];
      if (loaderText) loaderText.textContent = stage.label;

      if (progress >= 100) {
        window.clearInterval(loaderTimer);
        game.setState("ready");
        if (hudStatus) hudStatus.textContent = "READY";
        if (startButton) startButton.disabled = false;
      }
    }, 90);

    const updateSectorHud = () => {
      if (!hudSector) return;
      const sectorNum = String(game.levels.currentIndex + 1).padStart(2, "0");
      hudSector.textContent = sectorNum;
    };

    const enterLab = () => {
      if (game.state !== "ready") return;
      if (completeOverlay) completeOverlay.classList.add("is-hidden");
      if (pauseOverlay) pauseOverlay.classList.add("is-hidden");
      game.setState("active");
      updateSectorHud();
      if (startOverlay) startOverlay.classList.add("is-hidden");
      if (pauseButton) {
        pauseButton.disabled = false;
        pauseButton.textContent = "PAUSE";
      }
      if (hudStatus) hudStatus.textContent = "ONLINE";
    };

    const replayLevel = () => {
      if (completeOverlay) completeOverlay.classList.add("is-hidden");
      if (pauseOverlay) pauseOverlay.classList.add("is-hidden");
      game.setState("active");
      updateSectorHud();
      if (pauseButton) {
        pauseButton.disabled = false;
        pauseButton.textContent = "PAUSE";
      }
      if (hudStatus) hudStatus.textContent = "ONLINE";
    };

    const continueToNextLevel = () => {
      if (!game.levels.nextLevel()) return;
      if (completeOverlay) completeOverlay.classList.add("is-hidden");
      if (pauseOverlay) pauseOverlay.classList.add("is-hidden");
      game.setState("active");
      updateSectorHud();
      if (pauseButton) {
        pauseButton.disabled = false;
        pauseButton.textContent = "PAUSE";
      }
      if (hudStatus) hudStatus.textContent = "ONLINE";
    };

    const returnToMainMenu = () => {
      if (completeOverlay) completeOverlay.classList.add("is-hidden");
      if (pauseOverlay) pauseOverlay.classList.add("is-hidden");
      game.levels.setLevel(0);
      game.resetLevel();
      game.setState("ready");
      updateSectorHud();
      if (startOverlay) startOverlay.classList.remove("is-hidden");
      if (pauseButton) {
        pauseButton.disabled = true;
        pauseButton.textContent = "PAUSE";
      }
      if (hudStatus) hudStatus.textContent = "READY";
    };

    game.onPauseChange = (isPaused) => {
      const level = game.levels.getCurrentLevel();
      if (pauseLevelName && level) pauseLevelName.textContent = level.name.toUpperCase();
      if (pauseOverlay) pauseOverlay.classList.toggle("is-hidden", !isPaused);
      if (pauseButton) pauseButton.textContent = isPaused ? "RESUME" : "PAUSE";
      if (hudStatus) hudStatus.textContent = isPaused ? "PAUSED" : "ONLINE";
    };

    game.onLevelComplete = ({ levelName, formattedTime, score, bounces, landings, rating, hasNextLevel }) => {
      if (completeLevelName) completeLevelName.textContent = levelName.toUpperCase();
      if (completeScore) completeScore.textContent = String(score);
      if (completeTime) completeTime.textContent = formattedTime;
      if (completeBounces) completeBounces.textContent = String(bounces);
      if (completeLandings) completeLandings.textContent = String(landings);
      if (completeRating) completeRating.textContent = rating;
      if (continueButton) {
        continueButton.disabled = !hasNextLevel;
        continueButton.title = hasNextLevel ? "Proceed to next sector" : "All sectors complete";
      }
      if (pauseButton) pauseButton.disabled = true;
      if (completeOverlay) completeOverlay.classList.remove("is-hidden");
      if (hudStatus) hudStatus.textContent = "COMPLETE";
    };

    if (startButton) startButton.addEventListener("click", enterLab);
    if (replayButton) replayButton.addEventListener("click", replayLevel);
    if (menuButton) menuButton.addEventListener("click", returnToMainMenu);
    if (continueButton) continueButton.addEventListener("click", continueToNextLevel);
    if (pauseButton) pauseButton.addEventListener("click", () => game.togglePause());
    if (resumeButton) resumeButton.addEventListener("click", () => game.togglePause());
    if (pauseRestartButton) pauseRestartButton.addEventListener("click", replayLevel);
    if (pauseMenuButton) pauseMenuButton.addEventListener("click", returnToMainMenu);

    window.addEventListener("keydown", (event) => {
      if (game.state === "ready" && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        enterLab();
      } else if (
        (game.state === "active" || game.state === "paused") &&
        (event.key.toLowerCase() === "p" || event.key === "Escape")
      ) {
        game.togglePause();
      } else if (game.state === "active" && event.key.toLowerCase() === "r") {
        replayLevel();
      }
    });
  }

  document.addEventListener("DOMContentLoaded", initBounceLab);
})(window);
