// Módulo 3: Compresión de Imágenes, Renderizado del Lienzo en Vivo, Código en Vivo y Checkpoints
// =========================================================================
// 4. SUBIR O PEGAR IMÁGENES DESDE TU GALERÍA (CON COMPRESIÓN AUTOMÁTICA)
// =========================================================================

function comprimirImagenConWebp(file, optimizarWebp, callback) {
    const reader = new FileReader();
    reader.onload = () => {
        const rawUrl = reader.result;
        if (file.type === 'image/svg+xml') {
            callback(rawUrl);
            return;
        }
        const img = new Image();
        img.onload = () => {
            const maxDim = 1100;
            let w = img.width;
            let h = img.height;
            const necesitaResize = w > maxDim || h > maxDim;
            if (file.type === 'image/webp' && !necesitaResize) {
                callback(rawUrl);
                return;
            }
            if (necesitaResize) {
                const ratio = Math.min(maxDim / w, maxDim / h);
                w = Math.round(w * ratio);
                h = Math.round(h * ratio);
            }
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, w, h);
            if (optimizarWebp !== false) {
                const webpUrl = canvas.toDataURL('image/webp', 0.86);
                if (webpUrl && webpUrl.startsWith('data:image/webp')) {
                    callback(webpUrl);
                    return;
                }
            }
            const fallbackMime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
            callback(canvas.toDataURL(fallbackMime, 0.86));
        };
        img.onerror = () => callback(rawUrl);
        img.src = rawUrl;
    };
    reader.readAsDataURL(file);
}

function comprimirImagenADataUrl(file, callback) {
    comprimirImagenConWebp(file, true, callback);
}

function subirImagenForma(idx, input) {
    const file = input.files?.[0];
    if (!file) return;
    const b = obtenerBloqueActual();
    const sh = b?.shapes?.[idx];
    if (!sh) return;
    if (file.type === 'image/svg+xml' || /\.svg$/i.test(file.name)) {
        const reader = new FileReader();
        reader.onload = () => {
            actualizarFormaBloque(idx, 'image', registrarMediaEnProyecto(reader.result, file.name));
            renderInspector();
        };
        reader.readAsDataURL(file);
        return;
    }
    comprimirImagenConWebp(file, sh.autoWebp !== false, dataUrl => {
        actualizarFormaBloque(idx, 'image', registrarMediaEnProyecto(dataUrl, file.name));
        renderInspector();
    });
}

function aplicarSvgPegadoForma(idx) {
    const ta = document.getElementById(`shape-svg-paste-${idx}`);
    const raw = (ta?.value || '').trim();
    if (!raw || !raw.includes('<svg')) {
        alert('Pega un código <svg>...</svg> válido.');
        return;
    }
    const limpio = raw.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/\son[a-z]+\s*=\s*(['"]).*?\1/gi, '');
    const dataUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(limpio);
    actualizarFormaBloque(idx, 'image', registrarMediaEnProyecto(dataUrl, `vector-${idx + 1}.svg`));
    renderInspector();
}

function quitarImagenForma(idx) {
    actualizarFormaBloque(idx, 'image', '');
    renderInspector();
}

function subirImagenBloque(input) {
    const file = input.files?.[0];
    if (!file) return;
    comprimirImagenADataUrl(file, dataUrl => {
        actualizarCampoBloque('image', registrarMediaEnProyecto(dataUrl, file.name));
        renderInspector();
    });
}

function subirImagenItem(indice, input) {
    const file = input.files?.[0];
    if (!file) return;
    comprimirImagenADataUrl(file, dataUrl => {
        actualizarItemBloque(indice, 'image', registrarMediaEnProyecto(dataUrl, file.name));
        renderInspector();
    });
}

function quitarImagenBloque() {
    actualizarCampoBloque('image', '');
    renderInspector();
}

function quitarImagenItem(indice) {
    actualizarItemBloque(indice, 'image', '');
    renderInspector();
}

function comprimirLogoConTransparencia(file, callback) {
    const reader = new FileReader();
    reader.onload = () => {
        if (file.type === 'image/svg+xml') {
            callback(reader.result);
            return;
        }
        const img = new Image();
        img.onload = () => {
            const maxDim = 320;
            let w = img.width;
            let h = img.height;
            if (w > maxDim || h > maxDim) {
                const ratio = Math.min(maxDim / w, maxDim / h);
                w = Math.round(w * ratio);
                h = Math.round(h * ratio);
            }
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, w, h);
            ctx.drawImage(img, 0, 0, w, h);
            callback(canvas.toDataURL('image/png'));
        };
        img.src = reader.result;
    };
    reader.readAsDataURL(file);
}

function subirLogoNavbar(input) {
    const file = input.files?.[0];
    if (!file) return;
    comprimirLogoConTransparencia(file, dataUrl => {
        actualizarCampoBloque('logoImage', registrarMediaEnProyecto(dataUrl, file.name));
        renderInspector();
    });
}

function quitarLogoNavbar() {
    actualizarCampoBloque('logoImage', '');
    renderInspector();
}

// Soporte para pegar imágenes directamente con Ctrl + V (respeta el cuadro de imagen enfocado/hover o el bloque seleccionado)
window.addEventListener('paste', evento => {
    if (!proyecto) return;
    const items = evento.clipboardData?.items;
    if (!items) return;

    for (const item of items) {
        if (item.type.startsWith('image/')) {
            const file = item.getAsFile();
            if (!file) continue;
            evento.preventDefault();

            // 1. Si el usuario apuntó o hizo clic en un cuadro de imagen específico (.img-upload-box o .st-gal-thumb-slot), pega ahí directo
            if (typeof pegarArchivoEnDropzoneActivo === 'function' && pegarArchivoEnDropzoneActivo(file)) {
                break;
            }

            if (!bloqueSeleccionadoId) break;
            const bActual = obtenerBloqueActual();
            if (!bActual) break;

            if (bActual.type === 'navbar') {
                comprimirLogoConTransparencia(file, dataUrl => {
                    bActual.logoImage = registrarMediaEnProyecto(dataUrl, file.name || 'logo-pegado.png');
                    renderCanvas();
                    renderInspector();
                });
                break;
            }
            comprimirImagenADataUrl(file, dataUrl => {
                const ref = registrarMediaEnProyecto(dataUrl, file.name || 'imagen-pegada.webp');
                const b = obtenerBloqueActual();
                if (!b) return;
                if (b.type === 'hero' || b.type === 'cta' || b.type === 'blank') {
                    b.image = ref;
                } else if (b.type === 'gallery') {
                    b.items.push({ title: `Foto ${b.items.length + 1}`, image: ref });
                } else if (b.type === 'gallery-showcase' && b.items?.length) {
                    const selIdx = (objetoSeleccionado?.blockId === b.id && objetoSeleccionado?.tipo === 'item') ? objetoSeleccionado.idx : -1;
                    const dest = selIdx >= 0 ? b.items[selIdx] : (b.items.find(it => !it.image) || b.items[0]);
                    if (dest) dest.image = ref;
                } else if ((b.type === 'features' || b.type === 'catalog') && b.items?.length) {
                    const selIdx = (objetoSeleccionado?.blockId === b.id && objetoSeleccionado?.tipo === 'item') ? objetoSeleccionado.idx : -1;
                    const sinFoto = selIdx >= 0 ? b.items[selIdx] : (b.items.find(it => !it.image) || b.items[0]);
                    if (sinFoto) sinFoto.image = ref;
                } else {
                    b.image = ref;
                }
                renderCanvas();
                renderInspector();
            });
            break;
        }
    }
});

// =========================================================================
// 5. RENDER DEL LIENZO EN VIVO
// =========================================================================

function claseAnimacion(anim) {
    return anim && anim !== 'none' ? `anim-${anim}` : '';
}

function renderCapaImagenBloque(b, esPreview = true) {
    if (!b.image) return '';
    const imgSrcRes = esPreview ? resolverMediaUrl(b.image) : b.image;
    const op = (Number(b.imgOpacity ?? 100) / 100).toFixed(2);
    const sr = atributosScrollReveal(b.imgReveal, b.imgDelay);
    const selCls = esPreview && esObjetoSeleccionado(b.id, 'capa-img', 0) ? ' st-obj-selected' : '';
    const dragAttr = esPreview ? ` class="studio-free-img ${sr.cls}${selCls}" title="Arrastra para mover la imagen" data-st-down="drag-img" data-a="${b.id}"${sr.attrs}` : (sr.cls ? ` class="${sr.cls}"${sr.attrs}` : '');

    const darken = Math.max(0, Math.min(85, Number(b.imgDarken || 0)));
    if (b.imgLayer === 'background') {
        const bgZoom = (Number(b.imgZoom ?? 100) / 100).toFixed(2);
        const zoomCss = bgZoom !== '1.00' ? `transform:scale(${bgZoom}); transform-origin:${b.imgX}% ${b.imgY}%;` : '';
        const veilHtml = darken > 0 ? `<span style="position:absolute; inset:0; background:rgba(0,0,0,${(darken / 100).toFixed(2)}); pointer-events:none; z-index:1;"></span>` : '';
        return `<div style="position:absolute; inset:0; overflow:hidden; z-index:0; pointer-events:${esPreview ? 'auto' : 'none'};"><img data-r-id="img-${b.id}" src="${escHtml(imgSrcRes)}" alt=""${dragAttr} style="position:absolute; inset:0; width:100%; height:100%; object-fit:cover; object-position:${b.imgX}% ${b.imgY}%; ${zoomCss} opacity:${op}; --sr-op:${op}; ${sr.style}">${veilHtml}</div>`;
    }

    const zIndex = b.imgLayer === 'behind' ? 1 : 6;
    const rad = `${b.radius}px`;
    const imgRot = Number(b.imgRotate || 0);
    const rotTf = imgRot ? `translate(-50%, -50%) rotate(${imgRot}deg)` : 'translate(-50%, -50%)';
    const brightCss = darken > 0 ? `filter:brightness(${Math.round(100 - darken * 0.8)}%);` : '';
    if (esPreview) {
        return `<div class="studio-img-wrap ${sr.cls}${selCls}"${sr.attrs} title="Clic para seleccionar • Arrastra para mover • Esquina verde para escalar" data-st-down="drag-img" data-a="${b.id}" style="position:absolute; left:${b.imgX}%; top:${b.imgY}%; transform:${rotTf}; width:${b.imgScale}%; opacity:${op}; --sr-op:${op}; z-index:${zIndex}; ${sr.style}"><img src="${escHtml(imgSrcRes)}" alt="" style="border-radius:${rad}; ${brightCss}">${renderTiradorRotacionHtml(b.id, 'capa-img', 0)}<span class="st-handle st-handle-se" title="Escalar proporcionalmente" data-st-down="resize-capa-img" data-a="${b.id}"></span></div>`;
    }
    return `<img data-r-id="img-${b.id}" src="${escHtml(imgSrcRes)}" alt=""${sr.cls ? ` class="${sr.cls}"${sr.attrs}` : ''} style="position:absolute; left:${b.imgX}%; top:${b.imgY}%; transform:${rotTf}; width:${b.imgScale}%; height:auto; border-radius:${rad}; opacity:${op}; --sr-op:${op}; ${brightCss} z-index:${zIndex}; ${sr.style}">`;
}

function sanitizarIdHtml(str) {
    const limpio = String(str ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
    if (!limpio) return '';
    return /^[0-9]/.test(limpio) ? `f-${limpio}` : limpio;
}

function oscurecerHexForma(hex, factor = 0.65) {
    const m = String(hex || '#3C00B9').match(/^#?([0-9a-f]{6})$/i);
    if (!m) return '#181028';
    const n = parseInt(m[1], 16);
    const r = Math.max(0, Math.min(255, Math.round(((n >> 16) & 255) * factor)));
    const g = Math.max(0, Math.min(255, Math.round(((n >> 8) & 255) * factor)));
    const b = Math.max(0, Math.min(255, Math.round((n & 255) * factor)));
    return `rgb(${r},${g},${b})`;
}

function construirEstilos3DyLuzForma(sh) {
    const esClip = sh.shape === 'triangle' || sh.shape === 'hexagon';
    const depth = Math.max(0, Math.min(40, Number(sh.depth3d || 0)));
    const rx = Number(sh.rotateX || 0);
    const ry = Number(sh.rotateY || 0);
    const persp = Number(sh.perspective || 900);
    const lAng = Number(sh.lightAngle ?? 135);
    const elev = Math.max(0, Math.min(100, Number(sh.shadowElevation ?? 0)));
    const lInt = Math.max(0, Math.min(100, Number(sh.lightIntensity ?? 0)));
    const mat = sh.material || 'matte';

    const rad = ((lAng + 180) * Math.PI) / 180;
    const dirX = Math.cos(rad);
    const dirY = Math.sin(rad);

    const shadows = [];
    const extColor = oscurecerHexForma(sh.color, 0.58);
    if (depth > 0 && !esClip) {
        const steps = Math.min(24, Math.max(1, Math.round(depth / 1.5)));
        for (let s = 1; s <= steps; s++) {
            const dist = (s / steps) * depth;
            shadows.push(`${(dirX * dist).toFixed(1)}px ${(dirY * dist).toFixed(1)}px 0px ${extColor}`);
        }
    }
    if (elev > 0 && !esClip) {
        const off = 4 + (elev * 0.28) + depth * 0.5;
        const blur = 8 + elev * 0.45;
        const alpha = Math.min(0.68, 0.16 + elev * 0.0045).toFixed(2);
        shadows.push(`${(dirX * off).toFixed(1)}px ${(dirY * off).toFixed(1)}px ${blur.toFixed(1)}px rgba(0,0,0,${alpha})`);
    }

    let filterCss = '';
    if (esClip && (depth > 0 || elev > 0)) {
        const fParts = [];
        if (depth > 0) {
            fParts.push(`drop-shadow(${(dirX * depth * 0.45).toFixed(1)}px ${(dirY * depth * 0.45).toFixed(1)}px 0px ${extColor})`);
            fParts.push(`drop-shadow(${(dirX * depth * 0.85).toFixed(1)}px ${(dirY * depth * 0.85).toFixed(1)}px 0px ${oscurecerHexForma(sh.color, 0.42)})`);
        }
        if (elev > 0) {
            const off = 4 + elev * 0.25;
            const blur = 6 + elev * 0.35;
            fParts.push(`drop-shadow(${(dirX * off).toFixed(1)}px ${(dirY * off).toFixed(1)}px ${blur.toFixed(1)}px rgba(0,0,0,${Math.min(0.65, 0.18 + elev * 0.004).toFixed(2)}))`);
        }
        filterCss = `filter:${fParts.join(' ')};`;
    }

    // Material + Brillo especular
    let matOverlay = '';
    let matBackdrop = '';
    if (mat === 'glass') {
        matBackdrop = 'backdrop-filter:blur(12px); -webkit-backdrop-filter:blur(12px);';
        matOverlay = `linear-gradient(${lAng}deg, rgba(255,255,255,${(0.28 + lInt * 0.003).toFixed(2)}) 0%, rgba(255,255,255,0.06) 48%, rgba(255,255,255,0.14) 100%)`;
    } else if (mat === 'glossy') {
        matOverlay = `linear-gradient(${lAng}deg, rgba(255,255,255,${(0.32 + lInt * 0.0045).toFixed(2)}) 0%, rgba(255,255,255,0.08) 42%, rgba(0,0,0,0.12) 100%)`;
    } else if (mat === 'metallic') {
        matOverlay = `linear-gradient(${lAng}deg, rgba(255,255,255,${(0.42 + lInt * 0.004).toFixed(2)}) 0%, rgba(255,255,255,0.05) 28%, rgba(0,0,0,0.22) 55%, rgba(255,255,255,0.28) 78%, rgba(0,0,0,0.18) 100%)`;
    } else if (lInt > 0) {
        matOverlay = `linear-gradient(${lAng}deg, rgba(255,255,255,${(lInt * 0.0045).toFixed(2)}) 0%, transparent 58%, rgba(0,0,0,${(lInt * 0.0022).toFixed(2)}) 100%)`;
    }

    const tf3d = (rx !== 0 || ry !== 0 || sh.tilt3d)
        ? `perspective(${persp}px) rotateX(${rx}deg) rotateY(${ry}deg)`
        : '';

    return {
        boxShadowCss: shadows.length ? `box-shadow:${shadows.join(', ')};` : '',
        filterCss,
        matOverlay,
        matBackdrop,
        tf3d,
        persp,
        rx,
        ry
    };
}

function renderFormasBloque(b, esPreview = true, filtroCapa = 'all') {
    const shapes = Array.isArray(b.shapes) ? b.shapes : [];
    if (!shapes.length) return '';
    return shapes.map((shOrig, idx) => {
        const sh = esPreview ? resolverObjetoParaVista(shOrig) : shOrig;
        if (esPreview && sh.hiddenOnVp) return '';
        const esFondo = sh.layer === 'background';
        if (filtroCapa === 'bg' && !esFondo) return '';
        if (filtroCapa === 'stage' && esFondo) return '';
        const op = (Number(sh.opacity ?? 100) / 100).toFixed(2);
        const z = sh.layer === 'front' ? 7 : 1;
        const rot = Number(sh.rotate || 0);
        const baseTf = `translate(-50%, -50%) rotate(${rot}deg)`;
        const smAttr = atributosScrollMotion(sh.scrollEffect, sh.scrollSpeed, baseTf);
        const selCls = esPreview && esObjetoSeleccionado(b.id, 'shape', idx) ? ' st-obj-selected' : '';
        const fx = construirEstilos3DyLuzForma(sh);
        const tiltAttr = sh.tilt3d ? ` data-tilt-3d="1" data-tilt-persp="${fx.persp}" data-tilt-rx="${fx.rx}" data-tilt-ry="${fx.ry}"` : '';
        const shapeHtmlId = sanitizarIdHtml(sh.name || sh.customId || '');
        const idReservado = /^(studio-|preview-frame|modal-|btn-|inspector-|live-code-|acc-|code-|lista-|stack-|proj-|col-|scroll-|chk-|font-|inp-|opt-|pop-|color-)/.test(shapeHtmlId);
        const idAttr = shapeHtmlId && (!esPreview || !idReservado) ? ` id="${escHtml(shapeHtmlId)}"` : '';
        const rIdAttr = !esPreview ? ` data-r-id="sh-${escHtml(b.id)}-${idx}"` : '';
        const dragAttr = esPreview
            ? `${idAttr} class="studio-free-box${selCls}" title="${shapeHtmlId ? '#' + escHtml(shapeHtmlId) + ' • ' : ''}Clic para editar • Arrastra para mover la forma" data-st-down="drag-shape" data-a="${b.id}" data-b="${idx}"${smAttr}${tiltAttr}`
            : `${idAttr}${rIdAttr}${smAttr}${tiltAttr}`;

        const customRad = sh.shapeRadius != null ? Number(sh.shapeRadius) : 10;
        let extra = `border-radius:${customRad}px;`;
        if (sh.shape === 'circle') extra = `border-radius:50%;`;
        else if (sh.shape === 'pill') extra = `border-radius:999px;`;
        else if (sh.shape === 'triangle') extra = `clip-path:polygon(50% 0%, 0% 100%, 100% 100%);`;
        else if (sh.shape === 'hexagon') extra = `clip-path:polygon(25% 4%, 75% 4%, 100% 50%, 75% 96%, 25% 96%, 0% 50%);`;
        else if (sh.shape === 'line') extra = `border-radius:999px;`;

        const borderCss = (sh.shape === 'triangle' || sh.shape === 'hexagon' || sh.shape === 'line' || sh.shape === 'image')
            ? (sh.shape === 'image' && !sh.image && esPreview ? 'border:1.5px dashed rgba(150,186,0,0.65);' : '')
            : `border:2px solid ${sh.borderColor || (sh.material === 'glass' ? 'rgba(255,255,255,0.32)' : 'transparent')};`;

        const fillType = sh.fillType || (sh.image || sh.shape === 'image' ? 'image' : 'solid');
        let bgFill = sh.shape === 'image' ? 'transparent' : (sh.color || '#96BA00');
        if (fillType === 'gradient' && sh.shape !== 'image') {
            bgFill = `linear-gradient(${Number(sh.gradAngle ?? 135)}deg, ${sh.color || '#96BA00'}, ${sh.gradColor2 || proyecto.primary})`;
        } else if (sh.material === 'glass' && fillType !== 'image') {
            bgFill = `color-mix(in srgb, ${sh.color || '#96BA00'} 28%, transparent)`;
        }

        const align = sh.textAlign || 'center';
        const justify = align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center';
        const imgFit = sh.imageFit === 'contain' ? 'contain' : 'cover';
        const overlayPct = Math.max(0, Math.min(80, Number(sh.imageOverlay ?? (sh.shape === 'image' ? 0 : 25))));
        const imgBgSrc = sh.image ? (esPreview ? resolverMediaUrl(sh.image) : sh.image) : '';
        const imgBgHtml = imgBgSrc
            ? `<img src="${escHtml(imgBgSrc)}" alt="" style="position:absolute; inset:0; width:100%; height:100%; object-fit:${imgFit}; pointer-events:none; user-select:none; z-index:0;">${overlayPct > 0 ? `<span style="position:absolute; inset:0; background:rgba(0,0,0,${(overlayPct / 100).toFixed(2)}); pointer-events:none; z-index:1;"></span>` : ''}`
            : (sh.shape === 'image' && esPreview ? `<span style="font-size:0.74rem; color:#96BA00; font-weight:700; text-align:center; pointer-events:none;">Sube SVG / Imagen</span>` : '');
        const lightLayerHtml = fx.matOverlay
            ? `<span style="position:absolute; inset:0; background:${fx.matOverlay}; pointer-events:none; z-index:2;"></span>`
            : '';
        const textoHtml = sh.text
            ? `<span class="st-shape-text" style="position:relative; z-index:3; color:${sh.textColor || '#ffffff'}; font-size:${Number(sh.fontSize || 16)}px; font-weight:${sh.fontBold !== false ? '700' : '400'}; line-height:1.25; white-space:pre-line; word-break:break-word; text-align:${align};">${escHtml(sh.text)}</span>`
            : '';

        // Extrusión volumétrica 3D real en el eje Z (preserve-3d + capas translateZ)
        const depth = Math.max(0, Math.min(40, Number(sh.depth3d || 0)));
        const elev = Math.max(0, Math.min(100, Number(sh.shadowElevation ?? 0)));
        const lAng = Number(sh.lightAngle ?? 135);
        const radL = ((lAng + 180) * Math.PI) / 180;
        const dirX = Math.cos(radL);
        const dirY = Math.sin(radL);

        let extrudeLayersHtml = '';
        if (depth > 0) {
            const numLayers = Math.max(6, Math.min(16, Math.round(depth * 0.55) + 4));
            for (let li = numLayers; li >= 1; li--) {
                const t = li / numLayers; // 1 = cara trasera, ~0 = justo detrás del frente
                const zPos = -(t * depth);
                const shade = (0.74 - t * 0.34);
                const layerCol = oscurecerHexForma(sh.color || '#96BA00', shade);
                extrudeLayersHtml += `<div class="st-shape-3d-layer" style="position:absolute; inset:0; transform:translateZ(${zPos.toFixed(1)}px); background:${layerCol}; ${extra} pointer-events:none;"></div>`;
            }
        }

        let groundShadowHtml = '';
        if (elev > 0) {
            const shOffX = (dirX * (4 + elev * 0.28)).toFixed(1);
            const shOffY = (dirY * (4 + elev * 0.28)).toFixed(1);
            const shBlur = (6 + elev * 0.36).toFixed(1);
            const shAlpha = Math.min(0.62, 0.14 + elev * 0.0042).toFixed(2);
            const shZ = -(depth + 10);
            groundShadowHtml = `<div class="st-shape-3d-shadow" style="position:absolute; inset:0; transform:translateZ(${shZ}px) translate(${shOffX}px, ${shOffY}px); background:rgba(0,0,0,${shAlpha}); filter:blur(${shBlur}px); ${extra} pointer-events:none;"></div>`;
        }

        const idle = sh.idleAnim || 'none';
        const esIdle3d = idle === 'spin-3d-y' || idle === 'spin-3d-orbit';
        const idleDur = Number(sh.idleDuration || 4);
        const idle2dCls = (!esIdle3d && idle !== 'none') ? ` st-idle-${idle}` : '';
        const idle3dCls = esIdle3d ? ` st-idle-${idle}` : '';

        const stageTransform = `rotateX(${fx.rx}deg) rotateY(${fx.ry}deg)`;

        const handles = esPreview
            ? `${renderTiradorRotacionHtml(b.id, 'shape', idx)}<span class="st-handle st-handle-e" title="Ancho (eje X)" data-st-down="resize-shape" data-a="${b.id}" data-b="${idx}" data-c="e"></span><span class="st-handle st-handle-s" title="Alto (eje Y)" data-st-down="resize-shape" data-a="${b.id}" data-b="${idx}" data-c="s"></span><span class="st-handle st-handle-se" title="Cambiar ancho y alto (X + Y)" data-st-down="resize-shape" data-a="${b.id}" data-b="${idx}" data-c="se"></span>`
            : '';

        const srSh = atributosScrollReveal(sh.reveal, sh.delay);
        const surfaceStyle = `position:relative; width:100%; height:100%; transform:translateZ(0.5px); background:${bgFill}; ${borderCss} ${extra} ${fx.matBackdrop} display:flex; align-items:center; justify-content:${justify}; padding:${sh.shape === 'image' ? '0' : '10px'}; box-sizing:border-box; overflow:hidden;`;

        if (esFondo) {
            return `<div${dragAttr} style="position:absolute; inset:0; width:100%; height:100%; opacity:${op}; z-index:0; overflow:hidden;"><div class="st-shape-persp-wrap${idle2dCls}${srSh.cls ? ' ' + srSh.cls : ''}"${srSh.attrs} style="width:100%; height:100%; ${srSh.style}"><div class="st-shape-surface" style="position:relative; width:100%; height:100%; background:${bgFill}; display:flex; align-items:center; justify-content:${justify}; overflow:hidden;">${imgBgHtml}${lightLayerHtml}${textoHtml}</div></div></div>`;
        }

        return `<div${dragAttr} style="position:absolute; left:${sh.x}%; top:${sh.y}%; width:${sh.w}px; height:${sh.h}px; transform:${baseTf}; opacity:${op}; z-index:${z}; overflow:visible;"><div class="st-shape-persp-wrap${idle2dCls}${srSh.cls ? ' ' + srSh.cls : ''}"${srSh.attrs} style="width:100%; height:100%; perspective:${fx.persp}px; --st-idle-dur:${idleDur}s; ${srSh.style}"><div class="st-shape-3d-stage${idle3dCls}" style="position:relative; width:100%; height:100%; transform-style:preserve-3d; transform:${stageTransform}; transition:transform 0.14s ease-out; --st-idle-dur:${idleDur}s; --st-rx:${fx.rx}deg; --st-ry:${fx.ry}deg;">${groundShadowHtml}${extrudeLayersHtml}<div class="st-shape-surface" style="${surfaceStyle}">${imgBgHtml}${lightLayerHtml}${textoHtml}</div></div></div>${handles}</div>`;
    }).join('');
}

function renderBloqueHTML(bOrig, conAnimacion = false) {
    asegurarEstilos(bOrig);
    const b = resolverObjetoParaVista(bOrig);
    const { primary, accent, bg, siteName } = proyecto;
    const animClass = conAnimacion ? claseAnimacion(b.animation) : '';
    const pad = `${b.paddingY}px 2rem`;
    const mw = `${b.maxWidth}px`;
    const rad = `${b.radius}px`;
    const csize = `${b.cardSize}px`;
    const capaImg = renderCapaImagenBloque(b, true);
    const esImgFondo = b.imgLayer === 'background';
    const capaImgBg = (esImgFondo ? capaImg : '') + renderFormasBloque(b, true, 'bg');
    const capaImgFloat = esImgFondo ? '' : capaImg;
    const capaFormas = renderFormasBloque(b, true, 'stage');

    const esClaro = previewSiteTheme === 'light';
    const baseBg = esClaro ? (proyecto.lightBg || '#f5f3fa') : bg;
    const baseText = esClaro ? (proyecto.lightText || '#171026') : '#f8fafc';
    const baseMuted = esClaro ? '#4a4160' : '#cbd5e1';

    const blkBg = b.customBg || (b.type === 'cta' ? primary : b.type === 'footer' ? (esClaro ? '#e6e1f2' : '#090612') : baseBg);
    const blkText = b.textColor || (b.type === 'cta' ? '#ffffff' : baseText);
    const blkMuted = b.mutedColor || (b.type === 'cta' ? '#f1effa' : baseMuted);
    const blkAccent = b.borderColor || accent;

    const minHStyle = estiloMinHeightBloque(b);
    const cardSurface = esClaro ? (proyecto.lightCard || '#ffffff') : '#1e293b';
    const cardBorder = esClaro ? 'rgba(24,17,40,0.12)' : 'rgba(255,255,255,0.12)';
    const cardSoftBg = esClaro ? '#f4f1fa' : '#161124';

    if (b.type === 'blank') {
        const elems = b.elements || [];
        const inner = (elems.length === 0 && (!b.shapes || b.shapes.length === 0))
            ? `<div style="position:absolute; left:50%; top:50%; transform:translate(-50%,-50%); width:80%; max-width:520px; text-align:center; border:1.5px dashed rgba(150,186,0,0.45); border-radius:${rad}; padding:1.5rem; color:${blkMuted}; font-size:0.88rem; pointer-events:none;">Contenedor en blanco libre — agrega textos, botones, imágenes o formas y arrástralos donde quieras.</div>`
            : elems.map((elOrig, idx) => {
                const el = resolverObjetoParaVista(elOrig);
                if (el.hiddenOnVp) return '';
                const elRot = Number(el.rotate || 0);
                const elBaseTf = elRot ? `translate(-50%, -50%) rotate(${elRot}deg)` : 'translate(-50%, -50%)';
                const pos = `position:absolute; left:${Number(el.x ?? 50)}%; top:${Number(el.y ?? 50)}%; transform:${elBaseTf}; z-index:5;`;
                const sr = atributosScrollReveal(el.reveal, el.delay);
                const smAttr = atributosScrollMotion(el.scrollEffect, el.scrollSpeed, elBaseTf);
                const selCls = esObjetoSeleccionado(b.id, 'free', idx) ? ' st-obj-selected' : '';
                const drag = `class="studio-free-box ${sr.cls}${selCls}"${sr.attrs}${smAttr} title="Clic para seleccionar • Arrastra para mover" data-st-down="drag-free" data-a="${b.id}" data-b="${idx}"`;
                const rotHandle = renderTiradorRotacionHtml(b.id, 'free', idx);
                if (el.kind === 'text') {
                    const mh = el.minH ? `min-height:${Number(el.minH)}px;` : '';
                    const boxStyle = el.noBox
                        ? `background:transparent; border:1px dashed rgba(150,186,0,0.28); padding:${Number(el.pad ?? 4)}px;`
                        : `background:${el.bg || '#271D3B'}; border:2px solid ${el.borderColor || blkAccent}; border-radius:${rad}; padding:${Number(el.pad || 14)}px;`;
                    return `<div ${drag} style="${pos} width:${Number(el.width || 280)}px; ${mh} max-width:92%; ${boxStyle} color:${el.color || blkText}; text-align:${el.align || 'left'}; word-wrap:break-word; ${sr.style}">${el.title ? `<strong style="display:block;font-size:${Math.round((el.fontSize || 16) * 1.2)}px;margin-bottom:0.35rem;">${escHtml(el.title)}</strong>` : ''}<span style="font-size:${Number(el.fontSize || 16)}px; line-height:1.5; white-space:pre-line;">${escHtml(el.text)}</span>${rotHandle}<span class="st-handle st-handle-e" title="Más ancho / angosto" data-st-down="resize-free" data-a="${b.id}" data-b="${idx}" data-c="e"></span><span class="st-handle st-handle-se" title="Cambiar tamaño desde esquina" data-st-down="resize-free" data-a="${b.id}" data-b="${idx}" data-c="se"></span></div>`;
                }
                if (el.kind === 'button') {
                    const fs = Number(el.btnSize || 15);
                    const py = Math.round(fs * 0.62);
                    const px = Math.round(fs * 1.35);
                    const mwBtn = el.minW ? `min-width:${Number(el.minW)}px; text-align:center;` : '';
                    const innerBtn = renderContenidoBoton(el.label || 'Botón', el.icon, el.iconPos || 'left', Math.max(14, Math.round(fs * 1.1)));
                    return `<a ${drag} href="${escHtml(el.href || '#')}" data-st-prevent="1" style="${pos} display:inline-flex; align-items:center; justify-content:center; gap:0.45em; ${mwBtn} background:${el.bg || primary}; color:${el.color || '#ffffff'}; font-size:${fs}px; padding:${py}px ${px}px; border-radius:${rad}; font-weight:700; text-decoration:none; white-space:nowrap; ${sr.style}">${innerBtn}${rotHandle}<span class="st-handle st-handle-e" title="Más ancho / angosto" data-st-down="resize-free" data-a="${b.id}" data-b="${idx}" data-c="e"></span><span class="st-handle st-handle-se" title="Cambiar tamaño del botón" data-st-down="resize-free" data-a="${b.id}" data-b="${idx}" data-c="se"></span></a>`;
                }
                if (el.kind === 'icon') {
                    const sz = Number(el.size || 28);
                    const padIc = Number(el.pad ?? 14);
                    const radIc = Number(el.radius ?? 50);
                    const bgIc = el.noBg ? 'transparent' : (el.bg || primary);
                    const borderIc = el.noBg ? '1px dashed rgba(150,186,0,0.35)' : 'none';
                    const svgIc = renderIconoSvg(el.icon || 'rocket', sz);
                    const tag = el.href ? 'a' : 'div';
                    const hrefAttr = el.href ? ` href="${escHtml(el.href)}" data-st-prevent="1"` : '';
                    return `<${tag} ${drag}${hrefAttr} aria-label="${escHtml(el.label || 'Icono')}" style="${pos} display:inline-flex; align-items:center; justify-content:center; padding:${padIc}px; background:${bgIc}; color:${el.color || '#ffffff'}; border:${borderIc}; border-radius:${radIc}%; text-decoration:none; line-height:1; ${sr.style}">${svgIc}${rotHandle}</${tag}>`;
                }
                if (el.kind === 'image') {
                    const freeImgSrc = resolverMediaUrl(el.src);
                    return freeImgSrc
                        ? `<div class="studio-img-wrap ${sr.cls}${selCls}"${sr.attrs}${smAttr} title="Clic para seleccionar • Arrastra para mover • Esquina verde para escalar" data-st-down="drag-free" data-a="${b.id}" data-b="${idx}" style="${pos} width:${Number(el.width || 220)}px; max-width:92%; ${sr.style}"><img src="${escHtml(freeImgSrc)}" alt="" style="border-radius:${rad};">${rotHandle}<span class="st-handle st-handle-se" title="Escalar proporcionalmente" data-st-down="resize-free" data-a="${b.id}" data-b="${idx}" data-c="se"></span></div>`
                        : `<div ${drag} style="${pos} padding:0.7rem 1rem; border:1px dashed ${blkAccent}; border-radius:${rad}; color:${blkMuted}; font-size:0.8rem; ${sr.style}">Sube una imagen en el panel derecho</div>`;
                }
                return '';
            }).join('');
        return `
            <section class="${animClass}" style="position:relative; overflow:hidden; background:${blkBg}; color:${blkText}; padding:${pad};">
                ${capaImgBg}
                <div class="st-fluid-stage" style="max-width:${mw}; min-height:${Number(b.minHeight || 340)}px;">
                    ${capaImgFloat}
                    ${capaFormas}
                    ${inner}
                </div>
            </section>
        `;
    }

    if (b.type === 'navbar') {
        const navShape = b.navShape || 'classic';
        const linksHtml = (b.links || []).map((l, idx) => `<a class="st-nav-link ${esObjetoSeleccionado(b.id, 'navlink', idx) ? 'st-obj-selected' : ''}" href="${escHtml(l.href)}" data-st-prevent="1" data-st-click="select-obj" data-a="${b.id}" data-b="navlink" data-c="${idx}" title="Clic para editar este enlace" style="color:${blkMuted}; text-decoration:none; font-weight:600; font-size:0.88rem; transition:font-size 0.2s ease;">${escHtml(l.label)}</a>`).join('');
        const drawerLinksHtml = (b.links || []).map(l => `<a class="st-nav-drawer-link" href="${escHtml(l.href)}" data-st-prevent="1" style="color:${blkText};">${escHtml(l.label)}</a>`).join('');
        const logoH = Number(b.logoHeight || 36);
        const navLogoRes = resolverMediaUrl(b.logoImage);
        const logoHtml = navLogoRes
            ? `<img class="st-nav-logo" src="${escHtml(navLogoRes)}" alt="${escHtml(b.brand || siteName)}" style="height:${logoH}px; width:auto; object-fit:contain; display:block; transition:max-height 0.2s ease, height 0.2s ease;">`
            : '';
        const brandTxt = b.brand !== undefined ? b.brand : siteName;
        const brandHtml = brandTxt
            ? `<strong class="st-nav-brand ${esObjetoSeleccionado(b.id, 'field', 'brand') ? 'st-obj-selected' : ''}" data-st-click="select-field" data-a="${b.id}" data-b="brand" title="Clic para editar el nombre/marca" style="font-size:1.12rem; color:${blkText}; cursor:pointer; transition:font-size 0.2s ease;">${escHtml(brandTxt)}</strong>`
            : (!b.logoImage ? `<strong class="st-nav-brand" data-st-click="select-field" data-a="${b.id}" data-b="brand" style="font-size:1.12rem; color:${blkText}; cursor:pointer; transition:font-size 0.2s ease;">${escHtml(siteName)}</strong>` : '');
        const ctaInner = renderContenidoBoton(b.ctaText, b.btnIcon, b.btnIconPos || 'left', Math.max(15, Number(b.btnSize || 15)));
        const ctaBtnHtml = b.ctaText
            ? `<span class="studio-btn-wrap"><a href="${escHtml(b.ctaHref)}" data-st-prevent="1" style="${estiloBotonBloque(b)}">${ctaInner}</a><span class="st-handle st-handle-se" title="Cambiar tamaño del botón" data-st-down="resize-btn" data-a="${b.id}"></span></span>`
            : '';
        const drawerAbierto = !!navDrawersAbiertos[b.id];
        const burgerIconId = drawerAbierto ? 'x' : (b.mobileMenuStyle || 'menu');
        const burgerBtnHtml = b.mobileMenu
            ? `<button type="button" class="st-nav-burger-btn" data-st-click="toggle-nav-drawer" data-a="${b.id}" aria-label="Abrir o cerrar menú móvil" aria-expanded="${drawerAbierto ? 'true' : 'false'}" title="Probar menú móvil">${renderIconoSvg(burgerIconId, 20)}</button>`
            : '';
        const esIzq = b.mobileMenuPos === 'left';
        const navBgBase = b.customBg || baseBg;
        let navShapeStyle = `background:${navBgBase}; border-bottom:2px solid ${blkAccent};`;
        let wrapStyle = `background:${baseBg};`;
        let rowStyle = 'display:flex; justify-content:space-between; align-items:center; gap:1rem; width:100%;';
        if (navShape === 'floating-pill') {
            wrapStyle = `padding:0.75rem 1.1rem; background:${baseBg};`;
            navShapeStyle = `background:${navBgBase}; border:1.5px solid ${blkAccent}; border-radius:999px; max-width:${mw}; margin:0 auto; box-shadow:0 12px 30px rgba(0,0,0,0.32);`;
        } else if (navShape === 'floating-card') {
            wrapStyle = `padding:0.75rem 1.1rem; background:${baseBg};`;
            navShapeStyle = `background:${navBgBase}; border:1px solid rgba(150,186,0,0.35); border-radius:16px; max-width:${mw}; margin:0 auto; box-shadow:0 10px 26px rgba(0,0,0,0.28);`;
        } else if (navShape === 'centered') {
            navShapeStyle = `background:${navBgBase}; border-bottom:2px solid ${blkAccent};`;
            rowStyle = 'display:flex; flex-direction:column; justify-content:center; align-items:center; gap:0.65rem; width:100%;';
        } else if (navShape === 'glass') {
            wrapStyle = `padding:0.65rem 1rem; background:${baseBg};`;
            const hexG = /^#[0-9a-fA-F]{6}$/.test(navBgBase) ? navBgBase : '#130e20';
            const rG = parseInt(hexG.slice(1, 3), 16), gG = parseInt(hexG.slice(3, 5), 16), bG = parseInt(hexG.slice(5, 7), 16);
            navShapeStyle = `background:rgba(${rG},${gG},${bG},0.68); backdrop-filter:blur(14px); -webkit-backdrop-filter:blur(14px); border:1px solid rgba(255,255,255,0.22); border-radius:14px; max-width:${mw}; margin:0 auto; box-shadow:0 10px 28px rgba(0,0,0,0.25);`;
        } else if (navShape === 'minimal') {
            navShapeStyle = `background:${b.customBg || 'transparent'}; border-bottom:1px solid rgba(150,186,0,0.25);`;
        }
        return `
            <div style="${wrapStyle}">
            <nav class="st-nav-block st-nav-shape-${escHtml(navShape)} ${animClass}" data-automin="${b.autoMinimize ? '1' : '0'}" data-mobile-menu="${b.mobileMenu ? '1' : '0'}" style="color:${blkText}; padding:${b.paddingY}px 1.6rem; ${navShapeStyle}">
                <div style="${rowStyle}">
                    <div style="display:flex; align-items:center; gap:0.65rem;">
                        ${esIzq ? burgerBtnHtml : ''}
                        ${logoHtml}
                        ${brandHtml}
                    </div>
                    <div class="st-nav-desktop-links" style="display:flex; align-items:center; gap:1.1rem; flex-wrap:wrap; justify-content:center;">
                        ${linksHtml}
                        ${ctaBtnHtml}
                    </div>
                    ${!esIzq ? burgerBtnHtml : ''}
                </div>
                ${b.mobileMenu ? `
                <div class="st-nav-drawer ${drawerAbierto ? 'is-open' : ''}">
                    ${drawerLinksHtml}
                    ${b.ctaText ? `<a href="${escHtml(b.ctaHref)}" data-st-prevent="1" style="${estiloBotonBloque(b)} width:100%; margin-top:0.25rem;">${ctaInner}</a>` : ''}
                </div>` : ''}
            </nav>
            </div>
        `;
    }

    if (b.type === 'hero') {
        const heroBtnInner = renderContenidoBoton(b.ctaText, b.btnIcon, b.btnIconPos || 'left', Math.max(15, Number(b.btnSize || 15)));
        const tSize = Number(b.titleSize || 34);
        const sSize = Number(b.subtitleSize || 16);
        const align = b.textAlign || 'center';
        const mAuto = align === 'center' ? 'margin-left:auto; margin-right:auto;' : align === 'right' ? 'margin-left:auto; margin-right:0;' : 'margin-left:0; margin-right:auto;';
        const tfHero = (b.offsetX || b.offsetY) ? `transform:translate3d(${Number(b.offsetX || 0)}px, ${Number(b.offsetY || 0)}px, 0);` : '';
        return `
            <section class="${animClass}" style="position:relative; overflow:visible; background:${blkBg}; color:${blkText}; ${minHStyle} padding:${pad}; text-align:${align}; border-bottom:3px solid ${blkAccent};">
                ${capaImgBg}
                <div class="st-fluid-stage" style="max-width:${mw};">
                    ${capaImgFloat}
                    ${capaFormas}
                    <div class="st-selectable-card" data-st-down="drag-card-box" data-a="${b.id}" data-b="tpl" data-c="0" title="Arrastra para mover este recuadro • Clic en texto para editar" style="position:relative; z-index:3; width:100%; margin:0 auto; padding:0.5rem 0.75rem; border-radius:${rad}; ${tfHero}">
                        <div style="font-size:0.8rem; font-weight:700; letter-spacing:1.5px; text-transform:uppercase; color:${blkAccent}; margin-bottom:0.7rem;">
                            ${escHtml(siteName)}
                        </div>
                        <h1 class="${esObjetoSeleccionado(b.id, 'field', 'title') ? 'st-obj-selected' : ''}" data-st-click="select-field" data-a="${b.id}" data-b="title" title="Clic para editar el título" style="font-size:clamp(1.35rem, 4.2vw, ${tSize}px); line-height:1.18; max-width:740px; ${mAuto} margin-bottom:0.9rem; color:${blkText}; cursor:pointer;">${escHtml(b.title)}</h1>
                        <p class="${esObjetoSeleccionado(b.id, 'field', 'subtitle') ? 'st-obj-selected' : ''}" data-st-click="select-field" data-a="${b.id}" data-b="subtitle" title="Clic para editar el subtítulo" style="font-size:clamp(0.88rem, 2.2vw, ${sSize}px); color:${blkMuted}; max-width:620px; ${mAuto} margin-bottom:1.5rem; line-height:1.6; cursor:pointer;">${escHtml(b.subtitle)}</p>
                        <span class="studio-btn-wrap">
                            <a href="${escHtml(b.ctaHref)}" data-st-prevent="1" style="${estiloBotonBloque(b)}">
                                ${heroBtnInner}
                            </a>
                            <span class="st-handle st-handle-se" title="Cambiar tamaño del botón" data-st-down="resize-btn" data-a="${b.id}"></span>
                        </span>
                        <span class="st-handle st-handle-e" title="Ajustar ancho del contenido" data-st-down="resize-tpl-box" data-a="${b.id}" data-b="e"></span>
                        <span class="st-handle st-handle-se" title="Ajustar tamaño del título y subtítulo" data-st-down="resize-tpl-box" data-a="${b.id}" data-b="se"></span>
                    </div>
                </div>
            </section>
        `;
    }

    if (b.type === 'textbox') {
        const boxes = Array.isArray(b.boxes) && b.boxes.length
            ? b.boxes
            : [{ title: b.title || '', body: b.body || '', bg: b.customBg || '#271D3B', textColor: blkText, mutedColor: blkMuted, borderColor: blkAccent, offsetX: 0, offsetY: 0 }];
        const titleSize = Math.round(Number(b.fontSize || 18) * 1.3);
        const cols = boxes.length;
        const boxesHtml = boxes.map((cx, idx) => {
            const ox = Number(cx.offsetX || 0);
            const oy = Number(cx.offsetY || 0);
            const mh = cx.minH ? `min-height:${Number(cx.minH)}px;` : '';
            const sr = atributosScrollReveal(cx.reveal, cx.delay);
            const selCls = esObjetoSeleccionado(b.id, 'box', idx) ? ' st-obj-selected' : '';
            const boxLook = cx.noBox
                ? `background:transparent; border:1px dashed rgba(150,186,0,0.28); padding:6px;`
                : `background:${cx.bg || b.customBg || '#271D3B'}; border:2px solid ${cx.borderColor || blkAccent}; border-radius:${rad}; padding:${b.boxPadding}px;`;
            return `
            <div class="studio-free-box ${sr.cls}${selCls}"${sr.attrs} title="Clic para seleccionar • Arrastra para mover" data-st-down="drag-textbox" data-a="${b.id}" data-b="${idx}" style="position:relative; display:flex; flex-direction:column; height:100%; ${mh} transform:translate3d(${ox}px, ${oy}px, 0); ${boxLook} color:${cx.textColor || blkText}; text-align:${b.textAlign}; word-wrap:break-word; overflow-wrap:break-word; ${sr.style}">
                ${cx.title ? `<h2 style="font-size:${titleSize}px; line-height:1.22; margin:0 0 0.6rem; color:${cx.textColor || blkText};">${escHtml(cx.title)}</h2>` : ''}
                <p style="font-size:${b.fontSize}px; line-height:1.6; margin:0; color:${cx.mutedColor || blkMuted}; white-space:pre-line; flex:1;">${escHtml(cx.body || '')}</p>
                <span class="st-handle st-handle-e" title="Más ancho / angosto" data-st-down="resize-textbox" data-a="${b.id}" data-b="${idx}" data-c="e"></span>
                <span class="st-handle st-handle-se" title="Cambiar tamaño desde esquina" data-st-down="resize-textbox" data-a="${b.id}" data-b="${idx}" data-c="se"></span>
            </div>`;
        }).join('');
        return `
            <section class="${animClass}" style="position:relative; overflow:visible; background:${bg}; padding:${pad};">
                ${capaImg}
                <div style="position:relative; z-index:3; max-width:${mw}; margin:0 auto;">
                    <div class="st-textbox-grid" style="width:${b.boxWidth}%; margin:0 auto; display:grid; grid-template-columns:repeat(${cols}, minmax(0, 1fr)); gap:1rem; align-items:stretch;">
                        ${boxesHtml}
                    </div>
                </div>
            </section>
        `;
    }

    if (b.type === 'features') {
        const cards = (b.items || []).map((it, idx) => {
            const selCls = esObjetoSeleccionado(b.id, 'item', idx) ? ' st-obj-selected' : '';
            const mh = it.cardMinH ? `min-height:${Number(it.cardMinH)}px;` : '';
            const tf = (it.offsetX || it.offsetY) ? `transform:translate3d(${Number(it.offsetX || 0)}px, ${Number(it.offsetY || 0)}px, 0);` : '';
            if (b.flipCards) {
                const flipMinH = Math.max(250, Number(it.cardMinH || (it.image ? 280 : 230)));
                const backTitle = String(it.backTitle || '').trim() || it.title;
                const backBody = String(it.backDesc || '').trim() || it.desc || '';
                const frontSub = String(it.backDesc || '').trim() ? (it.desc || '') : '';
                const clickCls = b.flipTrigger === 'click' ? ' is-click-only' : '';
                const flipIcon = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg>';
                return `
                <div class="st-selectable-card st-flip-card${clickCls}${selCls}" data-st-down="drag-card-box" data-st-click="select-obj" data-a="${b.id}" data-b="item" data-c="${idx}" title="Arrastra para mover • Clic para editar • Pasa el mouse o pulsa Voltear para ver el reverso" style="min-height:${flipMinH}px; ${tf}">
                    <div class="st-flip-inner">
                        <div class="st-flip-face st-flip-front" style="background:${cardSurface}; border:1px solid ${cardBorder}; border-top:3px solid ${blkAccent}; border-radius:${rad};">
                            ${it.image ? `<div class="studio-card-img-wrap" style="border-radius:${rad} ${rad} 0 0; overflow:hidden; flex-shrink:0;"><img src="${escHtml(resolverMediaUrl(it.image))}" alt="${escHtml(it.title)}" style="height:${Number(it.imgH || 155)}px;"></div>` : ''}
                            <div style="padding:1rem 1.15rem; flex:1; display:flex; flex-direction:column; justify-content:center;">
                                <h3 style="color:${blkText}; font-size:1.05rem; margin:0 0 ${frontSub ? '0.35rem' : '0'};">${escHtml(it.title)}</h3>
                                ${frontSub ? `<p style="color:${blkMuted}; font-size:0.84rem; line-height:1.45; margin:0;">${escHtml(frontSub)}</p>` : ''}
                            </div>
                            <button type="button" class="st-flip-btn" data-st-click="toggle-flip-card" title="Voltear tarjeta" style="color:${blkAccent}; border-color:${cardBorder}; background:${cardSurface};">${flipIcon}<span>Ver más</span></button>
                        </div>
                        <div class="st-flip-face st-flip-back" style="background:${cardSurface}; border:2px solid ${blkAccent}; border-radius:${rad};">
                            <h3 style="color:${blkAccent}; font-size:1.05rem; margin:0 0 0.55rem;">${escHtml(backTitle)}</h3>
                            <p style="color:${blkText}; font-size:0.88rem; line-height:1.55; margin:0 0 0.85rem; white-space:pre-line;">${escHtml(backBody)}</p>
                            ${it.backBtnText ? `<a href="${escHtml(it.backBtnHref || '#contacto')}" data-st-prevent="1" style="${estiloBotonBloque(b)} padding:0.45rem 0.95rem; font-size:0.82rem; align-self:flex-start;">${escHtml(it.backBtnText)}</a>` : ''}
                            <button type="button" class="st-flip-btn" data-st-click="toggle-flip-card" title="Volver al frente" style="color:${blkMuted}; border-color:${cardBorder}; background:${cardSurface};">${flipIcon}<span>Frente</span></button>
                        </div>
                    </div>
                    <span class="st-handle st-handle-e" title="Más ancho / angosto" data-st-down="resize-card-box" data-a="${b.id}" data-b="item" data-c="${idx}" data-d="e"></span>
                    <span class="st-handle st-handle-se" title="Cambiar tamaño de la tarjeta" data-st-down="resize-card-box" data-a="${b.id}" data-b="item" data-c="${idx}" data-d="se"></span>
                </div>`;
            }
            return `
            <div class="st-selectable-card${selCls}" data-st-down="drag-card-box" data-st-click="select-obj" data-a="${b.id}" data-b="item" data-c="${idx}" title="Arrastra para mover • Clic para editar • Tiradores verdes para cambiar tamaño" style="background:${cardSurface}; border:1px solid ${cardBorder}; border-top:3px solid ${blkAccent}; border-radius:${rad}; overflow:visible; text-align:left; ${mh} ${tf}">
                ${it.image ? `<div class="studio-card-img-wrap" style="border-radius:${rad} ${rad} 0 0; overflow:hidden;"><img src="${escHtml(resolverMediaUrl(it.image))}" alt="${escHtml(it.title)}" style="height:${Number(it.imgH || 145)}px;"><span class="st-handle st-handle-se" title="Ajustar tamaño de imagen sin deformar" data-st-down="resize-card-img" data-a="${b.id}" data-b="${idx}"></span></div>` : ''}
                <div style="padding:1.2rem;">
                    <h3 style="color:${blkText}; font-size:1.05rem; margin-bottom:0.45rem;">${escHtml(it.title)}</h3>
                    <p style="color:${blkMuted}; font-size:0.88rem; line-height:1.5; margin:0;">${escHtml(it.desc)}</p>
                </div>
                <span class="st-handle st-handle-e" title="Más ancho / angosto" data-st-down="resize-card-box" data-a="${b.id}" data-b="item" data-c="${idx}" data-d="e"></span>
                <span class="st-handle st-handle-se" title="Cambiar tamaño de la tarjeta" data-st-down="resize-card-box" data-a="${b.id}" data-b="item" data-c="${idx}" data-d="se"></span>
            </div>`;
        }).join('');
        return `
            <section class="${animClass}" style="position:relative; overflow:hidden; background:${blkBg}; color:${blkText}; padding:${pad};">
                ${capaImg}
                <div style="position:relative; z-index:3; max-width:${mw}; margin:0 auto;">
                    <h2 data-st-click="select-field" data-a="${b.id}" data-b="heading" title="Clic para editar este título" style="text-align:center; font-size:1.55rem; margin-bottom:1.5rem; color:${blkText}; cursor:pointer;">${escHtml(b.heading)}</h2>
                    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(${csize}, 1fr)); gap:1rem;">
                        ${cards}
                    </div>
                </div>
            </section>
        `;
    }

    if (b.type === 'catalog') {
        const cards = (b.items || []).map((it, idx) => {
            const selCls = esObjetoSeleccionado(b.id, 'item', idx) ? ' st-obj-selected' : '';
            const mh = it.cardMinH ? `min-height:${Number(it.cardMinH)}px;` : '';
            const tf = (it.offsetX || it.offsetY) ? `transform:translate3d(${Number(it.offsetX || 0)}px, ${Number(it.offsetY || 0)}px, 0);` : '';
            return `
            <div class="st-selectable-card${selCls}" data-st-down="drag-card-box" data-st-click="select-obj" data-a="${b.id}" data-b="item" data-c="${idx}" title="Arrastra para mover • Clic para editar • Tiradores verdes para cambiar tamaño" style="background:${cardSurface}; border:1px solid ${cardBorder}; border-radius:${rad}; overflow:visible; display:flex; flex-direction:column; ${mh} ${tf}">
                ${it.image ? `<div class="studio-card-img-wrap" style="border-radius:${rad} ${rad} 0 0; overflow:hidden;"><img src="${escHtml(resolverMediaUrl(it.image))}" alt="${escHtml(it.title)}" style="height:${Number(it.imgH || 160)}px;"><span class="st-handle st-handle-se" title="Ajustar tamaño de imagen sin deformar" data-st-down="resize-card-img" data-a="${b.id}" data-b="${idx}"></span></div>` : ''}
                <div style="padding:1.2rem; display:flex; flex-direction:column; gap:0.5rem; flex:1;">
                    <h3 style="color:${blkText}; font-size:1.05rem; margin:0;">${escHtml(it.title)}</h3>
                    <p style="color:${blkMuted}; font-size:0.86rem; margin:0; flex:1;">${escHtml(it.desc)}</p>
                    <div style="font-size:1.2rem; font-weight:800; color:${blkAccent};">$${Number(it.price || 0).toFixed(2)} MXN</div>
                    <span class="studio-btn-wrap"><button type="button" style="${estiloBotonBloque(b)}">Agregar al carrito</button><span class="st-handle st-handle-se" title="Cambiar tamaño del botón" data-st-down="resize-btn" data-a="${b.id}"></span></span>
                </div>
                <span class="st-handle st-handle-e" title="Más ancho / angosto" data-st-down="resize-card-box" data-a="${b.id}" data-b="item" data-c="${idx}" data-d="e"></span>
                <span class="st-handle st-handle-se" title="Cambiar tamaño de la tarjeta" data-st-down="resize-card-box" data-a="${b.id}" data-b="item" data-c="${idx}" data-d="se"></span>
            </div>`;
        }).join('');
        return `
            <section id="catalogo" class="${animClass}" style="position:relative; overflow:hidden; background:${blkBg}; color:${blkText}; padding:${pad};">
                ${capaImg}
                <div style="position:relative; z-index:3; max-width:${mw}; margin:0 auto;">
                    <h2 data-st-click="select-field" data-a="${b.id}" data-b="heading" title="Clic para editar este título" style="text-align:center; font-size:1.55rem; margin-bottom:1.5rem; color:${blkText}; cursor:pointer;">${escHtml(b.heading)}</h2>
                    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(${csize}, 1fr)); gap:1rem;">
                        ${cards}
                    </div>
                </div>
            </section>
        `;
    }

    if (b.type === 'gallery') {
        const photos = (b.items || []).map((it, idx) => {
            const selCls = esObjetoSeleccionado(b.id, 'item', idx) ? ' st-obj-selected' : '';
            const mh = it.cardMinH ? `min-height:${Number(it.cardMinH)}px;` : '';
            const tf = (it.offsetX || it.offsetY) ? `transform:translate3d(${Number(it.offsetX || 0)}px, ${Number(it.offsetY || 0)}px, 0);` : '';
            return `
            <figure class="st-selectable-card${selCls}" data-st-down="drag-card-box" data-st-click="select-obj" data-a="${b.id}" data-b="item" data-c="${idx}" title="Arrastra para mover • Clic para editar • Tiradores verdes para cambiar tamaño" style="background:${cardSurface}; border:1px solid ${cardBorder}; border-radius:${rad}; overflow:visible; margin:0; ${mh} ${tf}">
                ${it.image
                    ? `<div class="studio-card-img-wrap" style="border-radius:${rad} ${rad} 0 0; overflow:hidden;"><img src="${escHtml(resolverMediaUrl(it.image))}" alt="${escHtml(it.title)}" style="height:${Number(it.imgH || 190)}px; cursor:zoom-in;" data-st-click="open-lightbox" data-a="${b.id}" data-b="${idx}" title="Clic para agrandar imagen"><span class="st-handle st-handle-se" title="Ajustar tamaño de imagen sin deformar" data-st-down="resize-card-img" data-a="${b.id}" data-b="${idx}"></span></div>`
                    : `<div style="height:190px; display:flex; align-items:center; justify-content:center; color:${blkMuted}; font-size:0.82rem;">Sube o pega una imagen (Ctrl+V)</div>`
                }
                <figcaption style="padding:0.65rem 0.85rem; font-size:0.85rem; color:${blkText}; font-weight:600;">${escHtml(it.title)}</figcaption>
                <span class="st-handle st-handle-e" title="Más ancho / angosto" data-st-down="resize-card-box" data-a="${b.id}" data-b="item" data-c="${idx}" data-d="e"></span>
                <span class="st-handle st-handle-se" title="Cambiar tamaño de la tarjeta" data-st-down="resize-card-box" data-a="${b.id}" data-b="item" data-c="${idx}" data-d="se"></span>
            </figure>`;
        }).join('');
        return `
            <section class="${animClass}" style="position:relative; overflow:hidden; background:${blkBg}; color:${blkText}; padding:${pad};">
                ${capaImg}
                <div style="position:relative; z-index:3; max-width:${mw}; margin:0 auto;">
                    <h2 data-st-click="select-field" data-a="${b.id}" data-b="heading" title="Clic para editar este título" style="text-align:center; font-size:1.55rem; margin-bottom:1.5rem; color:${blkText}; cursor:pointer;">${escHtml(b.heading)}</h2>
                    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(${csize}, 1fr)); gap:1rem;">
                        ${photos}
                    </div>
                </div>
            </section>
        `;
    }

    if (b.type === 'gallery-showcase') {
        const estilo = b.galleryStyle || 'collections';
        const items = Array.isArray(b.items) ? b.items : [];
        const categorias = [...new Set(items.map(it => String(it.category || '').trim()).filter(Boolean))];
        const filtro = b.activeFilter || 'all';
        const filtroActivo = (filtro === 'all' || categorias.includes(filtro)) ? filtro : 'all';
        const svgPhotoIcon = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>';

        const filterPillsHtml = categorias.length ? `
            <div class="st-gal-filters">
                <button type="button" class="st-gal-pill${filtroActivo === 'all' ? ' is-active' : ''}" data-st-click="gal-filter" data-a="${b.id}" data-b="all" style="${filtroActivo === 'all' ? `background:${blkAccent}; color:#0f0a1a; border-color:${blkAccent};` : `background:${cardSurface}; color:${blkText}; border-color:${cardBorder};`}">Todos</button>
                ${categorias.map(cat => {
                    const act = filtroActivo === cat;
                    return `<button type="button" class="st-gal-pill${act ? ' is-active' : ''}" data-st-click="gal-filter" data-a="${b.id}" data-b="${escHtml(cat)}" style="${act ? `background:${blkAccent}; color:#0f0a1a; border-color:${blkAccent};` : `background:${cardSurface}; color:${blkText}; border-color:${cardBorder};`}">${escHtml(cat)}</button>`;
                }).join('')}
            </div>` : '';

        const visibles = items
            .map((it, idx) => ({ it, idx }))
            .filter(({ it }) => filtroActivo === 'all' || String(it.category || '').trim() === filtroActivo);

        let cardsHtml = '';
        let gridClass = 'st-gal-grid';
        let gridStyle = `display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:1.15rem;`;

        if (estilo === 'collections') {
            cardsHtml = visibles.map(({ it, idx }) => {
                const selCls = esObjetoSeleccionado(b.id, 'item', idx) ? ' st-obj-selected' : '';
                const mainSrc = it.image ? resolverMediaUrl(it.image) : '';
                const thumbs = Array.isArray(it.thumbs) ? it.thumbs.slice(0, 3) : [];
                while (thumbs.length < 3) thumbs.push('');
                const thumbsHtml = thumbs.map((th, ti) => {
                    const tSrc = th ? resolverMediaUrl(th) : '';
                    return tSrc
                        ? `<button type="button" class="st-gal-thumb-btn" data-st-click="gal-thumb" data-a="${b.id}" data-b="${idx}" data-c="${ti}" title="Clic para ver como foto principal"><img src="${escHtml(tSrc)}" alt="${escHtml(it.title)}"></button>`
                        : `<div class="st-gal-thumb-empty" style="border-color:${cardBorder}; color:${blkMuted};">+</div>`;
                }).join('');
                return `
                    <article class="st-selectable-card st-gal-col-card${selCls}" data-st-click="select-obj" data-a="${b.id}" data-b="item" data-c="${idx}" style="background:${cardSurface}; border:1px solid ${cardBorder}; border-radius:${rad}; padding:0.9rem;">
                        <div class="st-gal-main-wrap" style="border-radius:calc(${rad} - 4px);">
                            ${mainSrc
                                ? `<img src="${escHtml(mainSrc)}" alt="${escHtml(it.title)}" data-st-click="open-lightbox" data-a="${b.id}" data-b="${idx}" title="Clic para agrandar imagen" style="cursor:zoom-in;">`
                                : `<div style="height:100%; display:flex; align-items:center; justify-content:center; color:${blkMuted}; font-size:0.8rem;">Sube foto principal</div>`
                            }
                        </div>
                        <div class="st-gal-thumbs">${thumbsHtml}</div>
                        <div class="st-gal-col-foot">
                            <div>
                                <h3 style="margin:0; font-size:1.02rem; color:${blkText};">${escHtml(it.title)}</h3>
                                ${it.category ? `<span style="font-size:0.72rem; color:${blkMuted};">${escHtml(it.category)}</span>` : ''}
                            </div>
                            <span class="st-gal-count" style="color:${blkMuted};">${svgPhotoIcon} ${escHtml(it.count || '12')}</span>
                        </div>
                    </article>`;
            }).join('');
        } else if (estilo === 'menu-grid') {
            cardsHtml = visibles.map(({ it, idx }) => {
                const selCls = esObjetoSeleccionado(b.id, 'item', idx) ? ' st-obj-selected' : '';
                const mainSrc = it.image ? resolverMediaUrl(it.image) : '';
                return `
                    <article class="st-selectable-card st-gal-menu-card${selCls}" data-st-click="select-obj" data-a="${b.id}" data-b="item" data-c="${idx}" style="background:${cardSurface}; border:1px solid ${cardBorder}; border-radius:${rad}; overflow:hidden;">
                        <div class="st-gal-menu-img">
                            ${mainSrc ? `<img src="${escHtml(mainSrc)}" alt="${escHtml(it.title)}" data-st-click="open-lightbox" data-a="${b.id}" data-b="${idx}" title="Clic para agrandar imagen" style="cursor:zoom-in;">` : `<div style="height:100%;display:flex;align-items:center;justify-content:center;color:${blkMuted};font-size:0.8rem;">Sin foto</div>`}
                            ${it.category ? `<span class="st-gal-cat-tag" style="background:${blkAccent}; color:#0f0a1a;">${escHtml(it.category)}</span>` : ''}
                        </div>
                        <div style="padding:0.95rem 1rem;">
                            <div style="display:flex; justify-content:space-between; align-items:baseline; gap:0.5rem; margin-bottom:0.35rem;">
                                <h3 style="margin:0; font-size:1rem; color:${blkText};">${escHtml(it.title)}</h3>
                                ${it.price ? `<strong style="color:${blkAccent}; font-size:0.96rem; white-space:nowrap;">${escHtml(it.price)}</strong>` : ''}
                            </div>
                            ${it.desc ? `<p style="margin:0; font-size:0.84rem; color:${blkMuted}; line-height:1.45;">${escHtml(it.desc)}</p>` : ''}
                        </div>
                    </article>`;
            }).join('');
        } else if (estilo === 'bento') {
            gridClass = 'st-gal-bento';
            gridStyle = '';
            cardsHtml = visibles.map(({ it, idx }, visPos) => {
                const selCls = esObjetoSeleccionado(b.id, 'item', idx) ? ' st-obj-selected' : '';
                const mainSrc = it.image ? resolverMediaUrl(it.image) : '';
                const wideCls = (visPos % 4 === 0 || visPos % 4 === 3) ? ' st-bento-wide' : '';
                return `
                    <article class="st-selectable-card st-bento-item${wideCls}${selCls}" data-st-click="select-obj" data-a="${b.id}" data-b="item" data-c="${idx}" style="border-radius:${rad}; border:1px solid ${cardBorder};">
                        ${mainSrc ? `<img src="${escHtml(mainSrc)}" alt="${escHtml(it.title)}" data-st-click="open-lightbox" data-a="${b.id}" data-b="${idx}" title="Clic para agrandar imagen" style="cursor:zoom-in;">` : `<div style="height:100%;display:flex;align-items:center;justify-content:center;background:${cardSurface};color:${blkMuted};">Sin foto</div>`}
                        <div class="st-bento-overlay">
                            ${it.category ? `<span class="st-gal-cat-tag" style="position:static; background:${blkAccent}; color:#0f0a1a;">${escHtml(it.category)}</span>` : ''}
                            <h3 style="margin:0.3rem 0 0.15rem; font-size:1.08rem; color:#ffffff;">${escHtml(it.title)}</h3>
                            ${it.desc ? `<p style="margin:0; font-size:0.8rem; color:rgba(255,255,255,0.85);">${escHtml(it.desc)}</p>` : ''}
                        </div>
                    </article>`;
            }).join('');
        } else if (estilo === 'portfolio-mosaic') {
            gridClass = 'st-gal-pm';
            gridStyle = '';
            const spanClasses = ['st-pm-hero', 'st-pm-tall', 'st-pm-tall', 'st-pm-wide', '', '', '', '', 'st-pm-big', 'st-pm-wide'];
            cardsHtml = visibles.map(({ it, idx }, visPos) => {
                const selCls = esObjetoSeleccionado(b.id, 'item', idx) ? ' st-obj-selected' : '';
                const mainSrc = it.image ? resolverMediaUrl(it.image) : '';
                const spCls = spanClasses[visPos % spanClasses.length];
                return `
                    <article class="st-selectable-card st-pm-tile ${spCls}${selCls}" data-st-click="select-obj" data-a="${b.id}" data-b="item" data-c="${idx}" style="border-radius:4px;">
                        ${mainSrc
                            ? `<img src="${escHtml(mainSrc)}" alt="${escHtml(it.title)}">`
                            : `<div style="height:100%;display:flex;align-items:center;justify-content:center;background:${cardSurface};color:${blkMuted};font-size:0.82rem;">Sube o arrastra una foto</div>`
                        }
                        <div class="st-pm-label">
                            <h3>${escHtml(it.title)}</h3>
                            <span>${escHtml(it.category || it.price || '')}</span>
                        </div>
                        <div class="st-pm-overlay" data-st-click="open-lightbox" data-a="${b.id}" data-b="${idx}" title="Clic para agrandar imagen">
                            ${svgPhotoIcon}
                            <strong>Ver Imagen</strong>
                        </div>
                    </article>`;
            }).join('');
        } else if (estilo === 'timed-cards') {
            gridClass = 'st-timed-shell';
            gridStyle = '';
            const totalVis = visibles.length;
            const curVisPos = totalVis ? (((Number(b.timedIdx || 0)) % totalVis) + totalVis) % totalVis : 0;
            const activo = visibles[curVisPos] || { it: {}, idx: 0 };
            const actIt = activo.it;
            const bgSrc = actIt.image ? resolverMediaUrl(actIt.image) : '';
            const deck = [];
            for (let k = 1; k < Math.min(totalVis, 5); k++) {
                deck.push(visibles[(curVisPos + k) % totalVis]);
            }
            const pct = totalVis ? Math.round(((curVisPos + 1) / totalVis) * 100) : 100;
            const numTxt = String(curVisPos + 1).padStart(2, '0');
            const deckHtml = deck.map(({ it, idx }, dk) => {
                const targetVisPos = (curVisPos + dk + 1) % totalVis;
                const cSrc = it.image ? resolverMediaUrl(it.image) : '';
                const selCls = esObjetoSeleccionado(b.id, 'item', idx) ? ' st-obj-selected' : '';
                return `
                    <button type="button" class="st-timed-mini${selCls}" data-st-click="timed-pick" data-a="${b.id}" data-b="${targetVisPos}" title="Clic para expandir esta imagen a pantalla completa">
                        ${cSrc ? `<img src="${escHtml(cSrc)}" alt="${escHtml(it.title)}">` : `<span class="st-timed-mini-empty">Sin foto</span>`}
                        <span class="st-timed-mini-cap">
                            <small>${escHtml(it.category || '')}</small>
                            <strong>${escHtml(it.title || '')}</strong>
                        </span>
                    </button>`;
            }).join('');
            cardsHtml = `
                <div class="st-timed-stage" style="border-radius:${rad};">
                    ${bgSrc ? `<img class="st-timed-bg" src="${escHtml(bgSrc)}" alt="${escHtml(actIt.title || '')}">` : `<div class="st-timed-bg" style="background:${cardSurface};"></div>`}
                    <div class="st-timed-scrim"></div>
                    <div class="st-timed-content">
                        <div class="st-timed-left">
                            <span class="st-timed-eyebrow" style="--st-tc-acc:${blkAccent};">${escHtml(actIt.category || b.heading || '')}</span>
                            <h3 class="st-timed-title">${escHtml(actIt.title || 'Sin título')}</h3>
                            ${actIt.desc || actIt.lightboxInfo ? `<p class="st-timed-desc">${escHtml(actIt.desc || actIt.lightboxInfo)}</p>` : ''}
                            <div class="st-timed-cta-row">
                                ${actIt.price ? `<span class="st-timed-price" style="color:${blkAccent};">${escHtml(actIt.price)}</span>` : ''}
                                <button type="button" class="st-timed-open-btn" data-st-click="open-lightbox" data-a="${b.id}" data-b="${activo.idx}">Ver en grande</button>
                            </div>
                        </div>
                        <div class="st-timed-right">
                            <div class="st-timed-deck">${deckHtml}</div>
                            <div class="st-timed-controls">
                                <button type="button" class="st-timed-arrow" data-st-click="timed-nav" data-a="${b.id}" data-b="-1" aria-label="Anterior">&#8249;</button>
                                <button type="button" class="st-timed-arrow" data-st-click="timed-nav" data-a="${b.id}" data-b="1" aria-label="Siguiente">&#8250;</button>
                                <div class="st-timed-bar"><span style="width:${pct}%; background:${blkAccent};"></span></div>
                                <strong class="st-timed-num">${numTxt}</strong>
                            </div>
                        </div>
                    </div>
                </div>`;
        } else {
            cardsHtml = visibles.map(({ it, idx }) => {
                const selCls = esObjetoSeleccionado(b.id, 'item', idx) ? ' st-obj-selected' : '';
                const mainSrc = it.image ? resolverMediaUrl(it.image) : '';
                return `
                    <figure class="st-selectable-card st-gal-polaroid${selCls}" data-st-click="select-obj" data-a="${b.id}" data-b="item" data-c="${idx}" style="background:${cardSurface}; border:1px solid ${cardBorder}; border-radius:${rad}; padding:0.7rem; margin:0;">
                        <div class="st-gal-main-wrap" style="border-radius:calc(${rad} - 6px);">
                            ${mainSrc ? `<img src="${escHtml(mainSrc)}" alt="${escHtml(it.title)}" data-st-click="open-lightbox" data-a="${b.id}" data-b="${idx}" title="Clic para agrandar imagen" style="cursor:zoom-in;">` : `<div style="height:100%;display:flex;align-items:center;justify-content:center;color:${blkMuted};font-size:0.8rem;">Sin foto</div>`}
                        </div>
                        <figcaption style="padding:0.7rem 0.25rem 0.2rem;">
                            <div style="display:flex; justify-content:space-between; align-items:center; gap:0.4rem;">
                                <strong style="font-size:0.95rem; color:${blkText};">${escHtml(it.title)}</strong>
                                ${it.category ? `<span style="font-size:0.68rem; font-weight:700; color:${blkAccent};">${escHtml(it.category)}</span>` : ''}
                            </div>
                            ${it.desc ? `<p style="margin:0.3rem 0 0; font-size:0.8rem; color:${blkMuted}; line-height:1.4;">${escHtml(it.desc)}</p>` : ''}
                        </figcaption>
                    </figure>`;
            }).join('');
        }

        return `
            <section class="${animClass}" style="position:relative; overflow:visible; background:${blkBg}; color:${blkText}; padding:${pad};">
                ${capaImgBg}
                <div class="st-fluid-stage" style="max-width:${mw};">
                    ${capaImgFloat}
                    ${capaFormas}
                    <div style="position:relative; z-index:3;">
                        <h2 data-st-click="select-field" data-a="${b.id}" data-b="heading" title="Clic para editar este título" style="font-size:clamp(1.5rem, 3.4vw, 2.35rem); margin-bottom:0.45rem; color:${blkText}; cursor:pointer;">${escHtml(b.heading)}</h2>
                        ${b.subtitle ? `<p data-st-click="select-field" data-a="${b.id}" data-b="subtitle" style="font-size:0.95rem; color:${blkMuted}; max-width:660px; margin-bottom:1.15rem; line-height:1.5; cursor:pointer;">${escHtml(b.subtitle)}</p>` : ''}
                        ${filterPillsHtml}
                        <div class="${gridClass}" style="${gridStyle}">
                            ${cardsHtml}
                        </div>
                    </div>
                </div>
            </section>
        `;
    }

    if (b.type === 'restaurant-pos') {
        const dishes = b.dishes || [];
        let subtotal = 0;
        let costoTotal = 0;
        dishes.forEach(d => {
            const q = Number(d.cantidad || 0);
            subtotal += q * Number(d.precio || 0);
            costoTotal += q * Number(d.costo || 0);
        });
        const iva = subtotal * (Number(b.ivaPct || 0) / 100);
        const propina = subtotal * (Number(b.propinaPct || 0) / 100);
        const total = subtotal + iva + propina;
        const ganancia = subtotal - costoTotal;

        const cards = dishes.map((d, idx) => `
            <div style="background:${esClaro ? (proyecto.lightCard || '#fff') : '#1e293b'}; border:1px solid rgba(150,186,0,0.28); border-radius:${rad}; padding:1rem; display:flex; flex-direction:column; gap:0.4rem;">
                <span style="font-size:0.7rem; font-weight:700; color:${blkAccent}; text-transform:uppercase;">${escHtml(d.categoria || 'Menú')} • ${escHtml(d.sku || '')}</span>
                <strong style="font-size:1rem; color:${blkText};">${escHtml(d.nombre)}</strong>
                <div style="font-size:0.78rem; color:${blkMuted};">Precio: <strong style="color:${blkText};">$${Number(d.precio).toFixed(2)}</strong> • Costo: $${Number(d.costo).toFixed(2)}</div>
                <div style="display:flex; align-items:center; justify-content:space-between; margin-top:0.4rem;">
                    <div style="display:flex; align-items:center; gap:0.45rem;">
                        <button type="button" data-st-click="dish-qty" data-a="${b.id}" data-b="${idx}" data-c="-1" style="background:#334155; color:#fff; border:none; width:28px; height:28px; border-radius:6px; font-weight:800; cursor:pointer;">-</button>
                        <strong style="min-width:22px; text-align:center; color:${blkText};">${Number(d.cantidad || 0)}</strong>
                        <button type="button" data-st-click="dish-qty" data-a="${b.id}" data-b="${idx}" data-c="1" style="background:${primary}; color:#fff; border:none; width:28px; height:28px; border-radius:6px; font-weight:800; cursor:pointer;">+</button>
                    </div>
                    <strong style="color:${blkAccent};">$${(Number(d.cantidad || 0) * Number(d.precio || 0)).toFixed(2)}</strong>
                </div>
            </div>
        `).join('');

        return `
            <section class="${animClass}" style="position:relative; overflow:hidden; background:${blkBg}; color:${blkText}; padding:${pad};">
                ${capaImg}
                ${capaFormas}
                <div style="position:relative; z-index:3; max-width:${mw}; margin:0 auto;">
                    <h2 style="text-align:center; font-size:1.55rem; margin-bottom:1.2rem; color:${blkText};">${escHtml(b.heading)}</h2>
                    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(${csize}, 1fr)); gap:0.9rem; margin-bottom:1.2rem;">
                        ${cards}
                    </div>
                    <div style="background:${esClaro ? (proyecto.lightCard || '#fff') : '#161124'}; border:2px solid ${blkAccent}; border-radius:${rad}; padding:1.1rem 1.3rem; display:grid; grid-template-columns:repeat(auto-fit, minmax(140px, 1fr)); gap:0.8rem; align-items:center;">
                        <div><small style="color:${blkMuted};display:block;">Subtotal</small><strong style="font-size:1.1rem;">$${subtotal.toFixed(2)}</strong></div>
                        <div><small style="color:${blkMuted};display:block;">IVA (${b.ivaPct}%)</small><strong style="font-size:1.1rem;">$${iva.toFixed(2)}</strong></div>
                        <div><small style="color:${blkMuted};display:block;">Propina (${b.propinaPct}%)</small><strong style="font-size:1.1rem;">$${propina.toFixed(2)}</strong></div>
                        <div><small style="color:${blkMuted};display:block;">Total Cuenta</small><strong style="font-size:1.3rem; color:${blkAccent};">$${total.toFixed(2)} MXN</strong></div>
                        <div><small style="color:${blkMuted};display:block;">Utilidad Neta</small><strong style="font-size:1.1rem; color:#BA9800;">+$${ganancia.toFixed(2)}</strong></div>
                        <div><button type="button" data-st-click="dish-reset" data-a="${b.id}" style="background:${primary}; color:#fff; border:none; padding:0.55rem 0.9rem; border-radius:8px; font-weight:700; cursor:pointer; width:100%;">Limpiar Cuenta</button></div>
                    </div>
                </div>
            </section>
        `;
    }

    if (b.type === 'inventory-pos') {
        const prods = b.products || [];
        const totalPzs = prods.reduce((s, p) => s + Number(p.stock || 0), 0);
        const ingresos = prods.reduce((s, p) => s + Number(p.vendidos || 0) * Number(p.precio || 0), 0);
        const ganancia = prods.reduce((s, p) => s + Number(p.vendidos || 0) * (Number(p.precio || 0) - Number(p.costo || 0)), 0);

        const rows = prods.map((p, idx) => `
            <tr style="border-bottom:1px solid rgba(150,186,0,0.18);">
                <td style="padding:0.65rem;"><strong>${escHtml(p.sku)}</strong></td>
                <td style="padding:0.65rem;">${escHtml(p.nombre)}</td>
                <td style="padding:0.65rem;">$${Number(p.costo).toFixed(2)}</td>
                <td style="padding:0.65rem;"><strong>$${Number(p.precio).toFixed(2)}</strong></td>
                <td style="padding:0.65rem;"><span style="padding:0.2rem 0.55rem; border-radius:6px; font-size:0.78rem; font-weight:700; background:${p.stock <= 5 ? 'rgba(248,113,113,0.2)' : 'rgba(150,186,0,0.2)'}; color:${p.stock <= 5 ? '#f87171' : blkAccent};">${p.stock} pzs</span></td>
                <td style="padding:0.65rem; display:flex; gap:0.35rem; flex-wrap:wrap;">
                    <button type="button" data-st-click="inv-act" data-a="${b.id}" data-b="${idx}" data-c="in" style="background:#334155;color:#fff;border:none;padding:0.3rem 0.55rem;border-radius:6px;font-size:0.75rem;font-weight:700;cursor:pointer;">+1</button>
                    <button type="button" data-st-click="inv-act" data-a="${b.id}" data-b="${idx}" data-c="out" style="background:#BA9800;color:#130e20;border:none;padding:0.3rem 0.55rem;border-radius:6px;font-size:0.75rem;font-weight:700;cursor:pointer;">-1</button>
                    <button type="button" data-st-click="inv-act" data-a="${b.id}" data-b="${idx}" data-c="sell" style="background:${blkAccent};color:#130e20;border:none;padding:0.3rem 0.65rem;border-radius:6px;font-size:0.75rem;font-weight:800;cursor:pointer;">Vender</button>
                </td>
            </tr>
        `).join('');

        return `
            <section class="${animClass}" style="position:relative; overflow:hidden; background:${blkBg}; color:${blkText}; padding:${pad};">
                ${capaImg}
                ${capaFormas}
                <div style="position:relative; z-index:3; max-width:${mw}; margin:0 auto;">
                    <h2 style="text-align:center; font-size:1.55rem; margin-bottom:1.1rem; color:${blkText};">${escHtml(b.heading)}</h2>
                    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(150px, 1fr)); gap:0.75rem; margin-bottom:1rem;">
                        <div style="background:${esClaro ? (proyecto.lightCard || '#fff') : '#1e293b'}; border:1px solid rgba(150,186,0,0.28); border-radius:${rad}; padding:0.85rem;"><small style="color:${blkMuted};display:block;">Piezas en Bodega</small><strong style="font-size:1.25rem;">${totalPzs} pzs</strong></div>
                        <div style="background:${esClaro ? (proyecto.lightCard || '#fff') : '#1e293b'}; border:1px solid rgba(150,186,0,0.28); border-radius:${rad}; padding:0.85rem;"><small style="color:${blkMuted};display:block;">Ingresos Ventas</small><strong style="font-size:1.25rem; color:${blkAccent};">$${ingresos.toFixed(2)}</strong></div>
                        <div style="background:${esClaro ? (proyecto.lightCard || '#fff') : '#1e293b'}; border:1px solid rgba(150,186,0,0.28); border-radius:${rad}; padding:0.85rem;"><small style="color:${blkMuted};display:block;">Ganancia Neta</small><strong style="font-size:1.25rem; color:#BA9800;">+$${ganancia.toFixed(2)}</strong></div>
                    </div>
                    <div style="overflow-x:auto; background:${esClaro ? (proyecto.lightCard || '#fff') : '#161124'}; border:1px solid rgba(150,186,0,0.28); border-radius:${rad};">
                        <table style="width:100%; border-collapse:collapse; text-align:left; font-size:0.85rem;">
                            <thead><tr style="border-bottom:1px solid rgba(150,186,0,0.3); color:${blkMuted};"><th style="padding:0.65rem;">SKU</th><th style="padding:0.65rem;">Producto</th><th style="padding:0.65rem;">Costo</th><th style="padding:0.65rem;">Precio</th><th style="padding:0.65rem;">Stock</th><th style="padding:0.65rem;">Acciones</th></tr></thead>
                            <tbody>${rows}</tbody>
                        </table>
                    </div>
                </div>
            </section>
        `;
    }

    if (b.type === 'checklist-table') {
        const cols = Array.isArray(b.columns) && b.columns.length ? b.columns : crearColumnasChecklist(6);
        const rows = Array.isArray(b.rows) ? b.rows : [];
        const q = (checklistFiltros[b.id] || '').trim().toLowerCase();

        let totalChecks = 0;
        let checkedCount = 0;
        rows.forEach(r => {
            cols.forEach((c, ci) => {
                if (c.type === 'check') {
                    totalChecks++;
                    if (r.cells?.[ci]) checkedCount++;
                }
            });
        });
        const pct = totalChecks ? Math.round((checkedCount / totalChecks) * 100) : 0;

        const thHtml = cols.map((c, ci) => `<th style="background:${ci === 0 ? cardSurface : cardSoftBg}; color:${blkText}; font-weight:700; text-align:${c.type === 'check' ? 'center' : 'left'};">${escHtml(c.name)}</th>`).join('');
        const bodyRows = rows.map((r, ri) => {
            const firstTxt = String(r.cells?.[0] ?? '').toLowerCase();
            if (q && !firstTxt.includes(q)) return '';
            const tds = cols.map((c, ci) => {
                const val = r.cells?.[ci];
                const bgCell = ci === 0 ? cardSurface : 'transparent';
                if (c.type === 'check') {
                    return `<td style="background:${bgCell}; text-align:center;"><input type="checkbox" ${val ? 'checked' : ''} data-st-change="chk-cell" data-a="${b.id}" data-b="${ri}" data-c="${ci}" style="width:16px;height:16px;accent-color:${blkAccent};cursor:pointer;"></td>`;
                }
                if (c.type === 'status') {
                    const stOpts = ['Pendiente', 'En proceso', 'Listo', 'Bloqueado'].map(o => `<option value="${o}" ${val === o ? 'selected' : ''}>${o}</option>`).join('');
                    return `<td style="background:${bgCell};"><select data-st-change="chk-cell" data-a="${b.id}" data-b="${ri}" data-c="${ci}" style="padding:0.22rem 0.4rem;border-radius:6px;border:1px solid rgba(150,186,0,0.3);background:${cardSoftBg};color:${blkText};font-size:0.78rem;">${stOpts}</select></td>`;
                }
                const inpType = c.type === 'number' ? 'number' : 'text';
                return `<td style="background:${bgCell};"><input type="${inpType}" value="${escHtml(val ?? '')}" data-st-input="chk-cell" data-a="${b.id}" data-b="${ri}" data-c="${ci}" style="width:${ci === 0 ? '185px' : '90px'};padding:0.24rem 0.42rem;border-radius:6px;border:1px solid rgba(150,186,0,0.22);background:${cardSoftBg};color:${blkText};font-size:0.79rem;"></td>`;
            }).join('');
            return `<tr>${tds}</tr>`;
        }).join('');

        return `
            <section class="${animClass}" style="position:relative; overflow:hidden; background:${blkBg}; color:${blkText}; ${minHStyle} padding:${pad};">
                ${capaImg}${capaFormas}
                <div style="position:relative; z-index:3; max-width:${mw}; margin:0 auto;">
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:0.8rem; flex-wrap:wrap; margin-bottom:0.85rem;">
                        <div>
                            <h2 style="font-size:1.45rem; color:${blkText}; margin:0;">${escHtml(b.heading)}</h2>
                            <small style="color:${blkMuted};">${cols.length} columnas • ${rows.length} filas • Guardado automático local</small>
                        </div>
                        <div style="display:flex; align-items:center; gap:0.5rem; flex-wrap:wrap;">
                            <input type="text" placeholder="Buscar fila..." value="${escHtml(checklistFiltros[b.id] || '')}" data-st-input="chk-search" data-a="${b.id}" style="padding:0.4rem 0.65rem; border-radius:8px; border:1px solid rgba(150,186,0,0.35); background:${cardSurface}; color:${blkText}; font-size:0.8rem; width:170px;">
                            <button type="button" data-st-click="chk-csv" data-a="${b.id}" style="padding:0.42rem 0.8rem; border-radius:8px; border:none; background:${blkAccent}; color:#130e20; font-weight:700; font-size:0.78rem; cursor:pointer; display:inline-flex; align-items:center; gap:0.35rem;">${renderIconoSvg('download', 14)} Exportar CSV</button>
                        </div>
                    </div>
                    <div style="background:${cardSurface}; border:1px solid rgba(150,186,0,0.25); border-radius:8px; padding:0.55rem 0.75rem; margin-bottom:0.85rem;">
                        <div style="display:flex; justify-content:space-between; font-size:0.78rem; margin-bottom:0.3rem;">
                            <span style="color:${blkMuted};">Progreso de checkboxes (${checkedCount} de ${totalChecks})</span>
                            <strong style="color:${blkAccent};">${pct}%</strong>
                        </div>
                        <div style="height:8px; border-radius:999px; background:${cardSoftBg}; overflow:hidden;">
                            <div style="width:${pct}%; height:100%; background:${blkAccent}; transition:width 0.25s ease;"></div>
                        </div>
                    </div>
                    <div class="st-chk-scroll" style="background:${cardSoftBg};">
                        <table class="st-chk-table">
                            <thead><tr>${thHtml}</tr></thead>
                            <tbody>${bodyRows || `<tr><td colspan="${cols.length}" style="padding:1rem; text-align:center; color:${blkMuted};">No hay filas que coincidan con la búsqueda.</td></tr>`}</tbody>
                        </table>
                    </div>
                </div>
            </section>
        `;
    }

    if (b.type === 'whatsapp-quote') {
        const servicios = String(b.servicesText || '').split('\n').map(s => s.trim()).filter(Boolean);
        const servOpts = servicios.map(s => `<option value="${escHtml(s)}">${escHtml(s)}</option>`).join('');
        const btnInner = renderContenidoBoton(b.buttonText || 'Enviar por WhatsApp', b.btnIcon || 'whatsapp', b.btnIconPos || 'left', 17);
        return `
            <section class="${animClass}" style="position:relative; overflow:hidden; background:${blkBg}; color:${blkText}; ${minHStyle} padding:${pad};">
                ${capaImg}${capaFormas}
                <div style="position:relative; z-index:3; max-width:640px; margin:0 auto; background:${cardSurface}; border:1.5px solid ${blkAccent}; border-radius:${rad}; padding:1.5rem;">
                    <h2 style="font-size:1.45rem; color:${blkText}; margin-bottom:0.35rem; text-align:center;">${escHtml(b.heading)}</h2>
                    <p style="font-size:0.88rem; color:${blkMuted}; text-align:center; margin-bottom:1.1rem;">${escHtml(b.subtitle || '')}</p>
                    <div data-wa-form="${b.id}" style="display:grid; gap:0.75rem;">
                        <div>
                            <label style="display:block; font-size:0.78rem; color:${blkMuted}; margin-bottom:0.25rem;">Tu Nombre</label>
                            <input type="text" data-wa-f="nombre" placeholder="Ej. Ana López" style="width:100%; padding:0.55rem 0.75rem; border-radius:8px; border:1px solid rgba(150,186,0,0.3); background:${cardSoftBg}; color:${blkText};">
                        </div>
                        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); gap:0.65rem;">
                            <div>
                                <label style="display:block; font-size:0.78rem; color:${blkMuted}; margin-bottom:0.25rem;">Servicio / Producto</label>
                                <select data-wa-f="servicio" style="width:100%; padding:0.55rem 0.7rem; border-radius:8px; border:1px solid rgba(150,186,0,0.3); background:${cardSoftBg}; color:${blkText};">${servOpts}</select>
                            </div>
                            <div>
                                <label style="display:block; font-size:0.78rem; color:${blkMuted}; margin-bottom:0.25rem;">Presupuesto / Cantidad</label>
                                <input type="text" data-wa-f="presupuesto" placeholder="Ej. $5,000 o 10 piezas" style="width:100%; padding:0.55rem 0.75rem; border-radius:8px; border:1px solid rgba(150,186,0,0.3); background:${cardSoftBg}; color:${blkText};">
                            </div>
                        </div>
                        <div>
                            <label style="display:block; font-size:0.78rem; color:${blkMuted}; margin-bottom:0.25rem;">Detalles o Notas</label>
                            <textarea rows="2" data-wa-f="notas" placeholder="Cuéntanos brevemente lo que necesitas..." style="width:100%; padding:0.55rem 0.75rem; border-radius:8px; border:1px solid rgba(150,186,0,0.3); background:${cardSoftBg}; color:${blkText}; font-family:inherit;"></textarea>
                        </div>
                        <button type="button" data-st-click="send-wa-quote" data-a="${b.id}" style="${estiloBotonBloque(b)} width:100%;">${btnInner}</button>
                    </div>
                </div>
            </section>
        `;
    }

    if (b.type === 'pricing-table') {
        const plans = Array.isArray(b.plans) ? b.plans : [];
        const cardsHtml = plans.map((pl, idx) => {
            const feats = String(pl.featuresText || '').split('\n').map(x => x.trim()).filter(Boolean);
            const featsHtml = feats.map(f => `<li style="display:flex; align-items:flex-start; gap:0.45rem; font-size:0.86rem; color:${blkMuted}; margin-bottom:0.45rem;"><span style="color:${blkAccent}; margin-top:2px;">${renderIconoSvg('check', 15)}</span><span>${escHtml(f)}</span></li>`).join('');
            const borderSt = pl.featured ? `border:2px solid ${blkAccent}; box-shadow:0 12px 30px rgba(0,0,0,0.28);` : `border:1px solid rgba(150,186,0,0.22);`;
            const selCls = esObjetoSeleccionado(b.id, 'plan', idx) ? ' st-obj-selected' : '';
            const mh = pl.cardMinH ? `min-height:${Number(pl.cardMinH)}px;` : '';
            const tf = (pl.offsetX || pl.offsetY) ? `transform:translate3d(${Number(pl.offsetX || 0)}px, ${Number(pl.offsetY || 0)}px, 0);` : (pl.featured ? 'transform:translateY(-4px);' : '');
            return `
                <div class="st-selectable-card${selCls}" data-st-down="drag-card-box" data-st-click="select-obj" data-a="${b.id}" data-b="plan" data-c="${idx}" title="Arrastra para mover • Clic para editar • Tiradores verdes para cambiar tamaño" style="background:${cardSurface}; ${borderSt} border-radius:${rad}; padding:1.35rem; display:flex; flex-direction:column; position:relative; ${mh} ${tf}">
                    ${pl.badge ? `<span style="align-self:flex-start; background:${blkAccent}; color:#130e20; font-size:0.7rem; font-weight:800; text-transform:uppercase; padding:0.22rem 0.55rem; border-radius:999px; margin-bottom:0.55rem;">${escHtml(pl.badge)}</span>` : ''}
                    <h3 style="font-size:1.15rem; color:${blkText}; margin-bottom:0.35rem;">${escHtml(pl.title)}</h3>
                    <div style="margin-bottom:1rem;">
                        <strong style="font-size:1.9rem; color:${blkAccent};">${escHtml(pl.price)}</strong>
                        <span style="font-size:0.8rem; color:${blkMuted};">${escHtml(pl.period || '')}</span>
                    </div>
                    <ul style="list-style:none; padding:0; margin:0 0 1.2rem; flex:1;">${featsHtml}</ul>
                    <a href="${escHtml(pl.btnHref || '#contacto')}" data-st-prevent="1" style="${estiloBotonBloque(b)} width:100%; background:${pl.featured ? blkAccent : (b.btnBg || primary)}; color:${pl.featured ? '#130e20' : (b.btnTextColor || '#ffffff')};">${escHtml(pl.btnText || 'Elegir Plan')}</a>
                    <span class="st-handle st-handle-e" title="Más ancho / angosto" data-st-down="resize-card-box" data-a="${b.id}" data-b="plan" data-c="${idx}" data-d="e"></span>
                    <span class="st-handle st-handle-se" title="Cambiar tamaño del plan" data-st-down="resize-card-box" data-a="${b.id}" data-b="plan" data-c="${idx}" data-d="se"></span>
                </div>
            `;
        }).join('');
        return `
            <section class="${animClass}" style="position:relative; overflow:hidden; background:${blkBg}; color:${blkText}; ${minHStyle} padding:${pad};">
                ${capaImg}${capaFormas}
                <div style="position:relative; z-index:3; max-width:${mw}; margin:0 auto;">
                    <h2 data-st-click="select-field" data-a="${b.id}" data-b="heading" title="Clic para editar este título" style="text-align:center; font-size:1.6rem; color:${blkText}; margin-bottom:0.4rem; cursor:pointer;">${escHtml(b.heading)}</h2>
                    ${b.subtitle ? `<p style="text-align:center; color:${blkMuted}; font-size:0.92rem; max-width:560px; margin:0 auto 1.6rem;">${escHtml(b.subtitle)}</p>` : ''}
                    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(${csize}, 1fr)); gap:1.1rem; align-items:stretch;">
                        ${cardsHtml}
                    </div>
                </div>
            </section>
        `;
    }

    if (b.type === 'faq-accordion') {
        const items = Array.isArray(b.items) ? b.items : [];
        const itemsHtml = items.map((it, idx) => {
            const key = `${b.id}:${idx}`;
            const open = faqAbiertos[key] !== undefined ? faqAbiertos[key] : (idx === 0);
            const selCls = esObjetoSeleccionado(b.id, 'faq', idx) ? ' st-obj-selected' : '';
            const tf = (it.offsetX || it.offsetY) ? `transform:translate3d(${Number(it.offsetX || 0)}px, ${Number(it.offsetY || 0)}px, 0);` : '';
            return `
                <div class="st-faq-item st-selectable-card ${open ? 'is-open' : ''}${selCls}" data-st-down="drag-card-box" data-st-click="select-obj" data-a="${b.id}" data-b="faq" data-c="${idx}" title="Arrastra para mover • Clic para editar esta pregunta" style="background:${cardSurface}; border:1px solid ${open ? blkAccent : 'rgba(150,186,0,0.22)'}; ${tf}">
                    <button type="button" class="st-faq-q" data-st-click="toggle-faq" data-a="${b.id}" data-b="${idx}" aria-expanded="${open ? 'true' : 'false'}" style="color:${blkText};">
                        <span>${escHtml(it.q)}</span>
                        <span class="st-faq-arrow" style="color:${blkAccent};">${renderIconoSvg('chevron-down', 18)}</span>
                    </button>
                    <div class="st-faq-a" style="color:${blkMuted};">${escHtml(it.a)}</div>
                </div>
            `;
        }).join('');
        return `
            <section class="${animClass}" style="position:relative; overflow:hidden; background:${blkBg}; color:${blkText}; ${minHStyle} padding:${pad};">
                ${capaImg}${capaFormas}
                <div style="position:relative; z-index:3; max-width:760px; margin:0 auto;">
                    <h2 data-st-click="select-field" data-a="${b.id}" data-b="heading" title="Clic para editar este título" style="text-align:center; font-size:1.55rem; color:${blkText}; margin-bottom:1.3rem; cursor:pointer;">${escHtml(b.heading)}</h2>
                    ${itemsHtml}
                </div>
            </section>
        `;
    }

    if (b.type === 'image-carousel') {
        const slides = (Array.isArray(b.slides) && b.slides.length ? b.slides : [{ image: '', title: 'Slide 1', subtitle: '' }])
            .map(s => ({ ...s, image: resolverMediaUrl(s.image) }));
        const curIdx = ((carouselIndices[b.id] || 0) % slides.length + slides.length) % slides.length;
        const prevIdx = (curIdx - 1 + slides.length) % slides.length;
        const nextIdx = (curIdx + 1) % slides.length;
        const sl = slides[curIdx];
        const prevSl = slides[prevIdx];
        const nextSl = slides[nextIdx];
        const estiloGal = b.carouselStyle || 'classic';
        const animarAhora = carouselAnimandoId === b.id;
        const transCls = animarAhora ? claseTransicionCarrusel(b.transition || 'slide', carouselDirs[b.id] || 1) : '';
        const carH = Number(b.carouselHeight || 340);
        const carW = Number(b.carouselWidthPct || 100);
        const selCls = esObjetoSeleccionado(b.id, 'slide', curIdx) ? ' st-obj-selected' : '';
        const dotsHtml = slides.map((_, idx) => `<button type="button" data-st-click="car-dot" data-a="${b.id}" data-b="${idx}" aria-label="Slide ${idx + 1}" style="width:${idx === curIdx ? '24px' : '9px'}; height:9px; border-radius:999px; border:none; background:${idx === curIdx ? blkAccent : 'rgba(255,255,255,0.45)'}; cursor:pointer; transition:all 0.2s ease;"></button>`).join('');
        const navArrows = `<button type="button" data-st-click="car-nav" data-a="${b.id}" data-b="-1" aria-label="Anterior" style="position:absolute; left:12px; top:50%; transform:translateY(-50%); z-index:4; width:38px; height:38px; border-radius:50%; border:1px solid rgba(255,255,255,0.35); background:rgba(17,12,29,0.72); color:#fff; cursor:pointer; font-size:1rem; font-weight:800;">‹</button><button type="button" data-st-click="car-nav" data-a="${b.id}" data-b="1" aria-label="Siguiente" style="position:absolute; right:12px; top:50%; transform:translateY(-50%); z-index:4; width:38px; height:38px; border-radius:50%; border:1px solid rgba(255,255,255,0.35); background:rgba(17,12,29,0.72); color:#fff; cursor:pointer; font-size:1rem; font-weight:800;">›</button>`;
        const dotsBar = `<div style="position:absolute; left:50%; bottom:12px; transform:translateX(-50%); z-index:4; display:flex; gap:0.4rem;">${dotsHtml}</div>`;

        let innerGalHtml = '';
        if (estiloGal === 'peek') {
            innerGalHtml = `
                <div class="car-peek-track" style="height:${carH}px;">
                    <div class="car-peek-card is-side" data-st-click="car-nav" data-a="${b.id}" data-b="-1" style="background:#1c162b;">
                        ${prevSl.image ? `<img src="${escHtml(prevSl.image)}" alt="" style="width:100%;height:100%;object-fit:cover;display:block;">` : ''}
                    </div>
                    <div class="car-peek-card is-active ${transCls}" style="background:#1c162b;">
                        ${sl.image ? `<img src="${escHtml(sl.image)}" alt="${escHtml(sl.title || '')}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;">` : ''}
                        <div style="position:absolute;inset:0;background:linear-gradient(to top, rgba(10,6,18,0.85) 0%, transparent 65%);"></div>
                        <div style="position:absolute;inset:auto 0 0 0;padding:1.1rem 1.3rem;color:#fff;z-index:2;">
                            <h3 style="font-size:1.18rem;margin:0 0 0.2rem;">${escHtml(sl.title || '')}</h3>
                            <p style="font-size:0.84rem;color:#e2dcf2;margin:0;">${escHtml(sl.subtitle || '')}</p>
                        </div>
                    </div>
                    <div class="car-peek-card is-side" data-st-click="car-nav" data-a="${b.id}" data-b="1" style="background:#1c162b;">
                        ${nextSl.image ? `<img src="${escHtml(nextSl.image)}" alt="" style="width:100%;height:100%;object-fit:cover;display:block;">` : ''}
                    </div>
                </div>
                ${navArrows}${dotsBar}
            `;
        } else if (estiloGal === 'split-parts') {
            innerGalHtml = `
                <div style="position:absolute; inset:0; border-radius:${rad}; overflow:hidden;">
                    ${renderMosaicoSplitHtml(sl.image, curIdx)}
                    <div style="position:absolute; inset:0; background:linear-gradient(to top, rgba(10,6,18,0.82) 0%, rgba(10,6,18,0.16) 55%, transparent 100%); z-index:1;"></div>
                </div>
                <div class="${transCls}" style="position:relative; z-index:2; padding:1.4rem 3.4rem 2.2rem 1.5rem; width:100%; color:#ffffff;">
                    <h3 style="font-size:1.35rem; margin-bottom:0.3rem;">${escHtml(sl.title || '')}</h3>
                    <p style="font-size:0.9rem; color:#e2dcf2; max-width:560px; margin:0;">${escHtml(sl.subtitle || '')}</p>
                </div>
                ${navArrows}${dotsBar}
            `;
        } else if (estiloGal === 'diagonal-blur') {
            const imgL = escHtml(sl.image || '');
            const imgR = escHtml(nextSl.image || sl.image || '');
            innerGalHtml = `
                <div style="position:absolute; inset:0; border-radius:${rad}; overflow:hidden; display:flex; align-items:center; justify-content:center;">
                    ${imgL ? `<div class="car-diag-bg" style="background-image:url('${imgL}');"></div>` : ''}
                    <div class="car-diag-panels">
                        <div class="car-diag-panel is-left" style="${imgL ? `background-image:url('${imgL}');` : 'background:#271D3B;'}"></div>
                        <div class="car-diag-panel is-right" style="${imgR ? `background-image:url('${imgR}');` : 'background:#3C00B9;'}"></div>
                    </div>
                    <div style="position:absolute; inset:auto 0 28px 0; text-align:center; z-index:3; padding:0 3.2rem; color:#fff; text-shadow:0 2px 12px rgba(0,0,0,0.75);">
                        <h3 style="font-size:1.25rem; margin:0 0 0.2rem;">${escHtml(sl.title || '')}</h3>
                        <p style="font-size:0.84rem; color:#f1effa; margin:0;">${escHtml(sl.subtitle || '')}</p>
                    </div>
                </div>
                ${navArrows}${dotsBar}
            `;
        } else if (estiloGal === 'thumbs-side') {
            const thumbsHtml = slides.map((s, idx) => `
                <button type="button" class="car-thumb-btn ${idx === curIdx ? 'is-active' : ''}" data-st-click="car-dot" data-a="${b.id}" data-b="${idx}" style="${idx === curIdx ? `border-color:${blkAccent};` : ''}">
                    ${s.image ? `<img src="${escHtml(s.image)}" alt="">` : ''}
                    <span class="car-thumb-lbl">${escHtml(s.title || `Slide ${idx + 1}`)}</span>
                </button>
            `).join('');
            innerGalHtml = `
                <div class="car-thumbs-layout" style="height:${carH}px; padding:6px;">
                    <div class="car-thumbs-main">
                        ${sl.image ? `<img class="${transCls}" src="${escHtml(sl.image)}" alt="${escHtml(sl.title || '')}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;">` : ''}
                        <div style="position:absolute;inset:0;background:linear-gradient(to top, rgba(10,6,18,0.86) 0%, rgba(10,6,18,0.18) 60%, transparent 100%);"></div>
                        <div class="${transCls}" style="position:relative;z-index:2;padding:1.2rem 2.8rem 1.2rem 1.3rem;width:100%;color:#fff;">
                            <h3 style="font-size:1.28rem;margin-bottom:0.25rem;">${escHtml(sl.title || '')}</h3>
                            <p style="font-size:0.86rem;color:#e2dcf2;max-width:480px;margin:0;">${escHtml(sl.subtitle || '')}</p>
                        </div>
                        ${navArrows}
                    </div>
                    <div class="car-thumbs-rail">${thumbsHtml}</div>
                </div>
            `;
        } else if (estiloGal === 'coverflow-3d') {
            innerGalHtml = `
                <div class="car-coverflow-stage" style="height:${carH}px;">
                    <div class="car-cf-card is-prev" data-st-click="car-nav" data-a="${b.id}" data-b="-1" style="background:#1c162b;">
                        ${prevSl.image ? `<img src="${escHtml(prevSl.image)}" alt="" style="width:100%;height:100%;object-fit:cover;display:block;">` : ''}
                    </div>
                    <div class="car-cf-card is-center ${transCls}" style="background:#1c162b; border:2px solid ${blkAccent};">
                        ${sl.image ? `<img src="${escHtml(sl.image)}" alt="${escHtml(sl.title || '')}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;">` : ''}
                        <div style="position:absolute;inset:0;background:linear-gradient(to top, rgba(10,6,18,0.86) 0%, transparent 60%);"></div>
                        <div style="position:absolute;inset:auto 0 0 0;padding:1rem 1.2rem;color:#fff;z-index:2;">
                            <h3 style="font-size:1.15rem;margin:0 0 0.2rem;">${escHtml(sl.title || '')}</h3>
                            <p style="font-size:0.82rem;color:#e2dcf2;margin:0;">${escHtml(sl.subtitle || '')}</p>
                        </div>
                    </div>
                    <div class="car-cf-card is-next" data-st-click="car-nav" data-a="${b.id}" data-b="1" style="background:#1c162b;">
                        ${nextSl.image ? `<img src="${escHtml(nextSl.image)}" alt="" style="width:100%;height:100%;object-fit:cover;display:block;">` : ''}
                    </div>
                </div>
                ${navArrows}${dotsBar}
            `;
        } else {
            innerGalHtml = `
                <div style="position:absolute; inset:0; border-radius:${rad}; overflow:hidden;">
                    ${sl.image ? `<img class="${transCls}" src="${escHtml(sl.image)}" alt="${escHtml(sl.title || '')}" style="position:absolute; inset:0; width:100%; height:100%; object-fit:cover;">` : ''}
                    <div style="position:absolute; inset:0; background:linear-gradient(to top, rgba(10,6,18,0.86) 0%, rgba(10,6,18,0.18) 60%, transparent 100%);"></div>
                </div>
                <div class="${transCls}" style="position:relative; z-index:2; padding:1.4rem 3.4rem 2.2rem 1.5rem; width:100%; color:#ffffff;">
                    <h3 style="font-size:1.3rem; margin-bottom:0.3rem;">${escHtml(sl.title || '')}</h3>
                    <p style="font-size:0.9rem; color:#e2dcf2; max-width:560px; margin:0;">${escHtml(sl.subtitle || '')}</p>
                </div>
                ${navArrows}${dotsBar}
            `;
        }

        const tfCar = (b.offsetX || b.offsetY) ? `transform:translate3d(${Number(b.offsetX || 0)}px, ${Number(b.offsetY || 0)}px, 0);` : '';
        return `
            <section class="${animClass}" style="position:relative; overflow:visible; background:${blkBg}; color:${blkText}; ${minHStyle} padding:${pad};">
                ${capaImg}${capaFormas}
                <div style="position:relative; z-index:3; max-width:${mw}; margin:0 auto;">
                    ${b.heading ? `<h2 data-st-click="select-field" data-a="${b.id}" data-b="heading" title="Clic para editar este título" style="text-align:center; font-size:1.55rem; color:${blkText}; margin-bottom:1.2rem; cursor:pointer;">${escHtml(b.heading)}</h2>` : ''}
                    <div class="st-carousel-stage${selCls}" data-st-down="drag-card-box" data-st-click="select-obj" data-a="${b.id}" data-b="slide" data-c="${curIdx}" title="Arrastra para mover • Clic para editar Slide • Tiradores verdes para ajustar tamaño" style="position:relative; width:${carW}%; margin:0 auto; border-radius:${rad}; overflow:visible; background:${cardSurface}; border:1px solid rgba(150,186,0,0.3); min-height:${carH}px; display:flex; align-items:flex-end; ${tfCar}">
                        ${innerGalHtml}
                        <span class="st-handle st-handle-e" title="Más ancho / angosto" data-st-down="resize-carousel" data-a="${b.id}" data-b="e"></span>
                        <span class="st-handle st-handle-se" title="Cambiar tamaño del carrusel" data-st-down="resize-carousel" data-a="${b.id}" data-b="se"></span>
                    </div>
                </div>
            </section>
        `;
    }

    if (b.type === 'booking-agenda') {
        const st = estadoAgendaBloque(b);
        const hoy = new Date();
        const hoyIso = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;
        const primerDia = new Date(st.year, st.month, 1).getDay();
        const diasMes = new Date(st.year, st.month + 1, 0).getDate();
        const bookings = Array.isArray(b.bookings) ? b.bookings : [];
        const slots = String(b.slotsText || '').split(/[\n,]+/).map(s => s.trim()).filter(Boolean);
        const svs = String(b.servicesText || '').split('\n').map(s => s.trim()).filter(Boolean);

        let calCells = '';
        for (let i = 0; i < primerDia; i++) calCells += '<span></span>';
        for (let d = 1; d <= diasMes; d++) {
            const iso = `${st.year}-${String(st.month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            const dow = new Date(st.year, st.month, d).getDay();
            const pasado = iso < hoyIso;
            const bloq = pasado || (b.disableSundays && dow === 0);
            const sel = st.date === iso;
            calCells += `<button type="button" class="st-cal-day ${sel ? 'is-selected' : ''} ${iso === hoyIso ? 'is-today' : ''}" data-st-click="ag-day" data-a="${b.id}" data-b="${iso}" ${bloq ? 'disabled' : ''}>${d}</button>`;
        }

        const ocupados = new Set(bookings.filter(x => x.date === st.date).map(x => x.slot));
        const slotsHtml = slots.map(sl => {
            const occ = ocupados.has(sl);
            const sel = !occ && st.slot === sl;
            return `<button type="button" class="st-slot-btn ${sel ? 'is-selected' : ''}" data-st-click="ag-slot" data-a="${b.id}" data-b="${escHtml(sl)}" ${occ ? 'disabled title="Horario ocupado"' : ''}>${escHtml(sl)}</button>`;
        }).join('');

        const citasHtml = bookings.length
            ? `<div style="margin-top:0.9rem; padding-top:0.75rem; border-top:1px dashed rgba(150,186,0,0.3);">
                <strong style="display:block; font-size:0.78rem; color:${blkAccent}; margin-bottom:0.45rem;">Citas reservadas (${bookings.length})</strong>
                ${bookings.map((bk, idx) => `<div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; font-size:0.78rem; padding:0.35rem 0.55rem; margin-bottom:0.35rem; background:rgba(0,0,0,0.18); border-radius:6px;"><span><strong>${escHtml(bk.date)} ${escHtml(bk.slot)}</strong> — ${escHtml(bk.name)} (${escHtml(bk.service)})</span><button type="button" data-st-click="ag-cancel" data-a="${b.id}" data-b="${idx}" style="background:#dc2626;color:#fff;border:none;border-radius:5px;padding:0.18rem 0.45rem;font-size:0.7rem;cursor:pointer;">Cancelar</button></div>`).join('')}
               </div>`
            : '';

        return `
            <section class="${animClass}" style="position:relative; overflow:visible; background:${blkBg}; color:${blkText}; ${minHStyle} padding:${pad};">
                ${capaImg}${capaFormas}
                <div style="position:relative; z-index:3; max-width:${mw}; margin:0 auto;">
                    <h2 data-st-click="select-field" data-a="${b.id}" data-b="heading" title="Clic para editar este título" style="text-align:center; font-size:1.6rem; color:${blkText}; margin-bottom:0.35rem; cursor:pointer;">${escHtml(b.heading)}</h2>
                    ${b.subtitle ? `<p style="text-align:center; color:${blkMuted}; font-size:0.92rem; max-width:580px; margin:0 auto 1.4rem;">${escHtml(b.subtitle)}</p>` : ''}
                    <div class="st-agenda-grid">
                        <div class="st-agenda-card" style="background:${cardSurface}; border:1px solid ${cardBorder}; border-radius:${rad}; padding:1rem;">
                            <div class="st-cal-head">
                                <button type="button" data-st-click="ag-month" data-a="${b.id}" data-b="-1" style="background:transparent;border:1px solid ${cardBorder};color:${blkText};border-radius:6px;padding:0.25rem 0.6rem;cursor:pointer;font-weight:700;">‹</button>
                                <strong style="font-size:0.92rem; color:${blkText}; text-align:center;">${MESES_ES[st.month]} ${st.year}</strong>
                                <button type="button" data-st-click="ag-month" data-a="${b.id}" data-b="1" style="background:transparent;border:1px solid ${cardBorder};color:${blkText};border-radius:6px;padding:0.25rem 0.6rem;cursor:pointer;font-weight:700;">›</button>
                            </div>
                            <div class="st-cal-weekdays"><span>Do</span><span>Lu</span><span>Ma</span><span>Mi</span><span>Ju</span><span>Vi</span><span>Sá</span></div>
                            <div class="st-cal-days">${calCells}</div>
                            <small style="display:block; margin-top:0.7rem; font-size:0.74rem; color:${blkMuted};">Duración estimada: <strong>${Number(b.durationMin || 45)} min</strong>${b.disableSundays ? ' • Domingos cerrado' : ''}</small>
                        </div>
                        <div class="st-agenda-card" style="background:${cardSurface}; border:1px solid ${cardBorder}; border-radius:${rad}; padding:1rem;">
                            <div style="font-size:0.82rem; font-weight:700; color:${blkAccent}; margin-bottom:0.45rem;">Horarios para ${escHtml(st.date)}</div>
                            <div class="st-slots-grid">${slotsHtml}</div>
                            <div style="display:grid; gap:0.55rem;">
                                <select id="ag-srv-${b.id}" style="padding:0.5rem 0.65rem; border-radius:7px; border:1px solid ${cardBorder}; background:${blkBg}; color:${blkText}; font-size:0.84rem;">
                                    ${svs.map(s => `<option value="${escHtml(s)}">${escHtml(s)}</option>`).join('')}
                                </select>
                                <input id="ag-name-${b.id}" type="text" placeholder="Tu nombre completo" style="padding:0.5rem 0.65rem; border-radius:7px; border:1px solid ${cardBorder}; background:${blkBg}; color:${blkText}; font-size:0.84rem;">
                                <input id="ag-contact-${b.id}" type="text" placeholder="WhatsApp o correo" style="padding:0.5rem 0.65rem; border-radius:7px; border:1px solid ${cardBorder}; background:${blkBg}; color:${blkText}; font-size:0.84rem;">
                                <div style="display:flex; gap:0.5rem; flex-wrap:wrap; margin-top:0.2rem;">
                                    <button type="button" data-st-click="ag-book" data-a="${b.id}" style="${estiloBotonBloque(b)} flex:1 1 130px; cursor:pointer;">Confirmar Cita</button>
                                    ${b.whatsappPhone ? `<button type="button" data-st-click="ag-wa" data-a="${b.id}" style="background:#16a34a; color:#fff; border:none; border-radius:${rad}; padding:0.55rem 0.85rem; font-weight:700; font-size:0.82rem; cursor:pointer; flex:0 1 auto;">WhatsApp</button>` : ''}
                                </div>
                            </div>
                            ${citasHtml}
                        </div>
                    </div>
                </div>
            </section>
        `;
    }

    if (b.type === 'cta') {
        const ctaBtnInner = renderContenidoBoton(b.buttonText, b.btnIcon, b.btnIconPos || 'left', Math.max(15, Number(b.btnSize || 15)));
        const tSize = Number(b.titleSize || 25);
        const sSize = Number(b.subtitleSize || 15);
        const align = b.textAlign || 'center';
        const mAuto = align === 'center' ? 'margin-left:auto; margin-right:auto;' : align === 'right' ? 'margin-left:auto; margin-right:0;' : 'margin-left:0; margin-right:auto;';
        const tfCta = (b.offsetX || b.offsetY) ? `transform:translate3d(${Number(b.offsetX || 0)}px, ${Number(b.offsetY || 0)}px, 0);` : '';
        return `
            <section id="contacto" class="${animClass}" style="position:relative; overflow:visible; background:${blkBg}; color:${blkText}; ${minHStyle} padding:${pad}; text-align:${align};">
                ${capaImgBg}
                <div class="st-fluid-stage" style="max-width:${mw};">
                    ${capaImgFloat}
                    ${capaFormas}
                    <div class="st-selectable-card" data-st-down="drag-card-box" data-a="${b.id}" data-b="tpl" data-c="0" title="Arrastra para mover este recuadro • Clic en texto para editar" style="position:relative; z-index:3; width:100%; margin:0 auto; padding:0.5rem 0.75rem; border-radius:${rad}; ${tfCta}">
                        <h2 class="${esObjetoSeleccionado(b.id, 'field', 'title') ? 'st-obj-selected' : ''}" data-st-click="select-field" data-a="${b.id}" data-b="title" title="Clic para editar el título" style="font-size:clamp(1.2rem, 3.6vw, ${tSize}px); margin-bottom:0.5rem; color:${blkText}; cursor:pointer;">${escHtml(b.title)}</h2>
                        <p class="${esObjetoSeleccionado(b.id, 'field', 'subtitle') ? 'st-obj-selected' : ''}" data-st-click="select-field" data-a="${b.id}" data-b="subtitle" title="Clic para editar el subtítulo" style="font-size:clamp(0.86rem, 2vw, ${sSize}px); color:${blkMuted}; max-width:580px; ${mAuto} margin-bottom:1.25rem; cursor:pointer;">${escHtml(b.subtitle)}</p>
                        <span class="studio-btn-wrap">
                            <a href="${escHtml(b.buttonHref)}" data-st-prevent="1" style="${estiloBotonBloque(b)}">
                                ${ctaBtnInner}
                            </a>
                            <span class="st-handle st-handle-se" title="Cambiar tamaño del botón" data-st-down="resize-btn" data-a="${b.id}"></span>
                        </span>
                        <span class="st-handle st-handle-e" title="Ajustar ancho del contenido" data-st-down="resize-tpl-box" data-a="${b.id}" data-b="e"></span>
                        <span class="st-handle st-handle-se" title="Ajustar tamaño del texto" data-st-down="resize-tpl-box" data-a="${b.id}" data-b="se"></span>
                    </div>
                </div>
            </section>
        `;
    }

    const footFs = Number(b.footerSize || 14);
    const footAlign = b.textAlign || 'center';
    const tfFoot = (b.offsetX || b.offsetY) ? `transform:translate3d(${Number(b.offsetX || 0)}px, ${Number(b.offsetY || 0)}px, 0);` : '';
    return `
        <footer class="${animClass}" style="position:relative; overflow:visible; background:${blkBg}; color:${blkMuted}; text-align:${footAlign}; padding:${pad};">
            ${capaImg}
            <div class="st-selectable-card ${esObjetoSeleccionado(b.id, 'field', 'text') ? 'st-obj-selected' : ''}" data-st-down="drag-card-box" data-st-click="select-field" data-a="${b.id}" data-b="text" title="Arrastra para mover • Clic para editar • Esquina verde para cambiar tamaño" style="position:relative; z-index:3; max-width:${mw}; margin:0 auto; padding:0.35rem 0.6rem; font-size:${footFs}px; border-radius:${rad}; ${tfFoot}">
                ${escHtml(b.text)}
                <span class="st-handle st-handle-se" title="Ajustar tamaño del texto" data-st-down="resize-tpl-box" data-a="${b.id}" data-b="se"></span>
            </div>
        </footer>
    `;
}

function renderCanvas(conAnimacion = false) {
    const frame = document.getElementById('preview-frame');
    if (!frame || !proyecto) return;
    asegurarPaginasProyecto();
    renderBarraPaginas();

    if (proyecto.blocks.length === 0) {
        frame.innerHTML = `<div style="padding:3rem; text-align:center; background:var(--st-card); color:var(--st-muted);">Agrega un bloque desde el panel izquierdo para comenzar a diseñar.</div>`;
        renderInspectorCodigoLateral();
        return;
    }

    frame.innerHTML = proyecto.blocks.map(b => `
        <div class="canvas-block ${b.id === bloqueSeleccionadoId ? 'selected' : ''} ${leerPropVp(b, 'hiddenOnVp', false) ? 'is-vp-hidden' : ''}" data-st-click="select-block" data-a="${b.id}">
            <div class="block-toolbar">
                <button type="button" class="tb-mini" title="Subir bloque" aria-label="Subir bloque" data-st-click="move-block" data-a="${b.id}" data-b="-1">↑</button>
                <button type="button" class="tb-mini" title="Bajar bloque" aria-label="Bajar bloque" data-st-click="move-block" data-a="${b.id}" data-b="1">↓</button>
                <button type="button" class="tb-mini del" title="Eliminar bloque" aria-label="Eliminar bloque" data-st-click="del-block" data-a="${b.id}">Eliminar</button>
            </div>
            ${renderBloqueHTML(b, conAnimacion && b.id === bloqueSeleccionadoId)}
            <div class="resize-handle st-block-resize-h" title="Arrastra arriba o abajo para ajustar la altura del bloque (px)" data-st-down="resize-blk" data-a="${b.id}"><span class="st-resize-badge"></span></div>
        </div>
    `).join('');

    iniciarObservadorScrollStudio(false);
    actualizarScrollMotionStudio();
    iniciarCarruselesPreview();
    carouselAnimandoId = null;
    if (codeInspectorAbierto) {
        renderInspectorCodigoVivo();
    }
    renderInspectorCodigoLateral();
    guardarEstadoHistorial();
}

function alternarInspectorCodigo() {
    codeInspectorAbierto = !codeInspectorAbierto;
    const panel = document.getElementById('code-inspector-panel');
    const btn = document.getElementById('btn-toggle-code');
    if (panel) panel.classList.toggle('hidden', !codeInspectorAbierto);
    if (btn) btn.className = codeInspectorAbierto ? 'st-btn st-btn-lime' : 'st-btn st-btn-primary';
    if (codeInspectorAbierto) {
        renderInspectorCodigoVivo();
        panel?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
}

function cambiarStackCodigoVivo(stack, btn) {
    codeInspectorStack = stack;
    document.querySelectorAll('#code-insp-stacks .code-tab-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    renderInspectorCodigoVivo();
}

function cambiarArchivoCodigoVivo(nombreArchivo) {
    codeInspectorArchivo = nombreArchivo;
    renderInspectorCodigoVivo();
}

function renderInspectorCodigoVivo() {
    if (!proyecto) return;
    const filesBar = document.getElementById('code-insp-files');
    const pre = document.getElementById('code-insp-pre');
    const editWrap = document.getElementById('code-json-edit-wrap');
    const editor = document.getElementById('code-insp-editor');
    const meta = document.getElementById('code-insp-meta');

    if (codeInspectorStack === 'json-edit') {
        if (filesBar) filesBar.innerHTML = '<span style="font-size:0.74rem; color:var(--st-muted);">proyecto.json (Editable en vivo)</span>';
        if (pre) pre.classList.add('hidden');
        if (editWrap) editWrap.classList.remove('hidden');
        const jsonStr = JSON.stringify(proyecto, null, 2);
        if (editor && document.activeElement !== editor) {
            editor.value = jsonStr;
        }
        if (meta) meta.textContent = `proyecto.json • ${jsonStr.split('\n').length} líneas`;
        return;
    }

    if (pre) pre.classList.remove('hidden');
    if (editWrap) editWrap.classList.add('hidden');

    const files = generarArchivosProyecto(codeInspectorStack);
    const nombres = Object.keys(files);
    if (!nombres.includes(codeInspectorArchivo)) {
        codeInspectorArchivo = nombres[0] || '';
    }

    if (filesBar) {
        filesBar.innerHTML = nombres.map(n =>
            `<button type="button" class="code-tab-btn ${n === codeInspectorArchivo ? 'active' : ''}" data-st-click="code-file" data-a="${escHtml(n)}">${escHtml(n)}</button>`
        ).join('');
    }

    const codigo = files[codeInspectorArchivo] || '';
    if (pre) pre.textContent = codigo;

    if (meta) {
        const lineas = codigo.split('\n').length;
        meta.textContent = `${codeInspectorArchivo} • ${lineas} líneas`;
    }
}

function aplicarCambiosJsonVivo() {
    const editor = document.getElementById('code-insp-editor');
    const status = document.getElementById('code-edit-status');
    if (!editor) return;
    try {
        const parsed = JSON.parse(editor.value);
        if (!parsed || !Array.isArray(parsed.blocks)) {
            throw new Error('El JSON debe contener un arreglo "blocks".');
        }
        proyecto = parsed;
        if (!proyecto.blocks.some(b => b.id === bloqueSeleccionadoId)) {
            bloqueSeleccionadoId = proyecto.blocks[0]?.id || null;
        }
        sincronizarControlesGlobales();
        renderCanvas();
        renderInspector();
        if (status) {
            status.style.color = 'var(--st-lime)';
            status.textContent = 'Cambios aplicados al lienzo correctamente (usa Ctrl+Z para deshacer).';
        }
    } catch (err) {
        if (status) {
            status.style.color = 'var(--st-red)';
            status.textContent = 'Error en el JSON: ' + err.message;
        }
    }
}

// Checkpoints locales (mini-Git en localStorage, sin usar memoria de la nube)
function obtenerCheckpointsLocales() {
    try {
        return JSON.parse(localStorage.getItem(KEY_CHECKPOINTS_LOCAL) || '[]');
    } catch (_) {
        return [];
    }
}

function abrirModalCheckpoints() {
    document.getElementById('modal-checkpoints')?.classList.remove('hidden');
    renderListaCheckpoints();
}

function cerrarModalCheckpoints() {
    document.getElementById('modal-checkpoints')?.classList.add('hidden');
}

function guardarCheckpointLocal() {
    if (!proyecto) return;
    const input = document.getElementById('checkpoint-msg');
    const titulo = (input?.value || '').trim() || `Checkpoint ${new Date().toLocaleTimeString('es-MX')}`;
    const lista = obtenerCheckpointsLocales();
    lista.unshift({
        id: 'cp-' + Date.now(),
        titulo,
        fecha: new Date().toLocaleString('es-MX'),
        bloques: proyecto.blocks.length,
        data: JSON.stringify(proyecto)
    });
    if (lista.length > 15) lista.pop();
    try {
        localStorage.setItem(KEY_CHECKPOINTS_LOCAL, JSON.stringify(lista));
    } catch (_) {
        alert('El almacenamiento local del navegador está lleno. Elimina checkpoints antiguos.');
        return;
    }
    if (input) input.value = '';
    renderListaCheckpoints();
}

function restaurarCheckpointLocal(cpId) {
    const lista = obtenerCheckpointsLocales();
    const cp = lista.find(c => c.id === cpId);
    if (!cp) return;
    proyecto = JSON.parse(cp.data);
    bloqueSeleccionadoId = proyecto.blocks?.[0]?.id || null;
    sincronizarControlesGlobales();
    renderCanvas();
    renderInspector();
    cerrarModalCheckpoints();
}

function eliminarCheckpointLocal(cpId) {
    const lista = obtenerCheckpointsLocales().filter(c => c.id !== cpId);
    localStorage.setItem(KEY_CHECKPOINTS_LOCAL, JSON.stringify(lista));
    renderListaCheckpoints();
}

function renderListaCheckpoints() {
    const cont = document.getElementById('lista-checkpoints');
    if (!cont) return;
    const lista = obtenerCheckpointsLocales();
    if (!lista.length) {
        cont.innerHTML = '<p style="font-size:0.84rem; color:var(--st-muted);">Aún no hay checkpoints guardados. Escribe un nombre arriba y guarda tu primera versión local.</p>';
        return;
    }
    cont.innerHTML = lista.map(cp => `
        <div class="checkpoint-item">
            <div>
                <strong>${escHtml(cp.titulo)}</strong>
                <small>${escHtml(cp.fecha)} • ${cp.bloques} bloques</small>
            </div>
            <div style="display:flex; gap:0.4rem;">
                <button type="button" class="st-btn st-btn-lime" style="padding:0.3rem 0.65rem; font-size:0.74rem;" data-st-click="restore-cp" data-a="${cp.id}">Restaurar</button>
                <button type="button" class="st-btn st-btn-danger" style="padding:0.3rem 0.55rem; font-size:0.74rem;" data-st-click="del-cp" data-a="${cp.id}">Eliminar</button>
            </div>
        </div>
    `).join('');
}

async function copiarCodigoVivo() {
    const pre = document.getElementById('code-insp-pre');
    const btn = document.getElementById('btn-copy-code');
    if (!pre) return;
    try {
        await navigator.clipboard.writeText(pre.textContent || '');
        if (btn) {
            const orig = btn.textContent;
            btn.textContent = '¡Copiado!';
            setTimeout(() => { btn.textContent = orig; }, 1600);
        }
    } catch (_) {}
}

function repetirAnimacionBloque() {
    renderCanvas(true);
}

