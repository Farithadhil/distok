/**
 * BrewPass Digital Share Engine — High-Resolution HTML5 Canvas PNG Renderer (ES6+)
 *
 * Renders crisp retina vouchers (1200×700 px editorial / 1000×1000 px counter token)
 * with non-blocking Google Font readiness, subtle paper grain, and exact tracked typography.
 */
(() => {
  'use strict';

  const BP = (window.BrewPass = window.BrewPass || {});

  async function ensureCanvasFonts() {
    if (!document.fonts) return;
    const loadFonts = (async () => {
      await document.fonts.ready;
      await Promise.allSettled([
        document.fonts.load('700 44px "Playfair Display"'),
        document.fonts.load('800 108px "Playfair Display"'),
        document.fonts.load('600 22px "Plus Jakarta Sans"'),
        document.fonts.load('700 30px "Plus Jakarta Sans"')
      ]);
    })();

    const timeout = new Promise((resolve) => setTimeout(resolve, 1200));
    try {
      await Promise.race([loadFonts, timeout]);
    } catch {
      // Proceed gracefully with system serif/sans fallbacks if offline
    }
  }

  function createPaperGrainPattern(ctx, grainColor) {
    const tile = document.createElement('canvas');
    tile.width = 120;
    tile.height = 120;
    const tctx = tile.getContext('2d');
    tctx.fillStyle = grainColor || 'rgba(35, 23, 16, 0.025)';

    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < 420; i++) {
      const x = Math.floor(rand() * 120);
      const y = Math.floor(rand() * 120);
      const size = rand() > 0.72 ? 2 : 1;
      tctx.fillRect(x, y, size, size);
    }
    return ctx.createPattern(tile, 'repeat');
  }

  function measureTrackedWidth(ctx, text, trackingPx) {
    if (!text) return 0;
    const chars = Array.from(text);
    let total = 0;
    for (let i = 0; i < chars.length; i++) {
      total += ctx.measureText(chars[i]).width;
      if (i < chars.length - 1) total += trackingPx;
    }
    return total;
  }

  function drawTrackedCenteredText(ctx, text, centerX, y, trackingPx) {
    if (!text) return 0;
    const chars = Array.from(text);
    const totalWidth = measureTrackedWidth(ctx, text, trackingPx);
    let cursorX = centerX - totalWidth / 2;

    ctx.textAlign = 'left';
    for (let i = 0; i < chars.length; i++) {
      ctx.fillText(chars[i], cursorX, y);
      cursorX += ctx.measureText(chars[i]).width + trackingPx;
    }
    return totalWidth;
  }

  function fitTrackedFont(ctx, text, weight, family, maxWidth, startPx, minPx, trackingEm) {
    let size = startPx;
    while (size > minPx) {
      ctx.font = `${weight} ${size}px ${family}`;
      const width = measureTrackedWidth(ctx, text, size * trackingEm);
      if (width <= maxWidth) break;
      size -= 2;
    }
    ctx.font = `${weight} ${size}px ${family}`;
    return { size, trackingPx: size * trackingEm };
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function dataUrlToBlob(dataUrl) {
    const parts = dataUrl.split(',');
    const mimeMatch = parts[0].match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : 'image/png';
    const bin = atob(parts[1]);
    const len = bin.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return new Blob([bytes], { type: mime });
  }

  function canvasToPngBlob(canvas) {
    return new Promise((resolve, reject) => {
      if (typeof canvas.toBlob === 'function') {
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              try {
                resolve(dataUrlToBlob(canvas.toDataURL('image/png')));
              } catch (err) {
                reject(err);
              }
            }
          },
          'image/png',
          1.0
        );
      } else {
        try {
          resolve(dataUrlToBlob(canvas.toDataURL('image/png')));
        } catch (err) {
          reject(err);
        }
      }
    });
  }

  function loadImageElement(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Could not load logo image'));
      img.src = src;
    });
  }

  async function renderVoucherCanvas(state, preset) {
    await ensureCanvasFonts();

    const { getThemeById, formatSerialCode, formatValidityLine } = BP.utils;
    const theme = getThemeById(preset, state.themeId, state);
    const width = theme.canvasWidth || 1200;
    const height = theme.canvasHeight || 700;
    const isToken = theme.layoutStyle === 'token';

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    // 1. Base stationery paper fill
    ctx.fillStyle = theme.colors.bg;
    ctx.fillRect(0, 0, width, height);

    // 2. Subtle warm paper grain overlay
    const grain = createPaperGrainPattern(ctx, theme.colors.grainColor);
    if (grain) {
      ctx.fillStyle = grain;
      ctx.fillRect(0, 0, width, height);
    }

    // 3. Stationery inset frame
    const ix = isToken ? 62 : 40;
    const iy = isToken ? 62 : 40;
    const iw = width - ix * 2;
    const ih = height - iy * 2;

    if (isToken) {
      ctx.strokeStyle = theme.colors.border;
      ctx.lineWidth = 4;
      ctx.strokeRect(42, 42, width - 84, height - 84);

      ctx.save();
      ctx.strokeStyle = 'rgba(92, 64, 40, 0.45)';
      ctx.lineWidth = 2;
      ctx.setLineDash([10, 8]);
      ctx.strokeRect(ix, iy, iw, ih);
      ctx.restore();
    } else {
      ctx.strokeStyle = theme.colors.border;
      ctx.lineWidth = 2;
      ctx.strokeRect(ix, iy, iw, ih);
    }

    // 4. Right-side decorative template pattern
    if (state.showPattern !== false && BP.patterns && typeof BP.patterns.drawPatternCanvas === 'function') {
      BP.patterns.drawPatternCanvas(ctx, theme, ix, iy, iw, ih);
    }

    // 5. Top-left uploaded cafe logo (aspect-ratio preserved)
    if (state.logoDataUrl) {
      try {
        const logoImg = await loadImageElement(state.logoDataUrl);
        const maxLogoW = isToken ? 110 : 108;
        const maxLogoH = isToken ? 104 : 98;
        const natW = logoImg.naturalWidth || 100;
        const natH = logoImg.naturalHeight || 100;
        const ratio = Math.min(maxLogoW / natW, maxLogoH / natH);
        const drawW = natW * ratio;
        const drawH = natH * ratio;
        const lx = ix + (isToken ? 34 : 36);
        const ly = iy + (isToken ? 32 : 30);

        ctx.save();
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(logoImg, lx, ly, drawW, drawH);
        ctx.restore();
      } catch {
        // Skip logo gracefully if image data cannot be decoded
      }
    }

    const centerX = width / 2;
    const maxContentW = width - 350;

    const kickerText = String(state.kicker ?? '').trim().toUpperCase();
    const titleText = (String(state.title ?? '').trim() || 'VOUCHER').toUpperCase();
    const validityText = formatValidityLine(state.validDate, state.noExpiry);
    const offerText = String(state.offer ?? '').trim().toUpperCase();
    const websiteText = String(state.website ?? '').trim().toUpperCase();
    const serialCode = state.showSerial ? formatSerialCode(state.serialPrefix, state.serialNumber) : '';

    const serifFamily = '"Playfair Display", Georgia, serif';
    const sansFamily = '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';

    ctx.textBaseline = 'middle';

    if (isToken) {
      // --- COUNTER DRINK TOKEN (1000 x 1000) ---
      const hasVal = Boolean(validityText);
      if (kickerText) {
        const kickerFit = fitTrackedFont(ctx, kickerText, 700, serifFamily, maxContentW, 34, 20, 0.22);
        ctx.fillStyle = theme.colors.kicker;
        drawTrackedCenteredText(ctx, kickerText, centerX, hasVal ? 188 : 206, kickerFit.trackingPx);
      }

      const titleFit = fitTrackedFont(ctx, titleText, 800, serifFamily, maxContentW, 102, 44, 0.04);
      ctx.fillStyle = theme.colors.title;
      drawTrackedCenteredText(ctx, titleText, centerX, hasVal ? 326 : 356, titleFit.trackingPx);

      if (hasVal) {
        const valFit = fitTrackedFont(ctx, validityText, 600, sansFamily, maxContentW, 24, 15, 0.15);
        ctx.fillStyle = theme.colors.muted;
        drawTrackedCenteredText(ctx, validityText, centerX, 428, valFit.trackingPx);
      }

      if (offerText) {
        const offerFit = fitTrackedFont(ctx, offerText, 700, sansFamily, maxContentW - 88, 34, 18, 0.13);
        const offerTextW = measureTrackedWidth(ctx, offerText, offerFit.trackingPx);
        const badgeW = Math.min(maxContentW, offerTextW + 96);
        const badgeH = 82;
        const badgeX = centerX - badgeW / 2;
        const badgeY = hasVal ? 500 : 478;

        ctx.fillStyle = theme.colors.badgeBg;
        drawRoundedRect(ctx, badgeX, badgeY, badgeW, badgeH, 4);
        ctx.fill();

        ctx.fillStyle = theme.colors.badgeText;
        drawTrackedCenteredText(ctx, offerText, centerX, badgeY + badgeH / 2 + 1, offerFit.trackingPx);
      }

      if (websiteText) {
        const webFit = fitTrackedFont(ctx, websiteText, 600, sansFamily, maxContentW, 22, 14, 0.15);
        ctx.fillStyle = theme.colors.footer;
        drawTrackedCenteredText(ctx, websiteText, centerX, 668, webFit.trackingPx);
      }

      if (serialCode) {
        const serFit = fitTrackedFont(ctx, serialCode, 700, sansFamily, maxContentW - 80, 42, 24, 0.14);
        const serTextW = measureTrackedWidth(ctx, serialCode, serFit.trackingPx);
        const pillW = Math.min(maxContentW, serTextW + 76);
        const pillH = 74;
        const pillX = centerX - pillW / 2;
        const pillY = 746;

        ctx.fillStyle = theme.colors.serialBg || '#F3EAE0';
        drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 10);
        ctx.fill();

        ctx.strokeStyle = '#C88A4B';
        ctx.lineWidth = 2.5;
        drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 10);
        ctx.stroke();

        ctx.fillStyle = theme.colors.serialText;
        drawTrackedCenteredText(ctx, serialCode, centerX, pillY + pillH / 2 + 1, serFit.trackingPx);
      }
    } else {
      // --- EDITORIAL VOUCHER CARD (1200 x 700) ---
      const hasVal = Boolean(validityText);
      if (kickerText) {
        const kickerFit = fitTrackedFont(ctx, kickerText, 700, serifFamily, maxContentW, 38, 22, 0.24);
        ctx.fillStyle = theme.colors.kicker;
        drawTrackedCenteredText(ctx, kickerText, centerX, hasVal ? 152 : 168, kickerFit.trackingPx);
      }

      const titleFit = fitTrackedFont(ctx, titleText, 800, serifFamily, maxContentW, 114, 48, 0.045);
      ctx.fillStyle = theme.colors.title;
      drawTrackedCenteredText(ctx, titleText, centerX, hasVal ? 266 : 292, titleFit.trackingPx);

      if (hasVal) {
        const valFit = fitTrackedFont(ctx, validityText, 600, sansFamily, maxContentW, 24, 15, 0.16);
        ctx.fillStyle = theme.colors.muted;
        drawTrackedCenteredText(ctx, validityText, centerX, 346, valFit.trackingPx);
      }

      if (offerText) {
        const offerFit = fitTrackedFont(ctx, offerText, 700, sansFamily, maxContentW - 96, 33, 18, 0.14);
        const offerTextW = measureTrackedWidth(ctx, offerText, offerFit.trackingPx);
        const badgeW = Math.min(maxContentW, offerTextW + 96);
        const badgeH = 74;
        const badgeX = centerX - badgeW / 2;
        const badgeY = hasVal ? 402 : 386;

        ctx.fillStyle = theme.colors.badgeBg;
        drawRoundedRect(ctx, badgeX, badgeY, badgeW, badgeH, 3);
        ctx.fill();

        ctx.fillStyle = theme.colors.badgeText;
        drawTrackedCenteredText(ctx, offerText, centerX, badgeY + badgeH / 2 + 1, offerFit.trackingPx);
      }

      const footerY = 576;
      if (websiteText && serialCode) {
        const combinedStr = `${websiteText}   |   ${serialCode}`;
        const footFit = fitTrackedFont(ctx, combinedStr, 600, sansFamily, maxContentW, 21, 13, 0.15);
        const webW = measureTrackedWidth(ctx, websiteText, footFit.trackingPx);
        const serW = measureTrackedWidth(ctx, serialCode, footFit.trackingPx);
        const gap = 36;
        const totalW = webW + gap * 2 + serW;
        const startX = centerX - totalW / 2;

        ctx.fillStyle = theme.colors.footer;
        drawTrackedCenteredText(ctx, websiteText, startX + webW / 2, footerY, footFit.trackingPx);

        const divX = startX + webW + gap;
        ctx.strokeStyle = theme.colors.border;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(divX, footerY - 12);
        ctx.lineTo(divX, footerY + 12);
        ctx.stroke();

        ctx.font = `700 ${footFit.size}px ${sansFamily}`;
        ctx.fillStyle = theme.colors.serialText;
        drawTrackedCenteredText(ctx, serialCode, divX + gap + serW / 2, footerY, footFit.trackingPx);
      } else if (websiteText) {
        const footFit = fitTrackedFont(ctx, websiteText, 600, sansFamily, maxContentW, 21, 13, 0.16);
        ctx.fillStyle = theme.colors.footer;
        drawTrackedCenteredText(ctx, websiteText, centerX, footerY, footFit.trackingPx);
      } else if (serialCode) {
        const footFit = fitTrackedFont(ctx, serialCode, 700, sansFamily, maxContentW, 22, 14, 0.14);
        ctx.fillStyle = theme.colors.serialText;
        drawTrackedCenteredText(ctx, serialCode, centerX, footerY, footFit.trackingPx);
      }
    }

    return { canvas, width, height, serialCode };
  }

  async function generateVoucherPng(state, preset) {
    const { canvas, width, height, serialCode } = await renderVoucherCanvas(state, preset);
    const blob = await canvasToPngBlob(canvas);

    const safeSerial = serialCode ? serialCode.replace(/[^A-Z0-9-]/gi, '') : 'DIGITAL';
    const filename = `cafe-voucher-${safeSerial}.png`;

    return { blob, filename, serialCode, width, height };
  }

  function downloadPngBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  function buildShareCaption(state, serialCode) {
    const { formatValidityLine } = BP.utils;
    const cafe = (String(state.kicker ?? '').trim() || 'Our Cafe');
    const title = (String(state.title ?? '').trim() || 'Coffee Voucher');
    const offer = String(state.offer ?? '').trim();
    const validity = formatValidityLine(state.validDate, state.noExpiry);
    const website = String(state.website ?? '').trim();

    const lines = [
      `${cafe} — ${title}`,
      offer ? `Offer: ${offer}` : null,
      validity,
      serialCode ? `Voucher Code: ${serialCode}` : null,
      website ? website : null
    ].filter(Boolean);

    return lines.join('\n');
  }

  BP.canvasRenderer = {
    ensureCanvasFonts,
    renderVoucherCanvas,
    generateVoucherPng,
    downloadPngBlob,
    buildShareCaption
  };
})();
