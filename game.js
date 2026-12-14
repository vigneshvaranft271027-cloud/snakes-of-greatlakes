// Great Lakes Campus Snake Patrol - Core Game Engine
(() => {
  const MAP = window.CAMPUS_MAP;
  const AUDIO = window.GAME_AUDIO;

  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const miniCanvas = document.getElementById('minimapCanvas');
  const miniCtx = miniCanvas.getContext('2d');

  // DOM Elements
  const titleScreen = document.getElementById('titleScreen');
  const gameOverScreen = document.getElementById('gameOverScreen');
  const hud = document.getElementById('hud');
  const startBtn = document.getElementById('startBtn');
  const restartBtn = document.getElementById('restartBtn');
  const muteBtn = document.getElementById('muteBtn');
  const howToBtn = document.getElementById('howToBtn');

  const energyFill = document.getElementById('energyFill');
  const energyText = document.getElementById('energyText');
  const cashText = document.getElementById('cashText');
  const snakesText = document.getElementById('snakesText');
  const bitesText = document.getElementById('bitesText');
  const heroStateBadge = document.getElementById('heroStateBadge');
  const zoneNameEl = document.getElementById('zoneName');
  const activeBuffEl = document.getElementById('activeBuff');
  const actionBanner = document.getElementById('actionBanner');
  const shopDock = document.getElementById('shopDock');
  const drinkButtons = Array.from(document.querySelectorAll('.drink-btn'));

  // Game Over summary fields
  const goSnakes = document.getElementById('goSnakes');
  const goCash = document.getElementById('goCash');
  const goDrinks = document.getElementById('goDrinks');
  const goBites = document.getElementById('goBites');
  const goRank = document.getElementById('goRank');

  // Shop catalog
  const DRINKS = [
    { id: 'fizz', name: 'Campus Lemon Fizz', cost: 100, energy: 30, speedBoost: 0, shield: 0 },
    { id: 'volt', name: 'Volt Rush Energy', cost: 200, energy: 65, speedBoost: 7, shield: 0 },
    { id: 'nitro', name: 'Hyper Nitro Surge', cost: 350, energy: 100, speedBoost: 10, shield: 9 }
  ];

  // Authentic Campus Snake Species
  const SNAKE_TYPES = [
    {
      name: 'Campus Rat Snake',
      bodyColor: '#6ab04c',
      stripeColor: '#badc58',
      reward: 100,
      biteDrain: 14,
      speed: 55,
      reportR: 118,
      strikeR: 42,
      hood: false
    },
    {
      name: 'Spectacled Cobra',
      bodyColor: '#c97b36',
      stripeColor: '#ffd60a',
      reward: 160,
      biteDrain: 20,
      speed: 72,
      reportR: 114,
      strikeR: 46,
      hood: true
    },
    {
      name: "Russell's Viper",
      bodyColor: '#a64d38',
      stripeColor: '#ff9f1c',
      reward: 220,
      biteDrain: 25,
      speed: 88,
      reportR: 110,
      strikeR: 48,
      hood: false
    },
    {
      name: 'Golden Banded Krait',
      bodyColor: '#1f2433',
      stripeColor: '#ffd60a',
      reward: 300,
      biteDrain: 28,
      speed: 95,
      reportR: 108,
      strikeR: 48,
      hood: false
    }
  ];

  const MAX_ACTIVE_SNAKES = 8;

  // Input state
  const keys = {};
  let pointerMove = null; // Optional click/touch move target

  // Game State
  let running = false;
  let paused = false;
  let lastTs = 0;
  let elapsedTime = 0;
  let lowEnergyBeepTimer = 0;
  let screenShake = 0;
  let reportFlashTimer = 0;
  let reportBeam = null;

  let player = null;
  let snakes = [];
  let particles = [];
  let popups = [];
  let speedLines = [];
  let camera = { x: 885, y: 800 };

  function resetGame() {
    elapsedTime = 0;
    screenShake = 0;
    reportFlashTimer = 0;
    reportBeam = null;
    particles = [];
    popups = [];
    speedLines = [];
    pointerMove = null;

    // Start right on the Academic Plaza spine near the Amphitheater Juice Bar
    player = {
      x: 1755,
      y: 650,
      vx: 0,
      vy: 0,
      radius: 17,
      angle: Math.PI / 2,
      stride: 0,
      energy: 100,
      maxEnergy: 100,
      cash: 100,
      totalCashEarned: 100,
      snakesReported: 0,
      bitesTaken: 0,
      drinksBought: 0,
      combo: 0,
      comboTimer: 0,
      stunTimer: 0,
      invulnTimer: 0,
      boostTimer: 0,
      shieldTimer: 0,
      reportPoseTimer: 0,
      sprinting: false,
      moving: false
    };

    camera.x = player.x;
    camera.y = player.y;

    snakes = [];
    for (let i = 0; i < MAX_ACTIVE_SNAKES; i++) {
      spawnSnake(true);
    }

    updateHUD();
  }

  function spawnSnake(initial = false) {
    // Pick a campus spot not too close to player or existing snakes
    const spots = [...MAP.SNAKE_SPOTS].sort(() => Math.random() - 0.5);
    let chosen = spots[0];
    for (const s of spots) {
      const distPlayer = Math.hypot(s.x - player.x, s.y - player.y);
      const tooCloseOther = snakes.some((sn) => Math.hypot(sn.x - s.x, sn.y - s.y) < 150);
      if (distPlayer > (initial ? 260 : 340) && !tooCloseOther) {
        chosen = s;
        break;
      }
    }

    // Weight species by how many snakes player already reported
    const prog = Math.min(1, player.snakesReported / 18);
    const roll = Math.random() + prog * 0.35;
    let typeIdx = 0;
    if (roll > 1.05) typeIdx = 3;
    else if (roll > 0.72) typeIdx = 2;
    else if (roll > 0.36) typeIdx = 1;

    const spec = SNAKE_TYPES[typeIdx];
    const jitterX = (Math.random() - 0.5) * 70;
    const jitterY = (Math.random() - 0.5) * 70;
    const pos = MAP.resolveCollisions(chosen.x + jitterX, chosen.y + jitterY, 20);

    snakes.push({
      id: Math.random().toString(36).slice(2),
      spec,
      homeX: pos.x,
      homeY: pos.y,
      x: pos.x,
      y: pos.y,
      angle: Math.random() * Math.PI * 2,
      slitherPhase: Math.random() * 10,
      state: 'patrol', // patrol | coil | lunge | cooldown | escaping
      stateTimer: 0,
      lungeVx: 0,
      lungeVy: 0,
      dodgedAwarded: false,
      zone: chosen.zone
    });
  }

  // Spawn stylized comic popup text
  function addPopup(x, y, text, color = '#ffd60a', scale = 1) {
    popups.push({
      x,
      y,
      vy: -48,
      text,
      color,
      scale,
      life: 1.25,
      maxLife: 1.25
    });
  }

  // Spawn comic burst particles
  function addBurst(x, y, color, count = 14, speed = 170) {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = speed * (0.45 + Math.random() * 0.75);
      particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: 3 + Math.random() * 5,
        color,
        life: 0.42 + Math.random() * 0.25,
        maxLife: 0.65
      });
    }
  }

  // Nearest reportable snake inside Report Ring (and outside/any)
  function getTargetSnake() {
    let best = null;
    let bestDist = Infinity;
    for (const sn of snakes) {
      if (sn.state === 'escaping') continue;
      const d = Math.hypot(sn.x - player.x, sn.y - player.y);
      if (d <= sn.spec.reportR && d < bestDist) {
        best = sn;
        bestDist = d;
      }
    }
    return best;
  }

  // Nearest Energy Drink Shop on running path
  function getNearbyShop() {
    for (const shop of MAP.SHOPS) {
      if (Math.hypot(shop.x - player.x, shop.y - player.y) <= shop.radius) {
        return shop;
      }
    }
    return null;
  }

  function tryReportSnake() {
    if (!running || paused || player.stunTimer > 0) return false;
    const sn = getTargetSnake();
    if (!sn) return false;

    // Report Success!
    sn.state = 'escaping';
    sn.stateTimer = 0.65;

    player.snakesReported += 1;
    player.combo += 1;
    player.comboTimer = 9;
    player.reportPoseTimer = 0.28;

    const comboBonus = player.combo > 1 ? Math.min(100, (player.combo - 1) * 20) : 0;
    const totalReward = sn.spec.reward + comboBonus;
    player.cash += totalReward;
    player.totalCashEarned += totalReward;

    reportFlashTimer = 0.22;
    reportBeam = { x1: player.x, y1: player.y, x2: sn.x, y2: sn.y, timer: 0.26 };

    addBurst(sn.x, sn.y, '#38e54d', 18, 210);
    addBurst(sn.x, sn.y, '#ffd60a', 10, 150);
    addPopup(
      sn.x,
      sn.y - 26,
      comboBonus > 0 ? `REPORTED! +₹${totalReward} (x${player.combo})` : `SNAP! +₹${totalReward}`,
      '#38e54d',
      1.15
    );

    AUDIO.playReport();

    // Maintain campus snake population
    setTimeout(() => {
      if (running) spawnSnake(false);
    }, 600);

    return true;
  }

  function buyDrink(drinkIdx) {
    if (!running || paused) return false;
    const shop = getNearbyShop();
    if (!shop) return false;
    const drink = DRINKS[drinkIdx];
    if (!drink || player.cash < drink.cost) return false;

    player.cash -= drink.cost;
    player.drinksBought += 1;
    player.energy = Math.min(player.maxEnergy, player.energy + drink.energy);
    if (drink.speedBoost > 0) {
      player.boostTimer = Math.max(player.boostTimer, drink.speedBoost);
    }
    if (drink.shield > 0) {
      player.shieldTimer = Math.max(player.shieldTimer, drink.shield);
    }

    addBurst(player.x, player.y, '#00e5ff', 22, 230);
    addBurst(player.x, player.y, '#ffd60a', 14, 170);
    addPopup(player.x, player.y - 34, `GLUG! +${drink.energy} ENERGY ⚡`, '#00e5ff', 1.25);
    AUDIO.playDrink();
    updateHUD();
    return true;
  }

  function quickBuyAffordableDrink() {
    // Picks the strongest drink player can currently afford (or Fizz if low)
    for (let i = DRINKS.length - 1; i >= 0; i--) {
      if (player.cash >= DRINKS[i].cost && (player.energy < 95 || DRINKS[i].speedBoost > 0)) {
        return buyDrink(i);
      }
    }
    return false;
  }

  function triggerSnakeBite(sn) {
    if (player.invulnTimer > 0) return;

    // If Nitro Shield is active, repel the snake harmlessly!
    if (player.shieldTimer > 0) {
      sn.state = 'cooldown';
      sn.stateTimer = 1.6;
      const dx = sn.x - player.x;
      const dy = sn.y - player.y;
      const d = Math.hypot(dx, dy) || 1;
      sn.x += (dx / d) * 38;
      sn.y += (dy / d) * 38;
      addBurst(sn.x, sn.y, '#00e5ff', 12, 160);
      addPopup(player.x, player.y - 30, 'ZAP! REPELLED!', '#00e5ff', 1.05);
      AUDIO.playDodge();
      return;
    }

    // NO DEATH! Bite drains Energy & knocks player back with comic shock
    const drain = sn.spec.biteDrain;
    player.energy = Math.max(0, player.energy - drain);
    player.bitesTaken += 1;
    player.combo = 0;
    player.stunTimer = 0.42;
    player.invulnTimer = 1.35;
    screenShake = 14;

    const dx = player.x - sn.x;
    const dy = player.y - sn.y;
    const d = Math.hypot(dx, dy) || 1;
    player.vx = (dx / d) * 320;
    player.vy = (dy / d) * 320;

    addBurst(player.x, player.y, '#ff2a3c', 22, 240);
    addBurst(player.x, player.y, '#ffd60a', 12, 160);
    addPopup(player.x, player.y - 34, `BITTEN! -${drain} ENERGY!`, '#ff2a3c', 1.3);
    AUDIO.playBite();

    sn.state = 'cooldown';
    sn.stateTimer = 1.7;

    if (player.energy <= 0) {
      endGame();
    }
  }

  function endGame() {
    running = false;
    player.energy = 0;
    updateHUD();
    AUDIO.playGameOver();

    goSnakes.textContent = player.snakesReported;
    goCash.textContent = `₹${player.totalCashEarned}`;
    goDrinks.textContent = player.drinksBought;
    goBites.textContent = player.bitesTaken;

    let rank = 'Campus Jogger';
    if (player.snakesReported >= 25) rank = 'GLIM Legend Snake Whisperer';
    else if (player.snakesReported >= 15) rank = 'Chief Campus Ranger';
    else if (player.snakesReported >= 8) rank = 'Gurukulam Wildlife Scout';
    else if (player.snakesReported >= 3) rank = 'Morning Trail Spotter';
    goRank.textContent = rank;

    hud.classList.add('hidden');
    gameOverScreen.classList.remove('hidden');
  }

  // Update Simulation
  function update(dt) {
    elapsedTime += dt;

    if (screenShake > 0) screenShake = Math.max(0, screenShake - dt * 36);
    if (reportFlashTimer > 0) reportFlashTimer = Math.max(0, reportFlashTimer - dt);
    if (reportBeam) {
      reportBeam.timer -= dt;
      if (reportBeam.timer <= 0) reportBeam = null;
    }

    // Player Timers
    if (player.stunTimer > 0) player.stunTimer = Math.max(0, player.stunTimer - dt);
    if (player.invulnTimer > 0) player.invulnTimer = Math.max(0, player.invulnTimer - dt);
    if (player.boostTimer > 0) player.boostTimer = Math.max(0, player.boostTimer - dt);
    if (player.shieldTimer > 0) player.shieldTimer = Math.max(0, player.shieldTimer - dt);
    if (player.reportPoseTimer > 0) player.reportPoseTimer = Math.max(0, player.reportPoseTimer - dt);
    if (player.comboTimer > 0) {
      player.comboTimer -= dt;
      if (player.comboTimer <= 0) player.combo = 0;
    }

    // Movement Input
    let ix = 0;
    let iy = 0;
    if (keys['KeyW'] || keys['ArrowUp']) iy -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) iy += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) ix -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) ix += 1;

    if (ix === 0 && iy === 0 && pointerMove) {
      const pdx = pointerMove.x - player.x;
      const pdy = pointerMove.y - player.y;
      const pdist = Math.hypot(pdx, pdy);
      if (pdist > 14) {
        ix = pdx / pdist;
        iy = pdy / pdist;
      } else {
        pointerMove = null;
      }
    } else if (ix !== 0 || iy !== 0) {
      pointerMove = null;
    }

    const mag = Math.hypot(ix, iy);
    if (mag > 0) {
      ix /= mag;
      iy /= mag;
    }

    player.sprinting = !!(keys['ShiftLeft'] || keys['ShiftRight']) && mag > 0;
    player.moving = mag > 0 && player.stunTimer <= 0;

    if (player.stunTimer <= 0) {
      let baseSpeed = 235;
      if (player.sprinting) baseSpeed = 325;
      if (player.boostTimer > 0) baseSpeed *= 1.32;
      if (player.energy < 20) baseSpeed *= 0.85; // slightly fatigued below 20%

      player.vx = ix * baseSpeed;
      player.vy = iy * baseSpeed;
      if (mag > 0.05) {
        player.angle = Math.atan2(iy, ix);
        player.stride += dt * (player.sprinting || player.boostTimer > 0 ? 15 : 10.5);
      }
    } else {
      player.vx *= 0.88;
      player.vy *= 0.88;
    }

    const nextPos = MAP.resolveCollisions(
      player.x + player.vx * dt,
      player.y + player.vy * dt,
      player.radius
    );
    player.x = nextPos.x;
    player.y = nextPos.y;

    // Energy Drain (Game ONLY ends when energy hits 0!)
    let drainRate = 0.4; // minimal idle drain
    if (player.moving) {
      drainRate = player.sprinting ? 4.3 : 2.15;
    }
    if (player.boostTimer > 0) {
      drainRate *= 0.6; // Energy drink boosts efficiency too!
    }
    player.energy = Math.max(0, player.energy - drainRate * dt);

    if (player.energy > 0 && player.energy < 22) {
      lowEnergyBeepTimer -= dt;
      if (lowEnergyBeepTimer <= 0) {
        lowEnergyBeepTimer = 1.1;
        AUDIO.playLowEnergy();
      }
    }

    if (player.energy <= 0) {
      endGame();
      return;
    }

    // Comic Speed Lines when sprinting or energy-boosted
    if (player.moving && (player.sprinting || player.boostTimer > 0) && Math.random() < 0.45) {
      speedLines.push({
        x: player.x + (Math.random() - 0.5) * 40,
        y: player.y + (Math.random() - 0.5) * 40,
        angle: player.angle + Math.PI,
        len: 26 + Math.random() * 28,
        life: 0.22,
        color: player.boostTimer > 0 ? '#00e5ff' : '#ffd60a'
      });
    }

    // Update Snakes AI
    for (let i = snakes.length - 1; i >= 0; i--) {
      const sn = snakes[i];
      sn.slitherPhase += dt * 7.5;
      const dist = Math.hypot(player.x - sn.x, player.y - sn.y);

      if (sn.state === 'escaping') {
        sn.stateTimer -= dt;
        sn.x += Math.cos(sn.angle) * 190 * dt;
        sn.y += Math.sin(sn.angle) * 190 * dt;
        if (sn.stateTimer <= 0) {
          snakes.splice(i, 1);
        }
        continue;
      }

      if (sn.state === 'cooldown') {
        sn.stateTimer -= dt;
        if (sn.stateTimer <= 0) sn.state = 'patrol';
      } else if (sn.state === 'patrol') {
        // Gentle patrol around home spot
        const targetAngle = Math.atan2(sn.homeY - sn.y, sn.homeX - sn.x);
        const distHome = Math.hypot(sn.homeX - sn.x, sn.homeY - sn.y);
        if (distHome > 65) {
          sn.angle = targetAngle;
        } else {
          sn.angle += Math.sin(elapsedTime * 1.4 + sn.slitherPhase * 0.1) * 1.2 * dt;
        }
        const sp = sn.spec.speed * 0.55;
        const p = MAP.resolveCollisions(
          sn.x + Math.cos(sn.angle) * sp * dt,
          sn.y + Math.sin(sn.angle) * sp * dt,
          14
        );
        sn.x = p.x;
        sn.y = p.y;

        // If runner enters strike ring, snake coils to warn!
        if (dist < sn.spec.strikeR + 12) {
          sn.state = 'coil';
          sn.stateTimer = 0.44;
          sn.dodgedAwarded = false;
          sn.angle = Math.atan2(player.y - sn.y, player.x - sn.x);
          AUDIO.playHiss();
          addPopup(sn.x, sn.y - 22, 'HISSS!', '#ff2a3c', 0.9);
        }
      } else if (sn.state === 'coil') {
        sn.stateTimer -= dt;
        sn.angle = Math.atan2(player.y - sn.y, player.x - sn.x);
        if (sn.stateTimer <= 0) {
          sn.state = 'lunge';
          sn.stateTimer = 0.24;
          const lungeSpd = 340;
          sn.lungeVx = Math.cos(sn.angle) * lungeSpd;
          sn.lungeVy = Math.sin(sn.angle) * lungeSpd;
        }
      } else if (sn.state === 'lunge') {
        sn.stateTimer -= dt;
        const p = MAP.resolveCollisions(sn.x + sn.lungeVx * dt, sn.y + sn.lungeVy * dt, 14);
        sn.x = p.x;
        sn.y = p.y;

        if (Math.hypot(player.x - sn.x, player.y - sn.y) < player.radius + 15) {
          triggerSnakeBite(sn);
        } else if (sn.stateTimer <= 0) {
          sn.state = 'cooldown';
          sn.stateTimer = 0.95;
          if (!sn.dodgedAwarded && dist < sn.spec.reportR) {
            sn.dodgedAwarded = true;
            player.cash += 25;
            player.totalCashEarned += 25;
            addPopup(player.x, player.y - 26, 'NICE DODGE! +₹25', '#ffd60a', 0.95);
            AUDIO.playDodge();
          }
        }
      }
    }

    // Update Particles & Popups
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.92;
      pt.vy *= 0.92;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }

    for (let i = popups.length - 1; i >= 0; i--) {
      const pp = popups[i];
      pp.y += pp.vy * dt;
      pp.life -= dt;
      if (pp.life <= 0) popups.splice(i, 1);
    }

    for (let i = speedLines.length - 1; i >= 0; i--) {
      speedLines[i].life -= dt;
      if (speedLines[i].life <= 0) speedLines.splice(i, 1);
    }

    // Smooth Camera Follow clamped to world
    const lerp = 1 - Math.exp(-8 * dt);
    camera.x += (player.x - camera.x) * lerp;
    camera.y += (player.y - camera.y) * lerp;

    updateHUD();
  }

  function updateHUD() {
    if (!player) return;
    const pct = Math.max(0, Math.min(100, player.energy));
    energyFill.style.width = `${pct.toFixed(1)}%`;
    energyText.textContent = `${Math.ceil(pct)} / ${player.maxEnergy}`;

    if (pct < 25) {
      energyFill.classList.add('danger');
      heroStateBadge.textContent = 'LOW ENERGY!';
      heroStateBadge.className = 'hero-state-badge low';
    } else if (player.boostTimer > 0 || player.shieldTimer > 0) {
      energyFill.classList.remove('danger');
      heroStateBadge.textContent = 'VOLT BOOST!';
      heroStateBadge.className = 'hero-state-badge boost';
    } else {
      energyFill.classList.remove('danger');
      heroStateBadge.textContent = player.moving ? 'PATROLLING' : 'READY';
      heroStateBadge.className = 'hero-state-badge';
    }

    cashText.textContent = `₹${player.cash}`;
    snakesText.textContent = player.snakesReported;
    bitesText.textContent = player.bitesTaken;
    zoneNameEl.textContent = MAP.getZoneName(player.x, player.y);

    // Active Buff Pill
    const buffs = [];
    if (player.boostTimer > 0) buffs.push(`⚡ SPEED ${player.boostTimer.toFixed(1)}s`);
    if (player.shieldTimer > 0) buffs.push(`🛡️ REPEL ${player.shieldTimer.toFixed(1)}s`);
    if (player.combo > 1) buffs.push(`🔥 COMBO x${player.combo}`);
    if (buffs.length > 0) {
      activeBuffEl.textContent = buffs.join('  •  ');
      activeBuffEl.classList.remove('hidden');
    } else {
      activeBuffEl.classList.add('hidden');
    }

    // Contextual Action Banner & Shop Dock
    const targetSnake = getTargetSnake();
    const nearShop = getNearbyShop();

    if (nearShop) {
      shopDock.classList.remove('hidden');
      drinkButtons.forEach((btn, idx) => {
        btn.disabled = player.cash < DRINKS[idx].cost;
      });
    } else {
      shopDock.classList.add('hidden');
    }

    if (targetSnake) {
      const dist = Math.hypot(targetSnake.x - player.x, targetSnake.y - player.y);
      if (dist <= targetSnake.spec.strikeR + 10) {
        actionBanner.textContent = `⚠️ BACK UP! [SPACE] REPORT ${targetSnake.spec.name.toUpperCase()}!`;
        actionBanner.className = 'action-banner bite-warn';
      } else {
        actionBanner.textContent = `📸 PRESS [SPACE] TO REPORT ${targetSnake.spec.name.toUpperCase()} (+₹${targetSnake.spec.reward})`;
        actionBanner.className = 'action-banner snake-ready';
      }
    } else if (nearShop) {
      actionBanner.textContent = `🥤 ${nearShop.name.toUpperCase()} — PRESS [1 / 2 / 3] OR [F] TO BUY DRINK`;
      actionBanner.className = 'action-banner';
    } else {
      actionBanner.className = 'action-banner hidden';
    }
  }

  // Draw the Comic-Book Animated Main Avatar (Bald jogger in light-blue tee, dark shorts, earphones, watch!)
  function drawRunner(ctx) {
    const p = player;
    const bob = p.moving ? Math.abs(Math.sin(p.stride)) * 3.5 : Math.sin(elapsedTime * 3) * 1;
    const armSwing = p.moving ? Math.sin(p.stride) * 9 : 0;
    const legSwing = p.moving ? Math.sin(p.stride) * 10 : 0;

    ctx.save();
    ctx.translate(p.x, p.y);

    // Invulnerability blink after snake bite
    if (p.invulnTimer > 0 && Math.floor(elapsedTime * 16) % 2 === 0) {
      ctx.globalAlpha = 0.65;
    }

    // Repel Shield / Energy Aura
    if (p.shieldTimer > 0 || p.boostTimer > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, 29 + Math.sin(elapsedTime * 12) * 3, 0, Math.PI * 2);
      ctx.strokeStyle = p.shieldTimer > 0 ? '#00e5ff' : '#ffd60a';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.stroke();
      ctx.restore();
    }

    // Ground comic drop shadow
    ctx.fillStyle = 'rgba(12, 14, 23, 0.48)';
    ctx.beginPath();
    ctx.ellipse(2, 14, 15, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(p.angle);
    ctx.translate(0, -bob * 0.4);

    // Sneakers & Legs (dark running shoes + tan legs + dark athletic shorts)
    // Left leg
    ctx.fillStyle = '#1c202c';
    ctx.strokeStyle = '#0c0e17';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(legSwing * 0.7 + 4, -7, 8, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Right leg
    ctx.beginPath();
    ctx.ellipse(-legSwing * 0.7 + 4, 7, 8, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Dark athletic shorts
    ctx.fillStyle = '#181c28';
    ctx.beginPath();
    ctx.ellipse(-1, 0, 10, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Light Sky-Blue Crew-Neck T-Shirt Torso (matching photo!)
    ctx.fillStyle = '#9ecdf2';
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.stroke();

    // Cel-shaded shadow & highlight on sky-blue tee
    ctx.fillStyle = '#73a9d8';
    ctx.beginPath();
    ctx.ellipse(-3, 4, 7, 10, 0, 0, Math.PI);
    ctx.fill();

    // Arms + Fists + Black Sports Watch on Left Wrist!
    // Left arm (top/left side in local coords -> y = -15)
    ctx.save();
    ctx.translate(armSwing * 0.8, -14);
    ctx.fillStyle = '#c88d65';
    ctx.strokeStyle = '#0c0e17';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(4, 0, 7, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Sports watch on left wrist
    ctx.fillStyle = '#11131a';
    ctx.fillRect(1, -4.5, 4, 9);
    ctx.restore();

    // Right arm (holds smartphone forward if reporting!)
    ctx.save();
    const rArmX = p.reportPoseTimer > 0 ? 11 : -armSwing * 0.8;
    ctx.translate(rArmX, 14);
    ctx.fillStyle = '#c88d65';
    ctx.strokeStyle = '#0c0e17';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(4, 0, 7, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (p.reportPoseTimer > 0) {
      // Glowing smartphone snapping snake alert
      ctx.fillStyle = '#00e5ff';
      ctx.fillRect(9, -4, 6, 8);
      ctx.strokeRect(9, -4, 6, 8);
    }
    ctx.restore();

    // White Wired Earphones cord loop around collar
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(4, -7);
    ctx.quadraticCurveTo(9, 0, 4, 7);
    ctx.stroke();

    // Smooth Shiny Hairless Bald Head with warm tan skin & crisp comic rim highlight
    ctx.fillStyle = '#cc9068';
    ctx.strokeStyle = '#0c0e17';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(2, 0, 9.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glossy comic shine on completely bald dome
    ctx.fillStyle = '#f6cba9';
    ctx.beginPath();
    ctx.ellipse(-0.5, -2.5, 4.6, 3.3, -0.4, 0, Math.PI * 2);
    ctx.fill();

    // White earbud dots on ears
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#0c0e17';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(1, -9, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(1, 9, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  // Draw Stylized Comic Snake with Warning / Report Rings
  function drawSnake(ctx, sn) {
    const dist = Math.hypot(sn.x - player.x, sn.y - player.y);
    const inReport = dist <= sn.spec.reportR;
    const inStrike = dist <= sn.spec.strikeR + 10;

    ctx.save();
    if (sn.state === 'escaping') {
      ctx.globalAlpha = Math.max(0, sn.stateTimer / 0.65);
    }

    // 1. Report Range Ring (dashed green/gold) & Bite Strike Ring (red)
    if (sn.state !== 'escaping') {
      ctx.save();
      ctx.beginPath();
      ctx.arc(sn.x, sn.y, sn.spec.reportR, 0, Math.PI * 2);
      ctx.setLineDash([9, 7]);
      ctx.lineWidth = inReport ? 3.5 : 2;
      ctx.strokeStyle = inReport ? '#38e54d' : 'rgba(255, 214, 10, 0.38)';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(sn.x, sn.y, sn.spec.strikeR, 0, Math.PI * 2);
      ctx.setLineDash([]);
      ctx.fillStyle = sn.state === 'coil' || inStrike ? 'rgba(255, 42, 60, 0.25)' : 'rgba(255, 42, 60, 0.09)';
      ctx.fill();
      ctx.lineWidth = sn.state === 'coil' ? 3.5 : 2;
      ctx.strokeStyle = '#ff2a3c';
      ctx.stroke();
      ctx.restore();
    }

    // 2. Animated Slithering Body Segments
    ctx.save();
    ctx.translate(sn.x, sn.y);
    ctx.rotate(sn.angle);

    const segCount = 8;
    for (let s = segCount - 1; s >= 0; s--) {
      const t = s / segCount;
      const sx = -s * 5.2;
      const sy = Math.sin(sn.slitherPhase - s * 0.85) * (sn.state === 'coil' ? 2.5 : 6 * t + 1.5);
      const r = 7.2 * (1 - t * 0.52);

      ctx.fillStyle = s % 2 === 0 ? sn.spec.bodyColor : sn.spec.stripeColor;
      ctx.strokeStyle = '#0c0e17';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Cobra flared hood if Cobra species
    if (sn.spec.hood) {
      ctx.fillStyle = sn.spec.bodyColor;
      ctx.strokeStyle = '#0c0e17';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(2, 0, 7, 11.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Snake Head
    ctx.fillStyle = sn.spec.bodyColor;
    ctx.strokeStyle = '#0c0e17';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(6, 0, 8.5, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing comic eyes
    ctx.fillStyle = '#ffd60a';
    ctx.beginPath();
    ctx.arc(8.5, -3, 1.8, 0, Math.PI * 2);
    ctx.arc(8.5, 3, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Flickering forked tongue
    if (Math.sin(sn.slitherPhase * 2.2) > 0.1 || sn.state === 'coil') {
      ctx.strokeStyle = '#ff2a3c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.lineTo(21, 0);
      ctx.lineTo(24, -3);
      ctx.moveTo(21, 0);
      ctx.lineTo(24, 3);
      ctx.stroke();
    }
    ctx.restore();

    // Species / Reward Tag
    if (sn.state !== 'escaping') {
      ctx.font = 'bold 11px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      const txt = `${sn.spec.name} (+₹${sn.spec.reward})`;
      const w = ctx.measureText(txt).width + 12;
      ctx.fillStyle = 'rgba(12, 14, 23, 0.85)';
      ctx.fillRect(sn.x - w / 2, sn.y - 34, w, 16);
      ctx.fillStyle = inReport ? '#38e54d' : '#ffd60a';
      ctx.fillText(txt, sn.x, sn.y - 22);
    }

    ctx.restore();
  }

  // Draw Comic Directional Arrows pointing to nearest Snake & nearest Shop (when low energy)
  function drawGuideArrows(ctx, viewW, viewH) {
    // 1. Nearest Snake indicator
    let nearestSnake = null;
    let minD = Infinity;
    for (const sn of snakes) {
      if (sn.state === 'escaping') continue;
      const d = Math.hypot(sn.x - player.x, sn.y - player.y);
      if (d < minD) {
        minD = d;
        nearestSnake = sn;
      }
    }
    if (nearestSnake && minD > 260) {
      drawEdgePointer(ctx, nearestSnake.x, nearestSnake.y, '#38e54d', 'SNAKE', viewW, viewH);
    }

    // 2. Nearest Shop indicator when Energy < 45%
    if (player.energy < 45) {
      let nearestShop = null;
      let minSD = Infinity;
      for (const sh of MAP.SHOPS) {
        const d = Math.hypot(sh.x - player.x, sh.y - player.y);
        if (d < minSD) {
          minSD = d;
          nearestShop = sh;
        }
      }
      if (nearestShop && minSD > 130) {
        drawEdgePointer(ctx, nearestShop.x, nearestShop.y, '#00e5ff', '⚡ DRINK SHOP', viewW, viewH);
      }
    }
  }

  function drawEdgePointer(ctx, tx, ty, color, label, viewW, viewH) {
    const dx = tx - camera.x;
    const dy = ty - camera.y;
    const ang = Math.atan2(dy, dx);
    const padX = viewW * 0.42;
    const padY = viewH * 0.40;
    const px = viewW / 2 + Math.max(-padX, Math.min(padX, Math.cos(ang) * padX));
    const py = viewH / 2 + Math.max(-padY, Math.min(padY, Math.sin(ang) * padY));

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(ang);
    ctx.fillStyle = color;
    ctx.strokeStyle = '#0c0e17';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.lineTo(-10, -10);
    ctx.lineTo(-6, 0);
    ctx.lineTo(-10, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.font = 'bold 11px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#0c0e17';
    ctx.fillRect(px - 42, py + 14, 84, 15);
    ctx.fillStyle = color;
    ctx.fillText(label, px, py + 25);
    ctx.restore();
  }

  // Render Campus Minimap in top-right HUD (matches Master Plan polygon)
  function renderMinimap() {
    const mw = miniCanvas.width;
    const mh = miniCanvas.height;
    const sx = mw / MAP.WORLD_W;
    const sy = mh / MAP.WORLD_H;

    miniCtx.fillStyle = '#0c1218';
    miniCtx.fillRect(0, 0, mw, mh);

    // Master Plan Campus Premises Polygon
    miniCtx.beginPath();
    MAP.BOUNDARY_POLY.forEach((p, idx) =>
      idx === 0 ? miniCtx.moveTo(p[0] * sx, p[1] * sy) : miniCtx.lineTo(p[0] * sx, p[1] * sy)
    );
    miniCtx.closePath();
    miniCtx.fillStyle = '#244a2f';
    miniCtx.fill();
    miniCtx.strokeStyle = '#ffd60a';
    miniCtx.lineWidth = 1.8;
    miniCtx.stroke();

    // Roads
    miniCtx.strokeStyle = '#5e6880';
    miniCtx.lineWidth = 3;
    for (const r of MAP.ROADS) {
      miniCtx.beginPath();
      r.points.forEach((p, idx) =>
        idx === 0 ? miniCtx.moveTo(p[0] * sx, p[1] * sy) : miniCtx.lineTo(p[0] * sx, p[1] * sy)
      );
      miniCtx.stroke();
    }

    // Buildings
    miniCtx.fillStyle = '#d9cbb8';
    for (const b of MAP.BUILDINGS) {
      miniCtx.fillRect(b.x * sx, b.y * sy, Math.max(2, b.w * sx), Math.max(2, b.h * sy));
    }

    // Shops (Cyan squares)
    for (const sh of MAP.SHOPS) {
      miniCtx.fillStyle = '#00e5ff';
      miniCtx.fillRect(sh.x * sx - 3.5, sh.y * sy - 3.5, 7, 7);
    }

    // Snakes (Green/Red dots)
    for (const sn of snakes) {
      if (sn.state === 'escaping') continue;
      miniCtx.fillStyle = sn.state === 'coil' || sn.state === 'lunge' ? '#ff2a3c' : '#38e54d';
      miniCtx.beginPath();
      miniCtx.arc(sn.x * sx, sn.y * sy, 3.2, 0, Math.PI * 2);
      miniCtx.fill();
    }

    // Runner dot
    miniCtx.fillStyle = '#ffd60a';
    miniCtx.strokeStyle = '#0c0e17';
    miniCtx.lineWidth = 1.5;
    miniCtx.beginPath();
    miniCtx.arc(player.x * sx, player.y * sy, 4.5, 0, Math.PI * 2);
    miniCtx.fill();
    miniCtx.stroke();
  }

  // Main Canvas Render
  function render() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.fillStyle = '#0a0d14';
    ctx.fillRect(0, 0, w, h);

    if (!player) {
      ctx.restore();
      return;
    }

    const shakeX = screenShake > 0 ? (Math.random() - 0.5) * screenShake : 0;
    const shakeY = screenShake > 0 ? (Math.random() - 0.5) * screenShake : 0;

    ctx.save();
    ctx.translate(w / 2 - camera.x + shakeX, h / 2 - camera.y + shakeY);

    const nearShop = getNearbyShop();
    MAP.renderWorld(ctx, elapsedTime, player, nearShop ? nearShop.id : null);

    // Speed lines behind runner
    for (const sl of speedLines) {
      ctx.strokeStyle = sl.color;
      ctx.globalAlpha = sl.life / 0.22;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(sl.x, sl.y);
      ctx.lineTo(sl.x + Math.cos(sl.angle) * sl.len, sl.y + Math.sin(sl.angle) * sl.len);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Snakes
    for (const sn of snakes) {
      drawSnake(ctx, sn);
    }

    // Camera report flash beam
    if (reportBeam) {
      ctx.save();
      ctx.globalAlpha = reportBeam.timer / 0.26;
      ctx.strokeStyle = '#00e5ff';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(reportBeam.x1, reportBeam.y1);
      ctx.lineTo(reportBeam.x2, reportBeam.y2);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }

    // Runner Avatar
    drawRunner(ctx);

    // Particles
    for (const pt of particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.strokeStyle = '#0c0e17';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Comic Burst Popups
    for (const pp of popups) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, (pp.life / pp.maxLife) * 1.4);
      ctx.font = `bold ${Math.round(20 * pp.scale)}px "Bangers", cursive`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#0c0e17';
      ctx.strokeText(pp.text, pp.x, pp.y);
      ctx.fillStyle = pp.color;
      ctx.fillText(pp.text, pp.x, pp.y);
      ctx.restore();
    }

    ctx.restore(); // End world transform

    // Screen-space Camera Flash & Low Energy Vignette
    if (reportFlashTimer > 0) {
      ctx.fillStyle = `rgba(255, 255, 255, ${(reportFlashTimer / 0.22) * 0.28})`;
      ctx.fillRect(0, 0, w, h);
    }
    if (player.energy < 25) {
      const pulse = 0.2 + Math.sin(elapsedTime * 8) * 0.12;
      const grad = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.65);
      grad.addColorStop(0, 'rgba(255, 42, 60, 0)');
      grad.addColorStop(1, `rgba(255, 42, 60, ${pulse})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    drawGuideArrows(ctx, w, h);
    renderMinimap();
    ctx.restore();
  }

  function loop(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    if (running && !paused) {
      update(dt);
    }
    render();
    requestAnimationFrame(loop);
  }

  // Event Listeners
  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (!running) return;
    if (e.code === 'Space' || e.code === 'KeyE') {
      e.preventDefault();
      tryReportSnake();
    } else if (e.code === 'Digit1') {
      buyDrink(0);
    } else if (e.code === 'Digit2') {
      buyDrink(1);
    } else if (e.code === 'Digit3') {
      buyDrink(2);
    } else if (e.code === 'KeyF') {
      quickBuyAffordableDrink();
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

  canvas.addEventListener('pointerdown', (e) => {
    if (!running || paused) return;
    const rect = canvas.getBoundingClientRect();
    const wx = e.clientX - rect.left - window.innerWidth / 2 + camera.x;
    const wy = e.clientY - rect.top - window.innerHeight / 2 + camera.y;

    // If user clicks near a reportable snake, trigger report!
    const target = getTargetSnake();
    if (target && Math.hypot(wx - target.x, wy - target.y) < 70) {
      tryReportSnake();
      return;
    }
    pointerMove = { x: wx, y: wy };
  });

  actionBanner.addEventListener('click', () => {
    if (!tryReportSnake()) {
      quickBuyAffordableDrink();
    }
  });

  drinkButtons.forEach((btn, idx) => {
    btn.addEventListener('click', () => buyDrink(idx));
  });

  startBtn.addEventListener('click', () => {
    resetGame();
    running = true;
    paused = false;
    titleScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    hud.classList.remove('hidden');
  });

  restartBtn.addEventListener('click', () => {
    resetGame();
    running = true;
    paused = false;
    gameOverScreen.classList.add('hidden');
    hud.classList.remove('hidden');
  });

  muteBtn.addEventListener('click', () => {
    const m = AUDIO.setMuted(!AUDIO.isMuted());
    muteBtn.textContent = m ? '🔇 MUTED' : '🔊 SOUND';
  });

  howToBtn.addEventListener('click', () => {
    running = false;
    hud.classList.add('hidden');
    titleScreen.classList.remove('hidden');
  });

  // Ensure portrait images never break even if assets/ folder isn't uploaded on static hosting
  function verifyPortraitImages() {
    if (!window.HERO_PORTRAIT_DATA) return;
    document.querySelectorAll('.hero-portrait-img').forEach((img) => {
      if (img.complete && img.naturalWidth === 0) {
        img.src = window.HERO_PORTRAIT_DATA;
      }
    });
  }
  window.addEventListener('load', verifyPortraitImages);

  // Boot loop with preview map behind title screen
  verifyPortraitImages();
  resetGame();
  requestAnimationFrame(loop);
})();
