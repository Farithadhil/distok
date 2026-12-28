/**
 * BrewPass Print Sheet Engine — Vector A4 & US Letter N-Up PDF Generator via jsPDF (ES6+)
 *
 * Generates multi-page vector PDFs with sequential anti-fraud serial numbers,
 * dashed scissor cut lines, and corner crop marks across 8-up (2×4) and 24-up (3×8) grids.
 */
(() => {
  'use strict';

  const BP = (window.BrewPass = window.BrewPass || {});
  const JSPDF_CDN_URL = 'https://cdn.jsdelivr.net/npm/jspdf@2.5.2/dist/jspdf.umd.min.js';

  function ensureJsPdfLoaded() {
    if (window.jspdf && window.jspdf.jsPDF) {
      return Promise.resolve(window.jspdf.jsPDF);
    }
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = JSPDF_CDN_URL;
      script.async = true;
      script.onload = () => {
        if (window.jspdf && window.jspdf.jsPDF) {
          resolve(window.jspdf.jsPDF);
        } else {
          reject(new Error('PDF engine did not initialize.'));
        }
      };
      script.onerror = () => {
        reject(new Error('Offline: jsPDF could not load. Use "Quick Browser Print" instead.'));
      };
      document.head.appendChild(script);
    });
  }

  function getTrackedWidthMm(doc, text, charSpaceMm) {
    if (!text) return 0;
    const baseW = doc.getTextWidth(text);
    const extraSpace = Math.max(0, text.length - 1) * charSpaceMm;
    return baseW + extraSpace;
  }

  function fitPdfFontPt(doc, text, fontName, fontStyle, maxWidthMm, startPt, minPt, charSpaceEm) {
    let pt = startPt;
    doc.setFont(fontName, fontStyle);
    while (pt > minPt) {
      doc.setFontSize(pt);
      const charSpaceMm = pt * 0.352778 * charSpaceEm;
      if (getTrackedWidthMm(doc, text, charSpaceMm) <= maxWidthMm) {
        return { pt, charSpaceMm };
      }
      pt -= 0.5;
    }
    doc.setFontSize(pt);
    return { pt, charSpaceMm: pt * 0.352778 * charSpaceEm };
  }

  function drawTrackedCenteredPdfText(doc, text, centerX, baselineY, charSpaceMm) {
    if (!text) return 0;
    const totalW = getTrackedWidthMm(doc, text, charSpaceMm);
    const startX = centerX - totalW / 2;
    doc.text(text, startX, baselineY, { charSpace: charSpaceMm });
    return totalW;
  }

  function drawVoucherCell(doc, { x, y, w, h, state, theme, serialCode, isCompact }) {
    const { formatValidityLine } = BP.utils;
    const isToken = theme.layoutStyle === 'token';
    const c = theme.colors;

    // 1. Cell paper background
    doc.setFillColor(...c.bgRgb);
    doc.rect(x, y, w, h, 'F');

    // 2. Inset stationery border
    const inset = isCompact ? 2.2 : 4.2;
    const innerX = x + inset;
    const innerY = y + inset;
    const innerW = w - inset * 2;
    const innerH = h - inset * 2;

    doc.setLineDashPattern([], 0);
    doc.setDrawColor(...c.borderRgb);
    doc.setLineWidth(isToken ? (isCompact ? 0.45 : 0.7) : 0.28);
    doc.rect(innerX, innerY, innerW, innerH, 'S');

    if (isToken) {
      const inner2 = isCompact ? 1.1 : 2.0;
      doc.setDrawColor(92, 64, 40);
      doc.setLineWidth(0.2);
      doc.setLineDashPattern([1.2, 1.2], 0);
      doc.rect(innerX + inner2, innerY + inner2, innerW - inner2 * 2, innerH - inner2 * 2, 'S');
      doc.setLineDashPattern([], 0);
    }

    // 2b. Right-side decorative template pattern (pure vector)
    const patInset = isToken ? (isCompact ? 1.1 : 2.0) : 0;
    if (state.showPattern !== false && BP.patterns && typeof BP.patterns.drawPatternPdf === 'function') {
      BP.patterns.drawPatternPdf(
        doc,
        theme,
        innerX + patInset,
        innerY + patInset,
        innerW - patInset * 2,
        innerH - patInset * 2
      );
    }

    // 2c. Top-left uploaded cafe logo (reused single PDF XObject via alias)
    if (state.logoDataUrl) {
      try {
        const aspect = Number(state.logoAspect) > 0 ? Number(state.logoAspect) : 1;
        const maxLogoW = innerW * 0.145;
        const maxLogoH = innerH * 0.22;
        let drawW = maxLogoW;
        let drawH = drawW / aspect;
        if (drawH > maxLogoH) {
          drawH = maxLogoH;
          drawW = drawH * aspect;
        }
        const lx = innerX + patInset + innerW * 0.045;
        const ly = innerY + patInset + innerH * 0.075;
        doc.addImage(state.logoDataUrl, 'PNG', lx, ly, drawW, drawH, 'cafe-logo', 'FAST');
      } catch {
        // Continue rendering voucher text if logo embedding fails
      }
    }

    const centerX = x + w / 2;
    const maxTextW = innerW * 0.67;

    const kickerText = String(state.kicker ?? '').trim().toUpperCase();
    const titleText = (String(state.title ?? '').trim() || 'VOUCHER').toUpperCase();
    const validityText = formatValidityLine(state.validDate, state.noExpiry);
    const offerText = String(state.offer ?? '').trim().toUpperCase();
    const websiteText = String(state.website ?? '').trim().toUpperCase();

    const hasVal = Boolean(validityText);
    const kickerY = innerY + innerH * (hasVal ? 0.20 : 0.22);
    const titleY = innerY + innerH * (hasVal ? 0.40 : 0.44);
    const validityY = innerY + innerH * 0.52;
    const badgeCenterY = innerY + innerH * (hasVal ? 0.67 : 0.65);
    const footerY = innerY + innerH * 0.88;

    // 3. Top Kicker
    if (kickerText) {
      const kickerFit = fitPdfFontPt(
        doc,
        kickerText,
        'times',
        'bold',
        maxTextW,
        isCompact ? 6.5 : 10.5,
        isCompact ? 4.5 : 6.5,
        0.20
      );
      doc.setTextColor(...c.kickerRgb);
      drawTrackedCenteredPdfText(doc, kickerText, centerX, kickerY, kickerFit.charSpaceMm);
    }

    // 4. Main Display Headline
    const titleFit = fitPdfFontPt(
      doc,
      titleText,
      'times',
      'bold',
      maxTextW,
      isCompact ? 12.5 : 24,
      isCompact ? 7 : 12,
      0.04
    );
    doc.setTextColor(...c.titleRgb);
    drawTrackedCenteredPdfText(doc, titleText, centerX, titleY, titleFit.charSpaceMm);

    // 5. Validity Line (omitted cleanly when No Expiry is active)
    if (hasVal) {
      const valFit = fitPdfFontPt(
        doc,
        validityText,
        'helvetica',
        'normal',
        maxTextW,
        isCompact ? 4.8 : 7.5,
        isCompact ? 3.8 : 5.2,
        0.13
      );
      doc.setTextColor(...c.mutedRgb);
      drawTrackedCenteredPdfText(doc, validityText, centerX, validityY, valFit.charSpaceMm);
    }

    // 6. Signature Solid Offer Badge
    if (offerText) {
      const badgePadX = isCompact ? 3.2 : 6.5;
      const offerFit = fitPdfFontPt(
        doc,
        offerText,
        'helvetica',
        'bold',
        maxTextW - badgePadX * 2,
        isCompact ? 5.8 : 9.6,
        isCompact ? 4.2 : 6.2,
        0.12
      );
      const offerW = getTrackedWidthMm(doc, offerText, offerFit.charSpaceMm);
      const badgeW = Math.min(maxTextW, offerW + badgePadX * 2);
      const badgeH = isCompact ? 4.8 : 8.2;
      const badgeX = centerX - badgeW / 2;
      const badgeY = badgeCenterY - badgeH / 2;

      doc.setFillColor(...c.badgeBgRgb);
      doc.roundedRect(badgeX, badgeY, badgeW, badgeH, 0.7, 0.7, 'F');

      doc.setTextColor(...c.badgeTextRgb);
      const offerBaselineY = badgeCenterY + offerFit.pt * 0.352778 * 0.34;
      drawTrackedCenteredPdfText(doc, offerText, centerX, offerBaselineY, offerFit.charSpaceMm);
    }

    // 7. Footer Website & Sequential Serial Code
    if (isToken && serialCode) {
      if (websiteText) {
        const webFit = fitPdfFontPt(
          doc,
          websiteText,
          'helvetica',
          'normal',
          maxTextW,
          isCompact ? 4.3 : 6.2,
          isCompact ? 3.5 : 4.5,
          0.10
        );
        doc.setTextColor(...c.footerRgb);
        drawTrackedCenteredPdfText(doc, websiteText, centerX, innerY + innerH * 0.78, webFit.charSpaceMm);
      }

      const serFit = fitPdfFontPt(
        doc,
        serialCode,
        'helvetica',
        'bold',
        maxTextW - 6,
        isCompact ? 6.8 : 10.5,
        5,
        0.12
      );
      const serW = getTrackedWidthMm(doc, serialCode, serFit.charSpaceMm);
      const pillW = Math.min(maxTextW, serW + (isCompact ? 5 : 9));
      const pillH = isCompact ? 4.2 : 6.6;
      const pillCenterY = innerY + innerH * (isCompact ? 0.87 : 0.89);
      const pillX = centerX - pillW / 2;
      const pillY = pillCenterY - pillH / 2;

      doc.setFillColor(...(c.serialBgRgb || [243, 234, 224]));
      doc.setDrawColor(...(c.serialBorderRgb || [200, 138, 75]));
      doc.setLineWidth(0.25);
      doc.roundedRect(pillX, pillY, pillW, pillH, 1, 1, 'FD');

      doc.setTextColor(...c.serialTextRgb);
      drawTrackedCenteredPdfText(
        doc,
        serialCode,
        centerX,
        pillCenterY + serFit.pt * 0.352778 * 0.34,
        serFit.charSpaceMm
      );
    } else {
      const footerParts = [];
      if (websiteText) footerParts.push(websiteText);
      if (serialCode) footerParts.push(serialCode);
      const footerStr = footerParts.join('   |   ');

      if (footerStr) {
        const footFit = fitPdfFontPt(
          doc,
          footerStr,
          'helvetica',
          'bold',
          maxTextW,
          isCompact ? 4.4 : 6.8,
          isCompact ? 3.5 : 4.8,
          0.12
        );
        doc.setTextColor(...c.footerRgb);
        drawTrackedCenteredPdfText(doc, footerStr, centerX, footerY, footFit.charSpaceMm);
      }
    }
  }

  function drawCutLinesAndCropMarks(doc, { marginMm, cols, rows, cellW, cellH, gridW, gridH, theme }) {
    const isDarkTheme = Boolean(theme && (theme.isDarkBg || theme.id === 'dark-roast'));

    // Hairline (~0.22pt) whisper-light dashed die-cut guides
    if (isDarkTheme) {
      doc.setDrawColor(68, 56, 47);
    } else {
      doc.setDrawColor(218, 212, 204);
    }
    doc.setLineWidth(0.08);
    doc.setLineDashPattern([1.4, 2.2], 0);

    for (let col = 0; col <= cols; col++) {
      const lx = marginMm + col * cellW;
      doc.line(lx, marginMm, lx, marginMm + gridH);
    }
    for (let row = 0; row <= rows; row++) {
      const ly = marginMm + row * cellH;
      doc.line(marginMm, ly, marginMm + gridW, ly);
    }

    // Hairline outer margin crop ticks for trimmer alignment
    doc.setLineDashPattern([], 0);
    doc.setDrawColor(198, 191, 183);
    doc.setLineWidth(0.10);

    const tickGap = 1.8;
    const tickLen = 3.6;

    for (let col = 0; col <= cols; col++) {
      const lx = marginMm + col * cellW;
      doc.line(lx, marginMm - tickGap - tickLen, lx, marginMm - tickGap);
      doc.line(lx, marginMm + gridH + tickGap, lx, marginMm + gridH + tickGap + tickLen);
    }
    for (let row = 0; row <= rows; row++) {
      const ly = marginMm + row * cellH;
      doc.line(marginMm - tickGap - tickLen, ly, marginMm - tickGap, ly);
      doc.line(marginMm + gridW + tickGap, ly, marginMm + gridW + tickGap + tickLen, ly);
    }
  }

  async function generatePrintPdf(state, preset) {
    const jsPDFCtor = await ensureJsPdfLoaded();
    const { getThemeById, getGridPresetById, formatSerialCode } = BP.utils;

    const theme = getThemeById(preset, state.themeId, state);
    const grid = getGridPresetById(preset, state.gridPresetId);
    const paper = preset.paperSizes[state.paperSize] || preset.paperSizes.a4;

    const pageCount = Math.max(1, Number(state.pageCount) || 1);
    const totalCount = pageCount * grid.perPage;
    const startNum = Math.max(1, parseInt(state.serialNumber, 10) || 1);
    const isCompact = grid.perPage >= 24;

    const doc = new jsPDFCtor({
      orientation: 'portrait',
      unit: 'mm',
      format: [paper.widthMm, paper.heightMm],
      compress: true
    });

    doc.setProperties({
      title: `${state.kicker || 'BrewPass'} — ${state.title || 'Coffee Vouchers'} (${paper.label})`,
      subject: 'Printable Cafe Vouchers & Drink Tokens',
      creator: 'BrewPass Studio'
    });

    const marginMm = paper.marginMm;
    const gridW = paper.widthMm - marginMm * 2;
    const gridH = paper.heightMm - marginMm * 2;
    const cellW = gridW / grid.cols;
    const cellH = gridH / grid.rows;

    for (let page = 0; page < pageCount; page++) {
      if (page > 0) {
        doc.addPage([paper.widthMm, paper.heightMm], 'portrait');
      }

      const pageStartIndex = page * grid.perPage;
      const cardsOnThisPage = Math.min(grid.perPage, totalCount - pageStartIndex);

      for (let slot = 0; slot < cardsOnThisPage; slot++) {
        const globalIdx = pageStartIndex + slot;
        const col = slot % grid.cols;
        const row = Math.floor(slot / grid.cols);
        const cellX = marginMm + col * cellW;
        const cellY = marginMm + row * cellH;
        const serialCode = state.showSerial
          ? formatSerialCode(state.serialPrefix, startNum + globalIdx)
          : '';

        drawVoucherCell(doc, {
          x: cellX,
          y: cellY,
          w: cellW,
          h: cellH,
          state,
          theme,
          serialCode,
          isCompact
        });
      }

      if (state.cutLines) {
        drawCutLinesAndCropMarks(doc, {
          marginMm,
          cols: grid.cols,
          rows: grid.rows,
          cellW,
          cellH,
          gridW,
          gridH,
          theme
        });
      }

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.5);
      doc.setTextColor(140, 128, 116);
      const firstPageSerial = state.showSerial
        ? formatSerialCode(state.serialPrefix, startNum + pageStartIndex)
        : '';
      const lastPageSerial = state.showSerial
        ? formatSerialCode(state.serialPrefix, startNum + pageStartIndex + cardsOnThisPage - 1)
        : '';
      const serialRangeText = state.showSerial ? `  ·  ${firstPageSerial}–${lastPageSerial}` : '';
      const metaFooter = `BrewPass  ·  ${paper.label} (${grid.shortLabel})  ·  Page ${page + 1} of ${pageCount}${serialRangeText}  ·  Print at 100% scale`;
      doc.text(metaFooter, paper.widthMm / 2, paper.heightMm - 3.6, { align: 'center' });
    }

    const firstCode = state.showSerial
      ? formatSerialCode(state.serialPrefix, startNum).replace(/[^A-Z0-9-]/gi, '')
      : 'BATCH';
    const filename = `brewpass-${paper.id}-${grid.cols}x${grid.rows}-${firstCode}.pdf`;
    doc.save(filename);

    return {
      filename,
      pageCount,
      totalCount,
      firstSerial: state.showSerial ? formatSerialCode(state.serialPrefix, startNum) : '',
      lastSerial: state.showSerial ? formatSerialCode(state.serialPrefix, startNum + totalCount - 1) : ''
    };
  }

  BP.pdfRenderer = {
    ensureJsPdfLoaded,
    generatePrintPdf
  };
})();
