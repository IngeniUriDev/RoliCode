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

function renderTarjetaColapsableHtml({ blockId, tipo, idx, titulo, previewTexto = '', bodyHtml, deleteAct = '', deleteLabel = 'Quitar' }) {
    const esFoc = esObjetoSeleccionado(blockId, tipo, idx);
    const abierta = estaTarjetaAbierta(blockId, tipo, idx);
    const sub = previewTexto ? `<span style="font-size:0.68rem; color:var(--st-muted); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:110px;">${escHtml(previewTexto)}</span>` : '';
    return `
        <div class="item-editor-box${esFoc ? ' is-focused-obj' : ''}${abierta ? '' : ' is-collapsed'}">
            <div class="shape-card-head" data-st-click="toggle-item-card" data-a="${blockId}" data-b="${tipo}" data-c="${idx}" title="${abierta ? 'Minimizar' : 'Expandir para editar'}">
                <div style="display:flex; align-items:center; gap:0.35rem; min-width:0; flex:1;">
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
    const m = String(dataUrl || '').match(/^data:image\/([a-zA-Z0-9+.-]+)(;base64)?,([\s\S]*)$/);
    if (!m) return null;
    let ext = m[1].toLowerCase();
    if (ext === 'jpeg') ext = 'jpg';
    if (ext.includes('svg')) ext = 'svg';
    const esB64 = !!m[2];
    const payload = m[3];
    if (esB64) {
        const bin = atob(payload);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return { bytes, ext };
    }
    return { bytes: new TextEncoder().encode(decodeURIComponent(payload)), ext };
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
    errorEl.textContent = '';

    try {
        let res = await fetch('/api/portafolio/studio/auth', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ clave })
        });

        // Fallback automático si Railway aún tiene un despliegue anterior sin /studio/auth
        if (res.status === 404) {
            res = await fetch(`/api/portafolio/contacto?clave=${encodeURIComponent(clave)}`);
        }

        if (res.ok) {
            sessionStorage.setItem('rolicode_studio_ok', '1');
            mostrarWorkspace();
        } else {
            const data = await res.json().catch(() => ({}));
            errorEl.textContent = data.error || 'Clave incorrecta.';
        }
    } catch (_) {
        errorEl.textContent = 'No se pudo conectar con el servidor Spring Boot.';
    }
}

function mostrarWorkspace() {
    document.getElementById('studio-auth-screen').classList.add('hidden');
    document.getElementById('studio-app').classList.remove('hidden');
    if (!proyecto) {
        const guardado = localStorage.getItem(KEY_DRAFT_LOCAL);
        if (guardado) {
            try {
                proyecto = JSON.parse(guardado);
                bloqueSeleccionadoId = proyecto.blocks?.[0]?.id || null;
                ultimoSnapshotJson = guardado;
                sincronizarControlesGlobales();
                renderCanvas();
                renderInspector();
                actualizarBotonesHistorial();
                return;
            } catch (_) {}
        }
        cargarPlantilla('landing', document.querySelector('.tpl-card[data-tpl="landing"]'));
    }
}

function cerrarSesionStudio() {
    sessionStorage.removeItem('rolicode_studio_ok');
    document.getElementById('studio-clave').value = '';
    document.getElementById('studio-app').classList.add('hidden');
    document.getElementById('studio-auth-screen').classList.remove('hidden');
}

// =========================================================================
// 2. PLANTILLAS BASE (LANDING, TIENDA EN LÍNEA, SITIO CORPORATIVO)
// =========================================================================

function crearPlantillasBase() {
    return {
        blanco: {
            siteName: 'Mi Nuevo Sitio',
            primary: '#3C00B9',
            accent: '#96BA00',
            bg: '#130e20',
            blocks: []
        },
        landing: {
            siteName: 'NovaImpulso Digital',
            primary: '#3C00B9',
            accent: '#96BA00',
            bg: '#130e20',
            blocks: [
                asegurarEstilos({
                    id: nuevoId(),
                    type: 'hero',
                    title: 'Haz Crecer tu Negocio con Presencia Profesional',
                    subtitle: 'Diseñamos soluciones digitales rápidas, seguras y pensadas para convertir visitas en clientes reales.',
                    ctaText: 'Solicitar Cotización',
                    ctaHref: '#contacto',
                    image: '',
                    animation: 'fade-up'
                }),
                asegurarEstilos({
                    id: nuevoId(),
                    type: 'features',
                    heading: '¿Por qué trabajar con nosotros?',
                    items: [
                        { title: 'Entrega Ágil', desc: 'Avances semanales visibles desde los primeros días del proyecto.', image: '' },
                        { title: 'Diseño Adaptable', desc: 'Tu página se ve perfecta en celular, tablet y computadora.', image: '' },
                        { title: 'Soporte Directo', desc: 'Acompañamiento real por WhatsApp después del lanzamiento.', image: '' }
                    ],
                    animation: 'fade-up'
                }),
                asegurarEstilos({
                    id: nuevoId(),
                    type: 'cta',
                    title: '¿Listo para lanzar tu sitio web?',
                    subtitle: 'Platícanos tu idea y armamos una propuesta a tu medida sin compromiso.',
                    buttonText: 'Escribir por WhatsApp',
                    buttonHref: 'https://wa.me/5215665920794',
                    animation: 'none'
                }),
                asegurarEstilos({
                    id: nuevoId(),
                    type: 'footer',
                    text: '© 2026 NovaImpulso Digital • Todos los derechos reservados.'
                })
            ]
        },
        tienda: {
            siteName: 'Bazar Urbano MX',
            primary: '#1d4ed8',
            accent: '#16a34a',
            bg: '#0f172a',
            blocks: [
                asegurarEstilos({
                    id: nuevoId(),
                    type: 'hero',
                    title: 'Colección de Temporada con Envío a Todo México',
                    subtitle: 'Explora nuestros productos más vendidos y arma tu pedido directo desde el catálogo interactivo.',
                    ctaText: 'Ver Catálogo',
                    ctaHref: '#catalogo',
                    image: '',
                    animation: 'slide-left'
                }),
                asegurarEstilos({
                    id: nuevoId(),
                    type: 'catalog',
                    heading: 'Productos Destacados',
                    items: [
                        { title: 'Sudadera Minimalista', desc: 'Algodón premium 100%, tallas S a XL.', price: 690, image: '' },
                        { title: 'Mochila Antirrobo Pro', desc: 'Compartimento para laptop de 15" y puerto USB.', price: 890, image: '' },
                        { title: 'Termo Térmico 1L', desc: 'Acero inoxidable, conserva frío 24h y calor 12h.', price: 420, image: '' }
                    ],
                    animation: 'zoom-in'
                }),
                asegurarEstilos({
                    id: nuevoId(),
                    type: 'cta',
                    title: '¿Buscas pedidos de mayoreo?',
                    subtitle: 'Escríbenos para cotizar precios especiales a partir de 10 piezas.',
                    buttonText: 'Cotizar Mayoreo',
                    buttonHref: 'https://wa.me/5215665920794',
                    animation: 'pulse'
                }),
                asegurarEstilos({
                    id: nuevoId(),
                    type: 'footer',
                    text: '© 2026 Bazar Urbano MX • Pagos seguros y envíos nacionales.'
                })
            ]
        },
        corporativo: {
            siteName: 'Consultorio Integral Salud+',
            primary: '#0f766e',
            accent: '#eab308',
            bg: '#111827',
            blocks: [
                asegurarEstilos({
                    id: nuevoId(),
                    type: 'hero',
                    title: 'Atención Especializada con Tecnología de Vanguardia',
                    subtitle: 'Más de 10 años cuidando tu bienestar con diagnósticos claros, trato humano y agenda flexible.',
                    ctaText: 'Agendar Cita',
                    ctaHref: '#contacto',
                    image: '',
                    animation: 'fade-up'
                }),
                asegurarEstilos({
                    id: nuevoId(),
                    type: 'features',
                    heading: 'Nuestras Especialidades',
                    items: [
                        { title: 'Valoración Inicial', desc: 'Diagnóstico completo con plan de atención personalizado.', image: '' },
                        { title: 'Seguimiento Digital', desc: 'Recordatorios de citas y expediente organizado.', image: '' },
                        { title: 'Horarios Flexibles', desc: 'Atención de lunes a sábado con reserva en línea.', image: '' }
                    ],
                    animation: 'fade-up'
                }),
                asegurarEstilos({
                    id: nuevoId(),
                    type: 'cta',
                    title: 'Reserva tu consulta en menos de 2 minutos',
                    subtitle: 'Confirmación inmediata por WhatsApp y atención presencial o en línea.',
                    buttonText: 'Confirmar Cita',
                    buttonHref: 'https://wa.me/5215665920794',
                    animation: 'none'
                }),
                asegurarEstilos({
                    id: nuevoId(),
                    type: 'footer',
                    text: '© 2026 Consultorio Integral Salud+ • Toluca, Estado de México.'
                })
            ]
        }
    };
}

function cargarPlantilla(clave, btn) {
    const plantillas = crearPlantillasBase();
    proyecto = plantillas[clave] || plantillas.landing;
    bloqueSeleccionadoId = proyecto.blocks[0]?.id || null;
    liveCodeContext = bloqueSeleccionadoId ? 'block' : 'global';

    document.querySelectorAll('.tpl-card').forEach(c => c.classList.remove('active'));
    if (btn) btn.classList.add('active');

    sincronizarControlesGlobales();
    renderCanvas();
    renderInspector();
}

const GOOGLE_FONTS_META = {
    'Syne': { css: "'Syne', sans-serif", gf: 'Syne:wght@400;600;700;800' },
    'Unbounded': { css: "'Unbounded', sans-serif", gf: 'Unbounded:wght@400;600;700;800' },
    'Bricolage Grotesque': { css: "'Bricolage Grotesque', sans-serif", gf: 'Bricolage+Grotesque:wght@400;600;700;800' },
    'Space Grotesk': { css: "'Space Grotesk', sans-serif", gf: 'Space+Grotesk:wght@400;500;600;700' },
    'Fraunces': { css: "'Fraunces', serif", gf: 'Fraunces:wght@400;600;700;800' },
    'Archivo Black': { css: "'Archivo Black', sans-serif", gf: 'Archivo+Black' },
    'Playfair Display': { css: "'Playfair Display', serif", gf: 'Playfair+Display:wght@400;600;700;800' },
    'Cormorant Garamond': { css: "'Cormorant Garamond', serif", gf: 'Cormorant+Garamond:wght@400;600;700' },
    'Outfit': { css: "'Outfit', sans-serif", gf: 'Outfit:wght@400;500;600;700;800' },
    'Plus Jakarta Sans': { css: "'Plus Jakarta Sans', sans-serif", gf: 'Plus+Jakarta+Sans:wght@400;500;600;700;800' },
    'DM Sans': { css: "'DM Sans', sans-serif", gf: 'DM+Sans:wght@400;500;700' },
    'Inter': { css: "'Inter', sans-serif", gf: 'Inter:wght@400;500;600;700;800' },
    'Montserrat': { css: "'Montserrat', sans-serif", gf: 'Montserrat:wght@400;600;700;800' },
    'Poppins': { css: "'Poppins', sans-serif", gf: 'Poppins:wght@400;500;600;700' },
    'JetBrains Mono': { css: "'JetBrains Mono', monospace", gf: 'JetBrains+Mono:wght@400;600;700' }
};

function obtenerCssFuente(clave) {
    if (!clave || clave === 'system') return "system-ui, -apple-system, 'Segoe UI', sans-serif";
    if (clave === 'custom' && proyecto?.customFontData) {
        return `'${(proyecto.customFontName || 'CustomStudioFont').replace(/'/g, '')}', sans-serif`;
    }
    return GOOGLE_FONTS_META[clave]?.css || "system-ui, -apple-system, 'Segoe UI', sans-serif";
}

function generarUrlGoogleFontsProyecto() {
    if (!proyecto) return '';
    const fams = [];
    [proyecto.headingFont, proyecto.bodyFont].forEach(k => {
        const meta = GOOGLE_FONTS_META[k];
        if (meta && !fams.includes(meta.gf)) fams.push(meta.gf);
    });
    if (!fams.length) return '';
    return `https://fonts.googleapis.com/css2?${fams.map(f => 'family=' + f).join('&')}&display=swap`;
}

function generarFontFaceCssCustom() {
    if (!proyecto?.customFontData) return '';
    const fam = (proyecto.customFontName || 'CustomStudioFont').replace(/'/g, '');
    const fmt = proyecto.customFontFormat || 'woff2';
    return `@font-face {\n  font-family: '${fam}';\n  src: url('${proyecto.customFontData}') format('${fmt}');\n  font-display: swap;\n}\n`;
}

function aplicarTipografiasProyecto() {
    if (!proyecto) return;
    if (!proyecto.headingFont) proyecto.headingFont = 'system';
    if (!proyecto.bodyFont) proyecto.bodyFont = 'system';

    const gfUrl = generarUrlGoogleFontsProyecto();
    let linkEl = document.getElementById('studio-google-fonts-link');
    if (gfUrl) {
        if (!linkEl) {
            linkEl = document.createElement('link');
            linkEl.id = 'studio-google-fonts-link';
            linkEl.rel = 'stylesheet';
            document.head.appendChild(linkEl);
        }
        if (linkEl.href !== gfUrl) linkEl.href = gfUrl;
    } else if (linkEl) {
        linkEl.remove();
    }

    let styleEl = document.getElementById('studio-custom-font-style');
    const ffCss = generarFontFaceCssCustom();
    if (ffCss) {
        if (!styleEl) {
            styleEl = document.createElement('style');
            styleEl.id = 'studio-custom-font-style';
            document.head.appendChild(styleEl);
        }
        styleEl.textContent = ffCss;
    } else if (styleEl) {
        styleEl.remove();
    }

    const frame = document.getElementById('preview-frame');
    if (frame) {
        frame.style.setProperty('--site-font-heading', obtenerCssFuente(proyecto.headingFont));
        frame.style.setProperty('--site-font-body', obtenerCssFuente(proyecto.bodyFont));
    }

    const tieneCustom = !!proyecto.customFontData;
    const gH = document.getElementById('opt-custom-heading-group');
    const gB = document.getElementById('opt-custom-body-group');
    const oH = document.getElementById('opt-custom-heading');
    const oB = document.getElementById('opt-custom-body');
    const btnDel = document.getElementById('btn-clear-custom-font');
    const st = document.getElementById('custom-font-status');
    if (gH) gH.classList.toggle('hidden', !tieneCustom);
    if (gB) gB.classList.toggle('hidden', !tieneCustom);
    if (oH && tieneCustom) oH.textContent = `${proyecto.customFontName} (Subida)`;
    if (oB && tieneCustom) oB.textContent = `${proyecto.customFontName} (Subida)`;
    if (btnDel) btnDel.classList.toggle('hidden', !tieneCustom);
    if (st) {
        st.textContent = tieneCustom
            ? `Fuente propia activa: «${proyecto.customFontName}» (incluida en tu exportación .zip).`
            : 'Todas las fuentes de la lista son 100% libres (Google Fonts / SIL OFL). También puedes subir tu propia fuente con licencia.';
    }

    const selH = document.getElementById('font-heading');
    const selB = document.getElementById('font-body');
    if (selH) selH.value = proyecto.headingFont;
    if (selB) selB.value = proyecto.bodyFont;
}

function subirFuentePropia(input) {
    const file = input.files?.[0];
    if (!file || !proyecto) return;
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    const fmtMap = { woff2: 'woff2', woff: 'woff', ttf: 'truetype', otf: 'opentype' };
    const format = fmtMap[ext] || 'woff2';
    const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9 _-]/g, '').trim() || 'MiFuentePropia';
    const reader = new FileReader();
    reader.onload = () => {
        proyecto.customFontName = cleanName;
        proyecto.customFontData = reader.result;
        proyecto.customFontFormat = format;
        proyecto.headingFont = 'custom';
        liveCodeContext = 'global';
        aplicarTipografiasProyecto();
        renderCanvas();
    };
    reader.readAsDataURL(file);
}

function quitarFuentePropia() {
    if (!proyecto) return;
    proyecto.customFontName = '';
    proyecto.customFontData = '';
    proyecto.customFontFormat = '';
    if (proyecto.headingFont === 'custom') proyecto.headingFont = 'system';
    if (proyecto.bodyFont === 'custom') proyecto.bodyFont = 'system';
    const inp = document.getElementById('inp-custom-font');
    if (inp) inp.value = '';
    liveCodeContext = 'global';
    aplicarTipografiasProyecto();
    renderCanvas();
}

function sincronizarControlesGlobales() {
    document.getElementById('proj-name').value = proyecto.siteName;
    document.getElementById('col-primary').value = proyecto.primary;
    document.getElementById('col-accent').value = proyecto.accent;
    document.getElementById('col-bg').value = proyecto.bg;
    if (!proyecto.scrollMode) proyecto.scrollMode = 'custom';
    if (!proyecto.scrollColor) proyecto.scrollColor = proyecto.accent || '#96BA00';
    if (proyecto.enableThemeToggle == null) proyecto.enableThemeToggle = true;
    if (!proyecto.lightBg) proyecto.lightBg = '#f5f3fa';
    if (!proyecto.lightCard) proyecto.lightCard = '#ffffff';
    if (!proyecto.lightText) proyecto.lightText = '#171026';
    if (!proyecto.headingFont) proyecto.headingFont = 'system';
    if (!proyecto.bodyFont) proyecto.bodyFont = 'system';

    const sm = document.getElementById('scroll-mode');
    const sc = document.getElementById('col-scroll');
    const chk = document.getElementById('chk-site-theme');
    const lb = document.getElementById('col-light-bg');
    const lc = document.getElementById('col-light-card');
    const lt = document.getElementById('col-light-text');
    if (sm) sm.value = proyecto.scrollMode;
    if (sc) sc.value = proyecto.scrollColor;
    if (chk) chk.checked = !!proyecto.enableThemeToggle;
    if (lb) lb.value = proyecto.lightBg;
    if (lc) lc.value = proyecto.lightCard;
    if (lt) lt.value = proyecto.lightText;
    aplicarEstiloScrollVivo();
    aplicarTipografiasProyecto();
}

function cambiarTemaPreviewSitio(modo) {
    previewSiteTheme = modo;
    liveCodeContext = 'global';
    const bDark = document.getElementById('btn-prev-dark');
    const bLight = document.getElementById('btn-prev-light');
    if (bDark && bLight) {
        bDark.className = modo === 'dark' ? 'st-btn st-btn-lime' : 'st-btn st-btn-outline';
        bLight.className = modo === 'light' ? 'st-btn st-btn-lime' : 'st-btn st-btn-outline';
    }
    renderCanvas();
}

function actualizarScrollEstilo() {
    if (!proyecto) return;
    liveCodeContext = 'global';
    proyecto.scrollMode = document.getElementById('scroll-mode')?.value || 'custom';
    proyecto.scrollColor = document.getElementById('col-scroll')?.value || '#96BA00';
    aplicarEstiloScrollVivo();
    renderInspectorCodigoLateral();
}

function aplicarEstiloScrollVivo() {
    document.body.style.setProperty('--st-scroll-color', proyecto?.scrollColor || '#96BA00');
    document.body.classList.toggle('hide-scrollbars', proyecto?.scrollMode === 'hidden');
}

function actualizarGlobal(campo, valor) {
    if (!proyecto) return;
    liveCodeContext = 'global';
    proyecto[campo] = valor;
    if (campo === 'headingFont' || campo === 'bodyFont') {
        aplicarTipografiasProyecto();
    }
    renderCanvas();
}

// =========================================================================
// 3. AGREGAR, MOVER, REDIMENSIONAR Y ELIMINAR BLOQUES
// =========================================================================

function agregarBloque(tipo) {
    if (!proyecto) return;
    let nuevo;
    if (tipo === 'blank') {
        nuevo = {
            id: nuevoId(),
            type: 'blank',
            minHeight: 340,
            elements: [],
            shapes: []
        };
    } else if (tipo === 'navbar') {
        nuevo = {
            id: nuevoId(),
            type: 'navbar',
            brand: proyecto.siteName,
            logoImage: '',
            logoHeight: 36,
            links: [
                { label: 'Inicio', href: '#' },
                { label: 'Servicios', href: '#servicios' },
                { label: 'Contacto', href: '#contacto' }
            ],
            ctaText: 'Cotizar',
            ctaHref: '#contacto',
            autoMinimize: true,
            mobileMenu: true,
            mobileMenuStyle: 'menu',
            mobileMenuPos: 'right',
            paddingY: 16
        };
    } else if (tipo === 'hero') {
        nuevo = {
            id: nuevoId(),
            type: 'hero',
            title: 'Título Principal de tu Sección',
            subtitle: 'Describe brevemente el valor principal que ofreces a tus clientes.',
            ctaText: 'Empezar Ahora',
            ctaHref: '#contacto',
            image: ''
        };
    } else if (tipo === 'features') {
        nuevo = {
            id: nuevoId(),
            type: 'features',
            heading: 'Nuestros Beneficios',
            items: [
                { title: 'Beneficio 1', desc: 'Explicación breve y clara para tu cliente.', image: '' },
                { title: 'Beneficio 2', desc: 'Explicación breve y clara para tu cliente.', image: '' },
                { title: 'Beneficio 3', desc: 'Explicación breve y clara para tu cliente.', image: '' }
            ]
        };
    } else if (tipo === 'catalog') {
        nuevo = {
            id: nuevoId(),
            type: 'catalog',
            heading: 'Catálogo de Productos',
            items: [
                { title: 'Producto A', desc: 'Descripción corta del producto.', price: 350, image: '' },
                { title: 'Producto B', desc: 'Descripción corta del producto.', price: 590, image: '' }
            ]
        };
    } else if (tipo === 'gallery') {
        nuevo = {
            id: nuevoId(),
            type: 'gallery',
            heading: 'Galería de Proyectos / Fotos',
            items: [
                { title: 'Imagen 1', image: './images/diagno1.jpg' },
                { title: 'Imagen 2', image: './images/estrategia1.jpg' },
                { title: 'Imagen 3', image: './images/inventary1.jpg' }
            ]
        };
    } else if (tipo === 'textbox') {
        nuevo = {
            id: nuevoId(),
            type: 'textbox',
            boxes: [
                {
                    title: 'Cuadro de Texto 1',
                    body: 'Escribe aquí tu contenido. Agrega más cuadros al lado y todos mantendrán exactamente la misma altura.',
                    bg: '#271D3B',
                    textColor: '#f8fafc',
                    mutedColor: '#d8d2e8',
                    borderColor: '#96BA00'
                }
            ]
        };
    } else if (tipo === 'restaurant-pos') {
        nuevo = {
            id: nuevoId(),
            type: 'restaurant-pos',
            heading: 'Calculadora y Comanda de Restaurante',
            ivaPct: 16,
            propinaPct: 10,
            dishes: [
                { sku: 'PLT-01', nombre: 'Tacos al Pastor (Orden)', categoria: 'Platos Fuertes', costo: 38, precio: 95, cantidad: 0 },
                { sku: 'PLT-02', nombre: 'Hamburguesa Artesanal', categoria: 'Platos Fuertes', costo: 52, precio: 145, cantidad: 0 },
                { sku: 'BEB-01', nombre: 'Agua Fresca 1L', categoria: 'Bebidas', costo: 12, precio: 45, cantidad: 0 },
                { sku: 'POS-01', nombre: 'Pay de Queso', categoria: 'Postres', costo: 22, precio: 70, cantidad: 0 }
            ]
        };
    } else if (tipo === 'inventory-pos') {
        nuevo = {
            id: nuevoId(),
            type: 'inventory-pos',
            heading: 'Control de Inventario Contable',
            products: [
                { sku: 'SKU-01', nombre: 'Producto Estrella A', costo: 120, precio: 250, stock: 14, vendidos: 0 },
                { sku: 'SKU-02', nombre: 'Accesorio Premium B', costo: 65, precio: 150, stock: 5, vendidos: 0 },
                { sku: 'SKU-03', nombre: 'Kit Completo C', costo: 240, precio: 490, stock: 9, vendidos: 0 }
            ]
        };
    } else if (tipo === 'checklist-table') {
        const cols = crearColumnasChecklist(6);
        nuevo = {
            id: nuevoId(),
            type: 'checklist-table',
            heading: 'Checklist y Seguimiento Multicolumna',
            columns: cols,
            rows: [
                { cells: ['Registro #1 — Revisión inicial', true, true, '100', 'Listo', true] },
                { cells: ['Registro #2 — Validación visual', true, false, '60', 'En proceso', false] },
                { cells: ['Registro #3 — Aprobación cliente', false, false, '20', 'Pendiente', false] },
                { cells: ['Registro #4 — Entrega final', false, false, '0', 'Pendiente', false] }
            ]
        };
    } else if (tipo === 'whatsapp-quote') {
        nuevo = {
            id: nuevoId(),
            type: 'whatsapp-quote',
            heading: 'Solicita tu Cotización por WhatsApp',
            subtitle: 'Completa estos datos rápidos y abriremos WhatsApp con tu mensaje listo para enviar.',
            phone: '5215665920794',
            introMsg: 'Hola, me gustaría solicitar una cotización:',
            servicesText: 'Sitio Web Profesional\nTienda en Línea (E-Commerce)\nSistema / App a la Medida\nMantenimiento y Soporte',
            buttonText: 'Enviar Cotización por WhatsApp',
            btnIcon: 'whatsapp',
            btnIconPos: 'left'
        };
    } else if (tipo === 'pricing-table') {
        nuevo = {
            id: nuevoId(),
            type: 'pricing-table',
            heading: 'Planes Transparentes a tu Medida',
            subtitle: 'Elige el paquete que mejor se adapte al momento actual de tu negocio.',
            plans: [
                { title: 'Básico', badge: '', price: '$2,900', period: '/ pago único', featuresText: 'Landing page profesional\nDiseño adaptable a celular\nBotón directo a WhatsApp\nEntrega en 5 días', btnText: 'Elegir Básico', btnHref: '#contacto', featured: false },
                { title: 'Profesional', badge: 'Más Popular', price: '$5,400', period: '/ pago único', featuresText: 'Hasta 5 secciones a medida\nCatálogo o cotizador interactivo\nModo Claro / Oscuro incluido\nOptimización de velocidad WebP', btnText: 'Elegir Profesional', btnHref: '#contacto', featured: true },
                { title: 'Empresarial', badge: '', price: '$9,800', period: '/ proyecto', featuresText: 'Sitio completo + panel administrativo\nIntegración de bases de datos\nCapacitación y soporte prioritario\nDominio y despliegue incluidos', btnText: 'Cotizar Empresarial', btnHref: '#contacto', featured: false }
            ]
        };
    } else if (tipo === 'faq-accordion') {
        nuevo = {
            id: nuevoId(),
            type: 'faq-accordion',
            heading: 'Preguntas Frecuentes',
            items: [
                { q: '¿En cuánto tiempo entregan el proyecto?', a: 'Dependiendo del alcance, una página informativa se entrega en 5 a 7 días hábiles con avances visibles desde el día 2.' },
                { q: '¿Mi sitio se verá bien en celular y tablet?', a: 'Sí, todos nuestros diseños son 100% responsivos y se adaptan automáticamente a cualquier tamaño de pantalla.' },
                { q: '¿Puedo actualizar textos e imágenes después?', a: 'Claro, te entregamos el código limpio o un panel sencillo para que puedas hacer cambios cuando necesites.' },
                { q: '¿Cómo se realiza el pago y soporte?', a: 'Trabajamos con anticipo del 50% al iniciar y 50% contra entrega, además de soporte directo por WhatsApp.' }
            ]
        };
    } else if (tipo === 'image-carousel') {
        nuevo = {
            id: nuevoId(),
            type: 'image-carousel',
            heading: 'Galería Destacada',
            autoplay: true,
            intervalSec: 4,
            carouselStyle: 'classic',
            transition: 'slide',
            carouselHeight: 340,
            carouselWidthPct: 100,
            slides: [
                { image: './images/diagno1.jpg', title: 'Diagnóstico y Estrategia', subtitle: 'Analizamos tu proyecto para construir una experiencia clara y efectiva.' },
                { image: './images/estrategia1.jpg', title: 'Diseño Visual de Alto Impacto', subtitle: 'Interfaces modernas optimizadas para velocidad y conversión.' },
                { image: './images/inventary1.jpg', title: 'Sistemas Interactivos', subtitle: 'Herramientas a la medida que ahorran tiempo todos los días.' }
            ]
        };
    } else if (tipo === 'booking-agenda') {
        nuevo = {
            id: nuevoId(),
            type: 'booking-agenda',
            heading: 'Agenda tu Cita',
            subtitle: 'Selecciona la fecha y horario que mejor te convenga. Confirmación rápida.',
            durationMin: 45,
            disableSundays: true,
            whatsappPhone: '5215665920794',
            slotsText: '09:00, 10:00, 11:30, 13:00, 16:00, 17:30',
            servicesText: 'Consulta General\nDiagnóstico de Proyecto\nRevisión y Seguimiento',
            bookings: []
        };
    } else if (tipo === 'cta') {
        nuevo = {
            id: nuevoId(),
            type: 'cta',
            title: '¿Tienes dudas? Hablemos hoy mismo',
            subtitle: 'Respuesta rápida por WhatsApp o correo.',
            buttonText: 'Contactar',
            buttonHref: 'https://wa.me/5215665920794'
        };
    } else {
        nuevo = {
            id: nuevoId(),
            type: 'footer',
            text: `© 2026 ${proyecto.siteName} • Todos los derechos reservados.`
        };
    }

    asegurarEstilos(nuevo);
    if (tipo === 'navbar') {
        proyecto.blocks.unshift(nuevo);
    } else {
        proyecto.blocks.push(nuevo);
    }
    bloqueSeleccionadoId = nuevo.id;
    liveCodeContext = 'block';
    renderCanvas();
    renderInspector();
}

function seleccionarBloque(id) {
    const cambioBloque = bloqueSeleccionadoId !== id;
    bloqueSeleccionadoId = id;
    objetoSeleccionado = null;
    liveCodeContext = 'block';
    const blk = proyecto?.blocks.find(x => x.id === id);
    if (cambioBloque && (blk?.type === 'navbar' || pestanaInspector === 'formas')) {
        pestanaInspector = 'texto';
    }
    const accProp = document.getElementById('inspector-bloque')?.closest('.sidebar-acc');
    if (accProp && !accProp.classList.contains('is-open')) {
        accProp.classList.add('is-open');
    }
    renderCanvas();
    renderInspector();
}

function moverBloque(id, direccion, evento) {
    if (evento) evento.stopPropagation();
    const idx = proyecto.blocks.findIndex(b => b.id === id);
    const destino = idx + direccion;
    if (idx < 0 || destino < 0 || destino >= proyecto.blocks.length) return;
    const [item] = proyecto.blocks.splice(idx, 1);
    proyecto.blocks.splice(destino, 0, item);
    renderCanvas();
}

function eliminarBloque(id, evento) {
    if (evento) evento.stopPropagation();
    proyecto.blocks = proyecto.blocks.filter(b => b.id !== id);
    if (bloqueSeleccionadoId === id) {
        bloqueSeleccionadoId = proyecto.blocks[0]?.id || null;
    }
    renderCanvas();
    renderInspector();
}

// Arrastrar la manija verde inferior sin parpadeo para estirar la altura del bloque (min-height en px)
function iniciarResizeBloque(evento, id) {
    evento.stopPropagation();
    evento.preventDefault();
    const b = proyecto?.blocks.find(x => x.id === id);
    if (!b) return;
    bloqueSeleccionadoId = id;
    liveCodeContext = 'block';

    const handleEl = (evento._target || evento.currentTarget);
    const canvasBlock = handleEl.closest('.canvas-block');
    const seccionEl = canvasBlock?.querySelector('section, footer, nav');
    if (!seccionEl) return;

    const startY = evento.clientY;
    const startH = Math.round(seccionEl.getBoundingClientRect().height);
    const badgeEl = handleEl.querySelector('.st-resize-badge');
    handleEl.classList.add('is-resizing');
    if (badgeEl) badgeEl.textContent = `${startH}px`;

    function onMove(ev) {
        const nuevaH = Math.max(120, Math.min(5000, Math.round(startH + (ev.clientY - startY))));
        b.minHeight = `${nuevaH}px`;
        seccionEl.style.minHeight = b.minHeight;
        if (badgeEl) badgeEl.textContent = b.minHeight;
        const inp = document.getElementById('inp-blk-height-px');
        const rng = document.getElementById('range-blk-height-px');
        if (inp) inp.value = nuevaH;
        if (rng) rng.value = nuevaH;
    }

    function onUp() {
        handleEl.classList.remove('is-resizing');
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        finalizarInteraccionDirecta();
        renderInspector();
    }

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
}

// Arrastrar la imagen del contenedor SIN PARPADEO (actualiza el estilo del <img> directo, sin reconstruir innerHTML)
function iniciarDragImagenBloque(evento, id) {
    evento.stopPropagation();
    evento.preventDefault();
    const b = proyecto?.blocks.find(x => x.id === id);
    if (!b || !b.image) return;

    const imgEl = (evento._target || evento.currentTarget);
    seleccionarObjeto(id, 'capa-img', 0, imgEl);
    const contenedor = imgEl.closest('.canvas-block');
    const rect = contenedor.getBoundingClientRect();
    const startClientX = evento.clientX;
    const startClientY = evento.clientY;
    const startX = Number(b.imgX ?? 50);
    const startY = Number(b.imgY ?? 50);

    function onMove(ev) {
        const dxPct = ((ev.clientX - startClientX) / Math.max(rect.width, 1)) * 100;
        const dyPct = ((ev.clientY - startClientY) / Math.max(rect.height, 1)) * 100;
        b.imgX = Math.max(0, Math.min(100, Math.round(startX + dxPct)));
        b.imgY = Math.max(0, Math.min(100, Math.round(startY + dyPct)));

        if (b.imgLayer === 'background') {
            imgEl.style.objectPosition = `${b.imgX}% ${b.imgY}%`;
        } else {
            imgEl.style.left = `${b.imgX}%`;
            imgEl.style.top = `${b.imgY}%`;
        }

        const sx = document.getElementById('range-imgX');
        const sy = document.getElementById('range-imgY');
        const lx = document.getElementById('val-imgX');
        const ly = document.getElementById('val-imgY');
        if (sx) sx.value = b.imgX;
        if (sy) sy.value = b.imgY;
        if (lx) lx.textContent = `${b.imgX}%`;
        if (ly) ly.textContent = `${b.imgY}%`;
    }

    function onUp() {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        finalizarInteraccionDirecta();
    }

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
}

// Arrastrar cualquier cuadro de texto libremente en X / Y sin parpadeo (60fps con transform)
function iniciarDragCuadroTexto(evento, id, boxIdx) {
    evento.stopPropagation();
    evento.preventDefault();
    const b = proyecto?.blocks.find(x => x.id === id);
    if (!b || !b.boxes || !b.boxes[boxIdx]) return;

    const boxEl = (evento._target || evento.currentTarget);
    seleccionarObjeto(id, 'box', boxIdx, boxEl);
    const cx = b.boxes[boxIdx];
    const startClientX = evento.clientX;
    const startClientY = evento.clientY;
    const startOX = Number(cx.offsetX || 0);
    const startOY = Number(cx.offsetY || 0);

    function onMove(ev) {
        cx.offsetX = Math.max(-400, Math.min(400, Math.round(startOX + (ev.clientX - startClientX))));
        cx.offsetY = Math.max(-250, Math.min(250, Math.round(startOY + (ev.clientY - startClientY))));
        boxEl.style.transform = `translate3d(${cx.offsetX}px, ${cx.offsetY}px, 0)`;

        const sx = document.getElementById(`range-boxX-${boxIdx}`);
        const sy = document.getElementById(`range-boxY-${boxIdx}`);
        const lx = document.getElementById(`val-boxX-${boxIdx}`);
        const ly = document.getElementById(`val-boxY-${boxIdx}`);
        if (sx) sx.value = cx.offsetX;
        if (sy) sy.value = cx.offsetY;
        if (lx) lx.textContent = `${cx.offsetX}px`;
        if (ly) ly.textContent = `${cx.offsetY}px`;
    }

    function onUp() {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        finalizarInteraccionDirecta();
    }

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
}

// Arrastrar cualquier elemento libre (cuadro de texto, botón, imagen) dentro de un Contenedor en Blanco
function iniciarDragElementoLibre(evento, blockId, elemIdx) {
    evento.stopPropagation();
    evento.preventDefault();
    const b = proyecto?.blocks.find(x => x.id === blockId);
    if (!b || !b.elements || !b.elements[elemIdx]) return;

    const domEl = (evento._target || evento.currentTarget);
    seleccionarObjeto(blockId, 'free', elemIdx, domEl);
    domEl.dataset.dragging = '1';
    const stage = domEl.closest('section');
    const rect = stage.getBoundingClientRect();
    const item = b.elements[elemIdx];
    const startClientX = evento.clientX;
    const startClientY = evento.clientY;
    const startX = Number(leerPropVp(item, 'x', 50));
    const startY = Number(leerPropVp(item, 'y', 50));

    function onMove(ev) {
        const nx = Math.max(2, Math.min(98, Math.round(startX + ((ev.clientX - startClientX) / Math.max(rect.width, 1)) * 100)));
        const ny = Math.max(4, Math.min(96, Math.round(startY + ((ev.clientY - startClientY) / Math.max(rect.height, 1)) * 100)));
        escribirPropVp(item, 'x', nx);
        escribirPropVp(item, 'y', ny);
        domEl.style.left = `${nx}%`;
        domEl.style.top = `${ny}%`;
    }

    function onUp() {
        delete domEl.dataset.dragging;
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        finalizarInteraccionDirecta();
    }

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
}

// Arrastrar cualquier forma geométrica editable en X / Y sin parpadeo
function iniciarDragFormaBloque(evento, blockId, shapeIdx) {
    evento.stopPropagation();
    evento.preventDefault();
    const b = proyecto?.blocks.find(x => x.id === blockId);
    if (!b || !b.shapes || !b.shapes[shapeIdx]) return;

    const domEl = (evento._target || evento.currentTarget);
    seleccionarObjeto(blockId, 'shape', shapeIdx, domEl);
    domEl.dataset.dragging = '1';
    const stage = domEl.closest('.canvas-block');
    const rect = stage.getBoundingClientRect();
    const sh = b.shapes[shapeIdx];
    const startClientX = evento.clientX;
    const startClientY = evento.clientY;
    const startX = Number(leerPropVp(sh, 'x', 50));
    const startY = Number(leerPropVp(sh, 'y', 50));

    function onMove(ev) {
        const nx = Math.max(0, Math.min(100, Math.round(startX + ((ev.clientX - startClientX) / Math.max(rect.width, 1)) * 100)));
        const ny = Math.max(0, Math.min(100, Math.round(startY + ((ev.clientY - startClientY) / Math.max(rect.height, 1)) * 100)));
        escribirPropVp(sh, 'x', nx);
        escribirPropVp(sh, 'y', ny);
        domEl.style.left = `${nx}%`;
        domEl.style.top = `${ny}%`;
    }

    function onUp() {
        delete domEl.dataset.dragging;
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        finalizarInteraccionDirecta();
    }

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
}

// Redimensionar elementos libres (cuadros de texto, imágenes proporcionales, formas y capa de imagen) sin parpadeo
function iniciarResizeElementoLibre(evento, blockId, elemIdx, modo) {
    evento.stopPropagation();
    evento.preventDefault();
    const b = proyecto?.blocks.find(x => x.id === blockId);
    if (!b || !b.elements || !b.elements[elemIdx]) return;

    const item = b.elements[elemIdx];
    const domEl = (evento._target || evento.currentTarget).parentElement;
    const startX = evento.clientX;
    const startY = evento.clientY;
    const startW = Number(item.width || domEl.offsetWidth || 220);
    const startH = Number(item.minH || domEl.offsetHeight || 90);

    function onMove(ev) {
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;

        if (item.kind === 'image') {
            // Imágenes: solo esquina y únicamente cambia width (height: auto) para NO deformar jamás
            item.width = Math.max(60, Math.min(820, Math.round(startW + dx)));
            domEl.style.width = `${item.width}px`;
            return;
        }

        if (item.kind === 'button') {
            if (modo === 'e') {
                item.minW = Math.max(80, Math.min(480, Math.round(startW + dx)));
                domEl.style.minWidth = `${item.minW}px`;
                domEl.style.textAlign = 'center';
            } else {
                const startFs = Number(item.btnSize || 15);
                const nuevoFs = Math.max(11, Math.min(30, Math.round(startFs + (dx + dy) * 0.08)));
                item.btnSize = nuevoFs;
                domEl.style.fontSize = `${nuevoFs}px`;
                domEl.style.padding = `${Math.round(nuevoFs * 0.62)}px ${Math.round(nuevoFs * 1.35)}px`;
            }
            return;
        }

        if (modo === 'e' || modo === 'se') {
            item.width = Math.max(110, Math.min(860, Math.round(startW + dx)));
            domEl.style.width = `${item.width}px`;
        }
        if (modo === 'se') {
            item.minH = Math.max(48, Math.min(520, Math.round(startH + dy)));
            domEl.style.minHeight = `${item.minH}px`;
        }
    }

    function onUp() {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        finalizarInteraccionDirecta();
    }

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
}

function iniciarResizeFormaBloque(evento, blockId, shapeIdx, modo) {
    evento.stopPropagation();
    evento.preventDefault();
    const b = proyecto?.blocks.find(x => x.id === blockId);
    if (!b || !b.shapes || !b.shapes[shapeIdx]) return;

    const sh = b.shapes[shapeIdx];
    const domEl = (evento._target || evento.currentTarget).parentElement;
    domEl.dataset.dragging = '1';
    const startX = evento.clientX;
    const startY = evento.clientY;
    const startW = Number(leerPropVp(sh, 'w', 140));
    const startH = Number(leerPropVp(sh, 'h', 120));

    function onMove(ev) {
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        if (modo === 'e' || modo === 'se') {
            const nw = Math.max(12, Math.min(1200, Math.round(startW + dx)));
            escribirPropVp(sh, 'w', nw);
            domEl.style.width = `${nw}px`;
        }
        if (modo === 's' || modo === 'se') {
            const nh = Math.max(4, Math.min(1200, Math.round(startH + dy)));
            escribirPropVp(sh, 'h', nh);
            domEl.style.height = `${nh}px`;
        }
    }

    function onUp() {
        delete domEl.dataset.dragging;
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        finalizarInteraccionDirecta();
        renderInspector();
    }

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
}

const ROTATE_HANDLE_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg>';

function renderTiradorRotacionHtml(blockId, tipo, idx) {
    return `<span class="st-handle st-handle-rotate" title="Arrastra para rotar (Shift: pasos de 15°)" data-st-down="rotate-obj" data-a="${blockId}" data-b="${tipo}" data-c="${idx}">${ROTATE_HANDLE_SVG}<span class="st-rot-badge">0°</span></span>`;
}

function iniciarRotacionObjeto(evento, blockId, tipo, idx) {
    evento.stopPropagation();
    evento.preventDefault();
    const b = proyecto?.blocks.find(x => x.id === blockId);
    if (!b) return;

    let targetObj = null;
    let propName = 'rotate';
    if (tipo === 'shape') {
        targetObj = b.shapes?.[idx];
    } else if (tipo === 'free') {
        targetObj = b.elements?.[idx];
    } else if (tipo === 'capa-img') {
        targetObj = b;
        propName = 'imgRotate';
    }
    if (!targetObj) return;

    const handleEl = (evento._target || evento.currentTarget);
    const domEl = handleEl.parentElement;
    if (!domEl) return;

    seleccionarObjeto(blockId, tipo, idx, domEl);
    domEl.dataset.dragging = '1';
    handleEl.classList.add('is-rotating');

    const rect = domEl.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    const startPointerAngle = Math.atan2(evento.clientY - cy, evento.clientX - cx) * (180 / Math.PI);
    const startRot = Number(targetObj[propName] || 0);
    const badgeEl = handleEl.querySelector('.st-rot-badge');
    if (badgeEl) badgeEl.textContent = `${startRot}°`;

    function onMove(ev) {
        const curAngle = Math.atan2(ev.clientY - cy, ev.clientX - cx) * (180 / Math.PI);
        let deg = startRot + (curAngle - startPointerAngle);
        if (ev.shiftKey) {
            deg = Math.round(deg / 15) * 15;
        }
        deg = ((Math.round(deg) % 360) + 360) % 360;
        targetObj[propName] = deg;
        const baseTf = `translate(-50%, -50%) rotate(${deg}deg)`;
        domEl.style.transform = baseTf;
        if (domEl.dataset.baseTransform !== undefined) {
            domEl.dataset.baseTransform = baseTf;
        }
        if (badgeEl) badgeEl.textContent = `${deg}°`;
    }

    function onUp() {
        delete domEl.dataset.dragging;
        handleEl.classList.remove('is-rotating');
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        finalizarInteraccionDirecta();
        renderInspector();
    }

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
}

// Escalar la imagen flotante de cualquier contenedor desde su esquina sin deformarla
function iniciarResizeCapaImagen(evento, blockId) {
    evento.stopPropagation();
    evento.preventDefault();
    const b = proyecto?.blocks.find(x => x.id === blockId);
    if (!b || !b.image) return;

    const wrapEl = (evento._target || evento.currentTarget).parentElement;
    const stage = wrapEl.closest('.canvas-block');
    const stageW = Math.max(stage.getBoundingClientRect().width, 1);
    const startX = evento.clientX;
    const startScale = Number(b.imgScale || 40);

    function onMove(ev) {
        const deltaPct = ((ev.clientX - startX) / stageW) * 140;
        b.imgScale = Math.max(10, Math.min(100, Math.round(startScale + deltaPct)));
        wrapEl.style.width = `${b.imgScale}%`;
        const lbl = document.getElementById('val-imgScale');
        if (lbl) lbl.textContent = `${b.imgScale}%`;
    }

    function onUp() {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        finalizarInteraccionDirecta();
    }

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
}

// Redimensionar botón principal de cualquier contenedor (Hero, CTA, Navbar, Catálogo) desde la esquina
function iniciarResizeBotonBloque(evento, blockId) {
    evento.stopPropagation();
    evento.preventDefault();
    const b = proyecto?.blocks.find(x => x.id === blockId);
    if (!b) return;

    const btnWrap = (evento._target || evento.currentTarget).parentElement;
    const btnEl = btnWrap.querySelector('a, button');
    const startX = evento.clientX;
    const startY = evento.clientY;
    const startFs = Number(b.btnSize || 15);

    function onMove(ev) {
        const nuevoFs = Math.max(11, Math.min(30, Math.round(startFs + ((ev.clientX - startX) + (ev.clientY - startY)) * 0.08)));
        b.btnSize = nuevoFs;
        if (btnEl) {
            btnEl.style.fontSize = `${nuevoFs}px`;
            btnEl.style.padding = `${Math.round(nuevoFs * 0.62)}px ${Math.round(nuevoFs * 1.35)}px`;
        }
        const lbl = document.getElementById('val-btnSize');
        if (lbl) lbl.textContent = `${nuevoFs}px`;
    }

    function onUp() {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        finalizarInteraccionDirecta();
    }

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
}

// Redimensionar cuadros de texto en bloque 'textbox' (ancho de fila o altura mínima sin parpadeo)
function iniciarResizeCuadroTextoBloque(evento, blockId, boxIdx, modo) {
    evento.stopPropagation();
    evento.preventDefault();
    const b = proyecto?.blocks.find(x => x.id === blockId);
    if (!b || !b.boxes || !b.boxes[boxIdx]) return;

    const cx = b.boxes[boxIdx];
    const boxEl = (evento._target || evento.currentTarget).parentElement;
    const gridEl = boxEl.parentElement;
    const stageW = Math.max(gridEl.parentElement.getBoundingClientRect().width, 1);
    const startX = evento.clientX;
    const startY = evento.clientY;
    const startWidthPct = Number(b.boxWidth || 80);
    const startH = Number(cx.minH || boxEl.offsetHeight || 120);

    function onMove(ev) {
        if (modo === 'e' || modo === 'se') {
            b.boxWidth = Math.max(30, Math.min(100, Math.round(startWidthPct + ((ev.clientX - startX) / stageW) * 120)));
            gridEl.style.width = `${b.boxWidth}%`;
            const lbl = document.getElementById('val-boxWidth');
            if (lbl) lbl.textContent = `${b.boxWidth}%`;
        }
        if (modo === 'se') {
            cx.minH = Math.max(70, Math.min(540, Math.round(startH + (ev.clientY - startY))));
            boxEl.style.minHeight = `${cx.minH}px`;
        }
    }

    function onUp() {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        finalizarInteraccionDirecta();
    }

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
}

// Escalar fotos dentro de tarjetas (Beneficios, Catálogo, Galería) sin deformar (object-fit: cover)
function iniciarResizeImagenCard(evento, blockId, itemIdx) {
    evento.stopPropagation();
    evento.preventDefault();
    const b = proyecto?.blocks.find(x => x.id === blockId);
    if (!b || !b.items || !b.items[itemIdx]) return;

    const it = b.items[itemIdx];
    const wrapEl = (evento._target || evento.currentTarget).parentElement;
    const imgEl = wrapEl.querySelector('img');
    const startY = evento.clientY;
    const startH = Number(it.imgH || imgEl?.offsetHeight || 160);

    function onMove(ev) {
        it.imgH = Math.max(80, Math.min(420, Math.round(startH + (ev.clientY - startY))));
        if (imgEl) imgEl.style.height = `${it.imgH}px`;
    }

    function onUp() {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        finalizarInteraccionDirecta();
    }

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
}

// Redimensionar el Carrusel de Imágenes directamente en el lienzo (ancho % y alto px)
function iniciarResizeCarrusel(evento, blockId, modo) {
    evento.stopPropagation();
    evento.preventDefault();
    const b = proyecto?.blocks.find(x => x.id === blockId);
    if (!b || b.type !== 'image-carousel') return;

    const stageEl = (evento._target || evento.currentTarget).parentElement;
    const parentW = Math.max(stageEl.parentElement.getBoundingClientRect().width, 1);
    const startX = evento.clientX;
    const startY = evento.clientY;
    const startW = Number(b.carouselWidthPct || 100);
    const startH = Number(b.carouselHeight || stageEl.offsetHeight || 340);

    function onMove(ev) {
        if (modo === 'e' || modo === 'se') {
            b.carouselWidthPct = Math.max(40, Math.min(100, Math.round(startW + ((ev.clientX - startX) / parentW) * 110)));
            stageEl.style.width = `${b.carouselWidthPct}%`;
            const lblW = document.getElementById('val-carouselWidthPct');
            if (lblW) lblW.textContent = `${b.carouselWidthPct}%`;
        }
        if (modo === 'se') {
            b.carouselHeight = Math.max(180, Math.min(680, Math.round(startH + (ev.clientY - startY))));
            stageEl.style.minHeight = `${b.carouselHeight}px`;
            const lblH = document.getElementById('val-carouselHeight');
            if (lblH) lblH.textContent = `${b.carouselHeight}px`;
        }
    }

    function onUp() {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        finalizarInteraccionDirecta();
    }

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
}

// Redimensionar tarjetas precargadas (Beneficios, Catálogo, Galería, Planes) directamente con tiradores verdes
function iniciarResizeCardBloque(evento, blockId, tipo, idx, modo) {
    evento.stopPropagation();
    evento.preventDefault();
    const b = proyecto?.blocks.find(x => x.id === blockId);
    if (!b) return;

    const cardEl = (evento._target || evento.currentTarget).parentElement;
    const gridEl = cardEl.parentElement;
    const targetObj = tipo === 'plan' ? b.plans?.[idx] : b.items?.[idx];
    if (!targetObj) return;

    const startX = evento.clientX;
    const startY = evento.clientY;
    const startCardSize = Number(b.cardSize || 240);
    const startMinH = Number(targetObj.cardMinH || cardEl.offsetHeight || 200);

    function onMove(ev) {
        if (modo === 'e' || modo === 'se') {
            b.cardSize = Math.max(160, Math.min(480, Math.round(startCardSize + (ev.clientX - startX) * 0.85)));
            if (gridEl) gridEl.style.gridTemplateColumns = `repeat(auto-fit, minmax(${b.cardSize}px, 1fr))`;
            const lbl = document.getElementById('val-cardSize');
            if (lbl) lbl.textContent = `${b.cardSize}px`;
        }
        if (modo === 'se') {
            targetObj.cardMinH = Math.max(120, Math.min(560, Math.round(startMinH + (ev.clientY - startY))));
            cardEl.style.minHeight = `${targetObj.cardMinH}px`;
        }
    }

    function onUp() {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        finalizarInteraccionDirecta();
    }

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
}

// Redimensionar contenedores de texto de plantillas base (Hero, CTA, Footer) directamente con tiradores verdes
function iniciarResizeCajaTextoBloque(evento, blockId, modo) {
    evento.stopPropagation();
    evento.preventDefault();
    const b = proyecto?.blocks.find(x => x.id === blockId);
    if (!b) return;

    const boxEl = (evento._target || evento.currentTarget).parentElement;
    const hEl = boxEl.querySelector('h1, h2');
    const pEl = boxEl.querySelector('p');
    const startX = evento.clientX;
    const startY = evento.clientY;
    const startMaxW = Number(b.maxWidth || 980);
    const startTitleFs = Number(b.titleSize || (b.type === 'hero' ? 34 : 25));
    const startSubFs = Number(b.subtitleSize || (b.type === 'hero' ? 16 : 15));
    const startFootFs = Number(b.footerSize || 14);

    function onMove(ev) {
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        if (modo === 'e' || modo === 'se') {
            b.maxWidth = Math.max(360, Math.min(1200, Math.round(startMaxW + dx * 1.4)));
            boxEl.style.maxWidth = `${b.maxWidth}px`;
            const lblW = document.getElementById('val-maxWidth');
            if (lblW) lblW.textContent = `${b.maxWidth}px`;
        }
        if (modo === 'se') {
            if (b.type === 'footer') {
                b.footerSize = Math.max(11, Math.min(26, Math.round(startFootFs + dy * 0.12)));
                boxEl.style.fontSize = `${b.footerSize}px`;
                const lblF = document.getElementById('val-footerSize');
                if (lblF) lblF.textContent = `${b.footerSize}px`;
            } else {
                b.titleSize = Math.max(18, Math.min(68, Math.round(startTitleFs + dy * 0.18)));
                b.subtitleSize = Math.max(12, Math.min(28, Math.round(startSubFs + dy * 0.08)));
                if (hEl) hEl.style.fontSize = `${b.titleSize}px`;
                if (pEl) pEl.style.fontSize = `${b.subtitleSize}px`;
                const lblT = document.getElementById('val-titleSize');
                const lblS = document.getElementById('val-subtitleSize');
                if (lblT) lblT.textContent = `${b.titleSize}px`;
                if (lblS) lblS.textContent = `${b.subtitleSize}px`;
            }
        }
    }

    function onUp() {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        finalizarInteraccionDirecta();
    }

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
}

// Arrastrar cualquier recuadro/tarjeta precargada libremente en X / Y sin parpadeo (60fps con translate3d)
function iniciarDragCardBloque(evento, blockId, tipo, idx) {
    if (evento.target.closest('.st-handle, button, a, input, select, textarea')) return;
    evento.stopPropagation();
    const b = proyecto?.blocks.find(x => x.id === blockId);
    if (!b) return;

    let targetObj = b;
    if (tipo === 'item' || tipo === 'faq') targetObj = b.items?.[idx];
    else if (tipo === 'plan') targetObj = b.plans?.[idx];
    if (!targetObj) return;

    const cardEl = (evento._target || evento.currentTarget);
    const startClientX = evento.clientX;
    const startClientY = evento.clientY;
    const startOX = Number(leerPropVp(targetObj, 'offsetX', 0));
    const startOY = Number(leerPropVp(targetObj, 'offsetY', 0));
    let movio = false;

    function onMove(ev) {
        const dx = ev.clientX - startClientX;
        const dy = ev.clientY - startClientY;
        if (!movio && Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
        movio = true;
        const ox = Math.max(-450, Math.min(450, Math.round(startOX + dx)));
        const oy = Math.max(-320, Math.min(320, Math.round(startOY + dy)));
        escribirPropVp(targetObj, 'offsetX', ox);
        escribirPropVp(targetObj, 'offsetY', oy);
        cardEl.style.transform = `translate3d(${ox}px, ${oy}px, 0)`;
        cardEl.style.zIndex = '12';
    }

    function onUp() {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        if (movio) {
            finalizarInteraccionDirecta();
        }
    }

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
}

function resetearPosicionRecuadro(blockId, tipo, idx) {
    const b = proyecto?.blocks.find(x => x.id === blockId);
    if (!b) return;
    let targetObj = b;
    if (tipo === 'item' || tipo === 'faq') targetObj = b.items?.[idx];
    else if (tipo === 'plan') targetObj = b.plans?.[idx];
    if (!targetObj) return;
    targetObj.offsetX = 0;
    targetObj.offsetY = 0;
    renderCanvas();
    renderInspector();
}

function cambiarViewport(modo, btn) {
    viewportActual = (modo === 'tablet' || modo === 'mobile') ? modo : 'desktop';
    const frame = document.getElementById('preview-frame');
    frame.classList.remove('vp-tablet', 'vp-mobile');
    if (viewportActual === 'tablet') frame.classList.add('vp-tablet');
    if (viewportActual === 'mobile') frame.classList.add('vp-mobile');

    document.querySelectorAll('.vp-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');

    const banner = document.getElementById('vp-mode-banner');
    const txt = document.getElementById('vp-mode-banner-text');
    if (banner) banner.classList.toggle('hidden', viewportActual === 'desktop');
    if (txt && viewportActual !== 'desktop') {
        const lbl = viewportActual === 'mobile' ? 'Móvil (≤ 640px)' : 'Tablet (≤ 1024px)';
        txt.textContent = `Editando vista ${lbl} — tus ajustes de tamaño, posición y visibilidad no afectan Escritorio.`;
    }
    renderCanvas();
    renderInspector();
}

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

// Soporte para pegar imágenes directamente con Ctrl + V en el bloque seleccionado
window.addEventListener('paste', evento => {
    if (!proyecto || !bloqueSeleccionadoId) return;
    const items = evento.clipboardData?.items;
    if (!items) return;

    for (const item of items) {
        if (item.type.startsWith('image/')) {
            const file = item.getAsFile();
            if (!file) continue;
            evento.preventDefault();
            const bActual = obtenerBloqueActual();
            if (bActual && bActual.type === 'navbar') {
                comprimirLogoConTransparencia(file, dataUrl => {
                    bActual.logoImage = dataUrl;
                    renderCanvas();
                    renderInspector();
                });
                break;
            }
            comprimirImagenADataUrl(file, dataUrl => {
                const b = obtenerBloqueActual();
                if (!b) return;
                if (b.type === 'hero') {
                    b.image = dataUrl;
                } else if (b.type === 'gallery') {
                    b.items.push({ title: `Foto ${b.items.length + 1}`, image: dataUrl });
                } else if ((b.type === 'features' || b.type === 'catalog') && b.items?.length) {
                    const sinFoto = b.items.find(it => !it.image) || b.items[0];
                    sinFoto.image = dataUrl;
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

    if (b.imgLayer === 'background') {
        return `<img src="${escHtml(imgSrcRes)}" alt=""${dragAttr} style="position:absolute; inset:0; width:100%; height:100%; object-fit:cover; object-position:${b.imgX}% ${b.imgY}%; opacity:${op}; z-index:0; pointer-events:${esPreview ? 'auto' : 'none'}; ${sr.style}">`;
    }

    const zIndex = b.imgLayer === 'behind' ? 1 : 6;
    const rad = `${b.radius}px`;
    const imgRot = Number(b.imgRotate || 0);
    const rotTf = imgRot ? `translate(-50%, -50%) rotate(${imgRot}deg)` : 'translate(-50%, -50%)';
    if (esPreview) {
        return `<div class="studio-img-wrap ${sr.cls}${selCls}"${sr.attrs} title="Clic para seleccionar • Arrastra para mover • Esquina verde para escalar" data-st-down="drag-img" data-a="${b.id}" style="position:absolute; left:${b.imgX}%; top:${b.imgY}%; transform:${rotTf}; width:${b.imgScale}%; opacity:${op}; z-index:${zIndex}; ${sr.style}"><img src="${escHtml(imgSrcRes)}" alt="" style="border-radius:${rad};">${renderTiradorRotacionHtml(b.id, 'capa-img', 0)}<span class="st-handle st-handle-se" title="Escalar proporcionalmente" data-st-down="resize-capa-img" data-a="${b.id}"></span></div>`;
    }
    return `<img src="${escHtml(imgSrcRes)}" alt=""${sr.cls ? ` class="${sr.cls}"${sr.attrs}` : ''} style="position:absolute; left:${b.imgX}%; top:${b.imgY}%; transform:${rotTf}; width:${b.imgScale}%; height:auto; border-radius:${rad}; opacity:${op}; z-index:${zIndex}; ${sr.style}">`;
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

function renderFormasBloque(b, esPreview = true) {
    const shapes = Array.isArray(b.shapes) ? b.shapes : [];
    if (!shapes.length) return '';
    return shapes.map((shOrig, idx) => {
        const sh = esPreview ? resolverObjetoParaVista(shOrig) : shOrig;
        if (esPreview && sh.hiddenOnVp) return '';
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
    const capaFormas = renderFormasBloque(b, true);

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
            <section class="${animClass}" style="position:relative; overflow:hidden; background:${blkBg}; color:${blkText}; ${minHStyle} padding:${pad};">
                ${capaImg}
                ${capaFormas}
                ${inner}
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
                ${capaImg}
                ${capaFormas}
                <div class="st-selectable-card" data-st-down="drag-card-box" data-a="${b.id}" data-b="tpl" data-c="0" title="Arrastra para mover este recuadro • Clic en texto para editar" style="position:relative; z-index:3; max-width:${mw}; margin:0 auto; padding:0.5rem 0.75rem; border-radius:${rad}; ${tfHero}">
                    <div style="font-size:0.8rem; font-weight:700; letter-spacing:1.5px; text-transform:uppercase; color:${blkAccent}; margin-bottom:0.7rem;">
                        ${escHtml(siteName)}
                    </div>
                    <h1 class="${esObjetoSeleccionado(b.id, 'field', 'title') ? 'st-obj-selected' : ''}" data-st-click="select-field" data-a="${b.id}" data-b="title" title="Clic para editar el título" style="font-size:${tSize}px; line-height:1.18; max-width:740px; ${mAuto} margin-bottom:0.9rem; color:${blkText}; cursor:pointer;">${escHtml(b.title)}</h1>
                    <p class="${esObjetoSeleccionado(b.id, 'field', 'subtitle') ? 'st-obj-selected' : ''}" data-st-click="select-field" data-a="${b.id}" data-b="subtitle" title="Clic para editar el subtítulo" style="font-size:${sSize}px; color:${blkMuted}; max-width:620px; ${mAuto} margin-bottom:1.5rem; line-height:1.6; cursor:pointer;">${escHtml(b.subtitle)}</p>
                    <span class="studio-btn-wrap">
                        <a href="${escHtml(b.ctaHref)}" data-st-prevent="1" style="${estiloBotonBloque(b)}">
                            ${heroBtnInner}
                        </a>
                        <span class="st-handle st-handle-se" title="Cambiar tamaño del botón" data-st-down="resize-btn" data-a="${b.id}"></span>
                    </span>
                    <span class="st-handle st-handle-e" title="Ajustar ancho del contenido" data-st-down="resize-tpl-box" data-a="${b.id}" data-b="e"></span>
                    <span class="st-handle st-handle-se" title="Ajustar tamaño del título y subtítulo" data-st-down="resize-tpl-box" data-a="${b.id}" data-b="se"></span>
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
                    <div style="width:${b.boxWidth}%; margin:0 auto; display:grid; grid-template-columns:repeat(${cols}, minmax(0, 1fr)); gap:1rem; align-items:stretch;">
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
                    ? `<div class="studio-card-img-wrap" style="border-radius:${rad} ${rad} 0 0; overflow:hidden;"><img src="${escHtml(resolverMediaUrl(it.image))}" alt="${escHtml(it.title)}" style="height:${Number(it.imgH || 190)}px;"><span class="st-handle st-handle-se" title="Ajustar tamaño de imagen sin deformar" data-st-down="resize-card-img" data-a="${b.id}" data-b="${idx}"></span></div>`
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
                        <div style="background:${cardSurface}; border:1px solid ${cardBorder}; border-radius:${rad}; padding:1.15rem;">
                            <div class="st-cal-head">
                                <button type="button" data-st-click="ag-month" data-a="${b.id}" data-b="-1" style="background:transparent;border:1px solid ${cardBorder};color:${blkText};border-radius:6px;padding:0.25rem 0.6rem;cursor:pointer;font-weight:700;">‹</button>
                                <strong style="font-size:0.95rem; color:${blkText};">${MESES_ES[st.month]} ${st.year}</strong>
                                <button type="button" data-st-click="ag-month" data-a="${b.id}" data-b="1" style="background:transparent;border:1px solid ${cardBorder};color:${blkText};border-radius:6px;padding:0.25rem 0.6rem;cursor:pointer;font-weight:700;">›</button>
                            </div>
                            <div class="st-cal-weekdays"><span>Do</span><span>Lu</span><span>Ma</span><span>Mi</span><span>Ju</span><span>Vi</span><span>Sá</span></div>
                            <div class="st-cal-days">${calCells}</div>
                            <small style="display:block; margin-top:0.7rem; font-size:0.74rem; color:${blkMuted};">Duración estimada: <strong>${Number(b.durationMin || 45)} min</strong>${b.disableSundays ? ' • Domingos cerrado' : ''}</small>
                        </div>
                        <div style="background:${cardSurface}; border:1px solid ${cardBorder}; border-radius:${rad}; padding:1.15rem;">
                            <div style="font-size:0.82rem; font-weight:700; color:${blkAccent}; margin-bottom:0.45rem;">Horarios para ${escHtml(st.date)}</div>
                            <div class="st-slots-grid">${slotsHtml}</div>
                            <div style="display:grid; gap:0.55rem;">
                                <select id="ag-srv-${b.id}" style="padding:0.5rem 0.65rem; border-radius:7px; border:1px solid ${cardBorder}; background:${blkBg}; color:${blkText}; font-size:0.84rem;">
                                    ${svs.map(s => `<option value="${escHtml(s)}">${escHtml(s)}</option>`).join('')}
                                </select>
                                <input id="ag-name-${b.id}" type="text" placeholder="Tu nombre completo" style="padding:0.5rem 0.65rem; border-radius:7px; border:1px solid ${cardBorder}; background:${blkBg}; color:${blkText}; font-size:0.84rem;">
                                <input id="ag-contact-${b.id}" type="text" placeholder="WhatsApp o correo" style="padding:0.5rem 0.65rem; border-radius:7px; border:1px solid ${cardBorder}; background:${blkBg}; color:${blkText}; font-size:0.84rem;">
                                <div style="display:flex; gap:0.5rem; flex-wrap:wrap; margin-top:0.2rem;">
                                    <button type="button" data-st-click="ag-book" data-a="${b.id}" style="${estiloBotonBloque(b)} flex:1; cursor:pointer;">Confirmar Cita</button>
                                    ${b.whatsappPhone ? `<button type="button" data-st-click="ag-wa" data-a="${b.id}" style="background:#16a34a; color:#fff; border:none; border-radius:${rad}; padding:0.55rem 0.85rem; font-weight:700; font-size:0.82rem; cursor:pointer;">WhatsApp</button>` : ''}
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
                ${capaImg}
                <div class="st-selectable-card" data-st-down="drag-card-box" data-a="${b.id}" data-b="tpl" data-c="0" title="Arrastra para mover este recuadro • Clic en texto para editar" style="position:relative; z-index:3; max-width:${mw}; margin:0 auto; padding:0.5rem 0.75rem; border-radius:${rad}; ${tfCta}">
                    <h2 class="${esObjetoSeleccionado(b.id, 'field', 'title') ? 'st-obj-selected' : ''}" data-st-click="select-field" data-a="${b.id}" data-b="title" title="Clic para editar el título" style="font-size:${tSize}px; margin-bottom:0.5rem; color:${blkText}; cursor:pointer;">${escHtml(b.title)}</h2>
                    <p class="${esObjetoSeleccionado(b.id, 'field', 'subtitle') ? 'st-obj-selected' : ''}" data-st-click="select-field" data-a="${b.id}" data-b="subtitle" title="Clic para editar el subtítulo" style="font-size:${sSize}px; color:${blkMuted}; max-width:580px; ${mAuto} margin-bottom:1.25rem; cursor:pointer;">${escHtml(b.subtitle)}</p>
                    <span class="studio-btn-wrap">
                        <a href="${escHtml(b.buttonHref)}" data-st-prevent="1" style="${estiloBotonBloque(b)}">
                            ${ctaBtnInner}
                        </a>
                        <span class="st-handle st-handle-se" title="Cambiar tamaño del botón" data-st-down="resize-btn" data-a="${b.id}"></span>
                    </span>
                    <span class="st-handle st-handle-e" title="Ajustar ancho del contenido" data-st-down="resize-tpl-box" data-a="${b.id}" data-b="e"></span>
                    <span class="st-handle st-handle-se" title="Ajustar tamaño del texto" data-st-down="resize-tpl-box" data-a="${b.id}" data-b="se"></span>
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
                <label>Posición Horizontal X (o arrastra la foto)</label>
                <div class="range-row">
                    <input type="range" id="range-imgX" min="0" max="100" value="${b.imgX}" data-st-input="blk-num" data-a="imgX" data-b="%">
                    <span class="range-val" id="val-imgX">${b.imgX}%</span>
                </div>
            </div>
            <div class="field-group">
                <label>Posición Vertical Y</label>
                <div class="range-row">
                    <input type="range" id="range-imgY" min="0" max="100" value="${b.imgY}" data-st-input="blk-num" data-a="imgY" data-b="%">
                    <span class="range-val" id="val-imgY">${b.imgY}%</span>
                </div>
            </div>
            ${b.imgLayer !== 'background' ? `
            <div class="field-group">
                <label>Tamaño de la Imagen</label>
                <div class="range-row">
                    <input type="range" min="15" max="100" value="${b.imgScale}" data-st-input="blk-num" data-a="imgScale" data-b="%">
                    <span class="range-val" id="val-imgScale">${b.imgScale}%</span>
                </div>
            </div>` : ''}
            <div class="field-group" style="margin-bottom:0;">
                <label>Opacidad / Transparencia</label>
                <div class="range-row">
                    <input type="range" min="15" max="100" value="${b.imgOpacity}" data-st-input="blk-num" data-a="imgOpacity" data-b="%">
                    <span class="range-val" id="val-imgOpacity">${b.imgOpacity}%</span>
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
    const lista = shapes.map((sh, i) => {
        const foc = esObjetoSeleccionado(b.id, 'shape', i) ? ' is-focused-obj' : '';
        const fillType = sh.fillType || (sh.image ? 'image' : 'solid');
        let tabBody = '';

        if (subtab === 'aspecto') {
            tabBody = `
                <div class="field-group" style="margin-bottom:0.45rem;">
                    <label>Ancho — Eje X (${sh.w}px)</label>
                    <div class="range-row">
                        <input type="range" min="12" max="1200" step="2" value="${sh.w}" data-st-input="shape-field" data-a="${i}" data-b="w">
                        <input type="number" min="12" max="1200" value="${sh.w}" data-st-input="shape-field" data-a="${i}" data-b="w" style="width:66px;padding:0.25rem 0.35rem;font-size:0.75rem;">
                    </div>
                </div>
                <div class="field-group" style="margin-bottom:0.5rem;">
                    <label>Alto — Eje Y (${sh.h}px)</label>
                    <div class="range-row">
                        <input type="range" min="4" max="1200" step="2" value="${sh.h}" data-st-input="shape-field" data-a="${i}" data-b="h">
                        <input type="number" min="4" max="1200" value="${sh.h}" data-st-input="shape-field" data-a="${i}" data-b="h" style="width:66px;padding:0.25rem 0.35rem;font-size:0.75rem;">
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
                        <option value="behind" ${sh.layer !== 'front' ? 'selected' : ''}>Detrás del contenido</option>
                        <option value="front" ${sh.layer === 'front' ? 'selected' : ''}>Al frente</option>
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
                    <div class="field-group" style="margin-bottom:0;">
                        <label>Oscurecer fondo (${Number(sh.imageOverlay ?? 0)}%)</label>
                        <input type="range" min="0" max="80" step="5" value="${Number(sh.imageOverlay ?? 0)}" data-st-input="shape-field" data-a="${i}" data-b="imageOverlay">
                    </div>
                </div>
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
                <div class="field-group" style="margin-bottom:0;"><label>Destino (ej. #contacto)</label><input type="text" value="${escHtml(l.href)}" data-st-input="navlink-field" data-a="${i}" data-b="href"></div>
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
                ${!esGal ? `<div class="field-group"><label>Descripción</label><input type="text" value="${escHtml(it.desc || '')}" data-st-input="item-field" data-a="${i}" data-b="desc"></div>` : ''}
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
            ${itemsHtml}
            <button type="button" class="st-btn st-btn-outline" style="width:100%; justify-content:center;" data-st-click="add-item">+ Agregar ${esCat ? 'Producto' : esGal ? 'Foto' : 'Tarjeta'}</button>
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

// =========================================================================
// 7. MODAL Y GENERADOR DE CÓDIGO MULTI-FRAMEWORK (.ZIP PURO EN JS)
// =========================================================================

function abrirModalExportar() {
    document.getElementById('modal-exportar').classList.remove('hidden');
}

function cerrarModalExportar() {
    document.getElementById('modal-exportar').classList.add('hidden');
}

function seleccionarStack(stack, btn) {
    stackSeleccionado = stack;
    document.querySelectorAll('.stack-option').forEach(el => el.classList.remove('selected'));
    if (btn) btn.classList.add('selected');
}

function generarCssBaseExport() {
    const scrollCss = proyecto.scrollMode === 'hidden'
        ? `html, body { scrollbar-width: none; -ms-overflow-style: none; }\nhtml::-webkit-scrollbar, body::-webkit-scrollbar { display: none; }`
        : `html { scrollbar-width: thin; scrollbar-color: ${proyecto.scrollColor || proyecto.accent} ${proyecto.bg}; }\n::-webkit-scrollbar { width: 7px; height: 7px; }\n::-webkit-scrollbar-track { background: ${proyecto.bg}; }\n::-webkit-scrollbar-thumb { background: ${proyecto.scrollColor || proyecto.accent}; border-radius: 999px; }`;

    const ffCss = generarFontFaceCssCustom();
    const fontHeadingCss = obtenerCssFuente(proyecto.headingFont);
    const fontBodyCss = obtenerCssFuente(proyecto.bodyFont);

    return `${ffCss}:root {
  --primary: ${proyecto.primary};
  --accent: ${proyecto.accent};
  --bg: ${proyecto.bg};
  --card: #1e293b;
  --text: #f8fafc;
  --muted: #cbd5e1;
  --site-font-heading: ${fontHeadingCss};
  --site-font-body: ${fontBodyCss};
}
* { box-sizing: border-box; margin: 0; padding: 0; }
${scrollCss}
body { font-family: var(--site-font-body); background: var(--bg); color: var(--text); line-height: 1.6; transition: background 0.25s ease, color 0.25s ease; }
h1, h2, h3, .site-nav strong { font-family: var(--site-font-heading); }
body.light-mode { --bg: ${proyecto.lightBg || '#f5f3fa'}; --card: ${proyecto.lightCard || '#ffffff'}; --text: ${proyecto.lightText || '#171026'}; --muted: #4a4160; }
.theme-fab { position: fixed; bottom: 18px; right: 18px; z-index: 60; background: var(--primary); color: #fff; border: 2px solid var(--accent); border-radius: 10px; padding: 0.55rem 0.95rem; font-weight: 700; font-size: 0.82rem; cursor: pointer; }
.section { margin: 0 auto; }
.hero { text-align: center; border-bottom: 3px solid var(--accent); }
.hero h1 { font-size: clamp(1.9rem, 4vw, 2.8rem); margin-bottom: 0.9rem; }
.hero p { color: var(--muted); max-width: 600px; margin: 0 auto 1.5rem; }
.btn { display: inline-flex; align-items: center; justify-content: center; gap: 0.45em; background: var(--primary); color: #fff; padding: 0.8rem 1.5rem; border-radius: 8px; text-decoration: none; font-weight: 700; border: none; cursor: pointer; }
.btn-accent { background: var(--accent); color: #130e20; }
.st-svg-icon { display: inline-block; vertical-align: middle; flex-shrink: 0; }
.site-nav-row { display: flex; justify-content: space-between; align-items: center; gap: 1rem; width: 100%; }
.site-nav-links { display: flex; align-items: center; gap: 1.1rem; flex-wrap: wrap; }
.site-nav-burger { display: none; align-items: center; justify-content: center; width: 38px; height: 38px; border-radius: 9px; border: 1px solid rgba(255,255,255,0.22); background: rgba(255,255,255,0.08); color: inherit; cursor: pointer; }
.site-nav-drawer { display: none; width: 100%; flex-direction: column; gap: 0.65rem; padding-top: 0.85rem; margin-top: 0.65rem; border-top: 1px solid rgba(255,255,255,0.14); }
.site-nav-drawer a.drawer-link { display: block; padding: 0.5rem 0.7rem; border-radius: 7px; background: rgba(255,255,255,0.06); color: inherit; text-decoration: none; font-weight: 600; }
@media (max-width: 768px) {
  .site-nav[data-mobile-menu="1"] .site-nav-links { display: none; }
  .site-nav[data-mobile-menu="1"] .site-nav-burger { display: inline-flex; }
  .site-nav[data-mobile-menu="1"] .site-nav-drawer.is-open { display: flex; }
}
.grid { display: grid; gap: 1.2rem; margin-top: 1.5rem; }
.card { background: var(--card); border-top: 3px solid var(--accent); overflow: hidden; }
.card-pad { padding: 1.3rem; }
.card img { width: 100%; height: 170px; object-fit: cover; display: block; }
.card h3 { margin-bottom: 0.45rem; }
.card p { color: var(--muted); font-size: 0.92rem; margin-bottom: 0.8rem; }
.price { font-size: 1.25rem; font-weight: 800; color: var(--accent); margin-bottom: 0.8rem; }
.cta-band { background: var(--primary); text-align: center; }
.cart-bar { position: sticky; top: 0; z-index: 20; background: #090612; border-bottom: 1px solid var(--accent); padding: 0.7rem 1.5rem; display: flex; justify-content: space-between; align-items: center; }
footer { background: #090612; color: #94a3b8; text-align: center; font-size: 0.85rem; }
.chk-scroll { overflow-x: auto; border-radius: 10px; border: 1px solid rgba(150,186,0,0.28); }
.chk-table { width: max-content; min-width: 100%; border-collapse: separate; border-spacing: 0; font-size: 0.84rem; }
.chk-table th, .chk-table td { padding: 0.55rem 0.7rem; border-bottom: 1px solid rgba(150,186,0,0.16); border-right: 1px solid rgba(150,186,0,0.12); white-space: nowrap; }
.chk-table th:first-child, .chk-table td:first-child { position: sticky; left: 0; z-index: 4; background: var(--card); min-width: 170px; border-right: 2px solid var(--accent); }
.faq-item { background: var(--card); border: 1px solid rgba(150,186,0,0.25); border-radius: 10px; margin-bottom: 0.6rem; overflow: hidden; }
.faq-q { width: 100%; display: flex; justify-content: space-between; align-items: center; padding: 0.9rem 1.05rem; border: none; background: transparent; color: var(--text); font-weight: 700; font-size: 0.95rem; cursor: pointer; text-align: left; }
.faq-a { display: none; padding: 0 1.05rem 0.95rem; color: var(--muted); font-size: 0.9rem; }
.faq-item.is-open .faq-a { display: block; }
.car-wrap { position: relative; border-radius: 12px; overflow: hidden; min-height: 320px; display: flex; align-items: flex-end; background: var(--card); margin: 0 auto; }
@keyframes stCarSlideNext { from { opacity: 0.25; transform: translateX(46px); } to { opacity: 1; transform: translateX(0); } }
@keyframes stCarSlidePrev { from { opacity: 0.25; transform: translateX(-46px); } to { opacity: 1; transform: translateX(0); } }
@keyframes stCarFade { from { opacity: 0; } to { opacity: 1; } }
@keyframes stCarZoom { from { opacity: 0.15; transform: scale(1.12); } to { opacity: 1; transform: scale(1); } }
@keyframes stCarFlip { from { opacity: 0.2; transform: perspective(900px) rotateY(-18deg) scale(0.96); } to { opacity: 1; transform: perspective(900px) rotateY(0deg) scale(1); } }
@keyframes stCarSlideUp { from { opacity: 0.2; transform: translateY(34px); } to { opacity: 1; transform: translateY(0); } }
.car-anim-slide-next { animation: stCarSlideNext 0.52s cubic-bezier(0.22, 1, 0.36, 1) both; }
.car-anim-slide-prev { animation: stCarSlidePrev 0.52s cubic-bezier(0.22, 1, 0.36, 1) both; }
.car-anim-fade { animation: stCarFade 0.55s ease both; }
.car-anim-zoom { animation: stCarZoom 0.65s cubic-bezier(0.22, 1, 0.36, 1) both; }
.car-anim-flip { animation: stCarFlip 0.62s cubic-bezier(0.22, 1, 0.36, 1) both; }
.car-anim-slide-up { animation: stCarSlideUp 0.52s cubic-bezier(0.22, 1, 0.36, 1) both; }
.car-peek-track { display: flex; align-items: center; justify-content: center; gap: 12px; width: 100%; height: 100%; padding: 14px 10px 38px; overflow: hidden; }
.car-peek-card { position: relative; border-radius: 10px; overflow: hidden; flex-shrink: 0; height: 100%; cursor: pointer; transition: transform 0.45s ease, opacity 0.4s ease; }
.car-peek-card.is-side { width: 20%; opacity: 0.52; transform: scale(0.9); }
.car-peek-card.is-active { width: 64%; opacity: 1; z-index: 2; box-shadow: 0 14px 32px rgba(0,0,0,0.45); }
.car-split-grid { position: absolute; inset: 0; overflow: hidden; perspective: 1200px; }
.car-split-part { position: absolute; overflow: hidden; }
.car-split-part img { position: absolute; object-fit: cover; object-position: center; max-width: none !important; display: block; pointer-events: none; }
@keyframes stSplitFromLeft { from { opacity: 0; transform: translateX(-100%); } to { opacity: 1; transform: translateX(0); } }
@keyframes stSplitFromRight { from { opacity: 0; transform: translateX(100%); } to { opacity: 1; transform: translateX(0); } }
@keyframes stSplitFromBottom { from { opacity: 0; transform: translateY(100%); } to { opacity: 1; transform: translateY(0); } }
@keyframes stSplitFlip3d { from { opacity: 0; transform: rotateX(85deg); } to { opacity: 1; transform: rotateX(0deg); } }
@keyframes stSplitDiagL { from { opacity: 0; transform: translate(-70%,-35%); } to { opacity: 1; transform: translate(0,0); } }
@keyframes stSplitDiagR { from { opacity: 0; transform: translate(70%,-35%); } to { opacity: 1; transform: translate(0,0); } }
.car-sp-left { animation: stSplitFromLeft 0.7s cubic-bezier(0.22,1,0.36,1) both; }
.car-sp-right { animation: stSplitFromRight 0.7s cubic-bezier(0.22,1,0.36,1) both; }
.car-sp-bottom { animation: stSplitFromBottom 0.75s cubic-bezier(0.22,1,0.36,1) both; }
.car-sp-3d { animation: stSplitFlip3d 0.78s cubic-bezier(0.22,1,0.36,1) both; transform-origin: 50% 100%; }
.car-sp-diag-l { animation: stSplitDiagL 0.75s cubic-bezier(0.22,1,0.36,1) both; }
.car-sp-diag-r { animation: stSplitDiagR 0.75s cubic-bezier(0.22,1,0.36,1) both; }
.car-diag-bg { position: absolute; inset: -12%; background-size: cover; background-position: center; filter: blur(24px) brightness(0.65); transform: scale(1.12); animation: stCarFade 0.65s ease both; }
.car-diag-panels { position: relative; z-index: 2; width: 88%; height: 76%; margin: auto; filter: drop-shadow(0 14px 28px rgba(0,0,0,0.45)); }
.car-diag-panel { position: absolute; inset: 0; background-size: cover; background-position: center; border-radius: 8px; }
.car-diag-panel.is-left { clip-path: polygon(0 0, 62% 0, 42% 100%, 0 100%); animation: stSplitDiagL 0.65s cubic-bezier(0.22,1,0.36,1) both; }
.car-diag-panel.is-right { clip-path: polygon(64% 0, 100% 0, 100% 100%, 44% 100%); transform: translateY(10px); animation: stSplitDiagR 0.65s 0.08s cubic-bezier(0.22,1,0.36,1) both; }
.car-thumbs-layout { display: grid; grid-template-columns: minmax(0, 4fr) minmax(90px, 1fr); gap: 6px; width: 100%; height: 100%; }
.car-thumbs-main { position: relative; overflow: hidden; border-radius: 8px; display: flex; align-items: flex-end; }
.car-thumbs-rail { display: flex; flex-direction: column; gap: 6px; overflow-y: auto; padding: 4px 2px; }
.car-thumb-btn { position: relative; flex: 1 0 58px; border-radius: 6px; overflow: hidden; border: 2px solid transparent; padding: 0; cursor: pointer; opacity: 0.48; background: #1a1429; }
.car-thumb-btn.is-active, .car-thumb-btn:hover { opacity: 1; border-color: var(--accent); }
.car-thumb-btn img { width: 100%; height: 100%; object-fit: cover; display: block; }
.car-thumb-lbl { position: absolute; inset: auto 0 0 0; padding: 3px 5px; font-size: 0.65rem; font-weight: 700; color: #fff; background: rgba(10,6,18,0.72); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.car-coverflow-stage { display: flex; align-items: center; justify-content: center; width: 100%; height: 100%; perspective: 1100px; padding: 18px 14px 40px; }
.car-cf-card { position: relative; height: 100%; border-radius: 12px; overflow: hidden; cursor: pointer; box-shadow: 0 18px 36px rgba(0,0,0,0.45); }
.car-cf-card.is-prev { width: 28%; transform: translateX(18%) rotateY(34deg) scale(0.84); opacity: 0.62; z-index: 1; }
.car-cf-card.is-center { width: 56%; transform: translateZ(30px); opacity: 1; z-index: 3; border: 2px solid var(--accent); }
.car-cf-card.is-next { width: 28%; transform: translateX(-18%) rotateY(-34deg) scale(0.84); opacity: 0.62; z-index: 1; }
.ag-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.15rem; align-items: start; }
.ag-cal-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.7rem; }
.ag-days { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; text-align: center; }
.ag-day { border: 1px solid rgba(150,186,0,0.24); background: transparent; color: var(--text); border-radius: 8px; padding: 0.45rem 0; font-weight: 600; cursor: pointer; }
.ag-day.is-sel { background: var(--accent); color: #130e20; font-weight: 800; }
.ag-day:disabled { opacity: 0.28; cursor: not-allowed; }
.ag-slots { display: grid; grid-template-columns: repeat(auto-fill, minmax(82px, 1fr)); gap: 0.45rem; margin-bottom: 0.85rem; }
.ag-slot { padding: 0.45rem; border-radius: 8px; border: 1px solid rgba(150,186,0,0.35); background: transparent; color: var(--text); font-weight: 700; cursor: pointer; }
.ag-slot.is-sel { background: var(--primary); color: #fff; border-color: var(--accent); }
.ag-slot:disabled { opacity: 0.35; text-decoration: line-through; cursor: not-allowed; }
.car-btn { position: absolute; top: 50%; transform: translateY(-50%); z-index: 3; width: 38px; height: 38px; border-radius: 50%; border: 1px solid rgba(255,255,255,0.3); background: rgba(17,12,29,0.72); color: #fff; cursor: pointer; font-size: 1.1rem; }

/* Animaciones integradas */
@keyframes stFadeUp { from { opacity: 0; transform: translateY(28px); } to { opacity: 1; transform: translateY(0); } }
@keyframes stZoomIn { from { opacity: 0; transform: scale(0.9); } to { opacity: 1; transform: scale(1); } }
@keyframes stSlideLeft { from { opacity: 0; transform: translateX(-34px); } to { opacity: 1; transform: translateX(0); } }
@keyframes stFloat { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
@keyframes stPulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.02); } }
.anim-fade-up { animation: stFadeUp 0.7s cubic-bezier(0.22, 1, 0.36, 1) both; }
.anim-zoom-in { animation: stZoomIn 0.65s cubic-bezier(0.22, 1, 0.36, 1) both; }
.anim-slide-left { animation: stSlideLeft 0.7s cubic-bezier(0.22, 1, 0.36, 1) both; }
.anim-float { animation: stFloat 3.6s ease-in-out infinite; }
.anim-pulse { animation: stPulse 2.4s ease-in-out infinite; }
@keyframes stShapeFloat { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-14px); } }
@keyframes stShapeSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
@keyframes stShapePulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.07); } }
@keyframes stShapeSway { 0%, 100% { transform: rotate(-6deg); } 50% { transform: rotate(6deg); } }
@keyframes stShapeSpin3dY { from { transform: rotateX(var(--st-rx, 10deg)) rotateY(0deg); } to { transform: rotateX(var(--st-rx, 10deg)) rotateY(360deg); } }
@keyframes stShapeOrbit3d { 0%, 100% { transform: rotateX(16deg) rotateY(-24deg); } 25% { transform: rotateX(-12deg) rotateY(24deg); } 50% { transform: rotateX(-18deg) rotateY(14deg); } 75% { transform: rotateX(14deg) rotateY(-14deg); } }
.st-idle-float { animation: stShapeFloat var(--st-idle-dur, 4s) ease-in-out infinite; }
.st-idle-spin { animation: stShapeSpin var(--st-idle-dur, 6s) linear infinite; }
.st-idle-pulse { animation: stShapePulse var(--st-idle-dur, 3s) ease-in-out infinite; }
.st-idle-sway { animation: stShapeSway var(--st-idle-dur, 4s) ease-in-out infinite; }
.st-idle-spin-3d-y { animation: stShapeSpin3dY var(--st-idle-dur, 5s) linear infinite; }
.st-idle-spin-3d-orbit { animation: stShapeOrbit3d var(--st-idle-dur, 6s) ease-in-out infinite; }
.sr-el { opacity: 0; transition: opacity 0.65s cubic-bezier(0.22, 1, 0.36, 1), translate 0.65s cubic-bezier(0.22, 1, 0.36, 1), scale 0.65s cubic-bezier(0.22, 1, 0.36, 1); will-change: opacity, translate, scale; }
.sr-el[data-sr="fade-up"] { translate: 0 36px; }
.sr-el[data-sr="fade-in"] { translate: 0 0; }
.sr-el[data-sr="zoom-in"] { scale: 0.88; }
.sr-el[data-sr="slide-left"] { translate: -46px 0; }
.sr-el[data-sr="slide-right"] { translate: 46px 0; }
.sr-el.sr-visible { opacity: 1; translate: 0 0; scale: 1; }
${generarCssResponsiveExport()}
`;
}

function generarArchivosProyecto(stack) {
    const dataJson = JSON.stringify(proyecto, null, 2);
    const css = generarCssBaseExport();
    const tieneCatalogo = proyecto.blocks.some(b => b.type === 'catalog');

    if (stack === 'html') {
        const bodyHtml = proyecto.blocks.map(b => {
            asegurarEstilos(b);
            const anim = claseAnimacion(b.animation);
            const pad = `${b.paddingY}px 1.5rem`;
            const capaImg = renderCapaImagenBloque(b, false);
            const minHExp = estiloMinHeightBloque(b);
            if (b.type === 'blank') {
                const capaFormasExp = renderFormasBloque(b, false);
                const inner = (b.elements || []).map((el, idx) => {
                    const rElAttr = ` data-r-id="el-${escHtml(b.id)}-${idx}"`;
                    const elRotExp = Number(el.rotate || 0);
                    const elBaseTfExp = elRotExp ? `translate(-50%, -50%) rotate(${elRotExp}deg)` : 'translate(-50%, -50%)';
                    const pos = `position:absolute;left:${Number(el.x ?? 50)}%;top:${Number(el.y ?? 50)}%;transform:${elBaseTfExp};z-index:5;`;
                    const sr = atributosScrollReveal(el.reveal, el.delay);
                    const smExp = atributosScrollMotion(el.scrollEffect, el.scrollSpeed, elBaseTfExp);
                    const srAttr = rElAttr + (sr.cls ? ` class="${sr.cls}"${sr.attrs}` : '') + smExp;
                    if (el.kind === 'text') {
                        const look = el.noBox
                            ? `background:transparent;border:none;padding:${Number(el.pad ?? 4)}px;`
                            : `background:${el.bg || '#271D3B'};border:2px solid ${el.borderColor || 'var(--accent)'};border-radius:${b.radius}px;padding:${Number(el.pad || 14)}px;`;
                        return `<div${srAttr} style="${pos}width:${Number(el.width || 280)}px;max-width:90%;${look}color:${el.color || '#f8fafc'};text-align:${el.align || 'left'};${sr.style}">${el.title ? `<strong style="display:block;font-size:${Math.round((el.fontSize || 16) * 1.2)}px;margin-bottom:0.35rem">${escHtml(el.title)}</strong>` : ''}<span style="font-size:${Number(el.fontSize || 16)}px;white-space:pre-line">${escHtml(el.text)}</span></div>`;
                    }
                    if (el.kind === 'button') {
                        const fs = Number(el.btnSize || 15);
                        const btnInnerExp = renderContenidoBoton(el.label, el.icon, el.iconPos || 'left', Math.max(14, Math.round(fs * 1.1)));
                        return `<a${srAttr} href="${escHtml(el.href || '#')}" style="${pos}display:inline-flex;align-items:center;justify-content:center;gap:0.45em;background:${el.bg || proyecto.primary};color:${el.color || '#fff'};font-size:${fs}px;padding:${Math.round(fs * 0.62)}px ${Math.round(fs * 1.35)}px;border-radius:${b.radius}px;font-weight:700;text-decoration:none;white-space:nowrap;${sr.style}">${btnInnerExp}</a>`;
                    }
                    if (el.kind === 'icon') {
                        const sz = Number(el.size || 28);
                        const padIc = Number(el.pad ?? 14);
                        const radIc = Number(el.radius ?? 50);
                        const bgIc = el.noBg ? 'transparent' : (el.bg || proyecto.primary);
                        const svgIc = renderIconoSvg(el.icon || 'rocket', sz);
                        const tag = el.href ? 'a' : 'div';
                        const hrefAttr = el.href ? ` href="${escHtml(el.href)}"` : '';
                        return `<${tag}${srAttr}${hrefAttr} aria-label="${escHtml(el.label || 'Icono')}" style="${pos}display:inline-flex;align-items:center;justify-content:center;padding:${padIc}px;background:${bgIc};color:${el.color || '#fff'};border-radius:${radIc}%;text-decoration:none;line-height:1;${sr.style}">${svgIc}</${tag}>`;
                    }
                    if (el.kind === 'image' && el.src) return `<img${srAttr} src="${escHtml(el.src)}" alt="" style="${pos}width:${Number(el.width || 220)}px;max-width:90%;border-radius:${b.radius}px;${sr.style}">`;
                    return '';
                }).join('');
                return `<section class="section ${anim}" style="position:relative;overflow:hidden;background:${b.customBg || proyecto.bg};${minHExp}padding:${pad};max-width:${b.maxWidth}px">${capaImg}${capaFormasExp}${inner}</section>`;
            }
            if (b.type === 'navbar') {
                const navSh = b.navShape || 'classic';
                const logoExp = b.logoImage ? `<img src="${escHtml(b.logoImage)}" alt="${escHtml(b.brand || proyecto.siteName)}" style="height:${Number(b.logoHeight || 36)}px;width:auto;object-fit:contain;display:block">` : '';
                const brandExp = (b.brand || (!b.logoImage ? proyecto.siteName : '')) ? `<strong>${escHtml(b.brand || proyecto.siteName)}</strong>` : '';
                const ctaInnerExp = renderContenidoBoton(b.ctaText, b.btnIcon, b.btnIconPos || 'left', Math.max(15, Number(b.btnSize || 15)));
                const burgerSvgExp = renderIconoSvg(b.mobileMenuStyle || 'menu', 20);
                const burgerBtnExp = b.mobileMenu ? `<button type="button" class="site-nav-burger" aria-label="Abrir menú" aria-expanded="false">${burgerSvgExp}</button>` : '';
                const esIzq = b.mobileMenuPos === 'left';
                const drawerExp = b.mobileMenu
                    ? `<div class="site-nav-drawer">${(b.links || []).map(l => `<a class="drawer-link" href="${escHtml(l.href)}">${escHtml(l.label)}</a>`).join('')}${b.ctaText ? `<a style="${estiloBotonBloque(b)}width:100%" href="${escHtml(b.ctaHref)}">${ctaInnerExp}</a>` : ''}</div>`
                    : '';
                const navBg = b.customBg || proyecto.bg || '#090612';
                let shCss = `background:${navBg};border-bottom:2px solid ${b.borderColor || 'var(--accent)'};`;
                let rowExtra = '';
                if (navSh === 'floating-pill') shCss = `background:${navBg};border:1.5px solid ${b.borderColor || 'var(--accent)'};border-radius:999px;max-width:${b.maxWidth}px;margin:0.75rem auto;box-shadow:0 12px 30px rgba(0,0,0,0.32);`;
                else if (navSh === 'floating-card') shCss = `background:${navBg};border:1px solid rgba(150,186,0,0.35);border-radius:16px;max-width:${b.maxWidth}px;margin:0.75rem auto;box-shadow:0 10px 26px rgba(0,0,0,0.28);`;
                else if (navSh === 'centered') rowExtra = 'flex-direction:column;justify-content:center;gap:0.65rem;';
                else if (navSh === 'glass') {
                    const hg = /^#[0-9a-fA-F]{6}$/.test(navBg) ? navBg : '#130e20';
                    shCss = `background:rgba(${parseInt(hg.slice(1, 3), 16)},${parseInt(hg.slice(3, 5), 16)},${parseInt(hg.slice(5, 7), 16)},0.68);backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,0.22);border-radius:14px;max-width:${b.maxWidth}px;margin:0.65rem auto;`;
                } else if (navSh === 'minimal') shCss = `background:${b.customBg || 'transparent'};border-bottom:1px solid rgba(150,186,0,0.25);`;
                return `<nav class="site-nav ${anim}" data-automin="${b.autoMinimize ? '1' : '0'}" data-mobile-menu="${b.mobileMenu ? '1' : '0'}" style="position:sticky;top:0;z-index:30;color:${b.textColor || '#f8fafc'};padding:${b.paddingY}px 1.6rem;${shCss}transition:padding 0.25s ease"><div class="site-nav-row" style="${rowExtra}"><div style="display:flex;align-items:center;gap:0.65rem">${esIzq ? burgerBtnExp : ''}${logoExp}${brandExp}</div><div class="site-nav-links">${(b.links || []).map(l => `<a href="${escHtml(l.href)}" style="color:${b.mutedColor || 'var(--muted)'};text-decoration:none;font-weight:600">${escHtml(l.label)}</a>`).join('')}${b.ctaText ? `<a style="${estiloBotonBloque(b)}" href="${escHtml(b.ctaHref)}">${ctaInnerExp}</a>` : ''}</div>${!esIzq ? burgerBtnExp : ''}</div>${drawerExp}</nav>`;
            }
            if (b.type === 'hero') {
                const heroInnerExp = renderContenidoBoton(b.ctaText, b.btnIcon, b.btnIconPos || 'left', Math.max(15, Number(b.btnSize || 15)));
                const tSz = Number(b.titleSize || 34);
                const sSz = Number(b.subtitleSize || 16);
                const al = b.textAlign || 'center';
                const tf = (b.offsetX || b.offsetY) ? `transform:translate(${Number(b.offsetX || 0)}px,${Number(b.offsetY || 0)}px);` : '';
                return `<header class="hero ${anim}" style="position:relative;overflow:hidden;background:${b.customBg || proyecto.bg};color:${b.textColor || '#f8fafc'};text-align:${al};${minHExp}padding:${pad}">${capaImg}<div style="position:relative;z-index:3;max-width:${b.maxWidth}px;margin:0 auto;${tf}"><small style="color:${b.borderColor || 'var(--accent)'};font-weight:700;">${escHtml(proyecto.siteName)}</small><h1 style="font-size:${tSz}px">${escHtml(b.title)}</h1><p style="font-size:${sSz}px;color:${b.mutedColor || 'var(--muted)'}">${escHtml(b.subtitle)}</p><a class="btn" style="${estiloBotonBloque(b)}" href="${escHtml(b.ctaHref)}">${heroInnerExp}</a></div></header>`;
            }
            if (b.type === 'textbox') {
                const boxes = Array.isArray(b.boxes) && b.boxes.length ? b.boxes : [{ title: b.title || '', body: b.body || '', bg: b.customBg || '#271D3B', textColor: b.textColor || '#f8fafc', mutedColor: b.mutedColor || '#cbd5e1', borderColor: b.borderColor || proyecto.accent, offsetX: 0, offsetY: 0 }];
                return `<section class="section ${anim}" style="position:relative;padding:${pad};max-width:${b.maxWidth}px">${capaImg}<div style="position:relative;z-index:3;width:${b.boxWidth}%;margin:0 auto;display:grid;grid-template-columns:repeat(${boxes.length},minmax(0,1fr));gap:1rem;align-items:stretch">${boxes.map(cx => {
                    const sr = atributosScrollReveal(cx.reveal, cx.delay);
                    const srAttr = sr.cls ? ` class="${sr.cls}"${sr.attrs}` : '';
                    const look = cx.noBox ? 'background:transparent;border:none;padding:4px;' : `background:${cx.bg || '#271D3B'};border:2px solid ${cx.borderColor || 'var(--accent)'};border-radius:${b.radius}px;padding:${b.boxPadding}px;`;
                    return `<div${srAttr} style="transform:translate(${Number(cx.offsetX || 0)}px,${Number(cx.offsetY || 0)}px);${look}color:${cx.textColor || '#f8fafc'};text-align:${b.textAlign};${sr.style}">${cx.title ? `<h2 style="font-size:${Math.round(b.fontSize * 1.3)}px;margin-bottom:0.6rem">${escHtml(cx.title)}</h2>` : ''}<p style="font-size:${b.fontSize}px;color:${cx.mutedColor || 'var(--muted)'};white-space:pre-line">${escHtml(cx.body || '')}</p></div>`;
                }).join('')}</div></section>`;
            }
            if (b.type === 'features') return `<section class="section ${anim}" style="position:relative;overflow:visible;padding:${pad};max-width:${b.maxWidth}px">${capaImg}<div style="position:relative;z-index:3"><h2 style="text-align:center">${escHtml(b.heading)}</h2><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(${b.cardSize}px,1fr))">${b.items.map(i => `<div class="card" style="border-radius:${b.radius}px;${(i.offsetX || i.offsetY) ? `transform:translate(${Number(i.offsetX || 0)}px,${Number(i.offsetY || 0)}px);` : ''}${i.cardMinH ? `min-height:${Number(i.cardMinH)}px;` : ''}">${i.image ? `<img src="${escHtml(i.image)}" alt="${escHtml(i.title)}">` : ''}<div class="card-pad"><h3>${escHtml(i.title)}</h3><p>${escHtml(i.desc)}</p></div></div>`).join('')}</div></div></section>`;
            if (b.type === 'catalog') return `<section id="catalogo" class="section ${anim}" style="position:relative;overflow:visible;padding:${pad};max-width:${b.maxWidth}px">${capaImg}<div style="position:relative;z-index:3"><h2 style="text-align:center">${escHtml(b.heading)}</h2><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(${b.cardSize}px,1fr))">${b.items.map(i => `<div class="card" style="border-radius:${b.radius}px;${(i.offsetX || i.offsetY) ? `transform:translate(${Number(i.offsetX || 0)}px,${Number(i.offsetY || 0)}px);` : ''}${i.cardMinH ? `min-height:${Number(i.cardMinH)}px;` : ''}">${i.image ? `<img src="${escHtml(i.image)}" alt="${escHtml(i.title)}">` : ''}<div class="card-pad"><h3>${escHtml(i.title)}</h3><p>${escHtml(i.desc)}</p><div class="price">$${Number(i.price).toFixed(2)} MXN</div><button class="btn" style="border-radius:${b.radius}px" onclick="agregarAlCarrito('${escHtml(i.title)}', ${Number(i.price)})">Agregar al carrito</button></div></div>`).join('')}</div></div></section>`;
            if (b.type === 'gallery') return `<section class="section ${anim}" style="position:relative;overflow:visible;padding:${pad};max-width:${b.maxWidth}px">${capaImg}<div style="position:relative;z-index:3"><h2 style="text-align:center">${escHtml(b.heading)}</h2><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(${b.cardSize}px,1fr))">${b.items.map(i => `<figure class="card" style="border-radius:${b.radius}px;${(i.offsetX || i.offsetY) ? `transform:translate(${Number(i.offsetX || 0)}px,${Number(i.offsetY || 0)}px);` : ''}${i.cardMinH ? `min-height:${Number(i.cardMinH)}px;` : ''}">${i.image ? `<img src="${escHtml(i.image)}" alt="${escHtml(i.title)}">` : ''}<figcaption class="card-pad"><strong>${escHtml(i.title)}</strong></figcaption></figure>`).join('')}</div></div></section>`;
            if (b.type === 'restaurant-pos') {
                return `<section class="section ${anim}" data-mod="restaurant-pos" data-config='${escHtml(JSON.stringify({ ivaPct: b.ivaPct, propinaPct: b.propinaPct, dishes: b.dishes }))}' style="padding:${pad};max-width:${b.maxWidth}px"><h2 style="text-align:center">${escHtml(b.heading)}</h2><div class="pos-root" style="margin-top:1.2rem"></div></section>`;
            }
            if (b.type === 'inventory-pos') {
                return `<section class="section ${anim}" data-mod="inventory-pos" data-config='${escHtml(JSON.stringify({ products: b.products }))}' style="${minHExp}padding:${pad};max-width:${b.maxWidth}px"><h2 style="text-align:center">${escHtml(b.heading)}</h2><div class="inv-root" style="margin-top:1.2rem"></div></section>`;
            }
            if (b.type === 'checklist-table') {
                return `<section class="section ${anim}" data-mod="checklist-table" data-id="${escHtml(b.id)}" data-config='${escHtml(JSON.stringify({ heading: b.heading, columns: b.columns, rows: b.rows }))}' style="${minHExp}padding:${pad};max-width:${b.maxWidth}px"><div class="chk-root"></div></section>`;
            }
            if (b.type === 'whatsapp-quote') {
                const svs = String(b.servicesText || '').split('\n').map(s => s.trim()).filter(Boolean);
                return `<section class="section ${anim}" data-mod="whatsapp-quote" data-phone="${escHtml(b.phone || '')}" data-intro="${escHtml(b.introMsg || '')}" style="${minHExp}padding:${pad};max-width:640px"><div class="card" style="border-radius:${b.radius}px"><div class="card-pad"><h2 style="text-align:center">${escHtml(b.heading)}</h2><p style="text-align:center;margin-bottom:1rem">${escHtml(b.subtitle || '')}</p><form class="wa-form" style="display:grid;gap:0.75rem"><input required name="nombre" placeholder="Tu Nombre" style="padding:0.6rem;border-radius:8px;border:1px solid rgba(150,186,0,0.3);background:var(--bg);color:var(--text)"><select name="servicio" style="padding:0.6rem;border-radius:8px;border:1px solid rgba(150,186,0,0.3);background:var(--bg);color:var(--text)">${svs.map(s => `<option>${escHtml(s)}</option>`).join('')}</select><input name="presupuesto" placeholder="Presupuesto o Cantidad" style="padding:0.6rem;border-radius:8px;border:1px solid rgba(150,186,0,0.3);background:var(--bg);color:var(--text)"><textarea name="notas" rows="2" placeholder="Detalles o notas..." style="padding:0.6rem;border-radius:8px;border:1px solid rgba(150,186,0,0.3);background:var(--bg);color:var(--text)"></textarea><button type="submit" class="btn" style="${estiloBotonBloque(b)}width:100%">${renderContenidoBoton(b.buttonText || 'Enviar por WhatsApp', b.btnIcon || 'whatsapp', b.btnIconPos || 'left', 17)}</button></form></div></div></section>`;
            }
            if (b.type === 'pricing-table') {
                const cards = (b.plans || []).map(pl => {
                    const feats = String(pl.featuresText || '').split('\n').map(x => x.trim()).filter(Boolean);
                    return `<div class="card" style="border-radius:${b.radius}px;${pl.featured ? 'border:2px solid var(--accent);' : ''}display:flex;flex-direction:column"><div class="card-pad" style="display:flex;flex-direction:column;flex:1">${pl.badge ? `<small style="color:var(--accent);font-weight:800;text-transform:uppercase">${escHtml(pl.badge)}</small>` : ''}<h3>${escHtml(pl.title)}</h3><div class="price">${escHtml(pl.price)} <small style="font-size:0.78rem;color:var(--muted)">${escHtml(pl.period || '')}</small></div><ul style="list-style:none;margin:0 0 1.1rem;flex:1">${feats.map(f => `<li style="margin-bottom:0.4rem;color:var(--muted)">✓ ${escHtml(f)}</li>`).join('')}</ul><a class="btn ${pl.featured ? 'btn-accent' : ''}" style="width:100%;border-radius:${b.radius}px" href="${escHtml(pl.btnHref || '#contacto')}">${escHtml(pl.btnText || 'Elegir Plan')}</a></div></div>`;
                }).join('');
                return `<section class="section ${anim}" style="${minHExp}padding:${pad};max-width:${b.maxWidth}px"><h2 style="text-align:center">${escHtml(b.heading)}</h2>${b.subtitle ? `<p style="text-align:center;color:var(--muted);margin-top:0.4rem">${escHtml(b.subtitle)}</p>` : ''}<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(240px,1fr))">${cards}</div></section>`;
            }
            if (b.type === 'faq-accordion') {
                const items = (b.items || []).map((it, idx) => `<div class="faq-item ${idx === 0 ? 'is-open' : ''}"><button type="button" class="faq-q"><span>${escHtml(it.q)}</span><span>▾</span></button><div class="faq-a">${escHtml(it.a)}</div></div>`).join('');
                return `<section class="section ${anim}" data-mod="faq-accordion" style="${minHExp}padding:${pad};max-width:760px"><h2 style="text-align:center;margin-bottom:1.2rem">${escHtml(b.heading)}</h2>${items}</section>`;
            }
            if (b.type === 'image-carousel') {
                return `<section class="section ${anim}" data-mod="image-carousel" data-config='${escHtml(JSON.stringify({ autoplay: !!b.autoplay, intervalSec: Number(b.intervalSec || 4), style: b.carouselStyle || 'classic', transition: b.transition || 'slide', height: Number(b.carouselHeight || 340), widthPct: Number(b.carouselWidthPct || 100), slides: b.slides || [] }))}' style="${minHExp}padding:${pad};max-width:${b.maxWidth}px">${b.heading ? `<h2 style="text-align:center;margin-bottom:1.1rem">${escHtml(b.heading)}</h2>` : ''}<div class="car-root"></div></section>`;
            }
            if (b.type === 'booking-agenda') {
                return `<section class="section ${anim}" data-mod="booking-agenda" data-id="${escHtml(b.id)}" data-config='${escHtml(JSON.stringify({ durationMin: Number(b.durationMin || 45), disableSundays: !!b.disableSundays, whatsappPhone: b.whatsappPhone || '', slots: String(b.slotsText || '').split(/[\n,]+/).map(s => s.trim()).filter(Boolean), services: String(b.servicesText || '').split('\n').map(s => s.trim()).filter(Boolean) }))}' style="${minHExp}padding:${pad};max-width:${b.maxWidth}px"><h2 style="text-align:center">${escHtml(b.heading)}</h2>${b.subtitle ? `<p style="text-align:center;color:var(--muted);margin:0.4rem auto 1.2rem;max-width:560px">${escHtml(b.subtitle)}</p>` : ''}<div class="ag-root"></div></section>`;
            }
            if (b.type === 'cta') {
                const ctaInnerExp = renderContenidoBoton(b.buttonText, b.btnIcon, b.btnIconPos || 'left', Math.max(15, Number(b.btnSize || 15)));
                const tSz = Number(b.titleSize || 25);
                const sSz = Number(b.subtitleSize || 15);
                const al = b.textAlign || 'center';
                const tf = (b.offsetX || b.offsetY) ? `transform:translate(${Number(b.offsetX || 0)}px,${Number(b.offsetY || 0)}px);` : '';
                return `<section id="contacto" class="cta-band ${anim}" style="position:relative;overflow:hidden;text-align:${al};${minHExp}padding:${pad}">${capaImg}<div style="position:relative;z-index:3;max-width:${b.maxWidth}px;margin:0 auto;${tf}"><h2 style="font-size:${tSz}px">${escHtml(b.title)}</h2><p style="font-size:${sSz}px;margin:0.5rem auto 1.2rem;max-width:580px">${escHtml(b.subtitle)}</p><a class="btn btn-accent" style="${estiloBotonBloque(b)}" href="${escHtml(b.buttonHref)}">${ctaInnerExp}</a></div></section>`;
            }
            const tfF = (b.offsetX || b.offsetY) ? `transform:translate(${Number(b.offsetX || 0)}px,${Number(b.offsetY || 0)}px);` : '';
            return `<footer class="${anim}" style="position:relative;overflow:hidden;text-align:${b.textAlign || 'center'};font-size:${Number(b.footerSize || 14)}px;padding:${pad}">${capaImg}<div style="position:relative;z-index:3;${tfF}">${escHtml(b.text)}</div></footer>`;
        }).join('\n  ');

        const cartBar = tieneCatalogo ? `<div class="cart-bar"><strong>${escHtml(proyecto.siteName)}</strong><span id="cart-info">Carrito: 0 productos ($0.00 MXN)</span></div>\n  ` : '';
        const themeBtn = proyecto.enableThemeToggle ? `\n  <button class="theme-fab" id="site-theme-btn" onclick="alternarTemaSitio()">Modo Claro</button>` : '';
        const gfUrlExp = generarUrlGoogleFontsProyecto();
        const gfTagExp = gfUrlExp ? `\n  <link rel="preconnect" href="https://fonts.googleapis.com">\n  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n  <link rel="stylesheet" href="${gfUrlExp}">` : '';

        return {
            'index.html': `<!DOCTYPE html>\n<html lang="es">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>${escHtml(proyecto.siteName)}</title>${gfTagExp}\n  <link rel="stylesheet" href="./styles.css">\n</head>\n<body>\n  ${cartBar}${bodyHtml}${themeBtn}\n  <script src="./app.js"></script>\n</body>\n</html>\n`,
            'styles.css': css,
            'app.js': `let carrito = [];
function agregarAlCarrito(nombre, precio) {
  carrito.push({ nombre, precio });
  const total = carrito.reduce((acc, item) => acc + item.precio, 0);
  const el = document.getElementById('cart-info');
  if (el) el.textContent = \`Carrito: \${carrito.length} productos ($\${total.toFixed(2)} MXN)\`;
}
function alternarTemaSitio() {
  const esClaro = document.body.classList.toggle('light-mode');
  localStorage.setItem('site_theme', esClaro ? 'light' : 'dark');
  const b = document.getElementById('site-theme-btn');
  if (b) b.textContent = esClaro ? 'Modo Oscuro' : 'Modo Claro';
}
if (localStorage.getItem('site_theme') === 'light') alternarTemaSitio();
window.addEventListener('scroll', () => {
  document.querySelectorAll('.site-nav[data-automin="1"]').forEach(nav => {
    nav.style.padding = window.scrollY > 30 ? '8px 1.6rem' : '';
  });
});

// Menú hamburguesa móvil en barra de navegación
document.querySelectorAll('.site-nav[data-mobile-menu="1"]').forEach(nav => {
  const btn = nav.querySelector('.site-nav-burger');
  const drawer = nav.querySelector('.site-nav-drawer');
  if (!btn || !drawer) return;
  btn.addEventListener('click', () => {
    const abierto = drawer.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', abierto ? 'true' : 'false');
  });
  drawer.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      drawer.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
    });
  });
});

// Transiciones al hacer scroll (IntersectionObserver nativo)
const srObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('sr-visible');
      srObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.sr-el').forEach(el => srObserver.observe(el));

// Movimiento con el Scroll (Paralaje, Rotación, Zoom y Flotado en 60fps con requestAnimationFrame)
(function iniciarMovimientoScrollExport() {
  const els = document.querySelectorAll('[data-scroll-effect]');
  if (!els.length) return;
  let rafId = null;
  function actualizar() {
    rafId = null;
    const mid = window.innerHeight * 0.5;
    const half = Math.max(mid, 1);
    els.forEach(el => {
      const eff = el.dataset.scrollEffect;
      const sp = Number(el.dataset.scrollSpeed ?? 40) / 100;
      const base = el.dataset.baseTransform || 'translate(-50%, -50%)';
      const r = el.getBoundingClientRect();
      const p = Math.max(-1.25, Math.min(1.25, (mid - (r.top + r.height * 0.5)) / half));
      let m = '';
      if (eff === 'parallax-y') m = 'translateY(' + (p * 95 * sp).toFixed(1) + 'px)';
      else if (eff === 'parallax-x') m = 'translateX(' + (p * 100 * sp).toFixed(1) + 'px)';
      else if (eff === 'rotate') m = 'rotate(' + (p * 125 * sp).toFixed(1) + 'deg)';
      else if (eff === 'scale') m = 'scale(' + Math.max(0.25, Math.min(2.4, 1 + p * 0.42 * sp)).toFixed(3) + ')';
      else if (eff === 'float-scroll') m = 'translateY(' + (Math.sin(p * Math.PI) * 58 * sp).toFixed(1) + 'px) rotate(' + (Math.sin(p * Math.PI) * 12 * sp).toFixed(1) + 'deg)';
      el.style.transform = m ? base + ' ' + m : base;
    });
  }
  const programar = () => { if (!rafId) rafId = requestAnimationFrame(actualizar); };
  window.addEventListener('scroll', programar, { passive: true });
  window.addEventListener('resize', programar);
  actualizar();
})();

// Efecto 3D interactivo con el mouse (Tilt) en formas
document.querySelectorAll('[data-tilt-3d="1"]').forEach(wrap => {
  const stage = wrap.querySelector('.st-shape-3d-stage');
  if (!stage) return;
  const baseRx = Number(wrap.dataset.tiltRx || 0);
  const baseRy = Number(wrap.dataset.tiltRy || 0);
  wrap.addEventListener('mousemove', e => {
    const r = wrap.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / Math.max(r.width, 1) - 0.5) * 2;
    const ny = ((e.clientY - r.top) / Math.max(r.height, 1) - 0.5) * 2;
    stage.style.transform = 'rotateX(' + (baseRx - ny * 22).toFixed(1) + 'deg) rotateY(' + (baseRy + nx * 22).toFixed(1) + 'deg)';
  });
  wrap.addEventListener('mouseleave', () => {
    stage.style.transform = 'rotateX(' + baseRx + 'deg) rotateY(' + baseRy + 'deg)';
  });
});

// Lógica Orientada a Objetos para módulos contables exportados
class PlatilloContable {
  constructor(d) { Object.assign(this, { cantidad: 0 }, d); }
  subtotal() { return this.cantidad * this.precio; }
  utilidad() { return this.cantidad * (this.precio - this.costo); }
}
class ProductoInventario {
  constructor(p) { Object.assign(this, { vendidos: 0 }, p); }
  entrada(n = 1) { this.stock += n; }
  salida(n = 1) { if (this.stock >= n) this.stock -= n; }
  vender(n = 1) { if (this.stock >= n) { this.stock -= n; this.vendidos += n; } }
  ingresos() { return this.vendidos * this.precio; }
  ganancia() { return this.vendidos * (this.precio - this.costo); }
}

document.querySelectorAll('[data-mod="restaurant-pos"]').forEach(sec => {
  const cfg = JSON.parse(sec.dataset.config);
  const platillos = cfg.dishes.map(d => new PlatilloContable(d));
  const root = sec.querySelector('.pos-root');
  function pintar() {
    const sub = platillos.reduce((s, d) => s + d.subtotal(), 0);
    const iva = sub * (cfg.ivaPct / 100);
    const prop = sub * (cfg.propinaPct / 100);
    const gan = platillos.reduce((s, d) => s + d.utilidad(), 0);
    root.innerHTML = '<div class="grid">' + platillos.map((d, i) =>
      \`<div class="card"><div class="card-pad"><h3>\${d.nombre}</h3><p>$\${d.precio.toFixed(2)} (Costo: $\${d.costo.toFixed(2)})</p><button class="btn" data-d="\${i}" data-q="-1">-</button> <strong style="margin:0 8px">\${d.cantidad}</strong> <button class="btn" data-d="\${i}" data-q="1">+</button></div></div>\`
    ).join('') + \`</div><div class="card" style="margin-top:1rem"><div class="card-pad"><strong>Subtotal:</strong> $\${sub.toFixed(2)} • <strong>IVA:</strong> $\${iva.toFixed(2)} • <strong>Propina:</strong> $\${prop.toFixed(2)} • <strong>Total:</strong> $\${(sub + iva + prop).toFixed(2)} MXN • <strong>Utilidad:</strong> +$\${gan.toFixed(2)}</div></div>\`;
  }
  root.addEventListener('click', e => {
    const btn = e.target.closest('button[data-d]');
    if (!btn) return;
    const p = platillos[Number(btn.dataset.d)];
    p.cantidad = Math.max(0, p.cantidad + Number(btn.dataset.q));
    pintar();
  });
  pintar();
});

document.querySelectorAll('[data-mod="inventory-pos"]').forEach(sec => {
  const cfg = JSON.parse(sec.dataset.config);
  const prods = cfg.products.map(p => new ProductoInventario(p));
  const root = sec.querySelector('.inv-root');
  function pintar() {
    const ing = prods.reduce((s, p) => s + p.ingresos(), 0);
    const gan = prods.reduce((s, p) => s + p.ganancia(), 0);
    root.innerHTML = \`<div class="card" style="margin-bottom:1rem"><div class="card-pad"><strong>Ingresos:</strong> $\${ing.toFixed(2)} • <strong>Ganancia Neta:</strong> +$\${gan.toFixed(2)}</div></div><div class="grid">\` + prods.map((p, i) =>
      \`<div class="card"><div class="card-pad"><h3>\${p.nombre} (\${p.sku})</h3><p>Stock: <strong>\${p.stock}</strong> • Precio: $\${p.precio.toFixed(2)}</p><button class="btn" data-p="\${i}" data-a="in">+1</button> <button class="btn" data-p="\${i}" data-a="out">-1</button> <button class="btn btn-accent" data-p="\${i}" data-a="sell">Vender</button></div></div>\`
    ).join('') + '</div>';
  }
  root.addEventListener('click', e => {
    const btn = e.target.closest('button[data-p]');
    if (!btn) return;
    const p = prods[Number(btn.dataset.p)];
    if (btn.dataset.a === 'in') p.entrada(1);
    else if (btn.dataset.a === 'out') p.salida(1);
    else p.vender(1);
    pintar();
  });
  pintar();
});

// Checklist Multicolumna con persistencia local y exportación CSV
document.querySelectorAll('[data-mod="checklist-table"]').forEach(sec => {
  const cfg = JSON.parse(sec.dataset.config);
  const key = 'chk_' + (sec.dataset.id || 'default');
  let state = null;
  try { state = JSON.parse(localStorage.getItem(key) || 'null'); } catch (_) {}
  if (!state || !Array.isArray(state.rows)) state = { columns: cfg.columns, rows: cfg.rows };
  const root = sec.querySelector('.chk-root');
  let filtro = '';
  function guardar() { try { localStorage.setItem(key, JSON.stringify(state)); } catch (_) {} }
  function pintar() {
    let tot = 0, ok = 0;
    state.rows.forEach(r => state.columns.forEach((c, ci) => { if (c.type === 'check') { tot++; if (r.cells[ci]) ok++; } }));
    const pct = tot ? Math.round((ok / tot) * 100) : 0;
    const ths = state.columns.map(c => '<th>' + c.name + '</th>').join('');
    const trs = state.rows.map((r, ri) => {
      if (filtro && !String(r.cells[0] || '').toLowerCase().includes(filtro)) return '';
      return '<tr>' + state.columns.map((c, ci) => {
        const v = r.cells[ci];
        if (c.type === 'check') return '<td style="text-align:center"><input type="checkbox" data-ri="' + ri + '" data-ci="' + ci + '" ' + (v ? 'checked' : '') + '></td>';
        if (c.type === 'status') return '<td><select data-ri="' + ri + '" data-ci="' + ci + '">' + ['Pendiente','En proceso','Listo','Bloqueado'].map(o => '<option ' + (v === o ? 'selected' : '') + '>' + o + '</option>').join('') + '</select></td>';
        return '<td><input type="' + (c.type === 'number' ? 'number' : 'text') + '" data-ri="' + ri + '" data-ci="' + ci + '" value="' + String(v ?? '').replace(/"/g, '&quot;') + '" style="background:var(--bg);color:var(--text);border:1px solid rgba(150,186,0,0.25);border-radius:6px;padding:0.2rem 0.4rem"></td>';
      }).join('') + '</tr>';
    }).join('');
    root.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;gap:0.6rem;flex-wrap:wrap;margin-bottom:0.8rem"><h2>' + cfg.heading + '</h2><div style="display:flex;gap:0.5rem"><input class="chk-q" placeholder="Buscar fila..." value="' + filtro.replace(/"/g, '&quot;') + '" style="padding:0.4rem 0.6rem;border-radius:8px;border:1px solid var(--accent);background:var(--card);color:var(--text)"><button type="button" class="btn btn-accent chk-csv">Exportar CSV</button></div></div><div style="margin-bottom:0.8rem;font-size:0.85rem">Progreso: <strong>' + pct + '%</strong> (' + ok + '/' + tot + ')<div style="height:8px;border-radius:999px;background:var(--card);margin-top:0.3rem;overflow:hidden"><div style="width:' + pct + '%;height:100%;background:var(--accent)"></div></div></div><div class="chk-scroll"><table class="chk-table"><thead><tr>' + ths + '</tr></thead><tbody>' + trs + '</tbody></table></div>';
  }
  root.addEventListener('change', e => {
    const el = e.target.closest('[data-ri]');
    if (!el) return;
    const ri = Number(el.dataset.ri), ci = Number(el.dataset.ci);
    state.rows[ri].cells[ci] = el.type === 'checkbox' ? el.checked : el.value;
    guardar(); pintar();
  });
  root.addEventListener('input', e => {
    if (e.target.classList.contains('chk-q')) { filtro = e.target.value.trim().toLowerCase(); pintar(); }
  });
  root.addEventListener('click', e => {
    if (!e.target.closest('.chk-csv')) return;
    const lines = [state.columns.map(c => '"' + String(c.name).replace(/"/g, '""') + '"').join(',')].concat(
      state.rows.map(r => r.cells.map(v => '"' + String(v === true ? 'Sí' : v === false ? 'No' : v ?? '').replace(/"/g, '""') + '"').join(','))
    );
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([lines.join('\\n')], { type: 'text/csv;charset=utf-8;' }));
    a.download = 'checklist.csv';
    a.click();
  });
  pintar();
});

// Cotizador a WhatsApp
document.querySelectorAll('[data-mod="whatsapp-quote"] .wa-form').forEach(form => {
  form.addEventListener('submit', e => {
    e.preventDefault();
    const sec = form.closest('[data-mod="whatsapp-quote"]');
    const phone = (sec.dataset.phone || '').replace(/\\D+/g, '');
    const fd = new FormData(form);
    const msg = [sec.dataset.intro || 'Hola, solicito cotización:', 'Nombre: ' + fd.get('nombre'), 'Servicio: ' + fd.get('servicio'), 'Presupuesto/Cantidad: ' + (fd.get('presupuesto') || 'Por definir'), 'Notas: ' + (fd.get('notas') || 'Sin notas')].join('\\n');
    window.open('https://wa.me/' + phone + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  });
});

// Acordeón FAQ
document.querySelectorAll('[data-mod="faq-accordion"] .faq-q').forEach(btn => {
  btn.addEventListener('click', () => btn.closest('.faq-item').classList.toggle('is-open'));
});

// Carrusel de Imágenes (6 Estilos de Galería + 6 Transiciones)
document.querySelectorAll('[data-mod="image-carousel"]').forEach(sec => {
  const cfg = JSON.parse(sec.dataset.config);
  const slides = cfg.slides || [];
  if (!slides.length) return;
  const root = sec.querySelector('.car-root');
  const h = cfg.height || 340;
  const wPct = cfg.widthPct || 100;
  const st = cfg.style || 'classic';
  let idx = 0;
  let dir = 1;
  function animCls() {
    const t = cfg.transition || 'slide';
    if (t === 'none') return '';
    if (t === 'slide') return dir < 0 ? 'car-anim-slide-prev' : 'car-anim-slide-next';
    return 'car-anim-' + t;
  }
  function splitHtml(url, sIdx) {
    if (!url) return '';
    const m = sIdx % 4;
    let p = '';
    if (m === 0) {
      [[0,0,0,0,'car-sp-left','0s'],[50,0,-100,0,'car-sp-right','0.06s'],[0,50,0,-100,'car-sp-left','0.14s'],[50,50,-100,-100,'car-sp-right','0.2s']].forEach(q => {
        p += '<div class="car-split-part ' + q[4] + '" style="left:' + q[0] + '%;top:' + q[1] + '%;width:50.4%;height:50.4%;animation-delay:' + q[5] + '"><img src="' + url + '" alt="" style="left:' + q[2] + '%;top:' + q[3] + '%;width:200%;height:200%"></div>';
      });
    } else if (m === 1) {
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) p += '<div class="car-split-part car-sp-3d" style="left:' + (c*33.333) + '%;top:' + (r*33.333) + '%;width:33.7%;height:33.7%;animation-delay:' + ((r+c)*0.07).toFixed(2) + 's"><img src="' + url + '" alt="" style="left:' + (-c*100) + '%;top:' + (-r*100) + '%;width:300%;height:300%"></div>';
    } else if (m === 2) {
      [0,0.08,0.16,0.08,0].forEach((d, i) => { p += '<div class="car-split-part car-sp-bottom" style="left:' + (i*20) + '%;top:0;width:20.4%;height:100%;animation-delay:' + d + 's"><img src="' + url + '" alt="" style="left:' + (-i*100) + '%;top:0;width:500%;height:100%"></div>'; });
    } else {
      [[0,0,'car-sp-diag-l','0s'],[33.333,-100,'car-sp-bottom','0.1s'],[66.666,-200,'car-sp-diag-r','0.05s']].forEach(c => { p += '<div class="car-split-part ' + c[2] + '" style="left:' + c[0] + '%;top:0;width:33.7%;height:100%;animation-delay:' + c[3] + '"><img src="' + url + '" alt="" style="left:' + c[1] + '%;top:0;width:300%;height:100%"></div>'; });
    }
    return '<div class="car-split-grid">' + p + '</div>';
  }
  function pintar() {
    const sl = slides[idx];
    const pSl = slides[(idx - 1 + slides.length) % slides.length];
    const nSl = slides[(idx + 1) % slides.length];
    const ac = animCls();
    const dots = slides.map((_, i) => '<button type="button" data-ci="' + i + '" style="width:' + (i === idx ? '22px' : '9px') + ';height:9px;border-radius:999px;border:none;background:' + (i === idx ? 'var(--accent)' : 'rgba(255,255,255,0.45)') + ';cursor:pointer"></button>').join('');
    const arrows = '<button type="button" class="car-btn" data-dir="-1" style="left:12px">‹</button><button type="button" class="car-btn" data-dir="1" style="right:12px">›</button>';
    const dotsBar = '<div style="position:absolute;left:50%;bottom:12px;transform:translateX(-50%);z-index:3;display:flex;gap:0.4rem">' + dots + '</div>';
    let body = '';
    if (st === 'peek') {
      body = '<div class="car-peek-track" style="height:' + h + 'px"><div class="car-peek-card is-side" data-dir="-1">' + (pSl.image ? '<img src="' + pSl.image + '" style="width:100%;height:100%;object-fit:cover">' : '') + '</div><div class="car-peek-card is-active ' + ac + '">' + (sl.image ? '<img src="' + sl.image + '" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">' : '') + '<div style="position:absolute;inset:0;background:linear-gradient(to top,rgba(10,6,18,0.85),transparent)"></div><div style="position:absolute;inset:auto 0 0 0;padding:1.1rem;color:#fff"><h3>' + (sl.title || '') + '</h3><p style="color:#e2dcf2">' + (sl.subtitle || '') + '</p></div></div><div class="car-peek-card is-side" data-dir="1">' + (nSl.image ? '<img src="' + nSl.image + '" style="width:100%;height:100%;object-fit:cover">' : '') + '</div></div>' + arrows + dotsBar;
    } else if (st === 'split-parts') {
      body = splitHtml(sl.image || '', idx) + '<div style="position:absolute;inset:0;background:linear-gradient(to top,rgba(10,6,18,0.82),transparent);z-index:1"></div><div class="' + ac + '" style="position:relative;z-index:2;padding:1.5rem 3.4rem 2.2rem 1.5rem;color:#fff"><h3>' + (sl.title || '') + '</h3><p style="color:#e2dcf2">' + (sl.subtitle || '') + '</p></div>' + arrows + dotsBar;
    } else if (st === 'diagonal-blur') {
      const iL = sl.image || ''; const iR = nSl.image || iL;
      body = '<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center">' + (iL ? '<div class="car-diag-bg" style="background-image:url(\'' + iL + '\')"></div>' : '') + '<div class="car-diag-panels"><div class="car-diag-panel is-left" style="background-image:url(\'' + iL + '\')"></div><div class="car-diag-panel is-right" style="background-image:url(\'' + iR + '\')"></div></div><div style="position:absolute;inset:auto 0 28px 0;text-align:center;z-index:3;color:#fff"><h3>' + (sl.title || '') + '</h3><p style="color:#f1effa">' + (sl.subtitle || '') + '</p></div></div>' + arrows + dotsBar;
    } else if (st === 'thumbs-side') {
      const th = slides.map((s, i) => '<button type="button" class="car-thumb-btn ' + (i === idx ? 'is-active' : '') + '" data-ci="' + i + '">' + (s.image ? '<img src="' + s.image + '">' : '') + '<span class="car-thumb-lbl">' + (s.title || ('Slide ' + (i + 1))) + '</span></button>').join('');
      body = '<div class="car-thumbs-layout" style="height:' + h + 'px;padding:6px"><div class="car-thumbs-main">' + (sl.image ? '<img class="' + ac + '" src="' + sl.image + '" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">' : '') + '<div style="position:absolute;inset:0;background:linear-gradient(to top,rgba(10,6,18,0.85),transparent)"></div><div class="' + ac + '" style="position:relative;z-index:2;padding:1.2rem 2.8rem 1.2rem 1.3rem;color:#fff"><h3>' + (sl.title || '') + '</h3><p style="color:#e2dcf2">' + (sl.subtitle || '') + '</p></div>' + arrows + '</div><div class="car-thumbs-rail">' + th + '</div></div>';
    } else if (st === 'coverflow-3d') {
      body = '<div class="car-coverflow-stage" style="height:' + h + 'px"><div class="car-cf-card is-prev" data-dir="-1">' + (pSl.image ? '<img src="' + pSl.image + '" style="width:100%;height:100%;object-fit:cover">' : '') + '</div><div class="car-cf-card is-center ' + ac + '">' + (sl.image ? '<img src="' + sl.image + '" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">' : '') + '<div style="position:absolute;inset:0;background:linear-gradient(to top,rgba(10,6,18,0.85),transparent)"></div><div style="position:absolute;inset:auto 0 0 0;padding:1rem;color:#fff"><h3>' + (sl.title || '') + '</h3><p style="color:#e2dcf2">' + (sl.subtitle || '') + '</p></div></div><div class="car-cf-card is-next" data-dir="1">' + (nSl.image ? '<img src="' + nSl.image + '" style="width:100%;height:100%;object-fit:cover">' : '') + '</div></div>' + arrows + dotsBar;
    } else {
      body = (sl.image ? '<img class="' + ac + '" src="' + sl.image + '" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">' : '') + '<div style="position:absolute;inset:0;background:linear-gradient(to top,rgba(10,6,18,0.85),transparent)"></div><div class="' + ac + '" style="position:relative;z-index:2;padding:1.5rem 3.4rem 2.2rem 1.5rem;color:#fff"><h3>' + (sl.title || '') + '</h3><p style="color:#e2dcf2">' + (sl.subtitle || '') + '</p></div>' + arrows + dotsBar;
    }
    root.innerHTML = '<div class="car-wrap" style="min-height:' + h + 'px;width:' + wPct + '%">' + body + '</div>';
  }
  root.addEventListener('click', e => {
    const d = e.target.closest('[data-dir]');
    const dot = e.target.closest('[data-ci]');
    if (d) { dir = Number(d.dataset.dir); idx = (idx + dir + slides.length) % slides.length; pintar(); }
    if (dot) { const n = Number(dot.dataset.ci); dir = n < idx ? -1 : 1; idx = n; pintar(); }
  });
  if (cfg.autoplay && slides.length > 1) {
    setInterval(() => { dir = 1; idx = (idx + 1) % slides.length; pintar(); }, Math.max(2, cfg.intervalSec || 4) * 1000);
  }
  pintar();
});

// Agenda / Reservas de Citas (Calendario + Horarios + localStorage + WhatsApp)
document.querySelectorAll('[data-mod="booking-agenda"]').forEach(sec => {
  const cfg = JSON.parse(sec.dataset.config);
  const storeKey = 'agenda_citas_' + (sec.dataset.id || 'default');
  const meses = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  const root = sec.querySelector('.ag-root');
  const hoy = new Date();
  const hoyIso = hoy.getFullYear() + '-' + String(hoy.getMonth() + 1).padStart(2, '0') + '-' + String(hoy.getDate()).padStart(2, '0');
  let y = hoy.getFullYear(), m = hoy.getMonth(), selDate = hoyIso, selSlot = '';
  let citas = [];
  try { citas = JSON.parse(localStorage.getItem(storeKey) || '[]'); } catch (_) {}
  function guardar() { try { localStorage.setItem(storeKey, JSON.stringify(citas)); } catch (_) {} }
  function pintar() {
    const first = new Date(y, m, 1).getDay();
    const total = new Date(y, m + 1, 0).getDate();
    let days = '';
    for (let i = 0; i < first; i++) days += '<span></span>';
    for (let d = 1; d <= total; d++) {
      const iso = y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
      const dis = iso < hoyIso || (cfg.disableSundays && new Date(y, m, d).getDay() === 0);
      days += '<button type="button" class="ag-day ' + (selDate === iso ? 'is-sel' : '') + '" data-d="' + iso + '" ' + (dis ? 'disabled' : '') + '>' + d + '</button>';
    }
    const occ = new Set(citas.filter(c => c.date === selDate).map(c => c.slot));
    const slots = (cfg.slots || []).map(sl => '<button type="button" class="ag-slot ' + (!occ.has(sl) && selSlot === sl ? 'is-sel' : '') + '" data-s="' + sl + '" ' + (occ.has(sl) ? 'disabled' : '') + '>' + sl + '</button>').join('');
    const svs = (cfg.services || []).map(s => '<option>' + s + '</option>').join('');
    const list = citas.map((c, i) => '<div style="display:flex;justify-content:space-between;align-items:center;font-size:0.8rem;padding:0.35rem 0.5rem;margin-top:0.35rem;background:rgba(0,0,0,0.2);border-radius:6px"><span><strong>' + c.date + ' ' + c.slot + '</strong> — ' + c.name + ' (' + c.service + ')</span><button type="button" data-del="' + i + '" style="background:#dc2626;color:#fff;border:none;border-radius:4px;padding:0.15rem 0.45rem;cursor:pointer">✕</button></div>').join('');
    root.innerHTML = '<div class="ag-grid"><div class="card"><div class="card-pad"><div class="ag-cal-head"><button type="button" class="btn" data-m="-1" style="padding:0.25rem 0.65rem">‹</button><strong>' + meses[m] + ' ' + y + '</strong><button type="button" class="btn" data-m="1" style="padding:0.25rem 0.65rem">›</button></div><div class="ag-days" style="font-size:0.75rem;opacity:0.7;margin-bottom:4px"><span>Do</span><span>Lu</span><span>Ma</span><span>Mi</span><span>Ju</span><span>Vi</span><span>Sá</span></div><div class="ag-days">' + days + '</div></div></div><div class="card"><div class="card-pad"><strong style="display:block;margin-bottom:0.5rem;color:var(--accent)">Horarios para ' + selDate + '</strong><div class="ag-slots">' + slots + '</div><form class="ag-form" style="display:grid;gap:0.55rem"><select name="srv" style="padding:0.55rem;border-radius:8px;border:1px solid rgba(150,186,0,0.3);background:var(--bg);color:var(--text)">' + svs + '</select><input required name="name" placeholder="Tu nombre completo" style="padding:0.55rem;border-radius:8px;border:1px solid rgba(150,186,0,0.3);background:var(--bg);color:var(--text)"><input name="contact" placeholder="WhatsApp o correo" style="padding:0.55rem;border-radius:8px;border:1px solid rgba(150,186,0,0.3);background:var(--bg);color:var(--text)"><button type="submit" class="btn">Confirmar Cita</button></form>' + list + '</div></div></div>';
  }
  root.addEventListener('click', e => {
    const bm = e.target.closest('[data-m]');
    const bd = e.target.closest('[data-d]');
    const bs = e.target.closest('[data-s]');
    const del = e.target.closest('[data-del]');
    if (bm) { m += Number(bm.dataset.m); if (m < 0) { m = 11; y--; } else if (m > 11) { m = 0; y++; } pintar(); }
    if (bd) { selDate = bd.dataset.d; selSlot = ''; pintar(); }
    if (bs) { selSlot = bs.dataset.s; pintar(); }
    if (del) { citas.splice(Number(del.dataset.del), 1); guardar(); pintar(); }
  });
  root.addEventListener('submit', e => {
    e.preventDefault();
    if (!selSlot) { alert('Selecciona primero un horario disponible.'); return; }
    const fd = new FormData(e.target);
    const cita = { date: selDate, slot: selSlot, service: fd.get('srv') || 'Cita', name: String(fd.get('name') || '').trim(), contact: String(fd.get('contact') || '').trim() };
    citas.push(cita); guardar();
    if (cfg.whatsappPhone) {
      const msg = 'Hola, acabo de agendar una cita:%0A• Fecha: ' + cita.date + ' ' + cita.slot + '%0A• Servicio: ' + encodeURIComponent(cita.service) + '%0A• Nombre: ' + encodeURIComponent(cita.name);
      window.open('https://wa.me/' + String(cfg.whatsappPhone).replace(/\D/g, '') + '?text=' + msg, '_blank');
    }
    selSlot = ''; pintar();
  });
  pintar();
});
`,
            'README.md': `# ${proyecto.siteName}\nGenerado con RoliCode Studio (HTML5 + CSS3 + JS puro + Animaciones).\nAbre \`index.html\` directamente en tu navegador.\n`
        };
    }

    if (stack === 'bootstrap') {
        const bodyHtml = proyecto.blocks.map(b => {
            asegurarEstilos(b);
            const anim = claseAnimacion(b.animation);
            const pad = `${b.paddingY}px 0`;
            if (b.type === 'hero') return `<header class="text-center border-bottom ${anim}" style="padding:${pad};border-color:var(--accent)!important"><div class="container" style="max-width:${b.maxWidth}px"><p class="fw-bold text-uppercase small" style="color:var(--accent)">${escHtml(proyecto.siteName)}</p><h1 class="display-5 fw-bold">${escHtml(b.title)}</h1><p class="lead text-secondary mx-auto" style="max-width:600px">${escHtml(b.subtitle)}</p><a class="btn btn-lg text-white mt-2" style="background:var(--primary);border-radius:${b.radius}px" href="${escHtml(b.ctaHref)}">${escHtml(b.ctaText)}</a>${b.image ? `<div class="mt-4"><img src="${escHtml(b.image)}" class="img-fluid" style="max-height:280px;border-radius:${b.radius}px"></div>` : ''}</div></header>`;
            if (b.type === 'features') return `<section class="container ${anim}" style="padding:${pad};max-width:${b.maxWidth}px"><h2 class="text-center mb-4">${escHtml(b.heading)}</h2><div class="row g-4">${b.items.map(i => `<div class="col-md-4"><div class="card h-100 bg-dark text-light border-secondary overflow-hidden" style="border-radius:${b.radius}px">${i.image ? `<img src="${escHtml(i.image)}" class="card-img-top" style="height:160px;object-fit:cover">` : ''}<div class="card-body"><h5>${escHtml(i.title)}</h5><p class="text-secondary mb-0">${escHtml(i.desc)}</p></div></div></div>`).join('')}</div></section>`;
            if (b.type === 'catalog') return `<section id="catalogo" class="container ${anim}" style="padding:${pad};max-width:${b.maxWidth}px"><h2 class="text-center mb-4">${escHtml(b.heading)}</h2><div class="row g-4">${b.items.map(i => `<div class="col-md-4"><div class="card h-100 bg-dark text-light border-secondary overflow-hidden" style="border-radius:${b.radius}px">${i.image ? `<img src="${escHtml(i.image)}" class="card-img-top" style="height:170px;object-fit:cover">` : ''}<div class="card-body d-flex flex-column"><h5>${escHtml(i.title)}</h5><p class="text-secondary">${escHtml(i.desc)}</p><div class="fs-5 fw-bold mb-3" style="color:var(--accent)">$${Number(i.price).toFixed(2)} MXN</div><button class="btn text-white mt-auto" style="background:var(--primary);border-radius:${b.radius}px" onclick="agregarAlCarrito('${escHtml(i.title)}', ${Number(i.price)})">Agregar al carrito</button></div></div></div>`).join('')}</div></section>`;
            if (b.type === 'gallery') return `<section class="container ${anim}" style="padding:${pad};max-width:${b.maxWidth}px"><h2 class="text-center mb-4">${escHtml(b.heading)}</h2><div class="row g-4">${b.items.map(i => `<div class="col-md-4"><div class="card bg-dark text-light border-secondary overflow-hidden" style="border-radius:${b.radius}px">${i.image ? `<img src="${escHtml(i.image)}" class="card-img-top" style="height:190px;object-fit:cover">` : ''}<div class="card-body py-2"><strong>${escHtml(i.title)}</strong></div></div></div>`).join('')}</div></section>`;
            if (b.type === 'cta') return `<section id="contacto" class="text-center text-white ${anim}" style="padding:${pad};background:var(--primary)"><div class="container" style="max-width:${b.maxWidth}px"><h2>${escHtml(b.title)}</h2><p class="mb-3">${escHtml(b.subtitle)}</p><a class="btn btn-lg fw-bold" style="background:var(--accent);color:#130e20;border-radius:${b.radius}px" href="${escHtml(b.buttonHref)}">${escHtml(b.buttonText)}</a></div></section>`;
            return `<footer class="text-center text-secondary bg-black ${anim}" style="padding:${pad}">${escHtml(b.text)}</footer>`;
        }).join('\n  ');

        return {
            'index.html': `<!DOCTYPE html>\n<html lang="es" data-bs-theme="dark">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>${escHtml(proyecto.siteName)}</title>\n  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">\n  <link rel="stylesheet" href="./styles.css">\n</head>\n<body>\n  ${tieneCatalogo ? `<nav class="navbar bg-black px-4 sticky-top"><span class="navbar-brand fw-bold">${escHtml(proyecto.siteName)}</span><span id="cart-info" class="text-light small">Carrito: 0 ($0.00 MXN)</span></nav>\n  ` : ''}${bodyHtml}\n  <script src="./app.js"></script>\n</body>\n</html>\n`,
            'styles.css': css,
            'app.js': `let carrito = [];\nfunction agregarAlCarrito(nombre, precio) {\n  carrito.push({ nombre, precio });\n  const total = carrito.reduce((s, p) => s + p.precio, 0);\n  const el = document.getElementById('cart-info');\n  if (el) el.textContent = \`Carrito: \${carrito.length} ($\${total.toFixed(2)} MXN)\`;\n}\n`,
            'README.md': `# ${proyecto.siteName} (Bootstrap 5 + Animaciones)\nGenerado con RoliCode Studio.\n`
        };
    }

    if (stack === 'react' || stack === 'react-ts') {
        const esTs = stack === 'react-ts';
        const ext = esTs ? 'tsx' : 'jsx';
        const files = {
            'package.json': JSON.stringify({
                name: proyecto.siteName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                private: true,
                version: '1.0.0',
                type: 'module',
                scripts: { dev: 'vite', build: 'vite build' },
                dependencies: { react: '^19.0.0', 'react-dom': '^19.0.0' },
                devDependencies: esTs
                    ? { '@vitejs/plugin-react': '^4.3.0', vite: '^6.0.0', typescript: '^5.7.0', '@types/react': '^19.0.0', '@types/react-dom': '^19.0.0' }
                    : { '@vitejs/plugin-react': '^4.3.0', vite: '^6.0.0' }
            }, null, 2),
            'index.html': `<!DOCTYPE html>\n<html lang="es">\n<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>${escHtml(proyecto.siteName)}</title></head>\n<body><div id="root"></div><script type="module" src="/src/main.${ext}"></script></body>\n</html>\n`,
            'src/styles.css': css,
            [`src/main.${ext}`]: `import React from 'react';\nimport ReactDOM from 'react-dom/client';\nimport App from './App';\nimport './styles.css';\n\nReactDOM.createRoot(document.getElementById('root')${esTs ? '!' : ''}).render(<React.StrictMode><App /></React.StrictMode>);\n`,
            [`src/App.${ext}`]: `${esTs ? "import type { SiteConfig, CartItem } from './types';\n" : ''}import { useState } from 'react';\n\nconst SITE_DATA${esTs ? ': SiteConfig' : ''} = ${dataJson};\n\nexport default function App() {\n  const [cart, setCart] = useState${esTs ? '<CartItem[]>' : ''}([]);\n  const addToCart = (title${esTs ? ': string' : ''}, price${esTs ? ': number' : ''}) => setCart(prev => [...prev, { title, price }]);\n  const total = cart.reduce((acc, item) => acc + item.price, 0);\n\n  return (\n    <div>\n      {SITE_DATA.blocks.some(b => b.type === 'catalog') && (\n        <div className="cart-bar"><strong>{SITE_DATA.siteName}</strong><span>Carrito: {cart.length} (\${total.toFixed(2)} MXN)</span></div>\n      )}\n      {SITE_DATA.blocks.map(b => {\n        const anim = b.animation && b.animation !== 'none' ? 'anim-' + b.animation : '';\n        const pad = (b.paddingY || 46) + 'px 1.5rem';\n        if (b.type === 'hero') return <header key={b.id} className={'hero ' + anim} style={{ padding: pad }}><h1>{b.title}</h1><p>{b.subtitle}</p><a className="btn" href={b.ctaHref}>{b.ctaText}</a>{b.image && <div style={{ marginTop: '1.2rem' }}><img src={b.image} alt="" style={{ maxWidth: '100%', maxHeight: 280, borderRadius: b.radius }} /></div>}</header>;\n        if (b.type === 'features') return <section key={b.id} className={'section ' + anim} style={{ padding: pad, maxWidth: b.maxWidth }}><h2 style={{ textAlign: 'center' }}>{b.heading}</h2><div className="grid" style={{ gridTemplateColumns: \`repeat(auto-fit, minmax(\${b.cardSize || 220}px, 1fr))\` }}>{b.items?.map((i, idx) => <div key={idx} className="card" style={{ borderRadius: b.radius }}>{i.image && <img src={i.image} alt={i.title} />}<div className="card-pad"><h3>{i.title}</h3><p>{i.desc}</p></div></div>)}</div></section>;\n        if (b.type === 'catalog') return <section key={b.id} id="catalogo" className={'section ' + anim} style={{ padding: pad, maxWidth: b.maxWidth }}><h2 style={{ textAlign: 'center' }}>{b.heading}</h2><div className="grid" style={{ gridTemplateColumns: \`repeat(auto-fit, minmax(\${b.cardSize || 220}px, 1fr))\` }}>{b.items?.map((i, idx) => <div key={idx} className="card" style={{ borderRadius: b.radius }}>{i.image && <img src={i.image} alt={i.title} />}<div className="card-pad"><h3>{i.title}</h3><p>{i.desc}</p><div className="price">\${Number(i.price || 0).toFixed(2)} MXN</div><button className="btn" onClick={() => addToCart(i.title, Number(i.price || 0))}>Agregar</button></div></div>)}</div></section>;\n        if (b.type === 'gallery') return <section key={b.id} className={'section ' + anim} style={{ padding: pad, maxWidth: b.maxWidth }}><h2 style={{ textAlign: 'center' }}>{b.heading}</h2><div className="grid" style={{ gridTemplateColumns: \`repeat(auto-fit, minmax(\${b.cardSize || 230}px, 1fr))\` }}>{b.items?.map((i, idx) => <figure key={idx} className="card" style={{ borderRadius: b.radius }}>{i.image && <img src={i.image} alt={i.title} />}<figcaption className="card-pad"><strong>{i.title}</strong></figcaption></figure>)}</div></section>;\n        if (b.type === 'cta') return <section key={b.id} id="contacto" className={'cta-band ' + anim} style={{ padding: pad }}><h2>{b.title}</h2><p>{b.subtitle}</p><a className="btn btn-accent" href={b.buttonHref}>{b.buttonText}</a></section>;\n        return <footer key={b.id} className={anim} style={{ padding: pad }}>{b.text}</footer>;\n      })}\n    </div>\n  );\n}\n`,
            'README.md': `# ${proyecto.siteName} (${esTs ? 'React + TypeScript' : 'React'})\nEjecuta \`npm install\` y luego \`npm run dev\`.\n`
        };

        if (esTs) {
            files['tsconfig.json'] = JSON.stringify({
                compilerOptions: { target: 'ES2020', lib: ['ES2020', 'DOM'], module: 'ESNext', moduleResolution: 'bundler', jsx: 'react-jsx', strict: true }
            }, null, 2);
            files['src/types.ts'] = `export interface BlockItem { title: string; desc?: string; price?: number; image?: string; }\nexport interface CartItem { title: string; price: number; }\nexport interface Block {\n  id: string;\n  type: 'hero' | 'features' | 'catalog' | 'gallery' | 'cta' | 'footer';\n  paddingY?: number; maxWidth?: number; cardSize?: number; radius?: number; animation?: string;\n  title?: string; subtitle?: string; ctaText?: string; ctaHref?: string; image?: string;\n  heading?: string; items?: BlockItem[]; buttonText?: string; buttonHref?: string; text?: string;\n}\nexport interface SiteConfig { siteName: string; primary: string; accent: string; bg: string; blocks: Block[]; }\n`;
        }
        return files;
    }

    // Vue 3 (Vite)
    return {
        'package.json': JSON.stringify({
            name: proyecto.siteName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            private: true,
            version: '1.0.0',
            type: 'module',
            scripts: { dev: 'vite', build: 'vite build' },
            dependencies: { vue: '^3.5.0' },
            devDependencies: { '@vitejs/plugin-vue': '^5.2.0', vite: '^6.0.0' }
        }, null, 2),
        'index.html': `<!DOCTYPE html>\n<html lang="es">\n<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>${escHtml(proyecto.siteName)}</title></head>\n<body><div id="app"></div><script type="module" src="/src/main.js"></script></body>\n</html>\n`,
        'src/styles.css': css,
        'src/main.js': `import { createApp } from 'vue';\nimport App from './App.vue';\nimport './styles.css';\ncreateApp(App).mount('#app');\n`,
        'src/App.vue': `<script setup>\nimport { ref, computed } from 'vue';\nconst site = ${dataJson};\nconst cart = ref([]);\nconst addToCart = (title, price) => cart.value.push({ title, price });\nconst total = computed(() => cart.value.reduce((s, p) => s + p.price, 0));\n</script>\n\n<template>\n  <div>\n    <div v-if="site.blocks.some(b => b.type === 'catalog')" class="cart-bar">\n      <strong>{{ site.siteName }}</strong>\n      <span>Carrito: {{ cart.length }} (\${{ total.toFixed(2) }} MXN)</span>\n    </div>\n    <template v-for="b in site.blocks" :key="b.id">\n      <header v-if="b.type === 'hero'" :class="['hero', b.animation !== 'none' ? 'anim-' + b.animation : '']" :style="{ padding: (b.paddingY || 64) + 'px 1.5rem' }">\n        <h1>{{ b.title }}</h1><p>{{ b.subtitle }}</p>\n        <a class="btn" :href="b.ctaHref">{{ b.ctaText }}</a>\n        <div v-if="b.image" style="margin-top:1.2rem"><img :src="b.image" alt="" :style="{ maxWidth:'100%', maxHeight:'280px', borderRadius: (b.radius||10)+'px' }"></div>\n      </header>\n      <section v-else-if="b.type === 'features'" :class="['section', b.animation !== 'none' ? 'anim-' + b.animation : '']" :style="{ padding: (b.paddingY || 46) + 'px 1.5rem', maxWidth: (b.maxWidth || 980) + 'px' }">\n        <h2 style="text-align:center">{{ b.heading }}</h2>\n        <div class="grid" :style="{ gridTemplateColumns: \`repeat(auto-fit, minmax(\${b.cardSize || 220}px, 1fr))\` }"><div v-for="(i, idx) in b.items" :key="idx" class="card" :style="{ borderRadius: (b.radius||10)+'px' }"><img v-if="i.image" :src="i.image" :alt="i.title"><div class="card-pad"><h3>{{ i.title }}</h3><p>{{ i.desc }}</p></div></div></div>\n      </section>\n      <section v-else-if="b.type === 'catalog'" id="catalogo" :class="['section', b.animation !== 'none' ? 'anim-' + b.animation : '']" :style="{ padding: (b.paddingY || 46) + 'px 1.5rem', maxWidth: (b.maxWidth || 980) + 'px' }">\n        <h2 style="text-align:center">{{ b.heading }}</h2>\n        <div class="grid" :style="{ gridTemplateColumns: \`repeat(auto-fit, minmax(\${b.cardSize || 220}px, 1fr))\` }"><div v-for="(i, idx) in b.items" :key="idx" class="card" :style="{ borderRadius: (b.radius||10)+'px' }"><img v-if="i.image" :src="i.image" :alt="i.title"><div class="card-pad"><h3>{{ i.title }}</h3><p>{{ i.desc }}</p><div class="price">\${{ Number(i.price).toFixed(2) }} MXN</div><button class="btn" @click="addToCart(i.title, Number(i.price))">Agregar</button></div></div></div>\n      </section>\n      <section v-else-if="b.type === 'gallery'" :class="['section', b.animation !== 'none' ? 'anim-' + b.animation : '']" :style="{ padding: (b.paddingY || 46) + 'px 1.5rem', maxWidth: (b.maxWidth || 980) + 'px' }">\n        <h2 style="text-align:center">{{ b.heading }}</h2>\n        <div class="grid" :style="{ gridTemplateColumns: \`repeat(auto-fit, minmax(\${b.cardSize || 230}px, 1fr))\` }"><figure v-for="(i, idx) in b.items" :key="idx" class="card" :style="{ borderRadius: (b.radius||10)+'px' }"><img v-if="i.image" :src="i.image" :alt="i.title"><figcaption class="card-pad"><strong>{{ i.title }}</strong></figcaption></figure></div>\n      </section>\n      <section v-else-if="b.type === 'cta'" id="contacto" :class="['cta-band', b.animation !== 'none' ? 'anim-' + b.animation : '']" :style="{ padding: (b.paddingY || 46) + 'px 1.5rem' }">\n        <h2>{{ b.title }}</h2><p>{{ b.subtitle }}</p>\n        <a class="btn btn-accent" :href="b.buttonHref">{{ b.buttonText }}</a>\n      </section>\n      <footer v-else :class="b.animation !== 'none' ? 'anim-' + b.animation : ''" :style="{ padding: (b.paddingY || 24) + 'px 1.5rem' }">{{ b.text }}</footer>\n    </template>\n  </div>\n</template>\n`,
        'README.md': `# ${proyecto.siteName} (Vue 3 + Animaciones)\nEjecuta \`npm install\` y luego \`npm run dev\`.\n`
    };
}

// Empaquetador ZIP mínimo sin dependencias externas (estándar PKZIP Store + CRC32)
function crc32(bytes) {
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) {
        crc ^= bytes[i];
        for (let j = 0; j < 8; j++) {
            crc = (crc >>> 1) ^ (0xEDB88320 & -(crc & 1));
        }
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
}

function crearZipBlob(archivosObj) {
    const encoder = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    for (const [nombre, contenido] of Object.entries(archivosObj)) {
        const nameBytes = encoder.encode(nombre);
        const dataBytes = contenido instanceof Uint8Array ? contenido : encoder.encode(String(contenido));
        const crc = crc32(dataBytes);

        const local = new Uint8Array(30 + nameBytes.length);
        const lv = new DataView(local.buffer);
        lv.setUint32(0, 0x04034b50, true);
        lv.setUint16(4, 20, true);
        lv.setUint32(14, crc, true);
        lv.setUint32(18, dataBytes.length, true);
        lv.setUint32(22, dataBytes.length, true);
        lv.setUint16(26, nameBytes.length, true);
        local.set(nameBytes, 30);

        localParts.push(local, dataBytes);

        const central = new Uint8Array(46 + nameBytes.length);
        const cv = new DataView(central.buffer);
        cv.setUint32(0, 0x02014b50, true);
        cv.setUint16(4, 20, true);
        cv.setUint16(6, 20, true);
        cv.setUint32(16, crc, true);
        cv.setUint32(20, dataBytes.length, true);
        cv.setUint32(24, dataBytes.length, true);
        cv.setUint16(28, nameBytes.length, true);
        cv.setUint32(42, offset, true);
        central.set(nameBytes, 46);

        centralParts.push(central);
        offset += local.length + dataBytes.length;
    }

    const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(8, centralParts.length, true);
    ev.setUint16(10, centralParts.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);

    return new Blob([...localParts, ...centralParts, eocd], { type: 'application/zip' });
}

function descargarProyectoZip() {
    const archivos = generarArchivosProyecto(stackSeleccionado);
    const media = asegurarBibliotecaMedios();
    const reemplazos = [];
    for (const [id, item] of Object.entries(media)) {
        const dec = dataUrlABytesYExt(item?.dataUrl);
        if (dec) {
            const rutaZip = `images/${id}.${dec.ext}`;
            archivos[rutaZip] = dec.bytes;
            reemplazos.push([`media://${id}`, `./${rutaZip}`]);
        }
    }
    if (reemplazos.length) {
        for (const [k, v] of Object.entries(archivos)) {
            if (typeof v === 'string') {
                let txt = v;
                reemplazos.forEach(([from, to]) => { txt = txt.split(from).join(to); });
                archivos[k] = txt;
            }
        }
    }
    archivos['rolicode-project.json'] = JSON.stringify(proyecto, null, 2);
    const blob = crearZipBlob(archivos);
    const slug = proyecto.siteName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'proyecto';
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug}-${stackSeleccionado}.zip`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    cerrarModalExportar();
}

function descargarProyectoJson() {
    if (!proyecto) return;
    const blob = new Blob([JSON.stringify(proyecto, null, 2)], { type: 'application/json' });
    const slug = (proyecto.siteName || 'proyecto').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'proyecto';
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug}.rolicode.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}

// =========================================================================
// 8. IMPORTADOR DE PROYECTOS FRONTEND (.ZIP, .JSON Y .HTML EXTERNO)
// =========================================================================

function abrirModalImportar() {
    const st = document.getElementById('import-status-msg');
    if (st) { st.textContent = ''; st.style.color = 'var(--st-muted)'; }
    document.getElementById('modal-importar')?.classList.remove('hidden');
}

function cerrarModalImportar() {
    document.getElementById('modal-importar')?.classList.add('hidden');
}

function mostrarEstadoImportacion(msg, esError = false) {
    const st = document.getElementById('import-status-msg');
    if (!st) return;
    st.style.color = esError ? 'var(--st-red)' : 'var(--st-lime)';
    st.textContent = msg;
}

function aplicarProyectoImportado(nuevoProy, resumenMsg) {
    if (!nuevoProy || !Array.isArray(nuevoProy.blocks)) {
        throw new Error('Estructura de proyecto inválida (falta "blocks").');
    }
    nuevoProy.blocks = nuevoProy.blocks.map(b => {
        const clean = asegurarEstilos({ ...b, id: b.id || nuevoId() });
        return clean;
    });
    proyecto = nuevoProy;
    bloqueSeleccionadoId = proyecto.blocks[0]?.id || null;
    objetoSeleccionado = null;
    sincronizarControlesGlobales();
    renderCanvas();
    renderInspector();
    mostrarEstadoImportacion(resumenMsg, false);
    setTimeout(() => cerrarModalImportar(), 950);
}

async function descomprimirDeflateRaw(u8) {
    if (typeof DecompressionStream === 'undefined') {
        throw new Error('Tu navegador no soporta DecompressionStream para archivos .zip comprimidos.');
    }
    const ds = new DecompressionStream('deflate-raw');
    const writer = ds.writable.getWriter();
    writer.write(u8);
    writer.close();
    const res = new Response(ds.readable);
    const buf = await res.arrayBuffer();
    return new Uint8Array(buf);
}

async function leerArchivosDeZip(arrayBuffer) {
    const u8 = new Uint8Array(arrayBuffer);
    const dv = new DataView(arrayBuffer);
    let eocdOff = -1;
    for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65558); i--) {
        if (dv.getUint32(i, true) === 0x06054b50) {
            eocdOff = i;
            break;
        }
    }
    if (eocdOff < 0) throw new Error('El archivo .zip no es válido.');

    const totalEntries = dv.getUint16(eocdOff + 10, true);
    let ptr = dv.getUint32(eocdOff + 16, true);
    const decoder = new TextDecoder('utf-8');
    const mapa = {};

    for (let i = 0; i < totalEntries && ptr + 46 <= u8.length; i++) {
        if (dv.getUint32(ptr, true) !== 0x02014b50) break;
        const method = dv.getUint16(ptr + 10, true);
        const compSize = dv.getUint32(ptr + 20, true);
        const nameLen = dv.getUint16(ptr + 28, true);
        const extraLen = dv.getUint16(ptr + 30, true);
        const commentLen = dv.getUint16(ptr + 32, true);
        const localOff = dv.getUint32(ptr + 42, true);
        const rawName = decoder.decode(u8.subarray(ptr + 46, ptr + 46 + nameLen));
        ptr += 46 + nameLen + extraLen + commentLen;

        if (rawName.endsWith('/') || rawName.startsWith('__MACOSX/')) continue;
        if (localOff + 30 > u8.length || dv.getUint32(localOff, true) !== 0x04034b50) continue;

        const lNameLen = dv.getUint16(localOff + 26, true);
        const lExtraLen = dv.getUint16(localOff + 28, true);
        const dataStart = localOff + 30 + lNameLen + lExtraLen;
        const slice = u8.subarray(dataStart, dataStart + compSize);

        let contenidoBytes = null;
        if (method === 0) contenidoBytes = slice;
        else if (method === 8) contenidoBytes = await descomprimirDeflateRaw(slice);

        if (contenidoBytes) {
            mapa[rawName.replace(/^\.?\//, '')] = contenidoBytes;
        }
    }
    return mapa;
}

function bytesADataUrl(bytes, ext) {
    const mimeMap = {
        png: 'image/png',
        jpg: 'image/jpeg',
        jpeg: 'image/jpeg',
        webp: 'image/webp',
        gif: 'image/gif',
        svg: 'image/svg+xml'
    };
    const mime = mimeMap[ext] || 'application/octet-stream';
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
        bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return `data:${mime};base64,${btoa(bin)}`;
}

function resolverSrcImagenImportada(src, imagenesMapa) {
    if (!src) return '';
    const limpio = src.trim();
    if (/^(data:|https?:\/\/)/i.test(limpio)) return limpio;
    const norm = limpio.replace(/^\.?\//, '').replace(/^\.\.\//, '');
    if (imagenesMapa[norm]) return imagenesMapa[norm];
    const base = norm.split('/').pop();
    if (base && imagenesMapa[base]) return imagenesMapa[base];
    return limpio;
}

function extraerColorCss(cssText, varNames, fallback) {
    for (const v of varNames) {
        const re = new RegExp(`${v}\\s*:\\s*(#[0-9a-fA-F]{3,8})`, 'i');
        const m = cssText.match(re);
        if (m) return m[1];
    }
    return fallback;
}

function importarDesdeHtmlExterno(htmlStr, cssExtra = '', imagenesMapa = {}) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlStr, 'text/html');
    const styleInline = Array.from(doc.querySelectorAll('style')).map(s => s.textContent || '').join('\n');
    const allCss = `${styleInline}\n${cssExtra}`;

    const siteName = (doc.title || doc.querySelector('h1')?.textContent || 'Proyecto Importado').trim().slice(0, 70);
    const primary = extraerColorCss(allCss, ['--primary', '--color-primary', '--brand'], '#3C00B9');
    const accent = extraerColorCss(allCss, ['--accent', '--color-accent', '--secondary'], '#96BA00');
    const bg = extraerColorCss(allCss, ['--bg', '--background', '--surface'], '#130e20');

    const blocks = [];
    const procesados = new Set();
    const textoLimpio = (el) => (el?.textContent || '').replace(/\s+/g, ' ').trim();

    // 1. Barra de navegación (<nav>)
    const navEl = doc.querySelector('nav');
    if (navEl) {
        procesados.add(navEl);
        const logoEl = navEl.querySelector('img');
        const links = Array.from(navEl.querySelectorAll('a'))
            .map(a => ({ label: textoLimpio(a), href: a.getAttribute('href') || '#' }))
            .filter(l => l.label && l.label.length < 36)
            .slice(0, 6);
        const brandEl = navEl.querySelector('strong, .brand, .navbar-brand, .logo, h1, h2');
        blocks.push(asegurarEstilos({
            id: nuevoId(),
            type: 'navbar',
            brand: textoLimpio(brandEl) || siteName,
            logoImage: logoEl ? resolverSrcImagenImportada(logoEl.getAttribute('src'), imagenesMapa) : '',
            logoHeight: 36,
            links: links.length ? links : [{ label: 'Inicio', href: '#' }],
            ctaText: '',
            ctaHref: '#contacto',
            autoMinimize: true,
            paddingY: 16
        }));
    }

    // 2. Portada (<header> o primer bloque con <h1>)
    const headerEl = doc.querySelector('header') || doc.querySelector('h1')?.closest('section, div');
    if (headerEl && !procesados.has(headerEl) && headerEl !== doc.body) {
        procesados.add(headerEl);
        const h1 = headerEl.querySelector('h1, h2');
        const p = headerEl.querySelector('p');
        const btn = headerEl.querySelector('a, button');
        const img = headerEl.querySelector('img');
        blocks.push(asegurarEstilos({
            id: nuevoId(),
            type: 'hero',
            title: textoLimpio(h1) || siteName,
            subtitle: textoLimpio(p) || 'Contenido importado y listo para editar en RoliCode Studio.',
            ctaText: textoLimpio(btn) || 'Comenzar',
            ctaHref: btn?.getAttribute('href') || '#contacto',
            image: img ? resolverSrcImagenImportada(img.getAttribute('src'), imagenesMapa) : '',
            animation: 'fade-up'
        }));
    }

    // 3. Secciones (<section>, <article> o hijos directos de <main>)
    const candidatos = Array.from(doc.querySelectorAll('section, main > div, main > article'));
    candidatos.forEach(sec => {
        if (procesados.has(sec) || Array.from(procesados).some(p => p.contains(sec) || sec.contains(p))) return;
        const txtTotal = textoLimpio(sec);
        const imgsSec = Array.from(sec.querySelectorAll('img'));
        if (!txtTotal && !imgsSec.length) return;
        procesados.add(sec);

        const headingEl = sec.querySelector('h2, h1, h3');
        const heading = textoLimpio(headingEl) || 'Sección Importada';

        // ¿Tiene tarjetas repetidas (cards / articles / grid items)?
        const cardEls = Array.from(sec.querySelectorAll('.card, article, figure, .item, .col, .col-md-4, .col-md-3'))
            .filter(c => c !== sec && (c.querySelector('h3, h4, h5, strong, img') || textoLimpio(c).length > 10))
            .slice(0, 8);

        if (cardEls.length >= 2) {
            const soloFotos = cardEls.every(c => c.querySelector('img') && !c.querySelector('p'));
            const items = cardEls.map((c, idx) => {
                const ci = c.querySelector('img');
                const ct = c.querySelector('h3, h4, h5, strong, figcaption');
                const cp = c.querySelector('p');
                return {
                    title: textoLimpio(ct) || `Elemento ${idx + 1}`,
                    desc: textoLimpio(cp) || '',
                    image: ci ? resolverSrcImagenImportada(ci.getAttribute('src'), imagenesMapa) : ''
                };
            });
            blocks.push(asegurarEstilos({
                id: nuevoId(),
                type: soloFotos ? 'gallery' : 'features',
                heading,
                items,
                animation: 'fade-up'
            }));
            return;
        }

        // ¿Tiene varias imágenes sueltas? -> Galería
        if (imgsSec.length >= 2) {
            blocks.push(asegurarEstilos({
                id: nuevoId(),
                type: 'gallery',
                heading,
                items: imgsSec.slice(0, 8).map((im, idx) => ({
                    title: im.getAttribute('alt') || `Imagen ${idx + 1}`,
                    image: resolverSrcImagenImportada(im.getAttribute('src'), imagenesMapa)
                })),
                animation: 'zoom-in'
            }));
            return;
        }

        const ps = Array.from(sec.querySelectorAll('p')).map(textoLimpio).filter(Boolean);
        const btn = sec.querySelector('a.btn, button, a[href]');
        if (btn && ps.length <= 2 && txtTotal.length < 280) {
            blocks.push(asegurarEstilos({
                id: nuevoId(),
                type: 'cta',
                title: heading,
                subtitle: ps.join(' ') || '',
                buttonText: textoLimpio(btn) || 'Contactar',
                buttonHref: btn.getAttribute('href') || '#contacto',
                animation: 'none'
            }));
        } else {
            blocks.push(asegurarEstilos({
                id: nuevoId(),
                type: 'textbox',
                title: heading,
                body: ps.join('\n\n') || txtTotal.replace(heading, '').trim(),
                boxes: [{
                    title: heading,
                    body: ps.join('\n\n') || txtTotal.replace(heading, '').trim(),
                    bg: '#271D3B',
                    textColor: '#f8fafc',
                    mutedColor: '#cbd5e1',
                    borderColor: accent,
                    offsetX: 0,
                    offsetY: 0
                }],
                image: imgsSec[0] ? resolverSrcImagenImportada(imgsSec[0].getAttribute('src'), imagenesMapa) : '',
                animation: 'fade-up'
            }));
        }
    });

    // 4. Pie de página (<footer>)
    const footerEl = doc.querySelector('footer');
    if (footerEl) {
        blocks.push(asegurarEstilos({
            id: nuevoId(),
            type: 'footer',
            text: textoLimpio(footerEl) || `© ${new Date().getFullYear()} ${siteName}`
        }));
    }

    // Fallback si el HTML pegado era un fragmento simple sin etiquetas semánticas
    if (!blocks.length) {
        const bodyTxt = textoLimpio(doc.body);
        if (!bodyTxt) throw new Error('No se encontró contenido HTML visible para importar.');
        blocks.push(asegurarEstilos({
            id: nuevoId(),
            type: 'hero',
            title: siteName,
            subtitle: bodyTxt.slice(0, 320),
            ctaText: 'Continuar',
            ctaHref: '#contacto',
            image: '',
            animation: 'fade-up'
        }));
    }

    aplicarProyectoImportado({
        siteName,
        primary,
        accent,
        bg,
        blocks
    }, `HTML importado: ${blocks.length} bloques editables creados (usa Ctrl+Z para deshacer).`);
}

async function importarArchivoProyecto(input) {
    const file = input?.files?.[0];
    if (!file) return;
    const nombre = file.name.toLowerCase();
    mostrarEstadoImportacion(`Leyendo "${file.name}"...`, false);

    try {
        if (nombre.endsWith('.json')) {
            const text = await file.text();
            const parsed = JSON.parse(text);
            aplicarProyectoImportado(parsed, `Proyecto "${parsed.siteName || file.name}" importado al 100% (${parsed.blocks.length} bloques).`);
        } else if (nombre.endsWith('.html') || nombre.endsWith('.htm')) {
            const text = await file.text();
            importarDesdeHtmlExterno(text, '', {});
        } else if (nombre.endsWith('.zip')) {
            const buf = await file.arrayBuffer();
            const archivos = await leerArchivosDeZip(buf);
            const nombres = Object.keys(archivos);
            const decoder = new TextDecoder('utf-8');

            // 1) ¿Es un .zip exportado por RoliCode Studio? -> Restauración 100% exacta
            const jsonKey = nombres.find(n => /(^|\/)rolicode-project\.json$/i.test(n))
                || nombres.find(n => n.toLowerCase().endsWith('.rolicode.json'));
            if (jsonKey) {
                const parsed = JSON.parse(decoder.decode(archivos[jsonKey]));
                aplicarProyectoImportado(parsed, `Proyecto de RoliCode Studio restaurado al 100% desde .zip (${parsed.blocks.length} bloques).`);
                return;
            }

            // 2) ¿Es un .zip frontend externo con index.html?
            const htmlKey = nombres.find(n => /(^|\/)index\.html?$/i.test(n))
                || nombres.find(n => /\.html?$/i.test(n));
            if (!htmlKey) {
                throw new Error('El .zip no contiene rolicode-project.json ni un archivo index.html.');
            }
            const htmlStr = decoder.decode(archivos[htmlKey]);
            const cssStr = nombres
                .filter(n => n.toLowerCase().endsWith('.css'))
                .map(n => decoder.decode(archivos[n]))
                .join('\n');

            const imagenesMapa = {};
            nombres.forEach(n => {
                const m = n.toLowerCase().match(/\.(png|jpe?g|webp|gif|svg)$/);
                if (m && archivos[n].length < 2_500_000) {
                    const dataUrl = bytesADataUrl(archivos[n], m[1]);
                    imagenesMapa[n] = dataUrl;
                    const base = n.split('/').pop();
                    if (base) imagenesMapa[base] = dataUrl;
                }
            });
            importarDesdeHtmlExterno(htmlStr, cssStr, imagenesMapa);
        } else {
            throw new Error('Formato no soportado. Sube un archivo .zip, .json o .html.');
        }
    } catch (err) {
        mostrarEstadoImportacion(`Error al importar: ${err.message}`, true);
    } finally {
        input.value = '';
    }
}

function importarHtmlPegado() {
    const ta = document.getElementById('import-html-paste');
    const html = (ta?.value || '').trim();
    if (!html) {
        mostrarEstadoImportacion('Pega primero algún código HTML para convertirlo.', true);
        return;
    }
    try {
        importarDesdeHtmlExterno(html, '', {});
        if (ta) ta.value = '';
    } catch (err) {
        mostrarEstadoImportacion(`Error al convertir HTML: ${err.message}`, true);
    }
}

// Minimiza automáticamente la barra de navegación dentro del lienzo al hacer scroll y ejecuta Scroll Motion
document.querySelector('.studio-canvas-area')?.addEventListener('scroll', function () {
    const compacto = this.scrollTop > 28;
    document.querySelectorAll('.st-nav-block[data-automin="1"]').forEach(nav => {
        nav.classList.toggle('is-compact', compacto);
    });
    programarScrollMotionStudio();
}, { passive: true });

// Modo claro / oscuro para RoliCode Studio
function aplicarTemaStudio(tema) {
    const esClaro = tema === 'light';
    document.body.classList.toggle('light-mode', esClaro);
    const btn = document.getElementById('btn-theme-studio');
    if (btn) {
        btn.title = esClaro ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro';
        btn.setAttribute('aria-pressed', esClaro ? 'true' : 'false');
    }
}

function alternarTemaStudio() {
    const siguiente = document.body.classList.contains('light-mode') ? 'dark' : 'light';
    localStorage.setItem('rolicode_studio_theme', siguiente);
    aplicarTemaStudio(siguiente);
}

aplicarTemaStudio(localStorage.getItem('rolicode_studio_theme') || 'dark');

// Auto-restaura sesión si ya autenticó en esta pestaña
if (sessionStorage.getItem('rolicode_studio_ok') === '1') {
    mostrarWorkspace();
}


// =========================================================================
// DELEGACIÓN DE EVENTOS DE STUDIO (CSP ESTRICTO script-src 'self')
// =========================================================================

document.addEventListener('submit', (e) => {
    const form = e.target.closest('[data-st-submit]');
    if (form && form.dataset.stSubmit === 'auth') iniciarSesionStudio(e);
});

document.addEventListener('click', (e) => {
    if (e.target.classList?.contains('modal-backdrop')) {
        if (e.target.id === 'modal-exportar') cerrarModalExportar();
        else if (e.target.id === 'modal-checkpoints') cerrarModalCheckpoints();
        else if (e.target.id === 'modal-importar') cerrarModalImportar();
        else if (e.target.id === 'modal-media') cerrarModalMedios();
        return;
    }
    if (e.target.closest('[data-st-prevent]')) {
        e.preventDefault();
    }
    const el = e.target.closest('[data-st-click]');
    if (!el) {
        if (objetoSeleccionado
            && e.target.closest('.studio-canvas-area')
            && !e.target.closest('.studio-free-box, .studio-img-wrap, .studio-free-img, .st-handle, .st-selectable-card, .st-carousel-stage')) {
            objetoSeleccionado = null;
            document.querySelectorAll('.st-obj-selected').forEach(x => x.classList.remove('st-obj-selected'));
            renderInspector();
        }
        return;
    }
    const act = el.dataset.stClick;
    const a = el.dataset.a;
    const b = el.dataset.b;

    if (act === 'viewport') cambiarViewport(a, el);
    else if (act === 'theme-studio') alternarTemaStudio();
    else if (act === 'open-export') abrirModalExportar();
    else if (act === 'close-export') cerrarModalExportar();
    else if (act === 'open-import') abrirModalImportar();
    else if (act === 'close-import') cerrarModalImportar();
    else if (act === 'open-media') abrirModalMedios(null);
    else if (act === 'close-media') cerrarModalMedios();
    else if (act === 'pick-media') abrirModalMedios({ tipo: a, idx: Number(b || 0) });
    else if (act === 'choose-media') seleccionarDeBiblioteca(a);
    else if (act === 'del-media') eliminarDeBiblioteca(a);
    else if (act === 'download-json') descargarProyectoJson();
    else if (act === 'import-html-paste') importarHtmlPegado();
    else if (act === 'logout') cerrarSesionStudio();
    else if (act === 'download-zip') descargarProyectoZip();
    else if (act === 'load-tpl') cargarPlantilla(a, el);
    else if (act === 'add-block') agregarBloque(a);
    else if (act === 'preview-theme') cambiarTemaPreviewSitio(a);
    else if (act === 'select-stack') seleccionarStack(a, el);
    else if (act === 'select-block') {
        if (e.target.closest('.studio-free-box, .studio-img-wrap, .studio-free-img, .st-handle, .st-selectable-card, .st-carousel-stage')) {
            return;
        }
        seleccionarBloque(a);
    }
    else if (act === 'move-block') moverBloque(a, Number(b), e);
    else if (act === 'del-block') eliminarBloque(a, e);
    else if (act === 'replay-anim') repetirAnimacionBloque();
    else if (act === 'clear-blk-img') quitarImagenBloque();
    else if (act === 'clear-item-img') quitarImagenItem(Number(a));
    else if (act === 'del-item') eliminarItemDelBloque(Number(a));
    else if (act === 'add-item') agregarItemAlBloque();
    else if (act === 'add-textbox') agregarBoxTextoAlLado();
    else if (act === 'del-textbox') eliminarBoxTexto(Number(a));
    else if (act === 'reset-textbox') resetearPosicionBoxTexto(Number(a));
    else if (act === 'add-navlink') agregarLinkNavbar();
    else if (act === 'del-navlink') eliminarLinkNavbar(Number(a));
    else if (act === 'del-nav-logo') quitarLogoNavbar();
    else if (act === 'reset-colors') restaurarColoresBloque();
    else if (act === 'insp-tab') cambiarPestanaInspector(a);
    else if (act === 'add-free') agregarElementoContenedorLibre(a);
    else if (act === 'del-free') eliminarElementoLibre(Number(a));
    else if (act === 'add-shape') agregarFormaAlBloque(a);
    else if (act === 'del-shape') { e.stopPropagation(); eliminarFormaBloque(Number(a)); }
    else if (act === 'toggle-shape-collapse') {
        const cur = obtenerBloqueActual();
        const idx = Number(a);
        if (cur?.shapes?.[idx]) {
            cur.shapes[idx].collapsed = !cur.shapes[idx].collapsed;
            if (!cur.shapes[idx].collapsed) {
                objetoSeleccionado = { blockId: cur.id, tipo: 'shape', index: idx };
            }
            renderInspector();
        }
    }
    else if (act === 'toggle-all-shapes') {
        const cur = obtenerBloqueActual();
        if (cur?.shapes?.length) {
            const todas = cur.shapes.every(s => !!s.collapsed);
            cur.shapes.forEach(s => { s.collapsed = !todas; });
            renderInspector();
        }
    }
    else if (act === 'clear-shape-img') quitarImagenForma(Number(a));
    else if (act === 'apply-shape-svg') aplicarSvgPegadoForma(Number(a));
    else if (act === 'shape-tab') { pestanaForma = a || 'aspecto'; renderInspector(); }
    else if (act === 'shape-preset-3d') aplicarPreset3DForma(Number(a), b);
    else if (act === 'pin-live-code') {
        codigoVivoFijado = !codigoVivoFijado;
        const acc = document.getElementById('acc-codigo-vivo');
        const btn = document.getElementById('btn-pin-live-code');
        if (acc) {
            acc.classList.toggle('is-pinned', codigoVivoFijado);
            if (codigoVivoFijado) acc.classList.add('is-open');
        }
        if (btn) {
            btn.textContent = codigoVivoFijado ? '✓ Fijado' : 'Fijar arriba';
            btn.classList.toggle('is-copied', codigoVivoFijado);
            btn.setAttribute('aria-pressed', codigoVivoFijado ? 'true' : 'false');
        }
    }
    else if (act === 'clear-custom-font') quitarFuentePropia();
    else if (act === 'toggle-acc') el.closest('.sidebar-acc')?.classList.toggle('is-open');
    else if (act === 'close-color-pop') cerrarSelectorColorInterno();
    else if (act === 'dish-qty') cambiarCantidadPlatillo(a, Number(b), Number(el.dataset.c));
    else if (act === 'dish-reset') limpiarCuentaRestaurante(a);
    else if (act === 'add-dish') agregarPlatillo();
    else if (act === 'del-dish') eliminarPlatillo(Number(a));
    else if (act === 'inv-act') ejecutarAccionInventario(a, Number(b), el.dataset.c);
    else if (act === 'add-inv') agregarProductoInv();
    else if (act === 'del-inv') eliminarProductoInv(Number(a));
    else if (act === 'toggle-code') alternarInspectorCodigo();
    else if (act === 'code-stack') cambiarStackCodigoVivo(a, el);
    else if (act === 'code-file') cambiarArchivoCodigoVivo(a);
    else if (act === 'copy-code') copiarCodigoVivo();
    else if (act === 'copy-live-snippet') copiarSnippetCodigoLateral(el);
    else if (act === 'pick-icon') aplicarIconoSeleccionado(a, b);
    else if (act === 'pick-icon-pos') aplicarPosicionIcono(a, b);
    else if (act === 'toggle-nav-drawer') alternarDrawerNavbarPreview(a, e);
    else if (act === 'test-scroll-motion') probarMovimientoScrollObjeto(a, Number(b));
    else if (act === 'set-blk-height') {
        const cur = obtenerBloqueActual();
        if (cur) { liveCodeContext = 'block'; cur.minHeight = a || 'auto'; renderCanvas(); renderInspector(); }
    }
    else if (act === 'chk-preset-cols') {
        const cur = obtenerBloqueActual();
        if (cur && cur.type === 'checklist-table') { ajustarColumnasChecklist(cur, Number(a)); renderCanvas(); renderInspector(); }
    }
    else if (act === 'chk-add-row') {
        const cur = obtenerBloqueActual();
        if (cur && cur.type === 'checklist-table') {
            const cols = cur.columns || [];
            cur.rows.push({ cells: cols.map((c, ci) => ci === 0 ? `Registro #${cur.rows.length + 1}` : c.type === 'check' ? false : c.type === 'status' ? 'Pendiente' : '') });
            renderCanvas();
        }
    }
    else if (act === 'chk-del-row') {
        const cur = obtenerBloqueActual();
        if (cur && cur.type === 'checklist-table' && cur.rows.length > 1) { cur.rows.pop(); renderCanvas(); }
    }
    else if (act === 'chk-csv') { e.stopPropagation(); exportarChecklistCsv(a); }
    else if (act === 'send-wa-quote') { e.stopPropagation(); enviarCotizacionWhatsapp(a, el); }
    else if (act === 'add-plan') {
        const cur = obtenerBloqueActual();
        if (cur && cur.type === 'pricing-table') {
            cur.plans.push({ title: 'Nuevo Plan', badge: '', price: '$3,900', period: '/ pago único', featuresText: 'Beneficio 1\nBeneficio 2', btnText: 'Elegir Plan', btnHref: '#contacto', featured: false });
            renderCanvas(); renderInspector();
        }
    }
    else if (act === 'del-plan') {
        const cur = obtenerBloqueActual();
        if (cur && cur.type === 'pricing-table' && cur.plans.length > 1) { cur.plans.splice(Number(a), 1); renderCanvas(); renderInspector(); }
    }
    else if (act === 'toggle-faq') {
        e.stopPropagation();
        const k = `${a}:${b}`;
        const curVal = faqAbiertos[k] !== undefined ? faqAbiertos[k] : (Number(b) === 0);
        faqAbiertos[k] = !curVal;
        renderCanvas();
    }
    else if (act === 'add-faq') {
        const cur = obtenerBloqueActual();
        if (cur && cur.type === 'faq-accordion') { cur.items.push({ q: '¿Nueva pregunta frecuente?', a: 'Escribe aquí una respuesta clara y directa.' }); renderCanvas(); renderInspector(); }
    }
    else if (act === 'del-faq') {
        const cur = obtenerBloqueActual();
        if (cur && cur.type === 'faq-accordion' && cur.items.length > 1) { cur.items.splice(Number(a), 1); renderCanvas(); renderInspector(); }
    }
    else if (act === 'toggle-item-card') alternarTarjetaInspector(a, b, Number(el.dataset.c || 0));
    else if (act === 'select-obj') {
        e.stopPropagation();
        seleccionarObjeto(a, b, Number(el.dataset.c || 0), el);
    }
    else if (act === 'select-field') {
        e.stopPropagation();
        seleccionarCampoBloque(a, b, el);
    }
    else if (act === 'reset-card-pos') {
        resetearPosicionRecuadro(a, b, Number(el.dataset.c || 0));
    }
    else if (act === 'car-nav') {
        e.stopPropagation();
        const blk = proyecto?.blocks.find(x => x.id === a);
        const total = blk?.slides?.length || 1;
        carouselDirs[a] = Number(b) < 0 ? -1 : 1;
        carouselIndices[a] = (((carouselIndices[a] || 0) + Number(b)) % total + total) % total;
        carouselAnimandoId = a;
        renderCanvas();
    }
    else if (act === 'car-dot') {
        e.stopPropagation();
        const prev = carouselIndices[a] || 0;
        carouselDirs[a] = Number(b) < prev ? -1 : 1;
        carouselIndices[a] = Number(b);
        carouselAnimandoId = a;
        renderCanvas();
    }
    else if (act === 'add-slide') {
        const cur = obtenerBloqueActual();
        if (cur && cur.type === 'image-carousel') { cur.slides.push({ image: '', title: `Slide ${cur.slides.length + 1}`, subtitle: 'Descripción breve de esta diapositiva.' }); renderCanvas(); renderInspector(); }
    }
    else if (act === 'del-slide') {
        const cur = obtenerBloqueActual();
        if (cur && cur.type === 'image-carousel' && cur.slides.length > 1) { cur.slides.splice(Number(a), 1); renderCanvas(); renderInspector(); }
    }
    else if (act === 'ag-month') {
        e.stopPropagation();
        const blk = proyecto?.blocks.find(x => x.id === a);
        if (!blk) return;
        const st = estadoAgendaBloque(blk);
        st.month += Number(b);
        if (st.month < 0) { st.month = 11; st.year--; }
        else if (st.month > 11) { st.month = 0; st.year++; }
        renderCanvas();
    }
    else if (act === 'ag-day') {
        e.stopPropagation();
        const blk = proyecto?.blocks.find(x => x.id === a);
        if (!blk) return;
        const st = estadoAgendaBloque(blk);
        st.date = b;
        st.slot = '';
        renderCanvas();
    }
    else if (act === 'ag-slot') {
        e.stopPropagation();
        const blk = proyecto?.blocks.find(x => x.id === a);
        if (!blk) return;
        const st = estadoAgendaBloque(blk);
        st.slot = b;
        renderCanvas();
    }
    else if (act === 'ag-book' || act === 'ag-wa') {
        e.stopPropagation();
        const blk = proyecto?.blocks.find(x => x.id === a);
        if (!blk) return;
        const st = estadoAgendaBloque(blk);
        if (!st.slot) { alert('Selecciona primero un horario disponible.'); return; }
        const nombre = (document.getElementById(`ag-name-${a}`)?.value || '').trim() || 'Cliente';
        const contacto = (document.getElementById(`ag-contact-${a}`)?.value || '').trim();
        const servicio = document.getElementById(`ag-srv-${a}`)?.value || 'Cita';
        if (!Array.isArray(blk.bookings)) blk.bookings = [];
        blk.bookings.push({ date: st.date, slot: st.slot, name: nombre, contact: contacto, service: servicio });
        if (act === 'ag-wa' && blk.whatsappPhone) {
            const tel = String(blk.whatsappPhone).replace(/\D/g, '');
            const txt = `Hola, quiero confirmar mi cita:\n• Fecha: ${st.date} ${st.slot}\n• Servicio: ${servicio}\n• Nombre: ${nombre}${contacto ? `\n• Contacto: ${contacto}` : ''}`;
            window.open(`https://wa.me/${tel}?text=${encodeURIComponent(txt)}`, '_blank', 'noopener');
        }
        st.slot = '';
        renderCanvas();
        renderInspector();
    }
    else if (act === 'ag-cancel') {
        e.stopPropagation();
        const blk = proyecto?.blocks.find(x => x.id === a);
        if (blk && Array.isArray(blk.bookings)) {
            blk.bookings.splice(Number(b), 1);
            renderCanvas();
            renderInspector();
        }
    }
    else if (act === 'ag-clear') {
        const blk = proyecto?.blocks.find(x => x.id === a);
        if (blk) {
            blk.bookings = [];
            renderCanvas();
            renderInspector();
        }
    }
    else if (act === 'burger-style') {
        const cur = obtenerBloqueActual();
        if (cur && cur.type === 'navbar') {
            liveCodeContext = 'block';
            cur.mobileMenuStyle = a || 'menu';
            renderCanvas();
            renderInspector();
        }
    }
    else if (act === 'apply-json') aplicarCambiosJsonVivo();
    else if (act === 'undo') deshacerCambio();
    else if (act === 'redo') rehacerCambio();
    else if (act === 'open-checkpoints') abrirModalCheckpoints();
    else if (act === 'reset-vp-block') restaurarOverridesBloqueVistaActual();
    else if (act === 'test-scroll-reveal') iniciarObservadorScrollStudio(true);
    else if (act === 'close-checkpoints') cerrarModalCheckpoints();
    else if (act === 'save-checkpoint') guardarCheckpointLocal();
    else if (act === 'restore-cp') restaurarCheckpointLocal(a);
    else if (act === 'del-cp') eliminarCheckpointLocal(a);
});

// Atajos de teclado globales: Escape (cerrar modales/popover), Ctrl+Z (Deshacer) y Ctrl+Y / Ctrl+Shift+Z (Rehacer)
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        const pop = document.getElementById('studio-color-popover');
        if (pop && !pop.classList.contains('hidden')) {
            cerrarSelectorColorInterno();
            return;
        }
        const mExp = document.getElementById('modal-exportar');
        if (mExp && !mExp.classList.contains('hidden')) {
            cerrarModalExportar();
            return;
        }
        const mCp = document.getElementById('modal-checkpoints');
        if (mCp && !mCp.classList.contains('hidden')) {
            cerrarModalCheckpoints();
            return;
        }
        const mImp = document.getElementById('modal-importar');
        if (mImp && !mImp.classList.contains('hidden')) {
            cerrarModalImportar();
            return;
        }
        const mMed = document.getElementById('modal-media');
        if (mMed && !mMed.classList.contains('hidden')) {
            cerrarModalMedios();
            return;
        }
        if (objetoSeleccionado) {
            objetoSeleccionado = null;
            document.querySelectorAll('.st-obj-selected').forEach(x => x.classList.remove('st-obj-selected'));
            renderInspector();
            return;
        }
    }
    const enCampoTexto = ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName);
    if (enCampoTexto) return;
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        deshacerCambio();
    } else if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) {
        e.preventDefault();
        rehacerCambio();
    }
});

document.addEventListener('input', (e) => {
    const el = e.target.closest('[data-st-input]');
    if (!el) return;
    const act = el.dataset.stInput;
    const a = el.dataset.a;
    const b = el.dataset.b;

    if (act === 'global') actualizarGlobal(a, el.value);
    else if (act === 'scroll-style') actualizarScrollEstilo();
    else if (act === 'blk-field') actualizarCampoBloque(a, el.value);
    else if (act === 'blk-num') actualizarEstiloNum(a, el.value, b || 'px');
    else if (act === 'item-field') actualizarItemBloque(Number(a), b, el.value);
    else if (act === 'box-field') actualizarBoxTexto(Number(a), b, el.value);
    else if (act === 'navlink-field') actualizarLinkNavbar(Number(a), b, el.value);
    else if (act === 'free-field') actualizarElementoLibre(Number(a), b, el.value);
    else if (act === 'blk-img-delay') actualizarCampoBloque('imgDelay', Number(el.value));
    else if (act === 'shape-field') actualizarFormaBloque(Number(a), b, el.value);
    else if (act === 'dish-field') actualizarPlatillo(Number(a), b, el.value);
    else if (act === 'inv-field') actualizarProductoInv(Number(a), b, el.value);
    else if (act === 'icon-search') filtrarSelectorIconos(el);
    else if (act === 'blk-height-px') {
        const cur = obtenerBloqueActual();
        if (cur) {
            const px = Math.max(120, Math.min(5000, Number(el.value) || 340));
            liveCodeContext = 'block';
            cur.minHeight = `${px}px`;
            const rng = document.getElementById('range-blk-height-px');
            const inp = document.getElementById('inp-blk-height-px');
            if (rng && rng !== el) rng.value = px;
            if (inp && inp !== el) inp.value = px;
            renderCanvas();
        }
    }
    else if (act === 'chk-col') {
        const cur = obtenerBloqueActual();
        if (cur?.columns?.[Number(a)]) { cur.columns[Number(a)][b] = el.value; renderCanvas(); }
    }
    else if (act === 'chk-cell') {
        const blk = proyecto?.blocks.find(x => x.id === a);
        if (blk?.rows?.[Number(b)]) { blk.rows[Number(b)].cells[Number(el.dataset.c)] = el.value; guardarEstadoHistorial(); }
    }
    else if (act === 'chk-search') { checklistFiltros[a] = el.value; renderCanvas(); }
    else if (act === 'plan-field') {
        const cur = obtenerBloqueActual();
        if (cur?.plans?.[Number(a)]) { cur.plans[Number(a)][b] = el.value; renderCanvas(); }
    }
    else if (act === 'faq-field') {
        const cur = obtenerBloqueActual();
        if (cur?.items?.[Number(a)]) { cur.items[Number(a)][b] = el.value; renderCanvas(); }
    }
    else if (act === 'slide-field') {
        const cur = obtenerBloqueActual();
        if (cur?.slides?.[Number(a)]) { cur.slides[Number(a)][b] = el.value; renderCanvas(); }
    }
});

document.addEventListener('change', (e) => {
    const el = e.target.closest('[data-st-change]');
    if (!el) return;
    const act = el.dataset.stChange;
    const a = el.dataset.a;
    const b = el.dataset.b;

    if (act === 'global') actualizarGlobal(a, el.value);
    else if (act === 'global-bool') actualizarGlobal(a, el.checked);
    else if (act === 'upload-custom-font') subirFuentePropia(el);
    else if (act === 'scroll-style') actualizarScrollEstilo();
    else if (act === 'blk-anim') actualizarAnimacionBloque(el.value);
    else if (act === 'img-layer') actualizarCapaImagen(el.value);
    else if (act === 'blk-field') actualizarCampoBloque(a, el.value);
    else if (act === 'blk-bool') { actualizarCampoBloque(a, el.checked); if (a === 'mobileMenu' || a === 'autoplay') renderInspector(); }
    else if (act === 'shape-field') actualizarFormaBloque(Number(a), b, el.value);
    else if (act === 'shape-bool') actualizarFormaBloque(Number(a), b, el.checked);
    else if (act === 'free-field') actualizarElementoLibre(Number(a), b, el.value);
    else if (act === 'upload-blk-img') subirImagenBloque(el);
    else if (act === 'upload-item-img') subirImagenItem(Number(a), el);
    else if (act === 'upload-free-img') subirImagenElementoLibre(Number(a), el);
    else if (act === 'upload-shape-img') subirImagenForma(Number(a), el);
    else if (act === 'upload-nav-logo') subirLogoNavbar(el);
    else if (act === 'import-file') importarArchivoProyecto(el);
    else if (act === 'free-bool') actualizarElementoLibre(Number(a), b, el.checked);
    else if (act === 'free-reveal') actualizarElementoLibre(Number(a), 'reveal', el.value);
    else if (act === 'box-bool') actualizarBoxTexto(Number(a), b, el.checked);
    else if (act === 'box-reveal') actualizarBoxTexto(Number(a), 'reveal', el.value);
    else if (act === 'blk-img-reveal') { actualizarCampoBloque('imgReveal', el.value); renderInspector(); }
    else if (act === 'chk-col') {
        const cur = obtenerBloqueActual();
        if (cur?.columns?.[Number(a)]) { cur.columns[Number(a)][b] = el.value; renderCanvas(); }
    }
    else if (act === 'chk-col-count') {
        const cur = obtenerBloqueActual();
        if (cur && cur.type === 'checklist-table') { ajustarColumnasChecklist(cur, Number(el.value)); renderCanvas(); renderInspector(); }
    }
    else if (act === 'chk-cell') {
        const blk = proyecto?.blocks.find(x => x.id === a);
        if (blk?.rows?.[Number(b)]) {
            blk.rows[Number(b)].cells[Number(el.dataset.c)] = el.type === 'checkbox' ? el.checked : el.value;
            renderCanvas();
        }
    }
    else if (act === 'plan-bool') {
        const cur = obtenerBloqueActual();
        if (cur?.plans?.[Number(a)]) { cur.plans[Number(a)][b] = el.checked; renderCanvas(); }
    }
    else if (act === 'upload-slide-img') {
        const file = el.files?.[0];
        const cur = obtenerBloqueActual();
        if (file && cur?.slides?.[Number(a)]) {
            comprimirImagenConWebp(file, true, dataUrl => {
                cur.slides[Number(a)].image = registrarMediaEnProyecto(dataUrl, file.name);
                renderCanvas();
                renderInspector();
            });
        }
    }
    else if (act === 'upload-media-lib') subirAMediaBiblioteca(el);
});

function exportarChecklistCsv(blockId) {
    const b = proyecto?.blocks.find(x => x.id === blockId);
    if (!b || !b.columns) return;
    const header = b.columns.map(c => `"${String(c.name || '').replace(/"/g, '""')}"`).join(',');
    const body = (b.rows || []).map(r => (r.cells || []).map(v => {
        const txt = v === true ? 'Sí' : v === false ? 'No' : String(v ?? '');
        return `"${txt.replace(/"/g, '""')}"`;
    }).join(','));
    const csv = [header, ...body].join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(b.heading || 'checklist').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}

function enviarCotizacionWhatsapp(blockId, btnEl) {
    const b = proyecto?.blocks.find(x => x.id === blockId);
    if (!b) return;
    const formBox = btnEl?.closest('[data-wa-form]');
    const getVal = (f) => formBox?.querySelector(`[data-wa-f="${f}"]`)?.value?.trim() || '';
    const phone = String(b.phone || '').replace(/\D+/g, '');
    const msg = [
        b.introMsg || 'Hola, me gustaría solicitar una cotización:',
        `Nombre: ${getVal('nombre') || 'Sin especificar'}`,
        `Servicio: ${getVal('servicio') || 'General'}`,
        `Presupuesto / Cantidad: ${getVal('presupuesto') || 'Por definir'}`,
        `Notas: ${getVal('notas') || 'Sin notas adicionales'}`
    ].join('\n');
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
}

function iniciarCarruselesPreview() {
    carouselTimers.forEach(t => clearInterval(t));
    carouselTimers = [];
    if (!proyecto?.blocks) return;
    proyecto.blocks.forEach(b => {
        if (b.type === 'image-carousel' && b.autoplay && (b.slides?.length || 0) > 1) {
            const ms = Math.max(2, Number(b.intervalSec || 4)) * 1000;
            const id = setInterval(() => {
                if (!document.querySelector(`[data-st-click="car-nav"][data-a="${b.id}"]`)) return;
                carouselDirs[b.id] = 1;
                carouselIndices[b.id] = ((carouselIndices[b.id] || 0) + 1) % b.slides.length;
                carouselAnimandoId = b.id;
                renderCanvas();
            }, ms);
            carouselTimers.push(id);
        }
    });
}

document.addEventListener('mousedown', (e) => {
    const el = e.target.closest('[data-st-down]');
    if (!el) return;
    e._target = el;
    const act = el.dataset.stDown;
    const a = el.dataset.a;
    const b = el.dataset.b;
    const c = el.dataset.c;

    if (act === 'resize-blk') iniciarResizeBloque(e, a);
    else if (act === 'drag-img') iniciarDragImagenBloque(e, a);
    else if (act === 'resize-capa-img') iniciarResizeCapaImagen(e, a);
    else if (act === 'resize-btn') iniciarResizeBotonBloque(e, a);
    else if (act === 'drag-textbox') iniciarDragCuadroTexto(e, a, Number(b));
    else if (act === 'resize-textbox') iniciarResizeCuadroTextoBloque(e, a, Number(b), c);
    else if (act === 'drag-free') iniciarDragElementoLibre(e, a, Number(b));
    else if (act === 'resize-free') iniciarResizeElementoLibre(e, a, Number(b), c);
    else if (act === 'drag-shape') iniciarDragFormaBloque(e, a, Number(b));
    else if (act === 'resize-shape') iniciarResizeFormaBloque(e, a, Number(b), c);
    else if (act === 'rotate-obj') iniciarRotacionObjeto(e, a, b, Number(c));
    else if (act === 'resize-card-img') iniciarResizeImagenCard(e, a, Number(b));
    else if (act === 'resize-carousel') iniciarResizeCarrusel(e, a, b);
    else if (act === 'resize-card-box') iniciarResizeCardBloque(e, a, b, Number(c), el.dataset.d);
    else if (act === 'resize-tpl-box') iniciarResizeCajaTextoBloque(e, a, b);
    else if (act === 'drag-card-box') iniciarDragCardBloque(e, a, b, Number(c));
});

// =========================================================================
// SELECTOR DE COLOR INTERNO (SIEMPRE VISIBLE DENTRO DEL VIEWPORT, SIN CORTES)
// =========================================================================

const PALETA_RAPIDA = [
    '#3C00B9', '#96BA00', '#BA9800', '#271D3B', '#353B1D', '#130e20',
    '#ffffff', '#f5f3fa', '#cbd5e1', '#1e293b', '#0f172a', '#090612',
    '#2563eb', '#0ea5e9', '#16a34a', '#eab308', '#f97316', '#ef4444'
];

let inputColorActivo = null;

function hslToHex(h, s, l) {
    l /= 100;
    const a = (s * Math.min(l, 1 - l)) / 100;
    const f = n => {
        const k = (n + h / 30) % 12;
        const c = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
        return Math.round(255 * c).toString(16).padStart(2, '0');
    };
    return `#${f(0)}${f(8)}${f(4)}`;
}

function aplicarColorDesdePopover(hex) {
    if (!inputColorActivo || !/^#[0-9a-fA-F]{6}$/.test(hex)) return;
    inputColorActivo.value = hex;
    document.getElementById('pop-color-preview').style.background = hex;
    document.getElementById('pop-hex-input').value = hex.toUpperCase();
    inputColorActivo.dispatchEvent(new Event('input', { bubbles: true }));
}

function abrirSelectorColorInterno(inputEl) {
    const pop = document.getElementById('studio-color-popover');
    if (!pop) return;
    inputColorActivo = inputEl;

    const swatches = document.getElementById('color-swatches-grid');
    if (swatches && swatches.children.length === 0) {
        swatches.innerHTML = PALETA_RAPIDA.map(c =>
            `<button type="button" class="color-swatch" data-swatch="${c}" style="background:${c};" title="${c}"></button>`
        ).join('');
    }

    const actual = inputEl.value || '#96BA00';
    document.getElementById('pop-color-preview').style.background = actual;
    document.getElementById('pop-hex-input').value = actual.toUpperCase();

    pop.classList.remove('hidden');

    // Posiciona el cuadro siempre completamente dentro de la pantalla (hacia el centro/izquierda del inspector derecho)
    const rect = inputEl.getBoundingClientRect();
    const popW = pop.offsetWidth || 248;
    const popH = pop.offsetHeight || 260;
    let left = rect.left - popW - 12;
    if (left < 12) left = Math.min(window.innerWidth - popW - 12, rect.right + 12);
    if (left < 12) left = 12;
    let top = rect.top - 20;
    if (top + popH > window.innerHeight - 12) top = window.innerHeight - popH - 12;
    if (top < 12) top = 12;

    pop.style.left = `${left}px`;
    pop.style.top = `${top}px`;
}

function cerrarSelectorColorInterno() {
    document.getElementById('studio-color-popover')?.classList.add('hidden');
    inputColorActivo = null;
}

// Intercepta cualquier clic en <input type="color"> para abrir nuestro selector interno en lugar del nativo cortado
document.addEventListener('click', (e) => {
    const colorInput = e.target.closest('input[type="color"]');
    if (colorInput) {
        e.preventDefault();
        abrirSelectorColorInterno(colorInput);
        return;
    }
    const swatch = e.target.closest('[data-swatch]');
    if (swatch) {
        aplicarColorDesdePopover(swatch.dataset.swatch);
        return;
    }
    if (inputColorActivo && !e.target.closest('#studio-color-popover')) {
        cerrarSelectorColorInterno();
    }
});

document.getElementById('pop-hue')?.addEventListener('input', () => {
    const h = Number(document.getElementById('pop-hue').value);
    const l = Number(document.getElementById('pop-light').value);
    aplicarColorDesdePopover(hslToHex(h, 88, l));
});

document.getElementById('pop-light')?.addEventListener('input', () => {
    const h = Number(document.getElementById('pop-hue').value);
    const l = Number(document.getElementById('pop-light').value);
    aplicarColorDesdePopover(hslToHex(h, 88, l));
});

document.getElementById('pop-hex-input')?.addEventListener('input', (e) => {
    const v = e.target.value.trim();
    if (/^#[0-9a-fA-F]{6}$/.test(v)) aplicarColorDesdePopover(v);
});

// Efecto 3D interactivo con el mouse (Tilt) en vista previa del lienzo
document.addEventListener('mousemove', (e) => {
    const wrap = e.target.closest?.('#preview-frame [data-tilt-3d="1"]');
    if (!wrap || wrap.dataset.dragging === '1') return;
    const stage = wrap.querySelector('.st-shape-3d-stage');
    if (!stage) return;
    const r = wrap.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / Math.max(r.width, 1) - 0.5) * 2;
    const ny = ((e.clientY - r.top) / Math.max(r.height, 1) - 0.5) * 2;
    const baseRx = Number(wrap.dataset.tiltRx || 0);
    const baseRy = Number(wrap.dataset.tiltRy || 0);
    stage.style.transform = `rotateX(${(baseRx - ny * 22).toFixed(1)}deg) rotateY(${(baseRy + nx * 22).toFixed(1)}deg)`;
});

document.addEventListener('mouseout', (e) => {
    const wrap = e.target.closest?.('#preview-frame [data-tilt-3d="1"]');
    if (!wrap || wrap.contains(e.relatedTarget)) return;
    const stage = wrap.querySelector('.st-shape-3d-stage');
    if (!stage) return;
    const baseRx = Number(wrap.dataset.tiltRx || 0);
    const baseRy = Number(wrap.dataset.tiltRy || 0);
    stage.style.transform = `rotateX(${baseRx}deg) rotateY(${baseRy}deg)`;
});

// =========================================================================
// INSPECTOR DE CÓDIGO EN VIVO (PANEL DERECHO: SNIPPET + EXPLICACIÓN CLARA)
// =========================================================================

function acortarTextoCodigo(txt, max = 52) {
    const limpio = String(txt ?? '').replace(/\s+/g, ' ').trim();
    return limpio.length > max ? limpio.slice(0, max - 1) + '…' : limpio;
}

function resaltarCodigoSeguro(raw) {
    const lineas = String(raw || '').split('\n');
    return lineas.map(linea => {
        const esc = escHtml(linea);
        // Comentarios HTML o CSS
        if (/^\s*(&lt;!--|\/\*)/.test(esc)) {
            return `<span class="tok-comment">${esc}</span>`;
        }
        // Líneas de HTML con etiquetas
        if (esc.includes('&lt;')) {
            return esc.replace(
                /(&lt;\/?[a-zA-Z0-9-]+)([\s\S]*?)(\/?&gt;)/g,
                (_, open, attrs, close) => {
                    const attrsHi = attrs.replace(
                        /([a-zA-Z0-9-]+)=(&quot;[^&]*?&quot;)/g,
                        '<span class="tok-attr">$1</span>=<span class="tok-val">$2</span>'
                    );
                    return `<span class="tok-tag">${open}</span>${attrsHi}<span class="tok-tag">${close}</span>`;
                }
            );
        }
        // Líneas de propiedades CSS (propiedad: valor;)
        const cssMatch = esc.match(/^(\s*)([a-zA-Z0-9_-]+)(\s*:\s*)(.+?)(;?)$/);
        if (cssMatch) {
            return `${cssMatch[1]}<span class="tok-prop">${cssMatch[2]}</span>${cssMatch[3]}<span class="tok-val">${cssMatch[4]}</span>${cssMatch[5]}`;
        }
        // Selectores CSS (ej. :root {, .hero {)
        if (/^\s*[.:#a-zA-Z][^{]*\{$/.test(esc)) {
            return `<span class="tok-tag">${esc}</span>`;
        }
        return esc;
    }).join('\n');
}

function descripcionAnimacionCorta(anim) {
    const mapa = {
        none: 'estática (sin animación)',
        'fade-up': 'aparición subiendo suavemente',
        'zoom-in': 'acercamiento suave (Zoom In)',
        'slide-left': 'entrada lateral desde la izquierda',
        float: 'flotado continuo',
        pulse: 'latido suave para llamar la atención'
    };
    return mapa[anim] || 'personalizada';
}

function generarSnippetYExplicacion(b, contexto) {
    if (!proyecto) {
        return {
            etiqueta: 'Sin proyecto activo',
            codigoRaw: '/* Crea o selecciona una plantilla para ver el código en vivo */',
            resumen: 'Aquí verás en tiempo real qué parte del código HTML y CSS se está modificando mientras diseñas.',
            detalles: []
        };
    }

    if (contexto === 'global' || !b) {
        const scrollRegla = proyecto.scrollMode === 'hidden'
            ? 'scrollbar-width: none; /* Oculta */'
            : `scrollbar-color: ${proyecto.scrollColor || proyecto.accent} ${proyecto.bg};`;
        const fH = obtenerCssFuente(proyecto.headingFont);
        const fB = obtenerCssFuente(proyecto.bodyFont);
        const gfUrl = generarUrlGoogleFontsProyecto();
        const gfComment = gfUrl ? `\n/* Google Fonts cargada automáticamente */\n/* ${gfUrl.slice(0, 56)}… */` : '';
        const customComment = proyecto.customFontData ? `\n/* @font-face incluido para «${proyecto.customFontName}» */` : '';
        const codigoRaw = `/* Variables globales del sitio (${proyecto.siteName}) */
:root {
  --primary: ${proyecto.primary};
  --accent: ${proyecto.accent};
  --bg: ${proyecto.bg};
  --site-font-heading: ${fH};
  --site-font-body: ${fB};
}

body.light-mode {
  --bg: ${proyecto.lightBg || '#f5f3fa'};
  --card: ${proyecto.lightCard || '#ffffff'};
  --text: ${proyecto.lightText || '#171026'};
}

html {
  ${scrollRegla}
}${gfComment}${customComment}`;
        return {
            etiqueta: 'Estilos Globales (:root)',
            codigoRaw,
            resumen: `Define la identidad visual base de "${proyecto.siteName}". Cualquier cambio aquí actualiza colores, tipografías y reglas generales en toda la página al mismo tiempo.`,
            detalles: [
                `<strong>Paleta principal:</strong> el color primario (<code>${proyecto.primary}</code>) pinta botones clave, el acento (<code>${proyecto.accent}</code>) resalta bordes/detalles y el fondo (<code>${proyecto.bg}</code>) viste toda la página.`,
                `<strong>Tipografía activa:</strong> títulos en <code>${escHtml(proyecto.headingFont === 'custom' ? (proyecto.customFontName || 'Propia') : (proyecto.headingFont || 'Sistema'))}</code> y textos en <code>${escHtml(proyecto.bodyFont === 'custom' ? (proyecto.customFontName || 'Propia') : (proyecto.bodyFont || 'Sistema'))}</code> (se exportan automáticamente en tu .zip).`,
                `<strong>Modo Claro / Oscuro:</strong> ${proyecto.enableThemeToggle ? 'incluye un botón flotante para que el visitante cambie entre tema oscuro y claro.' : 'el botón de cambio de tema está desactivado al exportar.'}`,
                `<strong>Barra de desplazamiento:</strong> configurada como ${proyecto.scrollMode === 'hidden' ? 'oculta (invisible)' : `sutil en color ${proyecto.scrollColor || proyecto.accent}`}.`
            ]
        };
    }

    asegurarEstilos(b);
    const bgCss = b.customBg || 'var(--bg)';
    const textCss = b.textColor || 'var(--text)';
    const btnBgCss = b.btnBg || proyecto.primary;
    const animTexto = descripcionAnimacionCorta(b.animation);

    // Si el usuario seleccionó una Forma específica en el lienzo, mostramos su HTML/CSS/JS en vivo
    if (objetoSeleccionado && objetoSeleccionado.blockId === b.id && objetoSeleccionado.tipo === 'shape') {
        const sh = b.shapes?.[objetoSeleccionado.index];
        if (sh) {
            const tieneScroll = sh.scrollEffect && sh.scrollEffect !== 'none';
            const scrollAttrs = tieneScroll
                ? ` data-scroll-effect="${sh.scrollEffect}" data-scroll-speed="${Number(sh.scrollSpeed ?? 40)}"`
                : '';
            const tiltAttrStr = sh.tilt3d ? ' data-tilt-3d="1"' : '';
            const imgInner = sh.image
                ? `\n  <img src="${sh.image.startsWith('data:image/webp') ? 'imagen.webp (base64)' : sh.image.startsWith('data:') ? 'imagen (base64)' : acortarTextoCodigo(sh.image, 36)}" style="object-fit:${sh.imageFit === 'contain' ? 'contain' : 'cover'};" />`
                : '';
            const textoInner = sh.text
                ? `\n  <span class="st-shape-text">${acortarTextoCodigo(sh.text, 44)}</span>`
                : '';
            const innerContent = (imgInner || textoInner) ? `${imgInner}${textoInner}\n` : '';
            const formaCss = sh.shape === 'circle'
                ? 'border-radius: 50%;'
                : sh.shape === 'pill'
                    ? 'border-radius: 999px;'
                    : sh.shape === 'triangle'
                        ? 'clip-path: polygon(50% 0%, 0% 100%, 100% 100%);'
                        : sh.shape === 'hexagon'
                            ? 'clip-path: polygon(25% 4%, 75% 4%, 100% 50%, 75% 96%, 25% 96%, 0% 50%);'
                            : `border-radius: ${Number(sh.shapeRadius ?? 12)}px;`;
            const bgLine = sh.fillType === 'gradient'
                ? `linear-gradient(${Number(sh.gradAngle ?? 135)}deg, ${sh.color}, ${sh.gradColor2 || proyecto.primary})`
                : sh.color;
            const d3d = Number(sh.depth3d || 0);
            const has3d = d3d > 0 || Number(sh.rotateX || 0) !== 0 || Number(sh.rotateY || 0) !== 0 || sh.tilt3d;
            const css3d = has3d
                ? `\n  transform: perspective(${Number(sh.perspective || 900)}px) rotateX(${Number(sh.rotateX || 0)}deg) rotateY(${Number(sh.rotateY || 0)}deg);${d3d > 0 ? `\n  /* Extrusión 3D: ${d3d}px • Luz a ${Number(sh.lightAngle ?? 135)}° • Material: ${sh.material || 'matte'} */` : ''}`
                : '';
            const idleLine = sh.idleAnim && sh.idleAnim !== 'none'
                ? `\n  animation: stShape${sh.idleAnim[0].toUpperCase() + sh.idleAnim.slice(1)} ${Number(sh.idleDuration || 4)}s infinite;`
                : '';
            const scrollJs = tieneScroll
                ? `\n/* JS (60fps con requestAnimationFrame) */\n// Al hacer scroll ajusta transform (${sh.scrollEffect}, intensidad ${Number(sh.scrollSpeed ?? 40)})`
                : '';
            const shapeIdCode = sanitizarIdHtml(sh.name || sh.customId || '');
            const idAttrCode = shapeIdCode ? ` id="${shapeIdCode}"` : '';
            const selectorCssCode = shapeIdCode ? `#${shapeIdCode}` : `.shape-${sh.shape}`;
            const shapeNombreBadge = shapeIdCode ? `Forma #${shapeIdCode}` : `Forma #${objetoSeleccionado.index + 1} (${sh.shape})`;
            const codigoRaw = `<!-- ${shapeNombreBadge} -->
<div${idAttrCode} class="shape-${sh.shape}"${scrollAttrs}${tiltAttrStr}>${innerContent}</div>

/* CSS clave */
${selectorCssCode} {
  width: ${sh.w}px; height: ${sh.h}px;
  background: ${bgLine};
  ${formaCss}${css3d}${idleLine}
  ${sh.material === 'glass' ? 'backdrop-filter: blur(12px);' : ''}
}${sh.text ? `
${selectorCssCode} .st-shape-text {
  color: ${sh.textColor || '#ffffff'};
  font-size: ${Number(sh.fontSize || 16)}px;
  font-weight: ${sh.fontBold !== false ? '700' : '400'};
}` : ''}${scrollJs}`;
            const detalles = [
                shapeIdCode
                    ? `<strong>Identificador HTML/CSS (<code>#${shapeIdCode}</code>):</strong> esta forma se exporta con <code>id="${shapeIdCode}"</code> para ubicarla al instante en tu código (${sh.w}×${sh.h}px, acabado <strong>${sh.material || 'matte'}</strong>).`
                    : `<strong>Dimensiones independientes (X × Y):</strong> mide ${sh.w}px de ancho por ${sh.h}px de alto, relleno <code>${sh.fillType || 'solid'}</code> y acabado <strong>${sh.material || 'matte'}</strong>.`,
                has3d
                    ? `<strong>Profundidad 3D y Luz física:</strong> extrusión de ${d3d}px, inclinación (${Number(sh.rotateX || 0)}°, ${Number(sh.rotateY || 0)}°), luz desde ${Number(sh.lightAngle ?? 135)}°${sh.tilt3d ? ' y Tilt interactivo con el mouse' : ''}.`
                    : (sh.image
                        ? `<strong>Imagen dentro de la forma:</strong> ajustada con <code>object-fit: ${sh.imageFit === 'contain' ? 'contain' : 'cover'}</code> y capa oscura al ${Number(sh.imageOverlay ?? 25)}%.`
                        : `<strong>Personalizable:</strong> usa las 4 sub-pestañas (Aspecto, Texto, Movimiento, 3D y Luz) para darle profundidad, material cristal/metálico o movimiento.`),
                tieneScroll || (sh.idleAnim && sh.idleAnim !== 'none')
                    ? `<strong>Movimiento activo:</strong> ${tieneScroll ? `Scroll Motion (${sh.scrollEffect}, ${Number(sh.scrollSpeed ?? 40)})` : ''}${tieneScroll && sh.idleAnim && sh.idleAnim !== 'none' ? ' + ' : ''}${sh.idleAnim && sh.idleAnim !== 'none' ? `Animación continua (${sh.idleAnim}, ${Number(sh.idleDuration || 4)}s)` : ''}.`
                    : `<strong>Estática:</strong> puedes activar movimiento con el scroll o animación continua desde la sub-pestaña Movimiento.`
            ];
            return {
                etiqueta: shapeNombreBadge,
                codigoRaw,
                resumen: 'Es una figura decorativa o etiqueta interactiva que puede llevar texto centrado en su interior y reaccionar en tiempo real al desplazamiento (scroll) del visitante.',
                detalles
            };
        }
    }

    // Si el usuario seleccionó un Elemento Libre con Movimiento con el Scroll activo
    if (objetoSeleccionado && objetoSeleccionado.blockId === b.id && objetoSeleccionado.tipo === 'free') {
        const el = b.elements?.[objetoSeleccionado.index];
        if (el && el.scrollEffect && el.scrollEffect !== 'none') {
            const sp = Number(el.scrollSpeed ?? 40);
            const etiquetaEl = el.kind === 'icon' ? 'Icono SVG' : el.kind === 'button' ? 'Botón Libre' : el.kind === 'image' ? 'Imagen Libre' : 'Texto Libre';
            const codigoRaw = `<!-- ${etiquetaEl} #${objetoSeleccionado.index + 1} con Movimiento al Scroll -->
<div data-scroll-effect="${el.scrollEffect}"
     data-scroll-speed="${sp}"
     style="position: absolute; left: ${Number(el.x ?? 50)}%; top: ${Number(el.y ?? 50)}%;">
  <!-- Contenido del objeto -->
</div>

/* JS nativo al hacer scroll */
window.addEventListener('scroll', () => {
  requestAnimationFrame(() => {
    // Calcula progreso en pantalla y aplica transform (${el.scrollEffect})
  });
});`;
            return {
                etiqueta: `${etiquetaEl} #${objetoSeleccionado.index + 1} (Scroll Motion)`,
                codigoRaw,
                resumen: `Este objeto se mueve suavemente mientras el visitante recorre la página, creando sensación de profundidad sin afectar el rendimiento.`,
                detalles: [
                    `<strong>Efecto activo:</strong> <code>${el.scrollEffect}</code> con intensidad <strong>${sp > 0 ? '+' + sp + ' (Normal)' : sp + ' (Invertida)'}</strong>.`,
                    `<strong>Fluidez garantizada:</strong> usa <code>requestAnimationFrame</code> y <code>transform</code> para animar a 60 cuadros por segundo sin trabar el navegador.`,
                    `<strong>Exportación lista:</strong> los atributos <code>data-scroll-effect</code> y el script se incluyen automáticamente en tu archivo <code>.zip</code>.`
                ]
            };
        }
    }

    if (b.type === 'navbar') {
        const linksHtml = (b.links || []).slice(0, 3).map(l =>
            `    <a href="${l.href || '#'}">${acortarTextoCodigo(l.label, 20)}</a>`
        ).join('\n');
        const icCta = obtenerIconoInfo(b.btnIcon);
        const ctaTag = b.ctaText
            ? `  <a class="btn" href="${b.ctaHref || '#'}">${icCta ? `<svg><!-- ${icCta.id} --></svg> ` : ''}${acortarTextoCodigo(b.ctaText, 20)}</a>`
            : '';
        const icBurger = obtenerIconoInfo(b.mobileMenuStyle || 'menu');
        const burgerSnippet = b.mobileMenu
            ? `\n  <button class="site-nav-burger" aria-expanded="false">\n    <svg><!-- ${icBurger ? icBurger.id : 'menu'} (${b.mobileMenuPos === 'left' ? 'izq' : 'der'}) --></svg>\n  </button>\n  <div class="site-nav-drawer"><!-- Enlaces móviles --></div>`
            : '';
        const mediaCss = b.mobileMenu
            ? `\n@media (max-width: 768px) {\n  .site-nav-links { display: none; }\n  .site-nav-burger { display: inline-flex; }\n  .site-nav-drawer.is-open { display: flex; }\n}`
            : '';
        const codigoRaw = `<!-- Barra de Navegación -->
<nav class="site-nav" data-mobile-menu="${b.mobileMenu ? '1' : '0'}">
  <span class="st-nav-brand">${acortarTextoCodigo(b.brand || proyecto.siteName, 26)}</span>
  <div class="site-nav-links">
${linksHtml}
  </div>
${ctaTag}${burgerSnippet}
</nav>

/* CSS clave */
.site-nav {
  position: sticky;
  top: 0;
  padding: ${b.paddingY}px 20px;
  background: ${bgCss};
}${mediaCss}`;
        const detalles = [
            `<strong>Navegación fija:</strong> usa <code>position: sticky</code> para quedarse pegada arriba${b.autoMinimize ? ' y se compacta automáticamente al bajar.' : '.'}`,
            b.mobileMenu
                ? `<strong>Menú hamburguesa móvil:</strong> en pantallas menores a 768px oculta los enlaces horizontales y muestra el botón <code>&lt;svg&gt;</code> (${icBurger ? icBurger.label : 'Hamburguesa'}) a la ${b.mobileMenuPos === 'left' ? 'izquierda' : 'derecha'} que abre el panel desplegable.`
                : `<strong>Menú móvil desactivado:</strong> los enlaces permanecen visibles en fila sin botón hamburguesa.`,
            `<strong>Enlaces y CTA:</strong> muestra ${(b.links || []).length} enlace(s)${icCta ? ` y botón con icono SVG «${icCta.label}» que hereda automáticamente el color del texto` : ''}.`
        ];
        return {
            etiqueta: 'Bloque: Barra de Navegación',
            codigoRaw,
            resumen: 'Es el menú superior fijo que acompaña al visitante mientras recorre tu sitio y se adapta automáticamente a menú hamburguesa en celulares y tablets.',
            detalles
        };
    }

    if (b.type === 'hero') {
        const icHero = obtenerIconoInfo(b.btnIcon);
        const btnInnerCode = icHero
            ? (b.btnIconPos === 'only'
                ? `<svg><!-- ${icHero.id} --></svg>`
                : b.btnIconPos === 'right'
                    ? `${acortarTextoCodigo(b.ctaText, 24)} <svg><!-- ${icHero.id} --></svg>`
                    : `<svg><!-- ${icHero.id} --></svg> ${acortarTextoCodigo(b.ctaText, 24)}`)
            : acortarTextoCodigo(b.ctaText, 24);
        const codigoRaw = `<!-- Portada Principal (Hero) -->
<section class="hero${b.animation && b.animation !== 'none' ? ' anim-' + b.animation : ''}">
  <h1>${acortarTextoCodigo(b.title, 44)}</h1>
  <p>${acortarTextoCodigo(b.subtitle, 56)}</p>
  <a class="btn" href="${b.ctaHref || '#'}">${btnInnerCode}</a>
</section>

/* CSS clave */
.hero {
  padding: ${b.paddingY}px 20px;
  max-width: ${b.maxWidth}px;
  background: ${bgCss};
  color: ${textCss};
}
.hero .btn {
  display: inline-flex;
  align-items: center;
  gap: 0.45em;
  background: ${btnBgCss};
  border-radius: ${b.radius}px;
}`;
        return {
            etiqueta: 'Bloque: Portada (Hero)',
            codigoRaw,
            resumen: 'Es la primera impresión de tu página: presenta el mensaje principal en grande, una explicación breve y el botón más importante para captar clientes.',
            detalles: [
                `<strong>Jerarquía visual:</strong> usa <code>&lt;h1&gt;</code> para el título principal y <code>&lt;p&gt;</code> para el subtítulo, mejorando claridad y posicionamiento en buscadores.`,
                icHero
                    ? `<strong>Botón con icono SVG:</strong> inserta el vector «${icHero.label}» con <code>stroke="currentColor"</code> (nítido en cualquier pantalla, sin archivos externos) y bordes de ${b.radius}px.`
                    : `<strong>Botón principal:</strong> dirige a <code>${escHtml(b.ctaHref || '#')}</code> con bordes redondeados de ${b.radius}px y color <code>${escHtml(btnBgCss)}</code>.`,
                `<strong>Espacio y movimiento:</strong> alto interno de ${b.paddingY}px, ancho máximo de ${b.maxWidth}px y entrada ${animTexto}.`
            ]
        };
    }

    if (b.type === 'features') {
        const items = b.items || [];
        const ejemplo = items[0] ? acortarTextoCodigo(items[0].title, 28) : 'Beneficio';
        const codigoRaw = `<!-- Sección de Beneficios / Servicios -->
<section class="section features">
  <h2>${acortarTextoCodigo(b.heading, 42)}</h2>
  <div class="grid">
    <!-- ${items.length} tarjeta(s) de servicio -->
    <article class="card">
      <h3>${ejemplo}</h3>
      <p>...</p>
    </article>
  </div>
</section>

/* CSS clave */
.features .grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(${b.cardSize}px, 1fr));
  max-width: ${b.maxWidth}px;
}
.features .card {
  border-radius: ${b.radius}px;
}`;
        return {
            etiqueta: 'Bloque: Beneficios / Servicios',
            codigoRaw,
            resumen: 'Organiza las ventajas o servicios de tu negocio en tarjetas ordenadas que se acomodan solas en columnas según el tamaño de la pantalla.',
            detalles: [
                `<strong>Cuadrícula adaptable:</strong> CSS Grid distribuye tus ${items.length} tarjeta(s) con un ancho mínimo de ${b.cardSize}px cada una.`,
                `<strong>Estilo de tarjetas:</strong> esquinas redondeadas de ${b.radius}px y espaciado vertical de ${b.paddingY}px en la sección.`,
                `<strong>Animación:</strong> configurada como ${animTexto}.`
            ]
        };
    }

    if (b.type === 'catalog') {
        const items = b.items || [];
        const prod = items[0];
        const codigoRaw = `<!-- Catálogo Interactivo con Carrito -->
<section id="catalogo" class="section catalog">
  <h2>${acortarTextoCodigo(b.heading, 42)}</h2>
  <div class="grid">
    <!-- ${items.length} producto(s) con precio -->
    <article class="card">
      <h3>${acortarTextoCodigo(prod?.title || 'Producto', 26)}</h3>
      <strong>$${prod?.price ?? 0} MXN</strong>
      <button onclick="agregarAlCarrito(...)">Agregar</button>
    </article>
  </div>
</section>

/* CSS clave */
.catalog .grid {
  grid-template-columns: repeat(auto-fit, minmax(${b.cardSize}px, 1fr));
  gap: 1.2rem;
}
.catalog .card { border-radius: ${b.radius}px; }`;
        return {
            etiqueta: 'Bloque: Catálogo con Carrito',
            codigoRaw,
            resumen: 'Muestra tus productos con foto, descripción y precio, permitiendo que el cliente los sume a un carrito interactivo que calcula el total al instante.',
            detalles: [
                `<strong>Interactividad integrada:</strong> cada botón ejecuta JavaScript para acumular productos y calcular el total del pedido.`,
                `<strong>Productos visibles:</strong> actualmente renderiza ${items.length} producto(s) en tarjetas de mínimo ${b.cardSize}px.`,
                `<strong>Acabado visual:</strong> bordes de ${b.radius}px, relleno de sección ${b.paddingY}px y animación ${animTexto}.`
            ]
        };
    }

    if (b.type === 'gallery') {
        const items = b.items || [];
        const codigoRaw = `<!-- Galería de Imágenes -->
<section class="section gallery">
  <h2>${acortarTextoCodigo(b.heading, 42)}</h2>
  <div class="grid">
    <!-- ${items.length} imagen(es) en cuadrícula -->
    <figure class="card">
      <img src="..." alt="${acortarTextoCodigo(items[0]?.title || 'Foto', 22)}">
      <figcaption>${acortarTextoCodigo(items[0]?.title || 'Foto', 22)}</figcaption>
    </figure>
  </div>
</section>

/* CSS clave */
.gallery .grid {
  grid-template-columns: repeat(auto-fit, minmax(${b.cardSize}px, 1fr));
}
.gallery .card { border-radius: ${b.radius}px; }`;
        return {
            etiqueta: 'Bloque: Galería de Imágenes',
            codigoRaw,
            resumen: 'Despliega una galería visual responsiva para presumir fotos de tus trabajos, instalaciones o menú sin que se deformen.',
            detalles: [
                `<strong>Ajuste automático:</strong> organiza ${items.length} foto(s) en columnas flexibles de al menos ${b.cardSize}px.`,
                `<strong>Presentación limpia:</strong> aplica esquinas redondeadas de ${b.radius}px y espaciado vertical de ${b.paddingY}px.`,
                `<strong>Entrada visual:</strong> animación configurada como ${animTexto}.`
            ]
        };
    }

    if (b.type === 'textbox') {
        const boxes = b.boxes || [];
        const codigoRaw = `<!-- Bloque de Cuadros de Texto -->
<section class="section textbox-group">
  <div class="boxes-row">
    <!-- ${boxes.length} cuadro(s) alineados -->
    <div class="text-box">
      <h3>${acortarTextoCodigo(boxes[0]?.title || 'Cuadro de Texto', 28)}</h3>
      <p>${acortarTextoCodigo(boxes[0]?.body || '', 44)}</p>
    </div>
  </div>
</section>

/* CSS clave */
.text-box {
  font-size: ${b.fontSize}px;
  text-align: ${b.textAlign};
  padding: ${b.boxPadding}px;
  border-radius: ${b.radius}px;
}`;
        return {
            etiqueta: 'Bloque: Cuadro de Texto',
            codigoRaw,
            resumen: 'Permite colocar uno o varios bloques de texto a la misma altura para explicar información detallada, historias o avisos importantes.',
            detalles: [
                `<strong>Tipografía y lectura:</strong> letra de ${b.fontSize}px con alineación <code>${b.textAlign}</code> y relleno interno de ${b.boxPadding}px.`,
                `<strong>Columnas niveladas:</strong> contiene ${boxes.length} cuadro(s) que mantienen altura uniforme y pueden moverse libremente.`,
                `<strong>Estilo del bloque:</strong> bordes de ${b.radius}px y margen vertical de ${b.paddingY}px.`
            ]
        };
    }

    if (b.type === 'cta') {
        const icCta = obtenerIconoInfo(b.btnIcon);
        const ctaBtnCode = icCta
            ? (b.btnIconPos === 'only'
                ? `<svg><!-- ${icCta.id} --></svg>`
                : b.btnIconPos === 'right'
                    ? `${acortarTextoCodigo(b.buttonText, 24)} <svg><!-- ${icCta.id} --></svg>`
                    : `<svg><!-- ${icCta.id} --></svg> ${acortarTextoCodigo(b.buttonText, 24)}`)
            : acortarTextoCodigo(b.buttonText, 24);
        const codigoRaw = `<!-- Llamado a la Acción (CTA) -->
<section id="contacto" class="section cta-banner">
  <h2>${acortarTextoCodigo(b.title, 42)}</h2>
  <p>${acortarTextoCodigo(b.subtitle, 52)}</p>
  <a class="btn" href="${b.buttonHref || '#'}">${ctaBtnCode}</a>
</section>

/* CSS clave */
.cta-banner {
  padding: ${b.paddingY}px 20px;
  background: ${bgCss};
  text-align: center;
}
.cta-banner .btn {
  display: inline-flex;
  align-items: center;
  gap: 0.45em;
  background: ${btnBgCss};
  border-radius: ${b.radius}px;
}`;
        return {
            etiqueta: 'Bloque: Llamado a la Acción (CTA)',
            codigoRaw,
            resumen: 'Franja destacada diseñada para convertir visitas en mensajes directos (como WhatsApp, citas o cotizaciones).',
            detalles: [
                `<strong>Acción directa:</strong> el botón "${escHtml(acortarTextoCodigo(b.buttonText, 24))}" envía al visitante a <code>${escHtml(b.buttonHref || '#')}</code>.`,
                icCta
                    ? `<strong>Icono SVG integrado:</strong> incluye el icono vectorial «${icCta.label}» que mantiene su nitidez y color automáticamente.`
                    : `<strong>Contraste y enfoque:</strong> usa color de botón <code>${escHtml(btnBgCss)}</code> y bordes de ${b.radius}px para destacar sobre el fondo.`,
                `<strong>Presencia:</strong> relleno vertical de ${b.paddingY}px y animación ${animTexto}.`
            ]
        };
    }

    if (b.type === 'footer') {
        const codigoRaw = `<!-- Pie de Página (Footer) -->
<footer class="site-footer">
  <div>${acortarTextoCodigo(b.text, 54)}</div>
</footer>

/* CSS clave */
.site-footer {
  background: ${bgCss};
  color: ${b.mutedColor || 'var(--muted)'};
  padding: ${b.paddingY}px 20px;
  text-align: center;
  font-size: 0.84rem;
}`;
        return {
            etiqueta: 'Bloque: Pie de Página (Footer)',
            codigoRaw,
            resumen: 'Cierra la página con un acabado profesional mostrando derechos de autor, marca o datos breves de contacto.',
            detalles: [
                `<strong>Etiqueta semántica:</strong> usa <code>&lt;footer&gt;</code> para indicar a navegadores y buscadores el cierre del sitio.`,
                `<strong>Diseño discreto:</strong> texto centrado con relleno vertical de ${b.paddingY}px y fondo <code>${escHtml(bgCss)}</code>.`
            ]
        };
    }

    if (b.type === 'blank') {
        const elems = b.elements || [];
        const shapes = b.shapes || [];
        const iconos = elems.filter(e => e.kind === 'icon');
        const ejemploIc = iconos[0]
            ? `\n  <a class="icon-btn" href="${iconos[0].href || '#'}"><svg><!-- ${iconos[0].icon || 'rocket'} (${iconos[0].size || 28}px) --></svg></a>`
            : '';
        const codigoRaw = `<!-- Contenedor Libre -->
<section class="section blank-canvas">
  <!-- ${elems.length} elemento(s) (${iconos.length} icono(s) SVG) y ${shapes.length} forma(s) -->${ejemploIc}
</section>

/* CSS clave */
.blank-canvas {
  position: relative;
  min-height: ${b.minHeight || 340}px;
  padding: ${b.paddingY}px 20px;
  background: ${bgCss};
}`;
        return {
            etiqueta: 'Bloque: Contenedor Libre',
            codigoRaw,
            resumen: 'Es un lienzo en blanco donde puedes posicionar libremente textos, botones, imágenes, iconos SVG y figuras geométricas arrastrándolos con el mouse.',
            detalles: [
                `<strong>Posicionamiento libre:</strong> usa <code>position: relative</code> como marco para mover sus ${elems.length} elemento(s)${iconos.length ? ` (incluyendo ${iconos.length} icono(s) SVG locales)` : ''} y ${shapes.length} forma(s).`,
                `<strong>Altura mínima:</strong> reservada en ${b.minHeight || 340}px sobre fondo <code>${escHtml(bgCss)}</code>.`
            ]
        };
    }

    if (b.type === 'restaurant-pos') {
        const dishes = b.dishes || [];
        const codigoRaw = `<!-- Calculadora y Comanda de Restaurante -->
<section class="section restaurant-pos">
  <h2>${acortarTextoCodigo(b.heading, 42)}</h2>
  <!-- ${dishes.length} platillo(s) • IVA ${b.ivaPct ?? 16}% • Propina ${b.propinaPct ?? 10}% -->
  <div class="pos-summary">Subtotal + IVA + Propina = Total</div>
</section>

/* CSS clave */
.restaurant-pos {
  padding: ${b.paddingY}px 20px;
  max-width: ${b.maxWidth}px;
  border-radius: ${b.radius}px;
}`;
        return {
            etiqueta: 'Función: Calculadora de Restaurante',
            codigoRaw,
            resumen: 'Módulo interactivo de comanda que suma platillos, calcula IVA, propina sugerida y utilidad estimada en tiempo real.',
            detalles: [
                `<strong>Menú activo:</strong> gestiona ${dishes.length} platillo(s) con precio de venta y costo unitario.`,
                `<strong>Cálculo automático:</strong> aplica ${b.ivaPct ?? 16}% de IVA y ${b.propinaPct ?? 10}% de propina sin recargar la página.`
            ]
        };
    }

    if (b.type === 'inventory-pos') {
        const products = b.products || [];
        const codigoRaw = `<!-- Mini Inventario Contable -->
<section class="section inventory-pos">
  <h2>${acortarTextoCodigo(b.heading, 42)}</h2>
  <!-- ${products.length} producto(s) con SKU, stock y ganancia -->
  <div class="inv-kpi">Valor de Inventario + Ganancia Neta</div>
</section>

/* CSS clave */
.inventory-pos {
  padding: ${b.paddingY}px 20px;
  max-width: ${b.maxWidth}px;
  border-radius: ${b.radius}px;
}`;
        return {
            etiqueta: 'Función: Mini Inventario Contable',
            codigoRaw,
            resumen: 'Controla existencias, entradas, salidas y ventas de productos con cálculo inmediato de ingresos y ganancia neta.',
            detalles: [
                `<strong>Catálogo controlado:</strong> rastrea ${products.length} producto(s) con código SKU, stock y costo.`,
                `<strong>Indicadores en vivo:</strong> actualiza existencias y rentabilidad cada vez que registras una entrada o venta.`
            ]
        };
    }

    if (b.type === 'checklist-table') {
        const cols = b.columns || [];
        const rows = b.rows || [];
        const mh = normalizarMinHeightCss(b);
        const codigoRaw = `<!-- Tabla / Checklist Multicolumna (${cols.length} columnas) -->
<section class="section" data-mod="checklist-table">
  <div class="chk-scroll">
    <table class="chk-table">
      <thead><tr><th>${acortarTextoCodigo(cols[0]?.name || 'Elemento', 22)}</th><!-- +${Math.max(0, cols.length - 1)} cols --></tr></thead>
      <tbody><!-- ${rows.length} fila(s) con guardado en localStorage y CSV --></tbody>
    </table>
  </div>
</section>

/* CSS clave (1ª columna fija al scrollear horizontalmente) */
.chk-table th:first-child,
.chk-table td:first-child {
  position: sticky;
  left: 0;
  z-index: 4;
}${mh ? `\n.section { min-height: ${mh}; }` : ''}`;
        return {
            etiqueta: 'Función: Checklist Multicolumna',
            codigoRaw,
            resumen: `Tabla interactiva diseñada para manejar desde 1 hasta 50 columnas sin perder el nombre de cada fila al desplazarte horizontalmente.`,
            detalles: [
                `<strong>Primera columna fija:</strong> usa <code>position: sticky; left: 0</code> para mantener visible la etiqueta mientras recorres sus ${cols.length} columna(s).`,
                `<strong>Progreso y CSV:</strong> calcula automáticamente el porcentaje de checkboxes marcados, guarda cambios en <code>localStorage</code> y descarga un archivo <code>.csv</code> listo para Excel.`
            ]
        };
    }

    if (b.type === 'whatsapp-quote') {
        const svs = String(b.servicesText || '').split('\n').filter(Boolean);
        const codigoRaw = `<!-- Cotizador a WhatsApp -->
<section data-mod="whatsapp-quote" data-phone="${escHtml(b.phone || '')}">
  <form class="wa-form">
    <input name="nombre" placeholder="Tu Nombre" />
    <select name="servicio"><!-- ${svs.length} servicio(s) --></select>
    <button type="submit">${acortarTextoCodigo(b.buttonText || 'Enviar', 28)}</button>
  </form>
</section>

/* JS: arma mensaje y abre WhatsApp */
window.open('https://wa.me/${escHtml(String(b.phone || '').replace(/\D+/g, ''))}?text=' + encodeURIComponent(msg));`;
        return {
            etiqueta: 'Función: Cotizador a WhatsApp',
            codigoRaw,
            resumen: 'Recopila nombre, servicio, presupuesto y notas del cliente y abre WhatsApp con el mensaje ya redactado y ordenado.',
            detalles: [
                `<strong>Destino configurado:</strong> envía las cotizaciones al número <code>${escHtml(b.phone || 'Sin número')}</code> con ${svs.length} opción(es) de servicio.`,
                `<strong>Sin servidor extra:</strong> funciona 100% en el navegador usando <code>encodeURIComponent</code> y el enlace oficial <code>wa.me</code>.`
            ]
        };
    }

    if (b.type === 'pricing-table') {
        const plans = b.plans || [];
        const codigoRaw = `<!-- Tabla de Precios / Planes (${plans.length} planes) -->
<section class="section pricing-table">
  <h2>${acortarTextoCodigo(b.heading, 40)}</h2>
  <div class="grid">
    <!-- ${plans.map(p => p.title + ' (' + p.price + ')').join(' | ')} -->
  </div>
</section>

/* CSS clave */
.pricing-table .grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
}`;
        return {
            etiqueta: 'Función: Tabla de Precios / Planes',
            codigoRaw,
            resumen: 'Compara tus paquetes lado a lado con precios claros, lista de beneficios y un plan destacado para guiar la decisión del cliente.',
            detalles: [
                `<strong>Tarjetas adaptables:</strong> organiza ${plans.length} plan(es) que se apilan automáticamente en celular.`,
                `<strong>Plan destacado:</strong> resalta con borde y botón de color acento la opción que quieras impulsar.`
            ]
        };
    }

    if (b.type === 'faq-accordion') {
        const items = b.items || [];
        const codigoRaw = `<!-- Acordeón de Preguntas Frecuentes (${items.length} preguntas) -->
<section data-mod="faq-accordion">
  <div class="faq-item is-open">
    <button class="faq-q">${acortarTextoCodigo(items[0]?.q || 'Pregunta', 36)}</button>
    <div class="faq-a">${acortarTextoCodigo(items[0]?.a || 'Respuesta', 44)}</div>
  </div>
</section>

/* JS: abre/cierra cada respuesta con 1 clic */
btn.closest('.faq-item').classList.toggle('is-open');`;
        return {
            etiqueta: 'Función: Preguntas Frecuentes (FAQ)',
            codigoRaw,
            resumen: 'Permite mostrar y ocultar respuestas con un clic para resolver objeciones de tus clientes manteniendo la página limpia y ordenada.',
            detalles: [
                `<strong>Preguntas configuradas:</strong> contiene ${items.length} pregunta(s) desplegable(s).`,
                `<strong>Interactividad ligera:</strong> alterna la clase <code>.is-open</code> sin librerías pesadas.`
            ]
        };
    }

    if (b.type === 'image-carousel') {
        const slides = b.slides || [];
        const codigoRaw = `<!-- Carrusel / Slider de Imágenes (${slides.length} slides) -->
<section data-mod="image-carousel">
  <div class="car-wrap">
    <img src="${acortarTextoCodigo(slides[0]?.image || 'slide1.webp', 32)}" style="object-fit: cover;" />
    <button class="car-btn">‹</button>
    <button class="car-btn">›</button>
  </div>
</section>

/* JS: navegación con flechas, puntos y ${b.autoplay ? 'autoplay cada ' + Number(b.intervalSec || 4) + 's' : 'cambio manual'} */`;
        return {
            etiqueta: 'Función: Carrusel de Imágenes',
            codigoRaw,
            resumen: 'Presenta varias fotos con título y subtítulo en un solo espacio interactivo con flechas, puntos indicadores y avance automático opcional.',
            detalles: [
                `<strong>Diapositivas:</strong> muestra ${slides.length} slide(s) con soporte para imágenes WebP optimizadas.`,
                `<strong>Autoplay:</strong> ${b.autoplay ? `activo cada ${Number(b.intervalSec || 4)} segundos (también funciona al exportar a .zip).` : 'desactivado (navegación manual con flechas y puntos).'}`
            ]
        };
    }

    return {
        etiqueta: `Bloque: ${b.type}`,
        codigoRaw: `<section class="section" style="padding:${b.paddingY}px 20px; background:${bgCss};"></section>`,
        resumen: 'Sección visual configurable del proyecto.',
        detalles: [`<strong>Espaciado vertical:</strong> ${b.paddingY}px.`]
    };
}

function renderInspectorCodigoLateral() {
    const badgeEl = document.getElementById('live-code-target-badge');
    const preEl = document.getElementById('live-code-snippet');
    const expEl = document.getElementById('live-code-explanation');
    if (!badgeEl || !preEl || !expEl) return;

    const b = obtenerBloqueActual();
    const ctx = (!b || liveCodeContext === 'global') ? 'global' : 'block';
    const info = generarSnippetYExplicacion(b, ctx);

    ultimoSnippetLateralRaw = info.codigoRaw;
    badgeEl.textContent = info.etiqueta;
    preEl.innerHTML = resaltarCodigoSeguro(info.codigoRaw);

    const detallesHtml = info.detalles && info.detalles.length
        ? `<ul class="live-explain-list">${info.detalles.map(d => `<li>${d}</li>`).join('')}</ul>`
        : '';
    expEl.innerHTML = `<p>${escHtml(info.resumen)}</p>${detallesHtml}`;
}

function copiarSnippetCodigoLateral(btn) {
    if (!ultimoSnippetLateralRaw) return;
    const marcarCopiado = () => {
        if (!btn) return;
        const original = btn.textContent;
        btn.textContent = '✓ Copiado';
        btn.classList.add('is-copied');
        setTimeout(() => {
            btn.textContent = original || 'Copiar';
            btn.classList.remove('is-copied');
        }, 1600);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(ultimoSnippetLateralRaw).then(marcarCopiado).catch(() => {
            const ta = document.createElement('textarea');
            ta.value = ultimoSnippetLateralRaw;
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand('copy'); } catch (_) {}
            ta.remove();
            marcarCopiado();
        });
    } else {
        const ta = document.createElement('textarea');
        ta.value = ultimoSnippetLateralRaw;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (_) {}
        ta.remove();
        marcarCopiado();
    }
}
