// measurements.js
const Measurements = (function() {
    'use strict';
    const csInterface = new CSInterface();
    const PT_TO_MM = 2.834645668;

    let currentMeasNames = [];
    let lastParams = null;

    // Helper: evaluate script and parse result
    function evalScriptPromise(script) {
        return new Promise(resolve => {
            csInterface.evalScript(script, result => resolve(result));
        });
    }

    // Deletes previously created measurement groups (if linear, they are remade)
    async function clearOldMeasurements() {
        if (!currentMeasNames || currentMeasNames.length === 0) return;
        for (let i = 0; i < currentMeasNames.length; i++) {
            if (currentMeasNames[i]) {
                await evalScriptPromise(`delMeasByName('${currentMeasNames[i]}')`);
            }
        }
        currentMeasNames = [];
    }

    async function runMeasurement(params) {
        lastParams = params;
        // Collect UI opts
        const strkW = parseFloat(document.getElementById('line_stroke').value) || 0.2;
        const gap = parseFloat(document.getElementById('gap').value) || 0.5;
        const indent = parseFloat(document.getElementById('line_indent').value) || 1.0;
        const len = parseFloat(document.getElementById('line_len').value) || 10;
        
        // Arrow toggle and width (0 or empty = no arrows)
        const useArrow = document.getElementById('use_arrow') ? document.getElementById('use_arrow').checked : true;
        const arrowInput = document.getElementById('arrow_width');
        const arrowValStr = arrowInput ? arrowInput.value.trim() : '';
        let arW = 0;
        if (useArrow && arrowValStr !== '') {
            const parsed = parseFloat(arrowValStr);
            if (!isNaN(parsed) && parsed > 0) {
                arW = parsed;
            }
        }

        const fontSize = parseFloat(document.getElementById('font_size').value) || 14;
        
        let precisVal = document.getElementById('precis').value;
        let precis = parseInt(precisVal, 10);
        if (isNaN(precis)) precis = 0;

        const c = parseFloat(document.getElementById('cyan').value) || 0;
        const m = parseFloat(document.getElementById('magenta').value) || 0;
        const y = parseFloat(document.getElementById('yellow').value) || 0;
        const k = parseFloat(document.getElementById('black').value) || 0;

        const addUnit = document.getElementById('add_mm').checked;
        const scaleVal = document.getElementById('scale_ratio') ? document.getElementById('scale_ratio').value : '1:1';
        const addLay = document.getElementById('add_layer').checked;
        const layName = document.getElementById('layer_name_text').value || 'layout';
        const outArtboardEl = document.getElementById('out_artboard');
        const outArtboard = outArtboardEl ? outArtboardEl.checked : false;
        const cascadeEl = document.getElementById('cascade');
        const cascade = cascadeEl ? cascadeEl.checked : false;
        const smartEl = document.getElementById('smart');
        const smart = smartEl ? smartEl.checked : false;

        const fontName = document.getElementById('font_name') ? document.getElementById('font_name').value : 'default';

        const opts = {
            measType: params.type,
            side: params.side || '',
            ctrl: params.ctrl || false,
            strkW: strkW * PT_TO_MM,
            gap: gap * PT_TO_MM,
            stopBot: indent * PT_TO_MM,
            stopTop: len * PT_TO_MM,
            arW: arW * PT_TO_MM,
            fontSize: fontSize,
            precis: precis,
            colComp: [c, m, y, k],
            units: addUnit ? (document.getElementById('unit_select') ? document.getElementById('unit_select').value : 'mm') : '',
            unitType: document.getElementById('unit_select') ? document.getElementById('unit_select').value : 'mm',
            scale: scaleVal,
            addLay: addLay,
            layName: layName,
            fontName: fontName,
            fontNum: 0,
            outArtboard: outArtboard,
            cascade: cascade,
            smart: smart
        };

        // If linear or gap measurement, delete old overlapping dimensions first
        await clearOldMeasurements();

        const script = `measAllSelect(${JSON.stringify(opts)})`;
        const result = await evalScriptPromise(script);

        if (result && result !== "undefined" && result !== "") {
            try {
                currentMeasNames = JSON.parse(result);
            } catch(e) {
                console.error("Error parsing measurement names", e);
            }
        }
    }

    async function deleteAllMeasurements() {
        await evalScriptPromise('delAllMeasurements()');
        currentMeasNames = [];
    }

    function reRunMeasurement() {
        if (lastParams && currentMeasNames && currentMeasNames.length > 0) {
            runMeasurement(lastParams);
        }
    }

    return {
        runMeasurement,
        reRunMeasurement,
        deleteAllMeasurements
    };
})();
