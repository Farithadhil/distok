/**
 * DisTok Modular Storage — Versioned localStorage state & serial counter manager (ES6+)
 */
(() => {
  'use strict';

  const BP = (window.DisTok = window.DisTok || {});

  const STORAGE_KEY = 'distok_v1_state';
  const LEGACY_STORAGE_KEY = 'brewpass_v1_state';
  const SCHEMA_VERSION = 2;

  function sanitizeState(state, preset) {
    const validThemes = new Set(preset.themes.map((t) => t.id));
    const validGrids = new Set(preset.gridPresets.map((g) => g.id));
    const validPapers = new Set(Object.keys(preset.paperSizes));
    const validPages = new Set(preset.pageOptions || [1, 2, 3, 5]);
    const parsedPages = Number(state.pageCount);

    return {
      ...state,
      kicker: typeof state.kicker === 'string' ? state.kicker.slice(0, 40) : preset.defaultFields.kicker,
      title: typeof state.title === 'string' ? state.title.slice(0, 32) : preset.defaultFields.title,
      offer: typeof state.offer === 'string' ? state.offer.slice(0, 44) : preset.defaultFields.offer,
      validDate: typeof state.validDate === 'string' ? state.validDate : preset.defaultFields.validDate,
      noExpiry: Boolean(state.noExpiry),
      website: typeof state.website === 'string' ? state.website.slice(0, 52) : preset.defaultFields.website,
      logoDataUrl:
        typeof state.logoDataUrl === 'string' && state.logoDataUrl.startsWith('data:image/')
          ? state.logoDataUrl
          : '',
      logoAspect:
        Number.isFinite(Number(state.logoAspect)) && Number(state.logoAspect) > 0
          ? Number(state.logoAspect)
          : 1,
      showPattern: state.showPattern === undefined ? true : Boolean(state.showPattern),
      patternId: typeof state.patternId === 'string' && state.patternId ? state.patternId : 'beans',
      customBg:
        typeof state.customBg === 'string' && /^#[0-9a-fA-F]{6}$/.test(state.customBg)
          ? state.customBg.toUpperCase()
          : preset.defaultFields.customBg,
      customBadge:
        typeof state.customBadge === 'string' && /^#[0-9a-fA-F]{6}$/.test(state.customBadge)
          ? state.customBadge.toUpperCase()
          : preset.defaultFields.customBadge,
      customText:
        typeof state.customText === 'string' && /^#[0-9a-fA-F]{6}$/.test(state.customText)
          ? state.customText.toUpperCase()
          : preset.defaultFields.customText,
      showSerial: Boolean(state.showSerial),
      serialPrefix:
        typeof state.serialPrefix === 'string' ? state.serialPrefix.slice(0, 10) : preset.defaultFields.serialPrefix,
      serialNumber: Math.max(1, Math.min(999999, parseInt(state.serialNumber, 10) || 1)),
      autoIncrement: Boolean(state.autoIncrement),
      themeId:
        state.themeId === 'counter-token'
          ? 'custom-brand'
          : validThemes.has(state.themeId)
          ? state.themeId
          : preset.defaultFields.themeId,
      paperSize: validPapers.has(state.paperSize) ? state.paperSize : preset.defaultFields.paperSize,
      gridPresetId: validGrids.has(state.gridPresetId) ? state.gridPresetId : preset.defaultFields.gridPresetId,
      pageCount: validPages.has(parsedPages) ? parsedPages : preset.defaultFields.pageCount,
      cutLines: Boolean(state.cutLines),
      activeQuickPreset: typeof state.activeQuickPreset === 'string' ? state.activeQuickPreset : '',
      activeDateShortcut: typeof state.activeDateShortcut === 'string' ? state.activeDateShortcut : ''
    };
  }

  function loadState(preset) {
    const defaults = {
      version: SCHEMA_VERSION,
      categoryId: preset.id,
      ...preset.defaultFields
    };

    try {
      const raw =
        window.localStorage.getItem(STORAGE_KEY) ||
        window.localStorage.getItem(LEGACY_STORAGE_KEY);
      if (!raw) return defaults;

      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return defaults;

      // Migrate v1 saved state to v2 defaults (24 per sheet, 1 page) while preserving brand text & serial
      const migrated = { ...defaults, ...parsed };
      if ((Number(parsed.version) || 1) < 2) {
        migrated.gridPresetId = preset.defaultFields.gridPresetId;
        migrated.pageCount = preset.defaultFields.pageCount;
        migrated.version = SCHEMA_VERSION;
      }

      const clean = sanitizeState(migrated, preset);
      if ((Number(parsed.version) || 1) < 2) {
        saveState(clean);
      }
      return clean;
    } catch {
      return defaults;
    }
  }

  function saveState(state) {
    try {
      const payload = {
        ...state,
        version: SCHEMA_VERSION,
        updatedAt: new Date().toISOString()
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      return true;
    } catch {
      return false;
    }
  }

  function resetState(preset) {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage restriction errors on strict file:// contexts
    }
    const fresh = {
      version: SCHEMA_VERSION,
      categoryId: preset.id,
      ...preset.defaultFields
    };
    saveState(fresh);
    return fresh;
  }

  function advanceSerial(state, step = 1) {
    const current = Math.max(1, parseInt(state.serialNumber, 10) || 1);
    const next = Math.min(999999, current + Math.max(1, step));
    const updated = { ...state, serialNumber: next };
    saveState(updated);
    return updated;
  }

  function exportStateBackup(state) {
    const backup = {
      app: 'DisTok',
      version: SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      state
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `distok-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function parseStateBackup(jsonText, preset) {
    const parsed = JSON.parse(jsonText);
    const candidate = parsed && parsed.state && typeof parsed.state === 'object' ? parsed.state : parsed;
    if (!candidate || typeof candidate !== 'object') {
      throw new Error('Invalid backup format');
    }
    const merged = {
      version: SCHEMA_VERSION,
      categoryId: preset.id,
      ...preset.defaultFields,
      ...candidate
    };
    const clean = sanitizeState(merged, preset);
    saveState(clean);
    return clean;
  }

  BP.storage = {
    loadState,
    saveState,
    resetState,
    advanceSerial,
    exportStateBackup,
    parseStateBackup
  };
})();
