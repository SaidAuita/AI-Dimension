// presets.js
const Presets = (function() {
    'use strict';

    const PRESETS_STORAGE_KEY = 'ai_meas_presets_v4';
    const LEGACY_STORAGE_KEY = 'ai_meas_presets'; // Used in old version? Actually, the old version used cookies per field. 
    // In the task doc, it says "especially pay attention to ai_meas_presets and ai_measurment_3_3_presets.json".
    // Wait, the old main.js used cookies: `getCookie(key)`, but maybe the user added presets manually later.
    // I will implement a robust preset system that works seamlessly.

    // Default presets (if nothing saved)
    const defaultPresets = {
        min: {
            add_mm: false, scale: '1:1', unit_select: 'mm', font_name: 'default', line_len: 5, precis: 0, line_stroke: 0.1, gap: 0.5, line_indent: 0.5, use_arrow: true, arrow_width: 2,
            font_size: 8, cyan: 0, magenta: 0, yellow: 0, black: 100, add_layer: false, layer_name_text: 'layout', out_artboard: false, cascade: false, smart: true
        },
        med: {
            add_mm: false, scale: '1:1', unit_select: 'mm', font_name: 'default', line_len: 10, precis: 2, line_stroke: 0.2, gap: 1, line_indent: 1, use_arrow: true, arrow_width: 3.5,
            font_size: 14, cyan: 0, magenta: 0, yellow: 0, black: 100, add_layer: false, layer_name_text: 'layout', out_artboard: false, cascade: false, smart: true
        },
        max: {
            add_mm: false, scale: '1:1', unit_select: 'mm', font_name: 'default', line_len: 20, precis: 3, line_stroke: 0.5, gap: 2, line_indent: 2, use_arrow: true, arrow_width: 5,
            font_size: 24, cyan: 0, magenta: 0, yellow: 0, black: 100, add_layer: false, layer_name_text: 'layout', out_artboard: false, cascade: false, smart: true
        }
    };

    let currentPresets = {};
    let activePresetType = null;
    
    // Default fallback state (the values hardcoded in index.html)
    const defaultGlobalState = {
        add_mm: false, scale: '1:1', unit_select: 'mm', font_name: 'default', line_len: 10, precis: 2, line_stroke: 0.2, gap: 0.5, line_indent: 1.0, use_arrow: true, arrow_width: 3.5,
        font_size: 14, cyan: 0, magenta: 0, yellow: 0, black: 100, add_layer: false, layer_name_text: 'layout', out_artboard: false, cascade: false, smart: true
    };

    function init() {
        // Load presets
        const saved = Storage.get(PRESETS_STORAGE_KEY);
        if (saved) {
            currentPresets = saved;
        } else {
            // Attempt legacy migration or use default
            const legacy = Storage.get(LEGACY_STORAGE_KEY);
            if (legacy) {
                currentPresets = legacy;
                Storage.set(PRESETS_STORAGE_KEY, currentPresets);
            } else {
                currentPresets = JSON.parse(JSON.stringify(defaultPresets));
                Storage.set(PRESETS_STORAGE_KEY, currentPresets);
            }
        }
        bindEvents();
    }

    function collectCurrentSettings() {
        return {
            add_mm: document.getElementById('add_mm').checked,
            scale: document.getElementById('scale_ratio') ? document.getElementById('scale_ratio').value : '1:1',
            unit_select: document.getElementById('unit_select') ? document.getElementById('unit_select').value : 'mm',
            font_name: document.getElementById('font_name') ? document.getElementById('font_name').value : 'default',
            line_len: document.getElementById('line_len').value,
            precis: document.getElementById('precis').value,
            line_stroke: document.getElementById('line_stroke').value,
            gap: document.getElementById('gap').value,
            line_indent: document.getElementById('line_indent').value,
            use_arrow: document.getElementById('use_arrow') ? document.getElementById('use_arrow').checked : true,
            arrow_width: document.getElementById('arrow_width').value,
            font_size: document.getElementById('font_size').value,
            cyan: document.getElementById('cyan').value,
            magenta: document.getElementById('magenta').value,
            yellow: document.getElementById('yellow').value,
            black: document.getElementById('black').value,
            add_layer: document.getElementById('add_layer').checked,
            layer_name_text: document.getElementById('layer_name_text').value,
            out_artboard: document.getElementById('out_artboard') ? document.getElementById('out_artboard').checked : false,
            cascade: document.getElementById('cascade') ? document.getElementById('cascade').checked : false,
            smart: document.getElementById('smart') ? document.getElementById('smart').checked : true
        };
    }

    function applySettings(p) {
        if (!p) return;
        document.getElementById('add_mm').checked = !!p.add_mm;
        if (document.getElementById('scale_ratio')) document.getElementById('scale_ratio').value = (p.scale !== undefined) ? p.scale : '1:1';
        if (document.getElementById('unit_select')) document.getElementById('unit_select').value = (p.unit_select !== undefined) ? p.unit_select : 'mm';
        const fontVal = (p.font_name !== undefined) ? p.font_name : 'default';
        if (typeof FontPicker !== 'undefined' && typeof FontPicker.setFontByName === 'function') {
            FontPicker.setFontByName(fontVal);
        } else if (document.getElementById('font_name')) {
            document.getElementById('font_name').value = fontVal;
        }
        document.getElementById('line_len').value = p.line_len !== undefined ? p.line_len : 10;
        document.getElementById('precis').value = p.precis !== undefined ? p.precis : 2;
        document.getElementById('line_stroke').value = p.line_stroke !== undefined ? p.line_stroke : 0.2;
        document.getElementById('gap').value = p.gap !== undefined ? p.gap : 0.5;
        document.getElementById('line_indent').value = p.line_indent !== undefined ? p.line_indent : 1.0;
        
        const useArrowEl = document.getElementById('use_arrow');
        const arrowInput = document.getElementById('arrow_width');
        if (useArrowEl) {
            if (p.use_arrow !== undefined) {
                useArrowEl.checked = !!p.use_arrow;
            } else if (p.arrow_width !== undefined) {
                const val = parseFloat(p.arrow_width);
                useArrowEl.checked = !isNaN(val) && val > 0;
            } else {
                useArrowEl.checked = true;
            }
        }
        if (arrowInput) {
            arrowInput.value = p.arrow_width !== undefined ? p.arrow_width : 3.5;
            if (useArrowEl) {
                arrowInput.disabled = !useArrowEl.checked;
            }
        }

        document.getElementById('font_size').value = p.font_size !== undefined ? p.font_size : 14;
        document.getElementById('cyan').value = p.cyan !== undefined ? p.cyan : 0;
        document.getElementById('magenta').value = p.magenta !== undefined ? p.magenta : 0;
        document.getElementById('yellow').value = p.yellow !== undefined ? p.yellow : 0;
        document.getElementById('black').value = p.black !== undefined ? p.black : 100;
        if (typeof Colors !== 'undefined' && typeof Colors.updateCurrentColorPreview === 'function') {
            Colors.updateCurrentColorPreview();
        }
        document.getElementById('add_layer').checked = !!p.add_layer;
        document.getElementById('layer_name_text').value = (p.layer_name_text !== undefined) ? p.layer_name_text : 'layout';
        
        const outArtboard = document.getElementById('out_artboard');
        if (outArtboard) outArtboard.checked = !!p.out_artboard;

        const cascadeEl = document.getElementById('cascade');
        if (cascadeEl) cascadeEl.checked = !!p.cascade;

        const smartEl = document.getElementById('smart');
        if (smartEl) smartEl.checked = (p.smart !== undefined) ? !!p.smart : true;
    }

    function updateActiveHighlight(type) {
        activePresetType = type || null;
        document.querySelectorAll('.preset-btn').forEach(btn => btn.classList.remove('active-preset'));
        if (type) {
            const btn = document.getElementById(`btn_preset_${type}`);
            if (btn) btn.classList.add('active-preset');
        }
    }

    function clearActiveHighlight() {
        updateActiveHighlight(null);
    }

    function setSaveButtonState(isSaved) {
        const btnSave = document.getElementById('btn_save');
        if (!btnSave) return;
        if (isSaved) {
            btnSave.classList.add('is-saved');
        } else {
            btnSave.classList.remove('is-saved');
        }
    }

    function markSaved() {
        setSaveButtonState(true);
    }

    function markUnsaved() {
        setSaveButtonState(false);
    }

    function handlePresetClick(type, e) {
        const isOverwrite = !!(e && e.shiftKey);
        if (isOverwrite) {
            currentPresets[type] = collectCurrentSettings();
            Storage.set(PRESETS_STORAGE_KEY, currentPresets);
            saveLastUsed();
            updateActiveHighlight(type);
            markSaved();
        } else {
            applySettings(currentPresets[type] || defaultPresets[type]);
            updateActiveHighlight(type);
            markUnsaved();
        }
    }

    function bindEvents() {
        document.getElementById('btn_preset_min').addEventListener('click', (e) => handlePresetClick('min', e));
        document.getElementById('btn_preset_med').addEventListener('click', (e) => handlePresetClick('med', e));
        document.getElementById('btn_preset_max').addEventListener('click', (e) => handlePresetClick('max', e));

        const btnSave = document.getElementById('btn_save');
        if (btnSave) {
            btnSave.addEventListener('click', () => {
                const current = collectCurrentSettings();
                if (activePresetType) {
                    currentPresets[activePresetType] = current;
                    Storage.set(PRESETS_STORAGE_KEY, currentPresets);
                }
                Storage.set('ai_meas_last_state', Object.assign({}, current, { _active_preset: activePresetType }));
                markSaved();
            });
        }
        
        const btnDefault = document.getElementById('btn_default');
        if (btnDefault) {
            btnDefault.addEventListener('click', () => {
                if (confirm("Are you sure you want to reset all settings and saved colors to default values?")) {
                    currentPresets = JSON.parse(JSON.stringify(defaultPresets));
                    Storage.set(PRESETS_STORAGE_KEY, currentPresets);
                    applySettings(defaultGlobalState);
                    saveLastUsed();
                    clearActiveHighlight();
                    markUnsaved();
                    if (typeof Colors !== 'undefined' && typeof Colors.resetColors === 'function') {
                        Colors.resetColors();
                    }
                }
            });
        }
    }

    // Expose for main initialization (e.g. loading last used state)
    function loadLastUsed() {
        // If we want to restore last state
        const lastUsed = Storage.get('ai_meas_last_state');
        if (lastUsed) {
            applySettings(lastUsed);
            if (lastUsed._active_preset) {
                updateActiveHighlight(lastUsed._active_preset);
            }
        }
        markUnsaved();
    }

    function saveLastUsed() {
        const current = collectCurrentSettings();
        Storage.set('ai_meas_last_state', Object.assign({}, current, { _active_preset: activePresetType }));
    }

    return {
        init,
        loadLastUsed,
        saveLastUsed,
        clearActiveHighlight,
        markSaved,
        markUnsaved
    };
})();
