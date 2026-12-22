// Módulo 1: Estado global, Historial Undo/Redo, Biblioteca de Medios, Overrides Responsive y Auth
// =========================================================================
// ROLICODE STUDIO — MOTOR VISUAL + RESIZE + IMÁGENES + ANIMACIONES + .ZIP
// =========================================================================

let proyecto = null;
let bloqueSeleccionadoId = null;
let objetoSeleccionado = null; // { blockId, tipo: 'free' | 'box' | 'capa-img', index }
let studioScrollObserver = null;
let viewportActual = 'desktop'; // 'desktop' | 'tablet' | 'mobile'
let stackSeleccionado = 'html';

const PROPS_RESPONSIVE = new Set([
    'x', 'y', 'w', 'h', 'width', 'minH', 'offsetX', 'offsetY', 'rotate',
    'fontSize', 'titleSize', 'subtitleSize', 'footerSize', 'btnSize',
    'paddingY', 'maxWidth', 'cardSize', 'boxWidth', 'boxPadding',
    'imgX', 'imgY', 'imgScale', 'carouselHeight', 'carouselWidthPct',
    'minHeight', 'textAlign', 'hiddenOnVp', 'cardMinH', 'imgH'
]);

function leerPropVp(obj, prop, fallback) {
    if (!obj) return fallback;
    if (viewportActual !== 'desktop' && obj.responsive?.[viewportActual]?.[prop] !== undefined) {
        return obj.responsive[viewportActual][prop];
    }
    return obj[prop] !== undefined ? obj[prop] : fallback;
}

function escribirPropVp(obj, prop, valor) {
    if (!obj) return;
    if (viewportActual !== 'desktop' && PROPS_RESPONSIVE.has(prop)) {
        if (!obj.responsive || typeof obj.responsive !== 'object') obj.responsive = {};
        if (!obj.responsive[viewportActual] || typeof obj.responsive[viewportActual] !== 'object') {
            obj.responsive[viewportActual] = {};
        }
        obj.responsive[viewportActual][prop] = valor;
    } else {
        obj[prop] = valor;
    }
}

function resolverObjetoParaVista(obj) {
    if (!obj || viewportActual === 'desktop' || !obj.responsive?.[viewportActual]) return obj;
    return { ...obj, ...obj.responsive[viewportActual] };
}

function restaurarOverridesBloqueVistaActual() {
    if (viewportActual === 'desktop') return;
    const b = obtenerBloqueActual();
    if (!b) return;
    if (b.responsive?.[viewportActual]) delete b.responsive[viewportActual];
    (b.shapes || []).forEach(s => { if (s.responsive?.[viewportActual]) delete s.responsive[viewportActual]; });
    (b.elements || []).forEach(e => { if (e.responsive?.[viewportActual]) delete e.responsive[viewportActual]; });
    (b.boxes || []).forEach(x => { if (x.responsive?.[viewportActual]) delete x.responsive[viewportActual]; });
    (b.items || []).forEach(it => { if (it.responsive?.[viewportActual]) delete it.responsive[viewportActual]; });
    (b.plans || []).forEach(pl => { if (pl.responsive?.[viewportActual]) delete pl.responsive[viewportActual]; });
    renderCanvas();
    renderInspector();
}

function generarCssResponsiveExport() {
    if (!proyecto?.blocks?.length) return '';
    const reglas = { tablet: [], mobile: [] };
    ['tablet', 'mobile'].forEach(vp => {
        proyecto.blocks.forEach(b => {
            const ov = b.responsive?.[vp];
            if (ov) {
                const decl = [];
                if (ov.hiddenOnVp) decl.push('display:none!important');
                if (ov.paddingY !== undefined) decl.push(`padding-top:${ov.paddingY}px!important;padding-bottom:${ov.paddingY}px!important`);
                if (ov.maxWidth !== undefined) decl.push(`max-width:${ov.maxWidth}px!important`);
                if (ov.textAlign !== undefined) decl.push(`text-align:${ov.textAlign}!important`);
                if (ov.offsetX !== undefined || ov.offsetY !== undefined) decl.push(`transform:translate(${Number(ov.offsetX || 0)}px,${Number(ov.offsetY || 0)}px)!important`);
                if (decl.length) reglas[vp].push(`[data-r-id="blk-${b.id}"]{${decl.join(';')}}`);
                if (ov.titleSize !== undefined) reglas[vp].push(`[data-r-id="blk-${b.id}"] h1,[data-r-id="blk-${b.id}"] h2{font-size:${ov.titleSize}px!important}`);
                if (ov.subtitleSize !== undefined) reglas[vp].push(`[data-r-id="blk-${b.id}"] p{font-size:${ov.subtitleSize}px!important}`);
                if (ov.footerSize !== undefined) reglas[vp].push(`[data-r-id="blk-${b.id}"]{font-size:${ov.footerSize}px!important}`);
                if (ov.imgX !== undefined || ov.imgY !== undefined || ov.imgScale !== undefined) {
                    const iD = [];
                    if (b.imgLayer === 'background') {
                        const ix = ov.imgX !== undefined ? ov.imgX : (b.imgX ?? 50);
                        const iy = ov.imgY !== undefined ? ov.imgY : (b.imgY ?? 50);
                        iD.push(`object-position:${ix}% ${iy}%!important`);
                    } else {
                        if (ov.imgX !== undefined) iD.push(`left:${ov.imgX}%!important`);
                        if (ov.imgY !== undefined) iD.push(`top:${ov.imgY}%!important`);
                        if (ov.imgScale !== undefined) iD.push(`width:${ov.imgScale}%!important`);
                    }
                    if (iD.length) reglas[vp].push(`[data-r-id="img-${b.id}"]{${iD.join(';')}}`);
                }
            }
            (b.shapes || []).forEach((sh, idx) => {
                const so = sh.responsive?.[vp];
                if (!so) return;
                const d = [];
                if (so.hiddenOnVp) d.push('display:none!important');
                if (so.x !== undefined) d.push(`left:${so.x}%!important`);
                if (so.y !== undefined) d.push(`top:${so.y}%!important`);
                if (so.w !== undefined) d.push(`width:${so.w}px!important`);
                if (so.h !== undefined) d.push(`height:${so.h}px!important`);
                if (so.rotate !== undefined) d.push(`transform:translate(-50%,-50%) rotate(${so.rotate}deg)!important`);
                if (d.length) reglas[vp].push(`[data-r-id="sh-${b.id}-${idx}"]{${d.join(';')}}`);
            });
            (b.elements || []).forEach((el, idx) => {
                const eo = el.responsive?.[vp];
                if (!eo) return;
                const d = [];
                if (eo.hiddenOnVp) d.push('display:none!important');
                if (eo.x !== undefined) d.push(`left:${eo.x}%!important`);
                if (eo.y !== undefined) d.push(`top:${eo.y}%!important`);
                if (eo.width !== undefined) d.push(`width:${eo.width}px!important`);
                if (eo.fontSize !== undefined) d.push(`font-size:${eo.fontSize}px!important`);
                if (d.length) reglas[vp].push(`[data-r-id="el-${b.id}-${idx}"]{${d.join(';')}}`);
            });
        });
    });
    let out = '';
    if (reglas.tablet.length) out += `\n@media (max-width: 1024px) {\n  ${reglas.tablet.join('\n  ')}\n}\n`;
    if (reglas.mobile.length) out += `\n@media (max-width: 640px) {\n  ${reglas.mobile.join('\n  ')}\n}\n`;
    return out;
}
let pestanaInspector = 'texto'; // 'texto' | 'colores' | 'formas' | 'diseno'
let pestanaForma = 'aspecto';   // 'aspecto' | 'texto' | 'movimiento' | '3d'
let codigoVivoFijado = false;
let previewSiteTheme = 'dark';  // 'dark' | 'light' para previsualizar el sitio diseñado
let codeInspectorAbierto = false;
let codeInspectorStack = 'html';
let codeInspectorArchivo = 'index.html';
let liveCodeContext = 'block'; // 'block' | 'global'
let ultimoSnippetLateralRaw = '';
const navDrawersAbiertos = {};
const faqAbiertos = {};
const carouselIndices = {};
const carouselDirs = {};
let carouselAnimandoId = null;
const tarjetasInspectorAbiertas = {};

function estaTarjetaAbierta(blockId, tipo, idx) {
    const key = `${blockId}:${tipo}:${idx}`;
    if (tarjetasInspectorAbiertas[key] !== undefined) return !!tarjetasInspectorAbiertas[key];
    return esObjetoSeleccionado(blockId, tipo, idx);
}

function alternarTarjetaInspector(blockId, tipo, idx) {
    const key = `${blockId}:${tipo}:${idx}`;
    const abiertoAhora = estaTarjetaAbierta(blockId, tipo, idx);
    tarjetasInspectorAbiertas[key] = !abiertoAhora;
    renderInspector();
}

function reordenarElementoDeBloque(blockId, tipo, fromIdx, toIdx) {
    const b = proyecto?.blocks.find(x => x.id === blockId);
    if (!b || fromIdx === toIdx || fromIdx < 0 || toIdx < 0) return;
    const mapa = {
        item: b.items,
        faq: b.items,
        plan: b.plans,
        slide: b.slides,
        box: b.boxes,
        navlink: b.links,
        shape: b.shapes,
        free: b.elements
    };
    const arr = mapa[tipo];
    if (!Array.isArray(arr) || fromIdx >= arr.length || toIdx >= arr.length) return;
    const [movido] = arr.splice(fromIdx, 1);
    arr.splice(toIdx, 0, movido);
    if (objetoSeleccionado && objetoSeleccionado.blockId === blockId && objetoSeleccionado.tipo === tipo) {
        if (objetoSeleccionado.idx === fromIdx) objetoSeleccionado.idx = toIdx;
        else if (fromIdx < objetoSeleccionado.idx && toIdx >= objetoSeleccionado.idx) objetoSeleccionado.idx--;
        else if (fromIdx > objetoSeleccionado.idx && toIdx <= objetoSeleccionado.idx) objetoSeleccionado.idx++;
    }
    if (typeof guardarEnHistorial === 'function') guardarEnHistorial('Reordenar elementos');
    renderCanvas();
    renderInspector();
}

function renderTarjetaColapsableHtml({ blockId, tipo, idx, titulo, previewTexto = '', bodyHtml, deleteAct = '', deleteLabel = 'Quitar' }) {
    const esFoc = esObjetoSeleccionado(blockId, tipo, idx);
    const abierta = estaTarjetaAbierta(blockId, tipo, idx);
    const sub = previewTexto ? `<span style="font-size:0.68rem; color:var(--st-muted); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:100px;">${escHtml(previewTexto)}</span>` : '';
    const gripSvg = '<span class="st-drag-grip" title="Arrastra arriba o abajo para cambiar el orden" aria-hidden="true"><svg width="11" height="14" viewBox="0 0 11 14" fill="currentColor"><circle cx="3" cy="2.5" r="1.2"/><circle cx="8" cy="2.5" r="1.2"/><circle cx="3" cy="7" r="1.2"/><circle cx="8" cy="7" r="1.2"/><circle cx="3" cy="11.5" r="1.2"/><circle cx="8" cy="11.5" r="1.2"/></svg></span>';
    return `
        <div class="item-editor-box${esFoc ? ' is-focused-obj' : ''}${abierta ? '' : ' is-collapsed'}" data-reorder-blk="${escHtml(blockId)}" data-reorder-tipo="${escHtml(tipo)}" data-reorder-idx="${idx}">
            <div class="shape-card-head" draggable="true" data-st-click="toggle-item-card" data-a="${blockId}" data-b="${tipo}" data-c="${idx}" title="${abierta ? 'Clic para minimizar • Arrastra para reordenar' : 'Clic para expandir • Arrastra para reordenar'}">
                <div style="display:flex; align-items:center; gap:0.32rem; min-width:0; flex:1;">
                    ${gripSvg}
                    <span class="shape-collapse-chevron" aria-hidden="true">${abierta ? '▾' : '▸'}</span>
                    <strong style="font-size:0.75rem; color:var(--st-lime); white-space:nowrap;">${escHtml(titulo)}</strong>
                    ${sub}
                    ${esFoc ? '<span class="editing-pill">Editando</span>' : ''}
                </div>
                ${deleteAct ? `<button type="button" class="st-btn st-btn-danger" style="padding:0.16rem 0.44rem; font-size:0.67rem; flex-shrink:0;" data-st-click="${deleteAct}" data-a="${idx}">${escHtml(deleteLabel)}</button>` : ''}
            </div>
            ${abierta ? `<div style="margin-top:0.55rem;">${bodyHtml}</div>` : ''}
        </div>
    `;
}
const agendaEstado = {};
const MESES_ES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

function estadoAgendaBloque(b) {
    if (!agendaEstado[b.id]) {
        const hoy = new Date();
        const iso = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;
        agendaEstado[b.id] = { year: hoy.getFullYear(), month: hoy.getMonth(), date: iso, slot: '' };
    }
    return agendaEstado[b.id];
}
function claseTransicionCarrusel(tipo, dir = 1) {
    const t = tipo || 'slide';
    if (t === 'none') return '';
    if (t === 'slide') return dir < 0 ? 'car-anim-slide-prev' : 'car-anim-slide-next';
    if (t === 'fade') return 'car-anim-fade';
    if (t === 'zoom') return 'car-anim-zoom';
    if (t === 'flip') return 'car-anim-flip';
    if (t === 'slide-up') return 'car-anim-slide-up';
    return 'car-anim-slide-next';
}

function renderMosaicoSplitHtml(imgUrl, slideIdx) {
    if (!imgUrl) return '';
    const safeUrl = escHtml(imgUrl);
    const modo = slideIdx % 4;
    let parts = '';
    if (modo === 0) {
        // 4 cuadrantes (2x2) sin deformación (img con object-fit: cover)
        const quads = [
            { l: 0, t: 0, ix: 0, iy: 0, cls: 'car-sp-left', d: '0s' },
            { l: 50, t: 0, ix: -100, iy: 0, cls: 'car-sp-right', d: '0.06s' },
            { l: 0, t: 50, ix: 0, iy: -100, cls: 'car-sp-left', d: '0.14s' },
            { l: 50, t: 50, ix: -100, iy: -100, cls: 'car-sp-right', d: '0.2s' }
        ];
        parts = quads.map(q => `<div class="car-split-part ${q.cls}" style="left:${q.l}%;top:${q.t}%;width:50.4%;height:50.4%;animation-delay:${q.d};"><img src="${safeUrl}" alt="" style="left:${q.ix}%;top:${q.iy}%;width:200%;height:200%;"></div>`).join('');
    } else if (modo === 1) {
        // 9 piezas 3D (3x3) sin deformación
        for (let r = 0; r < 3; r++) {
            for (let c = 0; c < 3; c++) {
                const del = ((r + c) * 0.07).toFixed(2);
                parts += `<div class="car-split-part car-sp-3d" style="left:${(c * 33.333).toFixed(3)}%;top:${(r * 33.333).toFixed(3)}%;width:33.7%;height:33.7%;animation-delay:${del}s;"><img src="${safeUrl}" alt="" style="left:${-c * 100}%;top:${-r * 100}%;width:300%;height:300%;"></div>`;
            }
        }
    } else if (modo === 2) {
        // 5 franjas verticales sin deformación
        const dels = [0, 0.08, 0.16, 0.08, 0];
        for (let i = 0; i < 5; i++) {
            parts += `<div class="car-split-part car-sp-bottom" style="left:${i * 20}%;top:0;width:20.4%;height:100%;animation-delay:${dels[i]}s;"><img src="${safeUrl}" alt="" style="left:${-i * 100}%;top:0;width:500%;height:100%;"></div>`;
        }
    } else {
        // 3 columnas diagonales + centro sin deformación
        const cols = [
            { l: 0, ix: 0, cls: 'car-sp-diag-l', d: '0s' },
            { l: 33.333, ix: -100, cls: 'car-sp-bottom', d: '0.1s' },
            { l: 66.666, ix: -200, cls: 'car-sp-diag-r', d: '0.05s' }
        ];
        parts = cols.map(c => `<div class="car-split-part ${c.cls}" style="left:${c.l}%;top:0;width:33.7%;height:100%;animation-delay:${c.d};"><img src="${safeUrl}" alt="" style="left:${c.ix}%;top:0;width:300%;height:100%;"></div>`).join('');
    }
    return `<div class="car-split-grid">${parts}</div>`;
}
const checklistFiltros = {};
let carouselTimers = [];
let historialUndo = [];

// =========================================================================
// BIBLIOTECA LOCAL DE ICONOS SVG (100% SIN DEPENDENCIAS EXTERNAS)
// =========================================================================
const STUDIO_ICONS = [
    // Navegación y UI
    { id: 'menu', label: 'Hamburguesa clásico', cat: 'Navegación y UI', svg: '<line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>' },
    { id: 'menu-alt', label: 'Hamburguesa compacto', cat: 'Navegación y UI', svg: '<line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="15" y2="15"/>' },
    { id: 'x', label: 'Cerrar', cat: 'Navegación y UI', svg: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>' },
    { id: 'grid', label: 'Cuadrícula / Apps', cat: 'Navegación y UI', svg: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>' },
    { id: 'more-vertical', label: 'Puntos', cat: 'Navegación y UI', svg: '<circle cx="12" cy="5" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="19" r="1.5" fill="currentColor"/>' },
    { id: 'arrow-right', label: 'Flecha derecha', cat: 'Navegación y UI', svg: '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>' },
    { id: 'chevron-down', label: 'Flecha abajo', cat: 'Navegación y UI', svg: '<polyline points="6 9 12 15 18 9"/>' },
    { id: 'home', label: 'Casa / Inicio', cat: 'Navegación y UI', svg: '<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/><path d="M9 21v-6h6v6"/>' },
    { id: 'search', label: 'Búsqueda', cat: 'Navegación y UI', svg: '<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>' },
    { id: 'settings', label: 'Ajustes', cat: 'Navegación y UI', svg: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>' },
    { id: 'share', label: 'Compartir', cat: 'Navegación y UI', svg: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>' },
    { id: 'download', label: 'Descargar', cat: 'Navegación y UI', svg: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>' },
    { id: 'external-link', label: 'Enlace externo', cat: 'Navegación y UI', svg: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>' },
    { id: 'plus', label: 'Más / Plus', cat: 'Navegación y UI', svg: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>' },
    // Contacto y Negocio
    { id: 'whatsapp', label: 'WhatsApp', cat: 'Contacto y Negocio', svg: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/><path d="M9.5 9.5c.3 1.4 1.6 3.1 3.2 4.1.6.3 1.2.4 1.6.2l.8-.7c.3-.2.7-.2.9.1l.7.9c.2.3.1.8-.2 1-.8.6-1.9.8-3.1.4-2.1-.8-4.2-2.9-5-5-.4-1.2-.2-2.3.4-3.1.2-.3.7-.4 1-.2l.9.7c.3.2.3.6.1.9l-.7.8c-.2.4-.1 1 .2 1.6z"/>' },
    { id: 'phone', label: 'Teléfono', cat: 'Contacto y Negocio', svg: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>' },
    { id: 'mail', label: 'Correo', cat: 'Contacto y Negocio', svg: '<rect x="3" y="5" width="18" height="14" rx="2"/><polyline points="3 7 12 13 21 7"/>' },
    { id: 'map-pin', label: 'Ubicación', cat: 'Contacto y Negocio', svg: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>' },
    { id: 'clock', label: 'Reloj / Horario', cat: 'Contacto y Negocio', svg: '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>' },
    { id: 'calendar', label: 'Calendario / Cita', cat: 'Contacto y Negocio', svg: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>' },
    { id: 'user', label: 'Usuario / Perfil', cat: 'Contacto y Negocio', svg: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>' },
    { id: 'briefcase', label: 'Maletín / Negocio', cat: 'Contacto y Negocio', svg: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>' },
    // Comercio y Confianza
    { id: 'shopping-cart', label: 'Carrito', cat: 'Comercio y Confianza', svg: '<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>' },
    { id: 'shopping-bag', label: 'Bolsa de compra', cat: 'Comercio y Confianza', svg: '<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>' },
    { id: 'credit-card', label: 'Tarjeta / Pago', cat: 'Comercio y Confianza', svg: '<rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/>' },
    { id: 'tag', label: 'Etiqueta / Oferta', cat: 'Comercio y Confianza', svg: '<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><circle cx="7" cy="7" r="1.2" fill="currentColor"/>' },
    { id: 'check', label: 'Check / Listo', cat: 'Comercio y Confianza', svg: '<polyline points="20 6 9 17 4 12"/>' },
    { id: 'shield', label: 'Escudo / Seguridad', cat: 'Comercio y Confianza', svg: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>' },
    { id: 'star', label: 'Estrella / Destacado', cat: 'Comercio y Confianza', svg: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>' },
    { id: 'zap', label: 'Rayo / Rápido', cat: 'Comercio y Confianza', svg: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>' },
    { id: 'heart', label: 'Corazón / Favorito', cat: 'Comercio y Confianza', svg: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>' },
    { id: 'flame', label: 'Fuego / Popular', cat: 'Comercio y Confianza', svg: '<path d="M12 2c.5 3.5-2 5.5-2 8.5 0 1.4 1 2.5 2.5 2.5 1.8 0 2.8-1.5 2.5-3.5 2.2 1.8 3.5 4.2 3.5 6.8A6.5 6.5 0 0 1 12 22a6.5 6.5 0 0 1-6.5-6.5C5.5 11 9.5 7 12 2z"/>' },
    { id: 'rocket', label: 'Cohete / Lanzamiento', cat: 'Comercio y Confianza', svg: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>' }
];

function obtenerIconoInfo(id) {
    if (!id) return null;
    return STUDIO_ICONS.find(ic => ic.id === id) || null;
}

function renderIconoSvg(id, size = 18, extraClass = '') {
    const ic = obtenerIconoInfo(id);
    if (!ic) return '';
    const cls = extraClass ? `st-svg-icon ${extraClass}` : 'st-svg-icon';
    return `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic.svg}</svg>`;
}

function renderContenidoBoton(texto, iconId, iconPos = 'left', iconSize = 17) {
    const txt = escHtml(texto || '');
    if (!iconId) return txt;
    const svg = renderIconoSvg(iconId, iconSize);
    if (!svg) return txt;
    if (iconPos === 'only') return svg;
    if (iconPos === 'right') return `<span>${txt}</span>${svg}`;
    return `${svg}<span>${txt}</span>`;
}

function renderSelectorIconosHtml({ targetSpec, currentIcon = '', showPos = false, currentPos = 'left', titulo = 'Icono del Botón' }) {
    const actual = obtenerIconoInfo(currentIcon);
    const botones = STUDIO_ICONS.map(ic => `
        <button type="button" class="icon-pick-btn ${currentIcon === ic.id ? 'active' : ''}" data-st-click="pick-icon" data-a="${escHtml(targetSpec)}" data-b="${ic.id}" data-search="${escHtml((ic.label + ' ' + ic.id + ' ' + ic.cat).toLowerCase())}" title="${escHtml(ic.label)} (${escHtml(ic.cat)})" aria-label="${escHtml(ic.label)}">
            ${renderIconoSvg(ic.id, 16)}
        </button>
    `).join('');

    const posHtml = showPos && currentIcon ? `
        <div class="icon-pos-row" role="group" aria-label="Posición del icono">
            <button type="button" class="icon-pos-btn ${currentPos !== 'right' && currentPos !== 'only' ? 'active' : ''}" data-st-click="pick-icon-pos" data-a="${escHtml(targetSpec)}" data-b="left">Izquierda</button>
            <button type="button" class="icon-pos-btn ${currentPos === 'right' ? 'active' : ''}" data-st-click="pick-icon-pos" data-a="${escHtml(targetSpec)}" data-b="right">Derecha</button>
            <button type="button" class="icon-pos-btn ${currentPos === 'only' ? 'active' : ''}" data-st-click="pick-icon-pos" data-a="${escHtml(targetSpec)}" data-b="only">Solo icono</button>
        </div>
    ` : '';

    return `
        <div class="icon-picker-box">
            <div class="icon-picker-head">
                <div class="icon-picker-current">
                    <span class="icon-picker-badge">${actual ? renderIconoSvg(actual.id, 15) : '—'}</span>
                    <span>${escHtml(titulo)}: <small style="color:var(--st-muted);font-weight:600;">${actual ? escHtml(actual.label) : 'Sin icono'}</small></span>
                </div>
                ${currentIcon ? `<button type="button" class="live-copy-btn" data-st-click="pick-icon" data-a="${escHtml(targetSpec)}" data-b="">Sin icono</button>` : ''}
            </div>
            <input type="text" class="icon-picker-search" placeholder="Buscar icono (ej. whatsapp, menú, carrito...)" data-st-input="icon-search">
            <div class="icon-picker-grid">${botones}</div>
            ${posHtml}
        </div>
    `;
}

function filtrarSelectorIconos(inputEl) {
    const q = (inputEl.value || '').trim().toLowerCase();
    const box = inputEl.closest('.icon-picker-box');
    if (!box) return;
    box.querySelectorAll('.icon-pick-btn').forEach(btn => {
        const hay = !q || (btn.dataset.search || '').includes(q);
        btn.classList.toggle('hidden', !hay);
    });
}

function aplicarIconoSeleccionado(targetSpec, iconId) {
    const b = obtenerBloqueActual();
    if (!b) return;
    liveCodeContext = 'block';
    if (targetSpec === 'blk') {
        b.btnIcon = iconId || '';
    } else if (targetSpec.startsWith('free:')) {
        const idx = Number(targetSpec.split(':')[1]);
        if (b.elements && b.elements[idx]) {
            b.elements[idx].icon = iconId || '';
        }
    }
    renderCanvas();
    renderInspector();
}

function aplicarPosicionIcono(targetSpec, pos) {
    const b = obtenerBloqueActual();
    if (!b) return;
    liveCodeContext = 'block';
    if (targetSpec === 'blk') {
        b.btnIconPos = pos || 'left';
    } else if (targetSpec.startsWith('free:')) {
        const idx = Number(targetSpec.split(':')[1]);
        if (b.elements && b.elements[idx]) {
            b.elements[idx].iconPos = pos || 'left';
        }
    }
    renderCanvas();
    renderInspector();
}

function alternarDrawerNavbarPreview(blockId, evento) {
    if (evento) evento.stopPropagation();
    navDrawersAbiertos[blockId] = !navDrawersAbiertos[blockId];
    renderCanvas();
}
let historialRedo = [];
let ultimoSnapshotJson = '';
let contadorId = 1;
let mediaPickerDestino = null; // { tipo: 'nav-logo'|'blk-img'|'item-img'|'slide-img'|'shape-img'|'free-img', idx: number }

// =========================================================================
// GESTOR MULTI-PÁGINA / VENTANAS (SINCRONIZADO CON PROYECTO.BLOCKS)
// =========================================================================

function slugificarPagina(nombre) {
    return String(nombre || 'pagina')
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'pagina';
}

function asegurarPaginasProyecto() {
    if (!proyecto) return;
    if (!Array.isArray(proyecto.pages) || !proyecto.pages.length) {
        proyecto.pages = [{
            id: 'pg-inicio',
            name: 'Inicio',
            slug: 'index',
            blocks: Array.isArray(proyecto.blocks) ? proyecto.blocks : []
        }];
        proyecto.activePageId = 'pg-inicio';
    }
    let activa = proyecto.pages.find(p => p.id === proyecto.activePageId);
    if (!activa) {
        activa = proyecto.pages[0];
        proyecto.activePageId = activa.id;
    }
    // Mantiene proyecto.blocks apuntando exactamente al arreglo de bloques de la página activa
    if (Array.isArray(proyecto.blocks) && proyecto.blocks !== activa.blocks) {
        activa.blocks = proyecto.blocks;
    } else {
        proyecto.blocks = activa.blocks;
    }
}

function renderBarraPaginas() {
    const bar = document.getElementById('studio-pages-bar');
    if (!bar || !proyecto) return;
    asegurarPaginasProyecto();
    const tabs = proyecto.pages.map((pg, idx) => {
        const act = pg.id === proyecto.activePageId;
        const archivo = pg.slug === 'index' ? 'index.html' : `${pg.slug}.html`;
        return `
            <div class="studio-page-tab ${act ? 'is-active' : ''}" role="tab" aria-selected="${act ? 'true' : 'false'}" data-st-click="switch-page" data-a="${escHtml(pg.id)}" title="Cambiar a ventana ${escHtml(pg.name)} (./${escHtml(archivo)})">
                <span>${escHtml(pg.name)}</span>
                <span class="studio-page-slug">/${escHtml(pg.slug === 'index' ? '' : pg.slug)}</span>
                ${idx > 0 ? `<button type="button" class="studio-page-del" data-st-click="del-page" data-a="${escHtml(pg.id)}" title="Eliminar ventana" aria-label="Eliminar ventana">✕</button>` : ''}
            </div>
        `;
    }).join('');
    bar.innerHTML = `${tabs}<button type="button" class="st-btn st-btn-lime" style="padding:0.28rem 0.65rem; font-size:0.74rem; margin-left:auto;" data-st-click="add-page">+ Nueva Ventana</button>`;
}

function cambiarPaginaActiva(pageId) {
    if (!proyecto) return;
    asegurarPaginasProyecto();
    const destino = proyecto.pages.find(p => p.id === pageId);
    if (!destino || destino.id === proyecto.activePageId) return;
    proyecto.activePageId = destino.id;
    proyecto.blocks = destino.blocks;
    bloqueSeleccionadoId = proyecto.blocks[0]?.id || null;
    objetoSeleccionado = null;
    renderBarraPaginas();
    renderCanvas();
    renderInspector();
}

function sincronizarEndpointsEnNavbars(nuevoLabel, nuevoHref) {
    if (!proyecto?.pages) return;
    proyecto.pages.forEach(pg => {
        (pg.blocks || []).forEach(blk => {
            if (blk.type !== 'navbar') return;
            if (!Array.isArray(blk.links)) blk.links = [];
            // Normaliza enlace de Inicio al endpoint ./index.html si apuntaba a #
            const lnkInicio = blk.links.find(l => l.label.toLowerCase() === 'inicio' && (l.href === '#' || l.href === '#inicio'));
            if (lnkInicio) lnkInicio.href = './index.html';
            if (!blk.links.some(l => l.href === nuevoHref)) {
                blk.links.push({ label: nuevoLabel, href: nuevoHref });
            }
        });
    });
}

function crearBloqueGaleriaPredefinida(estilo = 'collections') {
    const titulos = {
        collections: 'Colecciones Destacadas',
        'menu-grid': 'Nuestro Menú y Especialidades',
        bento: 'Galería Editorial de Platillos',
        polaroid: 'Nuestros Trabajos y Productos',
        'portfolio-mosaic': 'Portafolio Fotográfico',
        'timed-cards': 'Tarjetas Expandibles'
    };
    const subtitulos = {
        collections: 'Explora nuestras colecciones por categoría y haz clic en cualquier miniatura para verla en grande.',
        'menu-grid': 'Filtra por categoría para descubrir nuestros platillos, bebidas y postres preparados al momento.',
        bento: 'Selección visual destacada en formato mosaico adaptable a cualquier pantalla.',
        polaroid: 'Conoce la calidad y detalle de cada producto que elaboramos para nuestros clientes.',
        'portfolio-mosaic': 'Haz clic en cualquier fotografía para verla en pantalla completa.',
        'timed-cards': 'Haz clic en cualquier tarjeta pequeña o en las flechas para expandirla al tamaño completo.'
    };
    return asegurarEstilos({
        id: nuevoId(),
        type: 'gallery-showcase',
        galleryStyle: estilo,
        lightboxLayout: 'bottom',
        heading: titulos[estilo] || 'Galería de Colecciones',
        subtitle: subtitulos[estilo] || '',
        activeFilter: 'all',
        radius: 18,
        paddingY: 56,
        maxWidth: 1120,
        items: [
            {
                title: 'Platillos de Autor',
                category: 'Platillos',
                count: '24',
                price: '$195',
                desc: 'Cortes y especialidades calientes preparados con ingredientes frescos.',
                image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80',
                thumbs: [
                    'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=500&q=80',
                    'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=500&q=80',
                    'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=500&q=80'
                ]
            },
            {
                title: 'Bebidas y Coctelería',
                category: 'Bebidas',
                count: '18',
                price: '$95',
                desc: 'Café de especialidad, frappés artesanales y mixología de temporada.',
                image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=900&q=80',
                thumbs: [
                    'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=500&q=80',
                    'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=500&q=80',
                    'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=500&q=80'
                ]
            },
            {
                title: 'Postres Artesanales',
                category: 'Postres',
                count: '16',
                price: '$110',
                desc: 'Repostería fina horneada diariamente con chocolate y fruta natural.',
                image: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=900&q=80',
                thumbs: [
                    'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=500&q=80',
                    'https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=500&q=80',
                    'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=500&q=80'
                ]
            },
            {
                title: 'Combos y Paquetes',
                category: 'Especiales',
                count: '12',
                price: '$280',
                desc: 'Opciones ideales para compartir en familia, eventos o pedidos especiales.',
                image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=80',
                thumbs: [
                    'https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?auto=format&fit=crop&w=500&q=80',
                    'https://images.unsplash.com/photo-1484723091739-30a097e8f929?auto=format&fit=crop&w=500&q=80',
                    'https://images.unsplash.com/photo-1493770348161-369560ae157d?auto=format&fit=crop&w=500&q=80'
                ]
            }
        ]
    });
}

function crearVentanaGaleria(estilo = 'collections') {
    const galBlk = crearBloqueGaleriaPredefinida(estilo);
    agregarNuevaPagina({
        nombre: 'Galería',
        bloquesExtra: [galBlk],
        omitirHero: true,
        seleccionarId: galBlk.id
    });
}

function agregarNuevaPagina(opts = null) {
    if (!proyecto) return;
    asegurarPaginasProyecto();
    const sugerido = opts?.nombre || `Página ${proyecto.pages.length + 1}`;
    const nombreRaw = opts?.nombre
        ? opts.nombre
        : prompt('Nombre de la nueva ventana / página (ej. Servicios, Galería, Agenda, Contacto):', sugerido);
    if (!nombreRaw || !nombreRaw.trim()) return;
    const nombre = nombreRaw.trim().slice(0, 32);
    let slug = slugificarPagina(nombre);
    let suf = 2;
    while (slug === 'index' || proyecto.pages.some(p => p.slug === slug)) {
        slug = `${slugificarPagina(nombre)}-${suf++}`;
    }
    const endpoint = `./${slug}.html`;

    // Clona la Barra de Navegación existente (con el mismo logo, forma y colores) o crea una con el tema general
    const pgInicio = proyecto.pages[0];
    const navBase = pgInicio.blocks.find(b => b.type === 'navbar')
        || proyecto.blocks.find(b => b.type === 'navbar');
    const footBase = pgInicio.blocks.find(b => b.type === 'footer');

    let navClon;
    if (navBase) {
        navClon = JSON.parse(JSON.stringify(navBase));
        navClon.id = nuevoId();
    } else {
        navClon = asegurarEstilos({
            id: nuevoId(),
            type: 'navbar',
            brand: proyecto.siteName,
            logoImage: '',
            logoHeight: 36,
            navShape: 'classic',
            links: [{ label: 'Inicio', href: './index.html' }],
            ctaText: 'Contacto',
            ctaHref: '#contacto',
            autoMinimize: true,
            paddingY: 16
        });
        // Agrega también la barra a Inicio para que el usuario pueda navegar de vuelta
        const navInicio = JSON.parse(JSON.stringify(navClon));
        navInicio.id = nuevoId();
        pgInicio.blocks.unshift(navInicio);
    }

    const heroNuevo = asegurarEstilos({
        id: nuevoId(),
        type: 'hero',
        title: nombre,
        subtitle: `Explora nuestra sección de ${nombre} en ${proyecto.siteName}.`,
        ctaText: 'Volver al Inicio',
        ctaHref: './index.html',
        image: '',
        animation: 'fade-up'
    });

    const nuevosBloques = [navClon];
    if (!opts?.omitirHero) nuevosBloques.push(heroNuevo);
    if (Array.isArray(opts?.bloquesExtra) && opts.bloquesExtra.length) {
        nuevosBloques.push(...opts.bloquesExtra);
    }
    if (footBase) {
        const footClon = JSON.parse(JSON.stringify(footBase));
        footClon.id = nuevoId();
        nuevosBloques.push(footClon);
    }

    const nuevaPg = {
        id: 'pg-' + Date.now(),
        name: nombre,
        slug,
        blocks: nuevosBloques
    };
    proyecto.pages.push(nuevaPg);

    // Sincroniza el nuevo endpoint en TODOS los botones/enlaces de barra de navegación del proyecto
    sincronizarEndpointsEnNavbars(nombre, endpoint);

    proyecto.activePageId = nuevaPg.id;
    proyecto.blocks = nuevaPg.blocks;
    bloqueSeleccionadoId = opts?.seleccionarId || heroNuevo.id;
    objetoSeleccionado = null;
    renderBarraPaginas();
    renderCanvas();
    renderInspector();
}

function eliminarPaginaProyecto(pageId) {
    if (!proyecto?.pages || proyecto.pages.length <= 1) return;
    const idx = proyecto.pages.findIndex(p => p.id === pageId);
    if (idx <= 0) return; // No eliminar Inicio
    const eliminada = proyecto.pages[idx];
    const hrefElim = `./${eliminada.slug}.html`;
    proyecto.pages.splice(idx, 1);
    // Quita su endpoint de las barras de navegación
    proyecto.pages.forEach(pg => {
        (pg.blocks || []).forEach(blk => {
            if (blk.type === 'navbar' && Array.isArray(blk.links)) {
                blk.links = blk.links.filter(l => l.href !== hrefElim);
            }
        });
    });
    if (proyecto.activePageId === pageId) {
        proyecto.activePageId = proyecto.pages[0].id;
        proyecto.blocks = proyecto.pages[0].blocks;
        bloqueSeleccionadoId = proyecto.blocks[0]?.id || null;
        objetoSeleccionado = null;
    }
    renderBarraPaginas();
    renderCanvas();
    renderInspector();
}

function navegarHrefEnStudio(href) {
    if (!href || !proyecto?.pages) return false;
    const limpio = String(href).trim().replace(/^\.?\//, '').replace(/\.html$/i, '');
    const destino = proyecto.pages.find(p => p.slug === limpio);
    if (!destino) return false;
    cambiarPaginaActiva(destino.id);
    const scroller = document.querySelector('.studio-canvas-area');
    if (scroller) scroller.scrollTo({ top: 0, behavior: 'smooth' });
    return true;
}

function hashTextoRapido(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return `${str.length}-${(h >>> 0).toString(16)}`;
}

function asegurarBibliotecaMedios() {
    if (!proyecto) return {};
    if (!proyecto.media || typeof proyecto.media !== 'object') {
        proyecto.media = {};
    }
    return proyecto.media;
}

function registrarMediaEnProyecto(dataUrl, nombreSugerido = 'imagen') {
    if (!dataUrl || typeof dataUrl !== 'string') return '';
    if (!dataUrl.startsWith('data:')) return dataUrl;
    const media = asegurarBibliotecaMedios();
    const hash = hashTextoRapido(dataUrl);
    for (const [id, item] of Object.entries(media)) {
        if (item && item.hash === hash && item.dataUrl === dataUrl) {
            return `media://${id}`;
        }
    }
    let n = Object.keys(media).length + 1;
    while (media[`m-${n}`]) n++;
    const id = `m-${n}`;
    const sizeKb = Math.max(1, Math.round((dataUrl.length * 0.75) / 1024));
    const limpio = String(nombreSugerido || `imagen-${n}`).replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 40);
    media[id] = { name: limpio, dataUrl, hash, sizeKb };
    return `media://${id}`;
}

function resolverMediaUrl(src) {
    if (!src || typeof src !== 'string') return '';
    if (src.startsWith('media://')) {
        const id = src.slice(8);
        return proyecto?.media?.[id]?.dataUrl || '';
    }
    return src;
}

function dataUrlABytesYExt(dataUrl) {
    const m = String(dataUrl || '').match(/^data:image\/([a-zA-Z0-9+.-]+)((?:;[^;,]+)*),([\s\S]*)$/);
    if (!m) return null;
    let ext = m[1].toLowerCase();
    if (ext === 'jpeg') ext = 'jpg';
    if (ext.includes('svg')) ext = 'svg';
    const params = m[2] || '';
    const esB64 = /;base64/i.test(params);
    const payload = m[3];
    if (esB64) {
        const bin = atob(payload.replace(/\s+/g, ''));
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return { bytes, ext };
    }
    let decoded = payload;
    try { decoded = decodeURIComponent(payload); } catch { /* mantener raw si ya está decodificado */ }
    return { bytes: new TextEncoder().encode(decoded), ext };
}

function abrirModalMedios(destino = null) {
    mediaPickerDestino = destino;
    const tit = document.getElementById('media-modal-title');
    const desc = document.getElementById('media-modal-desc');
    if (tit) tit.textContent = destino ? 'Elegir Imagen / SVG de tu Biblioteca' : 'Biblioteca de Medios del Proyecto';
    if (desc) desc.textContent = destino
        ? 'Haz clic en cualquier imagen ya guardada para reutilizarla sin gastar memoria adicional, o sube una nueva.'
        : 'Cada imagen o SVG se guarda una sola vez (deduplicación automática) para ahorrar memoria y reutilizarla en cualquier bloque.';
    document.getElementById('modal-media')?.classList.remove('hidden');
    renderBibliotecaMedios();
}

function cerrarModalMedios() {
    mediaPickerDestino = null;
    document.getElementById('modal-media')?.classList.add('hidden');
}

function renderBibliotecaMedios() {
    const grid = document.getElementById('media-library-grid');
    const badge = document.getElementById('media-stats-badge');
    if (!grid) return;
    const media = asegurarBibliotecaMedios();
    const entries = Object.entries(media);
    const totalKb = entries.reduce((acc, [, it]) => acc + Number(it?.sizeKb || 0), 0);
    if (badge) badge.textContent = `${entries.length} ${entries.length === 1 ? 'archivo' : 'archivos'} • ${totalKb} KB`;

    if (!entries.length) {
        grid.innerHTML = `<div style="grid-column:1/-1; padding:1.6rem; text-align:center; color:var(--st-muted); font-size:0.84rem; border:1px dashed var(--st-border); border-radius:10px;">Aún no has subido imágenes o SVG a este proyecto. Sube una arriba o desde cualquier bloque y aparecerá aquí automáticamente.</div>`;
        return;
    }

    const modoPicker = !!mediaPickerDestino;
    grid.innerHTML = entries.map(([id, it]) => `
        <div class="media-lib-card">
            <img class="media-lib-thumb" src="${escHtml(it.dataUrl)}" alt="${escHtml(it.name)}" ${modoPicker ? `data-st-click="choose-media" data-a="${escHtml(id)}" title="Clic para usar esta imagen"` : ''}>
            <div class="media-lib-meta">
                <span class="media-lib-name" title="${escHtml(it.name)}">${escHtml(it.name)}</span>
                <div class="media-lib-actions">
                    <small style="font-size:0.68rem; color:var(--st-muted);">${Number(it.sizeKb || 1)} KB</small>
                    <div style="display:flex; gap:0.25rem;">
                        ${modoPicker ? `<button type="button" class="st-btn st-btn-lime" style="padding:0.18rem 0.45rem; font-size:0.68rem;" data-st-click="choose-media" data-a="${escHtml(id)}">Usar</button>` : ''}
                        <button type="button" class="st-btn st-btn-danger" style="padding:0.18rem 0.4rem; font-size:0.68rem;" data-st-click="del-media" data-a="${escHtml(id)}" title="Eliminar de la biblioteca">✕</button>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

function seleccionarDeBiblioteca(mediaId) {
    if (!mediaPickerDestino || !proyecto?.media?.[mediaId]) return;
    const ref = `media://${mediaId}`;
    const { tipo, idx } = mediaPickerDestino;
    if (tipo === 'nav-logo') actualizarCampoBloque('logoImage', ref);
    else if (tipo === 'blk-img') actualizarCampoBloque('image', ref);
    else if (tipo === 'item-img') actualizarItemBloque(idx, 'image', ref);
    else if (tipo === 'shape-img') actualizarFormaBloque(idx, 'image', ref);
    else if (tipo === 'free-img') actualizarElementoLibre(idx, 'src', ref);
    else if (tipo === 'slide-img') {
        const cur = obtenerBloqueActual();
        if (cur?.slides?.[idx]) {
            cur.slides[idx].image = ref;
            renderCanvas();
        }
    }
    renderInspector();
    cerrarModalMedios();
}

function eliminarDeBiblioteca(mediaId) {
    const media = asegurarBibliotecaMedios();
    delete media[mediaId];
    guardarEstadoHistorial();
    renderBibliotecaMedios();
    renderCanvas();
    renderInspector();
}

function subirAMediaBiblioteca(input) {
    const file = input?.files?.[0];
    if (!file) return;
    const finalizar = (dataUrl) => {
        const ref = registrarMediaEnProyecto(dataUrl, file.name);
        guardarEstadoHistorial();
        if (mediaPickerDestino && ref.startsWith('media://')) {
            seleccionarDeBiblioteca(ref.slice(8));
        } else {
            renderBibliotecaMedios();
        }
    };
    if (file.type === 'image/svg+xml' || /\.svg$/i.test(file.name)) {
        const reader = new FileReader();
        reader.onload = () => finalizar(reader.result);
        reader.readAsDataURL(file);
    } else {
        comprimirImagenConWebp(file, true, finalizar);
    }
    input.value = '';
}

const KEY_DRAFT_LOCAL = 'rolicode_studio_draft_v1';
const KEY_CHECKPOINTS_LOCAL = 'rolicode_studio_checkpoints_v1';

function guardarEstadoHistorial(forzar = false) {
    if (!proyecto) return;
    asegurarPaginasProyecto();
    const snap = JSON.stringify(proyecto);
    if (!forzar && snap === ultimoSnapshotJson) return;
    if (ultimoSnapshotJson) {
        historialUndo.push(ultimoSnapshotJson);
        if (historialUndo.length > 40) historialUndo.shift();
        historialRedo = [];
    }
    ultimoSnapshotJson = snap;
    try {
        localStorage.setItem(KEY_DRAFT_LOCAL, snap);
    } catch (_) {}
    actualizarBotonesHistorial();
}

function actualizarBotonesHistorial() {
    const bUndo = document.getElementById('btn-undo-studio');
    const bRedo = document.getElementById('btn-redo-studio');
    if (bUndo) bUndo.style.opacity = historialUndo.length ? '1' : '0.45';
    if (bRedo) bRedo.style.opacity = historialRedo.length ? '1' : '0.45';
}

function deshacerCambio() {
    if (!historialUndo.length) return;
    historialRedo.push(JSON.stringify(proyecto));
    const prev = historialUndo.pop();
    proyecto = JSON.parse(prev);
    asegurarPaginasProyecto();
    ultimoSnapshotJson = prev;
    if (!proyecto.blocks.some(b => b.id === bloqueSeleccionadoId)) {
        bloqueSeleccionadoId = proyecto.blocks[0]?.id || null;
    }
    try { localStorage.setItem(KEY_DRAFT_LOCAL, prev); } catch (_) {}
    sincronizarControlesGlobales();
    renderCanvas();
    renderInspector();
    actualizarBotonesHistorial();
}

function rehacerCambio() {
    if (!historialRedo.length) return;
    historialUndo.push(JSON.stringify(proyecto));
    const next = historialRedo.pop();
    proyecto = JSON.parse(next);
    asegurarPaginasProyecto();
    ultimoSnapshotJson = next;
    try { localStorage.setItem(KEY_DRAFT_LOCAL, next); } catch (_) {}
    sincronizarControlesGlobales();
    renderCanvas();
    renderInspector();
    actualizarBotonesHistorial();
}

function finalizarInteraccionDirecta() {
    guardarEstadoHistorial();
    if (codeInspectorAbierto) {
        renderInspectorCodigoVivo();
    }
    renderInspectorCodigoLateral();
}

const SCROLL_REVEAL_OPCIONES = [
    { val: 'none', label: 'Sin transición al scrollear' },
    { val: 'fade-up', label: 'Subir suave (Fade Up)' },
    { val: 'fade-in', label: 'Desvanecer suave (Fade In)' },
    { val: 'zoom-in', label: 'Zoom suave (Zoom In)' },
    { val: 'slide-left', label: 'Entrar desde la izquierda' },
    { val: 'slide-right', label: 'Entrar desde la derecha' }
];

function atributosScrollReveal(reveal, delay) {
    if (!reveal || reveal === 'none') return { cls: '', attrs: '', style: '' };
    const ms = Math.max(0, Number(delay || 0));
    return {
        cls: 'sr-el',
        attrs: ` data-sr="${escHtml(reveal)}"`,
        style: ms ? `transition-delay:${ms}ms;` : ''
    };
}

function renderControlesScrollRevealHtml(reveal, delay, actSelect, actDelay, idx) {
    const cur = reveal || 'none';
    const d = Number(delay || 0);
    const dataIdx = idx !== undefined ? ` data-a="${idx}"` : '';
    const opts = SCROLL_REVEAL_OPCIONES.map(o => `<option value="${o.val}" ${cur === o.val ? 'selected' : ''}>${o.label}</option>`).join('');
    return `
        <div class="field-group" style="margin-top:0.4rem; padding-top:0.45rem; border-top:1px dashed var(--st-border);">
            <label>Transición al hacer Scroll</label>
            <select data-st-change="${actSelect}"${dataIdx} data-b="reveal">${opts}</select>
        </div>
        ${cur !== 'none' ? `
        <div class="field-group" style="margin-bottom:0.45rem;">
            <label>Retraso de aparición (${d} ms)</label>
            <input type="range" min="0" max="900" step="50" value="${d}" data-st-input="${actDelay}"${dataIdx} data-b="delay">
        </div>` : ''}
    `;
}

const SCROLL_MOTION_OPCIONES = [
    { val: 'none', label: 'Sin movimiento especial' },
    { val: 'parallax-y', label: 'Paralaje vertical (arriba / abajo)' },
    { val: 'parallax-x', label: 'Deslizar horizontal (izq / der)' },
    { val: 'rotate', label: 'Girar suavemente al scrollear' },
    { val: 'scale', label: 'Zoom (crecer / encoger)' },
    { val: 'float-scroll', label: 'Flotar y seguir suavemente' }
];

function atributosScrollMotion(effect, speed, baseTransform) {
    if (!effect || effect === 'none') return '';
    const sp = Number(speed ?? 40);
    return ` data-scroll-effect="${escHtml(effect)}" data-scroll-speed="${sp}" data-base-transform="${escHtml(baseTransform)}"`;
}

function calcularTransformScrollMotion(effect, speed, progreso) {
    const f = (Number(speed ?? 40) / 100);
    if (effect === 'parallax-y') {
        const dy = Math.round(progreso * 95 * f * 10) / 10;
        return `translateY(${dy}px)`;
    }
    if (effect === 'parallax-x') {
        const dx = Math.round(progreso * 100 * f * 10) / 10;
        return `translateX(${dx}px)`;
    }
    if (effect === 'rotate') {
        const deg = Math.round(progreso * 125 * f * 10) / 10;
        return `rotate(${deg}deg)`;
    }
    if (effect === 'scale') {
        const sc = Math.max(0.25, Math.min(2.4, 1 + (progreso * 0.42 * f)));
        return `scale(${sc.toFixed(3)})`;
    }
    if (effect === 'float-scroll') {
        const dy = Math.round(Math.sin(progreso * Math.PI) * 58 * f * 10) / 10;
        const rot = Math.round(Math.sin(progreso * Math.PI) * 12 * f * 10) / 10;
        return `translateY(${dy}px) rotate(${rot}deg)`;
    }
    return '';
}

function renderControlesScrollMotionHtml(effect, speed, actSelect, actSpeed, idx, targetKind) {
    const cur = effect || 'none';
    const sp = Number(speed ?? 40);
    const dirTxt = sp > 0 ? `+${sp} (Normal)` : sp < 0 ? `${sp} (Invertida)` : '0 (Quieto)';
    const opts = SCROLL_MOTION_OPCIONES.map(o => `<option value="${o.val}" ${cur === o.val ? 'selected' : ''}>${o.label}</option>`).join('');
    return `
        <div class="scroll-motion-box">
            <div class="scroll-motion-head">
                <strong>Movimiento con el Scroll</strong>
                ${cur !== 'none' ? `<button type="button" class="live-copy-btn" data-st-click="test-scroll-motion" data-a="${escHtml(targetKind)}" data-b="${idx}" title="Simular movimiento en el lienzo">Probar movimiento</button>` : ''}
            </div>
            <div class="field-group" style="margin-bottom:${cur !== 'none' ? '0.45rem' : '0'};">
                <label>Efecto al bajar o subir la página</label>
                <select data-st-change="${actSelect}" data-a="${idx}" data-b="scrollEffect">${opts}</select>
            </div>
            ${cur !== 'none' ? `
            <div class="field-group" style="margin-bottom:0;">
                <label>Intensidad y Dirección: <span style="color:var(--st-lime);">${dirTxt}</span></label>
                <input type="range" min="-300" max="300" step="5" value="${sp}" data-st-input="${actSpeed}" data-a="${idx}" data-b="scrollSpeed">
            </div>` : ''}
        </div>
    `;
}

let studioScrollMotionRaf = null;
function actualizarScrollMotionStudio() {
    const scroller = document.querySelector('.studio-canvas-area');
    const els = document.querySelectorAll('#preview-frame [data-scroll-effect]');
    if (!scroller || !els.length) return;
    const sRect = scroller.getBoundingClientRect();
    const sMid = sRect.top + sRect.height * 0.5;
    const sHalf = Math.max(sRect.height * 0.5, 1);

    els.forEach(el => {
        if (el.dataset.dragging === '1' || el.dataset.testingMotion === '1') return;
        const eff = el.dataset.scrollEffect;
        if (!eff || eff === 'none') return;
        const sp = Number(el.dataset.scrollSpeed ?? 40);
        const base = el.dataset.baseTransform || 'translate(-50%, -50%)';
        const r = el.getBoundingClientRect();
        const elMid = r.top + r.height * 0.5;
        const p = Math.max(-1.25, Math.min(1.25, (sMid - elMid) / sHalf));
        const motion = calcularTransformScrollMotion(eff, sp, p);
        el.style.transform = motion ? `${base} ${motion}` : base;
    });
}

function programarScrollMotionStudio() {
    if (studioScrollMotionRaf) return;
    studioScrollMotionRaf = requestAnimationFrame(() => {
        studioScrollMotionRaf = null;
        actualizarScrollMotionStudio();
    });
}

function probarMovimientoScrollObjeto(targetKind, idx) {
    const b = obtenerBloqueActual();
    if (!b) return;
    const sel = targetKind === 'shape'
        ? `[data-st-down="drag-shape"][data-a="${b.id}"][data-b="${idx}"]`
        : `[data-st-down="drag-free"][data-a="${b.id}"][data-b="${idx}"]`;
    const el = document.querySelector(sel);
    if (!el) return;
    const eff = el.dataset.scrollEffect;
    if (!eff || eff === 'none') return;
    const sp = Number(el.dataset.scrollSpeed ?? 40);
    const base = el.dataset.baseTransform || 'translate(-50%, -50%)';

    el.dataset.testingMotion = '1';
    const inicio = performance.now();
    const duracion = 1300;
    function paso(ahora) {
        const t = Math.min(1, (ahora - inicio) / duracion);
        const p = Math.sin(t * Math.PI * 2);
        const motion = calcularTransformScrollMotion(eff, sp, p);
        el.style.transform = motion ? `${base} ${motion}` : base;
        if (t < 1) {
            requestAnimationFrame(paso);
        } else {
            delete el.dataset.testingMotion;
            actualizarScrollMotionStudio();
        }
    }
    requestAnimationFrame(paso);
}

function esObjetoSeleccionado(blockId, tipo, index = 0) {
    return !!(objetoSeleccionado
        && objetoSeleccionado.blockId === blockId
        && objetoSeleccionado.tipo === tipo
        && objetoSeleccionado.index === index);
}

function seleccionarObjeto(blockId, tipo, index = 0, domEl = null) {
    const cambioBloque = bloqueSeleccionadoId !== blockId;
    bloqueSeleccionadoId = blockId;
    objetoSeleccionado = { blockId, tipo, index };
    liveCodeContext = 'block';
    if (tipo === 'capa-img') pestanaInspector = 'diseno';
    else if (tipo === 'shape') {
        pestanaInspector = 'formas';
        const blk = proyecto?.blocks.find(x => x.id === blockId);
        if (blk && Array.isArray(blk.shapes) && blk.shapes[index]) {
            if (blk.shapes.length >= 3) {
                blk.shapes.forEach((s, si) => { s.collapsed = si !== index; });
            } else {
                blk.shapes[index].collapsed = false;
            }
        }
    } else pestanaInspector = 'texto';

    // Al seleccionar un objeto en el lienzo, abre solo su tarjeta en el Inspector y minimiza sus hermanas
    const pref = `${blockId}:${tipo}:`;
    Object.keys(tarjetasInspectorAbiertas).forEach(k => {
        if (k.startsWith(pref)) tarjetasInspectorAbiertas[k] = false;
    });
    tarjetasInspectorAbiertas[`${pref}${index}`] = true;

    document.querySelectorAll('.canvas-block.selected').forEach(el => el.classList.remove('selected'));
    document.querySelectorAll('.st-obj-selected').forEach(el => el.classList.remove('st-obj-selected'));
    if (domEl) {
        domEl.closest('.canvas-block')?.classList.add('selected');
        domEl.classList.add('st-obj-selected');
    } else if (cambioBloque) {
        renderCanvas();
    }
    renderInspector();
    const codigoAbierto = document.querySelector('[data-acc="codigo-vivo"]')?.classList.contains('is-open');
    if (!codigoAbierto && !codigoVivoFijado) {
        const focused = document.querySelector('#inspector-bloque .item-editor-box.is-focused-obj');
        if (focused) focused.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
}

function seleccionarCampoBloque(blockId, campo, domEl = null) {
    bloqueSeleccionadoId = blockId;
    objetoSeleccionado = { blockId, tipo: 'field', index: campo };
    liveCodeContext = 'block';
    pestanaInspector = 'texto';

    document.querySelectorAll('.canvas-block.selected').forEach(el => el.classList.remove('selected'));
    document.querySelectorAll('.st-obj-selected').forEach(el => el.classList.remove('st-obj-selected'));
    if (domEl) {
        domEl.closest('.canvas-block')?.classList.add('selected');
        domEl.classList.add('st-obj-selected');
    }
    renderInspector();

    const input = document.querySelector(`#inspector-bloque [data-st-input="blk-field"][data-a="${campo}"]`);
    if (input) {
        input.scrollIntoView({ behavior: 'smooth', block: 'center' });
        input.focus();
    }
}

function iniciarObservadorScrollStudio(reiniciar = false) {
    if (studioScrollObserver) {
        studioScrollObserver.disconnect();
        studioScrollObserver = null;
    }
    const scroller = document.querySelector('.studio-canvas-area') || document.getElementById('canvas-scroll');
    const els = document.querySelectorAll('#preview-frame .sr-el');
    if (!els.length) return;

    if (reiniciar) {
        els.forEach(el => {
            el.classList.remove('sr-visible', 'sr-instant');
            void el.offsetWidth;
        });
        if (scroller) scroller.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
        const rootRect = scroller ? scroller.getBoundingClientRect() : { top: 0, bottom: window.innerHeight };
        els.forEach(el => {
            const r = el.getBoundingClientRect();
            if (r.top < rootRect.bottom + 40 && r.bottom > rootRect.top - 40) {
                el.classList.add('sr-instant', 'sr-visible');
            }
        });
    }

    if (typeof IntersectionObserver === 'undefined') {
        els.forEach(el => el.classList.add('sr-visible'));
        return;
    }

    studioScrollObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('sr-visible');
            }
        });
    }, { root: scroller || null, threshold: 0.12 });

    els.forEach(el => {
        if (!el.classList.contains('sr-visible')) {
            studioScrollObserver.observe(el);
        }
    });
}

const ANIMACIONES_INFO = {
    none: 'Sin animación: aparece al instante de forma estática.',
    'fade-up': 'Aparecer subiendo (estilo AOS): ideal para secciones de texto o tarjetas al bajar la página.',
    'zoom-in': 'Acercamiento suave (Zoom In): excelente para fotos de galería y productos destacados.',
    'slide-left': 'Entrada lateral (Slide): da dinamismo a portadas y anuncios promocionales.',
    float: 'Flotado continuo: movimiento suave constante, muy usado en imágenes principales.',
    pulse: 'Latido suave (Pulse): llama la atención en ofertas o botones de WhatsApp.'
};

function nuevoId() {
    return 'blk-' + (contadorId++);
}

function escHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function defaultsEstilo(tipo) {
    return {
        paddingY: tipo === 'hero' ? 64 : tipo === 'footer' ? 24 : 46,
        maxWidth: 980,
        cardSize: tipo === 'gallery' ? 230 : 220,
        radius: 10,
        animation: 'none',
        image: '',
        imgLayer: 'front',    // 'front' | 'behind' | 'background'
        imgX: 50,             // 0 - 100 (%)
        imgY: 50,             // 0 - 100 (%)
        imgScale: 40,         // 15 - 100 (%)
        imgOpacity: 100,      // 15 - 100 (%)
        customBg: '',         // vacío = usa color global
        textColor: '',
        mutedColor: '',
        borderColor: '',
        fontSize: tipo === 'textbox' ? 18 : 16,
        boxWidth: 80,         // % de ancho del cuadro de texto
        textAlign: 'left',
        boxPadding: 24,
        btnBg: '',            // vacío = usa color principal del proyecto (proyecto.primary)
        btnTextColor: '#ffffff',
        btnSize: 15,          // 12 - 26 px (escala padding proporcionalmente)
        btnIcon: '',
        btnIconPos: 'left'
    };
}

function asegurarEstilos(b) {
    const def = defaultsEstilo(b.type);
    if (b.paddingY == null) b.paddingY = def.paddingY;
    if (b.maxWidth == null) b.maxWidth = def.maxWidth;
    if (b.cardSize == null) b.cardSize = def.cardSize;
    if (b.radius == null) b.radius = def.radius;
    if (!b.animation) b.animation = def.animation;
    if (b.image == null) b.image = def.image;
    if (!b.imgLayer) b.imgLayer = def.imgLayer;
    if (b.imgX == null) b.imgX = def.imgX;
    if (b.imgY == null) b.imgY = def.imgY;
    if (b.imgScale == null) b.imgScale = def.imgScale;
    if (b.imgOpacity == null) b.imgOpacity = def.imgOpacity;
    if (b.customBg == null) b.customBg = def.customBg;
    if (b.textColor == null) b.textColor = def.textColor;
    if (b.mutedColor == null) b.mutedColor = def.mutedColor;
    if (b.borderColor == null) b.borderColor = def.borderColor;
    if (b.fontSize == null) b.fontSize = def.fontSize;
    if (b.boxWidth == null) b.boxWidth = def.boxWidth;
    if (!b.textAlign) b.textAlign = def.textAlign;
    if (b.boxPadding == null) b.boxPadding = def.boxPadding;
    if (b.btnBg == null) b.btnBg = def.btnBg;
    if (!b.btnTextColor) b.btnTextColor = def.btnTextColor;
    if (b.btnSize == null) b.btnSize = def.btnSize;
    if (b.btnIcon == null) b.btnIcon = def.btnIcon;
    if (!b.btnIconPos) b.btnIconPos = def.btnIconPos;
    if (!Array.isArray(b.shapes)) b.shapes = [];
    if (b.type === 'blank' && (b.minHeight == null || b.minHeight === '')) b.minHeight = '340px';
    if (b.minHeight == null) b.minHeight = 'auto';
    if (b.type === 'navbar') {
        if (b.mobileMenu == null) b.mobileMenu = true;
        if (!b.mobileMenuStyle) b.mobileMenuStyle = 'menu';
        if (!b.mobileMenuPos) b.mobileMenuPos = 'right';
        if (!b.navShape) b.navShape = 'classic';
    }
    return b;
}

function normalizarMinHeightCss(b) {
    const val = b?.minHeight;
    if (val == null || val === '' || val === 'auto') {
        return b?.type === 'blank' ? '340px' : '';
    }
    if (typeof val === 'number' || /^\d+$/.test(String(val).trim())) {
        return `${Number(val)}px`;
    }
    return String(val).trim();
}

function estiloMinHeightBloque(b) {
    const css = normalizarMinHeightCss(b);
    return css ? `min-height:${css};` : '';
}

function crearColumnasChecklist(n) {
    const count = Math.max(1, Math.min(50, Number(n) || 6));
    const cols = [{ name: 'Elemento / Registro', type: 'text' }];
    for (let i = 1; i < count; i++) {
        if (count <= 8 && i === count - 2) cols.push({ name: 'Estado', type: 'status' });
        else if (count <= 8 && i === count - 3) cols.push({ name: 'Valor', type: 'number' });
        else cols.push({ name: `Col ${i}`, type: 'check' });
    }
    return cols;
}

function ajustarColumnasChecklist(b, nuevoTotal) {
    const target = Math.max(1, Math.min(50, Number(nuevoTotal) || 1));
    if (!Array.isArray(b.columns)) b.columns = crearColumnasChecklist(target);
    while (b.columns.length < target) {
        b.columns.push({ name: `Col ${b.columns.length}`, type: 'check' });
    }
    if (b.columns.length > target) {
        b.columns.length = target;
    }
    (b.rows || []).forEach(r => {
        if (!Array.isArray(r.cells)) r.cells = [];
        while (r.cells.length < target) {
            const c = b.columns[r.cells.length];
            r.cells.push(c?.type === 'check' ? false : c?.type === 'status' ? 'Pendiente' : '');
        }
        if (r.cells.length > target) r.cells.length = target;
    });
}

function estiloBotonBloque(b) {
    const bg = b.btnBg || proyecto.primary;
    const fg = b.btnTextColor || '#ffffff';
    const fs = Number(b.btnSize || 15);
    const py = Math.round(fs * 0.62);
    const px = Math.round(fs * 1.35);
    return `display:inline-flex; align-items:center; justify-content:center; gap:0.45em; background:${bg}; color:${fg}; font-size:${fs}px; padding:${py}px ${px}px; border-radius:${b.radius}px; font-weight:700; text-decoration:none; border:none; cursor:pointer;`;
}

// =========================================================================
// 1. AUTENTICACIÓN PRIVADA (SHA-256 EN SPRING BOOT)
// =========================================================================

async function iniciarSesionStudio(evento) {
    evento.preventDefault();
    const clave = document.getElementById('studio-clave').value;
    const errorEl = document.getElementById('studio-auth-error');
    const submitBtn = evento.target?.querySelector('button[type="submit"]');
    const textoOriginal = submitBtn ? submitBtn.textContent : '';
    errorEl.textContent = '';
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Verificando acceso...';
    }

    try {
        let res = await fetch('/api/portafolio/studio/auth', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ clave })
        });

        // Fallback automático si el servidor aún tiene un despliegue anterior sin /studio/auth
        if (res.status === 404) {
            res = await fetch(`/api/portafolio/contacto?clave=${encodeURIComponent(clave)}`);
        }

        if (res.ok) {
            sessionStorage.setItem('rolicode_studio_ok', '1');
            mostrarWorkspace();
        } else if (res.status >= 500) {
            errorEl.textContent = 'El servidor está despertando (código ' + res.status + '). Intenta de nuevo en unos segundos.';
        } else {
            const data = await res.json().catch(() => ({}));
            errorEl.textContent = data.error || 'Clave incorrecta.';
        }
    } catch (_) {
        errorEl.textContent = 'No se pudo conectar con el servidor. Verifica tu conexión e intenta de nuevo.';
    } finally {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = textoOriginal || 'Entrar a RoliCode Studio';
        }
    }
}

function mostrarWorkspace() {
    document.getElementById('studio-auth-screen').classList.add('hidden');
    document.getElementById('studio-app').classList.remove('hidden');
    renderMisPlantillasGuardadas();
    if (!proyecto) {
        const guardado = localStorage.getItem(KEY_DRAFT_LOCAL);
        if (guardado) {
            try {
                proyecto = JSON.parse(guardado);
                asegurarPaginasProyecto();
                bloqueSeleccionadoId = proyecto.blocks?.[0]?.id || null;
                ultimoSnapshotJson = guardado;
                sincronizarControlesGlobales();
                renderBarraPaginas();
                renderCanvas();
                renderInspector();
                actualizarBotonesHistorial();
                return;
            } catch (_) {}
        }
        cargarPlantilla('landing', document.querySelector('.tpl-card[data-tpl="landing"]'));
    }
}

// =========================================================================
// HISTORIAL DE MIS PLANTILLAS GUARDADAS (REUTILIZAR / INICIAR PROYECTOS)
// =========================================================================
const KEY_MY_TEMPLATES = 'rolicode_studio_my_templates_v1';
const PLACEHOLDER_PLANTILLA_SVG = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">'
    + '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e1733"/><stop offset="100%" stop-color="#2c2249"/></linearGradient></defs>'
    + '<rect width="800" height="500" fill="url(#g)"/>'
    + '<rect x="28" y="28" width="744" height="444" rx="18" fill="none" stroke="#96BA00" stroke-opacity="0.45" stroke-width="3" stroke-dasharray="12 10"/>'
    + '<g fill="none" stroke="#96BA00" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" transform="translate(348,165)">'
    + '<rect x="0" y="0" width="104" height="84" rx="14"/>'
    + '<circle cx="32" cy="28" r="9"/>'
    + '<path d="M6 72 L36 42 L60 64 L78 48 L98 72"/>'
    + '</g>'
    + '<text x="400" y="295" text-anchor="middle" fill="#f8fafc" font-family="system-ui,sans-serif" font-size="26" font-weight="700">Imagen de Referencia</text>'
    + '<text x="400" y="330" text-anchor="middle" fill="#cbd5e1" font-family="system-ui,sans-serif" font-size="16">Arrastra, sube o pega (Ctrl+V) tu foto promocional</text>'
    + '</svg>'
);

function limpiarImagenesParaPlantillaLigera(proyectoClon) {
    const IMG_KEYS = new Set(['image', 'logoImage', 'src']);
    function recorrer(nodo) {
        if (!nodo || typeof nodo !== 'object') return;
        if (Array.isArray(nodo)) {
            nodo.forEach(item => recorrer(item));
            return;
        }
        for (const k of Object.keys(nodo)) {
            const val = nodo[k];
            if (k === 'thumbs' && Array.isArray(val)) {
                nodo[k] = val.map(t => (t && String(t).trim()) ? PLACEHOLDER_PLANTILLA_SVG : '');
            } else if (IMG_KEYS.has(k) && typeof val === 'string' && val.trim()) {
                nodo[k] = PLACEHOLDER_PLANTILLA_SVG;
            } else if (val && typeof val === 'object') {
                recorrer(val);
            }
        }
    }
    proyectoClon.media = {};
    recorrer(proyectoClon.blocks);
    recorrer(proyectoClon.pages);
    return proyectoClon;
}

function leerMisPlantillasGuardadas() {
    try {
        const raw = localStorage.getItem(KEY_MY_TEMPLATES);
        const list = raw ? JSON.parse(raw) : [];
        return Array.isArray(list) ? list : [];
    } catch {
        return [];
    }
}

function guardarListaMisPlantillas(lista) {
    localStorage.setItem(KEY_MY_TEMPLATES, JSON.stringify(lista));
}

function guardarProyectoComoPlantilla() {
    if (!proyecto) return;
    asegurarPaginasProyecto();
    const sinFotos = document.getElementById('chk-tpl-lightweight')?.checked !== false;
    const sugerido = proyecto.siteName || 'Mi Plantilla';
    const nombreRaw = prompt(
        sinFotos
            ? 'Nombre de la plantilla ligera (sin fotos pesadas, usa imagen de referencia):'
            : 'Nombre de la plantilla completa (incluyendo todas las imágenes actuales):',
        sugerido
    );
    if (!nombreRaw || !nombreRaw.trim()) return;
    const nombre = nombreRaw.trim().slice(0, 48);
    let clon = JSON.parse(JSON.stringify(proyecto));
    if (sinFotos) clon = limpiarImagenesParaPlantillaLigera(clon);
    const sizeKb = Math.max(1, Math.round(new Blob([JSON.stringify(clon)]).size / 1024));
    const lista = leerMisPlantillasGuardadas();
    const nueva = {
        id: 'tpl-' + Date.now(),
        name: nombre,
        lightweight: sinFotos,
        sizeKb,
        savedAt: new Date().toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' }),
        pagesCount: (clon.pages || []).length || 1,
        blocksCount: (clon.pages || []).reduce((acc, p) => acc + (p.blocks?.length || 0), 0),
        data: clon
    };
    lista.unshift(nueva);
    try {
        guardarListaMisPlantillas(lista);
        renderMisPlantillasGuardadas();
        alert(`Plantilla "${nombre}" guardada (${sizeKb} KB${sinFotos ? ' — ligera con imagen de referencia' : ''}).`);
    } catch {
        if (confirm('El espacio local del navegador está lleno.\n¿Quieres descargar esta plantilla como archivo .rolicode.json en tu PC para importarla cuando quieras?')) {
            descargarProyectoJson();
        }
    }
}

function cargarMiPlantillaGuardada(tplId) {
    const lista = leerMisPlantillasGuardadas();
    const tpl = lista.find(x => x.id === tplId);
    if (!tpl || !tpl.data) return;
    if (!confirm(`¿Cargar la plantilla "${tpl.name}" en el lienzo?\n(Si tienes cambios sin guardar en el diseño actual, guárdalo primero como plantilla o checkpoint).`)) return;
    proyecto = JSON.parse(JSON.stringify(tpl.data));
    asegurarPaginasProyecto();
    bloqueSeleccionadoId = proyecto.blocks?.[0]?.id || null;
    objetoSeleccionado = null;
    document.querySelectorAll('.tpl-card').forEach(c => c.classList.remove('active'));
    sincronizarControlesGlobales();
    renderBarraPaginas();
    renderCanvas();
    renderInspector();
    if (typeof guardarEnHistorial === 'function') guardarEnHistorial('Plantilla cargada: ' + tpl.name);
}

function descargarMiPlantillaJson(tplId) {
    const tpl = leerMisPlantillasGuardadas().find(x => x.id === tplId);
    if (!tpl || !tpl.data) return;
    const blob = new Blob([JSON.stringify(tpl.data, null, 2)], { type: 'application/json' });
    const slug = (tpl.name || 'plantilla').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'plantilla';
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug}.rolicode.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}

function eliminarMiPlantillaGuardada(tplId) {
    const lista = leerMisPlantillasGuardadas();
    const tpl = lista.find(x => x.id === tplId);
    if (!tpl) return;
    if (!confirm(`¿Eliminar "${tpl.name}" de tu historial de plantillas?`)) return;
    guardarListaMisPlantillas(lista.filter(x => x.id !== tplId));
    renderMisPlantillasGuardadas();
}

function renderMisPlantillasGuardadas() {
    const cont = document.getElementById('lista-mis-plantillas');
    if (!cont) return;
    const lista = leerMisPlantillasGuardadas();
    if (!lista.length) {
        cont.innerHTML = '<div class="my-tpl-empty">Aún no guardas plantillas propias. Pulsa "+ Guardar actual" para conservar este diseño y reutilizarlo después.</div>';
        return;
    }
    cont.innerHTML = lista.map(t => `
        <div class="my-tpl-card">
            <div class="my-tpl-info">
                <strong>${escHtml(t.name)}</strong>
                <span>${escHtml(t.savedAt)} • ${t.pagesCount} ${t.pagesCount === 1 ? 'ventana' : 'ventanas'}${t.sizeKb ? ` • ${t.sizeKb} KB` : ''}${t.lightweight ? ' • Ref.' : ''}</span>
            </div>
            <div class="my-tpl-actions">
                <button type="button" class="st-btn st-btn-lime" style="padding:0.18rem 0.48rem; font-size:0.68rem;" data-st-click="load-my-tpl" data-a="${escHtml(t.id)}" data-help="Carga esta plantilla en el lienzo para modificarla o iniciar un proyecto nuevo.">Cargar</button>
                <button type="button" class="st-btn st-btn-outline" style="padding:0.18rem 0.42rem; font-size:0.68rem;" data-st-click="export-my-tpl" data-a="${escHtml(t.id)}" data-help="Descarga un respaldo .rolicode.json en tu PC para abrirlo en cualquier equipo.">JSON</button>
                <button type="button" class="st-btn st-btn-danger" style="padding:0.18rem 0.4rem; font-size:0.68rem;" data-st-click="del-my-tpl" data-a="${escHtml(t.id)}" title="Eliminar del historial">✕</button>
            </div>
        </div>
    `).join('');
}

function cerrarSesionStudio() {
    sessionStorage.removeItem('rolicode_studio_ok');
    document.getElementById('studio-clave').value = '';
    document.getElementById('studio-app').classList.add('hidden');
    document.getElementById('studio-auth-screen').classList.remove('hidden');
}

