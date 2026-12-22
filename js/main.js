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
    const levelSelectButton = document.getElementById("levelSelectButton");
    const howToPlayButton = document.getElementById("howToPlayButton");
    const settingsButton = document.getElementById("settingsButton");
    const achievementsButton = document.getElementById("achievementsButton");
    const achievementsOverlay = document.getElementById("achievementsOverlay");
    const achievementsGrid = document.getElementById("achievementsGrid");
    const achievementsBackButton = document.getElementById("achievementsBackButton");
    const skinsButton = document.getElementById("skinsButton");
    const skinsOverlay = document.getElementById("skinsOverlay");
    const skinsGrid = document.getElementById("skinsGrid");
    const skinsBackButton = document.getElementById("skinsBackButton");
    const statsButton = document.getElementById("statsButton");
    const statsOverlay = document.getElementById("statsOverlay");
    const statsGrid = document.getElementById("statsGrid");
    const resetProgressBtn = document.getElementById("resetProgressBtn");
    const statsBackButton = document.getElementById("statsBackButton");
    const creditsButton = document.getElementById("creditsButton");
    const levelSelectOverlay = document.getElementById("levelSelectOverlay");
    const howToPlayOverlay = document.getElementById("howToPlayOverlay");
    const settingsOverlay = document.getElementById("settingsOverlay");
    const creditsOverlay = document.getElementById("creditsOverlay");
    const levelSelectBackButton = document.getElementById("levelSelectBackButton");
    const howToPlayBackButton = document.getElementById("howToPlayBackButton");
    const settingsBackButton = document.getElementById("settingsBackButton");
    const creditsBackButton = document.getElementById("creditsBackButton");
    const playLevel1Button = document.getElementById("playLevel1Button");
    const playLevel2Button = document.getElementById("playLevel2Button");
    const statusLevel1 = document.getElementById("statusLevel1");
    const statusLevel2 = document.getElementById("statusLevel2");
    const toggleTutorials = document.getElementById("toggleTutorials");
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

    // Smooth initial loading progression verifying real modules
    const requiredModules = [
      { name: "AUDIO CORE", ref: BounceLab.Audio },
      { name: "PHYSICS ENGINE", ref: BounceLab.Physics },
      { name: "PLAYER SYSTEM", ref: BounceLab.Player },
      { name: "LEVEL REGISTRY", ref: BounceLab.Levels },
      { name: "HAZARD MODULE", ref: BounceLab.Hazards },
      { name: "ENVIRONMENT", ref: BounceLab.Environment },
      { name: "ACHIEVEMENTS", ref: BounceLab.Achievements },
      { name: "GAME ENGINE", ref: BounceLab.Game }
    ];
    let modIdx = 0;
    const loaderTimer = window.setInterval(() => {
      if (modIdx < requiredModules.length) {
        const mod = requiredModules[modIdx];
        modIdx += 1;
        const pct = Math.round((modIdx / requiredModules.length) * 100);
        if (loaderFill) loaderFill.style.width = `${pct}%`;
        if (loaderPercent) loaderPercent.textContent = `${pct}%`;
        if (loaderText) loaderText.textContent = mod.ref ? `LOADED ${mod.name}...` : `SKIPPING ${mod.name}...`;
      } else {
        window.clearInterval(loaderTimer);
        if (loaderText) loaderText.textContent = "SYSTEMS ONLINE";
        game.setState("ready");
        if (hudStatus) hudStatus.textContent = "READY";
        if (startButton) startButton.disabled = false;
      }
    }, 65);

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

    const openSubOverlay = (overlay) => {
      if (startOverlay) startOverlay.classList.add("is-hidden");
      if (overlay) overlay.classList.remove("is-hidden");
    };

    const closeSubOverlay = (overlay) => {
      if (overlay) overlay.classList.add("is-hidden");
      if (startOverlay) startOverlay.classList.remove("is-hidden");
    };

    const refreshLevelSelect = () => {
      const l1Done = Boolean(game.levelResults && game.levelResults["sector-01"]);
      const l2Done = Boolean(game.levelResults && game.levelResults["sector-02"]);
      if (statusLevel1) {
        statusLevel1.textContent = l1Done ? `COMPLETED (${game.levelResults["sector-01"].rating})` : "NOT COMPLETED";
      }
      if (statusLevel2) {
        statusLevel2.textContent = l2Done
          ? `COMPLETED (${game.levelResults["sector-02"].rating})`
          : l1Done
            ? "UNLOCKED"
            : "LOCKED";
      }
      if (playLevel2Button) playLevel2Button.disabled = !l1Done;
    };

    const launchLevel = (index) => {
      game.levels.setLevel(index);
      if (levelSelectOverlay) levelSelectOverlay.classList.add("is-hidden");
      if (startOverlay) startOverlay.classList.add("is-hidden");
      game.setState("active");
      updateSectorHud();
      if (pauseButton) {
        pauseButton.disabled = false;
        pauseButton.textContent = "PAUSE";
      }
      if (hudStatus) hudStatus.textContent = "ONLINE";
    };

    if (levelSelectButton) {
      levelSelectButton.addEventListener("click", () => {
        refreshLevelSelect();
        openSubOverlay(levelSelectOverlay);
      });
    }
    if (howToPlayButton) howToPlayButton.addEventListener("click", () => openSubOverlay(howToPlayOverlay));
    if (settingsButton) settingsButton.addEventListener("click", () => openSubOverlay(settingsOverlay));
    if (achievementsButton) {
      achievementsButton.addEventListener("click", () => {
        if (BounceLab.Achievements && achievementsGrid) {
          achievementsGrid.innerHTML = BounceLab.Achievements.getAll()
            .map(
              (a) =>
                `<div class="info-item" style="opacity:${a.unlocked ? 1 : 0.48}"><strong>${a.icon} ${a.title.toUpperCase()}</strong><span>${a.desc} — ${a.unlocked ? "UNLOCKED" : "LOCKED"}</span></div>`
            )
            .join("");
        }
        openSubOverlay(achievementsOverlay);
      });
    }
    if (achievementsBackButton) {
      achievementsBackButton.addEventListener("click", () => closeSubOverlay(achievementsOverlay));
    }

    const renderSkinsGrid = () => {
      if (!skinsGrid || !BounceLab.PLAYER_SKINS) return;
      const activeId = game.player.skinId || "neon-blue";
      skinsGrid.innerHTML = Object.values(BounceLab.PLAYER_SKINS)
        .map((skin) => {
          const isSelected = skin.id === activeId;
          return `<button type="button" class="info-item" data-skin="${skin.id}" style="cursor:pointer;border-color:${isSelected ? skin.primary : "rgba(168,85,247,0.3)"};align-items:center;text-align:center;">
            <span style="width:28px;height:28px;border-radius:50%;background:radial-gradient(circle,${skin.primary},${skin.secondary});box-shadow:0 0 14px ${skin.primary};margin-bottom:4px;"></span>
            <strong style="color:${skin.primary}">${skin.name.toUpperCase()}</strong>
            <span>${isSelected ? "SELECTED" : "CLICK TO EQUIP"}</span>
          </button>`;
        })
        .join("");
      skinsGrid.querySelectorAll("[data-skin]").forEach((btn) => {
        btn.addEventListener("click", () => {
          game.player.setSkin(btn.getAttribute("data-skin"));
          renderSkinsGrid();
        });
      });
    };

    if (skinsButton) {
      skinsButton.addEventListener("click", () => {
        renderSkinsGrid();
        openSubOverlay(skinsOverlay);
      });
    }
    if (skinsBackButton) {
      skinsBackButton.addEventListener("click", () => closeSubOverlay(skinsOverlay));
    }

    const renderStatsGrid = () => {
      if (!statsGrid) return;
      const l1 = game.levelResults["sector-01"];
      const l2 = game.levelResults["sector-02"];
      const st = game.lifetimeStats || { totalPlaytime: 0, totalBounces: 0, totalCollectibles: 0 };
      const completedCount = (l1 ? 1 : 0) + (l2 ? 1 : 0);
      statsGrid.innerHTML = [
        `<div class="info-item"><strong>LEVELS CLEARED</strong><span>${completedCount} / 2</span></div>`,
        `<div class="info-item"><strong>TOTAL PLAYTIME</strong><span>${game.formatTime(st.totalPlaytime)}</span></div>`,
        `<div class="info-item"><strong>TOTAL BOUNCES</strong><span>${st.totalBounces}</span></div>`,
        `<div class="info-item"><strong>COLLECTIBLES</strong><span>${st.totalCollectibles}</span></div>`,
        `<div class="info-item"><strong>CALIBRATION BEST</strong><span>${l1 ? `${l1.score} pts (${game.formatTime(l1.time)})` : "—"}</span></div>`,
        `<div class="info-item"><strong>REACTOR BEST</strong><span>${l2 ? `${l2.score} pts (${game.formatTime(l2.time)})` : "—"}</span></div>`
      ].join("");
    };

    if (statsButton) {
      statsButton.addEventListener("click", () => {
        renderStatsGrid();
        openSubOverlay(statsOverlay);
      });
    }
    if (statsBackButton) {
      statsBackButton.addEventListener("click", () => closeSubOverlay(statsOverlay));
    }
    if (resetProgressBtn) {
      resetProgressBtn.addEventListener("click", () => {
        if (window.confirm("Reset all saved Bounce Lab level progress and statistics?")) {
          game.resetProgress();
          renderStatsGrid();
        }
      });
    }
    if (creditsButton) creditsButton.addEventListener("click", () => openSubOverlay(creditsOverlay));

    if (BounceLab.Achievements) {
      BounceLab.Achievements.init();
      BounceLab.Achievements.onUnlock = (def) => {
        game.achievementNotice = def;
        game.achievementNoticeTimer = 2.6;
      };
    }

    if (levelSelectBackButton) levelSelectBackButton.addEventListener("click", () => closeSubOverlay(levelSelectOverlay));
    if (howToPlayBackButton) howToPlayBackButton.addEventListener("click", () => closeSubOverlay(howToPlayOverlay));
    if (settingsBackButton) settingsBackButton.addEventListener("click", () => closeSubOverlay(settingsOverlay));
    if (creditsBackButton) creditsBackButton.addEventListener("click", () => closeSubOverlay(creditsOverlay));

    if (playLevel1Button) playLevel1Button.addEventListener("click", () => launchLevel(0));
    if (playLevel2Button) playLevel2Button.addEventListener("click", () => launchLevel(1));
    if (toggleTutorials) {
      toggleTutorials.addEventListener("change", () => {
        game.showTutorialPrompts = toggleTutorials.checked;
      });
    }

    // Accessibility & Gameplay Options (Phase 25)
    const A11Y_KEY = "bounceLabAccessibility";
    const difficultySelect = document.getElementById("difficultySelect");
    const toggleReducedShake = document.getElementById("toggleReducedShake");
    const toggleReducedEffects = document.getElementById("toggleReducedEffects");
    const toggleHighContrast = document.getElementById("toggleHighContrast");
    const textSizeSelect = document.getElementById("textSizeSelect");

    let a11y = {
      difficulty: "normal",
      reducedShake: false,
      reducedEffects: false,
      highContrast: false,
      textSize: "normal"
    };
    try {
      const saved = window.localStorage.getItem(A11Y_KEY);
      if (saved) a11y = { ...a11y, ...JSON.parse(saved) };
    } catch (_err) {
      // Ignore storage errors
    }

    const applyA11y = () => {
      game.difficulty = a11y.difficulty;
      game.reducedShake = Boolean(a11y.reducedShake);
      game.reducedEffects = Boolean(a11y.reducedEffects);
      document.body.classList.toggle("high-contrast", Boolean(a11y.highContrast));
      document.body.classList.toggle("large-text", a11y.textSize === "large");
      try {
        window.localStorage.setItem(A11Y_KEY, JSON.stringify(a11y));
      } catch (_err) {
        // Ignore storage errors
      }
    };

    if (difficultySelect) {
      difficultySelect.value = a11y.difficulty;
      difficultySelect.addEventListener("change", () => {
        a11y.difficulty = difficultySelect.value;
        applyA11y();
      });
    }
    if (toggleReducedShake) {
      toggleReducedShake.checked = Boolean(a11y.reducedShake);
      toggleReducedShake.addEventListener("change", () => {
        a11y.reducedShake = toggleReducedShake.checked;
        applyA11y();
      });
    }
    if (toggleReducedEffects) {
      toggleReducedEffects.checked = Boolean(a11y.reducedEffects);
      toggleReducedEffects.addEventListener("change", () => {
        a11y.reducedEffects = toggleReducedEffects.checked;
        applyA11y();
      });
    }
    if (toggleHighContrast) {
      toggleHighContrast.checked = Boolean(a11y.highContrast);
      toggleHighContrast.addEventListener("change", () => {
        a11y.highContrast = toggleHighContrast.checked;
        applyA11y();
      });
    }
    if (textSizeSelect) {
      textSizeSelect.value = a11y.textSize;
      textSizeSelect.addEventListener("change", () => {
        a11y.textSize = textSizeSelect.value;
        applyA11y();
      });
    }
    applyA11y();

    // Custom Controls & Gamepad Status (Phase 26)
    const bindLeftBtn = document.getElementById("bindLeftBtn");
    const bindRightBtn = document.getElementById("bindRightBtn");
    const bindJumpBtn = document.getElementById("bindJumpBtn");
    const resetControlsBtn = document.getElementById("resetControlsBtn");
    const gamepadStatus = document.getElementById("gamepadStatus");
    let listeningAction = null;

    const refreshControlLabels = () => {
      const b = game.player.input.bindings;
      if (bindLeftBtn) bindLeftBtn.textContent = `LEFT: ${b.left[0]}`;
      if (bindRightBtn) bindRightBtn.textContent = `RIGHT: ${b.right[0]}`;
      if (bindJumpBtn) bindJumpBtn.textContent = `JUMP: ${b.jump[0]}`;
    };

    const startRebind = (action, btn) => {
      listeningAction = action;
      if (btn) btn.textContent = "PRESS KEY...";
    };

    if (bindLeftBtn) bindLeftBtn.addEventListener("click", () => startRebind("left", bindLeftBtn));
    if (bindRightBtn) bindRightBtn.addEventListener("click", () => startRebind("right", bindRightBtn));
    if (bindJumpBtn) bindJumpBtn.addEventListener("click", () => startRebind("jump", bindJumpBtn));
    if (resetControlsBtn) {
      resetControlsBtn.addEventListener("click", () => {
        listeningAction = null;
        game.player.input.restoreDefaults();
        refreshControlLabels();
      });
    }
    window.addEventListener("keydown", (event) => {
      if (!listeningAction) return;
      event.preventDefault();
      event.stopPropagation();
      game.player.input.setBinding(listeningAction, event.code);
      listeningAction = null;
      refreshControlLabels();
    }, true);
    refreshControlLabels();

    window.addEventListener("gamepadconnected", (e) => {
      if (gamepadStatus) gamepadStatus.textContent = `CONNECTED: ${e.gamepad.id.slice(0, 18)}`;
    });
    window.addEventListener("gamepaddisconnected", () => {
      if (gamepadStatus) gamepadStatus.textContent = "NOT CONNECTED";
    });

    // Interactive Tutorial Onboarding (Phase 27)
    const TUT_KEY = "bounceLabTutorialComplete";
    const tutorialBar = document.getElementById("tutorialBar");
    const tutorialStepTag = document.getElementById("tutorialStepTag");
    const tutorialStepText = document.getElementById("tutorialStepText");
    const skipTutorialBtn = document.getElementById("skipTutorialBtn");
    const tutSteps = [
      "Move with A / D or Arrow Keys",
      "Jump with Space / W / Up Arrow",
      "Bounce on a Standard, Power, or Energy Pad",
      "Collect a glowing Crystal, Core, or Token",
      "Reach the Exit Portal to clear Calibration Chamber"
    ];
    let tutIndex = 0;
    let tutDone = false;
    try {
      tutDone = window.localStorage.getItem(TUT_KEY) === "1";
    } catch (_err) {
      tutDone = false;
    }

    const renderTutorialBar = () => {
      if (!tutorialBar) return;
      const shouldShow =
        !tutDone &&
        game.state === "active" &&
        game.levels.currentIndex === 0 &&
        game.showTutorialPrompts &&
        tutIndex < tutSteps.length;
      tutorialBar.classList.toggle("is-hidden", !shouldShow);
      if (shouldShow) {
        if (tutorialStepTag) tutorialStepTag.textContent = `STEP ${tutIndex + 1}/${tutSteps.length}`;
        if (tutorialStepText) tutorialStepText.textContent = tutSteps[tutIndex];
      }
    };

    const completeTutorial = () => {
      tutDone = true;
      try {
        window.localStorage.setItem(TUT_KEY, "1");
      } catch (_err) {
        // Ignore storage errors
      }
      renderTutorialBar();
    };

    if (skipTutorialBtn) {
      skipTutorialBtn.addEventListener("click", completeTutorial);
    }

    window.setInterval(() => {
      if (tutDone || game.state !== "active" || game.levels.currentIndex !== 0) {
        renderTutorialBar();
        return;
      }
      if (tutIndex === 0 && Math.abs(game.player.vx) > 20) tutIndex = 1;
      else if (tutIndex === 1 && !game.player.grounded) tutIndex = 2;
      else if (tutIndex === 2 && game.bounceCount > 0) tutIndex = 3;
      else if (tutIndex === 3 && (game.collectedCount || 0) > 0) tutIndex = 4;
      else if (tutIndex === 4 && game.levelComplete) completeTutorial();
      renderTutorialBar();
    }, 180);

    // Audio Manager & Settings wiring (Phase 17)
    const audio = BounceLab.Audio;
    if (audio) {
      audio.init();
      const masterSlider = document.getElementById("masterVolumeSlider");
      const musicSlider = document.getElementById("musicVolumeSlider");
      const sfxSlider = document.getElementById("sfxVolumeSlider");
      const masterLabel = document.getElementById("masterVolLabel");
      const musicLabel = document.getElementById("musicVolLabel");
      const sfxLabel = document.getElementById("sfxVolLabel");
      const toggleMute = document.getElementById("toggleMute");
      const toggleMusic = document.getElementById("toggleMusic");
      const toggleSfx = document.getElementById("toggleSfx");

      if (masterSlider) {
        masterSlider.value = Math.round(audio.settings.masterVolume * 100);
        if (masterLabel) masterLabel.textContent = `${masterSlider.value}%`;
        masterSlider.addEventListener("input", () => {
          audio.unlock();
          if (masterLabel) masterLabel.textContent = `${masterSlider.value}%`;
          audio.updateSetting("masterVolume", Number(masterSlider.value) / 100);
        });
      }
      if (musicSlider) {
        musicSlider.value = Math.round(audio.settings.musicVolume * 100);
        if (musicLabel) musicLabel.textContent = `${musicSlider.value}%`;
        musicSlider.addEventListener("input", () => {
          audio.unlock();
          if (musicLabel) musicLabel.textContent = `${musicSlider.value}%`;
          audio.updateSetting("musicVolume", Number(musicSlider.value) / 100);
        });
      }
      if (sfxSlider) {
        sfxSlider.value = Math.round(audio.settings.sfxVolume * 100);
        if (sfxLabel) sfxLabel.textContent = `${sfxSlider.value}%`;
        sfxSlider.addEventListener("input", () => {
          audio.unlock();
          if (sfxLabel) sfxLabel.textContent = `${sfxSlider.value}%`;
          audio.updateSetting("sfxVolume", Number(sfxSlider.value) / 100);
        });
      }
      if (toggleMute) {
        toggleMute.checked = Boolean(audio.settings.muted);
        toggleMute.addEventListener("change", () => {
          audio.unlock();
          audio.updateSetting("muted", toggleMute.checked);
        });
      }
      if (toggleMusic) {
        toggleMusic.checked = Boolean(audio.settings.musicEnabled);
        toggleMusic.addEventListener("change", () => {
          audio.unlock();
          audio.updateSetting("musicEnabled", toggleMusic.checked);
        });
      }
      if (toggleSfx) {
        toggleSfx.checked = Boolean(audio.settings.sfxEnabled);
        toggleSfx.addEventListener("change", () => {
          audio.unlock();
          audio.updateSetting("sfxEnabled", toggleSfx.checked);
        });
      }
    }

    const syncMusic = () => {
      if (!audio) return;
      if (game.state === "ready") {
        audio.setPaused(false);
        audio.setMusicTrack("menu");
      } else if (game.state === "paused") {
        audio.setPaused(true);
      } else if (game.state === "active") {
        audio.setPaused(false);
        audio.setMusicTrack(game.levels.currentIndex === 1 ? "level2" : "level1");
      }
    };

    document.addEventListener("click", (event) => {
      if (audio && event.target.closest("button")) {
        audio.playClick();
        syncMusic();
      }
    });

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
