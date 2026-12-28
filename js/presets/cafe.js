/**
 * BrewPass Phase 1 Preset Module — Specialty Cafe & Coffee Bar (ES6+)
 *
 * Includes category defaults, templates, 4 visual styles, print layouts,
 * and shared vector right-side decorative patterns (SVG + Canvas 2D + jsPDF).
 */
(() => {
  'use strict';

  const BP = (window.BrewPass = window.BrewPass || {});
  BP.presets = BP.presets || {};

  const cafePreset = {
    id: 'cafe',
    label: 'Cafe & Coffee Bar',
    description: 'Editorial coffee vouchers and compact counter drink tokens for independent cafes.',

    defaultFields: {
      kicker: 'COFFEE',
      title: 'VOUCHER',
      offer: 'DISCOUNT 35% OFF',
      validDate: '2027-05-19',
      noExpiry: false,
      website: 'WWW.YOURCAFESITE.COM',
      logoDataUrl: '',
      logoAspect: 1,
      showPattern: true,
      patternId: 'beans',
      customBg: '#FDF9F3',
      customBadge: '#8B3E22',
      customText: '#1F140E',
      showSerial: true,
      serialPrefix: 'CAF-',
      serialNumber: 1,
      autoIncrement: true,
      themeId: 'editorial-classic',
      paperSize: 'a4',
      gridPresetId: 'tokens-24up',
      pageCount: 1,
      cutLines: true,
      activeQuickPreset: 'discount-35',
      activeDateShortcut: ''
    },

    quickPresets: [
      {
        id: 'discount-35',
        label: '35% Off Coffee',
        tooltip: 'Classic white voucher with a roasted brown discount stamp.',
        icon: 'percent',
        fields: {
          kicker: 'COFFEE',
          title: 'VOUCHER',
          offer: 'DISCOUNT 35% OFF',
          themeId: 'editorial-classic',
          patternId: 'beans'
        }
      },
      {
        id: 'free-latte',
        label: 'Free Latte',
        tooltip: 'Complimentary drink card on warm kraft and matcha.',
        icon: 'coffee',
        fields: {
          kicker: 'ROAST & CO.',
          title: 'FREE LATTE',
          offer: 'COMPLIMENTARY 12 OZ',
          themeId: 'kraft-matcha',
          patternId: 'leaves'
        }
      },
      {
        id: 'bogo-espresso',
        label: 'Buy 1 Get 1',
        tooltip: 'Dark espresso pass for two-for-one offers.',
        icon: 'sparkles',
        fields: {
          kicker: 'ESPRESSO BAR',
          title: 'COFFEE PASS',
          offer: 'BUY 1 GET 1 FREE',
          themeId: 'dark-roast',
          patternId: 'crema'
        }
      },
      {
        id: 'counter-token',
        label: 'Drink Token',
        tooltip: 'Pre-paid drink token using your custom brand colors.',
        icon: 'ticket',
        fields: {
          kicker: 'BARISTA COUNTER',
          title: 'DRINK TOKEN',
          offer: '1 FREE ESPRESSO',
          themeId: 'custom-brand',
          patternId: 'tokens'
        }
      }
    ],

    themes: [
      {
        id: 'editorial-classic',
        name: 'Editorial Classic',
        description: 'White card & roasted brown stamp',
        cssClass: 'theme-editorial-classic',
        layoutStyle: 'editorial',
        patternId: 'beans',
        canvasWidth: 1200,
        canvasHeight: 700,
        colors: {
          bg: '#FFFFFF',
          bgRgb: [255, 255, 255],
          border: '#DDD3C8',
          borderRgb: [221, 211, 200],
          kicker: '#231710',
          kickerRgb: [35, 23, 16],
          title: '#140E0A',
          titleRgb: [20, 14, 10],
          muted: '#4C3E34',
          mutedRgb: [76, 62, 52],
          badgeBg: '#5C4028',
          badgeBgRgb: [92, 64, 40],
          badgeText: '#FFFFFF',
          badgeTextRgb: [255, 255, 255],
          footer: '#57463A',
          footerRgb: [87, 70, 58],
          serialBg: null,
          serialBgRgb: null,
          serialText: '#5C4028',
          serialTextRgb: [92, 64, 40],
          patternHex: '#5C4028',
          patternRgb: [92, 64, 40],
          patternFillAlpha: 0.09,
          patternStrokeAlpha: 0.28,
          grainColor: 'rgba(35, 23, 16, 0.028)'
        }
      },
      {
        id: 'dark-roast',
        name: 'Dark Roast Espresso',
        description: 'Deep espresso & caramel gold',
        cssClass: 'theme-dark-roast',
        layoutStyle: 'editorial',
        patternId: 'crema',
        canvasWidth: 1200,
        canvasHeight: 700,
        colors: {
          bg: '#1F1611',
          bgRgb: [31, 22, 17],
          border: '#7A5635',
          borderRgb: [122, 86, 53],
          kicker: '#DFC7AC',
          kickerRgb: [223, 199, 172],
          title: '#FAF4EC',
          titleRgb: [250, 244, 236],
          muted: '#CBB7A1',
          mutedRgb: [203, 183, 161],
          badgeBg: '#C88A4B',
          badgeBgRgb: [200, 138, 75],
          badgeText: '#1F1611',
          badgeTextRgb: [31, 22, 17],
          footer: '#D3BFA9',
          footerRgb: [211, 191, 169],
          serialBg: null,
          serialBgRgb: null,
          serialText: '#E5C6A4',
          serialTextRgb: [229, 198, 164],
          patternHex: '#C88A4B',
          patternRgb: [200, 138, 75],
          patternFillAlpha: 0.13,
          patternStrokeAlpha: 0.36,
          grainColor: 'rgba(255, 244, 232, 0.03)'
        }
      },
      {
        id: 'kraft-matcha',
        name: 'Warm Kraft & Matcha',
        description: 'Kraft paper & matcha green',
        cssClass: 'theme-kraft-matcha',
        layoutStyle: 'editorial',
        patternId: 'leaves',
        canvasWidth: 1200,
        canvasHeight: 700,
        colors: {
          bg: '#F4EDE2',
          bgRgb: [244, 237, 226],
          border: '#C6B8A4',
          borderRgb: [198, 184, 164],
          kicker: '#2E5A36',
          kickerRgb: [46, 90, 54],
          title: '#231710',
          titleRgb: [35, 23, 16],
          muted: '#524235',
          mutedRgb: [82, 66, 53],
          badgeBg: '#2E5A36',
          badgeBgRgb: [46, 90, 54],
          badgeText: '#FFFFFF',
          badgeTextRgb: [255, 255, 255],
          footer: '#4D3F32',
          footerRgb: [77, 63, 50],
          serialBg: null,
          serialBgRgb: null,
          serialText: '#2E5A36',
          serialTextRgb: [46, 90, 54],
          patternHex: '#2E5A36',
          patternRgb: [46, 90, 54],
          patternFillAlpha: 0.10,
          patternStrokeAlpha: 0.30,
          grainColor: 'rgba(62, 46, 28, 0.035)'
        }
      },
      {
        id: 'custom-brand',
        name: 'Custom Brand',
        description: 'Your own cafe brand colors',
        cssClass: 'theme-custom-brand',
        layoutStyle: 'editorial',
        patternId: 'tokens',
        canvasWidth: 1200,
        canvasHeight: 700,
        colors: {
          bg: '#FDF9F3',
          bgRgb: [253, 249, 243],
          border: '#E2CEBE',
          borderRgb: [226, 206, 190],
          kicker: '#371E12',
          kickerRgb: [55, 30, 18],
          title: '#1F140E',
          titleRgb: [31, 20, 14],
          muted: '#5D5048',
          mutedRgb: [93, 80, 72],
          badgeBg: '#8B3E22',
          badgeBgRgb: [139, 62, 34],
          badgeText: '#FFFFFF',
          badgeTextRgb: [255, 255, 255],
          footer: '#63564E',
          footerRgb: [99, 86, 78],
          serialBg: null,
          serialBgRgb: null,
          serialText: '#8B3E22',
          serialTextRgb: [139, 62, 34],
          patternHex: '#8B3E22',
          patternRgb: [139, 62, 34],
          patternFillAlpha: 0.09,
          patternStrokeAlpha: 0.28,
          grainColor: 'rgba(35, 23, 16, 0.025)'
        }
      }
    ],

    gridPresets: [
      {
        id: 'tokens-24up',
        label: '24 per sheet (3×8)',
        shortLabel: '24 per sheet',
        cols: 3,
        rows: 8,
        perPage: 24,
        cssClass: 'grid-3x8',
        tooltip: 'Compact cards, 3 × 8 per page.'
      },
      {
        id: 'voucher-8up',
        label: '8 per sheet (2×4)',
        shortLabel: '8 per sheet',
        cols: 2,
        rows: 4,
        perPage: 8,
        cssClass: 'grid-2x4',
        tooltip: 'Large voucher cards, 2 × 4 per page.'
      }
    ],

    paperSizes: {
      a4: {
        id: 'a4',
        label: 'A4',
        cssPageSize: 'A4 portrait',
        widthMm: 210,
        heightMm: 297,
        marginMm: 10
      },
      letter: {
        id: 'letter',
        label: 'US Letter',
        cssPageSize: 'letter portrait',
        widthMm: 215.9,
        heightMm: 279.4,
        marginMm: 10
      }
    },

    pageOptions: [1, 2, 3, 5]
  };

  /* ==========================================================================
     Right-Side Decorative Template Patterns (170 × 560 virtual right-strip space)
     Shared across Live DOM SVG, HTML5 Canvas PNG, Direct Print, and jsPDF
     ========================================================================== */
  const PATTERN_LAYOUTS = {
    // 1. Editorial Classic (35% Off Coffee): Scattered Roasted Coffee Beans
    beans: [
      { type: 'bean', x: 108, y: 66, angle: -22, scale: 1.02 },
      { type: 'bean', x: 138, y: 140, angle: 20, scale: 1.08 },
      { type: 'bean', x: 76, y: 196, angle: -38, scale: 0.94 },
      { type: 'bean', x: 104, y: 276, angle: 28, scale: 1.06 },
      { type: 'bean', x: 136, y: 352, angle: 76, scale: 0.98 },
      { type: 'bean', x: 74, y: 432, angle: -16, scale: 0.92 },
      { type: 'bean', x: 122, y: 454, angle: 16, scale: 1.04 }
    ],

    // 2. Warm Kraft & Matcha (Free Latte): Botanical Tea & Coffee Leaves
    leaves: [
      { type: 'leaf', x: 112, y: 68, angle: -28, scale: 1.04 },
      { type: 'leaf', x: 138, y: 146, angle: 24, scale: 1.08 },
      { type: 'dot', x: 96, y: 136, angle: 0, scale: 0.9 },
      { type: 'leaf', x: 78, y: 204, angle: -42, scale: 0.95 },
      { type: 'leaf', x: 106, y: 284, angle: 30, scale: 1.06 },
      { type: 'leaf', x: 136, y: 360, angle: 66, scale: 0.96 },
      { type: 'dot', x: 102, y: 382, angle: 0, scale: 0.85 },
      { type: 'leaf', x: 78, y: 434, angle: -22, scale: 0.94 },
      { type: 'leaf', x: 124, y: 462, angle: 18, scale: 1.02 }
    ],

    // 3. Dark Roast Espresso (Buy 1 Get 1): Golden Crema Sparkles & Beans
    crema: [
      { type: 'star', x: 114, y: 68, angle: 0, scale: 1.06 },
      { type: 'bean', x: 138, y: 146, angle: 24, scale: 0.98 },
      { type: 'star', x: 78, y: 204, angle: 15, scale: 0.88 },
      { type: 'ring', x: 110, y: 282, angle: 0, scale: 0.96 },
      { type: 'bean', x: 136, y: 358, angle: -32, scale: 1.0 },
      { type: 'star', x: 78, y: 430, angle: 0, scale: 0.94 },
      { type: 'dot', x: 126, y: 462, angle: 0, scale: 1.15 }
    ],

    // 4. Counter Drink Token (Drink Token): Barista Stamp Rings & Beans
    tokens: [
      { type: 'ring', x: 116, y: 74, angle: 0, scale: 1.02 },
      { type: 'bean', x: 138, y: 156, angle: 24, scale: 0.96 },
      { type: 'dot', x: 84, y: 196, angle: 0, scale: 1.1 },
      { type: 'ring', x: 96, y: 274, angle: 0, scale: 1.06 },
      { type: 'bean', x: 134, y: 356, angle: -28, scale: 0.98 },
      { type: 'ring', x: 84, y: 436, angle: 0, scale: 0.9 },
      { type: 'dot', x: 128, y: 466, angle: 0, scale: 1.05 }
    ]
  };

  function rotatePoint(lx, ly, rad, cx, cy) {
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    return [cx + lx * cos - ly * sin, cy + lx * sin + ly * cos];
  }

  function getMotifPolygons(item, cx, cy, s) {
    const rad = ((item.angle || 0) * Math.PI) / 180;
    const sc = s * (item.scale || 1);

    if (item.type === 'bean') {
      const rx = 11 * sc;
      const ry = 16.5 * sc;
      const outline = [];
      const steps = 24;
      for (let i = 0; i < steps; i++) {
        const t = (i / steps) * Math.PI * 2;
        outline.push(rotatePoint(rx * Math.cos(t), ry * Math.sin(t), rad, cx, cy));
      }
      const crease = [];
      const cSteps = 10;
      for (let i = 0; i <= cSteps; i++) {
        const u = -0.82 + (1.64 * i) / cSteps;
        const ly = u * ry;
        const lx = 2.8 * sc * Math.sin(u * Math.PI);
        crease.push(rotatePoint(lx, ly, rad, cx, cy));
      }
      return { closedPolys: [outline], openLines: [crease], circles: [] };
    }

    if (item.type === 'leaf') {
      const w = 9.5 * sc;
      const h = 18 * sc;
      const outline = [];
      const halfSteps = 12;
      for (let i = 0; i <= halfSteps; i++) {
        const u = -1 + (2 * i) / halfSteps;
        const ly = u * h;
        const lx = w * (1 - u * u);
        outline.push(rotatePoint(lx, ly, rad, cx, cy));
      }
      for (let i = halfSteps - 1; i >= 1; i--) {
        const u = -1 + (2 * i) / halfSteps;
        const ly = u * h;
        const lx = -w * (1 - u * u);
        outline.push(rotatePoint(lx, ly, rad, cx, cy));
      }
      const vein = [
        rotatePoint(0, -h * 0.85, rad, cx, cy),
        rotatePoint(0, h * 0.9, rad, cx, cy)
      ];
      return { closedPolys: [outline], openLines: [vein], circles: [] };
    }

    if (item.type === 'star') {
      const outer = 15 * sc;
      const inner = 4 * sc;
      const poly = [];
      for (let i = 0; i < 8; i++) {
        const r = i % 2 === 0 ? outer : inner;
        const a = (i * Math.PI) / 4;
        poly.push(rotatePoint(r * Math.cos(a), r * Math.sin(a), rad, cx, cy));
      }
      return { closedPolys: [poly], openLines: [], circles: [] };
    }

    if (item.type === 'ring') {
      return {
        closedPolys: [],
        openLines: [],
        circles: [
          { cx, cy, r: 12.5 * sc, filled: true },
          { cx, cy, r: 7.2 * sc, filled: false }
        ]
      };
    }

    // 'dot'
    return {
      closedPolys: [],
      openLines: [],
      circles: [{ cx, cy, r: 3.6 * sc, filled: true, solidDot: true }]
    };
  }

  function pointsToSvgPath(pts, closed) {
    if (!pts.length) return '';
    const d = pts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p[0].toFixed(2)} ${p[1].toFixed(2)}`)
      .join(' ');
    return closed ? `${d} Z` : d;
  }

  function buildPatternSvg(theme) {
    const items = PATTERN_LAYOUTS[theme.patternId] || PATTERN_LAYOUTS.beans;
    const strokeHex = theme.colors.patternHex || '#5C4028';
    const fillAlpha = theme.colors.patternFillAlpha || 0.1;
    const strokeAlpha = theme.colors.patternStrokeAlpha || 0.28;

    const parts = [];
    for (const item of items) {
      const geom = getMotifPolygons(item, item.x, item.y, 1);
      for (const poly of geom.closedPolys) {
        const d = pointsToSvgPath(poly, true);
        parts.push(
          `<path d="${d}" fill="${strokeHex}" fill-opacity="${fillAlpha}" stroke="${strokeHex}" stroke-opacity="${strokeAlpha}" stroke-width="1.75" stroke-linejoin="round"/>`
        );
      }
      for (const line of geom.openLines) {
        const d = pointsToSvgPath(line, false);
        parts.push(
          `<path d="${d}" fill="none" stroke="${strokeHex}" stroke-opacity="${strokeAlpha}" stroke-width="1.6" stroke-linecap="round"/>`
        );
      }
      for (const c of geom.circles) {
        const fOpacity = c.solidDot ? strokeAlpha : c.filled ? fillAlpha : 0;
        parts.push(
          `<circle cx="${c.cx.toFixed(1)}" cy="${c.cy.toFixed(1)}" r="${c.r.toFixed(1)}" fill="${strokeHex}" fill-opacity="${fOpacity}" stroke="${strokeHex}" stroke-opacity="${strokeAlpha}" stroke-width="1.65"/>`
        );
      }
    }

    return `<svg class="voucher-pattern-svg" viewBox="0 0 170 560" preserveAspectRatio="xMaxYMid meet" aria-hidden="true">${parts.join('')}</svg>`;
  }

  function drawPatternCanvas(ctx, theme, ix, iy, iw, ih) {
    const items = PATTERN_LAYOUTS[theme.patternId] || PATTERN_LAYOUTS.beans;
    const [r, g, b] = theme.colors.patternRgb || [92, 64, 40];
    const fillStyle = `rgba(${r}, ${g}, ${b}, ${theme.colors.patternFillAlpha || 0.1})`;
    const strokeStyle = `rgba(${r}, ${g}, ${b}, ${theme.colors.patternStrokeAlpha || 0.28})`;

    const stripW = iw * 0.165;
    const stripX = ix + iw - stripW;
    const stripY = iy;
    const stripH = ih;
    const s = Math.min(stripW / 170, stripH / 560);

    ctx.save();
    ctx.lineWidth = Math.max(1.5, 1.8 * s);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (const item of items) {
      const cx = stripX + (item.x / 170) * stripW;
      const cy = stripY + (item.y / 560) * stripH;
      const geom = getMotifPolygons(item, cx, cy, s);

      for (const poly of geom.closedPolys) {
        ctx.beginPath();
        poly.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt[0], pt[1]) : ctx.lineTo(pt[0], pt[1])));
        ctx.closePath();
        ctx.fillStyle = fillStyle;
        ctx.fill();
        ctx.strokeStyle = strokeStyle;
        ctx.stroke();
      }

      for (const line of geom.openLines) {
        ctx.beginPath();
        line.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt[0], pt[1]) : ctx.lineTo(pt[0], pt[1])));
        ctx.strokeStyle = strokeStyle;
        ctx.stroke();
      }

      for (const c of geom.circles) {
        ctx.beginPath();
        ctx.arc(c.cx, c.cy, c.r, 0, Math.PI * 2);
        if (c.solidDot) {
          ctx.fillStyle = strokeStyle;
          ctx.fill();
        } else {
          if (c.filled) {
            ctx.fillStyle = fillStyle;
            ctx.fill();
          }
          ctx.strokeStyle = strokeStyle;
          ctx.stroke();
        }
      }
    }

    ctx.restore();
  }

  function blendRgb(fg, bg, alpha) {
    return [
      Math.round(fg[0] * alpha + bg[0] * (1 - alpha)),
      Math.round(fg[1] * alpha + bg[1] * (1 - alpha)),
      Math.round(fg[2] * alpha + bg[2] * (1 - alpha))
    ];
  }

  function drawPdfPath(doc, pts, style) {
    if (pts.length < 2) return;
    const deltas = [];
    for (let i = 1; i < pts.length; i++) {
      deltas.push([pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]]);
    }
    const closed = style === 'FD' || style === 'F' || style === 'CLOSE_S';
    const op = style === 'CLOSE_S' ? 'S' : style;
    doc.lines(deltas, pts[0][0], pts[0][1], [1, 1], op, closed);
  }

  function drawPatternPdf(doc, theme, ix, iy, iw, ih) {
    const items = PATTERN_LAYOUTS[theme.patternId] || PATTERN_LAYOUTS.beans;
    const fgRgb = theme.colors.patternRgb || [92, 64, 40];
    const bgRgb = theme.colors.bgRgb || [255, 255, 255];
    const fillRgb = blendRgb(fgRgb, bgRgb, theme.colors.patternFillAlpha || 0.1);
    const strokeRgb = blendRgb(fgRgb, bgRgb, theme.colors.patternStrokeAlpha || 0.28);

    const stripW = iw * 0.165;
    const stripX = ix + iw - stripW;
    const stripY = iy;
    const stripH = ih;
    const s = Math.min(stripW / 170, stripH / 560);

    doc.setLineDashPattern([], 0);
    doc.setLineWidth(Math.max(0.14, 1.7 * s));
    doc.setFillColor(...fillRgb);
    doc.setDrawColor(...strokeRgb);

    for (const item of items) {
      const cx = stripX + (item.x / 170) * stripW;
      const cy = stripY + (item.y / 560) * stripH;
      const geom = getMotifPolygons(item, cx, cy, s);

      for (const poly of geom.closedPolys) {
        doc.setFillColor(...fillRgb);
        doc.setDrawColor(...strokeRgb);
        drawPdfPath(doc, poly, 'FD');
      }

      for (const line of geom.openLines) {
        doc.setDrawColor(...strokeRgb);
        drawPdfPath(doc, line, 'S');
      }

      for (const c of geom.circles) {
        if (c.solidDot) {
          doc.setFillColor(...strokeRgb);
          doc.circle(c.cx, c.cy, c.r, 'F');
        } else if (c.filled) {
          doc.setFillColor(...fillRgb);
          doc.setDrawColor(...strokeRgb);
          doc.circle(c.cx, c.cy, c.r, 'FD');
        } else {
          doc.setDrawColor(...strokeRgb);
          doc.circle(c.cx, c.cy, c.r, 'S');
        }
      }
    }
  }

  function normalizeHex(input, fallback = '#5C4028') {
    if (typeof input !== 'string') return fallback;
    let raw = input.trim().replace(/^#+/, '');
    if (/^[0-9a-fA-F]{3}$/.test(raw)) {
      raw = raw
        .split('')
        .map((ch) => ch + ch)
        .join('');
    }
    if (/^[0-9a-fA-F]{6}$/.test(raw)) {
      return `#${raw.toUpperCase()}`;
    }
    return fallback;
  }

  function hexToRgb(hex) {
    const clean = normalizeHex(hex, '#000000').slice(1);
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16)
    ];
  }

  function rgbToHex([r, g, b]) {
    const clamp = (n) => Math.max(0, Math.min(255, Math.round(n)));
    return (
      '#' +
      [clamp(r), clamp(g), clamp(b)]
        .map((v) => v.toString(16).padStart(2, '0').toUpperCase())
        .join('')
    );
  }

  function getRelativeLuminance([r, g, b]) {
    const chan = (c) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * chan(r) + 0.7152 * chan(g) + 0.0722 * chan(b);
  }

  function getThemeById(preset, themeId, state = null) {
    const mappedId = themeId === 'counter-token' ? 'custom-brand' : themeId;
    const base = preset.themes.find((t) => t.id === mappedId) || preset.themes[0];
    const activePatternId =
      state && state.patternId && PATTERN_LAYOUTS[state.patternId]
        ? state.patternId
        : base.patternId || 'beans';

    if (base.id !== 'custom-brand' || !state) {
      return {
        ...base,
        patternId: activePatternId,
        isDarkBg: getRelativeLuminance(base.colors.bgRgb) < 0.22
      };
    }

    const bgHex = normalizeHex(state.customBg, preset.defaultFields.customBg || '#FDF9F3');
    const badgeHex = normalizeHex(state.customBadge, preset.defaultFields.customBadge || '#8B3E22');
    const textHex = normalizeHex(state.customText, preset.defaultFields.customText || '#1F140E');

    const bgRgb = hexToRgb(bgHex);
    const badgeBgRgb = hexToRgb(badgeHex);
    const titleRgb = hexToRgb(textHex);

    const isDarkBg = getRelativeLuminance(bgRgb) < 0.22;
    const badgeLum = getRelativeLuminance(badgeBgRgb);
    const badgeTextRgb = badgeLum >= 0.35 ? [24, 18, 14] : [255, 255, 255];

    const borderRgb = blendRgb(badgeBgRgb, bgRgb, isDarkBg ? 0.42 : 0.26);
    const kickerRgb = blendRgb(badgeBgRgb, titleRgb, 0.22);
    const mutedRgb = blendRgb(bgRgb, titleRgb, 0.24);
    const footerRgb = blendRgb(bgRgb, titleRgb, 0.26);
    const serialTextRgb = isDarkBg ? blendRgb([255, 255, 255], badgeBgRgb, 0.28) : badgeBgRgb;

    return {
      ...base,
      patternId: activePatternId,
      isDarkBg,
      colors: {
        ...base.colors,
        bg: bgHex,
        bgRgb,
        border: rgbToHex(borderRgb),
        borderRgb,
        kicker: rgbToHex(kickerRgb),
        kickerRgb,
        title: textHex,
        titleRgb,
        muted: rgbToHex(mutedRgb),
        mutedRgb,
        badgeBg: badgeHex,
        badgeBgRgb,
        badgeText: rgbToHex(badgeTextRgb),
        badgeTextRgb,
        footer: rgbToHex(footerRgb),
        footerRgb,
        serialText: rgbToHex(serialTextRgb),
        serialTextRgb,
        patternHex: badgeHex,
        patternRgb: badgeBgRgb,
        patternFillAlpha: isDarkBg ? 0.13 : 0.09,
        patternStrokeAlpha: isDarkBg ? 0.36 : 0.28,
        grainColor: isDarkBg ? 'rgba(255, 244, 232, 0.03)' : 'rgba(35, 23, 16, 0.025)'
      }
    };
  }

  function getGridPresetById(preset, gridPresetId) {
    return preset.gridPresets.find((g) => g.id === gridPresetId) || preset.gridPresets[0];
  }

  function formatSerialCode(prefix, num) {
    const cleanPrefix = (prefix == null ? 'CAF-' : String(prefix)).trim().toUpperCase().replace(/^#+/, '');
    const safeNum = Math.max(1, parseInt(num, 10) || 1);
    const padded = String(safeNum).padStart(3, '0');
    return `#${cleanPrefix}${padded}`;
  }

  function formatValidityLine(validDate, noExpiry) {
    if (noExpiry || !validDate) {
      return '';
    }
    const parts = String(validDate).split('-');
    if (parts.length !== 3) {
      return `VALID UNTIL ${String(validDate).toUpperCase()}`;
    }
    const year = Number(parts[0]);
    const monthIdx = Number(parts[1]) - 1;
    const day = Number(parts[2]);
    const dateObj = new Date(Date.UTC(year, monthIdx, day));
    if (Number.isNaN(dateObj.getTime())) {
      return '';
    }
    const formatted = new Intl.DateTimeFormat('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC'
    }).format(dateObj);
    return `VALID UNTIL ${formatted.toUpperCase()}`;
  }

  BP.presets.cafe = cafePreset;
  BP.patterns = {
    buildPatternSvg,
    drawPatternCanvas,
    drawPatternPdf
  };
  BP.utils = {
    getThemeById,
    getGridPresetById,
    formatSerialCode,
    formatValidityLine,
    normalizeHex
  };
})();
