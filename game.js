// Snakes of "GreatLakes" - Core Game Engine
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
  const treatsText = document.getElementById('treatsText');
  const catsText = document.getElementById('catsText');
  const heroStateBadge = document.getElementById('heroStateBadge');
  const zoneNameEl = document.getElementById('zoneName');
  const activeBuffEl = document.getElementById('activeBuff');
  const actionBanner = document.getElementById('actionBanner');
  const shopDock = document.getElementById('shopDock');
  const shopDockTitle = document.getElementById('shopDockTitle');
  const shopItemsContainer = document.getElementById('shopItemsContainer');

  // Game Over summary fields
  const goSnakes = document.getElementById('goSnakes');
  const goCash = document.getElementById('goCash');
  const goDrinks = document.getElementById('goDrinks');
  const goBites = document.getElementById('goBites');
  const goCats = document.getElementById('goCats');
  const goCatKills = document.getElementById('goCatKills');
  const goRank = document.getElementById('goRank');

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

  const CAT_COATS = {
    ginger: { label: 'Ginger Cat', primary: '#ff8c24', stripe: '#b84a00', ear: '#ffd1a3', eye: '#38e54d', speed: 345, bonusCash: 0 },
    grey: { label: 'Grey Cat', primary: '#8d99ae', stripe: '#4a5568', ear: '#edf2f4', eye: '#ffd60a', speed: 335, bonusCash: 20 },
    black: { label: 'Black Cat', primary: '#1f2433', stripe: '#0b0d14', ear: '#5c647d', eye: '#ffbe0b', speed: 365, bonusCash: 50 }
  };

  const MAX_ACTIVE_SNAKES = 9;

  // Input state
  const keys = {};
  let pointerMove = null;

  // Game State
  let running = false;
  let paused = false;
  let lastTs = 0;
  let elapsedTime = 0;
  let lowEnergyBeepTimer = 0;
  let scanBeepTimer = 0;
  let screenShake = 0;
  let reportFlashTimer = 0;
  let reportBeam = null;

  let player = null;
  let securityState = null;
  let snakes = [];
  let cats = [];
  let particles = [];
  let popups = [];
  let speedLines = [];
  let camera = { x: 1755, y: 650 };

  let lastRenderedShopId = null;

  function resetGame() {
    elapsedTime = 0;
    screenShake = 0;
    reportFlashTimer = 0;
    reportBeam = null;
    lastRenderedShopId = null;
    particles = [];
    popups = [];
    speedLines = [];
    pointerMove = null;

    securityState = {
      scanProgress: 0,
      openTimer: 0
    };

    // Start near B - Chennai Beverages at the Academic Plaza spine
    player = {
      x: 1720,
      y: 665,
      vx: 0,
      vy: 0,
      radius: 17,
      angle: 0,
      stride: 0,
      energy: 100,
      maxEnergy: 100,
      cash: 150,
      totalCashEarned: 150,
      snakesReported: 0,
      bitesTaken: 0,
      drinksBought: 0,
      catTreats: 0,
      catsTamed: 0,
      catKills: 0,
      catSpeedBuff: false,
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

    cats = MAP.CAT_SPAWNS.map((sp, idx) => ({
      id: `cat_${idx}`,
      coat: sp.coat,
      x: sp.x,
      y: sp.y,
      homeX: sp.x,
      homeY: sp.y,
      angle: Math.random() * Math.PI * 2,
      stride: Math.random() * 6,
      tamed: false,
      targetSnakeId: null,
      pounceCooldown: 0,
      kills: 0
    }));

    updateHUD();
  }

  function spawnSnake(initial = false) {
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

    const prog = Math.min(1, player.snakesReported / 18);
    const roll = Math.random() + prog * 0.35;
    let typeIdx = 0;
    if (roll > 1.05) typeIdx = 3;
    else if (roll > 0.72) typeIdx = 2;
    else if (roll > 0.36) typeIdx = 1;

    const spec = SNAKE_TYPES[typeIdx];
    const jitterX = (Math.random() - 0.5) * 65;
    const jitterY = (Math.random() - 0.5) * 65;
    const pos = MAP.resolveCollisions(chosen.x + jitterX, chosen.y + jitterY, 20, false, chosen.x, chosen.y);

    snakes.push({
      id: Math.random().toString(36).slice(2),
      spec,
      homeX: pos.x,
      homeY: pos.y,
      x: pos.x,
      y: pos.y,
      angle: Math.random() * Math.PI * 2,
      slitherPhase: Math.random() * 10,
      state: 'patrol',
      stateTimer: 0,
      lungeVx: 0,
      lungeVy: 0,
      dodgedAwarded: false,
      zone: chosen.zone
    });
  }

  function spawnExtraStrayCat() {
    const coats = ['ginger', 'grey', 'black'];
    const sp = MAP.CAT_SPAWNS[Math.floor(Math.random() * MAP.CAT_SPAWNS.length)];
    const coat = coats[Math.floor(Math.random() * coats.length)];
    const pos = MAP.resolveCollisions(sp.x + (Math.random() - 0.5) * 50, sp.y + (Math.random() - 0.5) * 50, 14, false, sp.x, sp.y);
    cats.push({
      id: `cat_${Math.random().toString(36).slice(2, 7)}`,
      coat,
      x: pos.x,
      y: pos.y,
      homeX: pos.x,
      homeY: pos.y,
      angle: Math.random() * Math.PI * 2,
      stride: 0,
      tamed: false,
      targetSnakeId: null,
      pounceCooldown: 0,
      kills: 0
    });
  }

  function addPopup(x, y, text, color = '#ffd60a', scale = 1) {
    popups.push({
      x,
      y,
      vy: -48,
      text,
      color,
      scale,
      life: 1.3,
      maxLife: 1.3
    });
  }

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

  function getNearbyStrayCat() {
    let best = null;
    let bestDist = Infinity;
    for (const c of cats) {
      if (c.tamed) continue;
      const d = Math.hypot(c.x - player.x, c.y - player.y);
      if (d <= 92 && d < bestDist) {
        best = c;
        bestDist = d;
      }
    }
    return best;
  }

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

    sn.state = 'escaping';
    sn.stateTimer = 0.6;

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
    setTimeout(() => {
      if (running) spawnSnake(false);
    }, 600);
    return true;
  }

  function tryTameCat() {
    if (!running || paused || player.stunTimer > 0) return false;
    const cat = getNearbyStrayCat();
    if (!cat) return false;

    if (player.catTreats <= 0) {
      addPopup(cat.x, cat.y - 26, 'NEED TREATS FROM [D] DD STORE!', '#ff7b00', 1.0);
      return false;
    }

    player.catTreats -= 1;
    player.catsTamed += 1;
    cat.tamed = true;
    cat.pounceCooldown = 0.4;

    const info = CAT_COATS[cat.coat];
    addBurst(cat.x, cat.y, '#ff9f1c', 18, 200);
    addBurst(cat.x, cat.y, '#00e5ff', 10, 150);
    addPopup(cat.x, cat.y - 30, `MEOW! TAMED ${info.label.toUpperCase()}! 🐱`, '#00e5ff', 1.2);
    AUDIO.playMeow();

    // Ensure campus always has stray cats around if player wants a squad
    if (cats.filter((c) => !c.tamed).length < 2) {
      setTimeout(() => {
        if (running) spawnExtraStrayCat();
      }, 2500);
    }

    updateHUD();
    return true;
  }

  function buyShopItem(itemIdx) {
    if (!running || paused) return false;
    const shop = getNearbyShop();
    if (!shop) return false;
    const item = shop.items[itemIdx];
    if (!item || player.cash < item.cost) return false;

    player.cash -= item.cost;
    player.drinksBought += 1;

    if (shop.category === 'pet') {
      if (item.treats) player.catTreats += item.treats;
      if (item.energy) player.energy = Math.min(player.maxEnergy, player.energy + item.energy);
      if (item.catBuff) player.catSpeedBuff = true;

      addBurst(player.x, player.y, '#ff7b00', 20, 210);
      addPopup(
        player.x,
        player.y - 34,
        item.catBuff ? `BELL EQUIPPED! +${item.treats} TREAT 🐱` : `+${item.treats} CAT TREAT! FIND A STRAY CAT`,
        '#ff9f1c',
        1.15
      );
      AUDIO.playMeow();
    } else {
      player.energy = Math.min(player.maxEnergy, player.energy + item.energy);
      if (item.speedBoost > 0) player.boostTimer = Math.max(player.boostTimer, item.speedBoost);
      if (item.shield > 0) player.shieldTimer = Math.max(player.shieldTimer, item.shield);

      addBurst(player.x, player.y, '#00e5ff', 22, 230);
      addBurst(player.x, player.y, '#ffd60a', 14, 170);
      addPopup(player.x, player.y - 34, `${item.name.toUpperCase()}! +${item.energy}⚡`, '#00e5ff', 1.2);
      AUDIO.playDrink();
    }

    updateHUD();
    return true;
  }

  function quickBuyAffordableItem() {
    const shop = getNearbyShop();
    if (!shop) return false;
    for (let i = shop.items.length - 1; i >= 0; i--) {
      if (player.cash >= shop.items[i].cost) {
        return buyShopItem(i);
      }
    }
    return false;
  }

  function triggerSnakeBite(sn) {
    if (player.invulnTimer > 0) return;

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

    // NO DEATH! Bite drains Energy only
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
    goCats.textContent = player.catsTamed;
    goCatKills.textContent = player.catKills;

    let rank = 'Campus Jogger';
    if (player.snakesReported >= 25) rank = 'GLIM Legend Snake Whisperer';
    else if (player.snakesReported >= 15) rank = 'Chief Campus Ranger';
    else if (player.snakesReported >= 8) rank = 'Gurukulam Wildlife Scout';
    else if (player.snakesReported >= 3) rank = 'Morning Trail Spotter';
    goRank.textContent = rank;

    hud.classList.add('hidden');
    gameOverScreen.classList.remove('hidden');
  }

  // Update Security Checkpoint S Scanning
  function updateSecurityGate(dt) {
    const sg = MAP.SECURITY_GATE;
    if (securityState.openTimer > 0) {
      securityState.openTimer = Math.max(0, securityState.openTimer - dt);
      securityState.scanProgress = 0;
      return;
    }

    const dist = Math.hypot(player.x - sg.x, player.y - sg.y);
    if (dist <= sg.radius) {
      securityState.scanProgress = Math.min(1, securityState.scanProgress + dt / sg.scanDuration);
      scanBeepTimer -= dt;
      if (scanBeepTimer <= 0) {
        scanBeepTimer = 0.38;
        AUDIO.playScanTick();
      }
      if (securityState.scanProgress >= 1) {
        securityState.openTimer = sg.openDuration;
        securityState.scanProgress = 0;
        addBurst(sg.x, sg.y, '#38e54d', 16, 190);
        addPopup(sg.x, sg.y - 34, '✅ SECURITY CLEARED! GATE OPEN', '#38e54d', 1.15);
        AUDIO.playGateOpen();
      }
    } else {
      securityState.scanProgress = Math.max(0, securityState.scanProgress - dt * 1.8);
    }
  }

  // Update Cats (Stray wander + Tamed snake-hunting companions!)
  function updateCats(dt) {
    for (let idx = 0; idx < cats.length; idx++) {
      const cat = cats[idx];
      if (cat.pounceCooldown > 0) cat.pounceCooldown = Math.max(0, cat.pounceCooldown - dt);

      if (!cat.tamed) {
        // Stray cat wanders near its home lawn
        const dHome = Math.hypot(cat.homeX - cat.x, cat.homeY - cat.y);
        if (dHome > 60) {
          cat.angle = Math.atan2(cat.homeY - cat.y, cat.homeX - cat.x);
        } else {
          cat.angle += Math.sin(elapsedTime * 1.8 + idx) * 1.3 * dt;
        }
        const spd = 42;
        const next = MAP.resolveCollisions(
          cat.x + Math.cos(cat.angle) * spd * dt,
          cat.y + Math.sin(cat.angle) * spd * dt,
          12,
          false,
          cat.x,
          cat.y
        );
        cat.x = next.x;
        cat.y = next.y;
        cat.stride += dt * 5;
        continue;
      }

      // Tamed Cat: hunts nearby snakes on player's behalf!
      const coatInfo = CAT_COATS[cat.coat];
      const huntSpeed = coatInfo.speed * (player.catSpeedBuff ? 1.35 : 1);

      let targetSnake = null;
      let bestDist = 360;
      for (const sn of snakes) {
        if (sn.state === 'escaping') continue;
        // Stay on same side of closed Security wall unless gate is open
        const sameSide =
          (MAP.isInsideCampus(sn.x, sn.y) === MAP.isInsideCampus(player.x, player.y)) ||
          securityState.openTimer > 0;
        if (!sameSide) continue;

        const dPlayer = Math.hypot(sn.x - player.x, sn.y - player.y);
        if (dPlayer < bestDist) {
          bestDist = dPlayer;
          targetSnake = sn;
        }
      }

      const gateOpen = securityState.openTimer > 0;

      if (targetSnake && cat.pounceCooldown <= 0) {
        const dx = targetSnake.x - cat.x;
        const dy = targetSnake.y - cat.y;
        const d = Math.hypot(dx, dy) || 1;
        cat.angle = Math.atan2(dy, dx);
        cat.stride += dt * 16;

        const next = MAP.resolveCollisions(
          cat.x + (dx / d) * huntSpeed * dt,
          cat.y + (dy / d) * huntSpeed * dt,
          12,
          gateOpen,
          cat.x,
          cat.y
        );
        cat.x = next.x;
        cat.y = next.y;

        // Pounce & Kill Snake on player's behalf!
        if (Math.hypot(targetSnake.x - cat.x, targetSnake.y - cat.y) < 28) {
          targetSnake.state = 'escaping';
          targetSnake.stateTimer = 0.25;
          cat.pounceCooldown = 1.25;
          cat.kills += 1;

          player.snakesReported += 1;
          player.catKills += 1;
          const reward = targetSnake.spec.reward + coatInfo.bonusCash;
          player.cash += reward;
          player.totalCashEarned += reward;

          addBurst(targetSnake.x, targetSnake.y, coatInfo.primary, 16, 200);
          addBurst(targetSnake.x, targetSnake.y, '#ffd60a', 10, 140);
          addPopup(
            targetSnake.x,
            targetSnake.y - 26,
            `🐱 ${coatInfo.label.toUpperCase()} KILL! +₹${reward}`,
            '#00e5ff',
            1.15
          );
          AUDIO.playCatKill();

          setTimeout(() => {
            if (running) spawnSnake(false);
          }, 700);
        }
      } else {
        // Follow player smoothly in pet formation
        const tamedList = cats.filter((c) => c.tamed);
        const myIdx = tamedList.indexOf(cat);
        const slotAngle = player.angle + Math.PI + ((myIdx - (tamedList.length - 1) / 2) * 0.75);
        const followX = player.x + Math.cos(slotAngle) * 58;
        const followY = player.y + Math.sin(slotAngle) * 58;

        const dx = followX - cat.x;
        const dy = followY - cat.y;
        const d = Math.hypot(dx, dy);

        // If player passed through Security Gate and cat got slightly behind, warp through when close/open
        if (d > 420 && gateOpen) {
          cat.x = player.x - 20;
          cat.y = player.y;
        } else if (d > 14) {
          cat.angle = Math.atan2(dy, dx);
          const spd = Math.min(275, d * 4.5);
          cat.stride += dt * 11;
          const next = MAP.resolveCollisions(
            cat.x + (dx / d) * spd * dt,
            cat.y + (dy / d) * spd * dt,
            12,
            gateOpen,
            cat.x,
            cat.y
          );
          cat.x = next.x;
          cat.y = next.y;
        }
      }
    }
  }

  function update(dt) {
    elapsedTime += dt;

    if (screenShake > 0) screenShake = Math.max(0, screenShake - dt * 36);
    if (reportFlashTimer > 0) reportFlashTimer = Math.max(0, reportFlashTimer - dt);
    if (reportBeam) {
      reportBeam.timer -= dt;
      if (reportBeam.timer <= 0) reportBeam = null;
    }

    if (player.stunTimer > 0) player.stunTimer = Math.max(0, player.stunTimer - dt);
    if (player.invulnTimer > 0) player.invulnTimer = Math.max(0, player.invulnTimer - dt);
    if (player.boostTimer > 0) player.boostTimer = Math.max(0, player.boostTimer - dt);
    if (player.shieldTimer > 0) player.shieldTimer = Math.max(0, player.shieldTimer - dt);
    if (player.reportPoseTimer > 0) player.reportPoseTimer = Math.max(0, player.reportPoseTimer - dt);
    if (player.comboTimer > 0) {
      player.comboTimer -= dt;
      if (player.comboTimer <= 0) player.combo = 0;
    }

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
      let baseSpeed = 240;
      if (player.sprinting) baseSpeed = 330;
      if (player.boostTimer > 0) baseSpeed *= 1.32;
      if (player.energy < 20) baseSpeed *= 0.85;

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

    const gateOpen = securityState.openTimer > 0;
    const prevX = player.x;
    const prevY = player.y;
    const nextPos = MAP.resolveCollisions(
      player.x + player.vx * dt,
      player.y + player.vy * dt,
      player.radius,
      gateOpen,
      prevX,
      prevY
    );
    player.x = nextPos.x;
    player.y = nextPos.y;

    updateSecurityGate(dt);

    let drainRate = 0.38;
    if (player.moving) {
      drainRate = player.sprinting ? 4.2 : 2.1;
    }
    if (player.boostTimer > 0) drainRate *= 0.6;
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

    // Update Snakes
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
        const targetAngle = Math.atan2(sn.homeY - sn.y, sn.homeX - sn.x);
        const distHome = Math.hypot(sn.homeX - sn.x, sn.homeY - sn.y);
        if (distHome > 65) sn.angle = targetAngle;
        else sn.angle += Math.sin(elapsedTime * 1.4 + sn.slitherPhase * 0.1) * 1.2 * dt;

        const sp = sn.spec.speed * 0.55;
        const p = MAP.resolveCollisions(
          sn.x + Math.cos(sn.angle) * sp * dt,
          sn.y + Math.sin(sn.angle) * sp * dt,
          14,
          false,
          sn.x,
          sn.y
        );
        sn.x = p.x;
        sn.y = p.y;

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
        const p = MAP.resolveCollisions(sn.x + sn.lungeVx * dt, sn.y + sn.lungeVy * dt, 14, false, sn.x, sn.y);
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

    updateCats(dt);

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

    const lerp = 1 - Math.exp(-8 * dt);
    camera.x += (player.x - camera.x) * lerp;
    camera.y += (player.y - camera.y) * lerp;

    updateHUD();
  }

  function renderShopDock(shop) {
    if (!shop) {
      shopDock.classList.add('hidden');
      lastRenderedShopId = null;
      return;
    }

    shopDock.classList.remove('hidden');
    if (lastRenderedShopId !== shop.id) {
      lastRenderedShopId = shop.id;
      shopDockTitle.textContent = shop.name.toUpperCase();
      shopDockTitle.style.color = shop.accent;
      shopItemsContainer.innerHTML = '';

      shop.items.forEach((item, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'drink-btn';
        btn.innerHTML = `<span class="d-name">[${idx + 1}] ${item.name} — ₹${item.cost}</span><span class="d-meta">${item.desc}</span>`;
        btn.addEventListener('click', () => buyShopItem(idx));
        shopItemsContainer.appendChild(btn);
      });
    }

    const buttons = shopItemsContainer.querySelectorAll('.drink-btn');
    shop.items.forEach((item, idx) => {
      if (buttons[idx]) buttons[idx].disabled = player.cash < item.cost;
    });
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
      heroStateBadge.textContent = 'POWER BOOST!';
      heroStateBadge.className = 'hero-state-badge boost';
    } else {
      energyFill.classList.remove('danger');
      heroStateBadge.textContent = player.moving ? 'PATROLLING' : 'READY';
      heroStateBadge.className = 'hero-state-badge';
    }

    cashText.textContent = `₹${player.cash}`;
    snakesText.textContent = player.snakesReported;
    bitesText.textContent = player.bitesTaken;
    treatsText.textContent = player.catTreats;
    catsText.textContent = player.catsTamed;
    zoneNameEl.textContent = MAP.getZoneName(player.x, player.y);

    const buffs = [];
    if (player.boostTimer > 0) buffs.push(`⚡ SPEED ${player.boostTimer.toFixed(1)}s`);
    if (player.shieldTimer > 0) buffs.push(`🛡️ REPEL ${player.shieldTimer.toFixed(1)}s`);
    if (player.catSpeedBuff) buffs.push(`🔔 CAT HUNTER BOOST`);
    if (player.combo > 1) buffs.push(`🔥 COMBO x${player.combo}`);
    if (buffs.length > 0) {
      activeBuffEl.textContent = buffs.join('  •  ');
      activeBuffEl.classList.remove('hidden');
    } else {
      activeBuffEl.classList.add('hidden');
    }

    const targetSnake = getTargetSnake();
    const nearCat = getNearbyStrayCat();
    const nearShop = getNearbyShop();
    const sg = MAP.SECURITY_GATE;
    const nearSec = Math.hypot(player.x - sg.x, player.y - sg.y) <= sg.radius + 14;

    renderShopDock(nearShop);

    if (targetSnake) {
      const dist = Math.hypot(targetSnake.x - player.x, targetSnake.y - player.y);
      if (dist <= targetSnake.spec.strikeR + 10) {
        actionBanner.textContent = `⚠️ BACK UP! [SPACE] REPORT ${targetSnake.spec.name.toUpperCase()}!`;
        actionBanner.className = 'action-banner bite-warn';
      } else {
        actionBanner.textContent = `📸 PRESS [SPACE] TO REPORT ${targetSnake.spec.name.toUpperCase()} (+₹${targetSnake.spec.reward})`;
        actionBanner.className = 'action-banner snake-ready';
      }
    } else if (nearCat) {
      const coat = CAT_COATS[nearCat.coat].label.toUpperCase();
      if (player.catTreats > 0) {
        actionBanner.textContent = `🐱 PRESS [T] TO TAME ${coat} (1 TREAT)`;
        actionBanner.className = 'action-banner tame-ready';
      } else {
        actionBanner.textContent = `🐱 STRAY ${coat} — BUY CAT TREATS AT [D] DD STORE!`;
        actionBanner.className = 'action-banner';
      }
    } else if (nearSec && securityState.openTimer <= 0) {
      const pctScan = Math.round(securityState.scanProgress * 100);
      actionBanner.textContent = `🛡️ SECURITY CHECKPOINT (S) — WAIT TO SCAN (${pctScan}%)`;
      actionBanner.className = 'action-banner security-scan';
    } else if (nearSec && securityState.openTimer > 0) {
      actionBanner.textContent = `✅ SECURITY OPEN (${securityState.openTimer.toFixed(1)}s) — PASS THROUGH TO OUTSIDE / CAMPUS!`;
      actionBanner.className = 'action-banner snake-ready';
    } else if (nearShop) {
      actionBanner.textContent = `🛒 ${nearShop.name.toUpperCase()} — PRESS [1–${nearShop.items.length}] OR [F]`;
      actionBanner.className = 'action-banner';
    } else {
      actionBanner.className = 'action-banner hidden';
    }
  }

  // Draw Comic-Inked Hairless Runner Avatar
  function drawRunner(ctx) {
    const p = player;
    const bob = p.moving ? Math.abs(Math.sin(p.stride)) * 3.5 : Math.sin(elapsedTime * 3) * 1;
    const armSwing = p.moving ? Math.sin(p.stride) * 9 : 0;
    const legSwing = p.moving ? Math.sin(p.stride) * 10 : 0;

    ctx.save();
    ctx.translate(p.x, p.y);

    if (p.invulnTimer > 0 && Math.floor(elapsedTime * 16) % 2 === 0) {
      ctx.globalAlpha = 0.65;
    }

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

    ctx.fillStyle = 'rgba(12, 14, 23, 0.48)';
    ctx.beginPath();
    ctx.ellipse(2, 14, 15, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(p.angle);
    ctx.translate(0, -bob * 0.4);

    // Dark Sneakers & Shorts
    ctx.fillStyle = '#1c202c';
    ctx.strokeStyle = '#0c0e17';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(legSwing * 0.7 + 4, -7, 8, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(-legSwing * 0.7 + 4, 7, 8, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#181c28';
    ctx.beginPath();
    ctx.ellipse(-1, 0, 10, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Light Sky-Blue Crew-Neck T-Shirt
    ctx.fillStyle = '#9ecdf2';
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#73a9d8';
    ctx.beginPath();
    ctx.ellipse(-3, 4, 7, 10, 0, 0, Math.PI);
    ctx.fill();

    // Left arm + Black Watch
    ctx.save();
    ctx.translate(armSwing * 0.8, -14);
    ctx.fillStyle = '#c88d65';
    ctx.strokeStyle = '#0c0e17';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(4, 0, 7, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#11131a';
    ctx.fillRect(1, -4.5, 4, 9);
    ctx.restore();

    // Right arm + Smartphone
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
      ctx.fillStyle = '#00e5ff';
      ctx.fillRect(9, -4, 6, 8);
      ctx.strokeRect(9, -4, 6, 8);
    }
    ctx.restore();

    // White Earphone cord
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(4, -7);
    ctx.quadraticCurveTo(9, 0, 4, 7);
    ctx.stroke();

    // Completely Hairless Smooth Bald Head
    ctx.fillStyle = '#cc9068';
    ctx.strokeStyle = '#0c0e17';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(2, 0, 9.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f6cba9';
    ctx.beginPath();
    ctx.ellipse(-0.5, -2.5, 4.6, 3.3, -0.4, 0, Math.PI * 2);
    ctx.fill();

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

  // Draw Campus Cats (Ginger, Grey, Black)
  function drawCat(ctx, cat) {
    const c = CAT_COATS[cat.coat];
    const dist = Math.hypot(cat.x - player.x, cat.y - player.y);

    ctx.save();
    ctx.translate(cat.x, cat.y);

    // Stray Tame Hint Ring
    if (!cat.tamed && dist <= 130) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = player.catTreats > 0 ? '#ffd60a' : '#ff7b00';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    // Shadow
    ctx.fillStyle = 'rgba(12, 14, 23, 0.38)';
    ctx.beginPath();
    ctx.ellipse(2, 8, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.rotate(cat.angle);

    // Swishing Tail
    const wag = Math.sin(elapsedTime * 7 + cat.stride) * 6;
    ctx.strokeStyle = '#0c0e17';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-9, 0);
    ctx.quadraticCurveTo(-18, wag, -22, wag * 0.7);
    ctx.stroke();
    ctx.strokeStyle = c.primary;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Cat Torso
    ctx.fillStyle = c.primary;
    ctx.strokeStyle = '#0c0e17';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(-2, 0, 10, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Stripes for ginger/grey
    ctx.strokeStyle = c.stripe;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-4, -5); ctx.lineTo(-4, 5);
    ctx.moveTo(0, -6); ctx.lineTo(0, 6);
    ctx.stroke();

    // Tamed Collar
    if (cat.tamed) {
      ctx.strokeStyle = '#00e5ff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(5, -6);
      ctx.lineTo(5, 6);
      ctx.stroke();
    }

    // Cat Head
    ctx.fillStyle = c.primary;
    ctx.strokeStyle = '#0c0e17';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(8, 0, 7.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pointy Ears
    ctx.fillStyle = c.primary;
    for (const ey of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(6, ey * 4.5);
      ctx.lineTo(4, ey * 10);
      ctx.lineTo(11, ey * 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Glowing Eyes
    ctx.fillStyle = c.eye;
    ctx.beginPath();
    ctx.arc(11.5, -2.5, 1.6, 0, Math.PI * 2);
    ctx.arc(11.5, 2.5, 1.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Nameplate
    ctx.font = 'bold 10px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    const tag = cat.tamed ? `★ ${c.label.toUpperCase()}` : `STRAY ${c.label.toUpperCase()}`;
    const w = ctx.measureText(tag).width + 10;
    ctx.fillStyle = 'rgba(12, 14, 23, 0.84)';
    ctx.fillRect(-w / 2, -26, w, 14);
    ctx.fillStyle = cat.tamed ? '#00e5ff' : '#ffd60a';
    ctx.fillText(tag, 0, -16);

    ctx.restore();
  }

  function drawSnake(ctx, sn) {
    const dist = Math.hypot(sn.x - player.x, sn.y - player.y);
    const inReport = dist <= sn.spec.reportR;
    const inStrike = dist <= sn.spec.strikeR + 10;

    ctx.save();
    if (sn.state === 'escaping') {
      ctx.globalAlpha = Math.max(0, sn.stateTimer / 0.6);
    }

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

    if (sn.spec.hood) {
      ctx.fillStyle = sn.spec.bodyColor;
      ctx.strokeStyle = '#0c0e17';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(2, 0, 7, 11.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.fillStyle = sn.spec.bodyColor;
    ctx.strokeStyle = '#0c0e17';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(6, 0, 8.5, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffd60a';
    ctx.beginPath();
    ctx.arc(8.5, -3, 1.8, 0, Math.PI * 2);
    ctx.arc(8.5, 3, 1.8, 0, Math.PI * 2);
    ctx.fill();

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

  function drawGuideArrows(ctx, viewW, viewH) {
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

    if (player.energy < 45) {
      let nearestShop = null;
      let minSD = Infinity;
      for (const sh of MAP.SHOPS) {
        if (sh.category === 'pet') continue;
        const d = Math.hypot(sh.x - player.x, sh.y - player.y);
        if (d < minSD) {
          minSD = d;
          nearestShop = sh;
        }
      }
      if (nearestShop && minSD > 130) {
        drawEdgePointer(ctx, nearestShop.x, nearestShop.y, '#00e5ff', `[${nearestShop.code}] ENERGY`, viewW, viewH);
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

  function renderMinimap() {
    const mw = miniCanvas.width;
    const mh = miniCanvas.height;
    const sx = mw / MAP.WORLD_W;
    const sy = mh / MAP.WORLD_H;

    miniCtx.fillStyle = '#0c1218';
    miniCtx.fillRect(0, 0, mw, mh);

    miniCtx.beginPath();
    MAP.OUTER_POLY.forEach((p, idx) =>
      idx === 0 ? miniCtx.moveTo(p[0] * sx, p[1] * sy) : miniCtx.lineTo(p[0] * sx, p[1] * sy)
    );
    miniCtx.closePath();
    miniCtx.fillStyle = '#1b2b24';
    miniCtx.fill();
    miniCtx.strokeStyle = '#38e54d';
    miniCtx.lineWidth = 1.6;
    miniCtx.stroke();

    // Inner Campus Polygon highlight
    miniCtx.beginPath();
    MAP.CAMPUS_POLY.forEach((p, idx) =>
      idx === 0 ? miniCtx.moveTo(p[0] * sx, p[1] * sy) : miniCtx.lineTo(p[0] * sx, p[1] * sy)
    );
    miniCtx.closePath();
    miniCtx.fillStyle = '#244a2f';
    miniCtx.fill();

    miniCtx.strokeStyle = '#5e6880';
    miniCtx.lineWidth = 2.4;
    for (const r of MAP.ROADS) {
      miniCtx.beginPath();
      r.points.forEach((p, idx) =>
        idx === 0 ? miniCtx.moveTo(p[0] * sx, p[1] * sy) : miniCtx.lineTo(p[0] * sx, p[1] * sy)
      );
      miniCtx.stroke();
    }

    miniCtx.fillStyle = '#d9cbb8';
    for (const b of MAP.BUILDINGS) {
      miniCtx.fillRect(b.x * sx, b.y * sy, Math.max(2, b.w * sx), Math.max(2, b.h * sy));
    }

    // Diagonal Campus Dividing Wall & S Gate
    miniCtx.strokeStyle = '#ffd60a';
    miniCtx.lineWidth = 1.8;
    miniCtx.beginPath();
    MAP.DIVIDER_WALL.forEach((p, idx) =>
      idx === 0 ? miniCtx.moveTo(p[0] * sx, p[1] * sy) : miniCtx.lineTo(p[0] * sx, p[1] * sy)
    );
    miniCtx.stroke();

    const sg = MAP.SECURITY_GATE;
    miniCtx.fillStyle = securityState.openTimer > 0 ? '#38e54d' : '#ff2a3c';
    miniCtx.beginPath();
    miniCtx.arc(sg.x * sx, sg.y * sy, 3.8, 0, Math.PI * 2);
    miniCtx.fill();

    // Shops A, B, C, D
    for (const sh of MAP.SHOPS) {
      miniCtx.fillStyle = sh.accent;
      miniCtx.fillRect(sh.x * sx - 3, sh.y * sy - 3, 6, 6);
    }

    // Cats
    for (const c of cats) {
      miniCtx.fillStyle = c.tamed ? '#00e5ff' : '#ff9f1c';
      miniCtx.fillRect(c.x * sx - 2, c.y * sy - 2, 4, 4);
    }

    // Snakes
    for (const sn of snakes) {
      if (sn.state === 'escaping') continue;
      miniCtx.fillStyle = sn.state === 'coil' || sn.state === 'lunge' ? '#ff2a3c' : '#38e54d';
      miniCtx.beginPath();
      miniCtx.arc(sn.x * sx, sn.y * sy, 2.8, 0, Math.PI * 2);
      miniCtx.fill();
    }

    // Runner
    miniCtx.fillStyle = '#ffd60a';
    miniCtx.strokeStyle = '#0c0e17';
    miniCtx.lineWidth = 1.5;
    miniCtx.beginPath();
    miniCtx.arc(player.x * sx, player.y * sy, 4, 0, Math.PI * 2);
    miniCtx.fill();
    miniCtx.stroke();
  }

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
    MAP.renderWorld(ctx, elapsedTime, player, nearShop ? nearShop.id : null, securityState);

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

    for (const sn of snakes) {
      drawSnake(ctx, sn);
    }

    for (const cat of cats) {
      drawCat(ctx, cat);
    }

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

    drawRunner(ctx);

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

    ctx.restore();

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

  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (!running) return;
    if (e.code === 'Space' || e.code === 'KeyE') {
      e.preventDefault();
      tryReportSnake();
    } else if (e.code === 'KeyT') {
      e.preventDefault();
      tryTameCat();
    } else if (e.code === 'Digit1') {
      buyShopItem(0);
    } else if (e.code === 'Digit2') {
      buyShopItem(1);
    } else if (e.code === 'Digit3') {
      buyShopItem(2);
    } else if (e.code === 'Digit4') {
      buyShopItem(3);
    } else if (e.code === 'KeyF') {
      quickBuyAffordableItem();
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

    const target = getTargetSnake();
    if (target && Math.hypot(wx - target.x, wy - target.y) < 70) {
      tryReportSnake();
      return;
    }
    const stray = getNearbyStrayCat();
    if (stray && Math.hypot(wx - stray.x, wy - stray.y) < 55) {
      tryTameCat();
      return;
    }
    pointerMove = { x: wx, y: wy };
  });

  actionBanner.addEventListener('click', () => {
    if (!tryReportSnake()) {
      if (!tryTameCat()) {
        quickBuyAffordableItem();
      }
    }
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

  function verifyPortraitImages() {
    if (!window.HERO_PORTRAIT_DATA) return;
    document.querySelectorAll('.hero-portrait-img').forEach((img) => {
      if (img.complete && img.naturalWidth === 0) {
        img.src = window.HERO_PORTRAIT_DATA;
      }
    });
  }
  window.addEventListener('load', verifyPortraitImages);

  verifyPortraitImages();
  resetGame();
  requestAnimationFrame(loop);
})();
