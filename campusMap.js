// Great Lakes Institute of Management (Chennai Campus) - Master Plan Blueprint Map
// Clean architectural layout traced from the official Great Lakes Master Plan with strict road clearances

window.CAMPUS_MAP = (() => {
  const WORLD_W = 3000;
  const WORLD_H = 1350;

  // Campus Premises Compound Polygon (player & snakes stay strictly inside)
  const BOUNDARY_POLY = [
    [300, 400],
    [1435, 400],
    [1435, 85],
    [2755, 85],
    [2910, 365],
    [2845, 435],
    [2480, 705],
    [1965, 1135],
    [1500, 1188],
    [1065, 1212],
    [800, 1162],
    [545, 990],
    [305, 815]
  ];

  const PREMISES = {
    minX: 300,
    minY: 85,
    maxX: 2910,
    maxY: 1212
  };

  // Clean Campus Road & Path Network (all buildings sit outside road widths + margins)
  const ROADS = [
    // 1. ECR SH-49 Main Entrance Boulevard (East Gate -> Teardrop Loop -> Academic Ring)
    {
      type: 'road',
      points: [[2835, 255], [2720, 290], [2615, 390], [2515, 515]],
      width: 40
    },
    // 2. Academic Complex Outer Perimeter Ring Road (smooth loop well outside all wings)
    {
      type: 'road',
      points: [
        [1750, 665], [1750, 445], [1925, 378], [2295, 378],
        [2475, 480], [2515, 515], [2470, 725], [2330, 890],
        [2135, 955], [1885, 945], [1750, 780], [1750, 665]
      ],
      width: 36
    },
    // 3. Main East-West Campus Spine Avenue (West Villas -> Central Hostels -> Academic Plaza)
    {
      type: 'road',
      points: [[320, 695], [1325, 695], [1405, 665], [1750, 665]],
      width: 42
    },
    // 4. Central Hostel North T-Boulevard
    {
      type: 'road',
      points: [[925, 695], [925, 495]],
      width: 34
    },
    // 5. Upper Hostel & Faculty Promenade Walkway
    {
      type: 'path',
      points: [[325, 512], [1285, 512]],
      width: 24
    },
    // 6. Sports & Recreation Connector (Spine -> Play Area Gate)
    {
      type: 'path',
      points: [[1285, 695], [1285, 405], [1750, 405]],
      width: 24
    },
    // 7. Southern Gurukulam Residential Spur
    {
      type: 'path',
      points: [[925, 695], [925, 955]],
      width: 26
    },
    // 8. South-East Campus Loop (around Butterfly Block to South Tank)
    {
      type: 'path',
      points: [[1750, 780], [1750, 945], [1935, 1085]],
      width: 24
    },
    // 9. Play Area Scenic Running Perimeter Track
    {
      type: 'path',
      points: [[1458, 395], [1458, 102], [2278, 102], [2278, 378]],
      width: 18
    }
  ];

  // Iconic Circular Academic Amphitheater Hub
  const ACADEMIC_RING = {
    x: 2115,
    y: 635,
    outerR: 106,
    innerR: 50
  };

  // Open Sports Grounds, Courts & Lawns
  const ZONES = [
    { name: 'Play Area (Cricket & Football)', x: 1475, y: 115, w: 785, h: 255, kind: 'field' },
    { name: 'Basketball & Sports Court', x: 1385, y: 542, w: 175, h: 88, kind: 'court' },
    { name: 'South Open Grounds', x: 1300, y: 945, w: 405, h: 205, kind: 'lawn' },
    { name: 'ECR Entry Lawn', x: 2475, y: 135, w: 300, h: 225, kind: 'lawn' }
  ];

  const FRUIT_GARDEN = [
    [325, 730], [745, 745], [745, 995], [545, 975], [325, 805]
  ];

  // Buildings cleanly placed inside their Master Plan blocks (ZERO road overlaps)
  const BUILDINGS = [
    // --- WEST FACULTY & EXECUTIVE VILLAS (North of Spine, left of x=660) ---
    { id: 'fac_row_1', name: 'Faculty Residences', x: 328, y: 420, w: 135, h: 58, roofColor: '#d78b6b', wallColor: '#94533c', style: 'villa' },
    { id: 'fac_row_2', name: 'Executive Suites', x: 482, y: 422, w: 175, h: 54, roofColor: '#d78b6b', wallColor: '#94533c', style: 'villa' },
    { id: 'fac_v1', name: 'Villa W1', x: 332, y: 538, w: 72, h: 50, roofColor: '#c96548', wallColor: '#873d29', style: 'villa' },
    { id: 'fac_v2', name: 'Villa W2', x: 332, y: 604, w: 72, h: 50, roofColor: '#c96548', wallColor: '#873d29', style: 'villa' },
    { id: 'fac_v3', name: 'Faculty Block W3', x: 455, y: 545, w: 88, h: 88, roofColor: '#d6a37e', wallColor: '#946747', style: 'villa' },
    { id: 'fac_v4', name: 'Faculty Block W4', x: 565, y: 548, w: 88, h: 82, roofColor: '#d6a37e', wallColor: '#946747', style: 'villa' },

    // --- CENTRAL HOSTEL COMPLEX (West wing x<=882, East wing x>=968, clear of y=512 walkway & y=695 spine) ---
    { id: 'hostel_nw', name: 'PGPM Hostel West', x: 682, y: 420, w: 200, h: 64, roofColor: '#ebe4d6', wallColor: '#a87d5e', style: 'hostel' },
    { id: 'hostel_sw', name: 'Dining & Student Mess', x: 735, y: 542, w: 148, h: 106, roofColor: '#d8d2c5', wallColor: '#8f8474', style: 'hostel' },
    { id: 'hostel_ne', name: 'PGDM Hostel East', x: 970, y: 420, w: 280, h: 66, roofColor: '#ebe4d6', wallColor: '#a87d5e', style: 'hostel' },
    { id: 'hostel_se', name: 'Hostel Courtyard Wing', x: 970, y: 542, w: 245, h: 106, roofColor: '#f2ece1', wallColor: '#b58463', style: 'hostel_u' },

    // --- SPORTS RECREATION & STUDENT CENTER (Inside Sports Block, north of Basketball Court) ---
    { id: 'rec_center', name: 'Student Activity Center', x: 1320, y: 432, w: 220, h: 86, roofColor: '#d87c5a', wallColor: '#8f472e', style: 'curved' },
    { id: 'gym_block', name: 'Indoor Gym', x: 1565, y: 438, w: 118, h: 78, roofColor: '#e3dac9', wallColor: '#9e8d74', style: 'annex' },

    // --- ACADEMIC COMPLEX WINGS (Inside Perimeter Ring Road & Outside Central Amphitheater r=106) ---
    { id: 'acad_nw', name: 'Academic Block NW', x: 1830, y: 468, w: 145, h: 108, roofColor: '#f0ece2', wallColor: '#ba6c4d', style: 'academic' },
    { id: 'acad_ne', name: 'Central Library NE', x: 2155, y: 428, w: 165, h: 98, roofColor: '#f0ece2', wallColor: '#ba6c4d', style: 'academic' },
    { id: 'acad_sw', name: 'Academic Atrium SW', x: 1835, y: 705, w: 145, h: 110, roofColor: '#eae4d8', wallColor: '#b36647', style: 'academic' },
    { id: 'acad_se', name: 'Auditorium Wing SE', x: 2145, y: 745, w: 150, h: 96, roofColor: '#eae4d8', wallColor: '#b36647', style: 'academic' },

    // --- BUTTERFLY / 4-WING EXECUTIVE BLOCK (South of Spine, West of SE Loop) ---
    { id: 'butterfly_block', name: 'Butterfly Executive Block', x: 1495, y: 728, w: 195, h: 162, roofColor: '#e8e1d3', wallColor: '#9c785c', style: 'butterfly' },

    // --- SOUTH-WEST HOSTEL CLUSTERS & STAFF QUARTERS (Clear of x=925 spur & y=695 spine) ---
    { id: 'sw_hostel_1', name: 'Gurukulam Block A', x: 790, y: 755, w: 92, h: 155, roofColor: '#ebe4d6', wallColor: '#b56e51', style: 'hostel' },
    { id: 'sw_hostel_2', name: 'Gurukulam Block B', x: 970, y: 755, w: 195, h: 175, roofColor: '#ebe4d6', wallColor: '#b56e51', style: 'hostel_u' },
    { id: 'sw_quarters', name: 'Campus Quarters Quad', x: 845, y: 982, w: 145, h: 112, roofColor: '#d5a87e', wallColor: '#8d6442', style: 'quad' },

    // --- ECR GATE PAVILION (North-West of ECR Entrance Boulevard) ---
    { id: 'ecr_gate_house', name: 'ECR Security & Pavilion', x: 2435, y: 170, w: 135, h: 102, roofColor: '#d9d2c4', wallColor: '#8c806f', style: 'annex' }
  ];

  // Water Tanks / Ponds from Master Plan
  const PONDS = [
    { x: 2515, y: 375, r: 26 },
    { x: 1775, y: 1075, r: 28 },
    { x: 1095, y: 1135, r: 24 }
  ];

  // 3 Energy Drink Shops placed along the main running path junctions!
  const SHOPS = [
    {
      id: 'shop_academic',
      name: 'Amphitheater Juice Bar',
      subtitle: 'Academic Plaza Entrance',
      x: 1790,
      y: 635,
      radius: 68
    },
    {
      id: 'shop_sports',
      name: 'Play Area Volt Booth',
      subtitle: 'Basketball & Spine Curve',
      x: 1345,
      y: 650,
      radius: 68
    },
    {
      id: 'shop_hostel',
      name: 'Gurukulam Night Canteen',
      subtitle: 'Central Hostel Junction',
      x: 925,
      y: 720,
      radius: 68
    }
  ];

  const NAMED_AREAS = [
    { name: 'ECR SH-49 Main Entrance Loop', x: 2470, y: 100, w: 450, h: 440 },
    { name: 'Academic Amphitheater Plaza', x: 1750, y: 380, w: 740, h: 570 },
    { name: 'Play Area (Cricket & Football)', x: 1440, y: 85, w: 840, h: 300 },
    { name: 'Basketball & Recreation Loop', x: 1280, y: 400, w: 465, h: 275 },
    { name: 'Butterfly Executive Block', x: 1465, y: 710, w: 265, h: 210 },
    { name: 'South Open Grounds', x: 1260, y: 930, w: 540, h: 265 },
    { name: 'Central Hostel Complex', x: 670, y: 400, w: 600, h: 285 },
    { name: 'Faculty & Executive Villas', x: 300, y: 400, w: 365, h: 285 },
    { name: 'Fruit Garden (SW Campus)', x: 300, y: 710, w: 460, h: 300 },
    { name: 'Gurukulam South Hostels', x: 760, y: 730, w: 460, h: 460 }
  ];

  // Campus Trees (carefully placed in green lawns/courtyards, clear of roads & buildings)
  const TREES = [
    // Fruit Garden orchard
    [400, 785, 21], [495, 795, 23], [585, 815, 22], [675, 840, 24],
    [520, 890, 23], [625, 928, 25], [705, 945, 21],
    // Spine greenery & courts
    [430, 648, 16], [685, 650, 16], [1240, 650, 16],
    [1595, 585, 20], [1685, 585, 20],
    // Academic plaza & entrance trees
    [2060, 445, 19], [2385, 555, 22], [2040, 865, 20], [2390, 675, 20],
    [2640, 495, 24], [2745, 415, 24], [2675, 195, 22], [2340, 215, 23],
    // South Open Grounds & Hostels
    [1350, 1020, 22], [1495, 1120, 24], [1660, 1085, 22],
    [1225, 1055, 23], [755, 1045, 22], [1405, 345, 21]
  ].map(([x, y, r]) => ({ x, y, r }));

  // Snake spawn spots (open lawns, gardens & path borders, clear of buildings)
  const SNAKE_SPOTS = [
    { x: 465, y: 805, zone: 'Fruit Garden' },
    { x: 640, y: 885, zone: 'Fruit Garden Edge' },
    { x: 428, y: 585, zone: 'Faculty Villas' },
    { x: 620, y: 495, zone: 'Executive Suites Lawn' },
    { x: 925, y: 560, zone: 'Central Hostel Blvd' },
    { x: 1185, y: 695, zone: 'Hostel Spine Verge' },
    { x: 1625, y: 230, zone: 'Play Area West' },
    { x: 1950, y: 215, zone: 'Play Area Center' },
    { x: 2180, y: 295, zone: 'Play Area East' },
    { x: 1475, y: 585, zone: 'Basketball Court' },
    { x: 1705, y: 545, zone: 'Activity Center Hedge' },
    { x: 2115, y: 635, zone: 'Academic Amphitheater' },
    { x: 2045, y: 515, zone: 'Academic Plaza' },
    { x: 2350, y: 610, zone: 'Academic East Lawn' },
    { x: 2635, y: 315, zone: 'ECR Teardrop Island' },
    { x: 2785, y: 215, zone: 'Main Entrance Gate' },
    { x: 1445, y: 1030, zone: 'South Open Grounds' },
    { x: 1660, y: 1005, zone: 'South Grounds Tank' },
    { x: 1385, y: 835, zone: 'Butterfly Block Lawn' },
    { x: 925, y: 865, zone: 'Gurukulam Hostels' },
    { x: 1135, y: 1035, zone: 'Campus Quarters Edge' }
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

  function clampToBoundary(x, y, r) {
    let nx = x;
    let ny = y;
    if (!pointInPoly(nx, ny, BOUNDARY_POLY)) {
      let bestDist = Infinity;
      let bestX = nx;
      let bestY = ny;
      for (let i = 0; i < BOUNDARY_POLY.length; i++) {
        const a = BOUNDARY_POLY[i];
        const b = BOUNDARY_POLY[(i + 1) % BOUNDARY_POLY.length];
        const abx = b[0] - a[0];
        const aby = b[1] - a[1];
        const lenSq = abx * abx + aby * aby || 1;
        const t = Math.max(0, Math.min(1, ((nx - a[0]) * abx + (ny - a[1]) * aby) / lenSq));
        const px = a[0] + abx * t;
        const py = a[1] + aby * t;
        const d = Math.hypot(nx - px, ny - py);
        if (d < bestDist) {
          bestDist = d;
          const inX = 1600 - px;
          const inY = 620 - py;
          const inLen = Math.hypot(inX, inY) || 1;
          bestX = px + (inX / inLen) * (r + 4);
          bestY = py + (inY / inLen) * (r + 4);
        }
      }
      nx = bestX;
      ny = bestY;
    } else {
      for (let i = 0; i < BOUNDARY_POLY.length; i++) {
        const a = BOUNDARY_POLY[i];
        const b = BOUNDARY_POLY[(i + 1) % BOUNDARY_POLY.length];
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

  function resolveCollisions(x, y, r) {
    let { x: nx, y: ny } = clampToBoundary(x, y, r);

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

    return clampToBoundary(nx, ny, r);
  }

  function getZoneName(x, y) {
    for (const a of NAMED_AREAS) {
      if (x >= a.x && x <= a.x + a.w && y >= a.y && y <= a.y + a.h) {
        return a.name;
      }
    }
    return 'Great Lakes Campus Premises';
  }

  function drawBuildingShape(ctx, b) {
    if (b.style === 'butterfly') {
      // Iconic 4-wing Butterfly Executive Block from Master Plan
      const cx = b.x + b.w / 2;
      const cy = b.y + b.h / 2;
      const wings = [
        [b.x + 12, b.y + 8, 76, 62],
        [b.x + b.w - 88, b.y + 8, 76, 62],
        [b.x + 18, b.y + b.h - 72, 70, 62],
        [b.x + b.w - 88, b.y + b.h - 72, 70, 62]
      ];
      // Drop shadow
      ctx.fillStyle = 'rgba(12, 14, 23, 0.42)';
      for (const [wx, wy, ww, wh] of wings) ctx.fillRect(wx + 8, wy + 10, ww, wh);
      ctx.fillRect(cx - 20 + 8, cy - 35 + 10, 40, 70);

      // Walls & roofs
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
      // Central atrium spine
      ctx.fillStyle = '#c84b31';
      ctx.fillRect(cx - 18, cy - 38, 36, 76);
      ctx.strokeStyle = '#0c0e17';
      ctx.lineWidth = 3;
      ctx.strokeRect(cx - 18, cy - 38, 36, 76);
      return;
    }

    // Standard / Stylized 2.5D Comic Extruded Building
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
    } else if (b.style === 'quad' || b.style === 'hostel_u') {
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
    } else if (b.style === 'villa') {
      ctx.strokeStyle = '#0c0e17';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(b.x + 8, b.y + (b.h - 8) / 2);
      ctx.lineTo(b.x + b.w - 8, b.y + (b.h - 8) / 2);
      ctx.stroke();
    }
  }

  function renderWorld(ctx, time, player, activeShopId) {
    // 1. Outside Campus Void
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

    // Outside ECR SH-49 label
    ctx.save();
    ctx.translate(2945, 260);
    ctx.rotate(1.18);
    ctx.fillStyle = '#252c3b';
    ctx.fillRect(-180, -24, 540, 48);
    ctx.font = 'bold 14px "Chakra Petch", sans-serif';
    ctx.fillStyle = '#ffd60a';
    ctx.textAlign = 'center';
    ctx.fillText('E.C. ROAD (SH-49)  →  TO PONDICHERRY (OUTSIDE BOUNDARY)', 85, 5);
    ctx.restore();

    // 2. Clip inside Campus Premises Polygon
    ctx.save();
    ctx.beginPath();
    BOUNDARY_POLY.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
    ctx.closePath();
    ctx.clip();

    // Lush Campus Turf
    ctx.fillStyle = '#326a3e';
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    ctx.fillStyle = '#2c6038';
    for (let x = 280; x < WORLD_W; x += 88) {
      ctx.fillRect(x, 0, 44, WORLD_H);
    }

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

    // 4. Campus Roads & Running Spine (Drawn BEFORE buildings, with clean curbs)
    // Pass 1: Ink curb outline across all roads for clean seamless intersections!
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const r of ROADS) {
      ctx.strokeStyle = '#0c0e17';
      ctx.lineWidth = r.width + 8;
      ctx.beginPath();
      r.points.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
      ctx.stroke();
    }
    // Pass 2: Road surface fill
    for (const r of ROADS) {
      ctx.strokeStyle = r.type === 'road' ? '#4d566b' : '#b79e7c';
      ctx.lineWidth = r.width;
      ctx.beginPath();
      r.points.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
      ctx.stroke();
    }
    // Pass 3: Yellow dashed center lines on main roads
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

    // ECR Teardrop Roundabout Island
    ctx.beginPath();
    ctx.arc(2765, 275, 26, 0, Math.PI * 2);
    ctx.fillStyle = '#c84b31';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#0c0e17';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(2765, 275, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd60a';
    ctx.fill();
    ctx.stroke();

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

    // 7. Energy Drink Shops along Running Path
    for (const shop of SHOPS) {
      const isNear = shop.id === activeShopId;
      const pulse = 1 + Math.sin(time * 5) * 0.06;

      ctx.save();
      ctx.beginPath();
      ctx.arc(shop.x, shop.y, shop.radius * (isNear ? 1.04 : pulse), 0, Math.PI * 2);
      ctx.fillStyle = isNear ? 'rgba(0, 229, 255, 0.24)' : 'rgba(0, 229, 255, 0.11)';
      ctx.fill();
      ctx.setLineDash([10, 8]);
      ctx.lineWidth = isNear ? 4 : 2.5;
      ctx.strokeStyle = isNear ? '#ffd60a' : '#00e5ff';
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = 'rgba(12, 14, 23, 0.48)';
      ctx.fillRect(shop.x - 24, shop.y - 16, 56, 42);

      ctx.fillStyle = '#141827';
      ctx.fillRect(shop.x - 28, shop.y - 24, 56, 40);
      ctx.strokeStyle = '#0c0e17';
      ctx.lineWidth = 3.5;
      ctx.strokeRect(shop.x - 28, shop.y - 24, 56, 40);

      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#00e5ff' : '#ffd60a';
        ctx.fillRect(shop.x - 26 + i * 13, shop.y - 22, 13, 14);
      }
      ctx.strokeRect(shop.x - 28, shop.y - 24, 56, 16);

      ctx.font = 'bold 12px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd60a';
      ctx.fillText('⚡ DRINKS', shop.x, shop.y + 8);

      const tw = ctx.measureText(shop.name).width + 16;
      ctx.fillStyle = '#0c0e17';
      ctx.fillRect(shop.x - tw / 2, shop.y - 46, tw, 18);
      ctx.fillStyle = isNear ? '#ffd60a' : '#00e5ff';
      ctx.fillText(shop.name, shop.x, shop.y - 33);
    }

    // 8. Buildings (Cleanly Separated From All Roads)
    for (const b of BUILDINGS) {
      drawBuildingShape(ctx, b);
      if (b.w >= 115) {
        ctx.font = 'bold 11px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center';
        const label = b.name.toUpperCase();
        const lw = ctx.measureText(label).width + 12;
        const lx = b.x + b.w / 2;
        const ly = b.y + b.h / 2 - 4;
        ctx.fillStyle = 'rgba(12, 14, 23, 0.86)';
        ctx.fillRect(lx - lw / 2, ly - 11, lw, 17);
        ctx.strokeStyle = '#ffd60a';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(lx - lw / 2, ly - 11, lw, 17);
        ctx.fillStyle = '#fff8e7';
        ctx.fillText(label, lx, ly + 1);
      }
    }

    // 9. Campus Trees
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

    // 10. Campus Compound Wall Outline
    ctx.beginPath();
    BOUNDARY_POLY.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
    ctx.closePath();
    ctx.strokeStyle = '#0c0e17';
    ctx.lineWidth = 11;
    ctx.stroke();
    ctx.strokeStyle = '#ffd60a';
    ctx.lineWidth = 5;
    ctx.stroke();

    // ECR Main Gate Marker
    ctx.font = 'bold 12px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    const gTxt = 'ECR MAIN GATE (CAMPUS BOUNDARY)';
    const gw = ctx.measureText(gTxt).width + 18;
    ctx.fillStyle = '#ff2a3c';
    ctx.fillRect(2845 - gw / 2, 240, gw, 22);
    ctx.strokeStyle = '#0c0e17';
    ctx.lineWidth = 3;
    ctx.strokeRect(2845 - gw / 2, 240, gw, 22);
    ctx.fillStyle = '#fff8e7';
    ctx.fillText(gTxt, 2845, 255);
  }

  return {
    WORLD_W,
    WORLD_H,
    PREMISES,
    BOUNDARY_POLY,
    ROADS,
    ACADEMIC_RING,
    BUILDINGS,
    SHOPS,
    SNAKE_SPOTS,
    PONDS,
    resolveCollisions,
    getZoneName,
    renderWorld
  };
})();
