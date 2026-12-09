// =========================================================================
// ROLICODE STUDIO — MOTOR VISUAL + RESIZE + IMÁGENES + ANIMACIONES + .ZIP
// =========================================================================

let proyecto = null;
let bloqueSeleccionadoId = null;
let stackSeleccionado = 'html';
let contadorId = 1;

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
        imgOpacity: 100       // 15 - 100 (%)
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
    return b;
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
        const res = await fetch('/api/portafolio/studio/auth', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ clave })
        });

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
    if (tipo === 'hero') {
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
    proyecto.blocks.push(nuevo);
    bloqueSeleccionadoId = nuevo.id;
    renderCanvas();
    renderInspector();
}

function seleccionarBloque(id) {
    bloqueSeleccionadoId = id;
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

// Arrastrar la manija verde inferior para cambiar el alto del bloque visualmente
function iniciarResizeBloque(evento, id) {
    evento.stopPropagation();
    evento.preventDefault();
    const b = proyecto?.blocks.find(x => x.id === id);
    if (!b) return;
    bloqueSeleccionadoId = id;

    const startY = evento.clientY;
    const startPad = Number(b.paddingY || 46);

    function onMove(ev) {
        const delta = Math.round((ev.clientY - startY) * 0.6);
        b.paddingY = Math.max(16, Math.min(140, startPad + delta));
        renderCanvas();
        const slider = document.getElementById('range-paddingY');
        const label = document.getElementById('val-paddingY');
        if (slider) slider.value = b.paddingY;
        if (label) label.textContent = `${b.paddingY}px`;
    }

    function onUp() {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
    }

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
}

// Arrastrar la imagen del contenedor libremente con el mouse para cambiar su posición X / Y
function iniciarDragImagenBloque(evento, id) {
    evento.stopPropagation();
    evento.preventDefault();
    const b = proyecto?.blocks.find(x => x.id === id);
    if (!b || !b.image) return;
    bloqueSeleccionadoId = id;

    const contenedor = evento.currentTarget.closest('.canvas-block');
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
        renderCanvas();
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
    const dragAttr = esPreview ? ` class="studio-free-img" title="Arrastra para mover la imagen" onmousedown="iniciarDragImagenBloque(event, '${b.id}')"` : '';

    if (b.imgLayer === 'background') {
        return `<img src="${escHtml(b.image)}" alt=""${dragAttr} style="position:absolute; inset:0; width:100%; height:100%; object-fit:cover; object-position:${b.imgX}% ${b.imgY}%; opacity:${op}; z-index:0; pointer-events:${esPreview ? 'auto' : 'none'};">`;
    }

    const zIndex = b.imgLayer === 'behind' ? 1 : 6;
    const rad = `${b.radius}px`;
    return `<img src="${escHtml(b.image)}" alt=""${dragAttr} style="position:absolute; left:${b.imgX}%; top:${b.imgY}%; transform:translate(-50%, -50%); width:${b.imgScale}%; max-height:90%; object-fit:contain; border-radius:${rad}; opacity:${op}; z-index:${zIndex};">`;
}

function renderBloqueHTML(b) {
    asegurarEstilos(b);
    const { primary, accent, bg, siteName } = proyecto;
    const animClass = claseAnimacion(b.animation);
    const pad = `${b.paddingY}px 2rem`;
    const mw = `${b.maxWidth}px`;
    const rad = `${b.radius}px`;
    const csize = `${b.cardSize}px`;
    const capaImg = renderCapaImagenBloque(b, true);

    if (b.type === 'hero') {
        return `
            <section class="${animClass}" style="position:relative; overflow:hidden; background:${bg}; color:#f8fafc; padding:${pad}; text-align:center; border-bottom:3px solid ${accent};">
                ${capaImg}
                <div style="position:relative; z-index:3; max-width:${mw}; margin:0 auto;">
                    <div style="font-size:0.8rem; font-weight:700; letter-spacing:1.5px; text-transform:uppercase; color:${accent}; margin-bottom:0.7rem;">
                        ${escHtml(siteName)}
                    </div>
                    <h1 style="font-size:2.1rem; line-height:1.18; max-width:680px; margin:0 auto 0.9rem;">${escHtml(b.title)}</h1>
                    <p style="font-size:1rem; color:#cbd5e1; max-width:580px; margin:0 auto 1.5rem; line-height:1.6;">${escHtml(b.subtitle)}</p>
                    <a href="${escHtml(b.ctaHref)}" onclick="event.preventDefault()" style="display:inline-block; background:${primary}; color:#ffffff; padding:0.8rem 1.5rem; border-radius:${rad}; font-weight:700; text-decoration:none;">
                        ${escHtml(b.ctaText)}
                    </a>
                </div>
            </section>
        `;
    }

    if (b.type === 'features') {
        const cards = (b.items || []).map(it => `
            <div style="background:#1e293b; border:1px solid rgba(255,255,255,0.12); border-top:3px solid ${accent}; border-radius:${rad}; overflow:hidden; text-align:left;">
                ${it.image ? `<img src="${escHtml(it.image)}" alt="${escHtml(it.title)}" style="width:100%; height:145px; object-fit:cover; display:block;">` : ''}
                <div style="padding:1.2rem;">
                    <h3 style="color:#ffffff; font-size:1.05rem; margin-bottom:0.45rem;">${escHtml(it.title)}</h3>
                    <p style="color:#cbd5e1; font-size:0.88rem; line-height:1.5; margin:0;">${escHtml(it.desc)}</p>
                </div>
            </div>
        `).join('');
        return `
            <section class="${animClass}" style="position:relative; overflow:hidden; background:${bg}; color:#f8fafc; padding:${pad};">
                ${capaImg}
                <div style="position:relative; z-index:3; max-width:${mw}; margin:0 auto;">
                    <h2 style="text-align:center; font-size:1.55rem; margin-bottom:1.5rem;">${escHtml(b.heading)}</h2>
                    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(${csize}, 1fr)); gap:1rem;">
                        ${cards}
                    </div>
                </div>
            </section>
        `;
    }

    if (b.type === 'catalog') {
        const cards = (b.items || []).map(it => `
            <div style="background:#1e293b; border:1px solid rgba(255,255,255,0.12); border-radius:${rad}; overflow:hidden; display:flex; flex-direction:column;">
                ${it.image ? `<img src="${escHtml(it.image)}" alt="${escHtml(it.title)}" style="width:100%; height:160px; object-fit:cover; display:block;">` : ''}
                <div style="padding:1.2rem; display:flex; flex-direction:column; gap:0.5rem; flex:1;">
                    <h3 style="color:#ffffff; font-size:1.05rem; margin:0;">${escHtml(it.title)}</h3>
                    <p style="color:#cbd5e1; font-size:0.86rem; margin:0; flex:1;">${escHtml(it.desc)}</p>
                    <div style="font-size:1.2rem; font-weight:800; color:${accent};">$${Number(it.price || 0).toFixed(2)} MXN</div>
                    <button type="button" style="background:${primary}; color:#fff; border:none; padding:0.55rem 0.9rem; border-radius:${rad}; font-weight:700; cursor:pointer;">Agregar al carrito</button>
                </div>
            </div>
        `).join('');
        return `
            <section id="catalogo" class="${animClass}" style="position:relative; overflow:hidden; background:${bg}; color:#f8fafc; padding:${pad};">
                ${capaImg}
                <div style="position:relative; z-index:3; max-width:${mw}; margin:0 auto;">
                    <h2 style="text-align:center; font-size:1.55rem; margin-bottom:1.5rem;">${escHtml(b.heading)}</h2>
                    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(${csize}, 1fr)); gap:1rem;">
                        ${cards}
                    </div>
                </div>
            </section>
        `;
    }

    if (b.type === 'gallery') {
        const photos = (b.items || []).map(it => `
            <figure style="background:#1e293b; border:1px solid rgba(255,255,255,0.12); border-radius:${rad}; overflow:hidden; margin:0;">
                ${it.image
                    ? `<img src="${escHtml(it.image)}" alt="${escHtml(it.title)}" style="width:100%; height:190px; object-fit:cover; display:block;">`
                    : `<div style="height:190px; display:flex; align-items:center; justify-content:center; color:#94a3b8; font-size:0.82rem;">Sube o pega una imagen (Ctrl+V)</div>`
                }
                <figcaption style="padding:0.65rem 0.85rem; font-size:0.85rem; color:#f8fafc; font-weight:600;">${escHtml(it.title)}</figcaption>
            </figure>
        `).join('');
        return `
            <section class="${animClass}" style="position:relative; overflow:hidden; background:${bg}; color:#f8fafc; padding:${pad};">
                ${capaImg}
                <div style="position:relative; z-index:3; max-width:${mw}; margin:0 auto;">
                    <h2 style="text-align:center; font-size:1.55rem; margin-bottom:1.5rem;">${escHtml(b.heading)}</h2>
                    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(${csize}, 1fr)); gap:1rem;">
                        ${photos}
                    </div>
                </div>
            </section>
        `;
    }

    if (b.type === 'cta') {
        return `
            <section id="contacto" class="${animClass}" style="position:relative; overflow:hidden; background:${primary}; color:#ffffff; padding:${pad}; text-align:center;">
                ${capaImg}
                <div style="position:relative; z-index:3; max-width:${mw}; margin:0 auto;">
                    <h2 style="font-size:1.55rem; margin-bottom:0.5rem;">${escHtml(b.title)}</h2>
                    <p style="font-size:0.95rem; opacity:0.92; max-width:560px; margin:0 auto 1.25rem;">${escHtml(b.subtitle)}</p>
                    <a href="${escHtml(b.buttonHref)}" onclick="event.preventDefault()" style="display:inline-block; background:${accent}; color:#130e20; padding:0.75rem 1.45rem; border-radius:${rad}; font-weight:800; text-decoration:none;">
                        ${escHtml(b.buttonText)}
                    </a>
                </div>
            </section>
        `;
    }

    return `
        <footer class="${animClass}" style="position:relative; overflow:hidden; background:#090612; color:#94a3b8; text-align:center; padding:${pad}; font-size:0.84rem;">
            ${capaImg}
            <div style="position:relative; z-index:3;">${escHtml(b.text)}</div>
        </footer>
    `;
}

function renderCanvas() {
    const frame = document.getElementById('preview-frame');
    if (!frame || !proyecto) return;

    if (proyecto.blocks.length === 0) {
        frame.innerHTML = `<div style="padding:3rem; text-align:center; background:#130e20; color:#a99ec2;">Agrega un bloque desde el panel izquierdo para comenzar a diseñar.</div>`;
        return;
    }

    frame.innerHTML = proyecto.blocks.map(b => `
        <div class="canvas-block ${b.id === bloqueSeleccionadoId ? 'selected' : ''}" onclick="seleccionarBloque('${b.id}')">
            <div class="block-toolbar">
                <button type="button" class="tb-mini" title="Subir" onclick="moverBloque('${b.id}', -1, event)">↑</button>
                <button type="button" class="tb-mini" title="Bajar" onclick="moverBloque('${b.id}', 1, event)">↓</button>
                <button type="button" class="tb-mini del" title="Eliminar" onclick="eliminarBloque('${b.id}', event)">Eliminar</button>
            </div>
            ${renderBloqueHTML(b)}
            <div class="resize-handle" title="Arrastra arriba o abajo para cambiar el alto" onmousedown="iniciarResizeBloque(event, '${b.id}')"></div>
        </div>
    `).join('');
}

function repetirAnimacionBloque() {
    renderCanvas();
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
    renderCanvas();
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
                    <input type="range" id="range-paddingY" min="16" max="140" value="${b.paddingY}" oninput="actualizarEstiloNum('paddingY', this.value)">
                    <span class="range-val" id="val-paddingY">${b.paddingY}px</span>
                </div>
            </div>
            <div class="field-group">
                <label>Ancho Máximo del Contenido</label>
                <div class="range-row">
                    <input type="range" min="520" max="1200" step="20" value="${b.maxWidth}" oninput="actualizarEstiloNum('maxWidth', this.value)">
                    <span class="range-val" id="val-maxWidth">${b.maxWidth}px</span>
                </div>
            </div>
            ${usaCuadros ? `
            <div class="field-group">
                <label>Tamaño de cada Cuadro / Tarjeta</label>
                <div class="range-row">
                    <input type="range" min="160" max="360" step="10" value="${b.cardSize}" oninput="actualizarEstiloNum('cardSize', this.value)">
                    <span class="range-val" id="val-cardSize">${b.cardSize}px</span>
                </div>
            </div>` : ''}
            <div class="field-group" style="margin-bottom:0;">
                <label>Esquinas Redondeadas</label>
                <div class="range-row">
                    <input type="range" min="0" max="24" value="${b.radius}" oninput="actualizarEstiloNum('radius', this.value)">
                    <span class="range-val" id="val-radius">${b.radius}px</span>
                </div>
            </div>
        </div>

        <div class="item-editor-box" style="margin-bottom:0.9rem;">
            <strong style="display:block; font-size:0.78rem; color:var(--st-lime); margin-bottom:0.45rem;">Animación del Bloque (Librería Integrada)</strong>
            <div class="field-group" style="margin-bottom:0.45rem;">
                <select onchange="actualizarAnimacionBloque(this.value)">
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
            <button type="button" class="st-btn st-btn-outline" style="width:100%; justify-content:center; padding:0.35rem;" onclick="repetirAnimacionBloque()">
                Probar Animación
            </button>
        </div>

        <div class="item-editor-box" style="margin-bottom:0.9rem;">
            <strong style="display:block; font-size:0.78rem; color:var(--st-lime); margin-bottom:0.45rem;">Imagen del Contenedor (Capa, Posición y Tamaño)</strong>
            <div class="img-upload-box" style="margin-bottom:0.55rem;">
                ${b.image ? `<img src="${escHtml(b.image)}" alt="Vista previa">` : '<small style="color:var(--st-muted);display:block;margin-bottom:0.45rem;">Sube una imagen o pégala con Ctrl+V</small>'}
                <div class="img-upload-actions">
                    <label class="st-btn st-btn-outline" style="padding:0.28rem 0.65rem; font-size:0.74rem; margin:0; cursor:pointer;">
                        Elegir Imagen
                        <input type="file" accept="image/*" style="display:none;" onchange="subirImagenBloque(this)">
                    </label>
                    ${b.image ? `<button type="button" class="st-btn st-btn-danger" style="padding:0.28rem 0.6rem; font-size:0.74rem;" onclick="quitarImagenBloque()">Quitar</button>` : ''}
                </div>
            </div>
            ${b.image ? `
            <div class="field-group">
                <label>Ubicación de Capa</label>
                <select onchange="actualizarCapaImagen(this.value)">
                    <option value="front" ${b.imgLayer === 'front' ? 'selected' : ''}>Al frente (encima del contenido)</option>
                    <option value="behind" ${b.imgLayer === 'behind' ? 'selected' : ''}>Detrás del texto (posición libre)</option>
                    <option value="background" ${b.imgLayer === 'background' ? 'selected' : ''}>De fondo completo (rellena el bloque)</option>
                </select>
            </div>
            <div class="field-group">
                <label>Posición Horizontal X (o arrastra la foto)</label>
                <div class="range-row">
                    <input type="range" id="range-imgX" min="0" max="100" value="${b.imgX}" oninput="actualizarEstiloNum('imgX', this.value, '%')">
                    <span class="range-val" id="val-imgX">${b.imgX}%</span>
                </div>
            </div>
            <div class="field-group">
                <label>Posición Vertical Y</label>
                <div class="range-row">
                    <input type="range" id="range-imgY" min="0" max="100" value="${b.imgY}" oninput="actualizarEstiloNum('imgY', this.value, '%')">
                    <span class="range-val" id="val-imgY">${b.imgY}%</span>
                </div>
            </div>
            ${b.imgLayer !== 'background' ? `
            <div class="field-group">
                <label>Tamaño de la Imagen</label>
                <div class="range-row">
                    <input type="range" min="15" max="100" value="${b.imgScale}" oninput="actualizarEstiloNum('imgScale', this.value, '%')">
                    <span class="range-val" id="val-imgScale">${b.imgScale}%</span>
                </div>
            </div>` : ''}
            <div class="field-group" style="margin-bottom:0;">
                <label>Opacidad / Transparencia</label>
                <div class="range-row">
                    <input type="range" min="15" max="100" value="${b.imgOpacity}" oninput="actualizarEstiloNum('imgOpacity', this.value, '%')">
                    <span class="range-val" id="val-imgOpacity">${b.imgOpacity}%</span>
                </div>
            </div>` : ''}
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

    const controlesBase = renderControlesTamanoYAnimacion(b);

    if (b.type === 'hero') {
        cont.innerHTML = controlesBase + `
            <div class="field-group"><label>Título Principal</label><input type="text" value="${escHtml(b.title)}" oninput="actualizarCampoBloque('title', this.value)"></div>
            <div class="field-group"><label>Subtítulo</label><textarea rows="3" oninput="actualizarCampoBloque('subtitle', this.value)">${escHtml(b.subtitle)}</textarea></div>
            <div class="field-group"><label>Texto del Botón</label><input type="text" value="${escHtml(b.ctaText)}" oninput="actualizarCampoBloque('ctaText', this.value)"></div>
            <div class="field-group"><label>Enlace del Botón</label><input type="text" value="${escHtml(b.ctaHref)}" oninput="actualizarCampoBloque('ctaHref', this.value)"></div>
        `;
    } else if (b.type === 'features' || b.type === 'catalog' || b.type === 'gallery') {
        const esCat = b.type === 'catalog';
        const esGal = b.type === 'gallery';
        const itemsHtml = (b.items || []).map((it, i) => `
            <div class="item-editor-box">
                <div class="field-group"><label>${esCat ? 'Producto' : esGal ? 'Foto' : 'Tarjeta'} #${i + 1}</label><input type="text" value="${escHtml(it.title)}" oninput="actualizarItemBloque(${i}, 'title', this.value)"></div>
                ${!esGal ? `<div class="field-group"><label>Descripción</label><input type="text" value="${escHtml(it.desc || '')}" oninput="actualizarItemBloque(${i}, 'desc', this.value)"></div>` : ''}
                ${esCat ? `<div class="field-group"><label>Precio ($ MXN)</label><input type="number" step="0.01" value="${Number(it.price || 0)}" oninput="actualizarItemBloque(${i}, 'price', this.value)"></div>` : ''}
                <div class="field-group">
                    <label>Imagen (galería o Ctrl+V)</label>
                    <div class="img-upload-box">
                        ${it.image ? `<img src="${escHtml(it.image)}" alt="Foto">` : '<small style="color:var(--st-muted);display:block;margin-bottom:0.4rem;">Sin foto</small>'}
                        <div class="img-upload-actions">
                            <label class="st-btn st-btn-outline" style="padding:0.26rem 0.58rem; font-size:0.72rem; margin:0; cursor:pointer;">
                                Subir Foto
                                <input type="file" accept="image/*" style="display:none;" onchange="subirImagenItem(${i}, this)">
                            </label>
                            ${it.image ? `<button type="button" class="st-btn st-btn-danger" style="padding:0.26rem 0.55rem; font-size:0.72rem;" onclick="quitarImagenItem(${i})">Quitar</button>` : ''}
                        </div>
                    </div>
                </div>
                <button type="button" class="st-btn st-btn-danger" style="padding:0.25rem 0.6rem; font-size:0.74rem;" onclick="eliminarItemDelBloque(${i})">Eliminar ${esCat ? 'producto' : esGal ? 'foto' : 'tarjeta'}</button>
            </div>
        `).join('');
        cont.innerHTML = controlesBase + `
            <div class="field-group"><label>Título de Sección</label><input type="text" value="${escHtml(b.heading)}" oninput="actualizarCampoBloque('heading', this.value)"></div>
            ${itemsHtml}
            <button type="button" class="st-btn st-btn-outline" style="width:100%; justify-content:center;" onclick="agregarItemAlBloque()">+ Agregar ${esCat ? 'Producto' : esGal ? 'Foto' : 'Tarjeta'}</button>
        `;
    } else if (b.type === 'cta') {
        cont.innerHTML = controlesBase + `
            <div class="field-group"><label>Título</label><input type="text" value="${escHtml(b.title)}" oninput="actualizarCampoBloque('title', this.value)"></div>
            <div class="field-group"><label>Subtítulo</label><textarea rows="2" oninput="actualizarCampoBloque('subtitle', this.value)">${escHtml(b.subtitle)}</textarea></div>
            <div class="field-group"><label>Texto del Botón</label><input type="text" value="${escHtml(b.buttonText)}" oninput="actualizarCampoBloque('buttonText', this.value)"></div>
            <div class="field-group"><label>Enlace / WhatsApp</label><input type="text" value="${escHtml(b.buttonHref)}" oninput="actualizarCampoBloque('buttonHref', this.value)"></div>
        `;
    } else {
        cont.innerHTML = controlesBase + `
            <div class="field-group"><label>Texto del Pie de Página</label><input type="text" value="${escHtml(b.text)}" oninput="actualizarCampoBloque('text', this.value)"></div>
        `;
    }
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
    return `:root {
  --primary: ${proyecto.primary};
  --accent: ${proyecto.accent};
  --bg: ${proyecto.bg};
  --card: #1e293b;
  --text: #f8fafc;
  --muted: #cbd5e1;
}
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: system-ui, -apple-system, sans-serif; background: var(--bg); color: var(--text); line-height: 1.6; }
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
            if (b.type === 'hero') return `<header class="hero ${anim}" style="position:relative;overflow:hidden;padding:${pad}">${capaImg}<div style="position:relative;z-index:3;max-width:${b.maxWidth}px;margin:0 auto"><small style="color:var(--accent);font-weight:700;">${escHtml(proyecto.siteName)}</small><h1>${escHtml(b.title)}</h1><p>${escHtml(b.subtitle)}</p><a class="btn" style="border-radius:${b.radius}px" href="${escHtml(b.ctaHref)}">${escHtml(b.ctaText)}</a></div></header>`;
            if (b.type === 'features') return `<section class="section ${anim}" style="position:relative;overflow:hidden;padding:${pad};max-width:${b.maxWidth}px">${capaImg}<div style="position:relative;z-index:3"><h2 style="text-align:center">${escHtml(b.heading)}</h2><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(${b.cardSize}px,1fr))">${b.items.map(i => `<div class="card" style="border-radius:${b.radius}px">${i.image ? `<img src="${escHtml(i.image)}" alt="${escHtml(i.title)}">` : ''}<div class="card-pad"><h3>${escHtml(i.title)}</h3><p>${escHtml(i.desc)}</p></div></div>`).join('')}</div></div></section>`;
            if (b.type === 'catalog') return `<section id="catalogo" class="section ${anim}" style="position:relative;overflow:hidden;padding:${pad};max-width:${b.maxWidth}px">${capaImg}<div style="position:relative;z-index:3"><h2 style="text-align:center">${escHtml(b.heading)}</h2><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(${b.cardSize}px,1fr))">${b.items.map(i => `<div class="card" style="border-radius:${b.radius}px">${i.image ? `<img src="${escHtml(i.image)}" alt="${escHtml(i.title)}">` : ''}<div class="card-pad"><h3>${escHtml(i.title)}</h3><p>${escHtml(i.desc)}</p><div class="price">$${Number(i.price).toFixed(2)} MXN</div><button class="btn" style="border-radius:${b.radius}px" onclick="agregarAlCarrito('${escHtml(i.title)}', ${Number(i.price)})">Agregar al carrito</button></div></div>`).join('')}</div></div></section>`;
            if (b.type === 'gallery') return `<section class="section ${anim}" style="position:relative;overflow:hidden;padding:${pad};max-width:${b.maxWidth}px">${capaImg}<div style="position:relative;z-index:3"><h2 style="text-align:center">${escHtml(b.heading)}</h2><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(${b.cardSize}px,1fr))">${b.items.map(i => `<figure class="card" style="border-radius:${b.radius}px">${i.image ? `<img src="${escHtml(i.image)}" alt="${escHtml(i.title)}">` : ''}<figcaption class="card-pad"><strong>${escHtml(i.title)}</strong></figcaption></figure>`).join('')}</div></div></section>`;
            if (b.type === 'cta') return `<section id="contacto" class="cta-band ${anim}" style="position:relative;overflow:hidden;padding:${pad}">${capaImg}<div style="position:relative;z-index:3;max-width:${b.maxWidth}px;margin:0 auto"><h2>${escHtml(b.title)}</h2><p style="margin:0.5rem auto 1.2rem;max-width:560px">${escHtml(b.subtitle)}</p><a class="btn btn-accent" style="border-radius:${b.radius}px" href="${escHtml(b.buttonHref)}">${escHtml(b.buttonText)}</a></div></section>`;
            return `<footer class="${anim}" style="position:relative;overflow:hidden;padding:${pad}">${capaImg}<div style="position:relative;z-index:3">${escHtml(b.text)}</div></footer>`;
        }).join('\n  ');

        const cartBar = tieneCatalogo ? `<div class="cart-bar"><strong>${escHtml(proyecto.siteName)}</strong><span id="cart-info">Carrito: 0 productos ($0.00 MXN)</span></div>\n  ` : '';

        return {
            'index.html': `<!DOCTYPE html>\n<html lang="es">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>${escHtml(proyecto.siteName)}</title>\n  <link rel="stylesheet" href="./styles.css">\n</head>\n<body>\n  ${cartBar}${bodyHtml}\n  <script src="./app.js"></script>\n</body>\n</html>\n`,
            'styles.css': css,
            'app.js': `let carrito = [];\nfunction agregarAlCarrito(nombre, precio) {\n  carrito.push({ nombre, precio });\n  const total = carrito.reduce((acc, item) => acc + item.precio, 0);\n  const el = document.getElementById('cart-info');\n  if (el) el.textContent = \`Carrito: \${carrito.length} productos ($\${total.toFixed(2)} MXN)\`;\n}\n`,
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

// Auto-restaura sesión si ya autenticó en esta pestaña
if (sessionStorage.getItem('rolicode_studio_ok') === '1') {
    mostrarWorkspace();
}
