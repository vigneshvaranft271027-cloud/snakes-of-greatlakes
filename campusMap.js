// Great Lakes Institute of Management (Chennai Campus) - Annotated Master Plan Map
// Positions of A (Akka Shop), B (Chennai Beverages), C (Chatter Box), D (DD Store),
// E (Executive Hostel), K (Kurunji), M (Mullai), and S (Security) matched to user reference image.

window.CAMPUS_MAP = (() => {
  const WORLD_W = 3520;
  const WORLD_H = 1350;

  // Inner Campus Dividing Wall separating Campus (NW) from Outside ECR Zone (SE)
  // Accessed ONLY through Security Gate S at (2475, 805)
  const DIVIDER_WALL = [
    [2905, 390],
    [2475, 805],
    [2005, 1145]
  ];

  // Overall Playable Outer Perimeter (Campus + Outside ECR Hangout Strip along SE)
  const OUTER_POLY = [
    [300, 400],
    [1435, 400],
    [1435, 85],
    [3360, 85],
    [3360, 330],
    [2815, 975],
    [2240, 1230],
    [1965, 1145],
    [1500, 1188],
    [1065, 1212],
    [800, 1162],
    [545, 990],
    [305, 815]
  ];

  // Campus Wall Perimeter (for minimap & visual inner campus highlight)
  const CAMPUS_POLY = [
    [300, 400],
    [1435, 400],
    [1435, 85],
    [2755, 85],
    [2905, 390],
    [2475, 805],
    [2005, 1145],
    [1965, 1145],
    [1500, 1188],
    [1065, 1212],
    [800, 1162],
    [545, 990],
    [305, 815]
  ];

  // Security Checkpoint Gate (S) - ONLY passage between Campus and Outside ECR Strip (A & C)
  const SECURITY_GATE = {
    id: 'security_s',
    name: 'S - Security Checkpoint',
    x: 2475,
    y: 805,
    radius: 74,
    apertureR: 54,
    scanDuration: 1.5,
    openDuration: 5.5
  };

  const PREMISES = {
    minX: 300,
    minY: 85,
    maxX: 3360,
    maxY: 1230
  };

  // Paved Campus Road & Running Path Network
  const ROADS = [
    // 1. Inside ECR Entrance Drive (from Control Room area into Academic Ring)
    {
      type: 'road',
      points: [[2795, 295], [2700, 325], [2605, 415], [2505, 520]],
      width: 38
    },
    // 2. Security (S) Cross-Gate Road -> Outside ECR Highway connecting C (NE) and A (SW)
    {
      type: 'road',
      points: [[2375, 765], [2475, 805], [2575, 845]],
      width: 40
    },
    // 2b. Outside ECR Highway running NE to C (Chatter Box) and SW to A (Akka Shop)
    {
      type: 'road',
      points: [[3075, 215], [2850, 560], [2575, 845], [2615, 920], [2425, 1065]],
      width: 42
    },
    // 3. Academic Complex Outer Perimeter Ring Road
    {
      type: 'road',
      points: [
        [1750, 665], [1750, 445], [1925, 378], [2295, 378],
        [2475, 480], [2505, 520], [2445, 725], [2310, 885],
        [2135, 955], [1885, 945], [1750, 780], [1750, 665]
      ],
      width: 36
    },
    // 4. Main East-West Campus Spine Avenue
    {
      type: 'road',
      points: [[320, 695], [1325, 695], [1405, 665], [1750, 665]],
      width: 42
    },
    // 5. Central Hostel North T-Boulevard
    {
      type: 'road',
      points: [[925, 695], [925, 495]],
      width: 34
    },
    // 6. Upper Hostel & Faculty Promenade Walkway
    {
      type: 'path',
      points: [[325, 512], [1285, 512]],
      width: 24
    },
    // 7. Sports & Recreation Connector
    {
      type: 'path',
      points: [[1285, 695], [1285, 405], [1750, 405]],
      width: 24
    },
    // 8. Southern Gurukulam Spur down to D - DD Store
    {
      type: 'path',
      points: [[925, 695], [925, 1020]],
      width: 28
    },
    // 9. South-East Campus Loop & Connector to B - Chennai Beverages
    {
      type: 'path',
      points: [[1750, 780], [1750, 955], [1935, 1085]],
      width: 24
    },
    {
      type: 'path',
      points: [[1750, 955], [1665, 1025]],
      width: 26
    },
    // 10. Play Area Scenic Running Perimeter Track
    {
      type: 'path',
      points: [[1458, 395], [1458, 102], [2278, 102], [2278, 378]],
      width: 18
    }
  ];

  // Iconic Circular Central Academic Amphitheater
  const ACADEMIC_RING = {
    x: 2115,
    y: 635,
    outerR: 106,
    innerR: 50
  };

  // Open Sports Grounds, Courts & Lawns
  const ZONES = [
    { name: 'Play Area (Cricket & Football)', x: 1475, y: 115, w: 785, h: 255, kind: 'field' },
    { name: 'Basketball & Sports Court', x: 1412, y: 542, w: 165, h: 88, kind: 'court' },
    { name: 'South Open Grounds', x: 1300, y: 945, w: 300, h: 205, kind: 'lawn' },
    { name: 'ECR Entry Lawn', x: 2475, y: 135, w: 280, h: 195, kind: 'lawn' }
  ];

  const FRUIT_GARDEN = [
    [325, 730], [745, 745], [745, 995], [545, 975], [325, 805]
  ];

  // Buildings matched to Annotated Reference Image:
  // E = Executive Hostel (735, 542), K = Kurunji (970, 542), M = Mullai (1100, 542)
  // D = DD Store replaces SW Quarters (925, 1020)
  // B = Chennai Beverages in South Open Grounds (1665, 1025)
  const BUILDINGS = [
    // --- WEST FACULTY & HOSTELS ---
    { id: 'fac_row_1', name: 'Faculty Residences', x: 328, y: 420, w: 135, h: 58, roofColor: '#d78b6b', wallColor: '#94533c', style: 'villa' },
    { id: 'exec_suites', name: 'Executive Suites', x: 482, y: 422, w: 175, h: 54, roofColor: '#d78b6b', wallColor: '#94533c', style: 'villa' },
    { id: 'fac_v1', name: 'Villa W1', x: 332, y: 538, w: 72, h: 50, roofColor: '#c96548', wallColor: '#873d29', style: 'villa' },
    { id: 'fac_v2', name: 'Villa W2', x: 332, y: 604, w: 72, h: 50, roofColor: '#c96548', wallColor: '#873d29', style: 'villa' },
    { id: 'fac_v3', name: 'Faculty Block W3', x: 455, y: 545, w: 88, h: 88, roofColor: '#d6a37e', wallColor: '#946747', style: 'villa' },
    { id: 'fac_v4', name: 'Faculty Block W4', x: 565, y: 548, w: 88, h: 82, roofColor: '#d6a37e', wallColor: '#946747', style: 'villa' },

    // --- KAVERI, E (EXECUTIVE HOSTEL), NEIDHAL, MARUDHAM, K (KURUNJI), M (MULLAI) ---
    { id: 'hostel_kaveri', name: 'Kaveri Hostel', x: 682, y: 420, w: 200, h: 64, roofColor: '#ebe4d6', wallColor: '#a87d5e', style: 'hostel' },
    { id: 'exec_hostel', name: 'E - Executive Hostel', x: 735, y: 542, w: 148, h: 106, roofColor: '#d8d2c5', wallColor: '#8f8474', style: 'hostel' },
    { id: 'hostel_neidhal', name: 'Neidhal Hostel', x: 970, y: 420, w: 132, h: 66, roofColor: '#ebe4d6', wallColor: '#a87d5e', style: 'hostel' },
    { id: 'hostel_marudham', name: 'Marudham Hostel', x: 1118, y: 420, w: 132, h: 66, roofColor: '#ebe4d6', wallColor: '#a87d5e', style: 'hostel' },
    { id: 'hostel_kurunji', name: 'K - Kurunji Hostel', x: 970, y: 542, w: 115, h: 106, roofColor: '#f2ece1', wallColor: '#b58463', style: 'hostel' },
    { id: 'hostel_mullai', name: 'M - Mullai Hostel', x: 1100, y: 542, w: 115, h: 106, roofColor: '#f2ece1', wallColor: '#b58463', style: 'hostel' },

    // --- HUNGER BOX & INDOOR GYM ---
    { id: 'hunger_box', name: 'Hunger Box', x: 1320, y: 432, w: 255, h: 86, roofColor: '#d87c5a', wallColor: '#8f472e', style: 'curved' },
    { id: 'indoor_gym', name: 'Indoor Gym', x: 1308, y: 544, w: 88, h: 86, roofColor: '#3a4760', wallColor: '#212938', style: 'gym' },

    // --- ACADEMIC COMPLEX WINGS ---
    { id: 'acad_nw', name: 'Academic Block NW', x: 1830, y: 468, w: 145, h: 108, roofColor: '#f0ece2', wallColor: '#ba6c4d', style: 'academic' },
    { id: 'acad_ne', name: 'Central Library NE', x: 2155, y: 428, w: 165, h: 98, roofColor: '#f0ece2', wallColor: '#ba6c4d', style: 'academic' },
    { id: 'acad_sw', name: 'Academic Atrium SW', x: 1835, y: 705, w: 145, h: 110, roofColor: '#eae4d8', wallColor: '#b36647', style: 'academic' },
    { id: 'acad_se', name: 'Auditorium Wing SE', x: 2135, y: 735, w: 145, h: 92, roofColor: '#eae4d8', wallColor: '#b36647', style: 'academic' },

    // --- BUTTERFLY BLOCK ---
    { id: 'butterfly_block', name: 'Butterfly Executive Block', x: 1495, y: 728, w: 195, h: 162, roofColor: '#e8e1d3', wallColor: '#9c785c', style: 'butterfly' },

    // --- SOUTH-WEST HOSTEL CLUSTERS ---
    { id: 'sw_hostel_1', name: 'Gurukulam Block A', x: 790, y: 755, w: 92, h: 155, roofColor: '#ebe4d6', wallColor: '#b56e51', style: 'hostel' },
    { id: 'sw_hostel_2', name: 'Gurukulam Block B', x: 970, y: 755, w: 195, h: 175, roofColor: '#ebe4d6', wallColor: '#b56e51', style: 'hostel_u' },

    // --- ECR GATE CONTROL ROOM ---
    { id: 'ecr_gate_house', name: 'Security Control Room', x: 2435, y: 170, w: 135, h: 102, roofColor: '#d9d2c4', wallColor: '#8c806f', style: 'annex' }
  ];

  // Water Tanks / Ponds
  const PONDS = [
    { x: 2515, y: 375, r: 26 },
    { x: 1775, y: 1080, r: 28 },
    { x: 1095, y: 1135, r: 24 }
  ];

  // Shops A, B, C, D at EXACT locations from the Annotated Reference Image!
  const SHOPS = [
    {
      id: 'shop_chennai_beverages',
      code: 'B',
      name: 'B - Chennai Beverages',
      subtitle: 'Tea • Coffee • Maggi • Puffs',
      category: 'beverages',
      x: 1655,
      y: 1030,
      radius: 70,
      accent: '#ffd60a',
      items: [
        { id: 'tea', name: 'Hot Masala Tea', cost: 40, energy: 22, speedBoost: 0, shield: 0, desc: '+22 Energy' },
        { id: 'coffee', name: 'Filter Coffee', cost: 60, energy: 35, speedBoost: 0, shield: 0, desc: '+35 Energy' },
        { id: 'puffs', name: 'Bakery Egg/Veg Puffs', cost: 85, energy: 48, speedBoost: 4, shield: 0, desc: '+48 Energy + Light Boost' },
        { id: 'maggi', name: 'Hot Masala Maggi', cost: 120, energy: 70, speedBoost: 8, shield: 0, desc: '+70 Energy + Speed Boost' }
      ]
    },
    {
      id: 'shop_ddstore',
      code: 'D',
      name: 'D - DD Store (Pet Shop)',
      subtitle: 'Treats & Gear to Tame Campus Cats',
      category: 'pet',
      x: 925,
      y: 1030,
      radius: 72,
      accent: '#ff7b00',
      items: [
        { id: 'treat', name: 'Cat Treats Pack', cost: 110, treats: 1, energy: 0, catBuff: false, desc: '+1 Cat Treat (Tame 1 Cat)' },
        { id: 'tuna', name: 'Tuna & Milk Combo', cost: 200, treats: 2, energy: 15, catBuff: false, desc: '+2 Cat Treats + 15 Energy' },
        { id: 'bell', name: 'Catnip Hunter Bell', cost: 280, treats: 1, energy: 0, catBuff: true, desc: '+1 Treat + Boost All Cats Speed!' }
      ]
    },
    {
      id: 'shop_chatterbox',
      code: 'C',
      name: 'C - Chatter Box',
      subtitle: 'Outside Campus • NE Highway Café',
      category: 'outside',
      x: 3095,
      y: 195,
      radius: 72,
      accent: '#00e5ff',
      items: [
        { id: 'coldcoffee', name: 'Chatter Cold Coffee', cost: 120, energy: 60, speedBoost: 5, shield: 0, desc: '+60 Energy + Speed' },
        { id: 'fries', name: 'Loaded Peri-Peri Fries', cost: 180, energy: 85, speedBoost: 6, shield: 0, desc: '+85 Energy + Speed' },
        { id: 'nitro', name: 'Chatter Nitro Monster', cost: 270, energy: 100, speedBoost: 10, shield: 10, desc: 'Full 100⚡ + Repel Shield' }
      ]
    },
    {
      id: 'shop_akka',
      code: 'A',
      name: 'A - Akka Shop',
      subtitle: 'Outside Campus • SE Roadside Stall',
      category: 'outside',
      x: 2635,
      y: 920,
      radius: 72,
      accent: '#38e54d',
      items: [
        { id: 'sulaimani', name: 'Akka Sulaimani Chai', cost: 35, energy: 20, speedBoost: 0, shield: 0, desc: '+20 Energy' },
        { id: 'bun', name: 'Butter Bun Maska', cost: 70, energy: 45, speedBoost: 0, shield: 0, desc: '+45 Energy' },
        { id: 'goli', name: 'Chilled Goli Soda', cost: 110, energy: 65, speedBoost: 6, shield: 0, desc: '+65 Energy + Speed Boost' }
      ]
    }
  ];

  const NAMED_AREAS = [
    { name: 'Outside Campus — ECR Road (A & C)', x: 2480, y: 85, w: 880, h: 1140 },
    { name: 'S - Security Checkpoint', x: 2380, y: 715, w: 185, h: 175 },
    { name: 'Academic Amphitheater Plaza', x: 1750, y: 380, w: 720, h: 560 },
    { name: 'Play Area (Cricket & Football)', x: 1440, y: 85, w: 840, h: 300 },
    { name: 'Hunger Box, Indoor Gym & Basketball', x: 1280, y: 400, w: 465, h: 275 },
    { name: 'Butterfly Executive Block', x: 1465, y: 710, w: 265, h: 210 },
    { name: 'B - Chennai Beverages & South Grounds', x: 1260, y: 930, w: 560, h: 265 },
    { name: 'Kaveri, E - Executive, Neidhal, Marudham, K & M', x: 670, y: 400, w: 600, h: 285 },
    { name: 'Faculty Residences & Suites', x: 300, y: 400, w: 365, h: 285 },
    { name: 'Fruit Garden (SW Campus)', x: 300, y: 710, w: 460, h: 300 },
    { name: 'Gurukulam Hostels & D - DD Store', x: 760, y: 730, w: 460, h: 460 }
  ];

  // Campus Trees
  const TREES = [
    [400, 785, 21], [495, 795, 23], [585, 815, 22], [675, 840, 24],
    [520, 890, 23], [625, 928, 25], [705, 945, 21],
    [430, 648, 16], [685, 650, 16], [1240, 650, 16],
    [1620, 585, 20], [1695, 585, 20],
    [2060, 445, 19], [2385, 555, 22], [2040, 865, 20], [2350, 635, 20],
    [2640, 495, 24], [2745, 415, 24], [2675, 180, 22], [2340, 215, 23],
    [1350, 1020, 22], [1495, 1120, 24],
    [1225, 1055, 23], [755, 1045, 22], [1405, 345, 21],
    // Outside ECR trees between C and A
    [3225, 290, 22], [2960, 580, 24], [2755, 810, 22], [2355, 1145, 22]
  ].map(([x, y, r]) => ({ x, y, r }));

  // Stray Campus Cat Spawn Points (Ginger, Grey, Black)
  const CAT_SPAWNS = [
    { coat: 'ginger', x: 895, y: 505, home: 'Kaveri-Neidhal Path' },
    { coat: 'grey', x: 1095, y: 505, home: 'Kurunji-Mullai Courtyard' },
    { coat: 'black', x: 1615, y: 530, home: 'Hunger Box Porch' },
    { coat: 'ginger', x: 655, y: 805, home: 'Fruit Garden' },
    { coat: 'grey', x: 1995, y: 635, home: 'Academic Amphitheater' },
    { coat: 'black', x: 1510, y: 985, home: 'South Open Grounds' }
  ];

  // Snake spawn spots
  const SNAKE_SPOTS = [
    { x: 465, y: 805, zone: 'Fruit Garden' },
    { x: 640, y: 885, zone: 'Fruit Garden Edge' },
    { x: 428, y: 585, zone: 'Faculty Villas' },
    { x: 620, y: 495, zone: 'Executive Suites Lawn' },
    { x: 925, y: 560, zone: 'Executive-Kurunji Blvd' },
    { x: 1185, y: 695, zone: 'Mullai Spine Verge' },
    { x: 1625, y: 230, zone: 'Play Area West' },
    { x: 1950, y: 215, zone: 'Play Area Center' },
    { x: 2180, y: 295, zone: 'Play Area East' },
    { x: 1495, y: 585, zone: 'Basketball Court' },
    { x: 1705, y: 545, zone: 'Indoor Gym Hedge' },
    { x: 2115, y: 635, zone: 'Academic Amphitheater' },
    { x: 2045, y: 515, zone: 'Academic Plaza' },
    { x: 2345, y: 575, zone: 'Academic East Lawn' },
    { x: 2635, y: 315, zone: 'Control Room Lawn' },
    { x: 1415, y: 1030, zone: 'South Open Grounds' },
    { x: 1385, y: 835, zone: 'Butterfly Block Lawn' },
    { x: 925, y: 865, zone: 'Gurukulam Hostels' },
    { x: 1135, y: 1035, zone: 'DD Store Lawn' },
    { x: 2975, y: 390, zone: 'Outside ECR Trail North' },
    { x: 2770, y: 675, zone: 'Outside ECR Trail Mid' }
  ];

  function pointInPoly(x, y, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], yi = poly[i][1];
      const xj = poly[j][0], yj = poly[j][1];
      const intersect = ((yi > y) !== (yj > y)) &&
        (x < ((xj - xi) * (y - yi)) / ((yj - yi) || 1e-9) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function isInsideCampus(x, y) {
    return pointInPoly(x, y, CAMPUS_POLY);
  }

  function clampToOuter(x, y, r) {
    let nx = x;
    let ny = y;
    if (!pointInPoly(nx, ny, OUTER_POLY)) {
      let bestDist = Infinity;
      let bestX = nx;
      let bestY = ny;
      for (let i = 0; i < OUTER_POLY.length; i++) {
        const a = OUTER_POLY[i];
        const b = OUTER_POLY[(i + 1) % OUTER_POLY.length];
        const abx = b[0] - a[0];
        const aby = b[1] - a[1];
        const lenSq = abx * abx + aby * aby || 1;
        const t = Math.max(0, Math.min(1, ((nx - a[0]) * abx + (ny - a[1]) * aby) / lenSq));
        const px = a[0] + abx * t;
        const py = a[1] + aby * t;
        const d = Math.hypot(nx - px, ny - py);
        if (d < bestDist) {
          bestDist = d;
          const refX = isInsideCampus(nx, ny) ? 1600 : 2720;
          const refY = isInsideCampus(nx, ny) ? 620 : 620;
          const inX = refX - px;
          const inY = refY - py;
          const inLen = Math.hypot(inX, inY) || 1;
          bestX = px + (inX / inLen) * (r + 4);
          bestY = py + (inY / inLen) * (r + 4);
        }
      }
      nx = bestX;
      ny = bestY;
    } else {
      for (let i = 0; i < OUTER_POLY.length; i++) {
        const a = OUTER_POLY[i];
        const b = OUTER_POLY[(i + 1) % OUTER_POLY.length];
        const abx = b[0] - a[0];
        const aby = b[1] - a[1];
        const lenSq = abx * abx + aby * aby || 1;
        const t = Math.max(0, Math.min(1, ((nx - a[0]) * abx + (ny - a[1]) * aby) / lenSq));
        const px = a[0] + abx * t;
        const py = a[1] + aby * t;
        const dx = nx - px;
        const dy = ny - py;
        const d = Math.hypot(dx, dy);
        if (d < r && d > 0.001) {
          nx = px + (dx / d) * r;
          ny = py + (dy / d) * r;
        }
      }
    }
    return { x: nx, y: ny };
  }

  // Enforces the Diagonal Security Dividing Wall (DIVIDER_WALL) between Inside Campus & Outside ECR Strip
  // Only passable through Security Gate S (2475, 805) when gateOpen === true!
  function resolveCollisions(x, y, r, gateOpen = false, prevX = x, prevY = y) {
    let { x: nx, y: ny } = clampToOuter(x, y, r);

    const sg = SECURITY_GATE;
    const inGateAperture = Math.hypot(nx - sg.x, ny - sg.y) <= sg.apertureR;

    if (!gateOpen || !inGateAperture) {
      // Prevent crossing DIVIDER_WALL segments (and prevent side-jumping across it)
      const wasInside = isInsideCampus(prevX, prevY);
      const nowInside = isInsideCampus(nx, ny);

      for (let i = 0; i < DIVIDER_WALL.length - 1; i++) {
        const a = DIVIDER_WALL[i];
        const b = DIVIDER_WALL[i + 1];
        const abx = b[0] - a[0];
        const aby = b[1] - a[1];
        const lenSq = abx * abx + aby * aby || 1;
        const t = Math.max(0, Math.min(1, ((nx - a[0]) * abx + (ny - a[1]) * aby) / lenSq));
        const px = a[0] + abx * t;
        const py = a[1] + aby * t;
        const dx = nx - px;
        const dy = ny - py;
        const d = Math.hypot(dx, dy);

        // If player crossed sides outside the open gate, or is touching the wall
        if (wasInside !== nowInside || d < r + 2) {
          // Normal pointing toward previous side
          const tx = prevX - px;
          const ty = prevY - py;
          const td = Math.hypot(tx, ty) || 1;
          // Perpendicular normal away from wall toward prev side
          const nxNorm = -aby / Math.sqrt(lenSq);
          const nyNorm = abx / Math.sqrt(lenSq);
          const dot = tx * nxNorm + ty * nyNorm;
          const sign = dot >= 0 ? 1 : -1;
          nx = px + nxNorm * sign * (r + 3);
          ny = py + nyNorm * sign * (r + 3);
          // Fallback if still wrong side
          if (isInsideCampus(nx, ny) !== wasInside) {
            nx = prevX + (tx / td) * 0.5;
            ny = prevY + (ty / td) * 0.5;
          }
        }
      }
    }

    for (const b of BUILDINGS) {
      const closestX = Math.max(b.x, Math.min(nx, b.x + b.w));
      const closestY = Math.max(b.y, Math.min(ny, b.y + b.h));
      const dx = nx - closestX;
      const dy = ny - closestY;
      const distSq = dx * dx + dy * dy;
      if (distSq < r * r) {
        const dist = Math.sqrt(distSq) || 0.001;
        if (distSq === 0) {
          const left = nx - b.x;
          const right = b.x + b.w - nx;
          const top = ny - b.y;
          const bottom = b.y + b.h - ny;
          const m = Math.min(left, right, top, bottom);
          if (m === left) nx = b.x - r;
          else if (m === right) nx = b.x + b.w + r;
          else if (m === top) ny = b.y - r;
          else ny = b.y + b.h + r;
        } else {
          const overlap = r - dist;
          nx += (dx / dist) * overlap;
          ny += (dy / dist) * overlap;
        }
      }
    }

    for (const p of PONDS) {
      const pdx = nx - p.x;
      const pdy = ny - p.y;
      const pdist = Math.hypot(pdx, pdy);
      const pMin = p.r + r;
      if (pdist < pMin && pdist > 0.001) {
        nx = p.x + (pdx / pdist) * pMin;
        ny = p.y + (pdy / pdist) * pMin;
      }
    }

    return clampToOuter(nx, ny, r);
  }

  function getZoneName(x, y) {
    if (!isInsideCampus(x, y)) return 'Outside Campus — ECR Road (A & C)';
    for (const a of NAMED_AREAS) {
      if (x >= a.x && x <= a.x + a.w && y >= a.y && y <= a.y + a.h) {
        return a.name;
      }
    }
    return 'Great Lakes Campus Premises';
  }

  function drawBuildingShape(ctx, b) {
    if (b.style === 'butterfly') {
      const cx = b.x + b.w / 2;
      const cy = b.y + b.h / 2;
      const wings = [
        [b.x + 12, b.y + 8, 76, 62],
        [b.x + b.w - 88, b.y + 8, 76, 62],
        [b.x + 18, b.y + b.h - 72, 70, 62],
        [b.x + b.w - 88, b.y + b.h - 72, 70, 62]
      ];
      ctx.fillStyle = 'rgba(12, 14, 23, 0.42)';
      for (const [wx, wy, ww, wh] of wings) ctx.fillRect(wx + 8, wy + 10, ww, wh);
      ctx.fillRect(cx - 20 + 8, cy - 35 + 10, 40, 70);

      for (const [wx, wy, ww, wh] of wings) {
        ctx.fillStyle = b.wallColor;
        ctx.fillRect(wx, wy + 8, ww, wh);
        ctx.strokeStyle = '#0c0e17';
        ctx.lineWidth = 3;
        ctx.strokeRect(wx, wy + 8, ww, wh);

        ctx.fillStyle = b.roofColor;
        ctx.fillRect(wx, wy, ww, wh - 6);
        ctx.strokeRect(wx, wy, ww, wh - 6);
      }
      ctx.fillStyle = '#c84b31';
      ctx.fillRect(cx - 18, cy - 38, 36, 76);
      ctx.strokeStyle = '#0c0e17';
      ctx.lineWidth = 3;
      ctx.strokeRect(cx - 18, cy - 38, 36, 76);
      return;
    }

    ctx.fillStyle = 'rgba(12, 14, 23, 0.42)';
    ctx.fillRect(b.x + 9, b.y + 11, b.w, b.h);

    ctx.fillStyle = b.wallColor;
    ctx.fillRect(b.x, b.y + 8, b.w, b.h - 4);
    ctx.strokeStyle = '#0c0e17';
    ctx.lineWidth = 3.5;
    ctx.strokeRect(b.x, b.y + 8, b.w, b.h - 4);

    ctx.fillStyle = b.roofColor;
    ctx.fillRect(b.x, b.y, b.w, b.h - 8);
    ctx.strokeStyle = '#0c0e17';
    ctx.lineWidth = 3.5;
    ctx.strokeRect(b.x, b.y, b.w, b.h - 8);

    if (b.style === 'academic') {
      ctx.fillStyle = '#cce0ee';
      ctx.fillRect(b.x + 16, b.y + 14, b.w - 32, b.h - 36);
      ctx.strokeStyle = '#0c0e17';
      ctx.lineWidth = 2;
      ctx.strokeRect(b.x + 16, b.y + 14, b.w - 32, b.h - 36);
    } else if (b.style === 'hostel_u') {
      ctx.fillStyle = '#3c7a47';
      ctx.fillRect(b.x + 30, b.y + 22, b.w - 60, b.h - 52);
      ctx.strokeStyle = '#0c0e17';
      ctx.lineWidth = 2;
      ctx.strokeRect(b.x + 30, b.y + 22, b.w - 60, b.h - 52);
    } else if (b.style === 'curved') {
      ctx.fillStyle = '#f2b880';
      ctx.beginPath();
      ctx.ellipse(b.x + b.w * 0.5, b.y + (b.h - 8) * 0.5, b.w * 0.32, (b.h - 22) * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0c0e17';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (b.style === 'gym') {
      const gx = b.x + b.w / 2;
      const gy = b.y + (b.h - 8) / 2;
      ctx.strokeStyle = '#ffd60a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(gx - 22, gy);
      ctx.lineTo(gx + 22, gy);
      ctx.stroke();
      ctx.fillStyle = '#00e5ff';
      ctx.fillRect(gx - 26, gy - 11, 8, 22);
      ctx.fillRect(gx + 18, gy - 11, 8, 22);
    } else if (b.style === 'villa') {
      ctx.strokeStyle = '#0c0e17';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(b.x + 8, b.y + (b.h - 8) / 2);
      ctx.lineTo(b.x + b.w - 8, b.y + (b.h - 8) / 2);
      ctx.stroke();
    }
  }

  function renderWorld(ctx, time, player, activeShopId, securityState) {
    // 1. Void
    ctx.fillStyle = '#0c1218';
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1;
    for (let x = 0; x < WORLD_W; x += 80) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, WORLD_H); ctx.stroke();
    }
    for (let y = 0; y < WORLD_H; y += 80) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(WORLD_W, y); ctx.stroke();
    }

    // 2. Clip inside Outer Playable Perimeter
    ctx.save();
    ctx.beginPath();
    OUTER_POLY.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
    ctx.closePath();
    ctx.clip();

    // Outside ECR Strip Base (Warm darker roadside ground)
    ctx.fillStyle = '#25352e';
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);

    // Inside Campus Turf clipped to CAMPUS_POLY
    ctx.save();
    ctx.beginPath();
    CAMPUS_POLY.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
    ctx.closePath();
    ctx.clip();

    ctx.fillStyle = '#326a3e';
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    ctx.fillStyle = '#2c6038';
    for (let x = 280; x < 2920; x += 88) {
      ctx.fillRect(x, 0, 44, WORLD_H);
    }
    ctx.restore();

    // Outside ECR Label
    ctx.font = 'bold 16px "Bangers", cursive';
    ctx.fillStyle = 'rgba(255, 248, 231, 0.42)';
    ctx.textAlign = 'center';
    ctx.fillText('OUTSIDE CAMPUS — ECR HANGOUT ROAD (A & C)', 2945, 530);

    // Fruit Garden SW
    ctx.beginPath();
    FRUIT_GARDEN.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
    ctx.closePath();
    ctx.fillStyle = '#285a32';
    ctx.fill();
    ctx.strokeStyle = '#0c0e17';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.font = 'bold 14px "Chakra Petch", sans-serif';
    ctx.fillStyle = 'rgba(255, 248, 231, 0.5)';
    ctx.textAlign = 'center';
    ctx.fillText('FRUIT GARDEN', 540, 865);

    // 3. Play Area, Basketball Court & Lawns
    for (const z of ZONES) {
      if (z.kind === 'field') {
        ctx.fillStyle = '#478f48';
        ctx.fillRect(z.x, z.y, z.w, z.h);
        ctx.strokeStyle = '#0c0e17';
        ctx.lineWidth = 3;
        ctx.strokeRect(z.x, z.y, z.w, z.h);
        ctx.fillStyle = '#c89d6c';
        ctx.fillRect(z.x + z.w * 0.47, z.y + z.h * 0.28, 36, 110);
        ctx.strokeStyle = 'rgba(255,255,255,0.6)';
        ctx.lineWidth = 2;
        ctx.strokeRect(z.x + 28, z.y + 22, z.w - 56, z.h - 44);
        ctx.font = 'bold 22px "Bangers", cursive';
        ctx.fillStyle = 'rgba(255, 248, 231, 0.55)';
        ctx.textAlign = 'center';
        ctx.fillText('PLAY AREA', z.x + z.w * 0.24, z.y + z.h * 0.55);
      } else if (z.kind === 'court') {
        ctx.fillStyle = '#b95338';
        ctx.fillRect(z.x, z.y, z.w, z.h);
        ctx.strokeStyle = '#0c0e17';
        ctx.lineWidth = 3;
        ctx.strokeRect(z.x, z.y, z.w, z.h);
        ctx.strokeStyle = '#fff8e7';
        ctx.lineWidth = 2;
        ctx.strokeRect(z.x + 8, z.y + 8, z.w - 16, z.h - 16);
        ctx.beginPath();
        ctx.arc(z.x + z.w / 2, z.y + z.h / 2, 16, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(z.x + z.w / 2, z.y + 8);
        ctx.lineTo(z.x + z.w / 2, z.y + z.h - 8);
        ctx.stroke();
      } else if (z.kind === 'lawn') {
        ctx.fillStyle = '#3f8346';
        ctx.fillRect(z.x, z.y, z.w, z.h);
        ctx.strokeStyle = 'rgba(12, 14, 23, 0.32)';
        ctx.lineWidth = 2;
        ctx.strokeRect(z.x, z.y, z.w, z.h);
      }
    }

    // 4. Campus Roads
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const r of ROADS) {
      ctx.strokeStyle = '#0c0e17';
      ctx.lineWidth = r.width + 8;
      ctx.beginPath();
      r.points.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
      ctx.stroke();
    }
    for (const r of ROADS) {
      ctx.strokeStyle = r.type === 'road' ? '#4d566b' : '#b79e7c';
      ctx.lineWidth = r.width;
      ctx.beginPath();
      r.points.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
      ctx.stroke();
    }
    for (const r of ROADS) {
      if (r.type !== 'road') continue;
      ctx.save();
      ctx.setLineDash([18, 16]);
      ctx.strokeStyle = 'rgba(255, 214, 10, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      r.points.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
      ctx.stroke();
      ctx.restore();
    }

    // 5. Iconic Circular Central Academic Amphitheater Plaza
    const ar = ACADEMIC_RING;
    ctx.beginPath();
    ctx.arc(ar.x, ar.y, ar.outerR, 0, Math.PI * 2);
    ctx.fillStyle = '#d4cbb8';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#0c0e17';
    ctx.stroke();

    for (const rr of [88, 70]) {
      ctx.beginPath();
      ctx.arc(ar.x, ar.y, rr, 0, Math.PI * 2);
      ctx.strokeStyle = '#6c7a96';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(ar.x, ar.y, ar.innerR, 0, Math.PI * 2);
    ctx.fillStyle = '#c84b31';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#0c0e17';
    ctx.stroke();

    ctx.strokeStyle = '#fff8e7';
    ctx.lineWidth = 3;
    for (let a = 0; a < 4; a++) {
      const ang = (Math.PI / 4) + (a * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(ar.x + Math.cos(ang) * 14, ar.y + Math.sin(ang) * 14);
      ctx.lineTo(ar.x + Math.cos(ang) * ar.outerR, ar.y + Math.sin(ang) * ar.outerR);
      ctx.stroke();
    }

    ctx.font = 'bold 11px "Chakra Petch", sans-serif';
    ctx.fillStyle = '#fff8e7';
    ctx.textAlign = 'center';
    ctx.fillText('CENTRAL', ar.x, ar.y - 2);
    ctx.fillText('AMPHITHEATER', ar.x, ar.y + 12);

    // 6. Water Tanks / Ponds
    for (const p of PONDS) {
      ctx.beginPath();
      ctx.arc(p.x + 5, p.y + 5, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(12,14,23,0.42)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = '#19a7ce';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#0c0e17';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(p.x - 4, p.y - 4, 8 + Math.sin(time * 2.5) * 2.5, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // 7. Diagonal Campus Dividing Wall & Single Security Gate S (2475, 805)
    const sg = SECURITY_GATE;
    // Draw wall segments leaving clean aperture around S
    const drawWallSeg = (p1, p2) => {
      ctx.strokeStyle = '#0c0e17';
      ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke();
      ctx.strokeStyle = '#ffd60a';
      ctx.lineWidth = 4.5;
      ctx.stroke();
    };
    drawWallSeg([2755, 85], [2905, 390]);
    drawWallSeg([2905, 390], [2512, 768]);
    drawWallSeg([2438, 838], [2005, 1145]);

    const gateOpen = securityState && securityState.openTimer > 0;
    const scanning = securityState && securityState.scanProgress > 0 && !gateOpen;

    ctx.save();
    ctx.beginPath();
    ctx.arc(sg.x, sg.y, sg.radius, 0, Math.PI * 2);
    ctx.fillStyle = gateOpen ? 'rgba(56, 229, 77, 0.22)' : 'rgba(255, 42, 60, 0.20)';
    ctx.fill();
    ctx.setLineDash([9, 7]);
    ctx.lineWidth = 3;
    ctx.strokeStyle = gateOpen ? '#38e54d' : '#ff2a3c';
    ctx.stroke();
    ctx.restore();

    if (scanning) {
      ctx.beginPath();
      ctx.arc(sg.x, sg.y, sg.radius + 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * securityState.scanProgress);
      ctx.strokeStyle = '#00e5ff';
      ctx.lineWidth = 6;
      ctx.stroke();
    }

    // Diagonal Boom Barrier across S
    ctx.strokeStyle = gateOpen ? '#38e54d' : '#ff2a3c';
    ctx.lineWidth = 7;
    ctx.beginPath();
    if (gateOpen) {
      ctx.moveTo(2512, 768);
      ctx.lineTo(2550, 730);
    } else {
      ctx.moveTo(2512, 768);
      ctx.lineTo(2438, 838);
    }
    ctx.stroke();

    ctx.font = 'bold 12px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    const sLabel = gateOpen
      ? `S - SECURITY OPEN (${securityState.openTimer.toFixed(1)}s)`
      : 'S - SECURITY SCAN GATE';
    const sw = ctx.measureText(sLabel).width + 16;
    ctx.fillStyle = '#0c0e17';
    ctx.fillRect(sg.x - sw / 2, sg.y - 54, sw, 20);
    ctx.strokeStyle = gateOpen ? '#38e54d' : '#ff2a3c';
    ctx.lineWidth = 2;
    ctx.strokeRect(sg.x - sw / 2, sg.y - 54, sw, 20);
    ctx.fillStyle = gateOpen ? '#38e54d' : '#ffd60a';
    ctx.fillText(sLabel, sg.x, sg.y - 40);

    // 8. Shops A, B, C, D
    for (const shop of SHOPS) {
      const isNear = shop.id === activeShopId;
      const pulse = 1 + Math.sin(time * 5) * 0.06;

      ctx.save();
      ctx.beginPath();
      ctx.arc(shop.x, shop.y, shop.radius * (isNear ? 1.04 : pulse), 0, Math.PI * 2);
      ctx.fillStyle = isNear ? 'rgba(255, 214, 10, 0.25)' : 'rgba(0, 229, 255, 0.12)';
      ctx.fill();
      ctx.setLineDash([10, 8]);
      ctx.lineWidth = isNear ? 4 : 2.5;
      ctx.strokeStyle = isNear ? '#ffd60a' : shop.accent;
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = 'rgba(12, 14, 23, 0.5)';
      ctx.fillRect(shop.x - 26, shop.y - 18, 60, 44);

      ctx.fillStyle = '#141827';
      ctx.fillRect(shop.x - 30, shop.y - 26, 60, 42);
      ctx.strokeStyle = '#0c0e17';
      ctx.lineWidth = 3.5;
      ctx.strokeRect(shop.x - 30, shop.y - 26, 60, 42);

      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = i % 2 === 0 ? shop.accent : '#fff8e7';
        ctx.fillRect(shop.x - 28 + i * 14, shop.y - 24, 14, 14);
      }
      ctx.strokeRect(shop.x - 30, shop.y - 26, 60, 16);

      ctx.font = 'bold 12px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd60a';
      const iconText = shop.category === 'pet' ? `[${shop.code}] PETS` : `[${shop.code}] SHOP`;
      ctx.fillText(iconText, shop.x, shop.y + 8);

      const tw = ctx.measureText(shop.name).width + 16;
      ctx.fillStyle = '#0c0e17';
      ctx.fillRect(shop.x - tw / 2, shop.y - 48, tw, 18);
      ctx.fillStyle = isNear ? '#ffd60a' : shop.accent;
      ctx.fillText(shop.name, shop.x, shop.y - 35);
    }

    // 9. Buildings
    for (const b of BUILDINGS) {
      drawBuildingShape(ctx, b);
      if (b.w >= 88) {
        ctx.font = 'bold 10.5px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center';
        const label = b.name.toUpperCase();
        const lw = ctx.measureText(label).width + 12;
        const lx = b.x + b.w / 2;
        const ly = b.y + b.h / 2 - 4;
        ctx.fillStyle = 'rgba(12, 14, 23, 0.88)';
        ctx.fillRect(lx - lw / 2, ly - 10, lw, 16);
        ctx.strokeStyle = '#ffd60a';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(lx - lw / 2, ly - 10, lw, 16);
        ctx.fillStyle = '#fff8e7';
        ctx.fillText(label, lx, ly + 2);
      }
    }

    // 10. Trees
    for (const t of TREES) {
      ctx.fillStyle = 'rgba(12, 14, 23, 0.34)';
      ctx.beginPath();
      ctx.arc(t.x + 6, t.y + 7, t.r, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#1e5c31';
      ctx.beginPath();
      ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2.8;
      ctx.strokeStyle = '#0c0e17';
      ctx.stroke();

      ctx.fillStyle = '#47a447';
      ctx.beginPath();
      ctx.arc(t.x - t.r * 0.24, t.y - t.r * 0.24, t.r * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // 11. Outer Perimeter Compound Wall Outline (Green-accented outside border + ink)
    ctx.beginPath();
    OUTER_POLY.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
    ctx.closePath();
    ctx.strokeStyle = '#0c0e17';
    ctx.lineWidth = 11;
    ctx.stroke();
    ctx.strokeStyle = '#38e54d';
    ctx.lineWidth = 4.5;
    ctx.stroke();
  }

  return {
    WORLD_W,
    WORLD_H,
    PREMISES,
    CAMPUS_POLY,
    OUTER_POLY,
    BOUNDARY_POLY: OUTER_POLY,
    DIVIDER_WALL,
    SECURITY_GATE,
    ROADS,
    ACADEMIC_RING,
    BUILDINGS,
    SHOPS,
    CAT_SPAWNS,
    SNAKE_SPOTS,
    PONDS,
    isInsideCampus,
    resolveCollisions,
    getZoneName,
    renderWorld
  };
})();
