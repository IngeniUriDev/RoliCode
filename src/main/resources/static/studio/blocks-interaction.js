// Módulo 2: Plantillas Base, Tipografías, Iconos SVG, Creación de Bloques y Drag/Resize/Rotate 60FPS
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
    actualizarUiTemaGlobal();
}

function hexAHslStudio(hex) {
    let h = String(hex || '#171026').replace('#', '').trim();
    if (h.length === 3) h = h.split('').map(c => c + c).join('');
    if (!/^[0-9a-fA-F]{6}$/.test(h)) h = '171026';
    const r = parseInt(h.slice(0, 2), 16) / 255;
    const g = parseInt(h.slice(2, 4), 16) / 255;
    const b = parseInt(h.slice(4, 6), 16) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let hue = 0, sat = 0;
    const lig = (max + min) / 2;
    if (max !== min) {
        const d = max - min;
        sat = lig > 0.5 ? d / (2 - max - min) : d / (max + min);
        if (max === r) hue = ((g - b) / d + (g < b ? 6 : 0)) * 60;
        else if (max === g) hue = ((b - r) / d + 2) * 60;
        else hue = ((r - g) / d + 4) * 60;
    }
    return { h: Math.round(hue), s: Math.round(sat * 100), l: Math.round(lig * 100) };
}

function hslAHexStudio(h, s, l) {
    const H = ((h % 360) + 360) % 360;
    const S = Math.max(0, Math.min(100, s)) / 100;
    const L = Math.max(0, Math.min(100, l)) / 100;
    const c = (1 - Math.abs(2 * L - 1)) * S;
    const x = c * (1 - Math.abs(((H / 60) % 2) - 1));
    const m = L - c / 2;
    let r = 0, g = 0, b = 0;
    if (H < 60) { r = c; g = x; }
    else if (H < 120) { r = x; g = c; }
    else if (H < 180) { g = c; b = x; }
    else if (H < 240) { g = x; b = c; }
    else if (H < 300) { r = x; b = c; }
    else { r = c; b = x; }
    const toHex = v => Math.round((v + m) * 255).toString(16).padStart(2, '0');
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function generarPaletasSugeridas(primary, accent, bg) {
    const p = hexAHslStudio(primary || '#3C00B9');
    const a = hexAHslStudio(accent || '#96BA00');
    const b = hexAHslStudio(bg || '#171026');
    const baseHue = b.s > 8 ? b.h : p.h;
    const invLightBgL = Math.max(90, Math.min(97, 100 - Math.min(b.l, 18)));
    const invDarkBgL = Math.max(7, Math.min(16, b.l > 50 ? 100 - b.l : Math.max(8, b.l)));

    return [
        {
            id: 'suave',
            nombre: 'Suave',
            desc: 'Redistribuye tu color principal en tonos suaves para fondo y alto contraste en texto.',
            darkBg: hslAHexStudio(baseHue, Math.min(42, Math.max(18, b.s)), Math.max(9, Math.min(15, invDarkBgL))),
            lightBg: hslAHexStudio(baseHue, Math.min(26, Math.max(10, Math.round(p.s * 0.35))), 96),
            lightCard: '#ffffff',
            lightText: hslAHexStudio(baseHue, Math.min(38, Math.max(18, b.s)), 14),
            accent: accent || '#96BA00'
        },
        {
            id: 'editorial',
            nombre: 'Contraste',
            desc: 'Superficies muy limpias y texto profundo para máxima legibilidad en ambos modos.',
            darkBg: hslAHexStudio(baseHue, Math.min(28, Math.max(10, Math.round(b.s * 0.6))), 7),
            lightBg: hslAHexStudio(baseHue, 12, 98),
            lightCard: '#ffffff',
            lightText: hslAHexStudio(baseHue, 24, 10),
            accent: hslAHexStudio(a.h, Math.min(92, Math.max(55, a.s)), Math.max(34, Math.min(48, a.l)))
        },
        {
            id: 'invertida',
            nombre: 'Tinte Vivo',
            desc: 'Invierte la luminosidad de tu paleta actual conservando el matiz exacto de tu marca.',
            darkBg: hslAHexStudio(p.h, Math.min(48, Math.max(22, Math.round(p.s * 0.55))), 12),
            lightBg: hslAHexStudio(p.h, Math.min(34, Math.max(16, Math.round(p.s * 0.45))), invLightBgL),
            lightCard: hslAHexStudio(p.h, Math.min(18, Math.max(6, Math.round(p.s * 0.2))), 99),
            lightText: hslAHexStudio(p.h, Math.min(50, Math.max(24, Math.round(p.s * 0.6))), 16),
            accent: primary || '#3C00B9'
        }
    ];
}

function renderSugerenciasPaletaTema() {
    const cont = document.getElementById('theme-palette-suggestions');
    if (!cont || !proyecto) return;
    const paletas = generarPaletasSugeridas(proyecto.primary, proyecto.accent, proyecto.bg);
    const esClaro = previewSiteTheme === 'light';
    cont.innerHTML = paletas.map(pal => {
        const swatches = esClaro
            ? [pal.lightBg, pal.lightCard, pal.lightText, pal.accent]
            : [pal.darkBg, proyecto.primary, proyecto.accent, '#f5f3fa'];
        const dots = swatches.map(c => `<span class="theme-swatch-dot" style="background:${c};"></span>`).join('');
        return `<button type="button" class="theme-palette-chip" data-st-click="apply-theme-palette" data-a="${pal.id}" data-help="${escHtml(pal.desc)}"><span class="theme-swatch-row">${dots}</span><span class="theme-chip-name">${pal.nombre}</span></button>`;
    }).join('');
}

function aplicarPaletaSugerida(presetId) {
    if (!proyecto) return;
    const paletas = generarPaletasSugeridas(proyecto.primary, proyecto.accent, proyecto.bg);
    const pal = paletas.find(x => x.id === presetId);
    if (!pal) return;
    liveCodeContext = 'global';
    if (previewSiteTheme === 'light') {
        proyecto.lightBg = pal.lightBg;
        proyecto.lightCard = pal.lightCard;
        proyecto.lightText = pal.lightText;
    } else {
        proyecto.bg = pal.darkBg;
        proyecto.lightBg = pal.lightBg;
        proyecto.lightCard = pal.lightCard;
        proyecto.lightText = pal.lightText;
    }
    sincronizarControlesGlobales();
    renderCanvas();
    guardarEnHistorial('Paleta sugerida: ' + pal.nombre);
}

function actualizarUiTemaGlobal() {
    const esClaro = previewSiteTheme === 'light';
    const bDark = document.getElementById('btn-prev-dark');
    const bLight = document.getElementById('btn-prev-light');
    const pDark = document.getElementById('theme-panel-dark');
    const pLight = document.getElementById('theme-panel-light');
    const badge = document.getElementById('theme-active-badge');
    if (bDark) bDark.classList.toggle('is-active', !esClaro);
    if (bLight) bLight.classList.toggle('is-active', esClaro);
    if (pDark) pDark.classList.toggle('hidden', esClaro);
    if (pLight) pLight.classList.toggle('hidden', !esClaro);
    if (badge) badge.textContent = esClaro ? 'Editando Modo Claro' : 'Editando Modo Oscuro';
    renderSugerenciasPaletaTema();
}

function cambiarTemaPreviewSitio(modo) {
    previewSiteTheme = modo;
    liveCodeContext = 'global';
    actualizarUiTemaGlobal();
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
    if (campo === 'primary' || campo === 'accent' || campo === 'bg') {
        renderSugerenciasPaletaTema();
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
    } else if (tipo.startsWith('gallery-')) {
        const estilo = tipo.replace('gallery-', '') || 'collections';
        nuevo = crearBloqueGaleriaPredefinida(estilo);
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
    const contenedor = imgEl.closest('.st-fluid-stage') || imgEl.closest('.canvas-block');
    const rect = contenedor.getBoundingClientRect();
    const startClientX = evento.clientX;
    const startClientY = evento.clientY;
    const startX = Number(leerPropVp(b, 'imgX', 50));
    const startY = Number(leerPropVp(b, 'imgY', 50));

    function onMove(ev) {
        const dxPct = ((ev.clientX - startClientX) / Math.max(rect.width, 1)) * 100;
        const dyPct = ((ev.clientY - startClientY) / Math.max(rect.height, 1)) * 100;
        const nx = Math.max(-40, Math.min(160, Math.round(startX + dxPct)));
        const ny = Math.max(-40, Math.min(160, Math.round(startY + dyPct)));
        escribirPropVp(b, 'imgX', nx);
        escribirPropVp(b, 'imgY', ny);

        if (b.imgLayer === 'background') {
            imgEl.style.objectPosition = `${nx}% ${ny}%`;
        } else {
            imgEl.style.left = `${nx}%`;
            imgEl.style.top = `${ny}%`;
        }

        const sx = document.getElementById('range-imgX');
        const sy = document.getElementById('range-imgY');
        const lx = document.getElementById('val-imgX');
        const ly = document.getElementById('val-imgY');
        if (sx) sx.value = nx;
        if (sy) sy.value = ny;
        if (lx) lx.textContent = `${nx}%`;
        if (ly) ly.textContent = `${ny}%`;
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
    const stage = domEl.closest('.st-fluid-stage') || domEl.closest('section');
    const rect = stage.getBoundingClientRect();
    const item = b.elements[elemIdx];
    const startClientX = evento.clientX;
    const startClientY = evento.clientY;
    const startX = Number(leerPropVp(item, 'x', 50));
    const startY = Number(leerPropVp(item, 'y', 50));

    function onMove(ev) {
        const nx = Math.max(-40, Math.min(180, Math.round(startX + ((ev.clientX - startClientX) / Math.max(rect.width, 1)) * 100)));
        const ny = Math.max(-40, Math.min(180, Math.round(startY + ((ev.clientY - startClientY) / Math.max(rect.height, 1)) * 100)));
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
    const stage = domEl.closest('.st-fluid-stage') || domEl.closest('.canvas-block');
    const rect = stage.getBoundingClientRect();
    const sh = b.shapes[shapeIdx];
    const startClientX = evento.clientX;
    const startClientY = evento.clientY;
    const startX = Number(leerPropVp(sh, 'x', 50));
    const startY = Number(leerPropVp(sh, 'y', 50));

    function onMove(ev) {
        const nx = Math.max(-60, Math.min(240, Math.round(startX + ((ev.clientX - startClientX) / Math.max(rect.width, 1)) * 100)));
        const ny = Math.max(-60, Math.min(240, Math.round(startY + ((ev.clientY - startClientY) / Math.max(rect.height, 1)) * 100)));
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
            const nw = Math.max(12, Math.min(2400, Math.round(startW + dx)));
            escribirPropVp(sh, 'w', nw);
            domEl.style.width = `${nw}px`;
        }
        if (modo === 's' || modo === 'se') {
            const nh = Math.max(4, Math.min(2400, Math.round(startH + dy)));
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
    const stage = wrapEl.closest('.st-fluid-stage') || wrapEl.closest('.canvas-block');
    const stageW = Math.max(stage.getBoundingClientRect().width, 1);
    const startX = evento.clientX;
    const startScale = Number(leerPropVp(b, 'imgScale', 40));

    function onMove(ev) {
        const deltaPct = ((ev.clientX - startX) / stageW) * 140;
        const ns = Math.max(10, Math.min(180, Math.round(startScale + deltaPct)));
        escribirPropVp(b, 'imgScale', ns);
        wrapEl.style.width = `${ns}%`;
        const lbl = document.getElementById('val-imgScale');
        if (lbl) lbl.textContent = `${ns}%`;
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

    document.querySelectorAll('.vp-btn[data-st-click="viewport"]').forEach(b => b.classList.remove('active'));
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

function filtrarGaleriaShowcaseVivo(blockId, categoria) {
    const b = proyecto?.blocks.find(x => x.id === blockId);
    if (!b || b.type !== 'gallery-showcase') return;
    b.activeFilter = categoria || 'all';
    b.timedIdx = 0;
    renderCanvas();
}

function activarTarjetaTimedVivo(blockId, idx) {
    const b = proyecto?.blocks.find(x => x.id === blockId);
    if (!b || b.type !== 'gallery-showcase') return;
    b.timedIdx = Math.max(0, Number(idx || 0));
    renderCanvas();
}

function moverTarjetaTimedVivo(blockId, delta) {
    const b = proyecto?.blocks.find(x => x.id === blockId);
    if (!b || !b.items?.length) return;
    const n = b.items.length;
    b.timedIdx = ((Number(b.timedIdx || 0) + Number(delta || 1)) % n + n) % n;
    renderCanvas();
}

function intercambiarMiniaturaGaleriaVivo(blockId, itemIdx, thumbIdx) {
    const b = proyecto?.blocks.find(x => x.id === blockId);
    if (!b || !b.items?.[itemIdx]) return;
    const it = b.items[itemIdx];
    if (!Array.isArray(it.thumbs) || !it.thumbs[thumbIdx]) return;
    const prevMain = it.image || '';
    it.image = it.thumbs[thumbIdx];
    it.thumbs[thumbIdx] = prevMain;
    renderCanvas();
    if (bloqueSeleccionadoId === blockId) renderInspector();
}

function subirMiniaturaGaleria(itemIdx, thumbIdx, inputEl) {
    const file = inputEl?.files?.[0];
    const b = obtenerBloqueActual();
    if (!file || !b || !b.items?.[itemIdx]) return;
    comprimirImagenADataUrl(file, (dataUrl) => {
        const ref = registrarMediaEnProyecto(dataUrl, file.name || `thumb-${itemIdx}-${thumbIdx}.webp`);
        if (!Array.isArray(b.items[itemIdx].thumbs)) b.items[itemIdx].thumbs = ['', '', ''];
        b.items[itemIdx].thumbs[thumbIdx] = ref;
        renderCanvas();
        renderInspector();
        if (inputEl) inputEl.value = '';
    });
}

let estadoLightboxStudio = null; // { blockId, items: [...], pos: 0, layout: 'none'|'bottom'|'side' }

function abrirLightboxGaleria(blockId, itemIdx) {
    const b = proyecto?.blocks.find(x => x.id === blockId);
    if (!b || !Array.isArray(b.items) || !b.items[itemIdx]) return;
    const layout = b.lightboxLayout || 'bottom';
    const items = b.items.map((it, i) => ({ it, i })).filter(x => x.it.image);
    if (!items.length) return;
    let pos = items.findIndex(x => x.i === itemIdx);
    if (pos < 0) pos = 0;
    estadoLightboxStudio = { blockId, items, pos, layout };
    renderLightboxStudio();
}

function renderLightboxStudio() {
    const modal = document.getElementById('studio-lightbox-modal');
    if (!modal || !estadoLightboxStudio) return;
    const { items, pos, layout } = estadoLightboxStudio;
    const cur = items[pos]?.it;
    if (!cur) return;

    const dialog = document.getElementById('st-lb-dialog');
    const imgEl = document.getElementById('st-lb-img');
    const infoEl = document.getElementById('st-lb-info');
    const catEl = document.getElementById('st-lb-cat');
    const titEl = document.getElementById('st-lb-title');
    const priceEl = document.getElementById('st-lb-price');
    const descEl = document.getElementById('st-lb-desc');
    const counterEl = document.getElementById('st-lb-counter');

    const textoExtra = String(cur.lightboxInfo ?? cur.desc ?? '').trim();
    const tieneInfo = layout !== 'none' && Boolean(cur.title || textoExtra || cur.price || cur.category);

    dialog.classList.remove('is-blank', 'is-bottom', 'is-side');
    dialog.classList.add(!tieneInfo ? 'is-blank' : (layout === 'side' ? 'is-side' : 'is-bottom'));

    imgEl.src = resolverMediaUrl(cur.image);
    imgEl.alt = cur.title || 'Imagen ampliada';

    if (tieneInfo) {
        infoEl.classList.remove('hidden');
        catEl.textContent = cur.category || '';
        catEl.classList.toggle('hidden', !cur.category);
        titEl.textContent = cur.title || '';
        titEl.classList.toggle('hidden', !cur.title);
        priceEl.textContent = cur.price || '';
        priceEl.classList.toggle('hidden', !cur.price);
        descEl.textContent = textoExtra;
        descEl.classList.toggle('hidden', !textoExtra);
    } else {
        infoEl.classList.add('hidden');
    }

    if (counterEl) {
        counterEl.textContent = items.length > 1 ? `${pos + 1} / ${items.length}` : '';
    }
    modal.querySelectorAll('.st-lb-nav').forEach(btn => btn.classList.toggle('hidden', items.length <= 1));
    modal.classList.remove('hidden');
}

function navegarLightboxGaleria(delta) {
    if (!estadoLightboxStudio || !estadoLightboxStudio.items.length) return;
    const n = estadoLightboxStudio.items.length;
    estadoLightboxStudio.pos = (estadoLightboxStudio.pos + delta + n) % n;
    renderLightboxStudio();
}

function cerrarLightboxGaleria() {
    estadoLightboxStudio = null;
    document.getElementById('studio-lightbox-modal')?.classList.add('hidden');
}

