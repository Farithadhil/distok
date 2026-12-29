/**
 * DisTok Application Controller (ES6+)
 * Connects minimal inputs, instant live editorial preview, print sheet preview,
 * dual export engines (Canvas PNG + jsPDF), accessible tooltips, and persistence.
 * Works seamlessly on both local file:// and HTTP/HTTPS (Vercel) origins.
 */
(() => {
  'use strict';

  const BP = (window.DisTok = window.DisTok || {});
  const ACTIVE_PRESET = BP.presets.cafe;
  const { getThemeById, getGridPresetById, formatSerialCode, formatValidityLine, normalizeHex } = BP.utils;
  const { loadState, saveState, resetState, advanceSerial, exportStateBackup, parseStateBackup } = BP.storage;
  const { ensureCanvasFonts, generateVoucherPng, downloadPngBlob, buildShareCaption } = BP.canvasRenderer;
  const { generatePrintPdf } = BP.pdfRenderer;

  let state = loadState(ACTIVE_PRESET);
  let toastTimer = null;
  let resetConfirmArmTimer = null;
  let resetArmed = false;

  const PRESET_ICONS = {
    percent:
      '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></svg>',
    coffee:
      '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/></svg>',
    sparkles:
      '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>',
    ticket:
      '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/></svg>'
  };

  const dom = {};

  function cacheDom() {
    dom.form = document.getElementById('voucher-form');
    dom.presetsContainer = document.getElementById('quick-presets-container');
    dom.themeGrid = document.getElementById('theme-grid');
    dom.gridPresetPills = document.getElementById('grid-preset-pills');
    dom.countPills = document.getElementById('count-pills');

    // Preview elements
    dom.digitalPanel = document.getElementById('digital-preview-panel');
    dom.sheetPanel = document.getElementById('sheet-preview-panel');
    dom.modeDigitalBtn = document.getElementById('mode-digital-btn');
    dom.modeSheetBtn = document.getElementById('mode-sheet-btn');
    dom.voucherCard = document.getElementById('voucher-card');
    dom.voucherInnerFrame = dom.voucherCard ? dom.voucherCard.querySelector('.voucher-inner-frame') : null;
    dom.previewLogoSlot = document.getElementById('preview-logo-slot');
    dom.btnCardLogoTrigger = document.getElementById('btn-card-logo-trigger');
    dom.previewLogoImg = document.getElementById('preview-logo-img');
    dom.previewPatternSlot = document.getElementById('preview-pattern-slot');
    dom.previewKicker = document.getElementById('preview-kicker');
    dom.previewTitle = document.getElementById('preview-title');
    dom.previewValidity = document.getElementById('preview-validity');
    dom.previewBadgeWrap = document.querySelector('.voucher-badge-wrap');
    dom.previewOffer = document.getElementById('preview-offer');
    dom.previewFooter = dom.voucherCard ? dom.voucherCard.querySelector('.voucher-footer') : null;
    dom.previewWebsite = document.getElementById('preview-website');
    dom.previewSerial = document.getElementById('preview-serial');
    dom.btnEditTemplate = document.getElementById('btn-edit-template');
    dom.editorCard = document.getElementById('voucher-editor-card');
    dom.miniSheetPaper = document.getElementById('mini-sheet-paper');
    dom.miniSheetGrid = document.getElementById('mini-sheet-grid');
    dom.previewSpecSummary = document.getElementById('preview-spec-summary');
    dom.pdfBtnSubtext = document.getElementById('pdf-btn-subtext');
    dom.pagesTotalHint = document.getElementById('pages-total-hint');

    // Logo Upload Controls
    dom.inputLogoUpload = document.getElementById('input-logo-upload');
    dom.btnUploadLogo = document.getElementById('btn-upload-logo');
    dom.logoActiveChip = document.getElementById('logo-active-chip');
    dom.editorLogoThumb = document.getElementById('editor-logo-thumb');
    dom.btnChangeLogo = document.getElementById('btn-change-logo');
    dom.btnRemoveLogo = document.getElementById('btn-remove-logo');

    // 5 Minimal Inputs & Character Counters
    dom.inputKicker = document.getElementById('input-kicker');
    dom.inputTitle = document.getElementById('input-title');
    dom.inputOffer = document.getElementById('input-offer');
    dom.inputDate = document.getElementById('input-date');
    dom.inputWebsite = document.getElementById('input-website');
    dom.btnNoExpiry = document.getElementById('btn-no-expiry');
    dom.countKicker = document.getElementById('count-kicker');
    dom.countTitle = document.getElementById('count-title');
    dom.countOffer = document.getElementById('count-offer');
    dom.countWebsite = document.getElementById('count-website');
    dom.countSerialPrefix = document.getElementById('count-serial-prefix');

    // Drawer Settings & Brand Colors
    dom.brandColorsPanel = document.getElementById('brand-colors-panel');
    dom.btnResetColors = document.getElementById('btn-reset-colors');
    dom.colorCustomBg = document.getElementById('color-custom-bg');
    dom.hexCustomBg = document.getElementById('hex-custom-bg');
    dom.colorCustomBadge = document.getElementById('color-custom-badge');
    dom.hexCustomBadge = document.getElementById('hex-custom-badge');
    dom.colorCustomText = document.getElementById('color-custom-text');
    dom.hexCustomText = document.getElementById('hex-custom-text');
    dom.toggleShowPattern = document.getElementById('toggle-show-pattern');
    dom.toggleShowSerial = document.getElementById('toggle-show-serial');
    dom.serialControlsWrap = document.getElementById('serial-controls-wrap');
    dom.inputSerialPrefix = document.getElementById('input-serial-prefix');
    dom.inputSerialNumber = document.getElementById('input-serial-number');
    dom.toggleAutoIncrement = document.getElementById('toggle-auto-increment');
    dom.toggleCutLines = document.getElementById('toggle-cut-lines');

    // Actions
    dom.btnShareWhatsapp = document.getElementById('btn-share-whatsapp');
    dom.btnDownloadPdf = document.getElementById('btn-download-pdf');
    dom.btnSavePng = document.getElementById('btn-save-png');
    dom.btnQuickPrint = document.getElementById('btn-quick-print');

    // Footer
    dom.btnBackupExport = document.getElementById('btn-backup-export');
    dom.inputBackupImport = document.getElementById('input-backup-import');
    dom.btnResetDefaults = document.getElementById('btn-reset-defaults');

    // Mobile Bottom Navigation
    dom.mnavPreview = document.getElementById('mnav-preview');
    dom.mnavEdit = document.getElementById('mnav-edit');
    dom.mnavShare = document.getElementById('mnav-share');
    dom.mnavPdf = document.getElementById('mnav-pdf');

    // Overlays & Print Mount
    dom.printMount = document.getElementById('print-sheet-mount');
    dom.tooltip = document.getElementById('bp-tooltip');
    dom.toast = document.getElementById('bp-toast');
  }

  function trackEvent(name, data = {}) {
    try {
      window.va?.('event', { name, data });
    } catch {
      // Ignore analytics errors offline or locally
    }
  }

  function showToast(message, { durationMs = 3600, actionLabel = '', actionHref = '' } = {}) {
    if (!dom.toast) return;
    dom.toast.innerHTML = '';

    const span = document.createElement('span');
    span.textContent = message;
    dom.toast.appendChild(span);

    if (actionLabel && actionHref) {
      const link = document.createElement('a');
      link.href = actionHref;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.className = 'bp-toast-link';
      link.textContent = actionLabel;
      dom.toast.appendChild(link);
    }

    dom.toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      dom.toast.classList.remove('is-visible');
    }, durationMs);
  }

  function renderDynamicControls() {
    // 1. Quick Preset Pills
    dom.presetsContainer.innerHTML = ACTIVE_PRESET.quickPresets
      .map(
        (preset) => `
        <button
          type="button"
          class="preset-pill"
          data-quick-preset="${preset.id}"
          data-tooltip="${preset.tooltip}"
        >
          ${PRESET_ICONS[preset.icon] || PRESET_ICONS.coffee}
          <span>${preset.label}</span>
        </button>
      `
      )
      .join('');

    // 2. 4 Visual Theme Swatch Cards
    dom.themeGrid.innerHTML = ACTIVE_PRESET.themes
      .map((theme) => {
        const isCustom = theme.id === 'custom-brand';
        const bgChip = isCustom ? state.customBg || theme.colors.bg : theme.colors.bg;
        const badgeChip = isCustom ? state.customBadge || theme.colors.badgeBg : theme.colors.badgeBg;
        const textChip = isCustom ? state.customText || theme.colors.title : theme.colors.title;
        return `
        <button
          type="button"
          class="theme-option"
          role="radio"
          aria-checked="false"
          data-theme-id="${theme.id}"
          data-tooltip="${theme.name}: ${theme.description}"
        >
          <span class="theme-swatch-row" aria-hidden="true">
            <span class="theme-swatch-chip" ${isCustom ? 'data-custom-swatch="bg"' : ''} style="background:${bgChip};"></span>
            <span class="theme-swatch-chip" ${isCustom ? 'data-custom-swatch="badge"' : ''} style="background:${badgeChip};"></span>
            <span class="theme-swatch-chip" ${isCustom ? 'data-custom-swatch="text"' : ''} style="background:${textChip};"></span>
          </span>
          <span class="theme-option-name">${theme.name}</span>
          <span class="theme-option-desc">${theme.description}</span>
        </button>
      `;
      })
      .join('');

    // 3. Print Grid Density Pills
    dom.gridPresetPills.innerHTML = ACTIVE_PRESET.gridPresets
      .map(
        (grid) => `
        <button
          type="button"
          class="seg-pill"
          role="radio"
          aria-checked="false"
          data-grid-preset="${grid.id}"
          data-tooltip="${grid.tooltip}"
        >
          ${grid.label}
        </button>
      `
      )
      .join('');

    // 4. Number of Pages Pills (1, 2, 3, 5)
    dom.countPills.innerHTML = (ACTIVE_PRESET.pageOptions || [1, 2, 3, 5])
      .map(
        (pages) => `
        <button
          type="button"
          class="seg-pill"
          role="radio"
          aria-checked="false"
          data-page-count="${pages}"
          data-tooltip="Print ${pages} ${pages === 1 ? 'full sheet' : 'full sheets'}."
        >
          ${pages} ${pages === 1 ? 'Page' : 'Pages'}
        </button>
      `
      )
      .join('');
  }

  function syncControlsFromState() {
    dom.inputKicker.value = state.kicker;
    dom.inputTitle.value = state.title;
    dom.inputOffer.value = state.offer;
    dom.inputDate.value = state.validDate || '';
    dom.inputDate.disabled = false;
    dom.inputDate.classList.toggle('is-muted', Boolean(state.noExpiry));
    dom.inputWebsite.value = state.website;

    // Date shortcut pills (+7, +30, No Expiry)
    document.querySelectorAll('[data-date-shortcut]').forEach((btn) => {
      const val = btn.dataset.dateShortcut;
      const isActive =
        (val === 'none' && Boolean(state.noExpiry)) ||
        (val !== 'none' && !state.noExpiry && state.activeDateShortcut === val);
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });

    // Sync logo upload bar
    const hasLogo = Boolean(state.logoDataUrl);
    if (dom.btnUploadLogo && dom.logoActiveChip) {
      dom.btnUploadLogo.hidden = hasLogo;
      dom.logoActiveChip.hidden = !hasLogo;
      if (hasLogo && dom.editorLogoThumb) {
        dom.editorLogoThumb.src = state.logoDataUrl;
      }
    }

    if (dom.toggleShowPattern) {
      dom.toggleShowPattern.checked = state.showPattern !== false;
    }

    // Sync Custom Brand Color Pickers & Swatch Chips
    const cBg = normalizeHex(state.customBg, ACTIVE_PRESET.defaultFields.customBg);
    const cBadge = normalizeHex(state.customBadge, ACTIVE_PRESET.defaultFields.customBadge);
    const cText = normalizeHex(state.customText, ACTIVE_PRESET.defaultFields.customText);

    if (dom.colorCustomBg) dom.colorCustomBg.value = cBg;
    if (dom.hexCustomBg && document.activeElement !== dom.hexCustomBg) dom.hexCustomBg.value = cBg;
    if (dom.colorCustomBadge) dom.colorCustomBadge.value = cBadge;
    if (dom.hexCustomBadge && document.activeElement !== dom.hexCustomBadge) dom.hexCustomBadge.value = cBadge;
    if (dom.colorCustomText) dom.colorCustomText.value = cText;
    if (dom.hexCustomText && document.activeElement !== dom.hexCustomText) dom.hexCustomText.value = cText;

    if (dom.brandColorsPanel) {
      dom.brandColorsPanel.classList.toggle('is-active', state.themeId === 'custom-brand');
    }

    const bgChipEl = dom.themeGrid.querySelector('[data-custom-swatch="bg"]');
    const badgeChipEl = dom.themeGrid.querySelector('[data-custom-swatch="badge"]');
    const textChipEl = dom.themeGrid.querySelector('[data-custom-swatch="text"]');
    if (bgChipEl) bgChipEl.style.background = cBg;
    if (badgeChipEl) badgeChipEl.style.background = cBadge;
    if (textChipEl) textChipEl.style.background = cText;

    dom.toggleShowSerial.checked = Boolean(state.showSerial);
    dom.serialControlsWrap.classList.toggle('is-disabled', !state.showSerial);
    dom.inputSerialPrefix.value = state.serialPrefix;
    dom.inputSerialNumber.value = state.serialNumber;
    dom.toggleAutoIncrement.checked = Boolean(state.autoIncrement);
    dom.toggleCutLines.checked = Boolean(state.cutLines);

    // Active Quick Preset Pill
    dom.presetsContainer.querySelectorAll('[data-quick-preset]').forEach((btn) => {
      const active = btn.dataset.quickPreset === state.activeQuickPreset;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    // Active Theme Card
    dom.themeGrid.querySelectorAll('[data-theme-id]').forEach((btn) => {
      const active = btn.dataset.themeId === state.themeId;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    });

    // Active Paper Size Pill
    document.querySelectorAll('[data-paper-size]').forEach((btn) => {
      const active = btn.dataset.paperSize === state.paperSize;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    });

    // Active Grid Density Pill
    dom.gridPresetPills.querySelectorAll('[data-grid-preset]').forEach((btn) => {
      const active = btn.dataset.gridPreset === state.gridPresetId;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    });

    // Active Page Count Pill
    dom.countPills.querySelectorAll('[data-page-count]').forEach((btn) => {
      const active = Number(btn.dataset.pageCount) === Number(state.pageCount);
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    });
  }

  function renderPreview() {
    const theme = getThemeById(ACTIVE_PRESET, state.themeId, state);
    const grid = getGridPresetById(ACTIVE_PRESET, state.gridPresetId);
    const paper = ACTIVE_PRESET.paperSizes[state.paperSize] || ACTIVE_PRESET.paperSizes.a4;

    const kicker = String(state.kicker ?? '').trim();
    const title = String(state.title ?? '').trim();
    const offer = String(state.offer ?? '').trim();
    const validity = formatValidityLine(state.validDate, state.noExpiry);
    const website = String(state.website ?? '').trim();
    const startNum = Math.max(1, parseInt(state.serialNumber, 10) || 1);
    const currentSerial = formatSerialCode(state.serialPrefix, startNum);

    // Update card theme class and exact resolved brand CSS custom properties
    dom.voucherCard.className = `voucher-card ${theme.cssClass}`;
    dom.voucherCard.style.backgroundColor = theme.colors.bg;
    dom.voucherCard.style.setProperty('--vc-border', theme.colors.border);
    dom.voucherCard.style.setProperty('--vc-kicker', theme.colors.kicker);
    dom.voucherCard.style.setProperty('--vc-title', theme.colors.title);
    dom.voucherCard.style.setProperty('--vc-muted', theme.colors.muted);
    dom.voucherCard.style.setProperty('--vc-badge-bg', theme.colors.badgeBg);
    dom.voucherCard.style.setProperty('--vc-badge-text', theme.colors.badgeText);
    dom.voucherCard.style.setProperty('--vc-footer', theme.colors.footer);
    dom.voucherCard.style.setProperty('--vc-divider', theme.colors.border);
    dom.previewSerial.style.color = theme.colors.serialText;

    // Update top-left Cafe Logo on Digital Card
    const hasLogo = Boolean(state.logoDataUrl);
    if (dom.btnCardLogoTrigger && dom.previewLogoImg) {
      dom.btnCardLogoTrigger.hidden = hasLogo;
      dom.previewLogoImg.hidden = !hasLogo;
      if (hasLogo) {
        dom.previewLogoImg.src = state.logoDataUrl;
      } else {
        dom.previewLogoImg.removeAttribute('src');
      }
    }

    // Update right-side decorative pattern on Digital Card
    const patternSvg =
      state.showPattern !== false && BP.patterns ? BP.patterns.buildPatternSvg(theme) : '';
    if (dom.previewPatternSlot) {
      dom.previewPatternSlot.innerHTML = patternSvg;
      dom.previewPatternSlot.hidden = !patternSvg;
    }

    // True WYSIWYG updates without jarring snap-backs when clearing text fields
    dom.previewKicker.textContent = kicker || '\u00A0';
    dom.previewKicker.style.visibility = kicker ? 'visible' : 'hidden';

    dom.previewTitle.textContent = title || '\u00A0';

    dom.previewValidity.textContent = validity;
    dom.previewValidity.hidden = !validity;

    if (dom.previewBadgeWrap) {
      dom.previewBadgeWrap.hidden = !offer;
    }
    dom.previewOffer.textContent = offer;

    dom.previewWebsite.textContent = website;
    dom.previewWebsite.hidden = !website;

    dom.previewSerial.textContent = currentSerial;
    dom.previewSerial.hidden = !state.showSerial;
    dom.previewSerial.classList.toggle('no-divider', !website);

    // Compute batch info from pages × cards per sheet
    const pageCount = Math.max(1, Number(state.pageCount) || 1);
    const totalCount = pageCount * grid.perPage;
    const lastSerial = formatSerialCode(state.serialPrefix, startNum + totalCount - 1);
    const pageWord = pageCount === 1 ? 'page' : 'pages';
    const serialRange = state.showSerial ? ` · ${currentSerial}–${lastSerial}` : '';

    dom.previewSpecSummary.textContent = `${paper.label} · ${grid.shortLabel} · ${pageCount} ${pageWord}${serialRange} · ${theme.canvasWidth} × ${theme.canvasHeight} px PNG`;
    if (dom.drawerSummaryHint) {
      dom.drawerSummaryHint.textContent = `${theme.name} · ${paper.label}`;
    }
    dom.pdfBtnSubtext.textContent = `${paper.label} · ${pageCount} ${pageWord} (${totalCount} vouchers)`;
    if (dom.pagesTotalHint) {
      dom.pagesTotalHint.textContent = `${totalCount} vouchers total`;
    }

    updateCharCounters();

    // Render Miniature Print Sheet Preview (Page 1 representation)
    renderMiniPrintSheet({
      theme,
      grid,
      paper,
      kicker,
      title: title || 'VOUCHER',
      validity,
      offer,
      website,
      startNum,
      patternSvg
    });

    // Auto-shrink Digital Card typography so no text wraps or touches borders
    fitPreviewText();
  }

  const FIELD_LIMITS = {
    kicker: 24,
    title: 18,
    offer: 28,
    website: 34,
    serialPrefix: 6
  };

  function setCounterText(counterEl, value, limit) {
    if (!counterEl) return;
    const len = String(value ?? '').length;
    counterEl.textContent = `${len}/${limit}`;
    counterEl.classList.toggle('is-near-limit', len >= Math.ceil(limit * 0.85) && len < limit);
    counterEl.classList.toggle('is-at-limit', len >= limit);
  }

  function updateCharCounters() {
    setCounterText(dom.countKicker, state.kicker, FIELD_LIMITS.kicker);
    setCounterText(dom.countTitle, state.title, FIELD_LIMITS.title);
    setCounterText(dom.countOffer, state.offer, FIELD_LIMITS.offer);
    setCounterText(dom.countWebsite, state.website, FIELD_LIMITS.website);
    setCounterText(dom.countSerialPrefix, state.serialPrefix, FIELD_LIMITS.serialPrefix);
  }

  /**
   * Auto-fit every single line inside the Digital Card so longer text smoothly
   * shrinks to fit cleanly on 1 line inside the inner frame.
   */
  function fitSingleElement(el, maxWidth, startPx, minPx) {
    if (!el || el.hidden || maxWidth <= 0) return;
    let size = startPx;
    el.style.fontSize = `${size.toFixed(1)}px`;
    while (size > minPx && el.scrollWidth > maxWidth) {
      size -= 0.75;
      el.style.fontSize = `${size.toFixed(1)}px`;
    }
  }

  function fitPreviewText() {
    if (!dom.voucherCard || !dom.voucherInnerFrame || !dom.digitalPanel || dom.digitalPanel.hidden) {
      return;
    }

    const frameStyle = window.getComputedStyle(dom.voucherInnerFrame);
    const padX =
      (parseFloat(frameStyle.paddingLeft) || 0) + (parseFloat(frameStyle.paddingRight) || 0);
    const cardW = dom.voucherCard.clientWidth;
    if (!cardW) return;

    const scale = cardW / 540;
    const innerContentW = Math.max(120, dom.voucherInnerFrame.clientWidth - padX);

    // 1. Top Cafe Name / Kicker (keep clear of top-left logo box)
    const kickerMaxW = innerContentW * 0.90;
    fitSingleElement(dom.previewKicker, kickerMaxW, 20 * scale, 9);

    // 2. Main Display Title (always stays 1 crisp line — never wraps onto top/bottom borders)
    fitSingleElement(dom.previewTitle, innerContentW, 52 * scale, 16);

    // 3. Valid Until line
    fitSingleElement(dom.previewValidity, innerContentW, 12.5 * scale, 7.5);

    // 4. Offer Badge text (account for horizontal badge padding)
    if (dom.previewOffer && !dom.previewBadgeWrap?.hidden) {
      const badgeStyle = window.getComputedStyle(dom.previewOffer);
      const badgePadX =
        (parseFloat(badgeStyle.paddingLeft) || 0) + (parseFloat(badgeStyle.paddingRight) || 0);
      const offerStart = 16 * scale;
      let size = offerStart;
      dom.previewOffer.style.fontSize = `${size.toFixed(1)}px`;
      while (size > 8.5 && dom.previewOffer.scrollWidth > innerContentW) {
        size -= 0.5;
        dom.previewOffer.style.fontSize = `${size.toFixed(1)}px`;
      }
      // Guard if padding alone pushed badge close to edge
      if (dom.previewOffer.getBoundingClientRect().width > innerContentW + 2 && size > 8.5) {
        dom.previewOffer.style.fontSize = `${Math.max(8.5, size - badgePadX * 0.05).toFixed(1)}px`;
      }
    }

    // 5. Footer (Website + Serial #)
    if (dom.previewFooter) {
      let size = 11.5 * scale;
      dom.previewFooter.style.fontSize = `${size.toFixed(1)}px`;
      while (size > 7 && dom.previewFooter.scrollWidth > innerContentW) {
        size -= 0.4;
        dom.previewFooter.style.fontSize = `${size.toFixed(1)}px`;
      }
    }
  }

  function renderMiniPrintSheet({
    theme,
    grid,
    paper,
    kicker,
    title,
    validity,
    offer,
    website,
    startNum,
    patternSvg
  }) {
    dom.miniSheetPaper.className = `mini-sheet-paper paper-${paper.id}`;
    dom.miniSheetGrid.className = `mini-sheet-grid ${grid.cssClass}${state.cutLines ? ' has-cutlines' : ''}`;

    const cardsOnFirstPage = grid.perPage;
    const frag = document.createDocumentFragment();

    for (let i = 0; i < grid.perPage; i++) {
      const cell = document.createElement('div');
      cell.className = 'mini-cell';

      if (i < cardsOnFirstPage) {
        cell.style.background = theme.colors.bg;
        cell.style.color = theme.colors.title;

        if (state.logoDataUrl) {
          const logoEl = document.createElement('img');
          logoEl.className = 'mini-cell-logo';
          logoEl.src = state.logoDataUrl;
          logoEl.alt = '';
          cell.appendChild(logoEl);
        }

        if (patternSvg) {
          const patEl = document.createElement('div');
          patEl.className = 'mini-cell-pattern';
          patEl.innerHTML = patternSvg;
          cell.appendChild(patEl);
        }

        if (kicker) {
          const kEl = document.createElement('span');
          kEl.className = 'mini-cell-kicker';
          kEl.style.color = theme.colors.kicker;
          kEl.textContent = kicker;
          cell.appendChild(kEl);
        }

        const tEl = document.createElement('span');
        tEl.className = 'mini-cell-title';
        tEl.textContent = title;
        cell.appendChild(tEl);

        if (validity) {
          const vEl = document.createElement('span');
          vEl.className = 'mini-cell-validity';
          vEl.style.color = theme.colors.muted;
          vEl.textContent = validity;
          cell.appendChild(vEl);
        }

        if (offer) {
          const bEl = document.createElement('span');
          bEl.className = 'mini-cell-badge';
          bEl.style.background = theme.colors.badgeBg;
          bEl.style.color = theme.colors.badgeText;
          bEl.textContent = offer;
          cell.appendChild(bEl);
        }

        const footerParts = [];
        if (website) footerParts.push(website);
        if (state.showSerial) footerParts.push(formatSerialCode(state.serialPrefix, startNum + i));

        if (footerParts.length) {
          const sEl = document.createElement('span');
          sEl.className = 'mini-cell-serial';
          sEl.style.color = website ? theme.colors.footer : theme.colors.serialText;
          sEl.textContent = footerParts.join(' · ');
          cell.appendChild(sEl);
        }
      } else {
        cell.style.background = '#FAF8F5';
      }

      frag.appendChild(cell);
    }

    dom.miniSheetGrid.innerHTML = '';
    dom.miniSheetGrid.appendChild(frag);
  }

  function setPreviewMode(mode) {
    const isDigital = mode === 'digital';
    dom.digitalPanel.hidden = !isDigital;
    dom.sheetPanel.hidden = isDigital;

    dom.modeDigitalBtn.classList.toggle('is-active', isDigital);
    dom.modeDigitalBtn.setAttribute('aria-selected', String(isDigital));
    dom.modeSheetBtn.classList.toggle('is-active', !isDigital);
    dom.modeSheetBtn.setAttribute('aria-selected', String(!isDigital));

    if (isDigital) {
      requestAnimationFrame(fitPreviewText);
    }
  }

  function updateState(patch, { syncInputs = false } = {}) {
    state = { ...state, ...patch };
    saveState(state);
    if (syncInputs) {
      syncControlsFromState();
    } else {
      // Keep quick preset & date shortcut active pills accurate even on fast typing
      if ('activeQuickPreset' in patch) {
        dom.presetsContainer.querySelectorAll('[data-quick-preset]').forEach((btn) => {
          const active = btn.dataset.quickPreset === state.activeQuickPreset;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-pressed', String(active));
        });
      }
      if ('activeDateShortcut' in patch || 'noExpiry' in patch) {
        document.querySelectorAll('[data-date-shortcut]').forEach((btn) => {
          const val = btn.dataset.dateShortcut;
          const isActive =
            (val === 'none' && Boolean(state.noExpiry)) ||
            (val !== 'none' && !state.noExpiry && state.activeDateShortcut === val);
          btn.classList.toggle('is-active', isActive);
          btn.setAttribute('aria-pressed', String(isActive));
        });
      }
    }
    renderPreview();
  }

  function getDatePlusDays(days) {
    const target = new Date();
    target.setDate(target.getDate() + days);
    const yyyy = target.getFullYear();
    const mm = String(target.getMonth() + 1).padStart(2, '0');
    const dd = String(target.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  /**
   * Action 1: Share Digital Voucher (WhatsApp / Mobile Web Share API + Desktop fallback)
   */
  async function handleShareDigitalVoucher() {
    const btn = dom.btnShareWhatsapp;
    const mainLabel = btn.querySelector('.btn-main-text');
    const originalText = mainLabel ? mainLabel.textContent : '';
    btn.disabled = true;
    if (mainLabel) mainLabel.textContent = 'Preparing PNG...';

    try {
      const { blob, filename, serialCode } = await generateVoucherPng(state, ACTIVE_PRESET);
      const caption = buildShareCaption(state, serialCode);
      let pngFile = null;
      try {
        pngFile = new File([blob], filename, { type: 'image/png' });
      } catch {
        pngFile = null;
      }

      const canNativeFileShare =
        pngFile &&
        typeof navigator.share === 'function' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [pngFile] });

      let sharedOrExported = false;

      if (canNativeFileShare) {
        try {
          await navigator.share({
            files: [pngFile],
            title: `${state.kicker || 'DisTok'} — ${state.title || 'Coffee Voucher'}`,
            text: caption
          });
          sharedOrExported = true;
          showToast(`Voucher ${serialCode || ''} shared!`);
        } catch (err) {
          if (err && err.name === 'AbortError') {
            showToast('Share cancelled.');
            return;
          }
        }
      }

      if (!sharedOrExported) {
        // Desktop / non-WebShare fallback: download crisp PNG and launch WhatsApp share
        downloadPngBlob(blob, filename);
        const waUrl = `https://wa.me/?text=${encodeURIComponent(caption)}`;
        const popup = window.open(waUrl, '_blank', 'noopener,noreferrer');
        sharedOrExported = true;

        if (popup) {
          showToast(`Saved ${filename} — attach it in WhatsApp to send.`, {
            durationMs: 4800
          });
        } else {
          showToast(`Saved ${filename}. Ready to share on WhatsApp:`, {
            durationMs: 6500,
            actionLabel: 'Open WhatsApp ↗',
            actionHref: waUrl
          });
        }
      }

      if (sharedOrExported) {
        trackEvent('share_whatsapp_png', {
          theme: state.themeId,
          serial: Boolean(state.showSerial)
        });

        if (state.showSerial && state.autoIncrement) {
          state = advanceSerial(state, 1);
          syncControlsFromState();
          renderPreview();
        }
      }
    } catch (err) {
      console.error(err);
      showToast('Could not generate voucher PNG. Please try again.');
    } finally {
      if (mainLabel && originalText) mainLabel.textContent = originalText;
      btn.disabled = false;
    }
  }

  /**
   * Action 2: Direct 1-Click Save PNG Image
   */
  async function handleSavePng() {
    const btn = dom.btnSavePng;
    btn.disabled = true;
    try {
      const { blob, filename, serialCode } = await generateVoucherPng(state, ACTIVE_PRESET);
      downloadPngBlob(blob, filename);

      trackEvent('download_png', {
        theme: state.themeId,
        serial: Boolean(state.showSerial)
      });

      if (state.showSerial && state.autoIncrement) {
        state = advanceSerial(state, 1);
        syncControlsFromState();
        renderPreview();
        showToast(
          `Saved ${filename} · Next: ${formatSerialCode(state.serialPrefix, state.serialNumber)}`
        );
      } else {
        showToast(`Saved ${filename}`);
      }
    } catch (err) {
      console.error(err);
      showToast('Could not save PNG image. Please try again.');
    } finally {
      btn.disabled = false;
    }
  }

  /**
   * Action 3: Download Multi-Page Vector Print PDF (jsPDF)
   */
  async function handleDownloadPrintPdf() {
    const btn = dom.btnDownloadPdf;
    const mainLabel = btn.querySelector('.btn-main-text');
    const originalText = mainLabel ? mainLabel.textContent : '';
    btn.disabled = true;
    if (mainLabel) mainLabel.textContent = 'Building PDF...';

    try {
      const result = await generatePrintPdf(state, ACTIVE_PRESET);

      trackEvent('download_print_pdf', {
        paper: state.paperSize,
        grid: state.gridPresetId,
        count: result.totalCount,
        theme: state.themeId
      });

      if (state.showSerial && state.autoIncrement) {
        state = advanceSerial(state, result.totalCount);
        syncControlsFromState();
        renderPreview();
        showToast(
          `Downloaded ${result.filename} · Next: ${formatSerialCode(
            state.serialPrefix,
            state.serialNumber
          )}`,
          { durationMs: 4500 }
        );
      } else {
        showToast(
          `Downloaded ${result.filename} (${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'})`
        );
      }
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Unable to generate PDF sheet right now.');
    } finally {
      if (mainLabel && originalText) mainLabel.textContent = originalText;
      btn.disabled = false;
    }
  }

  /**
   * Action 4: Quick Browser Print (@media print)
   */
  function handleQuickPrint() {
    const theme = getThemeById(ACTIVE_PRESET, state.themeId, state);
    const grid = getGridPresetById(ACTIVE_PRESET, state.gridPresetId);
    const paper = ACTIVE_PRESET.paperSizes[state.paperSize] || ACTIVE_PRESET.paperSizes.a4;

    // Dynamically set @page size so browser print dialog matches A4 or US Letter
    let pageStyleEl = document.getElementById('bp-dynamic-page-size');
    if (!pageStyleEl) {
      pageStyleEl = document.createElement('style');
      pageStyleEl.id = 'bp-dynamic-page-size';
      document.head.appendChild(pageStyleEl);
    }
    pageStyleEl.textContent = `@media print { @page { size: ${paper.cssPageSize || 'A4 portrait'}; margin: 10mm; } }`;

    const pageCount = Math.max(1, Number(state.pageCount) || 1);
    const totalCount = pageCount * grid.perPage;
    const startNum = Math.max(1, parseInt(state.serialNumber, 10) || 1);

    const kicker = String(state.kicker ?? '').trim();
    const title = String(state.title ?? '').trim() || 'VOUCHER';
    const validity = formatValidityLine(state.validDate, state.noExpiry);
    const offer = String(state.offer ?? '').trim();
    const website = String(state.website ?? '').trim();

    dom.printMount.innerHTML = '';

    for (let p = 0; p < pageCount; p++) {
      const pageEl = document.createElement('div');
      pageEl.className = `print-page paper-${paper.id} ${grid.cssClass}${state.cutLines ? ' has-cutlines' : ''}`;

      const pageStart = p * grid.perPage;
      const cardsOnPage = Math.min(grid.perPage, totalCount - pageStart);

      for (let slot = 0; slot < cardsOnPage; slot++) {
        const serialCode = state.showSerial
          ? formatSerialCode(state.serialPrefix, startNum + pageStart + slot)
          : '';

        const cell = document.createElement('div');
        cell.className = 'print-card-cell';
        cell.style.background = theme.colors.bg;
        cell.style.setProperty('--p-border', theme.colors.border);

        const inner = document.createElement('div');
        inner.className = 'print-card-inner';

        if (state.logoDataUrl) {
          const logoImg = document.createElement('img');
          logoImg.className = 'print-card-logo';
          logoImg.src = state.logoDataUrl;
          logoImg.alt = '';
          inner.appendChild(logoImg);
        }

        if (state.showPattern !== false && BP.patterns) {
          const patWrap = document.createElement('div');
          patWrap.className = 'print-card-pattern';
          patWrap.innerHTML = BP.patterns.buildPatternSvg(theme);
          inner.appendChild(patWrap);
        }

        if (kicker) {
          const kEl = document.createElement('p');
          kEl.className = 'print-card-kicker';
          kEl.style.color = theme.colors.kicker;
          kEl.textContent = kicker;
          inner.appendChild(kEl);
        }

        const tEl = document.createElement('h3');
        tEl.className = 'print-card-title';
        tEl.style.color = theme.colors.title;
        tEl.textContent = title;
        inner.appendChild(tEl);

        if (validity) {
          const vEl = document.createElement('p');
          vEl.className = 'print-card-validity';
          vEl.style.color = theme.colors.muted;
          vEl.textContent = validity;
          inner.appendChild(vEl);
        }

        if (offer) {
          const oEl = document.createElement('span');
          oEl.className = 'print-card-offer';
          oEl.style.background = theme.colors.badgeBg;
          oEl.style.color = theme.colors.badgeText;
          oEl.textContent = offer;
          inner.appendChild(oEl);
        }

        const foot = document.createElement('div');
        foot.className = 'print-card-footer';
        foot.style.color = theme.colors.footer;

        if (website) {
          const wSpan = document.createElement('span');
          wSpan.textContent = website;
          foot.appendChild(wSpan);
        }
        if (serialCode) {
          const sSpan = document.createElement('span');
          sSpan.className = 'print-card-serial';
          sSpan.style.color = theme.colors.serialText;
          sSpan.textContent = serialCode;
          foot.appendChild(sSpan);
        }
        inner.appendChild(foot);

        cell.appendChild(inner);
        pageEl.appendChild(cell);
      }

      dom.printMount.appendChild(pageEl);
    }

    showToast(`Preparing print sheet (${paper.label} · ${totalCount} vouchers)...`);
    setTimeout(() => {
      window.print();
    }, 60);
  }

  function processLogoFile(file) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith('image/')) {
        reject(new Error('Please select a PNG, JPG, WebP, or SVG image.'));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read image file.'));
      reader.onload = () => {
        const rawUrl = String(reader.result || '');
        const img = new Image();
        img.onerror = () => reject(new Error('Unsupported image format.'));
        img.onload = () => {
          const natW = img.naturalWidth || 240;
          const natH = img.naturalHeight || 240;
          const maxDim = 320;
          const scale = Math.min(1, maxDim / Math.max(natW, natH));
          const targetW = Math.max(1, Math.round(natW * scale));
          const targetH = Math.max(1, Math.round(natH * scale));

          const off = document.createElement('canvas');
          off.width = targetW;
          off.height = targetH;
          const octx = off.getContext('2d');
          octx.imageSmoothingEnabled = true;
          octx.imageSmoothingQuality = 'high';
          octx.clearRect(0, 0, targetW, targetH);
          octx.drawImage(img, 0, 0, targetW, targetH);

          resolve({
            dataUrl: off.toDataURL('image/png'),
            aspect: targetW / targetH
          });
        };
        img.src = rawUrl;
      };
      reader.readAsDataURL(file);
    });
  }

  function readFileAsText(file) {
    if (typeof file.text === 'function') {
      return file.text();
    }
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsText(file);
    });
  }

  function disarmResetButton() {
    resetArmed = false;
    clearTimeout(resetConfirmArmTimer);
    if (dom.btnResetDefaults) {
      const labelSpan = dom.btnResetDefaults.querySelector('span');
      if (labelSpan) labelSpan.textContent = 'Reset';
      else dom.btnResetDefaults.textContent = 'Reset';
      dom.btnResetDefaults.classList.remove('is-armed');
    }
  }

  function initTooltips() {
    let activeTrigger = null;

    function showTooltipFor(el) {
      const text = el?.getAttribute('data-tooltip');
      if (!text) return;
      activeTrigger = el;

      dom.tooltip.textContent = text;
      dom.tooltip.hidden = false;
      dom.tooltip.classList.remove('is-visible');

      const rect = el.getBoundingClientRect();
      const tipRect = dom.tooltip.getBoundingClientRect();
      const pad = 12;

      let top = rect.bottom + 10;
      if (top + tipRect.height > window.innerHeight - pad) {
        top = rect.top - tipRect.height - 10;
      }
      if (top < pad) {
        top = pad;
      }

      let left = rect.left + rect.width / 2 - tipRect.width / 2;
      left = Math.max(pad, Math.min(left, window.innerWidth - tipRect.width - pad));

      dom.tooltip.style.top = `${Math.round(top)}px`;
      dom.tooltip.style.left = `${Math.round(left)}px`;

      requestAnimationFrame(() => {
        dom.tooltip.classList.add('is-visible');
      });
    }

    function hideTooltip() {
      activeTrigger = null;
      dom.tooltip.classList.remove('is-visible');
      dom.tooltip.hidden = true;
    }

    document.addEventListener('mouseover', (e) => {
      const target = e.target.closest('[data-tooltip]');
      if (target) showTooltipFor(target);
    });

    document.addEventListener('mouseout', (e) => {
      const target = e.target.closest('[data-tooltip]');
      if (target && target === activeTrigger) {
        if (!target.contains(e.relatedTarget)) {
          hideTooltip();
        }
      }
    });

    document.addEventListener('focusin', (e) => {
      const target = e.target.closest('[data-tooltip]');
      if (target) showTooltipFor(target);
    });

    document.addEventListener('focusout', (e) => {
      const target = e.target.closest('[data-tooltip]');
      if (target && target === activeTrigger) hideTooltip();
    });

    document.addEventListener('click', (e) => {
      const infoBtn = e.target.closest('.info-trigger[data-tooltip]');
      if (infoBtn) {
        e.preventDefault();
        e.stopPropagation();
        if (activeTrigger === infoBtn && !dom.tooltip.hidden) {
          hideTooltip();
        } else {
          showTooltipFor(infoBtn);
        }
        return;
      }
      if (activeTrigger) {
        hideTooltip();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') hideTooltip();
    });

    window.addEventListener('scroll', hideTooltip, { passive: true });
  }

  function bindEvents() {
    // Prevent accidental form submit reload when pressing Enter in any text input
    if (dom.form) {
      dom.form.addEventListener('submit', (e) => {
        e.preventDefault();
      });
    }

    // Cafe Logo Upload, Change, and Remove
    const openLogoFilePicker = () => {
      if (dom.inputLogoUpload) dom.inputLogoUpload.click();
    };
    if (dom.btnUploadLogo) dom.btnUploadLogo.addEventListener('click', openLogoFilePicker);
    if (dom.btnChangeLogo) dom.btnChangeLogo.addEventListener('click', openLogoFilePicker);
    if (dom.btnCardLogoTrigger) dom.btnCardLogoTrigger.addEventListener('click', openLogoFilePicker);
    if (dom.previewLogoImg) dom.previewLogoImg.addEventListener('click', openLogoFilePicker);

    if (dom.inputLogoUpload) {
      dom.inputLogoUpload.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          const { dataUrl, aspect } = await processLogoFile(file);
          updateState({ logoDataUrl: dataUrl, logoAspect: aspect }, { syncInputs: true });
          showToast('Cafe logo added to vouchers.');
        } catch (err) {
          showToast(err.message || 'Could not load that image.');
        } finally {
          e.target.value = '';
        }
      });
    }

    if (dom.btnRemoveLogo) {
      dom.btnRemoveLogo.addEventListener('click', () => {
        updateState({ logoDataUrl: '', logoAspect: 1 }, { syncInputs: true });
        showToast('Logo removed.');
      });
    }

    // Right-side decorative pattern toggle
    if (dom.toggleShowPattern) {
      dom.toggleShowPattern.addEventListener('change', (e) => {
        updateState({ showPattern: e.target.checked });
      });
    }

    // Logo Upload Controls
    dom.inputLogoUpload = document.getElementById('input-logo-upload');
    dom.btnUploadLogo = document.getElementById('btn-upload-logo');
    dom.logoActiveChip = document.getElementById('logo-active-chip');
    dom.editorLogoThumb = document.getElementById('editor-logo-thumb');
    dom.btnChangeLogo = document.getElementById('btn-change-logo');
    dom.btnRemoveLogo = document.getElementById('btn-remove-logo');

    // 5 Minimal Inputs — immediate keystroke & change updates
    const bindTextField = (inputEl, fieldKey) => {
      const handler = (e) => {
        const patch = { [fieldKey]: e.target.value };
        if (fieldKey !== 'website') {
          patch.activeQuickPreset = '';
        }
        updateState(patch);
      };
      inputEl.addEventListener('input', handler);
      inputEl.addEventListener('change', handler);
    };

    bindTextField(dom.inputKicker, 'kicker');
    bindTextField(dom.inputTitle, 'title');
    bindTextField(dom.inputOffer, 'offer');
    bindTextField(dom.inputWebsite, 'website');

    // Date Picker — listen to input, change, and focus (auto-clears No Expiry when clicked)
    const handleDateInput = (e) => {
      updateState(
        {
          validDate: e.target.value,
          noExpiry: false,
          activeDateShortcut: ''
        },
        { syncInputs: true }
      );
    };
    dom.inputDate.addEventListener('input', handleDateInput);
    dom.inputDate.addEventListener('change', handleDateInput);
    dom.inputDate.addEventListener('focus', () => {
      if (state.noExpiry) {
        updateState({ noExpiry: false, activeDateShortcut: '' }, { syncInputs: true });
      }
    });

    // Quick Date Pills (+7 Days, +30 Days, No Expiry)
    document.querySelectorAll('[data-date-shortcut]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.dateShortcut;
        if (val === 'none') {
          const nextNoExpiry = !state.noExpiry;
          updateState(
            {
              noExpiry: nextNoExpiry,
              activeDateShortcut: nextNoExpiry ? 'none' : ''
            },
            { syncInputs: true }
          );
          showToast(nextNoExpiry ? 'Expiry date hidden on vouchers.' : 'Expiry date shown again.');
        } else {
          const days = Number(val);
          const nextDate = getDatePlusDays(days);
          updateState(
            {
              validDate: nextDate,
              noExpiry: false,
              activeDateShortcut: val
            },
            { syncInputs: true }
          );
          showToast(`Valid date set to +${days} days.`);
        }
      });
    });

    // Quick Preset Pills
    dom.presetsContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-quick-preset]');
      if (!btn) return;
      const preset = ACTIVE_PRESET.quickPresets.find((p) => p.id === btn.dataset.quickPreset);
      if (!preset) return;

      updateState(
        {
          ...preset.fields,
          activeQuickPreset: preset.id
        },
        { syncInputs: true }
      );
      trackEvent('theme_selected', { theme: preset.fields.themeId, source: 'quick_preset' });
      showToast(`Loaded ${preset.label} template.`);
    });

    // Preview Mode Switcher & Edit Template Jump Action
    dom.modeDigitalBtn.addEventListener('click', () => setPreviewMode('digital'));
    dom.modeSheetBtn.addEventListener('click', () => setPreviewMode('sheet'));

    if (dom.btnEditTemplate) {
      dom.btnEditTemplate.addEventListener('click', () => {
        if (dom.editorCard) {
          dom.editorCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
          dom.editorCard.classList.add('is-highlighted');
          setTimeout(() => {
            dom.editorCard.classList.remove('is-highlighted');
          }, 1500);
        }
        const focusDelay = window.innerWidth < 960 ? 320 : 60;
        setTimeout(() => {
          if (dom.inputKicker) {
            dom.inputKicker.focus({ preventScroll: true });
            dom.inputKicker.select();
          }
        }, focusDelay);
      });
    }

    // Theme Selector
    dom.themeGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-theme-id]');
      if (!btn) return;
      const themeId = btn.dataset.themeId;
      const baseTheme = getThemeById(ACTIVE_PRESET, themeId);
      const patch = { themeId };
      if (themeId !== 'custom-brand' && baseTheme.patternId) {
        patch.patternId = baseTheme.patternId;
      }
      updateState(patch, { syncInputs: true });
      trackEvent('theme_selected', { theme: themeId, source: 'drawer' });
      showToast(`Style set to ${baseTheme.name}.`);
    });

    // Custom Brand Color Pickers & HEX Inputs (auto-activates Custom Brand)
    const bindBrandColorControl = (colorInput, hexInput, stateKey, fallbackHex) => {
      if (!colorInput || !hexInput) return;

      colorInput.addEventListener('input', (e) => {
        const cleanHex = normalizeHex(e.target.value, fallbackHex);
        hexInput.value = cleanHex;
        updateState({ [stateKey]: cleanHex, themeId: 'custom-brand' }, { syncInputs: true });
      });

      hexInput.addEventListener('input', (e) => {
        const raw = e.target.value.trim();
        if (/^#?[0-9a-fA-F]{6}$/.test(raw)) {
          const cleanHex = normalizeHex(raw, fallbackHex);
          colorInput.value = cleanHex;
          updateState({ [stateKey]: cleanHex, themeId: 'custom-brand' }, { syncInputs: true });
        }
      });

      hexInput.addEventListener('change', (e) => {
        const cleanHex = normalizeHex(e.target.value, state[stateKey] || fallbackHex);
        e.target.value = cleanHex;
        colorInput.value = cleanHex;
        updateState({ [stateKey]: cleanHex, themeId: 'custom-brand' }, { syncInputs: true });
      });
    };

    bindBrandColorControl(
      dom.colorCustomBg,
      dom.hexCustomBg,
      'customBg',
      ACTIVE_PRESET.defaultFields.customBg
    );
    bindBrandColorControl(
      dom.colorCustomBadge,
      dom.hexCustomBadge,
      'customBadge',
      ACTIVE_PRESET.defaultFields.customBadge
    );
    bindBrandColorControl(
      dom.colorCustomText,
      dom.hexCustomText,
      'customText',
      ACTIVE_PRESET.defaultFields.customText
    );

    if (dom.btnResetColors) {
      dom.btnResetColors.addEventListener('click', () => {
        updateState(
          {
            customBg: ACTIVE_PRESET.defaultFields.customBg,
            customBadge: ACTIVE_PRESET.defaultFields.customBadge,
            customText: ACTIVE_PRESET.defaultFields.customText,
            themeId: 'custom-brand'
          },
          { syncInputs: true }
        );
        showToast('Brand colors reset.');
      });
    }

    // Serial Controls
    dom.toggleShowSerial.addEventListener('change', (e) => {
      updateState({ showSerial: e.target.checked }, { syncInputs: true });
    });

    const handlePrefix = (e) => updateState({ serialPrefix: e.target.value });
    dom.inputSerialPrefix.addEventListener('input', handlePrefix);
    dom.inputSerialPrefix.addEventListener('change', handlePrefix);

    dom.inputSerialNumber.addEventListener('input', (e) => {
      const parsed = parseInt(e.target.value, 10);
      const safeNum = Number.isFinite(parsed) && parsed >= 1 ? Math.min(999999, parsed) : 1;
      updateState({ serialNumber: safeNum });
    });
    dom.inputSerialNumber.addEventListener('change', (e) => {
      const parsed = parseInt(e.target.value, 10);
      const safeNum = Number.isFinite(parsed) && parsed >= 1 ? Math.min(999999, parsed) : 1;
      updateState({ serialNumber: safeNum }, { syncInputs: true });
    });

    dom.toggleAutoIncrement.addEventListener('change', (e) => {
      updateState({ autoIncrement: e.target.checked });
    });

    // Paper Size Pills
    document.querySelectorAll('[data-paper-size]').forEach((btn) => {
      btn.addEventListener('click', () => {
        updateState({ paperSize: btn.dataset.paperSize }, { syncInputs: true });
      });
    });

    // Cards Per Sheet Pills
    dom.gridPresetPills.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-grid-preset]');
      if (!btn) return;
      updateState({ gridPresetId: btn.dataset.gridPreset }, { syncInputs: true });
    });

    // Number of Pages Pills
    dom.countPills.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-page-count]');
      if (!btn) return;
      updateState({ pageCount: Number(btn.dataset.pageCount) }, { syncInputs: true });
    });

    // Cut Lines Toggle
    dom.toggleCutLines.addEventListener('change', (e) => {
      updateState({ cutLines: e.target.checked });
    });

    // Dual Output Action Buttons
    dom.btnShareWhatsapp.addEventListener('click', handleShareDigitalVoucher);
    dom.btnSavePng.addEventListener('click', handleSavePng);
    dom.btnDownloadPdf.addEventListener('click', handleDownloadPrintPdf);
    dom.btnQuickPrint.addEventListener('click', handleQuickPrint);

    // Mobile Bottom Navigation Bar actions
    if (dom.mnavPreview) {
      dom.mnavPreview.addEventListener('click', () => {
        const stage = document.querySelector('.preview-stage-card');
        if (stage) stage.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
    if (dom.mnavEdit) {
      dom.mnavEdit.addEventListener('click', () => {
        if (dom.editorCard) {
          dom.editorCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
          dom.editorCard.classList.add('is-highlighted');
          setTimeout(() => dom.editorCard.classList.remove('is-highlighted'), 1400);
        }
      });
    }
    if (dom.mnavShare) {
      dom.mnavShare.addEventListener('click', handleShareDigitalVoucher);
    }
    if (dom.mnavPdf) {
      dom.mnavPdf.addEventListener('click', handleDownloadPrintPdf);
    }

    // Interactive 3-Blog Popup Modal (smooth ease-in + "Try This Setup" studio launcher)
    const blogModal = document.getElementById('blog-modal');
    const blogCards = document.querySelectorAll('[data-blog-target]');
    const blogPanels = document.querySelectorAll('[data-blog-panel]');
    const blogCloseControls = document.querySelectorAll('[data-blog-close]');
    let lastFocusedBlogTrigger = null;
    let blogCloseTimer = null;

    const closeBlogModal = () => {
      if (!blogModal || blogModal.hidden) return;
      blogModal.classList.remove('is-open');
      document.body.classList.remove('has-modal-open');
      clearTimeout(blogCloseTimer);
      blogCloseTimer = setTimeout(() => {
        blogModal.hidden = true;
        if (lastFocusedBlogTrigger && typeof lastFocusedBlogTrigger.focus === 'function') {
          lastFocusedBlogTrigger.focus({ preventScroll: true });
        }
      }, 240);
    };

    const openBlogModal = (targetKey, triggerEl = null) => {
      if (!blogModal || !blogPanels.length) return;
      clearTimeout(blogCloseTimer);
      lastFocusedBlogTrigger = triggerEl || document.activeElement;

      blogPanels.forEach((panel) => {
        const isMatch = panel.dataset.blogPanel === targetKey;
        panel.hidden = !isMatch;
      });

      const scrollArea = blogModal.querySelector('.blog-modal-scroll');
      if (scrollArea) scrollArea.scrollTop = 0;

      blogModal.hidden = false;
      document.body.classList.add('has-modal-open');
      // Force reflow so the ease-in transition runs smoothly
      void blogModal.offsetWidth;
      requestAnimationFrame(() => {
        blogModal.classList.add('is-open');
        const closeBtn = blogModal.querySelector('.blog-modal-close');
        if (closeBtn) closeBtn.focus({ preventScroll: true });
      });
    };

    if (blogCards.length && blogModal) {
      blogCards.forEach((card) => {
        card.addEventListener('click', () => {
          openBlogModal(card.dataset.blogTarget, card);
        });
      });

      blogCloseControls.forEach((el) => {
        el.addEventListener('click', closeBlogModal);
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !blogModal.hidden) {
          closeBlogModal();
        }
      });

      // Open specific blog modal if linked directly via hash
      const hashMap = {
        '#blog-whatsapp': 'whatsapp',
        '#blog-events': 'events',
        '#blog-numbering': 'numbering'
      };
      if (hashMap[window.location.hash]) {
        openBlogModal(hashMap[window.location.hash], null);
      }
    }

    // Feedback button — opens email compose directly (with Gmail fallback toast; address hidden from UI/HTML)
    const feedbackBtn = document.getElementById('btn-feedback');
    if (feedbackBtn) {
      feedbackBtn.addEventListener('click', () => {
        const recipient = atob('ZmFyaXRoYWRoaWxAZ21haWwuY29t');
        const subject = 'DisTok Feedback — How we can improve';
        const body = 'Hi DisTok team,\n\nHere is my feedback / suggestion:\n\n';
        const mailHref = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        const gmailHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(recipient)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

        // Trigger default email app directly
        window.location.href = mailHref;

        // Provide an instant Gmail compose option in case no desktop mail app is set up
        showToast('Opening email compose…', {
          durationMs: 7000,
          actionLabel: 'Compose in Gmail ↗',
          actionHref: gmailHref
        });

        trackEvent('feedback_clicked');
      });
    }

    document.querySelectorAll('[data-blog-setup]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const setupId = btn.dataset.blogSetup;
        const findPreset = (id) => ACTIVE_PRESET.quickPresets.find((p) => p.id === id);

        closeBlogModal();

        if (setupId === 'whatsapp-afternoon') {
          const preset = findPreset('discount-35');
          updateState(
            {
              ...(preset ? preset.fields : {}),
              activeQuickPreset: preset ? preset.id : '',
              validDate: getDatePlusDays(7),
              noExpiry: false,
              activeDateShortcut: '7'
            },
            { syncInputs: true }
          );
          setPreviewMode('digital');
          showToast('Loaded 7-day WhatsApp voucher setup.');
        } else if (setupId === 'event-tokens-24') {
          const preset = findPreset('counter-token');
          updateState(
            {
              ...(preset ? preset.fields : {}),
              activeQuickPreset: preset ? preset.id : '',
              gridPresetId: 'tokens-24up',
              pageCount: 2,
              cutLines: true
            },
            { syncInputs: true }
          );
          setPreviewMode('sheet');
          showToast('Loaded 24-per-sheet event token setup (2 pages · 48 cards).');
        } else if (setupId === 'numbered-tracking') {
          const preset = findPreset('free-latte');
          updateState(
            {
              ...(preset ? preset.fields : {}),
              activeQuickPreset: preset ? preset.id : '',
              showSerial: true,
              autoIncrement: true
            },
            { syncInputs: true }
          );
          setPreviewMode('sheet');
          showToast('Enabled sequential numbering with auto-advance.');
        }

        const workspaceEl = document.getElementById('workspace');
        if (workspaceEl) workspaceEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    // Footer Backup / Restore / Reset
    dom.btnBackupExport.addEventListener('click', () => {
      exportStateBackup(state);
      showToast('Backup saved to your device.');
    });

    dom.inputBackupImport.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const text = await readFileAsText(file);
        state = parseStateBackup(text, ACTIVE_PRESET);
        syncControlsFromState();
        renderPreview();
        showToast('Saved settings restored.');
      } catch {
        showToast('Could not read that file. Please choose a valid DisTok backup.');
      } finally {
        e.target.value = '';
      }
    });

    dom.btnResetDefaults.addEventListener('click', () => {
      if (!resetArmed) {
        resetArmed = true;
        const labelSpan = dom.btnResetDefaults.querySelector('span');
        if (labelSpan) labelSpan.textContent = 'Confirm?';
        else dom.btnResetDefaults.textContent = 'Confirm?';
        dom.btnResetDefaults.classList.add('is-armed');
        clearTimeout(resetConfirmArmTimer);
        resetConfirmArmTimer = setTimeout(disarmResetButton, 4000);
        return;
      }
      disarmResetButton();
      state = resetState(ACTIVE_PRESET);
      syncControlsFromState();
      renderPreview();
      showToast('Restored default sample voucher.');
    });
  }

  function registerServiceWorker() {
    if (
      'serviceWorker' in navigator &&
      (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')
    ) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {
          // Silent fallback if SW registration is blocked
        });
      });
    }
  }

  function init() {
    cacheDom();
    renderDynamicControls();
    syncControlsFromState();
    renderPreview();
    setPreviewMode('sheet');
    bindEvents();
    initTooltips();
    registerServiceWorker();
    window.addEventListener('resize', fitPreviewText, { passive: true });
    // Pre-warm Canvas Google Fonts in background and re-fit preview text once loaded
    ensureCanvasFonts().then(() => {
      requestAnimationFrame(fitPreviewText);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
