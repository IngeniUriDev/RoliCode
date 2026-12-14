// Módulo 4: Panel Inspector Derecho, Formas/SVG/3D, Tarjetas Colapsables y Módulos Interactivos
// =========================================================================
// 6. INSPECTOR DERECHO (TAMAÑOS, ANIMACIÓN, IMÁGENES Y TEXTOS)
// =========================================================================

function obtenerBloqueActual() {
    return proyecto?.blocks.find(b => b.id === bloqueSeleccionadoId) || null;
}

function actualizarCampoBloque(campo, valor) {
    const b = obtenerBloqueActual();
    if (!b) return;
    liveCodeContext = 'block';
    escribirPropVp(b, campo, valor);
    renderCanvas();
}

function actualizarEstiloNum(campo, valor, sufijo = 'px') {
    const b = obtenerBloqueActual();
    if (!b) return;
    liveCodeContext = 'block';
    escribirPropVp(b, campo, Number(valor));
    const valEl = document.getElementById('val-' + campo);
    if (valEl) valEl.textContent = `${valor}${sufijo}`;
    renderCanvas();
}

function actualizarCapaImagen(capa) {
    const b = obtenerBloqueActual();
    if (!b) return;
    b.imgLayer = capa;
    if (capa === 'background' && b.imgOpacity > 65) {
        b.imgOpacity = 35;
    } else if (capa === 'front' && b.imgOpacity < 70) {
        b.imgOpacity = 100;
    }
    renderCanvas();
    renderInspector();
}

function actualizarAnimacionBloque(valor) {
    const b = obtenerBloqueActual();
    if (!b) return;
    b.animation = valor;
    const desc = document.getElementById('anim-desc');
    if (desc) desc.textContent = ANIMACIONES_INFO[valor] || '';
    renderCanvas(true);
}

function cambiarPestanaInspector(tab) {
    pestanaInspector = tab;
    renderInspector();
}

function restaurarColoresBloque() {
    const b = obtenerBloqueActual();
    if (!b) return;
    b.customBg = '';
    b.textColor = '';
    b.mutedColor = '';
    b.borderColor = '';
    renderCanvas();
    renderInspector();
}

function actualizarItemBloque(indice, campo, valor) {
    const b = obtenerBloqueActual();
    if (!b || !b.items || !b.items[indice]) return;
    b.items[indice][campo] = campo === 'price' ? (parseFloat(valor) || 0) : valor;
    renderCanvas();
}

function agregarItemAlBloque() {
    const b = obtenerBloqueActual();
    if (!b || !b.items) return;
    if (b.type === 'catalog') {
        b.items.push({ title: 'Nuevo Producto', desc: 'Descripción breve.', price: 299, image: '' });
    } else if (b.type === 'gallery') {
        b.items.push({ title: `Foto ${b.items.length + 1}`, image: '' });
    } else if (b.type === 'gallery-showcase') {
        b.items.push({
            title: `Colección #${b.items.length + 1}`,
            category: 'Especiales',
            count: '12',
            price: '$150',
            desc: 'Descripción breve del platillo o producto.',
            image: '',
            thumbs: ['', '', '']
        });
    } else {
        b.items.push({ title: 'Nuevo Beneficio', desc: 'Descripción breve.', image: '' });
    }
    renderCanvas();
    renderInspector();
}

function eliminarItemDelBloque(indice) {
    const b = obtenerBloqueActual();
    if (!b || !b.items) return;
    b.items.splice(indice, 1);
    renderCanvas();
    renderInspector();
}

function renderControlesAlturaBloqueHtml(b) {
    const cur = String(b.minHeight ?? 'auto').trim();
    const curPxMatch = cur.match(/^(\d+)px$/);
    const curPxNum = curPxMatch ? Number(curPxMatch[1]) : (b.type === 'blank' ? 340 : 480);
    const presets = [
        { val: 'auto', label: 'Auto' },
        { val: '100vh', label: '100vh' },
        { val: '200vh', label: '200vh' },
        { val: '300vh', label: '300vh' },
        { val: '400vh', label: '400vh' }
    ];
    return `
        <div class="field-group" style="padding-bottom:0.55rem; border-bottom:1px dashed var(--st-border);">
            <label>Altura del Bloque (presets para presentaciones largas)</label>
            <div class="height-presets-row">
                ${presets.map(p => `<button type="button" class="height-preset-btn ${cur === p.val ? 'active' : ''}" data-st-click="set-blk-height" data-a="${p.val}">${p.label}</button>`).join('')}
            </div>
            <label style="font-size:0.72rem;">Altura exacta en píxeles (200–5000px) o arrastra el borde inferior:</label>
            <div class="range-row">
                <input type="range" id="range-blk-height-px" min="200" max="5000" step="20" value="${Math.max(200, Math.min(5000, curPxNum))}" data-st-input="blk-height-px">
                <input type="number" id="inp-blk-height-px" min="120" max="5000" step="10" value="${curPxNum}" data-st-input="blk-height-px" style="width:74px; padding:0.28rem 0.4rem; font-size:0.76rem;">
            </div>
        </div>
    `;
}

function renderControlesTamanoYAnimacion(b) {
    const usaCuadros = b.type === 'features' || b.type === 'catalog' || b.type === 'gallery';
    return `
        <div class="item-editor-box" style="margin-bottom:0.9rem;">
            <strong style="display:block; font-size:0.78rem; color:var(--st-lime); margin-bottom:0.55rem;">Tamaño y Diseño del Bloque</strong>
            ${renderControlesAlturaBloqueHtml(b)}
            <div class="field-group">
                <label>Espaciado Vertical Interno (Padding)</label>
                <div class="range-row">
                    <input type="range" id="range-paddingY" min="16" max="140" value="${b.paddingY}" data-st-input="blk-num" data-a="paddingY" data-b="px">
                    <span class="range-val" id="val-paddingY">${b.paddingY}px</span>
                </div>
            </div>
            <div class="field-group">
                <label>Ancho Máximo del Contenido</label>
                <div class="range-row">
                    <input type="range" min="520" max="1200" step="20" value="${b.maxWidth}" data-st-input="blk-num" data-a="maxWidth" data-b="px">
                    <span class="range-val" id="val-maxWidth">${b.maxWidth}px</span>
                </div>
            </div>
            ${usaCuadros ? `
            <div class="field-group">
                <label>Tamaño de cada Cuadro / Tarjeta</label>
                <div class="range-row">
                    <input type="range" min="160" max="360" step="10" value="${b.cardSize}" data-st-input="blk-num" data-a="cardSize" data-b="px">
                    <span class="range-val" id="val-cardSize">${b.cardSize}px</span>
                </div>
            </div>` : ''}
            <div class="field-group" style="margin-bottom:0;">
                <label>Esquinas Redondeadas</label>
                <div class="range-row">
                    <input type="range" min="0" max="24" value="${b.radius}" data-st-input="blk-num" data-a="radius" data-b="px">
                    <span class="range-val" id="val-radius">${b.radius}px</span>
                </div>
            </div>
        </div>

        <div class="item-editor-box" style="margin-bottom:0.9rem;">
            <strong style="display:block; font-size:0.78rem; color:var(--st-lime); margin-bottom:0.45rem;">Animación del Bloque (Librería Integrada)</strong>
            <div class="field-group" style="margin-bottom:0.45rem;">
                <select data-st-change="blk-anim">
                    <option value="none" ${b.animation === 'none' ? 'selected' : ''}>Sin animación</option>
                    <option value="fade-up" ${b.animation === 'fade-up' ? 'selected' : ''}>Aparecer subiendo (Fade Up)</option>
                    <option value="zoom-in" ${b.animation === 'zoom-in' ? 'selected' : ''}>Acercamiento suave (Zoom In)</option>
                    <option value="slide-left" ${b.animation === 'slide-left' ? 'selected' : ''}>Entrada lateral (Slide Left)</option>
                    <option value="float" ${b.animation === 'float' ? 'selected' : ''}>Flotado continuo (Float)</option>
                    <option value="pulse" ${b.animation === 'pulse' ? 'selected' : ''}>Latido suave (Pulse)</option>
                </select>
            </div>
            <small id="anim-desc" style="display:block; font-size:0.73rem; color:var(--st-gold); line-height:1.38; margin-bottom:0.5rem;">
                ${ANIMACIONES_INFO[b.animation] || ''}
            </small>
            <button type="button" class="st-btn st-btn-outline" style="width:100%; justify-content:center; padding:0.35rem;" data-st-click="replay-anim">
                Probar Animación
            </button>
        </div>

        <div class="item-editor-box ${esObjetoSeleccionado(b.id, 'capa-img', 0) ? 'is-focused-obj' : ''}" style="margin-bottom:0.9rem;">
            <strong style="display:block; font-size:0.78rem; color:var(--st-lime); margin-bottom:0.45rem;">Imagen del Contenedor (Capa, Posición y Tamaño)</strong>
            <div class="img-upload-box" style="margin-bottom:0.55rem;">
                ${b.image ? `<img src="${escHtml(resolverMediaUrl(b.image))}" alt="Vista previa">` : '<small style="color:var(--st-muted);display:block;margin-bottom:0.45rem;">Sube una imagen o pégala con Ctrl+V</small>'}
                <div class="img-upload-actions">
                    <label class="st-btn st-btn-outline" style="padding:0.28rem 0.65rem; font-size:0.74rem; margin:0; cursor:pointer;">
                        Elegir Imagen
                        <input type="file" accept="image/webp,image/png,image/jpeg,image/svg+xml,image/avif,image/*" style="display:none;" data-st-change="upload-blk-img">
                    </label>
                    <button type="button" class="st-btn st-btn-outline" style="padding:0.28rem 0.6rem; font-size:0.74rem;" data-st-click="pick-media" data-a="blk-img" data-b="0">Biblioteca</button>
                    ${b.image ? `<button type="button" class="st-btn st-btn-danger" style="padding:0.28rem 0.6rem; font-size:0.74rem;" data-st-click="clear-blk-img">Quitar</button>` : ''}
                </div>
            </div>
            ${b.image ? `
            <div class="field-group">
                <label>Ubicación de Capa</label>
                <select data-st-change="img-layer">
                    <option value="front" ${b.imgLayer === 'front' ? 'selected' : ''}>Al frente (encima del contenido)</option>
                    <option value="behind" ${b.imgLayer === 'behind' ? 'selected' : ''}>Detrás del texto (posición libre)</option>
                    <option value="background" ${b.imgLayer === 'background' ? 'selected' : ''}>De fondo completo (rellena el bloque)</option>
                </select>
            </div>
            <div class="field-group">
                <label>Posición Horizontal X</label>
                <div class="range-row">
                    <input type="range" id="range-imgX" min="-40" max="160" value="${Number(b.imgX ?? 50)}" data-st-input="blk-num" data-a="imgX" data-b="%">
                    <span class="range-val" id="val-imgX">${Number(b.imgX ?? 50)}%</span>
                </div>
            </div>
            <div class="field-group">
                <label>Posición Vertical Y</label>
                <div class="range-row">
                    <input type="range" id="range-imgY" min="-40" max="160" value="${Number(b.imgY ?? 50)}" data-st-input="blk-num" data-a="imgY" data-b="%">
                    <span class="range-val" id="val-imgY">${Number(b.imgY ?? 50)}%</span>
                </div>
            </div>
            ${b.imgLayer !== 'background' ? `
            <div class="field-group">
                <label>Tamaño de la Imagen</label>
                <div class="range-row">
                    <input type="range" min="10" max="180" value="${Number(b.imgScale ?? 45)}" data-st-input="blk-num" data-a="imgScale" data-b="%">
                    <span class="range-val" id="val-imgScale">${Number(b.imgScale ?? 45)}%</span>
                </div>
            </div>` : `
            <div class="field-group">
                <label>Zoom / Tamaño del Fondo</label>
                <div class="range-row">
                    <input type="range" min="50" max="220" value="${Number(b.imgZoom ?? 100)}" data-st-input="blk-num" data-a="imgZoom" data-b="%">
                    <span class="range-val" id="val-imgZoom">${Number(b.imgZoom ?? 100)}%</span>
                </div>
            </div>`}
            <div class="field-group">
                <label>Opacidad / Transparencia</label>
                <div class="range-row">
                    <input type="range" min="5" max="100" value="${Number(b.imgOpacity ?? 100)}" data-st-input="blk-num" data-a="imgOpacity" data-b="%">
                    <span class="range-val" id="val-imgOpacity">${Number(b.imgOpacity ?? 100)}%</span>
                </div>
            </div>
            <div class="field-group" style="margin-bottom:0;">
                <label>Oscurecer Imagen (contraste para texto)</label>
                <div class="range-row">
                    <input type="range" min="0" max="85" step="5" value="${Number(b.imgDarken ?? 0)}" data-st-input="blk-num" data-a="imgDarken" data-b="%">
                    <span class="range-val" id="val-imgDarken">${Number(b.imgDarken ?? 0)}%</span>
                </div>
            </div>
            ${renderControlesScrollRevealHtml(b.imgReveal, b.imgDelay, 'blk-img-reveal', 'blk-img-delay')}` : ''}
        </div>
    `;
}

function actualizarBoxTexto(indice, campo, valor) {
    const b = obtenerBloqueActual();
    if (!b || !b.boxes || !b.boxes[indice]) return;
    const esNum = campo === 'offsetX' || campo === 'offsetY' || campo === 'delay';
    b.boxes[indice][campo] = esNum ? Number(valor) : valor;
    if (campo === 'offsetX' || campo === 'offsetY') {
        const lbl = document.getElementById(`val-box${campo === 'offsetX' ? 'X' : 'Y'}-${indice}`);
        if (lbl) lbl.textContent = `${valor}px`;
    }
    renderCanvas();
    if (campo === 'noBox' || campo === 'reveal') renderInspector();
}

function resetearPosicionBoxTexto(indice) {
    const b = obtenerBloqueActual();
    if (!b || !b.boxes || !b.boxes[indice]) return;
    b.boxes[indice].offsetX = 0;
    b.boxes[indice].offsetY = 0;
    renderCanvas();
    renderInspector();
}

function agregarBoxTextoAlLado() {
    const b = obtenerBloqueActual();
    if (!b || b.type !== 'textbox') return;
    if (!Array.isArray(b.boxes)) b.boxes = [];
    if (b.boxes.length >= 4) return;
    b.boxes.push({
        title: `Cuadro de Texto ${b.boxes.length + 1}`,
        body: 'Nuevo cuadro alineado a la misma altura que los demás.',
        bg: '#271D3B',
        textColor: '#f8fafc',
        mutedColor: '#d8d2e8',
        borderColor: proyecto.accent
    });
    b.boxWidth = 100;
    renderCanvas();
    renderInspector();
}

function eliminarBoxTexto(indice) {
    const b = obtenerBloqueActual();
    if (!b || !b.boxes || b.boxes.length <= 1) return;
    b.boxes.splice(indice, 1);
    renderCanvas();
    renderInspector();
}

function actualizarLinkNavbar(indice, campo, valor) {
    const b = obtenerBloqueActual();
    if (!b || !b.links || !b.links[indice]) return;
    b.links[indice][campo] = valor;
    renderCanvas();
}

function agregarLinkNavbar() {
    const b = obtenerBloqueActual();
    if (!b || b.type !== 'navbar') return;
    b.links.push({ label: 'Nuevo Enlace', href: '#' });
    renderCanvas();
    renderInspector();
}

function eliminarLinkNavbar(indice) {
    const b = obtenerBloqueActual();
    if (!b || !b.links) return;
    b.links.splice(indice, 1);
    renderCanvas();
    renderInspector();
}

function agregarElementoContenedorLibre(kind) {
    const b = obtenerBloqueActual();
    if (!b || b.type !== 'blank') return;
    if (!Array.isArray(b.elements)) b.elements = [];
    const offset = (b.elements.length % 4) * 8;
    if (kind === 'plain') {
        b.elements.push({
            kind: 'text',
            noBox: true,
            title: '',
            text: 'Texto libre sin cuadro',
            fontSize: 22,
            width: 320,
            pad: 4,
            bg: 'transparent',
            color: '#f8fafc',
            borderColor: 'transparent',
            align: 'left',
            reveal: 'none',
            delay: 0,
            x: Math.min(80, 38 + offset),
            y: Math.min(80, 32 + offset)
        });
    } else if (kind === 'text') {
        b.elements.push({
            kind: 'text',
            noBox: false,
            title: 'Cuadro de Texto',
            text: 'Arrástrame a cualquier parte del contenedor.',
            fontSize: 16,
            width: 280,
            pad: 14,
            bg: '#271D3B',
            color: '#f8fafc',
            borderColor: proyecto.accent,
            align: 'left',
            reveal: 'none',
            delay: 0,
            x: Math.min(80, 35 + offset),
            y: Math.min(80, 35 + offset)
        });
    } else if (kind === 'button') {
        b.elements.push({
            kind: 'button',
            label: 'Nuevo Botón',
            href: '#contacto',
            icon: 'arrow-right',
            iconPos: 'right',
            bg: '',
            color: '#ffffff',
            btnSize: 15,
            x: Math.min(82, 50 + offset),
            y: Math.min(82, 62 + offset)
        });
    } else if (kind === 'icon') {
        b.elements.push({
            kind: 'icon',
            icon: 'rocket',
            size: 28,
            pad: 14,
            radius: 50,
            noBg: false,
            bg: proyecto.primary,
            color: '#ffffff',
            href: '',
            label: 'Botón de icono',
            reveal: 'none',
            delay: 0,
            x: Math.min(82, 48 + offset),
            y: Math.min(82, 48 + offset)
        });
    } else if (kind === 'image') {
        b.elements.push({
            kind: 'image',
            src: '',
            width: 220,
            x: Math.min(80, 68 - offset),
            y: Math.min(80, 45 + offset)
        });
    }
    renderCanvas();
    renderInspector();
}

function agregarFormaAlBloque(shape) {
    const b = obtenerBloqueActual();
    if (!b) return;
    if (!Array.isArray(b.shapes)) b.shapes = [];
    if (b.shapes.length >= 2) {
        b.shapes.forEach(s => { s.collapsed = true; });
    }
    const esLinea = shape === 'line';
    const esImg = shape === 'image';
    b.shapes.push({
        shape,
        name: esImg ? `svg-${b.shapes.length + 1}` : '',
        x: 50,
        y: 50,
        w: esLinea ? 240 : esImg ? 180 : 150,
        h: esLinea ? 8 : esImg ? 180 : 130,
        fillType: esImg ? 'image' : 'solid',
        color: esImg ? 'transparent' : proyecto.accent,
        gradColor2: proyecto.primary,
        gradAngle: 135,
        borderColor: esImg ? 'transparent' : proyecto.primary,
        shapeRadius: esImg ? 0 : 12,
        rotate: 0,
        opacity: esImg ? 100 : 92,
        layer: esImg ? 'front' : 'behind',
        text: '',
        textColor: '#ffffff',
        fontSize: 16,
        fontBold: true,
        textAlign: 'center',
        image: '',
        imageFit: esImg ? 'contain' : 'cover',
        imageOverlay: esImg ? 0 : 25,
        autoWebp: !esImg,
        reveal: esImg ? 'fade-up' : 'none',
        delay: 0,
        scrollEffect: 'none',
        scrollSpeed: 40,
        idleAnim: 'none',
        idleDuration: 4,
        depth3d: 0,
        rotateX: 0,
        rotateY: 0,
        perspective: 900,
        tilt3d: false,
        lightAngle: 135,
        shadowElevation: esImg ? 0 : 20,
        lightIntensity: esImg ? 0 : 15,
        material: 'matte'
    });
    if (esImg) pestanaForma = 'imagen';
    objetoSeleccionado = { blockId: b.id, tipo: 'shape', index: b.shapes.length - 1 };
    renderCanvas();
    renderInspector();
}

function actualizarFormaBloque(idx, campo, valor) {
    const b = obtenerBloqueActual();
    if (!b || !b.shapes || !b.shapes[idx]) return;
    liveCodeContext = 'block';
    const sh = b.shapes[idx];
    const numCampos = ['x', 'y', 'w', 'h', 'rotate', 'opacity', 'fontSize', 'scrollSpeed', 'imageOverlay', 'gradAngle', 'shapeRadius', 'idleDuration', 'depth3d', 'rotateX', 'rotateY', 'perspective', 'lightAngle', 'shadowElevation', 'lightIntensity', 'delay'];
    const prevDepth = Number(sh.depth3d || 0);
    const valFinal = numCampos.includes(campo) ? Number(valor) : valor;
    escribirPropVp(sh, campo, valFinal);
    if (campo === 'depth3d' && prevDepth === 0 && sh.depth3d > 0 && Number(sh.rotateX || 0) === 0 && Number(sh.rotateY || 0) === 0) {
        sh.rotateX = 14;
        sh.rotateY = -20;
    }
    if (campo === 'image' && valor) sh.fillType = 'image';
    if (campo === 'name') {
        const sid = sanitizarIdHtml(valor);
        const titEl = document.getElementById(`shape-title-${idx}`);
        const pillEl = document.getElementById(`shape-id-pill-${idx}`);
        if (titEl) titEl.textContent = (valor && String(valor).trim()) ? String(valor).trim() : `Forma #${idx + 1}`;
        if (pillEl) {
            pillEl.textContent = sid ? `#${sid}` : '';
            pillEl.classList.toggle('hidden', !sid);
        }
    }
    renderCanvas();
    if (['scrollEffect', 'fontBold', 'autoWebp', 'fillType', 'idleAnim', 'tilt3d', 'material', 'reveal'].includes(campo) || (campo === 'depth3d' && prevDepth === 0 && sh.depth3d > 0)) {
        renderInspector();
    }
}

function aplicarPreset3DForma(idx, preset) {
    const b = obtenerBloqueActual();
    const sh = b?.shapes?.[idx];
    if (!sh) return;
    liveCodeContext = 'block';
    if (preset === 'flat') {
        Object.assign(sh, { depth3d: 0, rotateX: 0, rotateY: 0, tilt3d: false, idleAnim: 'none', shadowElevation: 15 });
    } else if (preset === 'card') {
        Object.assign(sh, { depth3d: 14, rotateX: 12, rotateY: -18, perspective: 900, tilt3d: true, shadowElevation: 45, lightIntensity: 35, idleAnim: 'none' });
    } else if (preset === 'coin') {
        Object.assign(sh, { depth3d: 18, rotateX: 12, rotateY: 20, perspective: 850, material: 'metallic', lightIntensity: 55, shadowElevation: 40, idleAnim: 'spin-3d-y', idleDuration: 5 });
    } else if (preset === 'iso') {
        Object.assign(sh, { depth3d: 26, rotateX: 35, rotateY: -35, perspective: 900, shadowElevation: 55, lightIntensity: 35, tilt3d: false });
    }
    renderCanvas();
    renderInspector();
}

function eliminarFormaBloque(idx) {
    const b = obtenerBloqueActual();
    if (!b || !b.shapes) return;
    b.shapes.splice(idx, 1);
    if (objetoSeleccionado?.tipo === 'shape') objetoSeleccionado = null;
    renderCanvas();
    renderInspector();
}

function renderPestanaFormas(b) {
    const shapes = Array.isArray(b.shapes) ? b.shapes : [];
    const subtab = pestanaForma || 'aspecto';
    const lista = shapes.map((shOrig, i) => {
        const sh = resolverObjetoParaVista(shOrig);
        const foc = esObjetoSeleccionado(b.id, 'shape', i) ? ' is-focused-obj' : '';
        const fillType = sh.fillType || (sh.image ? 'image' : 'solid');
        const posControlsHtml = `
                <div class="color-grid-2" style="margin-bottom:0.45rem;">
                    <div class="field-group" style="margin:0;">
                        <label>Posición X (${Number(sh.x ?? 50)}%)</label>
                        <input type="range" min="-60" max="240" value="${Number(sh.x ?? 50)}" data-st-input="shape-field" data-a="${i}" data-b="x">
                    </div>
                    <div class="field-group" style="margin:0;">
                        <label>Posición Y (${Number(sh.y ?? 50)}%)</label>
                        <input type="range" min="-60" max="240" value="${Number(sh.y ?? 50)}" data-st-input="shape-field" data-a="${i}" data-b="y">
                    </div>
                </div>`;
        let tabBody = '';

        if (subtab === 'aspecto') {
            tabBody = `
                ${posControlsHtml}
                <div class="field-group" style="margin-bottom:0.45rem;">
                    <label>Ancho — Eje X (${sh.w}px)</label>
                    <div class="range-row">
                        <input type="range" min="12" max="2400" step="2" value="${sh.w}" data-st-input="shape-field" data-a="${i}" data-b="w">
                        <input type="number" min="12" max="2400" value="${sh.w}" data-st-input="shape-field" data-a="${i}" data-b="w" style="width:66px;padding:0.25rem 0.35rem;font-size:0.75rem;">
                    </div>
                </div>
                <div class="field-group" style="margin-bottom:0.5rem;">
                    <label>Alto — Eje Y (${sh.h}px)</label>
                    <div class="range-row">
                        <input type="range" min="4" max="2400" step="2" value="${sh.h}" data-st-input="shape-field" data-a="${i}" data-b="h">
                        <input type="number" min="4" max="2400" value="${sh.h}" data-st-input="shape-field" data-a="${i}" data-b="h" style="width:66px;padding:0.25rem 0.35rem;font-size:0.75rem;">
                    </div>
                </div>
                <div class="field-group" style="margin-bottom:0.5rem;">
                    <label>Tipo de relleno</label>
                    <select data-st-change="shape-field" data-a="${i}" data-b="fillType">
                        <option value="solid" ${fillType === 'solid' ? 'selected' : ''}>Color sólido</option>
                        <option value="gradient" ${fillType === 'gradient' ? 'selected' : ''}>Degradado (2 colores)</option>
                        <option value="image" ${fillType === 'image' ? 'selected' : ''}>Imagen (WebP / PNG / JPG)</option>
                    </select>
                </div>
                ${fillType === 'solid' ? `
                <div class="color-grid-2" style="margin-bottom:0.45rem;">
                    <div class="field-group" style="margin:0;"><label>Color Forma</label><input type="color" value="${sh.color || '#96BA00'}" data-st-input="shape-field" data-a="${i}" data-b="color"></div>
                    <div class="field-group" style="margin:0;"><label>Borde</label><input type="color" value="${sh.borderColor || '#3C00B9'}" data-st-input="shape-field" data-a="${i}" data-b="borderColor"></div>
                </div>` : ''}
                ${fillType === 'gradient' ? `
                <div class="color-grid-2" style="margin-bottom:0.45rem;">
                    <div class="field-group" style="margin:0;"><label>Color 1</label><input type="color" value="${sh.color || '#96BA00'}" data-st-input="shape-field" data-a="${i}" data-b="color"></div>
                    <div class="field-group" style="margin:0;"><label>Color 2</label><input type="color" value="${sh.gradColor2 || proyecto.primary}" data-st-input="shape-field" data-a="${i}" data-b="gradColor2"></div>
                </div>
                <div class="field-group" style="margin-bottom:0.45rem;">
                    <label>Ángulo del degradado (${Number(sh.gradAngle ?? 135)}°)</label>
                    <input type="range" min="0" max="360" value="${Number(sh.gradAngle ?? 135)}" data-st-input="shape-field" data-a="${i}" data-b="gradAngle">
                </div>` : ''}
                ${fillType === 'image' ? `
                <div class="img-upload-box" style="margin-bottom:0.5rem; text-align:left;">
                    ${sh.image ? `<img src="${escHtml(sh.image)}" alt="Vista previa" style="width:100%;height:72px;object-fit:${sh.imageFit === 'contain' ? 'contain' : 'cover'};border-radius:6px;margin-bottom:0.4rem;background:var(--st-card);">` : ''}
                    <div style="display:flex;gap:0.35rem;flex-wrap:wrap;margin-bottom:0.4rem;">
                        <label class="st-btn st-btn-outline" style="padding:0.25rem 0.55rem;font-size:0.72rem;margin:0;cursor:pointer;">
                            ${sh.image ? 'Cambiar imagen' : 'Subir imagen'}
                            <input type="file" accept="image/webp,image/png,image/jpeg,image/svg+xml,image/avif,image/*" style="display:none;" data-st-change="upload-shape-img" data-a="${i}">
                        </label>
                        ${sh.image ? `<button type="button" class="st-btn st-btn-danger" style="padding:0.25rem 0.55rem;font-size:0.72rem;" data-st-click="clear-shape-img" data-a="${i}">Quitar</button>` : ''}
                    </div>
                    <input type="text" placeholder="o pega URL (.webp, .png, .jpg)" value="${sh.image && !sh.image.startsWith('data:') ? escHtml(sh.image) : ''}" data-st-input="shape-field" data-a="${i}" data-b="image" style="margin-bottom:0.38rem;">
                    <label style="display:flex;align-items:center;gap:0.4rem;font-size:0.72rem;color:var(--st-text);cursor:pointer;margin-bottom:${sh.image ? '0.4rem' : '0'};">
                        <input type="checkbox" style="width:auto;" ${sh.autoWebp !== false ? 'checked' : ''} data-st-change="shape-bool" data-a="${i}" data-b="autoWebp">
                        Optimizar a WebP automáticamente
                    </label>
                    ${sh.image ? `
                    <div class="field-group" style="margin-bottom:0.35rem;">
                        <label>Ajuste</label>
                        <select data-st-change="shape-field" data-a="${i}" data-b="imageFit">
                            <option value="cover" ${sh.imageFit !== 'contain' ? 'selected' : ''}>Rellenar forma (cover)</option>
                            <option value="contain" ${sh.imageFit === 'contain' ? 'selected' : ''}>Ajustar completa (contain)</option>
                        </select>
                    </div>
                    <div class="field-group" style="margin-bottom:0;">
                        <label>Oscurecer fondo (${Number(sh.imageOverlay ?? 25)}%)</label>
                        <input type="range" min="0" max="80" step="5" value="${Number(sh.imageOverlay ?? 25)}" data-st-input="shape-field" data-a="${i}" data-b="imageOverlay">
                    </div>` : ''}
                </div>` : ''}
                ${sh.shape === 'rect' ? `<div class="field-group" style="margin-bottom:0.45rem;"><label>Redondeado de esquinas (${Number(sh.shapeRadius ?? 12)}px)</label><input type="range" min="0" max="100" value="${Number(sh.shapeRadius ?? 12)}" data-st-input="shape-field" data-a="${i}" data-b="shapeRadius"></div>` : ''}
                <div class="field-group" style="margin-bottom:0.45rem;"><label>Rotación 2D (${Number(sh.rotate || 0)}°)</label><input type="range" min="0" max="360" value="${Number(sh.rotate || 0)}" data-st-input="shape-field" data-a="${i}" data-b="rotate"></div>
                <div class="field-group" style="margin-bottom:0.45rem;"><label>Opacidad (${Number(sh.opacity ?? 92)}%)</label><input type="range" min="10" max="100" value="${Number(sh.opacity ?? 92)}" data-st-input="shape-field" data-a="${i}" data-b="opacity"></div>
                <div class="field-group" style="margin-bottom:0.35rem;">
                    <label>Capa</label>
                    <select data-st-change="shape-field" data-a="${i}" data-b="layer">
                        <option value="behind" ${sh.layer !== 'front' && sh.layer !== 'background' ? 'selected' : ''}>Detrás del contenido</option>
                        <option value="front" ${sh.layer === 'front' ? 'selected' : ''}>Al frente</option>
                        <option value="background" ${sh.layer === 'background' ? 'selected' : ''}>Fondo completo (cubre 100% del bloque)</option>
                    </select>
                </div>`;
        } else if (subtab === 'imagen') {
            const srImgHtml = renderControlesScrollRevealHtml(sh.reveal, sh.delay, 'shape-field', 'shape-field', i);
            tabBody = `
                <div class="img-upload-box" style="margin-bottom:0.55rem; text-align:left;">
                    ${sh.image ? `<img src="${escHtml(resolverMediaUrl(sh.image))}" alt="Vista previa" style="width:100%;height:84px;object-fit:${sh.imageFit === 'contain' ? 'contain' : 'cover'};border-radius:6px;margin-bottom:0.45rem;background:var(--st-card);">` : '<small style="display:block;color:var(--st-muted);margin-bottom:0.4rem;">Sube un archivo SVG (vector transparente), PNG o WebP.</small>'}
                    <div style="display:flex;gap:0.35rem;flex-wrap:wrap;margin-bottom:0.45rem;">
                        <label class="st-btn st-btn-lime" style="padding:0.26rem 0.6rem;font-size:0.72rem;margin:0;cursor:pointer;">
                            ${sh.image ? 'Cambiar SVG / Imagen' : 'Subir SVG / Imagen'}
                            <input type="file" accept=".svg,image/svg+xml,image/png,image/webp,image/jpeg,image/*" style="display:none;" data-st-change="upload-shape-img" data-a="${i}">
                        </label>
                        <button type="button" class="st-btn st-btn-outline" style="padding:0.26rem 0.55rem;font-size:0.72rem;" data-st-click="pick-media" data-a="shape-img" data-b="${i}">Biblioteca</button>
                        ${sh.image ? `<button type="button" class="st-btn st-btn-danger" style="padding:0.26rem 0.55rem;font-size:0.72rem;" data-st-click="clear-shape-img" data-a="${i}">Quitar</button>` : ''}
                    </div>
                    <div class="field-group" style="margin-bottom:0.4rem;">
                        <label>o URL de imagen / SVG</label>
                        <input type="text" placeholder="./images/icono.svg" value="${sh.image && !sh.image.startsWith('data:') ? escHtml(sh.image) : ''}" data-st-input="shape-field" data-a="${i}" data-b="image">
                    </div>
                    <div class="field-group" style="margin-bottom:0.4rem;">
                        <label>o pega código &lt;svg&gt;...&lt;/svg&gt;</label>
                        <textarea id="shape-svg-paste-${i}" rows="2" placeholder="<svg viewBox='0 0 24 24'>...</svg>" style="font-family:monospace;font-size:0.72rem;"></textarea>
                        <button type="button" class="st-btn st-btn-outline" style="margin-top:0.3rem;padding:0.22rem 0.55rem;font-size:0.71rem;" data-st-click="apply-shape-svg" data-a="${i}">Aplicar SVG pegado</button>
                    </div>
                    <div class="field-group" style="margin-bottom:0.35rem;">
                        <label>Ajuste de la imagen</label>
                        <select data-st-change="shape-field" data-a="${i}" data-b="imageFit">
                            <option value="contain" ${sh.imageFit === 'contain' ? 'selected' : ''}>Completa sin recortar (contain — ideal SVG)</option>
                            <option value="cover" ${sh.imageFit !== 'contain' ? 'selected' : ''}>Rellenar forma (cover)</option>
                        </select>
                    </div>
                    <div class="field-group" style="margin-bottom:0.35rem;">
                        <label>Capa / Ubicación</label>
                        <select data-st-change="shape-field" data-a="${i}" data-b="layer">
                            <option value="front" ${sh.layer === 'front' ? 'selected' : ''}>Al frente (flotante)</option>
                            <option value="behind" ${sh.layer !== 'front' && sh.layer !== 'background' ? 'selected' : ''}>Detrás del texto (flotante)</option>
                            <option value="background" ${sh.layer === 'background' ? 'selected' : ''}>Fondo completo (cubre 100% del bloque)</option>
                        </select>
                    </div>
                    <div class="field-group" style="margin-bottom:0;">
                        <label>Oscurecer fondo (${Number(sh.imageOverlay ?? 0)}%)</label>
                        <input type="range" min="0" max="80" step="5" value="${Number(sh.imageOverlay ?? 0)}" data-st-input="shape-field" data-a="${i}" data-b="imageOverlay">
                    </div>
                </div>
                ${posControlsHtml}
                ${srImgHtml}
                <button type="button" class="st-btn st-btn-outline" style="width:100%;justify-content:center;padding:0.32rem;font-size:0.74rem;" data-st-click="test-scroll-reveal">Probar Animación de Entrada</button>`;
        } else if (subtab === 'texto') {
            tabBody = `
                <div class="field-group" style="margin-bottom:0.45rem;">
                    <label>Texto dentro de la forma</label>
                    <textarea rows="3" placeholder="Escribe un texto o etiqueta..." data-st-input="shape-field" data-a="${i}" data-b="text">${escHtml(sh.text || '')}</textarea>
                </div>
                <div class="color-grid-2" style="margin-bottom:0.45rem;">
                    <div class="field-group" style="margin:0;"><label>Color Texto</label><input type="color" value="${sh.textColor || '#ffffff'}" data-st-input="shape-field" data-a="${i}" data-b="textColor"></div>
                    <div class="field-group" style="margin:0;">
                        <label>Alineación</label>
                        <select data-st-change="shape-field" data-a="${i}" data-b="textAlign">
                            <option value="left" ${sh.textAlign === 'left' ? 'selected' : ''}>Izquierda</option>
                            <option value="center" ${!sh.textAlign || sh.textAlign === 'center' ? 'selected' : ''}>Centro</option>
                            <option value="right" ${sh.textAlign === 'right' ? 'selected' : ''}>Derecha</option>
                        </select>
                    </div>
                </div>
                <div class="field-group" style="margin-bottom:0.45rem;">
                    <label>Tamaño de fuente (${Number(sh.fontSize || 16)}px)</label>
                    <input type="range" min="10" max="48" value="${Number(sh.fontSize || 16)}" data-st-input="shape-field" data-a="${i}" data-b="fontSize">
                </div>
                <div class="field-group" style="margin-bottom:0.35rem;">
                    <label style="display:flex;align-items:center;gap:0.45rem;cursor:pointer;color:var(--st-text);">
                        <input type="checkbox" style="width:auto;" ${sh.fontBold !== false ? 'checked' : ''} data-st-change="shape-bool" data-a="${i}" data-b="fontBold">
                        Texto en negrita
                    </label>
                </div>`;
        } else if (subtab === 'movimiento') {
            const srMovHtml = renderControlesScrollRevealHtml(sh.reveal, sh.delay, 'shape-field', 'shape-field', i);
            const smHtml = renderControlesScrollMotionHtml(sh.scrollEffect, sh.scrollSpeed, 'shape-field', 'shape-field', i, 'shape');
            const idle = sh.idleAnim || 'none';
            tabBody = `
                ${srMovHtml}
                ${smHtml}
                <div class="scroll-motion-box" style="margin-top:0.55rem;">
                    <div class="scroll-motion-head"><strong>Animación Continua (en reposo)</strong></div>
                    <div class="field-group" style="margin-bottom:${idle !== 'none' ? '0.45rem' : '0'};">
                        <label>Efecto continuo</label>
                        <select data-st-change="shape-field" data-a="${i}" data-b="idleAnim">
                            <option value="none" ${idle === 'none' ? 'selected' : ''}>Ninguna</option>
                            <option value="float" ${idle === 'float' ? 'selected' : ''}>Flotar suave</option>
                            <option value="spin" ${idle === 'spin' ? 'selected' : ''}>Girar 2D continuo</option>
                            <option value="spin-3d-y" ${idle === 'spin-3d-y' ? 'selected' : ''}>Giro 3D horizontal (tipo moneda)</option>
                            <option value="spin-3d-orbit" ${idle === 'spin-3d-orbit' ? 'selected' : ''}>Órbita / Balanceo 3D</option>
                            <option value="pulse" ${idle === 'pulse' ? 'selected' : ''}>Latido / Pulso</option>
                            <option value="sway" ${idle === 'sway' ? 'selected' : ''}>Balanceo suave</option>
                        </select>
                    </div>
                    ${idle !== 'none' ? `
                    <div class="field-group" style="margin-bottom:0;">
                        <label>Velocidad / Duración (${Number(sh.idleDuration || 4)}s)</label>
                        <input type="range" min="1" max="12" step="0.5" value="${Number(sh.idleDuration || 4)}" data-st-input="shape-field" data-a="${i}" data-b="idleDuration">
                    </div>` : ''}
                </div>`;
        } else {
            tabBody = `
                <label style="display:block;font-size:0.72rem;color:var(--st-muted);margin-bottom:0.3rem;">Presets rápidos de volumen 3D:</label>
                <div class="presets-3d-grid">
                    <button type="button" class="preset-3d-btn" data-st-click="shape-preset-3d" data-a="${i}" data-b="flat">Plano (2D)</button>
                    <button type="button" class="preset-3d-btn" data-st-click="shape-preset-3d" data-a="${i}" data-b="card">Tarjeta 3D</button>
                    <button type="button" class="preset-3d-btn" data-st-click="shape-preset-3d" data-a="${i}" data-b="coin">Moneda 3D</button>
                    <button type="button" class="preset-3d-btn" data-st-click="shape-preset-3d" data-a="${i}" data-b="iso">Isométrico</button>
                </div>
                <div class="field-group" style="margin-bottom:0.45rem;">
                    <label>Profundidad / Extrusión 3D real (${Number(sh.depth3d || 0)}px)</label>
                    <input type="range" min="0" max="40" value="${Number(sh.depth3d || 0)}" data-st-input="shape-field" data-a="${i}" data-b="depth3d">
                </div>
                <div class="color-grid-2" style="margin-bottom:0.45rem;">
                    <div class="field-group" style="margin:0;"><label>Rotar X (${Number(sh.rotateX || 0)}°)</label><input type="range" min="-180" max="180" value="${Number(sh.rotateX || 0)}" data-st-input="shape-field" data-a="${i}" data-b="rotateX"></div>
                    <div class="field-group" style="margin:0;"><label>Rotar Y (${Number(sh.rotateY || 0)}°)</label><input type="range" min="-180" max="180" value="${Number(sh.rotateY || 0)}" data-st-input="shape-field" data-a="${i}" data-b="rotateY"></div>
                </div>
                <div class="field-group" style="margin-bottom:0.45rem;">
                    <label>Perspectiva 3D (${Number(sh.perspective || 900)}px)</label>
                    <input type="range" min="400" max="1400" step="50" value="${Number(sh.perspective || 900)}" data-st-input="shape-field" data-a="${i}" data-b="perspective">
                </div>
                <div class="field-group" style="margin-bottom:0.55rem;">
                    <label style="display:flex;align-items:center;gap:0.45rem;cursor:pointer;color:var(--st-text);">
                        <input type="checkbox" style="width:auto;" ${sh.tilt3d ? 'checked' : ''} data-st-change="shape-bool" data-a="${i}" data-b="tilt3d">
                        Efecto 3D interactivo con el mouse (Tilt)
                    </label>
                </div>
                <div class="field-group" style="margin-bottom:0.45rem; padding-top:0.45rem; border-top:1px dashed var(--st-border);">
                    <label>Ángulo de luz (${Number(sh.lightAngle ?? 135)}°)</label>
                    <input type="range" min="0" max="360" step="5" value="${Number(sh.lightAngle ?? 135)}" data-st-input="shape-field" data-a="${i}" data-b="lightAngle">
                </div>
                <div class="field-group" style="margin-bottom:0.45rem;">
                    <label>Sombra / Elevación física (${Number(sh.shadowElevation ?? 20)}%)</label>
                    <input type="range" min="0" max="100" step="5" value="${Number(sh.shadowElevation ?? 20)}" data-st-input="shape-field" data-a="${i}" data-b="shadowElevation">
                </div>
                <div class="field-group" style="margin-bottom:0.45rem;">
                    <label>Brillo especular / Luz (${Number(sh.lightIntensity ?? 15)}%)</label>
                    <input type="range" min="0" max="100" step="5" value="${Number(sh.lightIntensity ?? 15)}" data-st-input="shape-field" data-a="${i}" data-b="lightIntensity">
                </div>
                <div class="field-group" style="margin-bottom:0.35rem;">
                    <label>Material / Acabado</label>
                    <select data-st-change="shape-field" data-a="${i}" data-b="material">
                        <option value="matte" ${!sh.material || sh.material === 'matte' ? 'selected' : ''}>Mate (Suave)</option>
                        <option value="glossy" ${sh.material === 'glossy' ? 'selected' : ''}>Brillante (Glossy)</option>
                        <option value="glass" ${sh.material === 'glass' ? 'selected' : ''}>Cristal (Glassmorphism)</option>
                        <option value="metallic" ${sh.material === 'metallic' ? 'selected' : ''}>Metálico (Reflejo)</option>
                    </select>
                </div>`;
        }

        const shapeIdSan = sanitizarIdHtml(sh.name || sh.customId || '');
        const shapeTitulo = (sh.name && String(sh.name).trim()) ? String(sh.name).trim() : `Forma #${i + 1}`;
        const esFoc = esObjetoSeleccionado(b.id, 'shape', i);
        const estaColapsada = !!sh.collapsed;
        const swatchBg = sh.fillType === 'gradient'
            ? `linear-gradient(${Number(sh.gradAngle ?? 135)}deg, ${sh.color || '#96BA00'}, ${sh.gradColor2 || proyecto.primary})`
            : (sh.color || '#96BA00');
        let swatchShape = 'border-radius:3px;';
        if (sh.shape === 'circle') swatchShape = 'border-radius:50%;';
        else if (sh.shape === 'pill') swatchShape = 'border-radius:999px;';
        else if (sh.shape === 'triangle') swatchShape = 'clip-path:polygon(50% 0%,0% 100%,100% 100%);';
        else if (sh.shape === 'hexagon') swatchShape = 'clip-path:polygon(25% 4%,75% 4%,100% 50%,75% 96%,25% 96%,0% 50%);';
        else if (sh.shape === 'line') swatchShape = 'height:5px;border-radius:999px;';

        const hasAspectoCfg = sh.fillType === 'gradient' || !!sh.image;
        const hasTextoCfg = !!(sh.text && String(sh.text).trim());
        const hasMovCfg = (sh.scrollEffect && sh.scrollEffect !== 'none') || (sh.idleAnim && sh.idleAnim !== 'none');
        const has3dCfg = Number(sh.depth3d || 0) > 0 || Number(sh.rotateX || 0) !== 0 || Number(sh.rotateY || 0) !== 0 || !!sh.tilt3d || (sh.material && sh.material !== 'matte');

        return `
        <div class="item-editor-box${foc}${estaColapsada ? ' is-collapsed' : ''}">
            <div class="shape-card-head" data-st-click="toggle-shape-collapse" data-a="${i}" title="${estaColapsada ? 'Expandir forma' : 'Minimizar forma'}">
                <div style="display:flex; align-items:center; gap:0.36rem; min-width:0; flex:1;">
                    <span class="shape-collapse-chevron" aria-hidden="true">${estaColapsada ? '▸' : '▾'}</span>
                    <span class="shape-mini-swatch" style="background:${swatchBg}; ${swatchShape}" aria-hidden="true"></span>
                    <strong id="shape-title-${i}" style="font-size:0.76rem; color:var(--st-lime); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escHtml(shapeTitulo)}</strong>
                    <code id="shape-id-pill-${i}" class="${shapeIdSan ? '' : 'hidden'}" style="font-size:0.65rem; padding:0.08rem 0.32rem; border-radius:5px; background:var(--st-bg); border:1px solid var(--st-border-strong); color:var(--st-text); white-space:nowrap; max-width:84px; overflow:hidden; text-overflow:ellipsis;">${shapeIdSan ? '#' + escHtml(shapeIdSan) : ''}</code>
                    ${esFoc ? '<span class="editing-pill">Editando</span>' : ''}
                </div>
                <button type="button" class="st-btn st-btn-danger" style="padding:0.16rem 0.44rem;font-size:0.67rem;flex-shrink:0;" data-st-click="del-shape" data-a="${i}">Quitar</button>
            </div>
            ${estaColapsada ? '' : `
            <div style="margin-top:0.5rem;">
                <div class="field-group" style="margin-bottom:0.5rem;">
                    <label style="font-size:0.7rem;">Nombre / ID de la forma (HTML y CSS)</label>
                    <input type="text" value="${escHtml(sh.name || sh.customId || '')}" placeholder="ej. moneda-hero, tarjeta-destacada" data-st-input="shape-field" data-a="${i}" data-b="name" style="padding:0.36rem 0.55rem; font-size:0.78rem;">
                </div>
                <div class="shape-subtabs" role="tablist">
                    <button type="button" class="shape-subtab-btn ${subtab === 'aspecto' ? 'active' : ''} ${hasAspectoCfg ? 'has-config' : ''}" data-st-click="shape-tab" data-a="aspecto">Aspecto</button>
                    <button type="button" class="shape-subtab-btn ${subtab === 'imagen' ? 'active' : ''} ${sh.image ? 'has-config' : ''}" data-st-click="shape-tab" data-a="imagen">Imagen</button>
                    <button type="button" class="shape-subtab-btn ${subtab === 'texto' ? 'active' : ''} ${hasTextoCfg ? 'has-config' : ''}" data-st-click="shape-tab" data-a="texto">Texto</button>
                    <button type="button" class="shape-subtab-btn ${subtab === 'movimiento' ? 'active' : ''} ${hasMovCfg ? 'has-config' : ''}" data-st-click="shape-tab" data-a="movimiento">Movimiento</button>
                    <button type="button" class="shape-subtab-btn ${subtab === '3d' ? 'active' : ''} ${has3dCfg ? 'has-config' : ''}" data-st-click="shape-tab" data-a="3d">3D y Luz</button>
                </div>
                ${tabBody}
            </div>`}
        </div>`;
    }).join('');

    const todasColapsadas = shapes.length > 0 && shapes.every(s => !!s.collapsed);
    const barraLista = shapes.length >= 2 ? `
        <div class="shape-list-bar">
            <span>${shapes.length} formas en este bloque</span>
            <button type="button" class="live-copy-btn" data-st-click="toggle-all-shapes">${todasColapsadas ? 'Expandir todas' : 'Minimizar todas'}</button>
        </div>` : '';

    return `
        <div class="field-group">
            <label>Insertar forma editable:</label>
            <div class="shape-palette-visual" role="group" aria-label="Formas editables">
                <button type="button" class="shape-icon-btn" data-st-click="add-shape" data-a="rect" title="Rectángulo" aria-label="Insertar Rectángulo">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="5" width="18" height="14" rx="3"/></svg>
                </button>
                <button type="button" class="shape-icon-btn" data-st-click="add-shape" data-a="circle" title="Círculo / Óvalo" aria-label="Insertar Círculo">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="9"/></svg>
                </button>
                <button type="button" class="shape-icon-btn" data-st-click="add-shape" data-a="pill" title="Cápsula / Píldora" aria-label="Insertar Cápsula">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><rect x="2" y="7" width="20" height="10" rx="5"/></svg>
                </button>
                <button type="button" class="shape-icon-btn" data-st-click="add-shape" data-a="triangle" title="Triángulo" aria-label="Insertar Triángulo">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="12,3 22,20 2,20"/></svg>
                </button>
                <button type="button" class="shape-icon-btn" data-st-click="add-shape" data-a="hexagon" title="Hexágono" aria-label="Insertar Hexágono">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="7,3 17,3 22,12 17,21 7,21 2,12"/></svg>
                </button>
                <button type="button" class="shape-icon-btn" data-st-click="add-shape" data-a="line" title="Línea / Separador" aria-label="Insertar Línea">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><rect x="2" y="10" width="20" height="4" rx="2"/></svg>
                </button>
                <button type="button" class="shape-icon-btn" data-st-click="add-shape" data-a="image" title="Imagen / SVG con animación de entrada" aria-label="Insertar Imagen o SVG">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                </button>
            </div>
        </div>
        ${barraLista}
        ${lista || '<p style="font-size:0.8rem;color:var(--st-muted);">Elige una forma arriba y arrastra sus bordes derecho, inferior o esquina para ajustar X y Y.</p>'}
    `;
}

function actualizarElementoLibre(idx, campo, valor) {
    const b = obtenerBloqueActual();
    if (!b || !b.elements || !b.elements[idx]) return;
    liveCodeContext = 'block';
    const nums = ['fontSize', 'btnSize', 'width', 'pad', 'x', 'y', 'delay', 'size', 'radius', 'scrollSpeed', 'rotate'];
    escribirPropVp(b.elements[idx], campo, nums.includes(campo) ? Number(valor) : valor);
    renderCanvas();
    if (campo === 'noBox' || campo === 'noBg' || campo === 'reveal' || campo === 'scrollEffect') renderInspector();
}

function subirImagenElementoLibre(idx, input) {
    const file = input.files?.[0];
    if (!file) return;
    comprimirImagenADataUrl(file, dataUrl => {
        actualizarElementoLibre(idx, 'src', registrarMediaEnProyecto(dataUrl, file.name));
        renderInspector();
    });
}

function eliminarElementoLibre(idx) {
    const b = obtenerBloqueActual();
    if (!b || !b.elements) return;
    b.elements.splice(idx, 1);
    renderCanvas();
    renderInspector();
}

function renderControlesBoton(b) {
    const tieneBoton = ['hero', 'cta', 'navbar', 'catalog'].includes(b.type);
    if (!tieneBoton) return '';
    return `
        <div class="item-editor-box" style="margin-top:0.75rem;">
            <strong style="display:block; font-size:0.78rem; color:var(--st-lime); margin-bottom:0.5rem;">Estilo del Botón (predefinido con color principal)</strong>
            <div class="color-grid-2" style="margin-bottom:0.55rem;">
                <div class="field-group" style="margin:0;">
                    <label>Color Botón</label>
                    <input type="color" value="${b.btnBg || proyecto.primary}" data-st-input="blk-field" data-a="btnBg">
                </div>
                <div class="field-group" style="margin:0;">
                    <label>Texto Botón</label>
                    <input type="color" value="${b.btnTextColor || '#ffffff'}" data-st-input="blk-field" data-a="btnTextColor">
                </div>
            </div>
            <div class="field-group" style="margin-bottom:0;">
                <label>Tamaño del Botón</label>
                <div class="range-row">
                    <input type="range" min="12" max="24" value="${b.btnSize || 15}" data-st-input="blk-num" data-a="btnSize" data-b="px">
                    <span class="range-val" id="val-btnSize">${b.btnSize || 15}px</span>
                </div>
            </div>
        </div>
    `;
}

// Acciones en vivo de Calculadora de Restaurante e Inventario Contable
function cambiarCantidadPlatillo(blockId, dishIdx, delta) {
    const b = proyecto?.blocks.find(x => x.id === blockId);
    if (!b || !b.dishes || !b.dishes[dishIdx]) return;
    b.dishes[dishIdx].cantidad = Math.max(0, Number(b.dishes[dishIdx].cantidad || 0) + delta);
    renderCanvas();
}

function limpiarCuentaRestaurante(blockId) {
    const b = proyecto?.blocks.find(x => x.id === blockId);
    if (!b || !b.dishes) return;
    b.dishes.forEach(d => { d.cantidad = 0; });
    renderCanvas();
}

function actualizarPlatillo(idx, campo, valor) {
    const b = obtenerBloqueActual();
    if (!b || !b.dishes || !b.dishes[idx]) return;
    const nums = ['costo', 'precio', 'cantidad'];
    b.dishes[idx][campo] = nums.includes(campo) ? (parseFloat(valor) || 0) : valor;
    renderCanvas();
}

function agregarPlatillo() {
    const b = obtenerBloqueActual();
    if (!b || !b.dishes) return;
    b.dishes.push({ sku: `PLT-0${b.dishes.length + 1}`, nombre: 'Nuevo Platillo', categoria: 'Menú', costo: 30, precio: 85, cantidad: 0 });
    renderCanvas();
    renderInspector();
}

function eliminarPlatillo(idx) {
    const b = obtenerBloqueActual();
    if (!b || !b.dishes) return;
    b.dishes.splice(idx, 1);
    renderCanvas();
    renderInspector();
}

function ejecutarAccionInventario(blockId, prodIdx, accion) {
    const b = proyecto?.blocks.find(x => x.id === blockId);
    if (!b || !b.products || !b.products[prodIdx]) return;
    const p = b.products[prodIdx];
    if (accion === 'in') p.stock = Number(p.stock || 0) + 1;
    else if (accion === 'out' && p.stock > 0) p.stock = Number(p.stock) - 1;
    else if (accion === 'sell' && p.stock > 0) {
        p.stock = Number(p.stock) - 1;
        p.vendidos = Number(p.vendidos || 0) + 1;
    }
    renderCanvas();
}

function actualizarProductoInv(idx, campo, valor) {
    const b = obtenerBloqueActual();
    if (!b || !b.products || !b.products[idx]) return;
    const nums = ['costo', 'precio', 'stock'];
    b.products[idx][campo] = nums.includes(campo) ? (parseFloat(valor) || 0) : valor;
    renderCanvas();
}

function agregarProductoInv() {
    const b = obtenerBloqueActual();
    if (!b || !b.products) return;
    b.products.push({ sku: `SKU-0${b.products.length + 1}`, nombre: 'Nuevo Producto', costo: 80, precio: 180, stock: 10, vendidos: 0 });
    renderCanvas();
    renderInspector();
}

function eliminarProductoInv(idx) {
    const b = obtenerBloqueActual();
    if (!b || !b.products) return;
    b.products.splice(idx, 1);
    renderCanvas();
    renderInspector();
}

function renderPestanaColores(b) {
    const bgVal = b.customBg || proyecto.bg;
    const textVal = b.textColor || '#f8fafc';
    const mutedVal = b.mutedColor || '#cbd5e1';
    const borderVal = b.borderColor || proyecto.accent;

    return `
        <div class="item-editor-box">
            <strong style="display:block; font-size:0.78rem; color:var(--st-lime); margin-bottom:0.55rem;">Colores de este Bloque / Cuadro</strong>
            <div class="color-grid-2">
                <div class="field-group">
                    <label>Fondo del Bloque</label>
                    <input type="color" value="${bgVal}" data-st-input="blk-field" data-a="customBg">
                </div>
                <div class="field-group">
                    <label>Color del Título / Texto</label>
                    <input type="color" value="${textVal}" data-st-input="blk-field" data-a="textColor">
                </div>
                <div class="field-group">
                    <label>Color del Subtítulo</label>
                    <input type="color" value="${mutedVal}" data-st-input="blk-field" data-a="mutedColor">
                </div>
                <div class="field-group">
                    <label>Borde / Acento</label>
                    <input type="color" value="${borderVal}" data-st-input="blk-field" data-a="borderColor">
                </div>
            </div>
            <button type="button" class="st-btn st-btn-outline" style="width:100%; justify-content:center; margin-top:0.35rem; font-size:0.76rem;" data-st-click="reset-colors">
                Restaurar Colores Globales
            </button>
        </div>
    `;
}

function renderInspector() {
    const cont = document.getElementById('inspector-bloque');
    const bOrig = obtenerBloqueActual();
    if (!bOrig) {
        cont.innerHTML = `<p style="font-size:0.84rem; color:var(--st-muted);">Selecciona un bloque del lienzo para editarlo.</p>`;
        renderInspectorCodigoLateral();
        return;
    }
    asegurarEstilos(bOrig);
    const b = resolverObjetoParaVista(bOrig);
    renderInspectorCodigoLateral();

    const vpBannerInsp = viewportActual !== 'desktop' ? `
        <div style="margin-bottom:0.6rem; padding:0.45rem 0.6rem; border-radius:8px; background:rgba(60,0,185,0.16); border:1px solid var(--st-lime); font-size:0.72rem;">
            <label style="display:flex; align-items:center; gap:0.45rem; cursor:pointer; color:var(--st-text); margin:0;">
                <input type="checkbox" style="width:auto;" ${b.hiddenOnVp ? 'checked' : ''} data-st-change="blk-bool" data-a="hiddenOnVp">
                Ocultar este bloque en <strong>${viewportActual === 'mobile' ? 'Móvil' : 'Tablet'}</strong>
            </label>
        </div>` : '';

    const tabObjetivo = objetoSeleccionado && objetoSeleccionado.blockId === b.id
        ? (objetoSeleccionado.tipo === 'shape' ? 'formas' : objetoSeleccionado.tipo === 'capa-img' ? 'diseno' : 'texto')
        : '';

    const tabsHtml = `${vpBannerInsp}
        <div class="inspector-tabs" role="tablist">
            <button type="button" class="insp-tab-btn ${pestanaInspector === 'texto' ? 'active' : ''} ${tabObjetivo === 'texto' ? 'is-editing-target' : ''}" data-st-click="insp-tab" data-a="texto">Texto</button>
            <button type="button" class="insp-tab-btn ${pestanaInspector === 'colores' ? 'active' : ''} ${tabObjetivo === 'colores' ? 'is-editing-target' : ''}" data-st-click="insp-tab" data-a="colores">Colores</button>
            <button type="button" class="insp-tab-btn ${pestanaInspector === 'formas' ? 'active' : ''} ${tabObjetivo === 'formas' ? 'is-editing-target' : ''}" data-st-click="insp-tab" data-a="formas">Formas</button>
            <button type="button" class="insp-tab-btn ${pestanaInspector === 'diseno' ? 'active' : ''} ${tabObjetivo === 'diseno' ? 'is-editing-target' : ''}" data-st-click="insp-tab" data-a="diseno">Diseño</button>
        </div>
    `;

    if (pestanaInspector === 'colores') {
        cont.innerHTML = tabsHtml + renderPestanaColores(b) + renderControlesBoton(b);
        return;
    }

    if (pestanaInspector === 'formas') {
        cont.innerHTML = tabsHtml + renderPestanaFormas(b);
        return;
    }

    if (pestanaInspector === 'diseno') {
        cont.innerHTML = tabsHtml + renderControlesTamanoYAnimacion(b);
        return;
    }

    // Pestaña "Texto" (contenido + controles de tamaño automático si es Cuadro de Texto)
    let contenidoHtml = '';
    if (b.type === 'blank') {
        const elems = b.elements || [];
        const elemsHtml = elems.map((el, i) => {
            const esFocFree = esObjetoSeleccionado(b.id, 'free', i);
            const foc = esFocFree ? ' is-focused-obj' : '';
            const editPillFree = esFocFree ? ' <span class="editing-pill">Editando</span>' : '';
            const srHtml = renderControlesScrollRevealHtml(el.reveal, el.delay, 'free-reveal', 'free-field', i);
            const smHtml = renderControlesScrollMotionHtml(el.scrollEffect, el.scrollSpeed, 'free-field', 'free-field', i, 'free');
            if (el.kind === 'text') {
                return `
                    <div class="item-editor-box${foc}">
                        <strong style="display:flex;align-items:center;gap:0.4rem;font-size:0.75rem;color:var(--st-lime);margin-bottom:0.4rem;">${el.noBox ? 'Texto sin cuadro' : 'Cuadro de Texto'} #${i + 1}${editPillFree}</strong>
                        <div class="field-group" style="margin-bottom:0.45rem;">
                            <label style="display:flex;align-items:center;gap:0.45rem;cursor:pointer;color:var(--st-text);">
                                <input type="checkbox" style="width:auto;" ${el.noBox ? 'checked' : ''} data-st-change="free-bool" data-a="${i}" data-b="noBox">
                                Sin fondo ni borde (solo texto)
                            </label>
                        </div>
                        <div class="field-group"><label>Título (opcional)</label><input type="text" value="${escHtml(el.title || '')}" data-st-input="free-field" data-a="${i}" data-b="title"></div>
                        <div class="field-group"><label>Texto</label><textarea rows="2" data-st-input="free-field" data-a="${i}" data-b="text">${escHtml(el.text)}</textarea></div>
                        <div class="color-grid-2" style="margin-bottom:0.45rem;">
                            <div class="field-group" style="margin:0;"><label>Tamaño letra</label><input type="number" min="12" max="64" value="${el.fontSize || 16}" data-st-input="free-field" data-a="${i}" data-b="fontSize"></div>
                            <div class="field-group" style="margin:0;"><label>Ancho (px)</label><input type="number" min="120" max="800" value="${el.width || 280}" data-st-input="free-field" data-a="${i}" data-b="width"></div>
                        </div>
                        <div class="color-grid-2" style="margin-bottom:0.45rem;">
                            ${!el.noBox ? `<div class="field-group" style="margin:0;"><label>Fondo</label><input type="color" value="${el.bg && el.bg !== 'transparent' ? el.bg : '#271D3B'}" data-st-input="free-field" data-a="${i}" data-b="bg"></div>` : ''}
                            <div class="field-group" style="margin:0;"><label>Color Texto</label><input type="color" value="${el.color || '#f8fafc'}" data-st-input="free-field" data-a="${i}" data-b="color"></div>
                        </div>
                        ${srHtml}
                        ${smHtml}
                        <button type="button" class="st-btn st-btn-danger" style="padding:0.22rem 0.55rem;font-size:0.72rem;margin-top:0.5rem;" data-st-click="del-free" data-a="${i}">Quitar</button>
                    </div>`;
            }
            if (el.kind === 'button') {
                return `
                    <div class="item-editor-box${foc}">
                        <strong style="display:flex;align-items:center;gap:0.4rem;font-size:0.75rem;color:var(--st-lime);margin-bottom:0.4rem;">Botón #${i + 1}${editPillFree}</strong>
                        <div class="field-group"><label>Texto</label><input type="text" value="${escHtml(el.label)}" data-st-input="free-field" data-a="${i}" data-b="label"></div>
                        <div class="field-group"><label>Enlace</label><input type="text" value="${escHtml(el.href)}" data-st-input="free-field" data-a="${i}" data-b="href"></div>
                        ${renderSelectorIconosHtml({ targetSpec: 'free:' + i, currentIcon: el.icon || '', showPos: true, currentPos: el.iconPos || 'left', titulo: 'Icono' })}
                        <div class="color-grid-2" style="margin-bottom:0.45rem;">
                            <div class="field-group" style="margin:0;"><label>Color Botón</label><input type="color" value="${el.bg || proyecto.primary}" data-st-input="free-field" data-a="${i}" data-b="bg"></div>
                            <div class="field-group" style="margin:0;"><label>Color Texto</label><input type="color" value="${el.color || '#ffffff'}" data-st-input="free-field" data-a="${i}" data-b="color"></div>
                        </div>
                        <div class="field-group"><label>Tamaño (${el.btnSize || 15}px)</label><input type="range" min="12" max="24" value="${el.btnSize || 15}" data-st-input="free-field" data-a="${i}" data-b="btnSize"></div>
                        ${srHtml}
                        ${smHtml}
                        <button type="button" class="st-btn st-btn-danger" style="padding:0.22rem 0.55rem;font-size:0.72rem;margin-top:0.5rem;" data-st-click="del-free" data-a="${i}">Quitar</button>
                    </div>`;
            }
            if (el.kind === 'icon') {
                return `
                    <div class="item-editor-box${foc}">
                        <strong style="display:flex;align-items:center;gap:0.4rem;font-size:0.75rem;color:var(--st-lime);margin-bottom:0.4rem;">Icono / Botón de Icono #${i + 1}${editPillFree}</strong>
                        ${renderSelectorIconosHtml({ targetSpec: 'free:' + i, currentIcon: el.icon || 'rocket', showPos: false, titulo: 'Icono SVG' })}
                        <div class="field-group" style="margin-bottom:0.45rem;">
                            <label style="display:flex;align-items:center;gap:0.45rem;cursor:pointer;color:var(--st-text);">
                                <input type="checkbox" style="width:auto;" ${el.noBg ? 'checked' : ''} data-st-change="free-bool" data-a="${i}" data-b="noBg">
                                Sin fondo (solo icono transparente)
                            </label>
                        </div>
                        <div class="color-grid-2" style="margin-bottom:0.45rem;">
                            <div class="field-group" style="margin:0;"><label>Color Icono</label><input type="color" value="${el.color || '#ffffff'}" data-st-input="free-field" data-a="${i}" data-b="color"></div>
                            ${!el.noBg ? `<div class="field-group" style="margin:0;"><label>Fondo</label><input type="color" value="${el.bg || proyecto.primary}" data-st-input="free-field" data-a="${i}" data-b="bg"></div>` : ''}
                        </div>
                        <div class="field-group"><label>Tamaño del icono (${el.size || 28}px)</label><input type="range" min="16" max="72" value="${el.size || 28}" data-st-input="free-field" data-a="${i}" data-b="size"></div>
                        <div class="field-group"><label>Relleno interno (${el.pad ?? 14}px)</label><input type="range" min="0" max="36" value="${el.pad ?? 14}" data-st-input="free-field" data-a="${i}" data-b="pad"></div>
                        <div class="field-group"><label>Redondeado (${el.radius ?? 50}% — 50% = círculo)</label><input type="range" min="0" max="50" value="${el.radius ?? 50}" data-st-input="free-field" data-a="${i}" data-b="radius"></div>
                        <div class="field-group"><label>Enlace / Acción (opcional)</label><input type="text" placeholder="Ej. #contacto o https://wa.me/..." value="${escHtml(el.href || '')}" data-st-input="free-field" data-a="${i}" data-b="href"></div>
                        ${srHtml}
                        ${smHtml}
                        <button type="button" class="st-btn st-btn-danger" style="padding:0.22rem 0.55rem;font-size:0.72rem;margin-top:0.5rem;" data-st-click="del-free" data-a="${i}">Quitar</button>
                    </div>`;
            }
            return `
                <div class="item-editor-box${foc}">
                    <strong style="display:flex;align-items:center;gap:0.4rem;font-size:0.75rem;color:var(--st-lime);margin-bottom:0.4rem;">Imagen #${i + 1}${editPillFree}</strong>
                    <div class="img-upload-box" style="margin-bottom:0.45rem;">
                        ${el.src ? `<img src="${escHtml(resolverMediaUrl(el.src))}" alt="">` : '<small style="color:var(--st-muted);display:block;margin-bottom:0.35rem;">Sin imagen</small>'}
                        <div style="display:flex;gap:0.35rem;justify-content:center;flex-wrap:wrap;">
                            <label class="st-btn st-btn-outline" style="padding:0.24rem 0.55rem;font-size:0.72rem;margin:0;cursor:pointer;">Subir Imagen<input type="file" accept="image/webp,image/png,image/jpeg,image/svg+xml,image/avif,image/*" style="display:none;" data-st-change="upload-free-img" data-a="${i}"></label>
                            <button type="button" class="st-btn st-btn-outline" style="padding:0.24rem 0.55rem;font-size:0.72rem;" data-st-click="pick-media" data-a="free-img" data-b="${i}">Biblioteca</button>
                        </div>
                    </div>
                    <div class="field-group"><label>Ancho (${el.width || 220}px)</label><input type="range" min="60" max="780" value="${el.width || 220}" data-st-input="free-field" data-a="${i}" data-b="width"></div>
                    <div class="field-group"><label>Rotación (${Number(el.rotate || 0)}°)</label><input type="range" min="0" max="360" value="${Number(el.rotate || 0)}" data-st-input="free-field" data-a="${i}" data-b="rotate"></div>
                    ${srHtml}
                    ${smHtml}
                    <button type="button" class="st-btn st-btn-danger" style="padding:0.22rem 0.55rem;font-size:0.72rem;margin-top:0.5rem;" data-st-click="del-free" data-a="${i}">Quitar</button>
                </div>`;
        }).join('');
        contenidoHtml = `
            <div class="field-group">
                <label>Agregar elementos a este contenedor:</label>
                <div style="display:grid; grid-template-columns:repeat(2,1fr); gap:0.4rem;">
                    <button type="button" class="st-btn st-btn-lime" style="justify-content:center;padding:0.4rem 0.3rem;font-size:0.74rem;" data-st-click="add-free" data-a="plain">+ Texto sin cuadro</button>
                    <button type="button" class="st-btn st-btn-outline" style="justify-content:center;padding:0.4rem 0.3rem;font-size:0.74rem;" data-st-click="add-free" data-a="text">+ Cuadro Texto</button>
                    <button type="button" class="st-btn st-btn-primary" style="justify-content:center;padding:0.4rem 0.3rem;font-size:0.74rem;" data-st-click="add-free" data-a="button">+ Botón</button>
                    <button type="button" class="st-btn st-btn-outline" style="justify-content:center;padding:0.4rem 0.3rem;font-size:0.74rem;" data-st-click="add-free" data-a="image">+ Imagen</button>
                    <button type="button" class="st-btn st-btn-outline" style="grid-column:1 / -1; justify-content:center;padding:0.42rem 0.4rem;font-size:0.74rem;" data-st-click="add-free" data-a="icon">+ Icono / Botón de Icono SVG</button>
                </div>
            </div>
            ${renderControlesAlturaBloqueHtml(b)}
            ${elemsHtml}
        `;
    } else if (b.type === 'navbar') {
        const navShapeCur = b.navShape || 'classic';
        const opcionesPaginas = (proyecto.pages || []).map(pg => {
            const ep = pg.slug === 'index' ? './index.html' : `./${pg.slug}.html`;
            return { label: `${pg.name} (${ep})`, href: ep };
        });
        const linksHtml = (b.links || []).map((l, i) => renderTarjetaColapsableHtml({
            blockId: b.id,
            tipo: 'navlink',
            idx: i,
            titulo: `Enlace #${i + 1}`,
            previewTexto: l.label || '',
            deleteAct: 'del-navlink',
            deleteLabel: 'Quitar',
            bodyHtml: `
                <div class="field-group"><label>Texto del enlace</label><input type="text" value="${escHtml(l.label)}" data-st-input="navlink-field" data-a="${i}" data-b="label"></div>
                ${opcionesPaginas.length > 1 ? `
                <div class="field-group">
                    <label>Ir a ventana del proyecto</label>
                    <select data-st-change="navlink-page" data-a="${i}">
                        <option value="">— Personalizado / Ancla —</option>
                        ${opcionesPaginas.map(op => `<option value="${escHtml(op.href)}" ${l.href === op.href ? 'selected' : ''}>${escHtml(op.label)}</option>`).join('')}
                    </select>
                </div>` : ''}
                <div class="field-group" style="margin-bottom:0;"><label>Destino / Endpoint (ej. ./servicios.html o #contacto)</label><input type="text" value="${escHtml(l.href)}" data-st-input="navlink-field" data-a="${i}" data-b="href"></div>
            `
        })).join('');
        contenidoHtml = `
            <div class="item-editor-box" style="margin-bottom:0.75rem;">
                <strong style="display:block; font-size:0.76rem; color:var(--st-lime); margin-bottom:0.45rem;">Forma / Estilo y Color de la Barra</strong>
                <div class="field-group" style="margin-bottom:0.5rem;">
                    <select data-st-change="blk-field" data-a="navShape">
                        <option value="classic" ${navShapeCur === 'classic' ? 'selected' : ''}>1. Clásica (Ancho completo)</option>
                        <option value="floating-pill" ${navShapeCur === 'floating-pill' ? 'selected' : ''}>2. Cápsula Flotante (Pill redondeada)</option>
                        <option value="floating-card" ${navShapeCur === 'floating-card' ? 'selected' : ''}>3. Tarjeta Flotante (Esquinas suaves)</option>
                        <option value="centered" ${navShapeCur === 'centered' ? 'selected' : ''}>4. Logo Centrado (Editorial 2 filas)</option>
                        <option value="glass" ${navShapeCur === 'glass' ? 'selected' : ''}>5. Cristal Translúcido (Glassmorphism)</option>
                        <option value="minimal" ${navShapeCur === 'minimal' ? 'selected' : ''}>6. Minimalista (Fondo transparente)</option>
                    </select>
                </div>
                <div class="color-grid-2">
                    <div class="field-group" style="margin:0;"><label>Fondo Barra</label><input type="color" value="${b.customBg || proyecto.bg}" data-st-input="blk-field" data-a="customBg"></div>
                    <div class="field-group" style="margin:0;"><label>Texto / Marca</label><input type="color" value="${b.textColor || '#f8fafc'}" data-st-input="blk-field" data-a="textColor"></div>
                </div>
            </div>
            <div class="item-editor-box">
                <strong style="display:block; font-size:0.76rem; color:var(--st-lime); margin-bottom:0.45rem;">Logotipo (PNG / SVG / JPG)</strong>
                <div class="field-group" style="margin-bottom:0.45rem; display:flex; gap:0.35rem; flex-wrap:wrap; align-items:center;">
                    <input type="file" accept="image/webp,image/png,image/jpeg,image/svg+xml,image/avif,image/*" data-st-change="upload-nav-logo" style="flex:1; min-width:140px;">
                    <button type="button" class="st-btn st-btn-outline" style="padding:0.24rem 0.55rem; font-size:0.72rem;" data-st-click="pick-media" data-a="nav-logo" data-b="0">Biblioteca</button>
                </div>
                ${b.logoImage ? `
                    <div style="display:flex; align-items:center; justify-content:space-between; gap:0.5rem; margin-bottom:0.5rem; padding:0.4rem; background:var(--st-bg); border:1px solid var(--st-border); border-radius:6px;">
                        <img src="${escHtml(resolverMediaUrl(b.logoImage))}" alt="Logo" style="max-height:36px; max-width:120px; object-fit:contain;">
                        <button type="button" class="st-btn st-btn-danger" style="padding:0.24rem 0.55rem; font-size:0.72rem;" data-st-click="del-nav-logo">Quitar logo</button>
                    </div>
                    <div class="field-group" style="margin-bottom:0;">
                        <label>Alto del Logotipo</label>
                        <div class="range-row">
                            <input type="range" min="20" max="90" value="${Number(b.logoHeight || 36)}" data-st-input="blk-num" data-a="logoHeight" data-b="px">
                            <span class="range-val" id="val-logoHeight">${Number(b.logoHeight || 36)}px</span>
                        </div>
                    </div>
                ` : '<span style="font-size:0.72rem; color:var(--st-muted);">Tip: conserva transparencia en PNG/SVG. También puedes pegar con Ctrl+V.</span>'}
            </div>
            <div class="field-group"><label>Nombre / Marca (déjalo vacío si solo quieres el logo)</label><input type="text" value="${escHtml(b.brand || '')}" data-st-input="blk-field" data-a="brand"></div>
            <div class="field-group"><label>Botón Principal (opcional)</label><input type="text" value="${escHtml(b.ctaText || '')}" data-st-input="blk-field" data-a="ctaText"></div>
            <div class="field-group"><label>Destino del Botón</label><input type="text" value="${escHtml(b.ctaHref || '')}" data-st-input="blk-field" data-a="ctaHref"></div>
            ${renderSelectorIconosHtml({ targetSpec: 'blk', currentIcon: b.btnIcon || '', showPos: true, currentPos: b.btnIconPos || 'left', titulo: 'Icono del Botón CTA' })}
            <div class="item-editor-box">
                <strong style="display:block; font-size:0.76rem; color:var(--st-lime); margin-bottom:0.45rem;">Menú Móvil (Hamburguesa)</strong>
                <div class="field-group" style="margin-bottom:0.5rem;">
                    <label style="display:flex; align-items:center; gap:0.5rem; cursor:pointer; color:var(--st-text);">
                        <input type="checkbox" style="width:auto;" ${b.mobileMenu ? 'checked' : ''} data-st-change="blk-bool" data-a="mobileMenu">
                        Activar botón hamburguesa en móvil/tablet
                    </label>
                </div>
                ${b.mobileMenu ? `
                    <label style="display:block; font-size:0.72rem; color:var(--st-muted); margin-bottom:0.3rem;">Estilo del icono hamburguesa:</label>
                    <div class="burger-style-grid">
                        <button type="button" class="burger-style-btn ${b.mobileMenuStyle === 'menu' ? 'active' : ''}" data-st-click="burger-style" data-a="menu">${renderIconoSvg('menu', 16)}<span>Clásico</span></button>
                        <button type="button" class="burger-style-btn ${b.mobileMenuStyle === 'menu-alt' ? 'active' : ''}" data-st-click="burger-style" data-a="menu-alt">${renderIconoSvg('menu-alt', 16)}<span>2 líneas</span></button>
                        <button type="button" class="burger-style-btn ${b.mobileMenuStyle === 'grid' ? 'active' : ''}" data-st-click="burger-style" data-a="grid">${renderIconoSvg('grid', 16)}<span>Apps</span></button>
                        <button type="button" class="burger-style-btn ${b.mobileMenuStyle === 'more-vertical' ? 'active' : ''}" data-st-click="burger-style" data-a="more-vertical">${renderIconoSvg('more-vertical', 16)}<span>Puntos</span></button>
                    </div>
                    <div class="field-group" style="margin-bottom:0.35rem;">
                        <label>Posición del botón</label>
                        <select data-st-change="blk-field" data-a="mobileMenuPos">
                            <option value="right" ${b.mobileMenuPos !== 'left' ? 'selected' : ''}>Esquina derecha (estándar)</option>
                            <option value="left" ${b.mobileMenuPos === 'left' ? 'selected' : ''}>Esquina izquierda</option>
                        </select>
                    </div>
                    <small style="display:block; font-size:0.71rem; color:var(--st-muted); line-height:1.35;">Cambia arriba a <strong>Móvil</strong> o <strong>Tablet</strong> y haz clic en el botón hamburguesa para probar el menú desplegable.</small>
                ` : ''}
            </div>
            <div class="field-group">
                <label style="display:flex; align-items:center; gap:0.5rem; cursor:pointer; color:var(--st-text);">
                    <input type="checkbox" style="width:auto;" ${b.autoMinimize ? 'checked' : ''} data-st-change="blk-bool" data-a="autoMinimize">
                    Minimizar barra automáticamente al desplazarse
                </label>
            </div>
            ${linksHtml}
            <button type="button" class="st-btn st-btn-outline" style="width:100%; justify-content:center;" data-st-click="add-navlink">+ Agregar Enlace al Menú</button>
        `;
    } else if (b.type === 'hero') {
        const tFs = Number(b.titleSize || 34);
        const sFs = Number(b.subtitleSize || 16);
        const align = b.textAlign || 'center';
        contenidoHtml = `
            <div class="field-group"><label>Título Principal</label><input type="text" value="${escHtml(b.title)}" data-st-input="blk-field" data-a="title"></div>
            <div class="field-group"><label>Subtítulo</label><textarea rows="3" data-st-input="blk-field" data-a="subtitle">${escHtml(b.subtitle)}</textarea></div>
            <div class="field-group">
                <label>Tamaño del Título</label>
                <div class="range-row">
                    <input type="range" min="20" max="68" value="${tFs}" data-st-input="blk-num" data-a="titleSize" data-b="px">
                    <span class="range-val" id="val-titleSize">${tFs}px</span>
                </div>
            </div>
            <div class="field-group">
                <label>Tamaño del Subtítulo</label>
                <div class="range-row">
                    <input type="range" min="12" max="28" value="${sFs}" data-st-input="blk-num" data-a="subtitleSize" data-b="px">
                    <span class="range-val" id="val-subtitleSize">${sFs}px</span>
                </div>
            </div>
            <div class="field-group">
                <label>Alineación</label>
                <select data-st-change="blk-field" data-a="textAlign">
                    <option value="left" ${align === 'left' ? 'selected' : ''}>Izquierda</option>
                    <option value="center" ${align === 'center' ? 'selected' : ''}>Centrado</option>
                    <option value="right" ${align === 'right' ? 'selected' : ''}>Derecha</option>
                </select>
            </div>
            <div class="field-group"><label>Texto del Botón</label><input type="text" value="${escHtml(b.ctaText)}" data-st-input="blk-field" data-a="ctaText"></div>
            <div class="field-group"><label>Enlace del Botón</label><input type="text" value="${escHtml(b.ctaHref)}" data-st-input="blk-field" data-a="ctaHref"></div>
            ${renderSelectorIconosHtml({ targetSpec: 'blk', currentIcon: b.btnIcon || '', showPos: true, currentPos: b.btnIconPos || 'left', titulo: 'Icono del Botón' })}
        `;
    } else if (b.type === 'textbox') {
        const boxes = Array.isArray(b.boxes) ? b.boxes : [];
        const boxesEdit = boxes.map((cx, i) => renderTarjetaColapsableHtml({
            blockId: b.id,
            tipo: 'box',
            idx: i,
            titulo: `${cx.noBox ? 'Texto libre' : 'Cuadro'} #${i + 1}`,
            previewTexto: cx.title || cx.body || '',
            deleteAct: boxes.length > 1 ? 'del-textbox' : '',
            deleteLabel: 'Quitar',
            bodyHtml: `
                <div class="field-group" style="margin-bottom:0.45rem;">
                    <label style="display:flex;align-items:center;gap:0.45rem;cursor:pointer;color:var(--st-text);">
                        <input type="checkbox" style="width:auto;" ${cx.noBox ? 'checked' : ''} data-st-change="box-bool" data-a="${i}" data-b="noBox">
                        Sin fondo ni borde (solo texto)
                    </label>
                </div>
                <div class="field-group"><label>Título</label><input type="text" value="${escHtml(cx.title || '')}" data-st-input="box-field" data-a="${i}" data-b="title"></div>
                <div class="field-group"><label>Texto</label><textarea rows="3" data-st-input="box-field" data-a="${i}" data-b="body">${escHtml(cx.body || '')}</textarea></div>
                <div class="field-group">
                    <label>Mover Horizontal (X)</label>
                    <div class="range-row">
                        <input type="range" id="range-boxX-${i}" min="-400" max="400" value="${Number(cx.offsetX || 0)}" data-st-input="box-field" data-a="${i}" data-b="offsetX">
                        <span class="range-val" id="val-boxX-${i}">${Number(cx.offsetX || 0)}px</span>
                    </div>
                </div>
                <div class="field-group">
                    <label>Mover Vertical (Y)</label>
                    <div class="range-row">
                        <input type="range" id="range-boxY-${i}" min="-250" max="250" value="${Number(cx.offsetY || 0)}" data-st-input="box-field" data-a="${i}" data-b="offsetY">
                        <span class="range-val" id="val-boxY-${i}">${Number(cx.offsetY || 0)}px</span>
                    </div>
                </div>
                ${!cx.noBox ? `<div class="color-grid-2" style="margin-bottom:0.45rem;">
                    <div class="field-group" style="margin:0;"><label>Fondo</label><input type="color" value="${cx.bg || '#271D3B'}" data-st-input="box-field" data-a="${i}" data-b="bg"></div>
                    <div class="field-group" style="margin:0;"><label>Borde</label><input type="color" value="${cx.borderColor || proyecto.accent}" data-st-input="box-field" data-a="${i}" data-b="borderColor"></div>
                </div>` : ''}
                ${renderControlesScrollRevealHtml(cx.reveal, cx.delay, 'box-reveal', 'box-field', i)}
                <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
                    <button type="button" class="st-btn st-btn-outline" style="padding:0.24rem 0.55rem; font-size:0.72rem;" data-st-click="reset-textbox" data-a="${i}">Centrar posición</button>
                </div>
            `
        })).join('');
        contenidoHtml = `
            <div class="field-group">
                <button type="button" class="st-btn st-btn-lime" style="width:100%; justify-content:center;" data-st-click="add-textbox">
                    + Agregar otro cuadro a la misma altura (${boxes.length}/4)
                </button>
            </div>
            ${boxesEdit}
            <div class="field-group">
                <label>Tamaño de Letra</label>
                <div class="range-row">
                    <input type="range" min="12" max="44" value="${b.fontSize}" data-st-input="blk-num" data-a="fontSize" data-b="px">
                    <span class="range-val" id="val-fontSize">${b.fontSize}px</span>
                </div>
            </div>
            <div class="field-group">
                <label>Ancho de la Fila</label>
                <div class="range-row">
                    <input type="range" min="30" max="100" step="5" value="${b.boxWidth}" data-st-input="blk-num" data-a="boxWidth" data-b="%">
                    <span class="range-val" id="val-boxWidth">${b.boxWidth}%</span>
                </div>
            </div>
            <div class="field-group">
                <label>Margen Interno</label>
                <div class="range-row">
                    <input type="range" min="10" max="60" value="${b.boxPadding}" data-st-input="blk-num" data-a="boxPadding" data-b="px">
                    <span class="range-val" id="val-boxPadding">${b.boxPadding}px</span>
                </div>
            </div>
            <div class="field-group">
                <label>Alineación</label>
                <select data-st-change="blk-field" data-a="textAlign">
                    <option value="left" ${b.textAlign === 'left' ? 'selected' : ''}>Izquierda</option>
                    <option value="center" ${b.textAlign === 'center' ? 'selected' : ''}>Centrado</option>
                    <option value="right" ${b.textAlign === 'right' ? 'selected' : ''}>Derecha</option>
                </select>
            </div>
        `;
    } else if (b.type === 'features' || b.type === 'catalog' || b.type === 'gallery') {
        const esCat = b.type === 'catalog';
        const esGal = b.type === 'gallery';
        const tipoLbl = esCat ? 'Producto' : esGal ? 'Foto' : 'Tarjeta';
        const itemsHtml = (b.items || []).map((it, i) => renderTarjetaColapsableHtml({
            blockId: b.id,
            tipo: 'item',
            idx: i,
            titulo: `${tipoLbl} #${i + 1}`,
            previewTexto: it.title || '',
            deleteAct: 'del-item',
            deleteLabel: 'Quitar',
            bodyHtml: `
                <div class="field-group"><label>Título</label><input type="text" value="${escHtml(it.title)}" data-st-input="item-field" data-a="${i}" data-b="title"></div>
                ${!esGal ? `<div class="field-group"><label>${b.type === 'features' && b.flipCards ? 'Descripción (o texto del reverso)' : 'Descripción'}</label><input type="text" value="${escHtml(it.desc || '')}" data-st-input="item-field" data-a="${i}" data-b="desc"></div>` : `<div class="field-group"><label>Información al ampliar (opcional)</label><textarea rows="2" placeholder="Déjalo vacío si solo quieres mostrar la imagen..." data-st-input="item-field" data-a="${i}" data-b="lightboxInfo">${escHtml(it.lightboxInfo || '')}</textarea></div>`}
                ${b.type === 'features' && b.flipCards ? `
                <div class="item-editor-box" style="margin-bottom:0.55rem; padding:0.55rem;">
                    <strong style="display:block;font-size:0.72rem;color:var(--st-lime);margin-bottom:0.35rem;">Reverso de la Tarjeta (Flip 3D)</strong>
                    <div class="field-group" style="margin-bottom:0.4rem;"><label>Título reverso (opcional)</label><input type="text" value="${escHtml(it.backTitle || '')}" placeholder="Si queda vacío usa el mismo título" data-st-input="item-field" data-a="${i}" data-b="backTitle"></div>
                    <div class="field-group" style="margin-bottom:0.4rem;"><label>Información detrás (opcional)</label><textarea rows="2" placeholder="Si queda vacío, la descripción de arriba pasa atrás..." data-st-input="item-field" data-a="${i}" data-b="backDesc">${escHtml(it.backDesc || '')}</textarea></div>
                    <div class="color-grid-2">
                        <div class="field-group" style="margin:0;"><label>Botón reverso</label><input type="text" value="${escHtml(it.backBtnText || '')}" placeholder="ej. Cotizar" data-st-input="item-field" data-a="${i}" data-b="backBtnText"></div>
                        <div class="field-group" style="margin:0;"><label>Enlace</label><input type="text" value="${escHtml(it.backBtnHref || '')}" placeholder="#contacto" data-st-input="item-field" data-a="${i}" data-b="backBtnHref"></div>
                    </div>
                </div>` : ''}
                ${esCat ? `<div class="field-group"><label>Precio ($ MXN)</label><input type="number" step="0.01" value="${Number(it.price || 0)}" data-st-input="item-field" data-a="${i}" data-b="price"></div>` : ''}
                <div class="field-group">
                    <label>Imagen (galería o Ctrl+V)</label>
                    <div class="img-upload-box">
                        ${it.image ? `<img src="${escHtml(resolverMediaUrl(it.image))}" alt="Foto">` : '<small style="color:var(--st-muted);display:block;margin-bottom:0.4rem;">Sin foto</small>'}
                        <div class="img-upload-actions">
                            <label class="st-btn st-btn-outline" style="padding:0.26rem 0.58rem; font-size:0.72rem; margin:0; cursor:pointer;">
                                Subir Foto
                                <input type="file" accept="image/webp,image/png,image/jpeg,image/svg+xml,image/avif,image/*" style="display:none;" data-st-change="upload-item-img" data-a="${i}">
                            </label>
                            <button type="button" class="st-btn st-btn-outline" style="padding:0.26rem 0.55rem; font-size:0.72rem;" data-st-click="pick-media" data-a="item-img" data-b="${i}">Biblioteca</button>
                            ${it.image ? `<button type="button" class="st-btn st-btn-danger" style="padding:0.26rem 0.55rem; font-size:0.72rem;" data-st-click="clear-item-img" data-a="${i}">Quitar</button>` : ''}
                        </div>
                    </div>
                </div>
                ${(it.offsetX || it.offsetY) ? `<button type="button" class="st-btn st-btn-outline" style="padding:0.25rem 0.6rem; font-size:0.74rem;" data-st-click="reset-card-pos" data-a="${b.id}" data-b="item" data-c="${i}">Centrar posición</button>` : ''}
            `
        })).join('');
        contenidoHtml = `
            <div class="field-group"><label>Título de Sección</label><input type="text" value="${escHtml(b.heading)}" data-st-input="blk-field" data-a="heading"></div>
            ${b.type === 'features' ? `
            <div class="item-editor-box" style="margin-bottom:0.65rem; padding:0.55rem 0.65rem;">
                <label style="display:flex;align-items:center;gap:0.45rem;font-size:0.78rem;color:var(--st-text);cursor:pointer;margin-bottom:${b.flipCards ? '0.45rem' : '0'};" data-help="Activa el efecto 3D de voltear tarjeta para revelar información adicional en la parte trasera.">
                    <input type="checkbox" style="width:auto;" ${b.flipCards ? 'checked' : ''} data-st-change="blk-bool" data-a="flipCards">
                    Activar efecto voltear (Flip 3D)
                </label>
                ${b.flipCards ? `
                <div class="field-group" style="margin:0;">
                    <label>Activación del giro</label>
                    <select data-st-change="blk-field" data-a="flipTrigger">
                        <option value="hover-click" ${b.flipTrigger !== 'click' ? 'selected' : ''}>Al pasar el mouse y al hacer clic</option>
                        <option value="click" ${b.flipTrigger === 'click' ? 'selected' : ''}>Solo al hacer clic / tocar</option>
                    </select>
                </div>` : ''}
            </div>` : ''}
            ${esGal ? `<div class="field-group"><label>Al hacer clic en la imagen (Ampliar)</label><select data-st-change="blk-field" data-a="lightboxLayout"><option value="none" ${(b.lightboxLayout || 'bottom') === 'none' ? 'selected' : ''}>Solo imagen (sin texto / en blanco)</option><option value="bottom" ${(b.lightboxLayout || 'bottom') === 'bottom' ? 'selected' : ''}>Información debajo de la imagen</option><option value="side" ${b.lightboxLayout === 'side' ? 'selected' : ''}>Información a un costado</option></select></div>` : ''}
            ${itemsHtml}
            <button type="button" class="st-btn st-btn-outline" style="width:100%; justify-content:center;" data-st-click="add-item">+ Agregar ${esCat ? 'Producto' : esGal ? 'Foto' : 'Tarjeta'}</button>
        `;
    } else if (b.type === 'gallery-showcase') {
        const est = b.galleryStyle || 'collections';
        const lbLayout = b.lightboxLayout || 'bottom';
        const itemsHtml = (b.items || []).map((it, i) => {
            const thumbs = Array.isArray(it.thumbs) ? it.thumbs : ['', '', ''];
            const thumbsEditor = est === 'collections' ? `
                <div class="field-group">
                    <label>3 Miniaturas de la Colección</label>
                    <div class="st-gal-thumb-editor-grid">
                        ${[0, 1, 2].map(ti => `
                            <div class="st-gal-thumb-slot">
                                ${thumbs[ti] ? `<img src="${escHtml(resolverMediaUrl(thumbs[ti]))}" alt="Mini ${ti + 1}">` : `<span>#${ti + 1}</span>`}
                                <label class="st-btn st-btn-outline" style="padding:0.18rem 0.35rem; font-size:0.65rem; margin:0; cursor:pointer; justify-content:center;">
                                    Subir
                                    <input type="file" accept="image/webp,image/png,image/jpeg,image/svg+xml,image/*" style="display:none;" data-st-change="upload-gal-thumb" data-a="${i}" data-b="${ti}">
                                </label>
                            </div>
                        `).join('')}
                    </div>
                </div>` : '';
            return renderTarjetaColapsableHtml({
                blockId: b.id,
                tipo: 'item',
                idx: i,
                titulo: `${it.category || 'Elemento'} #${i + 1}`,
                previewTexto: it.title || '',
                deleteAct: 'del-item',
                deleteLabel: 'Quitar',
                bodyHtml: `
                    <div class="field-group"><label>Título</label><input type="text" value="${escHtml(it.title || '')}" data-st-input="item-field" data-a="${i}" data-b="title"></div>
                    <div class="color-grid-2" style="margin-bottom:0.45rem;">
                        <div class="field-group" style="margin:0;"><label>Categoría (filtro)</label><input type="text" value="${escHtml(it.category || '')}" placeholder="Platillos, Bebidas..." data-st-input="item-field" data-a="${i}" data-b="category"></div>
                        ${est === 'collections'
                            ? `<div class="field-group" style="margin:0;"><label>Contador fotos</label><input type="text" value="${escHtml(it.count || '')}" placeholder="24, 144..." data-st-input="item-field" data-a="${i}" data-b="count"></div>`
                            : `<div class="field-group" style="margin:0;"><label>Precio (opcional)</label><input type="text" value="${escHtml(it.price || '')}" placeholder="$185" data-st-input="item-field" data-a="${i}" data-b="price"></div>`
                        }
                    </div>
                    ${est !== 'collections' ? `<div class="field-group"><label>Descripción breve</label><input type="text" value="${escHtml(it.desc || '')}" data-st-input="item-field" data-a="${i}" data-b="desc"></div>` : ''}
                    ${lbLayout !== 'none' ? `<div class="field-group"><label>Información al ampliar (opcional)</label><textarea rows="2" placeholder="Ingredientes, detalles o déjalo en blanco..." data-st-input="item-field" data-a="${i}" data-b="lightboxInfo">${escHtml(it.lightboxInfo ?? '')}</textarea></div>` : ''}
                    <div class="field-group">
                        <label>Foto Principal</label>
                        <div class="img-upload-box">
                            ${it.image ? `<img src="${escHtml(resolverMediaUrl(it.image))}" alt="Foto">` : '<small style="color:var(--st-muted);display:block;margin-bottom:0.35rem;">Sin foto principal</small>'}
                            <div class="img-upload-actions">
                                <label class="st-btn st-btn-outline" style="padding:0.24rem 0.55rem; font-size:0.72rem; margin:0; cursor:pointer;">
                                    Subir Foto
                                    <input type="file" accept="image/webp,image/png,image/jpeg,image/svg+xml,image/*" style="display:none;" data-st-change="upload-item-img" data-a="${i}">
                                </label>
                                <button type="button" class="st-btn st-btn-outline" style="padding:0.24rem 0.52rem; font-size:0.72rem;" data-st-click="pick-media" data-a="item-img" data-b="${i}">Biblioteca</button>
                                ${it.image ? `<button type="button" class="st-btn st-btn-danger" style="padding:0.24rem 0.52rem; font-size:0.72rem;" data-st-click="clear-item-img" data-a="${i}">Quitar</button>` : ''}
                            </div>
                        </div>
                    </div>
                    ${thumbsEditor}
                `
            });
        }).join('');
        contenidoHtml = `
            <div class="field-group">
                <label>Plantilla de Galería</label>
                <select data-st-change="blk-field" data-a="galleryStyle">
                    <option value="collections" ${est === 'collections' ? 'selected' : ''}>Colecciones con Filtros (1 foto + 3 miniaturas)</option>
                    <option value="menu-grid" ${est === 'menu-grid' ? 'selected' : ''}>Menú / Carta Visual (con precio y categoría)</option>
                    <option value="bento" ${est === 'bento' ? 'selected' : ''}>Mosaico Bento Editorial</option>
                    <option value="portfolio-mosaic" ${est === 'portfolio-mosaic' ? 'selected' : ''}>Portafolio Mosaico (Estilo Revista / Fotografía)</option>
                    <option value="staggered-cards" ${est === 'staggered-cards' ? 'selected' : ''}>Apertura Temporizada (Cascada Vertical 3:4)</option>
                    <option value="polaroid" ${est === 'polaroid' ? 'selected' : ''}>Tarjetas Fotográficas</option>
                </select>
            </div>
            <div class="field-group">
                <label>Al hacer clic en la imagen (Ampliar)</label>
                <select data-st-change="blk-field" data-a="lightboxLayout">
                    <option value="none" ${lbLayout === 'none' ? 'selected' : ''}>Solo imagen (sin texto / en blanco)</option>
                    <option value="bottom" ${lbLayout === 'bottom' ? 'selected' : ''}>Información debajo de la imagen</option>
                    <option value="side" ${lbLayout === 'side' ? 'selected' : ''}>Información a un costado</option>
                </select>
            </div>
            <div class="field-group"><label>Título de Sección</label><input type="text" value="${escHtml(b.heading || '')}" data-st-input="blk-field" data-a="heading"></div>
            <div class="field-group"><label>Subtítulo</label><input type="text" value="${escHtml(b.subtitle || '')}" data-st-input="blk-field" data-a="subtitle"></div>
            ${itemsHtml}
            <button type="button" class="st-btn st-btn-outline" style="width:100%; justify-content:center;" data-st-click="add-item">+ Agregar Colección / Platillo</button>
        `;
    } else if (b.type === 'restaurant-pos') {
        const dishesHtml = (b.dishes || []).map((d, i) => `
            <div class="item-editor-box">
                <strong style="display:block;font-size:0.75rem;color:var(--st-lime);margin-bottom:0.4rem;">Platillo #${i + 1}</strong>
                <div class="field-group"><label>Nombre</label><input type="text" value="${escHtml(d.nombre)}" data-st-input="dish-field" data-a="${i}" data-b="nombre"></div>
                <div class="color-grid-2" style="margin-bottom:0.45rem;">
                    <div class="field-group" style="margin:0;"><label>Categoría</label><input type="text" value="${escHtml(d.categoria)}" data-st-input="dish-field" data-a="${i}" data-b="categoria"></div>
                    <div class="field-group" style="margin:0;"><label>SKU</label><input type="text" value="${escHtml(d.sku)}" data-st-input="dish-field" data-a="${i}" data-b="sku"></div>
                </div>
                <div class="color-grid-2" style="margin-bottom:0.45rem;">
                    <div class="field-group" style="margin:0;"><label>Costo ($)</label><input type="number" step="0.5" value="${Number(d.costo)}" data-st-input="dish-field" data-a="${i}" data-b="costo"></div>
                    <div class="field-group" style="margin:0;"><label>Precio ($)</label><input type="number" step="0.5" value="${Number(d.precio)}" data-st-input="dish-field" data-a="${i}" data-b="precio"></div>
                </div>
                <button type="button" class="st-btn st-btn-danger" style="padding:0.22rem 0.55rem;font-size:0.72rem;" data-st-click="del-dish" data-a="${i}">Quitar platillo</button>
            </div>
        `).join('');
        contenidoHtml = `
            <div class="field-group"><label>Título del Módulo</label><input type="text" value="${escHtml(b.heading)}" data-st-input="blk-field" data-a="heading"></div>
            <div class="color-grid-2" style="margin-bottom:0.6rem;">
                <div class="field-group" style="margin:0;"><label>IVA (%)</label><input type="number" min="0" max="30" value="${Number(b.ivaPct)}" data-st-input="blk-num" data-a="ivaPct" data-b="%"></div>
                <div class="field-group" style="margin:0;"><label>Propina (%)</label><input type="number" min="0" max="30" value="${Number(b.propinaPct)}" data-st-input="blk-num" data-a="propinaPct" data-b="%"></div>
            </div>
            ${dishesHtml}
            <button type="button" class="st-btn st-btn-lime" style="width:100%;justify-content:center;" data-st-click="add-dish">+ Agregar Platillo</button>
        `;
    } else if (b.type === 'inventory-pos') {
        const prodsHtml = (b.products || []).map((p, i) => `
            <div class="item-editor-box">
                <strong style="display:block;font-size:0.75rem;color:var(--st-lime);margin-bottom:0.4rem;">Producto #${i + 1}</strong>
                <div class="color-grid-2" style="margin-bottom:0.45rem;">
                    <div class="field-group" style="margin:0;"><label>SKU</label><input type="text" value="${escHtml(p.sku)}" data-st-input="inv-field" data-a="${i}" data-b="sku"></div>
                    <div class="field-group" style="margin:0;"><label>Stock</label><input type="number" min="0" value="${Number(p.stock)}" data-st-input="inv-field" data-a="${i}" data-b="stock"></div>
                </div>
                <div class="field-group"><label>Nombre</label><input type="text" value="${escHtml(p.nombre)}" data-st-input="inv-field" data-a="${i}" data-b="nombre"></div>
                <div class="color-grid-2" style="margin-bottom:0.45rem;">
                    <div class="field-group" style="margin:0;"><label>Costo ($)</label><input type="number" step="0.5" value="${Number(p.costo)}" data-st-input="inv-field" data-a="${i}" data-b="costo"></div>
                    <div class="field-group" style="margin:0;"><label>Precio ($)</label><input type="number" step="0.5" value="${Number(p.precio)}" data-st-input="inv-field" data-a="${i}" data-b="precio"></div>
                </div>
                <button type="button" class="st-btn st-btn-danger" style="padding:0.22rem 0.55rem;font-size:0.72rem;" data-st-click="del-inv" data-a="${i}">Quitar producto</button>
            </div>
        `).join('');
        contenidoHtml = `
            <div class="field-group"><label>Título del Inventario</label><input type="text" value="${escHtml(b.heading)}" data-st-input="blk-field" data-a="heading"></div>
            ${prodsHtml}
            <button type="button" class="st-btn st-btn-lime" style="width:100%;justify-content:center;" data-st-click="add-inv">+ Agregar Producto</button>
        `;
    } else if (b.type === 'checklist-table') {
        const cols = Array.isArray(b.columns) ? b.columns : crearColumnasChecklist(6);
        const colsEditHtml = cols.map((c, i) => `
            <div style="display:grid; grid-template-columns:1fr 94px; gap:0.35rem; margin-bottom:0.35rem;">
                <input type="text" value="${escHtml(c.name)}" data-st-input="chk-col" data-a="${i}" data-b="name" placeholder="Columna ${i + 1}" style="padding:0.32rem 0.5rem; font-size:0.76rem;">
                <select data-st-change="chk-col" data-a="${i}" data-b="type" style="padding:0.32rem 0.35rem; font-size:0.74rem;">
                    <option value="check" ${c.type === 'check' ? 'selected' : ''}>Check</option>
                    <option value="text" ${c.type === 'text' ? 'selected' : ''}>Texto</option>
                    <option value="number" ${c.type === 'number' ? 'selected' : ''}>Número</option>
                    <option value="status" ${c.type === 'status' ? 'selected' : ''}>Estado</option>
                </select>
            </div>
        `).join('');
        contenidoHtml = `
            <div class="field-group"><label>Título de la Tabla</label><input type="text" value="${escHtml(b.heading)}" data-st-input="blk-field" data-a="heading"></div>
            <div class="item-editor-box">
                <strong style="display:block;font-size:0.75rem;color:var(--st-lime);margin-bottom:0.45rem;">Columnas (1 a 50)</strong>
                <div style="display:flex; gap:0.35rem; align-items:center; margin-bottom:0.45rem;">
                    <input type="number" min="1" max="50" value="${cols.length}" data-st-change="chk-col-count" style="width:76px; padding:0.36rem 0.5rem;">
                    <button type="button" class="live-copy-btn" data-st-click="chk-preset-cols" data-a="6">6 cols</button>
                    <button type="button" class="live-copy-btn" data-st-click="chk-preset-cols" data-a="15">15 cols</button>
                    <button type="button" class="live-copy-btn" data-st-click="chk-preset-cols" data-a="45">45 cols</button>
                </div>
                <div style="max-height:220px; overflow-y:auto; padding-right:2px;">${colsEditHtml}</div>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.4rem;">
                <button type="button" class="st-btn st-btn-lime" style="justify-content:center;font-size:0.74rem;" data-st-click="chk-add-row">+ Agregar Fila</button>
                <button type="button" class="st-btn st-btn-outline" style="justify-content:center;font-size:0.74rem;" data-st-click="chk-del-row">Quitar última fila</button>
            </div>
        `;
    } else if (b.type === 'whatsapp-quote') {
        contenidoHtml = `
            <div class="field-group"><label>Título</label><input type="text" value="${escHtml(b.heading)}" data-st-input="blk-field" data-a="heading"></div>
            <div class="field-group"><label>Subtítulo</label><textarea rows="2" data-st-input="blk-field" data-a="subtitle">${escHtml(b.subtitle || '')}</textarea></div>
            <div class="field-group"><label>Número de WhatsApp (con código de país, sin +)</label><input type="text" value="${escHtml(b.phone || '')}" data-st-input="blk-field" data-a="phone" placeholder="5215665920794"></div>
            <div class="field-group"><label>Mensaje inicial</label><input type="text" value="${escHtml(b.introMsg || '')}" data-st-input="blk-field" data-a="introMsg"></div>
            <div class="field-group"><label>Opciones de Servicio / Producto (una por línea)</label><textarea rows="4" data-st-input="blk-field" data-a="servicesText">${escHtml(b.servicesText || '')}</textarea></div>
            <div class="field-group"><label>Texto del Botón</label><input type="text" value="${escHtml(b.buttonText || '')}" data-st-input="blk-field" data-a="buttonText"></div>
            ${renderSelectorIconosHtml({ targetSpec: 'blk', currentIcon: b.btnIcon || 'whatsapp', showPos: true, currentPos: b.btnIconPos || 'left', titulo: 'Icono del Botón' })}
        `;
    } else if (b.type === 'pricing-table') {
        const plansHtml = (b.plans || []).map((pl, i) => renderTarjetaColapsableHtml({
            blockId: b.id,
            tipo: 'plan',
            idx: i,
            titulo: `Plan #${i + 1}`,
            previewTexto: pl.title || '',
            deleteAct: 'del-plan',
            deleteLabel: 'Quitar',
            bodyHtml: `
                <div class="color-grid-2" style="margin-bottom:0.4rem;">
                    <div class="field-group" style="margin:0;"><label>Nombre</label><input type="text" value="${escHtml(pl.title)}" data-st-input="plan-field" data-a="${i}" data-b="title"></div>
                    <div class="field-group" style="margin:0;"><label>Etiqueta (opcional)</label><input type="text" value="${escHtml(pl.badge || '')}" placeholder="Más Popular" data-st-input="plan-field" data-a="${i}" data-b="badge"></div>
                </div>
                <div class="color-grid-2" style="margin-bottom:0.4rem;">
                    <div class="field-group" style="margin:0;"><label>Precio</label><input type="text" value="${escHtml(pl.price)}" data-st-input="plan-field" data-a="${i}" data-b="price"></div>
                    <div class="field-group" style="margin:0;"><label>Periodo</label><input type="text" value="${escHtml(pl.period || '')}" data-st-input="plan-field" data-a="${i}" data-b="period"></div>
                </div>
                <div class="field-group"><label>Beneficios (uno por línea)</label><textarea rows="3" data-st-input="plan-field" data-a="${i}" data-b="featuresText">${escHtml(pl.featuresText || '')}</textarea></div>
                <div class="color-grid-2" style="margin-bottom:0.4rem;">
                    <div class="field-group" style="margin:0;"><label>Texto Botón</label><input type="text" value="${escHtml(pl.btnText || '')}" data-st-input="plan-field" data-a="${i}" data-b="btnText"></div>
                    <div class="field-group" style="margin:0;"><label>Enlace</label><input type="text" value="${escHtml(pl.btnHref || '#contacto')}" data-st-input="plan-field" data-a="${i}" data-b="btnHref"></div>
                </div>
                <div class="field-group" style="margin-bottom:0.45rem;">
                    <label style="display:flex;align-items:center;gap:0.45rem;cursor:pointer;color:var(--st-text);">
                        <input type="checkbox" style="width:auto;" ${pl.featured ? 'checked' : ''} data-st-change="plan-bool" data-a="${i}" data-b="featured">
                        Destacar este plan (borde y color acento)
                    </label>
                </div>
                ${(pl.offsetX || pl.offsetY) ? `<button type="button" class="st-btn st-btn-outline" style="padding:0.22rem 0.55rem;font-size:0.72rem;" data-st-click="reset-card-pos" data-a="${b.id}" data-b="plan" data-c="${i}">Centrar posición</button>` : ''}
            `
        })).join('');
        contenidoHtml = `
            <div class="field-group"><label>Título de Precios</label><input type="text" value="${escHtml(b.heading)}" data-st-input="blk-field" data-a="heading"></div>
            <div class="field-group"><label>Subtítulo</label><input type="text" value="${escHtml(b.subtitle || '')}" data-st-input="blk-field" data-a="subtitle"></div>
            ${plansHtml}
            <button type="button" class="st-btn st-btn-lime" style="width:100%;justify-content:center;" data-st-click="add-plan">+ Agregar Plan</button>
        `;
    } else if (b.type === 'faq-accordion') {
        const faqsHtml = (b.items || []).map((it, i) => renderTarjetaColapsableHtml({
            blockId: b.id,
            tipo: 'faq',
            idx: i,
            titulo: `Pregunta #${i + 1}`,
            previewTexto: it.q || '',
            deleteAct: 'del-faq',
            deleteLabel: 'Quitar',
            bodyHtml: `
                <div class="field-group"><label>Pregunta</label><input type="text" value="${escHtml(it.q)}" data-st-input="faq-field" data-a="${i}" data-b="q"></div>
                <div class="field-group" style="margin-bottom:0;"><label>Respuesta</label><textarea rows="2" data-st-input="faq-field" data-a="${i}" data-b="a">${escHtml(it.a)}</textarea></div>
            `
        })).join('');
        contenidoHtml = `
            <div class="field-group"><label>Título FAQ</label><input type="text" value="${escHtml(b.heading)}" data-st-input="blk-field" data-a="heading"></div>
            ${faqsHtml}
            <button type="button" class="st-btn st-btn-lime" style="width:100%;justify-content:center;" data-st-click="add-faq">+ Agregar Pregunta</button>
        `;
    } else if (b.type === 'image-carousel') {
        const estiloCur = b.carouselStyle || 'classic';
        const transCur = b.transition || 'slide';
        const carH = Number(b.carouselHeight || 340);
        const carW = Number(b.carouselWidthPct || 100);
        const slidesHtml = (b.slides || []).map((sl, i) => renderTarjetaColapsableHtml({
            blockId: b.id,
            tipo: 'slide',
            idx: i,
            titulo: `Slide #${i + 1}`,
            previewTexto: sl.title || '',
            deleteAct: 'del-slide',
            deleteLabel: 'Quitar',
            bodyHtml: `
                ${sl.image ? `<img src="${escHtml(resolverMediaUrl(sl.image))}" alt="" style="width:100%;height:72px;object-fit:cover;border-radius:6px;margin-bottom:0.4rem;">` : ''}
                <div style="margin-bottom:0.4rem; display:flex; gap:0.35rem; flex-wrap:wrap;">
                    <label class="st-btn st-btn-outline" style="padding:0.24rem 0.55rem;font-size:0.72rem;margin:0;cursor:pointer;">Subir imagen (WebP auto)<input type="file" accept="image/webp,image/png,image/jpeg,image/svg+xml,image/avif,image/*" style="display:none;" data-st-change="upload-slide-img" data-a="${i}"></label>
                    <button type="button" class="st-btn st-btn-outline" style="padding:0.24rem 0.55rem;font-size:0.72rem;" data-st-click="pick-media" data-a="slide-img" data-b="${i}">Biblioteca</button>
                </div>
                <div class="field-group"><label>o URL de imagen</label><input type="text" value="${sl.image && !sl.image.startsWith('data:') && !sl.image.startsWith('media://') ? escHtml(sl.image) : ''}" placeholder="./images/foto.webp" data-st-input="slide-field" data-a="${i}" data-b="image"></div>
                <div class="field-group"><label>Título</label><input type="text" value="${escHtml(sl.title || '')}" data-st-input="slide-field" data-a="${i}" data-b="title"></div>
                <div class="field-group" style="margin-bottom:0;"><label>Subtítulo</label><input type="text" value="${escHtml(sl.subtitle || '')}" data-st-input="slide-field" data-a="${i}" data-b="subtitle"></div>
            `
        })).join('');
        contenidoHtml = `
            <div class="field-group"><label>Título del Carrusel</label><input type="text" value="${escHtml(b.heading || '')}" data-st-input="blk-field" data-a="heading"></div>
            <div class="item-editor-box" style="margin-bottom:0.85rem;">
                <strong style="display:block;font-size:0.75rem;color:var(--st-lime);margin-bottom:0.45rem;">Estilo de Galería, Animación y Tamaño</strong>
                <div class="field-group">
                    <label>Estilo de Galería (6 modelos)</label>
                    <select data-st-change="blk-field" data-a="carouselStyle">
                        <option value="classic" ${estiloCur === 'classic' ? 'selected' : ''}>1. Clásico / Minimalista</option>
                        <option value="peek" ${estiloCur === 'peek' ? 'selected' : ''}>2. Peek Infinito (estilo Flickity)</option>
                        <option value="split-parts" ${estiloCur === 'split-parts' ? 'selected' : ''}>3. Mosaico Fragmentado (4/5/9 partes 3D)</option>
                        <option value="diagonal-blur" ${estiloCur === 'diagonal-blur' ? 'selected' : ''}>4. Corte Diagonal + Fondo Desenfocado</option>
                        <option value="thumbs-side" ${estiloCur === 'thumbs-side' ? 'selected' : ''}>5. Principal + Miniaturas Laterales (Swiper)</option>
                        <option value="coverflow-3d" ${estiloCur === 'coverflow-3d' ? 'selected' : ''}>6. Coverflow 3D (Perspectiva Editorial)</option>
                    </select>
                </div>
                <div class="field-group">
                    <label>Efecto al cambiar de imagen</label>
                    <select data-st-change="blk-field" data-a="transition">
                        <option value="slide" ${transCur === 'slide' ? 'selected' : ''}>Deslizamiento lateral (Slide)</option>
                        <option value="fade" ${transCur === 'fade' ? 'selected' : ''}>Desvanecimiento suave (Crossfade)</option>
                        <option value="zoom" ${transCur === 'zoom' ? 'selected' : ''}>Zoom suave (Ken Burns)</option>
                        <option value="flip" ${transCur === 'flip' ? 'selected' : ''}>Volteo 3D (Flip)</option>
                        <option value="slide-up" ${transCur === 'slide-up' ? 'selected' : ''}>Cortina vertical (Subir)</option>
                        <option value="none" ${transCur === 'none' ? 'selected' : ''}>Sin animación (Instantáneo)</option>
                    </select>
                </div>
                <div class="field-group">
                    <label>Alto del Carrusel</label>
                    <div class="range-row">
                        <input type="range" min="180" max="680" step="10" value="${carH}" data-st-input="blk-num" data-a="carouselHeight" data-b="px">
                        <span class="range-val" id="val-carouselHeight">${carH}px</span>
                    </div>
                </div>
                <div class="field-group">
                    <label>Ancho del Carrusel</label>
                    <div class="range-row">
                        <input type="range" min="40" max="100" step="2" value="${carW}" data-st-input="blk-num" data-a="carouselWidthPct" data-b="%">
                        <span class="range-val" id="val-carouselWidthPct">${carW}%</span>
                    </div>
                </div>
                <button type="button" class="st-btn st-btn-outline" style="width:100%;justify-content:center;padding:0.32rem;" data-st-click="car-nav" data-a="${b.id}" data-b="1">Probar Transición</button>
            </div>
            <div class="field-group">
                <label style="display:flex;align-items:center;gap:0.45rem;cursor:pointer;color:var(--st-text);">
                    <input type="checkbox" style="width:auto;" ${b.autoplay ? 'checked' : ''} data-st-change="blk-bool" data-a="autoplay">
                    Autoplay automático
                </label>
            </div>
            ${b.autoplay ? `<div class="field-group"><label>Intervalo (${Number(b.intervalSec || 4)} seg)</label><input type="range" min="2" max="12" value="${Number(b.intervalSec || 4)}" data-st-input="blk-num" data-a="intervalSec" data-b="s"></div>` : ''}
            ${slidesHtml}
            <button type="button" class="st-btn st-btn-lime" style="width:100%;justify-content:center;" data-st-click="add-slide">+ Agregar Slide</button>
        `;
    } else if (b.type === 'booking-agenda') {
        const cantCitas = Array.isArray(b.bookings) ? b.bookings.length : 0;
        contenidoHtml = `
            <div class="field-group"><label>Título de la Agenda</label><input type="text" value="${escHtml(b.heading || '')}" data-st-input="blk-field" data-a="heading"></div>
            <div class="field-group"><label>Subtítulo</label><textarea rows="2" data-st-input="blk-field" data-a="subtitle">${escHtml(b.subtitle || '')}</textarea></div>
            <div class="field-group"><label>WhatsApp para confirmar (con código de país, opcional)</label><input type="text" value="${escHtml(b.whatsappPhone || '')}" placeholder="5215665920794" data-st-input="blk-field" data-a="whatsappPhone"></div>
            <div class="field-group"><label>Duración de cada cita (minutos)</label><input type="number" min="10" max="240" step="5" value="${Number(b.durationMin || 45)}" data-st-input="blk-num" data-a="durationMin" data-b="m"></div>
            <div class="field-group">
                <label style="display:flex;align-items:center;gap:0.45rem;cursor:pointer;color:var(--st-text);">
                    <input type="checkbox" style="width:auto;" ${b.disableSundays ? 'checked' : ''} data-st-change="blk-bool" data-a="disableSundays">
                    Bloquear domingos en el calendario
                </label>
            </div>
            <div class="field-group"><label>Horarios disponibles (separados por coma)</label><textarea rows="2" data-st-input="blk-field" data-a="slotsText">${escHtml(b.slotsText || '')}</textarea></div>
            <div class="field-group"><label>Servicios / Motivos de cita (uno por línea)</label><textarea rows="3" data-st-input="blk-field" data-a="servicesText">${escHtml(b.servicesText || '')}</textarea></div>
            <div class="field-group">
                <button type="button" class="st-btn st-btn-outline" style="width:100%;justify-content:center;" data-st-click="ag-clear" data-a="${b.id}">Limpiar citas de prueba (${cantCitas})</button>
            </div>
        `;
    } else if (b.type === 'cta') {
        const tFs = Number(b.titleSize || 25);
        const sFs = Number(b.subtitleSize || 15);
        const align = b.textAlign || 'center';
        contenidoHtml = `
            <div class="field-group"><label>Título</label><input type="text" value="${escHtml(b.title)}" data-st-input="blk-field" data-a="title"></div>
            <div class="field-group"><label>Subtítulo</label><textarea rows="2" data-st-input="blk-field" data-a="subtitle">${escHtml(b.subtitle)}</textarea></div>
            <div class="field-group">
                <label>Tamaño del Título</label>
                <div class="range-row">
                    <input type="range" min="18" max="56" value="${tFs}" data-st-input="blk-num" data-a="titleSize" data-b="px">
                    <span class="range-val" id="val-titleSize">${tFs}px</span>
                </div>
            </div>
            <div class="field-group">
                <label>Tamaño del Subtítulo</label>
                <div class="range-row">
                    <input type="range" min="12" max="26" value="${sFs}" data-st-input="blk-num" data-a="subtitleSize" data-b="px">
                    <span class="range-val" id="val-subtitleSize">${sFs}px</span>
                </div>
            </div>
            <div class="field-group">
                <label>Alineación</label>
                <select data-st-change="blk-field" data-a="textAlign">
                    <option value="left" ${align === 'left' ? 'selected' : ''}>Izquierda</option>
                    <option value="center" ${align === 'center' ? 'selected' : ''}>Centrado</option>
                    <option value="right" ${align === 'right' ? 'selected' : ''}>Derecha</option>
                </select>
            </div>
            <div class="field-group"><label>Texto del Botón</label><input type="text" value="${escHtml(b.buttonText)}" data-st-input="blk-field" data-a="buttonText"></div>
            <div class="field-group"><label>Enlace / WhatsApp</label><input type="text" value="${escHtml(b.buttonHref)}" data-st-input="blk-field" data-a="buttonHref"></div>
            ${renderSelectorIconosHtml({ targetSpec: 'blk', currentIcon: b.btnIcon || '', showPos: true, currentPos: b.btnIconPos || 'left', titulo: 'Icono del Botón' })}
        `;
    } else {
        const fFs = Number(b.footerSize || 14);
        const fAlign = b.textAlign || 'center';
        contenidoHtml = `
            <div class="field-group"><label>Texto del Pie de Página</label><input type="text" value="${escHtml(b.text)}" data-st-input="blk-field" data-a="text"></div>
            <div class="field-group">
                <label>Tamaño de Letra</label>
                <div class="range-row">
                    <input type="range" min="11" max="26" value="${fFs}" data-st-input="blk-num" data-a="footerSize" data-b="px">
                    <span class="range-val" id="val-footerSize">${fFs}px</span>
                </div>
            </div>
            <div class="field-group">
                <label>Alineación</label>
                <select data-st-change="blk-field" data-a="textAlign">
                    <option value="left" ${fAlign === 'left' ? 'selected' : ''}>Izquierda</option>
                    <option value="center" ${fAlign === 'center' ? 'selected' : ''}>Centrado</option>
                    <option value="right" ${fAlign === 'right' ? 'selected' : ''}>Derecha</option>
                </select>
            </div>
        `;
    }

    cont.innerHTML = tabsHtml + contenidoHtml + `
        <div style="margin-top:1rem; padding-top:0.8rem; border-top:1px solid var(--st-border); display:grid; gap:0.45rem;">
            ${(b.offsetX || b.offsetY) ? `<button type="button" class="st-btn st-btn-outline" style="width:100%; justify-content:center;" data-st-click="reset-card-pos" data-a="${b.id}" data-b="tpl" data-c="0">Centrar posición del recuadro</button>` : ''}
            <button type="button" class="st-btn st-btn-danger" style="width:100%; justify-content:center;" data-st-click="del-block" data-a="${b.id}">
                Eliminar este Bloque
            </button>
        </div>
    `;
}

