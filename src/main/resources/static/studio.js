// =========================================================================
// ROLICODE STUDIO — MOTOR VISUAL + RESIZE + IMÁGENES + ANIMACIONES + .ZIP
// =========================================================================

let proyecto = null;
let bloqueSeleccionadoId = null;
let objetoSeleccionado = null; // { blockId, tipo: 'free' | 'box' | 'capa-img', index }
let studioScrollObserver = null;
let stackSeleccionado = 'html';
let pestanaInspector = 'texto'; // 'texto' | 'colores' | 'formas' | 'diseno'
let previewSiteTheme = 'dark';  // 'dark' | 'light' para previsualizar el sitio diseñado
let codeInspectorAbierto = false;
let codeInspectorStack = 'html';
let codeInspectorArchivo = 'index.html';
let historialUndo = [];
let historialRedo = [];
let ultimoSnapshotJson = '';
let contadorId = 1;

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
    if (tipo === 'capa-img') pestanaInspector = 'diseno';
    else pestanaInspector = 'texto';

    document.querySelectorAll('.canvas-block.selected').forEach(el => el.classList.remove('selected'));
    document.querySelectorAll('.st-obj-selected').forEach(el => el.classList.remove('st-obj-selected'));
    if (domEl) {
        domEl.closest('.canvas-block')?.classList.add('selected');
        domEl.classList.add('st-obj-selected');
    } else if (cambioBloque) {
        renderCanvas();
    }
    renderInspector();
    const focused = document.querySelector('#inspector-content .item-editor-box.is-focused-obj');
    if (focused) focused.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function iniciarObservadorScrollStudio(reiniciar = false) {
    if (studioScrollObserver) {
        studioScrollObserver.disconnect();
        studioScrollObserver = null;
    }
    const scroller = document.getElementById('canvas-scroll');
    const els = document.querySelectorAll('#canvas-blocks .sr-el');
    if (!els.length) return;

    if (reiniciar) {
        els.forEach(el => el.classList.remove('sr-visible'));
        if (scroller) scroller.scrollTo({ top: 0, behavior: 'smooth' });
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

    els.forEach(el => studioScrollObserver.observe(el));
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
        btnSize: 15           // 12 - 26 px (escala padding proporcionalmente)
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
    if (!Array.isArray(b.shapes)) b.shapes = [];
    if (b.type === 'blank' && b.minHeight == null) b.minHeight = 340;
    return b;
}

function estiloBotonBloque(b) {
    const bg = b.btnBg || proyecto.primary;
    const fg = b.btnTextColor || '#ffffff';
    const fs = Number(b.btnSize || 15);
    const py = Math.round(fs * 0.62);
    const px = Math.round(fs * 1.35);
    return `display:inline-block; background:${bg}; color:${fg}; font-size:${fs}px; padding:${py}px ${px}px; border-radius:${b.radius}px; font-weight:700; text-decoration:none; border:none; cursor:pointer;`;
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

    document.querySelectorAll('.tpl-card').forEach(c => c.classList.remove('active'));
    if (btn) btn.classList.add('active');

    sincronizarControlesGlobales();
    renderCanvas();
    renderInspector();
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
}

function cambiarTemaPreviewSitio(modo) {
    previewSiteTheme = modo;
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
    proyecto.scrollMode = document.getElementById('scroll-mode')?.value || 'custom';
    proyecto.scrollColor = document.getElementById('col-scroll')?.value || '#96BA00';
    aplicarEstiloScrollVivo();
}

function aplicarEstiloScrollVivo() {
    document.body.style.setProperty('--st-scroll-color', proyecto?.scrollColor || '#96BA00');
    document.body.classList.toggle('hide-scrollbars', proyecto?.scrollMode === 'hidden');
}

function actualizarGlobal(campo, valor) {
    if (!proyecto) return;
    proyecto[campo] = valor;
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
    renderCanvas();
    renderInspector();
}

function seleccionarBloque(id) {
    bloqueSeleccionadoId = id;
    objetoSeleccionado = null;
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

// Arrastrar la manija verde inferior sin parpadeo (modifica DOM directo en 60fps)
function iniciarResizeBloque(evento, id) {
    evento.stopPropagation();
    evento.preventDefault();
    const b = proyecto?.blocks.find(x => x.id === id);
    if (!b) return;
    bloqueSeleccionadoId = id;

    const canvasBlock = (evento._target || evento.currentTarget).closest('.canvas-block');
    const seccionEl = canvasBlock?.querySelector('section, footer');
    const startY = evento.clientY;
    const startPad = Number(b.paddingY || 46);

    function onMove(ev) {
        const delta = Math.round((ev.clientY - startY) * 0.6);
        b.paddingY = Math.max(16, Math.min(140, startPad + delta));
        if (seccionEl) {
            seccionEl.style.paddingTop = `${b.paddingY}px`;
            seccionEl.style.paddingBottom = `${b.paddingY}px`;
        }
        const slider = document.getElementById('range-paddingY');
        const label = document.getElementById('val-paddingY');
        if (slider) slider.value = b.paddingY;
        if (label) label.textContent = `${b.paddingY}px`;
    }

    function onUp() {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        finalizarInteraccionDirecta();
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
    const stage = domEl.closest('section');
    const rect = stage.getBoundingClientRect();
    const item = b.elements[elemIdx];
    const startClientX = evento.clientX;
    const startClientY = evento.clientY;
    const startX = Number(item.x ?? 50);
    const startY = Number(item.y ?? 50);

    function onMove(ev) {
        item.x = Math.max(2, Math.min(98, Math.round(startX + ((ev.clientX - startClientX) / Math.max(rect.width, 1)) * 100)));
        item.y = Math.max(4, Math.min(96, Math.round(startY + ((ev.clientY - startClientY) / Math.max(rect.height, 1)) * 100)));
        domEl.style.left = `${item.x}%`;
        domEl.style.top = `${item.y}%`;
    }

    function onUp() {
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

    if (bloqueSeleccionadoId !== blockId) {
        bloqueSeleccionadoId = blockId;
        document.querySelectorAll('.canvas-block.selected').forEach(el => el.classList.remove('selected'));
        (evento._target || evento.currentTarget).closest('.canvas-block')?.classList.add('selected');
        renderInspector();
    }

    const domEl = (evento._target || evento.currentTarget);
    const stage = domEl.closest('.canvas-block');
    const rect = stage.getBoundingClientRect();
    const sh = b.shapes[shapeIdx];
    const startClientX = evento.clientX;
    const startClientY = evento.clientY;
    const startX = Number(sh.x ?? 50);
    const startY = Number(sh.y ?? 50);

    function onMove(ev) {
        sh.x = Math.max(0, Math.min(100, Math.round(startX + ((ev.clientX - startClientX) / Math.max(rect.width, 1)) * 100)));
        sh.y = Math.max(0, Math.min(100, Math.round(startY + ((ev.clientY - startClientY) / Math.max(rect.height, 1)) * 100)));
        domEl.style.left = `${sh.x}%`;
        domEl.style.top = `${sh.y}%`;
    }

    function onUp() {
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
    const startX = evento.clientX;
    const startY = evento.clientY;
    const startW = Number(sh.w || 120);
    const startH = Number(sh.h || 120);

    function onMove(ev) {
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        if (modo === 'e' || modo === 'se') {
            sh.w = Math.max(12, Math.min(900, Math.round(startW + dx)));
            domEl.style.width = `${sh.w}px`;
        }
        if (modo === 'se') {
            sh.h = Math.max(4, Math.min(650, Math.round(startH + dy)));
            domEl.style.height = `${sh.h}px`;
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

function cambiarViewport(modo, btn) {
    const frame = document.getElementById('preview-frame');
    frame.classList.remove('vp-tablet', 'vp-mobile');
    if (modo === 'tablet') frame.classList.add('vp-tablet');
    if (modo === 'mobile') frame.classList.add('vp-mobile');

    document.querySelectorAll('.vp-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
}

// =========================================================================
// 4. SUBIR O PEGAR IMÁGENES DESDE TU GALERÍA (CON COMPRESIÓN AUTOMÁTICA)
// =========================================================================

function comprimirImagenADataUrl(file, callback) {
    const reader = new FileReader();
    reader.onload = () => {
        const img = new Image();
        img.onload = () => {
            const maxDim = 900;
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
            ctx.drawImage(img, 0, 0, w, h);
            const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
            callback(dataUrl);
        };
        img.src = reader.result;
    };
    reader.readAsDataURL(file);
}

function subirImagenBloque(input) {
    const file = input.files?.[0];
    if (!file) return;
    comprimirImagenADataUrl(file, dataUrl => {
        actualizarCampoBloque('image', dataUrl);
        renderInspector();
    });
}

function subirImagenItem(indice, input) {
    const file = input.files?.[0];
    if (!file) return;
    comprimirImagenADataUrl(file, dataUrl => {
        actualizarItemBloque(indice, 'image', dataUrl);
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
        actualizarCampoBloque('logoImage', dataUrl);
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
    const op = (Number(b.imgOpacity ?? 100) / 100).toFixed(2);
    const sr = atributosScrollReveal(b.imgReveal, b.imgDelay);
    const selCls = esPreview && esObjetoSeleccionado(b.id, 'capa-img', 0) ? ' st-obj-selected' : '';
    const dragAttr = esPreview ? ` class="studio-free-img ${sr.cls}${selCls}" title="Arrastra para mover la imagen" data-st-down="drag-img" data-a="${b.id}"${sr.attrs}` : (sr.cls ? ` class="${sr.cls}"${sr.attrs}` : '');

    if (b.imgLayer === 'background') {
        return `<img src="${escHtml(b.image)}" alt=""${dragAttr} style="position:absolute; inset:0; width:100%; height:100%; object-fit:cover; object-position:${b.imgX}% ${b.imgY}%; opacity:${op}; z-index:0; pointer-events:${esPreview ? 'auto' : 'none'}; ${sr.style}">`;
    }

    const zIndex = b.imgLayer === 'behind' ? 1 : 6;
    const rad = `${b.radius}px`;
    if (esPreview) {
        return `<div class="studio-img-wrap ${sr.cls}${selCls}"${sr.attrs} title="Clic para seleccionar • Arrastra para mover • Esquina verde para escalar" data-st-down="drag-img" data-a="${b.id}" style="position:absolute; left:${b.imgX}%; top:${b.imgY}%; transform:translate(-50%, -50%); width:${b.imgScale}%; opacity:${op}; z-index:${zIndex}; ${sr.style}"><img src="${escHtml(b.image)}" alt="" style="border-radius:${rad};"><span class="st-handle st-handle-se" title="Escalar proporcionalmente" data-st-down="resize-capa-img" data-a="${b.id}"></span></div>`;
    }
    return `<img src="${escHtml(b.image)}" alt=""${sr.cls ? ` class="${sr.cls}"${sr.attrs}` : ''} style="position:absolute; left:${b.imgX}%; top:${b.imgY}%; transform:translate(-50%, -50%); width:${b.imgScale}%; height:auto; border-radius:${rad}; opacity:${op}; z-index:${zIndex}; ${sr.style}">`;
}

function renderFormasBloque(b, esPreview = true) {
    const shapes = Array.isArray(b.shapes) ? b.shapes : [];
    if (!shapes.length) return '';
    return shapes.map((sh, idx) => {
        const op = (Number(sh.opacity ?? 100) / 100).toFixed(2);
        const z = sh.layer === 'front' ? 7 : 1;
        const dragAttr = esPreview
            ? ` class="studio-free-box" title="Arrastra para mover la forma" data-st-down="drag-shape" data-a="${b.id}" data-b="${idx}"`
            : '';
        let extra = `border-radius:10px;`;
        if (sh.shape === 'circle') extra = `border-radius:50%;`;
        else if (sh.shape === 'pill') extra = `border-radius:999px;`;
        else if (sh.shape === 'triangle') extra = `clip-path:polygon(50% 0%, 0% 100%, 100% 100%);`;
        else if (sh.shape === 'hexagon') extra = `clip-path:polygon(25% 4%, 75% 4%, 100% 50%, 75% 96%, 25% 96%, 0% 50%);`;
        else if (sh.shape === 'line') extra = `border-radius:999px;`;

        const borderCss = (sh.shape === 'triangle' || sh.shape === 'hexagon' || sh.shape === 'line')
            ? ''
            : `border:2px solid ${sh.borderColor || 'transparent'};`;

        const handles = esPreview
            ? `<span class="st-handle st-handle-e" title="Más ancho / más angosto" data-st-down="resize-shape" data-a="${b.id}" data-b="${idx}" data-c="e"></span><span class="st-handle st-handle-se" title="Cambiar tamaño desde esquina" data-st-down="resize-shape" data-a="${b.id}" data-b="${idx}" data-c="se"></span>`
            : '';

        return `<div${dragAttr} style="position:absolute; left:${sh.x}%; top:${sh.y}%; width:${sh.w}px; height:${sh.h}px; transform:translate(-50%, -50%) rotate(${Number(sh.rotate || 0)}deg); background:${sh.color}; ${borderCss} ${extra} opacity:${op}; z-index:${z};">${handles}</div>`;
    }).join('');
}

function renderBloqueHTML(b, conAnimacion = false) {
    asegurarEstilos(b);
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

    if (b.type === 'blank') {
        const elems = b.elements || [];
        const inner = (elems.length === 0 && (!b.shapes || b.shapes.length === 0))
            ? `<div style="position:absolute; left:50%; top:50%; transform:translate(-50%,-50%); width:80%; max-width:520px; text-align:center; border:1.5px dashed rgba(150,186,0,0.45); border-radius:${rad}; padding:1.5rem; color:${blkMuted}; font-size:0.88rem; pointer-events:none;">Contenedor en blanco libre — agrega textos, botones, imágenes o formas y arrástralos donde quieras.</div>`
            : elems.map((el, idx) => {
                const pos = `position:absolute; left:${Number(el.x ?? 50)}%; top:${Number(el.y ?? 50)}%; transform:translate(-50%, -50%); z-index:5;`;
                const sr = atributosScrollReveal(el.reveal, el.delay);
                const selCls = esObjetoSeleccionado(b.id, 'free', idx) ? ' st-obj-selected' : '';
                const drag = `class="studio-free-box ${sr.cls}${selCls}"${sr.attrs} title="Clic para seleccionar • Arrastra para mover" data-st-down="drag-free" data-a="${b.id}" data-b="${idx}"`;
                if (el.kind === 'text') {
                    const mh = el.minH ? `min-height:${Number(el.minH)}px;` : '';
                    const boxStyle = el.noBox
                        ? `background:transparent; border:1px dashed rgba(150,186,0,0.28); padding:${Number(el.pad ?? 4)}px;`
                        : `background:${el.bg || '#271D3B'}; border:2px solid ${el.borderColor || blkAccent}; border-radius:${rad}; padding:${Number(el.pad || 14)}px;`;
                    return `<div ${drag} style="${pos} width:${Number(el.width || 280)}px; ${mh} max-width:92%; ${boxStyle} color:${el.color || blkText}; text-align:${el.align || 'left'}; word-wrap:break-word; ${sr.style}">${el.title ? `<strong style="display:block;font-size:${Math.round((el.fontSize || 16) * 1.2)}px;margin-bottom:0.35rem;">${escHtml(el.title)}</strong>` : ''}<span style="font-size:${Number(el.fontSize || 16)}px; line-height:1.5; white-space:pre-line;">${escHtml(el.text)}</span><span class="st-handle st-handle-e" title="Más ancho / angosto" data-st-down="resize-free" data-a="${b.id}" data-b="${idx}" data-c="e"></span><span class="st-handle st-handle-se" title="Cambiar tamaño desde esquina" data-st-down="resize-free" data-a="${b.id}" data-b="${idx}" data-c="se"></span></div>`;
                }
                if (el.kind === 'button') {
                    const fs = Number(el.btnSize || 15);
                    const py = Math.round(fs * 0.62);
                    const px = Math.round(fs * 1.35);
                    const mwBtn = el.minW ? `min-width:${Number(el.minW)}px; text-align:center;` : '';
                    return `<a ${drag} href="${escHtml(el.href || '#')}" data-st-prevent="1" style="${pos} display:inline-block; ${mwBtn} background:${el.bg || primary}; color:${el.color || '#ffffff'}; font-size:${fs}px; padding:${py}px ${px}px; border-radius:${rad}; font-weight:700; text-decoration:none; white-space:nowrap; ${sr.style}">${escHtml(el.label || 'Botón')}<span class="st-handle st-handle-e" title="Más ancho / angosto" data-st-down="resize-free" data-a="${b.id}" data-b="${idx}" data-c="e"></span><span class="st-handle st-handle-se" title="Cambiar tamaño del botón" data-st-down="resize-free" data-a="${b.id}" data-b="${idx}" data-c="se"></span></a>`;
                }
                if (el.kind === 'image') {
                    return el.src
                        ? `<div class="studio-img-wrap ${sr.cls}${selCls}"${sr.attrs} title="Clic para seleccionar • Arrastra para mover • Esquina verde para escalar" data-st-down="drag-free" data-a="${b.id}" data-b="${idx}" style="${pos} width:${Number(el.width || 220)}px; max-width:92%; ${sr.style}"><img src="${escHtml(el.src)}" alt="" style="border-radius:${rad};"><span class="st-handle st-handle-se" title="Escalar proporcionalmente" data-st-down="resize-free" data-a="${b.id}" data-b="${idx}" data-c="se"></span></div>`
                        : `<div ${drag} style="${pos} padding:0.7rem 1rem; border:1px dashed ${blkAccent}; border-radius:${rad}; color:${blkMuted}; font-size:0.8rem; ${sr.style}">Sube una imagen en el panel derecho</div>`;
                }
                return '';
            }).join('');
        return `
            <section class="${animClass}" style="position:relative; overflow:hidden; background:${blkBg}; color:${blkText}; min-height:${Number(b.minHeight || 340)}px; padding:${pad};">
                ${capaImg}
                ${capaFormas}
                ${inner}
            </section>
        `;
    }

    if (b.type === 'navbar') {
        const linksHtml = (b.links || []).map(l => `<a class="st-nav-link" href="${escHtml(l.href)}" data-st-prevent="1" style="color:${blkMuted}; text-decoration:none; font-weight:600; font-size:0.88rem; transition:font-size 0.2s ease;">${escHtml(l.label)}</a>`).join('');
        const logoH = Number(b.logoHeight || 36);
        const logoHtml = b.logoImage
            ? `<img class="st-nav-logo" src="${escHtml(b.logoImage)}" alt="${escHtml(b.brand || siteName)}" style="height:${logoH}px; width:auto; object-fit:contain; display:block; transition:max-height 0.2s ease, height 0.2s ease;">`
            : '';
        const brandTxt = b.brand !== undefined ? b.brand : siteName;
        const brandHtml = brandTxt
            ? `<strong class="st-nav-brand" style="font-size:1.12rem; color:${blkText}; transition:font-size 0.2s ease;">${escHtml(brandTxt)}</strong>`
            : (!b.logoImage ? `<strong class="st-nav-brand" style="font-size:1.12rem; color:${blkText}; transition:font-size 0.2s ease;">${escHtml(siteName)}</strong>` : '');
        return `
            <nav class="st-nav-block ${animClass}" data-automin="${b.autoMinimize ? '1' : '0'}" style="background:${b.customBg || '#090612'}; color:${blkText}; padding:${b.paddingY}px 1.6rem; border-bottom:2px solid ${blkAccent}; display:flex; justify-content:space-between; align-items:center; gap:1rem; flex-wrap:wrap;">
                <div style="display:flex; align-items:center; gap:0.65rem;">
                    ${logoHtml}
                    ${brandHtml}
                </div>
                <div style="display:flex; align-items:center; gap:1.1rem; flex-wrap:wrap;">
                    ${linksHtml}
                    ${b.ctaText ? `<span class="studio-btn-wrap"><a href="${escHtml(b.ctaHref)}" data-st-prevent="1" style="${estiloBotonBloque(b)}">${escHtml(b.ctaText)}</a><span class="st-handle st-handle-se" title="Cambiar tamaño del botón" data-st-down="resize-btn" data-a="${b.id}"></span></span>` : ''}
                </div>
            </nav>
        `;
    }

    if (b.type === 'hero') {
        return `
            <section class="${animClass}" style="position:relative; overflow:hidden; background:${blkBg}; color:${blkText}; padding:${pad}; text-align:center; border-bottom:3px solid ${blkAccent};">
                ${capaImg}
                ${capaFormas}
                <div style="position:relative; z-index:3; max-width:${mw}; margin:0 auto;">
                    <div style="font-size:0.8rem; font-weight:700; letter-spacing:1.5px; text-transform:uppercase; color:${blkAccent}; margin-bottom:0.7rem;">
                        ${escHtml(siteName)}
                    </div>
                    <h1 style="font-size:2.1rem; line-height:1.18; max-width:680px; margin:0 auto 0.9rem; color:${blkText};">${escHtml(b.title)}</h1>
                    <p style="font-size:1rem; color:${blkMuted}; max-width:580px; margin:0 auto 1.5rem; line-height:1.6;">${escHtml(b.subtitle)}</p>
                    <span class="studio-btn-wrap">
                        <a href="${escHtml(b.ctaHref)}" data-st-prevent="1" style="${estiloBotonBloque(b)}">
                            ${escHtml(b.ctaText)}
                        </a>
                        <span class="st-handle st-handle-se" title="Cambiar tamaño del botón" data-st-down="resize-btn" data-a="${b.id}"></span>
                    </span>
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
        const cards = (b.items || []).map((it, idx) => `
            <div style="background:#1e293b; border:1px solid rgba(255,255,255,0.12); border-top:3px solid ${blkAccent}; border-radius:${rad}; overflow:hidden; text-align:left;">
                ${it.image ? `<div class="studio-card-img-wrap"><img src="${escHtml(it.image)}" alt="${escHtml(it.title)}" style="height:${Number(it.imgH || 145)}px;"><span class="st-handle st-handle-se" title="Ajustar tamaño sin deformar" data-st-down="resize-card-img" data-a="${b.id}" data-b="${idx}"></span></div>` : ''}
                <div style="padding:1.2rem;">
                    <h3 style="color:${blkText}; font-size:1.05rem; margin-bottom:0.45rem;">${escHtml(it.title)}</h3>
                    <p style="color:${blkMuted}; font-size:0.88rem; line-height:1.5; margin:0;">${escHtml(it.desc)}</p>
                </div>
            </div>
        `).join('');
        return `
            <section class="${animClass}" style="position:relative; overflow:hidden; background:${blkBg}; color:${blkText}; padding:${pad};">
                ${capaImg}
                <div style="position:relative; z-index:3; max-width:${mw}; margin:0 auto;">
                    <h2 style="text-align:center; font-size:1.55rem; margin-bottom:1.5rem; color:${blkText};">${escHtml(b.heading)}</h2>
                    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(${csize}, 1fr)); gap:1rem;">
                        ${cards}
                    </div>
                </div>
            </section>
        `;
    }

    if (b.type === 'catalog') {
        const cards = (b.items || []).map((it, idx) => `
            <div style="background:#1e293b; border:1px solid rgba(255,255,255,0.12); border-radius:${rad}; overflow:hidden; display:flex; flex-direction:column;">
                ${it.image ? `<div class="studio-card-img-wrap"><img src="${escHtml(it.image)}" alt="${escHtml(it.title)}" style="height:${Number(it.imgH || 160)}px;"><span class="st-handle st-handle-se" title="Ajustar tamaño sin deformar" data-st-down="resize-card-img" data-a="${b.id}" data-b="${idx}"></span></div>` : ''}
                <div style="padding:1.2rem; display:flex; flex-direction:column; gap:0.5rem; flex:1;">
                    <h3 style="color:${blkText}; font-size:1.05rem; margin:0;">${escHtml(it.title)}</h3>
                    <p style="color:${blkMuted}; font-size:0.86rem; margin:0; flex:1;">${escHtml(it.desc)}</p>
                    <div style="font-size:1.2rem; font-weight:800; color:${blkAccent};">$${Number(it.price || 0).toFixed(2)} MXN</div>
                    <span class="studio-btn-wrap"><button type="button" style="${estiloBotonBloque(b)}">Agregar al carrito</button><span class="st-handle st-handle-se" title="Cambiar tamaño del botón" data-st-down="resize-btn" data-a="${b.id}"></span></span>
                </div>
            </div>
        `).join('');
        return `
            <section id="catalogo" class="${animClass}" style="position:relative; overflow:hidden; background:${blkBg}; color:${blkText}; padding:${pad};">
                ${capaImg}
                <div style="position:relative; z-index:3; max-width:${mw}; margin:0 auto;">
                    <h2 style="text-align:center; font-size:1.55rem; margin-bottom:1.5rem; color:${blkText};">${escHtml(b.heading)}</h2>
                    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(${csize}, 1fr)); gap:1rem;">
                        ${cards}
                    </div>
                </div>
            </section>
        `;
    }

    if (b.type === 'gallery') {
        const photos = (b.items || []).map((it, idx) => `
            <figure style="background:#1e293b; border:1px solid rgba(255,255,255,0.12); border-radius:${rad}; overflow:hidden; margin:0;">
                ${it.image
                    ? `<div class="studio-card-img-wrap"><img src="${escHtml(it.image)}" alt="${escHtml(it.title)}" style="height:${Number(it.imgH || 190)}px;"><span class="st-handle st-handle-se" title="Ajustar tamaño sin deformar" data-st-down="resize-card-img" data-a="${b.id}" data-b="${idx}"></span></div>`
                    : `<div style="height:190px; display:flex; align-items:center; justify-content:center; color:#94a3b8; font-size:0.82rem;">Sube o pega una imagen (Ctrl+V)</div>`
                }
                <figcaption style="padding:0.65rem 0.85rem; font-size:0.85rem; color:${blkText}; font-weight:600;">${escHtml(it.title)}</figcaption>
            </figure>
        `).join('');
        return `
            <section class="${animClass}" style="position:relative; overflow:hidden; background:${blkBg}; color:${blkText}; padding:${pad};">
                ${capaImg}
                <div style="position:relative; z-index:3; max-width:${mw}; margin:0 auto;">
                    <h2 style="text-align:center; font-size:1.55rem; margin-bottom:1.5rem; color:${blkText};">${escHtml(b.heading)}</h2>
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

    if (b.type === 'cta') {
        return `
            <section id="contacto" class="${animClass}" style="position:relative; overflow:hidden; background:${blkBg}; color:${blkText}; padding:${pad}; text-align:center;">
                ${capaImg}
                <div style="position:relative; z-index:3; max-width:${mw}; margin:0 auto;">
                    <h2 style="font-size:1.55rem; margin-bottom:0.5rem; color:${blkText};">${escHtml(b.title)}</h2>
                    <p style="font-size:0.95rem; color:${blkMuted}; max-width:560px; margin:0 auto 1.25rem;">${escHtml(b.subtitle)}</p>
                    <span class="studio-btn-wrap">
                        <a href="${escHtml(b.buttonHref)}" data-st-prevent="1" style="${estiloBotonBloque(b)}">
                            ${escHtml(b.buttonText)}
                        </a>
                        <span class="st-handle st-handle-se" title="Cambiar tamaño del botón" data-st-down="resize-btn" data-a="${b.id}"></span>
                    </span>
                </div>
            </section>
        `;
    }

    return `
        <footer class="${animClass}" style="position:relative; overflow:hidden; background:${blkBg}; color:${blkMuted}; text-align:center; padding:${pad}; font-size:0.84rem;">
            ${capaImg}
            <div style="position:relative; z-index:3;">${escHtml(b.text)}</div>
        </footer>
    `;
}

function renderCanvas(conAnimacion = false) {
    const frame = document.getElementById('preview-frame');
    if (!frame || !proyecto) return;

    if (proyecto.blocks.length === 0) {
        frame.innerHTML = `<div style="padding:3rem; text-align:center; background:#130e20; color:#a99ec2;">Agrega un bloque desde el panel izquierdo para comenzar a diseñar.</div>`;
        return;
    }

    frame.innerHTML = proyecto.blocks.map(b => `
        <div class="canvas-block ${b.id === bloqueSeleccionadoId ? 'selected' : ''}" data-st-click="select-block" data-a="${b.id}">
            <div class="block-toolbar">
                <button type="button" class="tb-mini" title="Subir" data-st-click="move-block" data-a="${b.id}" data-b="-1">↑</button>
                <button type="button" class="tb-mini" title="Bajar" data-st-click="move-block" data-a="${b.id}" data-b="1">↓</button>
                <button type="button" class="tb-mini del" title="Eliminar" data-st-click="del-block" data-a="${b.id}">Eliminar</button>
            </div>
            ${renderBloqueHTML(b, conAnimacion && b.id === bloqueSeleccionadoId)}
            <div class="resize-handle" title="Arrastra arriba o abajo para cambiar el alto" data-st-down="resize-blk" data-a="${b.id}"></div>
        </div>
    `).join('');

    iniciarObservadorScrollStudio(false);
    if (codeInspectorAbierto) {
        renderInspectorCodigoVivo();
    }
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
    b[campo] = valor;
    renderCanvas();
}

function actualizarEstiloNum(campo, valor, sufijo = 'px') {
    const b = obtenerBloqueActual();
    if (!b) return;
    b[campo] = Number(valor);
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

function renderControlesTamanoYAnimacion(b) {
    const usaCuadros = b.type === 'features' || b.type === 'catalog' || b.type === 'gallery';
    return `
        <div class="item-editor-box" style="margin-bottom:0.9rem;">
            <strong style="display:block; font-size:0.78rem; color:var(--st-lime); margin-bottom:0.55rem;">Tamaño y Diseño del Bloque</strong>
            <div class="field-group">
                <label>Alto / Espaciado Vertical (o arrastra la barra verde inferior)</label>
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
            <small id="anim-desc" style="display:block; font-size:0.73rem; color:#e6d173; line-height:1.38; margin-bottom:0.5rem;">
                ${ANIMACIONES_INFO[b.animation] || ''}
            </small>
            <button type="button" class="st-btn st-btn-outline" style="width:100%; justify-content:center; padding:0.35rem;" data-st-click="replay-anim">
                Probar Animación
            </button>
        </div>

        <div class="item-editor-box ${esObjetoSeleccionado(b.id, 'capa-img', 0) ? 'is-focused-obj' : ''}" style="margin-bottom:0.9rem;">
            <strong style="display:block; font-size:0.78rem; color:var(--st-lime); margin-bottom:0.45rem;">Imagen del Contenedor (Capa, Posición y Tamaño)</strong>
            <div class="img-upload-box" style="margin-bottom:0.55rem;">
                ${b.image ? `<img src="${escHtml(b.image)}" alt="Vista previa">` : '<small style="color:var(--st-muted);display:block;margin-bottom:0.45rem;">Sube una imagen o pégala con Ctrl+V</small>'}
                <div class="img-upload-actions">
                    <label class="st-btn st-btn-outline" style="padding:0.28rem 0.65rem; font-size:0.74rem; margin:0; cursor:pointer;">
                        Elegir Imagen
                        <input type="file" accept="image/*" style="display:none;" data-st-change="upload-blk-img">
                    </label>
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
            bg: '',
            color: '#ffffff',
            btnSize: 15,
            x: Math.min(82, 50 + offset),
            y: Math.min(82, 62 + offset)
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
    const esLinea = shape === 'line';
    b.shapes.push({
        shape,
        x: 50,
        y: 50,
        w: esLinea ? 240 : 120,
        h: esLinea ? 6 : 120,
        color: proyecto.accent,
        borderColor: proyecto.primary,
        rotate: 0,
        opacity: 85,
        layer: 'behind'
    });
    renderCanvas();
    renderInspector();
}

function actualizarFormaBloque(idx, campo, valor) {
    const b = obtenerBloqueActual();
    if (!b || !b.shapes || !b.shapes[idx]) return;
    const numCampos = ['x', 'y', 'w', 'h', 'rotate', 'opacity'];
    b.shapes[idx][campo] = numCampos.includes(campo) ? Number(valor) : valor;
    renderCanvas();
}

function eliminarFormaBloque(idx) {
    const b = obtenerBloqueActual();
    if (!b || !b.shapes) return;
    b.shapes.splice(idx, 1);
    renderCanvas();
    renderInspector();
}

function renderPestanaFormas(b) {
    const shapes = Array.isArray(b.shapes) ? b.shapes : [];
    const lista = shapes.map((sh, i) => `
        <div class="item-editor-box">
            <strong style="display:block;font-size:0.75rem;color:var(--st-lime);margin-bottom:0.45rem;">Forma #${i + 1} (${sh.shape}) — arrastra sobre el lienzo</strong>
            <div class="color-grid-2" style="margin-bottom:0.45rem;">
                <div class="field-group" style="margin:0;"><label>Color</label><input type="color" value="${sh.color}" data-st-input="shape-field" data-a="${i}" data-b="color"></div>
                <div class="field-group" style="margin:0;"><label>Borde</label><input type="color" value="${sh.borderColor || '#3C00B9'}" data-st-input="shape-field" data-a="${i}" data-b="borderColor"></div>
            </div>
            <div class="color-grid-2" style="margin-bottom:0.45rem;">
                <div class="field-group" style="margin:0;"><label>Ancho (px)</label><input type="number" min="8" max="800" value="${sh.w}" data-st-input="shape-field" data-a="${i}" data-b="w"></div>
                <div class="field-group" style="margin:0;"><label>Alto (px)</label><input type="number" min="2" max="600" value="${sh.h}" data-st-input="shape-field" data-a="${i}" data-b="h"></div>
            </div>
            <div class="field-group"><label>Rotación (${sh.rotate}°)</label><input type="range" min="0" max="360" value="${sh.rotate}" data-st-input="shape-field" data-a="${i}" data-b="rotate"></div>
            <div class="field-group"><label>Opacidad (${sh.opacity}%)</label><input type="range" min="10" max="100" value="${sh.opacity}" data-st-input="shape-field" data-a="${i}" data-b="opacity"></div>
            <div class="field-group">
                <label>Capa</label>
                <select data-st-change="shape-field" data-a="${i}" data-b="layer">
                    <option value="behind" ${sh.layer !== 'front' ? 'selected' : ''}>Detrás del contenido</option>
                    <option value="front" ${sh.layer === 'front' ? 'selected' : ''}>Al frente</option>
                </select>
            </div>
            <button type="button" class="st-btn st-btn-danger" style="padding:0.24rem 0.55rem;font-size:0.72rem;" data-st-click="del-shape" data-a="${i}">Quitar forma</button>
        </div>
    `).join('');

    return `
        <div class="field-group">
            <label>Insertar forma editable en este bloque:</label>
            <div class="shape-palette">
                <button type="button" class="shape-add-btn" data-st-click="add-shape" data-a="rect">Rectángulo</button>
                <button type="button" class="shape-add-btn" data-st-click="add-shape" data-a="circle">Círculo</button>
                <button type="button" class="shape-add-btn" data-st-click="add-shape" data-a="pill">Cápsula</button>
                <button type="button" class="shape-add-btn" data-st-click="add-shape" data-a="triangle">Triángulo</button>
                <button type="button" class="shape-add-btn" data-st-click="add-shape" data-a="hexagon">Hexágono</button>
                <button type="button" class="shape-add-btn" data-st-click="add-shape" data-a="line">Línea</button>
            </div>
        </div>
        ${lista || '<p style="font-size:0.8rem;color:var(--st-muted);">Aún no hay formas en este bloque. Elige una arriba y arrástrala donde quieras.</p>'}
    `;
}

function actualizarElementoLibre(idx, campo, valor) {
    const b = obtenerBloqueActual();
    if (!b || !b.elements || !b.elements[idx]) return;
    const nums = ['fontSize', 'btnSize', 'width', 'pad', 'x', 'y', 'delay'];
    b.elements[idx][campo] = nums.includes(campo) ? Number(valor) : valor;
    renderCanvas();
    if (campo === 'noBox' || campo === 'reveal') renderInspector();
}

function subirImagenElementoLibre(idx, input) {
    const file = input.files?.[0];
    if (!file) return;
    comprimirImagenADataUrl(file, dataUrl => {
        actualizarElementoLibre(idx, 'src', dataUrl);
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
    const b = obtenerBloqueActual();
    if (!b) {
        cont.innerHTML = `<p style="font-size:0.84rem; color:var(--st-muted);">Selecciona un bloque del lienzo para editarlo.</p>`;
        return;
    }
    asegurarEstilos(b);

    const tabsHtml = `
        <div class="inspector-tabs" role="tablist">
            <button type="button" class="insp-tab-btn ${pestanaInspector === 'texto' ? 'active' : ''}" data-st-click="insp-tab" data-a="texto">Texto</button>
            <button type="button" class="insp-tab-btn ${pestanaInspector === 'colores' ? 'active' : ''}" data-st-click="insp-tab" data-a="colores">Colores</button>
            <button type="button" class="insp-tab-btn ${pestanaInspector === 'formas' ? 'active' : ''}" data-st-click="insp-tab" data-a="formas">Formas</button>
            <button type="button" class="insp-tab-btn ${pestanaInspector === 'diseno' ? 'active' : ''}" data-st-click="insp-tab" data-a="diseno">Diseño</button>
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
            const foc = esObjetoSeleccionado(b.id, 'free', i) ? ' is-focused-obj' : '';
            const srHtml = renderControlesScrollRevealHtml(el.reveal, el.delay, 'free-reveal', 'free-field', i);
            if (el.kind === 'text') {
                return `
                    <div class="item-editor-box${foc}">
                        <strong style="display:block;font-size:0.75rem;color:var(--st-lime);margin-bottom:0.4rem;">${el.noBox ? 'Texto sin cuadro' : 'Cuadro de Texto'} #${i + 1} (arrastra en el lienzo)</strong>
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
                        <button type="button" class="st-btn st-btn-danger" style="padding:0.22rem 0.55rem;font-size:0.72rem;" data-st-click="del-free" data-a="${i}">Quitar</button>
                    </div>`;
            }
            if (el.kind === 'button') {
                return `
                    <div class="item-editor-box${foc}">
                        <strong style="display:block;font-size:0.75rem;color:var(--st-lime);margin-bottom:0.4rem;">Botón #${i + 1}</strong>
                        <div class="field-group"><label>Texto</label><input type="text" value="${escHtml(el.label)}" data-st-input="free-field" data-a="${i}" data-b="label"></div>
                        <div class="field-group"><label>Enlace</label><input type="text" value="${escHtml(el.href)}" data-st-input="free-field" data-a="${i}" data-b="href"></div>
                        <div class="color-grid-2" style="margin-bottom:0.45rem;">
                            <div class="field-group" style="margin:0;"><label>Color Botón</label><input type="color" value="${el.bg || proyecto.primary}" data-st-input="free-field" data-a="${i}" data-b="bg"></div>
                            <div class="field-group" style="margin:0;"><label>Color Texto</label><input type="color" value="${el.color || '#ffffff'}" data-st-input="free-field" data-a="${i}" data-b="color"></div>
                        </div>
                        <div class="field-group"><label>Tamaño (${el.btnSize || 15}px)</label><input type="range" min="12" max="24" value="${el.btnSize || 15}" data-st-input="free-field" data-a="${i}" data-b="btnSize"></div>
                        ${srHtml}
                        <button type="button" class="st-btn st-btn-danger" style="padding:0.22rem 0.55rem;font-size:0.72rem;" data-st-click="del-free" data-a="${i}">Quitar</button>
                    </div>`;
            }
            return `
                <div class="item-editor-box${foc}">
                    <strong style="display:block;font-size:0.75rem;color:var(--st-lime);margin-bottom:0.4rem;">Imagen #${i + 1}</strong>
                    <div class="img-upload-box" style="margin-bottom:0.45rem;">
                        ${el.src ? `<img src="${escHtml(el.src)}" alt="">` : '<small style="color:var(--st-muted);display:block;margin-bottom:0.35rem;">Sin imagen</small>'}
                        <label class="st-btn st-btn-outline" style="padding:0.24rem 0.55rem;font-size:0.72rem;margin:0;cursor:pointer;">Subir Imagen<input type="file" accept="image/*" style="display:none;" data-st-change="upload-free-img" data-a="${i}"></label>
                    </div>
                    <div class="field-group"><label>Ancho (${el.width || 220}px)</label><input type="range" min="60" max="780" value="${el.width || 220}" data-st-input="free-field" data-a="${i}" data-b="width"></div>
                    ${srHtml}
                    <button type="button" class="st-btn st-btn-danger" style="padding:0.22rem 0.55rem;font-size:0.72rem;" data-st-click="del-free" data-a="${i}">Quitar</button>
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
                </div>
            </div>
            <div class="field-group">
                <label>Alto del Contenedor (${Number(b.minHeight || 340)}px)</label>
                <input type="range" min="180" max="760" step="10" value="${Number(b.minHeight || 340)}" data-st-input="blk-num" data-a="minHeight" data-b="px">
            </div>
            ${elemsHtml}
        `;
    } else if (b.type === 'navbar') {
        const linksHtml = (b.links || []).map((l, i) => `
            <div class="item-editor-box">
                <div class="field-group"><label>Enlace #${i + 1}</label><input type="text" value="${escHtml(l.label)}" data-st-input="navlink-field" data-a="${i}" data-b="label"></div>
                <div class="field-group"><label>Destino (ej. #contacto)</label><input type="text" value="${escHtml(l.href)}" data-st-input="navlink-field" data-a="${i}" data-b="href"></div>
                <button type="button" class="st-btn st-btn-danger" style="padding:0.24rem 0.55rem; font-size:0.72rem;" data-st-click="del-navlink" data-a="${i}">Quitar enlace</button>
            </div>
        `).join('');
        contenidoHtml = `
            <div class="item-editor-box">
                <strong style="display:block; font-size:0.76rem; color:var(--st-lime); margin-bottom:0.45rem;">Logotipo (PNG / SVG / JPG)</strong>
                <div class="field-group" style="margin-bottom:0.45rem;">
                    <input type="file" accept="image/*" data-st-change="upload-nav-logo">
                </div>
                ${b.logoImage ? `
                    <div style="display:flex; align-items:center; justify-content:space-between; gap:0.5rem; margin-bottom:0.5rem; padding:0.4rem; background:var(--st-bg); border:1px solid var(--st-border); border-radius:6px;">
                        <img src="${escHtml(b.logoImage)}" alt="Logo" style="max-height:36px; max-width:120px; object-fit:contain;">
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
        contenidoHtml = `
            <div class="field-group"><label>Título Principal</label><input type="text" value="${escHtml(b.title)}" data-st-input="blk-field" data-a="title"></div>
            <div class="field-group"><label>Subtítulo</label><textarea rows="3" data-st-input="blk-field" data-a="subtitle">${escHtml(b.subtitle)}</textarea></div>
            <div class="field-group"><label>Texto del Botón</label><input type="text" value="${escHtml(b.ctaText)}" data-st-input="blk-field" data-a="ctaText"></div>
            <div class="field-group"><label>Enlace del Botón</label><input type="text" value="${escHtml(b.ctaHref)}" data-st-input="blk-field" data-a="ctaHref"></div>
        `;
    } else if (b.type === 'textbox') {
        const boxes = Array.isArray(b.boxes) ? b.boxes : [];
        const boxesEdit = boxes.map((cx, i) => `
            <div class="item-editor-box${esObjetoSeleccionado(b.id, 'box', i) ? ' is-focused-obj' : ''}">
                <strong style="display:block; font-size:0.76rem; color:var(--st-lime); margin-bottom:0.45rem;">${cx.noBox ? 'Texto sin cuadro' : 'Cuadro'} #${i + 1} (arrastra sobre el lienzo para moverlo)</strong>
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
                    ${boxes.length > 1 ? `<button type="button" class="st-btn st-btn-danger" style="padding:0.24rem 0.55rem; font-size:0.72rem;" data-st-click="del-textbox" data-a="${i}">Quitar cuadro</button>` : ''}
                </div>
            </div>
        `).join('');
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
        const itemsHtml = (b.items || []).map((it, i) => `
            <div class="item-editor-box">
                <div class="field-group"><label>${esCat ? 'Producto' : esGal ? 'Foto' : 'Tarjeta'} #${i + 1}</label><input type="text" value="${escHtml(it.title)}" data-st-input="item-field" data-a="${i}" data-b="title"></div>
                ${!esGal ? `<div class="field-group"><label>Descripción</label><input type="text" value="${escHtml(it.desc || '')}" data-st-input="item-field" data-a="${i}" data-b="desc"></div>` : ''}
                ${esCat ? `<div class="field-group"><label>Precio ($ MXN)</label><input type="number" step="0.01" value="${Number(it.price || 0)}" data-st-input="item-field" data-a="${i}" data-b="price"></div>` : ''}
                <div class="field-group">
                    <label>Imagen (galería o Ctrl+V)</label>
                    <div class="img-upload-box">
                        ${it.image ? `<img src="${escHtml(it.image)}" alt="Foto">` : '<small style="color:var(--st-muted);display:block;margin-bottom:0.4rem;">Sin foto</small>'}
                        <div class="img-upload-actions">
                            <label class="st-btn st-btn-outline" style="padding:0.26rem 0.58rem; font-size:0.72rem; margin:0; cursor:pointer;">
                                Subir Foto
                                <input type="file" accept="image/*" style="display:none;" data-st-change="upload-item-img" data-a="${i}">
                            </label>
                            ${it.image ? `<button type="button" class="st-btn st-btn-danger" style="padding:0.26rem 0.55rem; font-size:0.72rem;" data-st-click="clear-item-img" data-a="${i}">Quitar</button>` : ''}
                        </div>
                    </div>
                </div>
                <button type="button" class="st-btn st-btn-danger" style="padding:0.25rem 0.6rem; font-size:0.74rem;" data-st-click="del-item" data-a="${i}">Eliminar ${esCat ? 'producto' : esGal ? 'foto' : 'tarjeta'}</button>
            </div>
        `).join('');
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
    } else if (b.type === 'cta') {
        contenidoHtml = `
            <div class="field-group"><label>Título</label><input type="text" value="${escHtml(b.title)}" data-st-input="blk-field" data-a="title"></div>
            <div class="field-group"><label>Subtítulo</label><textarea rows="2" data-st-input="blk-field" data-a="subtitle">${escHtml(b.subtitle)}</textarea></div>
            <div class="field-group"><label>Texto del Botón</label><input type="text" value="${escHtml(b.buttonText)}" data-st-input="blk-field" data-a="buttonText"></div>
            <div class="field-group"><label>Enlace / WhatsApp</label><input type="text" value="${escHtml(b.buttonHref)}" data-st-input="blk-field" data-a="buttonHref"></div>
        `;
    } else {
        contenidoHtml = `
            <div class="field-group"><label>Texto del Pie de Página</label><input type="text" value="${escHtml(b.text)}" data-st-input="blk-field" data-a="text"></div>
        `;
    }

    cont.innerHTML = tabsHtml + contenidoHtml + `
        <div style="margin-top:1rem; padding-top:0.8rem; border-top:1px solid var(--st-border);">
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

    return `:root {
  --primary: ${proyecto.primary};
  --accent: ${proyecto.accent};
  --bg: ${proyecto.bg};
  --card: #1e293b;
  --text: #f8fafc;
  --muted: #cbd5e1;
}
* { box-sizing: border-box; margin: 0; padding: 0; }
${scrollCss}
body { font-family: system-ui, -apple-system, sans-serif; background: var(--bg); color: var(--text); line-height: 1.6; transition: background 0.25s ease, color 0.25s ease; }
body.light-mode { --bg: ${proyecto.lightBg || '#f5f3fa'}; --card: ${proyecto.lightCard || '#ffffff'}; --text: ${proyecto.lightText || '#171026'}; --muted: #4a4160; }
.theme-fab { position: fixed; bottom: 18px; right: 18px; z-index: 60; background: var(--primary); color: #fff; border: 2px solid var(--accent); border-radius: 10px; padding: 0.55rem 0.95rem; font-weight: 700; font-size: 0.82rem; cursor: pointer; }
.section { margin: 0 auto; }
.hero { text-align: center; border-bottom: 3px solid var(--accent); }
.hero h1 { font-size: clamp(1.9rem, 4vw, 2.8rem); margin-bottom: 0.9rem; }
.hero p { color: var(--muted); max-width: 600px; margin: 0 auto 1.5rem; }
.btn { display: inline-block; background: var(--primary); color: #fff; padding: 0.8rem 1.5rem; border-radius: 8px; text-decoration: none; font-weight: 700; border: none; cursor: pointer; }
.btn-accent { background: var(--accent); color: #130e20; }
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
.sr-el { opacity: 0; transition: opacity 0.65s cubic-bezier(0.22, 1, 0.36, 1), translate 0.65s cubic-bezier(0.22, 1, 0.36, 1), scale 0.65s cubic-bezier(0.22, 1, 0.36, 1); will-change: opacity, translate, scale; }
.sr-el[data-sr="fade-up"] { translate: 0 36px; }
.sr-el[data-sr="fade-in"] { translate: 0 0; }
.sr-el[data-sr="zoom-in"] { scale: 0.88; }
.sr-el[data-sr="slide-left"] { translate: -46px 0; }
.sr-el[data-sr="slide-right"] { translate: 46px 0; }
.sr-el.sr-visible { opacity: 1; translate: 0 0; scale: 1; }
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
            if (b.type === 'blank') {
                const capaFormasExp = renderFormasBloque(b, false);
                const inner = (b.elements || []).map(el => {
                    const pos = `position:absolute;left:${Number(el.x ?? 50)}%;top:${Number(el.y ?? 50)}%;transform:translate(-50%,-50%);z-index:5;`;
                    const sr = atributosScrollReveal(el.reveal, el.delay);
                    const srAttr = sr.cls ? ` class="${sr.cls}"${sr.attrs}` : '';
                    if (el.kind === 'text') {
                        const look = el.noBox
                            ? `background:transparent;border:none;padding:${Number(el.pad ?? 4)}px;`
                            : `background:${el.bg || '#271D3B'};border:2px solid ${el.borderColor || 'var(--accent)'};border-radius:${b.radius}px;padding:${Number(el.pad || 14)}px;`;
                        return `<div${srAttr} style="${pos}width:${Number(el.width || 280)}px;max-width:90%;${look}color:${el.color || '#f8fafc'};text-align:${el.align || 'left'};${sr.style}">${el.title ? `<strong style="display:block;font-size:${Math.round((el.fontSize || 16) * 1.2)}px;margin-bottom:0.35rem">${escHtml(el.title)}</strong>` : ''}<span style="font-size:${Number(el.fontSize || 16)}px;white-space:pre-line">${escHtml(el.text)}</span></div>`;
                    }
                    if (el.kind === 'button') {
                        const fs = Number(el.btnSize || 15);
                        return `<a${srAttr} href="${escHtml(el.href || '#')}" style="${pos}display:inline-block;background:${el.bg || proyecto.primary};color:${el.color || '#fff'};font-size:${fs}px;padding:${Math.round(fs * 0.62)}px ${Math.round(fs * 1.35)}px;border-radius:${b.radius}px;font-weight:700;text-decoration:none;white-space:nowrap;${sr.style}">${escHtml(el.label)}</a>`;
                    }
                    if (el.kind === 'image' && el.src) return `<img${srAttr} src="${escHtml(el.src)}" alt="" style="${pos}width:${Number(el.width || 220)}px;max-width:90%;border-radius:${b.radius}px;${sr.style}">`;
                    return '';
                }).join('');
                return `<section class="section ${anim}" style="position:relative;overflow:hidden;background:${b.customBg || proyecto.bg};min-height:${Number(b.minHeight || 340)}px;padding:${pad};max-width:${b.maxWidth}px">${capaImg}${capaFormasExp}${inner}</section>`;
            }
            if (b.type === 'navbar') {
                const logoExp = b.logoImage ? `<img src="${escHtml(b.logoImage)}" alt="${escHtml(b.brand || proyecto.siteName)}" style="height:${Number(b.logoHeight || 36)}px;width:auto;object-fit:contain;display:block">` : '';
                const brandExp = (b.brand || (!b.logoImage ? proyecto.siteName : '')) ? `<strong>${escHtml(b.brand || proyecto.siteName)}</strong>` : '';
                return `<nav class="site-nav ${anim}" data-automin="${b.autoMinimize ? '1' : '0'}" style="position:sticky;top:0;z-index:30;background:${b.customBg || '#090612'};color:${b.textColor || '#f8fafc'};padding:${b.paddingY}px 1.6rem;border-bottom:2px solid ${b.borderColor || 'var(--accent)'};display:flex;justify-content:space-between;align-items:center;gap:1rem;flex-wrap:wrap;transition:padding 0.25s ease"><div style="display:flex;align-items:center;gap:0.65rem">${logoExp}${brandExp}</div><div style="display:flex;align-items:center;gap:1.1rem;flex-wrap:wrap">${(b.links || []).map(l => `<a href="${escHtml(l.href)}" style="color:${b.mutedColor || 'var(--muted)'};text-decoration:none;font-weight:600">${escHtml(l.label)}</a>`).join('')}${b.ctaText ? `<a style="${estiloBotonBloque(b)}" href="${escHtml(b.ctaHref)}">${escHtml(b.ctaText)}</a>` : ''}</div></nav>`;
            }
            if (b.type === 'hero') return `<header class="hero ${anim}" style="position:relative;overflow:hidden;background:${b.customBg || proyecto.bg};color:${b.textColor || '#f8fafc'};padding:${pad}">${capaImg}<div style="position:relative;z-index:3;max-width:${b.maxWidth}px;margin:0 auto"><small style="color:${b.borderColor || 'var(--accent)'};font-weight:700;">${escHtml(proyecto.siteName)}</small><h1>${escHtml(b.title)}</h1><p style="color:${b.mutedColor || 'var(--muted)'}">${escHtml(b.subtitle)}</p><a class="btn" style="border-radius:${b.radius}px" href="${escHtml(b.ctaHref)}">${escHtml(b.ctaText)}</a></div></header>`;
            if (b.type === 'textbox') {
                const boxes = Array.isArray(b.boxes) && b.boxes.length ? b.boxes : [{ title: b.title || '', body: b.body || '', bg: b.customBg || '#271D3B', textColor: b.textColor || '#f8fafc', mutedColor: b.mutedColor || '#cbd5e1', borderColor: b.borderColor || proyecto.accent, offsetX: 0, offsetY: 0 }];
                return `<section class="section ${anim}" style="position:relative;padding:${pad};max-width:${b.maxWidth}px">${capaImg}<div style="position:relative;z-index:3;width:${b.boxWidth}%;margin:0 auto;display:grid;grid-template-columns:repeat(${boxes.length},minmax(0,1fr));gap:1rem;align-items:stretch">${boxes.map(cx => {
                    const sr = atributosScrollReveal(cx.reveal, cx.delay);
                    const srAttr = sr.cls ? ` class="${sr.cls}"${sr.attrs}` : '';
                    const look = cx.noBox ? 'background:transparent;border:none;padding:4px;' : `background:${cx.bg || '#271D3B'};border:2px solid ${cx.borderColor || 'var(--accent)'};border-radius:${b.radius}px;padding:${b.boxPadding}px;`;
                    return `<div${srAttr} style="transform:translate(${Number(cx.offsetX || 0)}px,${Number(cx.offsetY || 0)}px);${look}color:${cx.textColor || '#f8fafc'};text-align:${b.textAlign};${sr.style}">${cx.title ? `<h2 style="font-size:${Math.round(b.fontSize * 1.3)}px;margin-bottom:0.6rem">${escHtml(cx.title)}</h2>` : ''}<p style="font-size:${b.fontSize}px;color:${cx.mutedColor || 'var(--muted)'};white-space:pre-line">${escHtml(cx.body || '')}</p></div>`;
                }).join('')}</div></section>`;
            }
            if (b.type === 'features') return `<section class="section ${anim}" style="position:relative;overflow:hidden;padding:${pad};max-width:${b.maxWidth}px">${capaImg}<div style="position:relative;z-index:3"><h2 style="text-align:center">${escHtml(b.heading)}</h2><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(${b.cardSize}px,1fr))">${b.items.map(i => `<div class="card" style="border-radius:${b.radius}px">${i.image ? `<img src="${escHtml(i.image)}" alt="${escHtml(i.title)}">` : ''}<div class="card-pad"><h3>${escHtml(i.title)}</h3><p>${escHtml(i.desc)}</p></div></div>`).join('')}</div></div></section>`;
            if (b.type === 'catalog') return `<section id="catalogo" class="section ${anim}" style="position:relative;overflow:hidden;padding:${pad};max-width:${b.maxWidth}px">${capaImg}<div style="position:relative;z-index:3"><h2 style="text-align:center">${escHtml(b.heading)}</h2><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(${b.cardSize}px,1fr))">${b.items.map(i => `<div class="card" style="border-radius:${b.radius}px">${i.image ? `<img src="${escHtml(i.image)}" alt="${escHtml(i.title)}">` : ''}<div class="card-pad"><h3>${escHtml(i.title)}</h3><p>${escHtml(i.desc)}</p><div class="price">$${Number(i.price).toFixed(2)} MXN</div><button class="btn" style="border-radius:${b.radius}px" onclick="agregarAlCarrito('${escHtml(i.title)}', ${Number(i.price)})">Agregar al carrito</button></div></div>`).join('')}</div></div></section>`;
            if (b.type === 'gallery') return `<section class="section ${anim}" style="position:relative;overflow:hidden;padding:${pad};max-width:${b.maxWidth}px">${capaImg}<div style="position:relative;z-index:3"><h2 style="text-align:center">${escHtml(b.heading)}</h2><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(${b.cardSize}px,1fr))">${b.items.map(i => `<figure class="card" style="border-radius:${b.radius}px">${i.image ? `<img src="${escHtml(i.image)}" alt="${escHtml(i.title)}">` : ''}<figcaption class="card-pad"><strong>${escHtml(i.title)}</strong></figcaption></figure>`).join('')}</div></div></section>`;
            if (b.type === 'restaurant-pos') {
                return `<section class="section ${anim}" data-mod="restaurant-pos" data-config='${escHtml(JSON.stringify({ ivaPct: b.ivaPct, propinaPct: b.propinaPct, dishes: b.dishes }))}' style="padding:${pad};max-width:${b.maxWidth}px"><h2 style="text-align:center">${escHtml(b.heading)}</h2><div class="pos-root" style="margin-top:1.2rem"></div></section>`;
            }
            if (b.type === 'inventory-pos') {
                return `<section class="section ${anim}" data-mod="inventory-pos" data-config='${escHtml(JSON.stringify({ products: b.products }))}' style="padding:${pad};max-width:${b.maxWidth}px"><h2 style="text-align:center">${escHtml(b.heading)}</h2><div class="inv-root" style="margin-top:1.2rem"></div></section>`;
            }
            if (b.type === 'cta') return `<section id="contacto" class="cta-band ${anim}" style="position:relative;overflow:hidden;padding:${pad}">${capaImg}<div style="position:relative;z-index:3;max-width:${b.maxWidth}px;margin:0 auto"><h2>${escHtml(b.title)}</h2><p style="margin:0.5rem auto 1.2rem;max-width:560px">${escHtml(b.subtitle)}</p><a class="btn btn-accent" style="border-radius:${b.radius}px" href="${escHtml(b.buttonHref)}">${escHtml(b.buttonText)}</a></div></section>`;
            return `<footer class="${anim}" style="position:relative;overflow:hidden;padding:${pad}">${capaImg}<div style="position:relative;z-index:3">${escHtml(b.text)}</div></footer>`;
        }).join('\n  ');

        const cartBar = tieneCatalogo ? `<div class="cart-bar"><strong>${escHtml(proyecto.siteName)}</strong><span id="cart-info">Carrito: 0 productos ($0.00 MXN)</span></div>\n  ` : '';
        const themeBtn = proyecto.enableThemeToggle ? `\n  <button class="theme-fab" id="site-theme-btn" onclick="alternarTemaSitio()">Modo Claro</button>` : '';

        return {
            'index.html': `<!DOCTYPE html>\n<html lang="es">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>${escHtml(proyecto.siteName)}</title>\n  <link rel="stylesheet" href="./styles.css">\n</head>\n<body>\n  ${cartBar}${bodyHtml}${themeBtn}\n  <script src="./app.js"></script>\n</body>\n</html>\n`,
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
        const dataBytes = encoder.encode(contenido);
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

// Minimiza automáticamente la barra de navegación dentro del lienzo al hacer scroll
document.querySelector('.studio-canvas-area')?.addEventListener('scroll', function () {
    const compacto = this.scrollTop > 28;
    document.querySelectorAll('.st-nav-block[data-automin="1"]').forEach(nav => {
        nav.classList.toggle('is-compact', compacto);
    });
});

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
    if (e.target.closest('[data-st-prevent]')) {
        e.preventDefault();
    }
    const el = e.target.closest('[data-st-click]');
    if (!el) return;
    const act = el.dataset.stClick;
    const a = el.dataset.a;
    const b = el.dataset.b;

    if (act === 'viewport') cambiarViewport(a, el);
    else if (act === 'theme-studio') alternarTemaStudio();
    else if (act === 'open-export') abrirModalExportar();
    else if (act === 'close-export') cerrarModalExportar();
    else if (act === 'logout') cerrarSesionStudio();
    else if (act === 'download-zip') descargarProyectoZip();
    else if (act === 'load-tpl') cargarPlantilla(a, el);
    else if (act === 'add-block') agregarBloque(a);
    else if (act === 'preview-theme') cambiarTemaPreviewSitio(a);
    else if (act === 'select-stack') seleccionarStack(a, el);
    else if (act === 'select-block') seleccionarBloque(a);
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
    else if (act === 'del-shape') eliminarFormaBloque(Number(a));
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
    else if (act === 'apply-json') aplicarCambiosJsonVivo();
    else if (act === 'undo') deshacerCambio();
    else if (act === 'redo') rehacerCambio();
    else if (act === 'open-checkpoints') abrirModalCheckpoints();
    else if (act === 'test-scroll-reveal') iniciarObservadorScrollStudio(true);
    else if (act === 'close-checkpoints') cerrarModalCheckpoints();
    else if (act === 'save-checkpoint') guardarCheckpointLocal();
    else if (act === 'restore-cp') restaurarCheckpointLocal(a);
    else if (act === 'del-cp') eliminarCheckpointLocal(a);
});

// Atajos de teclado globales: Ctrl+Z (Deshacer) y Ctrl+Y / Ctrl+Shift+Z (Rehacer)
document.addEventListener('keydown', (e) => {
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
});

document.addEventListener('change', (e) => {
    const el = e.target.closest('[data-st-change]');
    if (!el) return;
    const act = el.dataset.stChange;
    const a = el.dataset.a;
    const b = el.dataset.b;

    if (act === 'global-bool') actualizarGlobal(a, el.checked);
    else if (act === 'scroll-style') actualizarScrollEstilo();
    else if (act === 'blk-anim') actualizarAnimacionBloque(el.value);
    else if (act === 'img-layer') actualizarCapaImagen(el.value);
    else if (act === 'blk-field') actualizarCampoBloque(a, el.value);
    else if (act === 'blk-bool') actualizarCampoBloque(a, el.checked);
    else if (act === 'shape-field') actualizarFormaBloque(Number(a), b, el.value);
    else if (act === 'upload-blk-img') subirImagenBloque(el);
    else if (act === 'upload-item-img') subirImagenItem(Number(a), el);
    else if (act === 'upload-free-img') subirImagenElementoLibre(Number(a), el);
    else if (act === 'upload-nav-logo') subirLogoNavbar(el);
    else if (act === 'free-bool') actualizarElementoLibre(Number(a), b, el.checked);
    else if (act === 'free-reveal') actualizarElementoLibre(Number(a), 'reveal', el.value);
    else if (act === 'box-bool') actualizarBoxTexto(Number(a), b, el.checked);
    else if (act === 'box-reveal') actualizarBoxTexto(Number(a), 'reveal', el.value);
    else if (act === 'blk-img-reveal') { actualizarCampoBloque('imgReveal', el.value); renderInspector(); }
});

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
    else if (act === 'resize-card-img') iniciarResizeImagenCard(e, a, Number(b));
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
