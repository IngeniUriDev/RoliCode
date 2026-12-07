// =========================================================================
// ROLICODE — INTERACTIVIDAD, ANIMACIONES Y CONEXIÓN CON SPRING BOOT
// =========================================================================

// Notificaciones Toast modernas (reemplaza alert() bruscos)
function mostrarToast(mensaje, tipo = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) {
        alert(mensaje);
        return;
    }
    const toast = document.createElement('div');
    toast.className = `toast ${tipo === 'success' ? 'toast-success' : tipo === 'error' ? 'toast-error' : ''}`;
    toast.textContent = mensaje;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(20px)';
        toast.style.transition = 'opacity 0.28s ease, transform 0.28s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3800);
}

// Efecto portal al hacer clic en imagenDev1.png
function entrarACrecimiento(imagen) {
    if (!imagen) return;
    imagen.classList.add('portal-zoom-out');
    setTimeout(() => {
        window.location.href = './crecimiento.html';
    }, 520);
}

window.addEventListener('pageshow', () => {
    document.querySelectorAll('.portal-zoom-out').forEach(el => {
        el.classList.remove('portal-zoom-out');
    });
});

// Lista oficial de las 5 pestañas principales
const PESTANAS_ROLICODE = ['servicios', 'productos', 'demos', 'nosotros', 'contacto'];

function mostrarPestana(nombrePestana, boton) {
    PESTANAS_ROLICODE.forEach(p => {
        const seccion = document.getElementById('vista-' + p);
        if (seccion) {
            const mostrar = p === nombrePestana;
            seccion.classList.toggle('hidden', !mostrar);
            if (mostrar) {
                // Reinicia la animación de entrada de la pestaña
                seccion.style.animation = 'none';
                void seccion.offsetWidth;
                seccion.style.animation = '';
            }
        }
    });

    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    if (boton) {
        boton.classList.add('active');
    }

    if (nombrePestana === 'demos') {
        cerrarDemoInventario();
        cerrarDemoCotizador();
        cerrarDemoDivisas();
    }

    inicializarScrollReveal();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function irAPestana(nombrePestana) {
    const botones = document.querySelectorAll('header nav .tab-btn');
    const indice = PESTANAS_ROLICODE.indexOf(nombrePestana);
    mostrarPestana(nombrePestana, botones[indice] || null);
}

// =========================================================================
// SINCRONIZACIÓN CON SPRING BOOT (con fallback seguro)
// =========================================================================

const ICONOS_SERVICIO = {
    landingpage: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/><path d="M9 20V9"/></svg>`,
    onlineStore: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
    webApi: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="7" rx="2"/><rect x="2" y="14" width="20" height="7" rx="2"/><path d="M6 6.5h.01"/><path d="M6 17.5h.01"/></svg>`,
    checadorLft2027: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4"/><path d="M14 13.12c0 2.38 0 6.38-1 8.88"/><path d="M17.29 21.02c.12-.6.43-2.3.5-3.02"/><path d="M2 12a10 10 0 0 1 18-6"/><path d="M2 16h.01"/><path d="M21.8 16c.2-2 .131-5.354 0-6"/><path d="M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2"/><path d="M8.65 22c.21-.66.45-1.32.57-2"/><path d="M9 6.8a6 6 0 0 1 9 5.2v2"/></svg>`
};

const ICONO_SERVICIO_DEFAULT = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`;

const LOGOS_TECNOLOGIAS = {
    'java': './images/tech/java.svg',
    'spring': './images/tech/spring.svg',
    'next': './images/tech/nextjs.svg',
    'typescript': './images/tech/typescript.svg',
    'prisma': './images/tech/prisma.svg',
    'sqlite': './images/tech/sqlite.svg',
    'postgresql': './images/tech/postgresql.svg',
    'supabase': './images/tech/supabase.svg',
    'tailwind': './images/tech/tailwind.svg',
    'html': './images/tech/html5.svg',
    'css': './images/tech/css3.svg',
    'javascript': './images/tech/javascript.svg',
    'docker': './images/tech/docker.svg',
    'api': './images/tech/api-rest.svg',
    'zkteco': './images/tech/zkteco.svg',
    'biom': './images/tech/zkteco.svg'
};

function obtenerLogoTecnologia(nombre) {
    const key = nombre.toLowerCase();
    for (const [patron, ruta] of Object.entries(LOGOS_TECNOLOGIAS)) {
        if (key.includes(patron)) return ruta;
    }
    return null;
}

function renderItemTecnologia(nombre, duplicado = false) {
    const logo = obtenerLogoTecnologia(nombre);
    const img = logo ? `<img src="${logo}" alt="${duplicado ? '' : nombre}" class="tech-logo">` : '';
    return `<span class="tech-pill"${duplicado ? ' aria-hidden="true"' : ''}>${img}${nombre}</span>`;
}

async function cargarDatosDesdeSpringBoot() {
    try {
        const resPerfil = await fetch('/api/portafolio/perfil');
        if (!resPerfil.ok) return;
        const perfil = await resPerfil.json();

        const navEmpresa = document.getElementById('nav-empresa');
        if (navEmpresa && perfil.empresa) navEmpresa.textContent = perfil.empresa;

        const navEstado = document.getElementById('nav-estado');
        if (navEstado && perfil.estado) navEstado.textContent = perfil.estado;

        const heroRol = document.getElementById('hero-rol');
        if (heroRol && perfil.rol) heroRol.textContent = perfil.rol;

        const heroBio = document.getElementById('hero-bio');
        if (heroBio && perfil.biografia) heroBio.textContent = perfil.biografia;

        const heroTech = document.getElementById('hero-tech');
        if (heroTech && perfil.tecnologias) {
            const lista = perfil.tecnologias.split(',').map(t => t.trim()).filter(Boolean);
            const items = lista.map(t => renderItemTecnologia(t, false)).join('');
            const itemsDup = lista.map(t => renderItemTecnologia(t, true)).join('');
            heroTech.innerHTML = `
                <div class="tech-section-label">Stack Tecnológico</div>
                <div class="tech-marquee">
                    <div class="tech-track">${items}${itemsDup}</div>
                </div>
            `;
        }

        const resServicios = await fetch('/api/portafolio/servicios');
        if (resServicios.ok) {
            const servicios = await resServicios.json();
            const cont = document.getElementById('contenedor-servicios');
            if (cont && servicios.length > 0) {
                cont.innerHTML = servicios.map(s => {
                    const icono = ICONOS_SERVICIO[s.codigo] || ICONO_SERVICIO_DEFAULT;
                    return `
                        <div class="card service-card" onclick="alternarDetalleServicio(${s.id}, this)">
                            <div class="service-top">
                                <div class="service-icon">${icono}</div>
                                <span class="service-chevron">▼</span>
                            </div>
                            <span class="card-code">#${s.codigo}</span>
                            <h3>${s.titulo}</h3>
                            <p>${s.descripcion}</p>
                            <div id="detalle-servicio-${s.id}" class="service-detail">
                                <div class="service-detail-inner">
                                    <div class="service-detail-content">
                                        Incluye diseño responsivo, arquitectura limpia en capas, pruebas funcionales y acompañamiento técnico durante el despliegue.
                                    </div>
                                </div>
                            </div>
                        </div>
                    `;
                }).join('');
                activarSpotlightTarjetas();
            }
        }

        const resDemos = await fetch('/api/portafolio/demos');
        if (resDemos.ok) {
            const demos = await resDemos.json();
            const contDemos = document.getElementById('contenedor-demos');
            if (contDemos && demos.length > 0) {
                contDemos.innerHTML = demos.map(d => `
                    <div class="card" style="cursor: pointer;" onclick="seleccionarDemo(${d.id}, ${d.activo})">
                        <span class="card-code">Demo #${d.id} • Interactivo</span>
                        <h3>${d.nombre}</h3>
                        <p>${d.descripcion}</p>
                        <span class="status-tag ${d.activo ? 'status-ready' : 'status-wip'}">
                            ${d.activo ? 'Abrir Demo en Vivo →' : 'Próximamente'}
                        </span>
                    </div>
                `).join('');
                activarSpotlightTarjetas();
            }
        }

        await cargarInventarioYVentas();
    } catch (error) {
        console.info('Modo vista previa estática activo (Backend Spring Boot no detectado).');
    }
}

// Volteo 3D estilo carta de póker (solo una tarjeta abierta a la vez)
function voltearTarjetaProceso(cardEl) {
    if (!cardEl) return;
    const estabaAbierta = cardEl.classList.contains('is-flipped');

    document.querySelectorAll('.flip-card.is-flipped').forEach(otra => {
        otra.classList.remove('is-flipped');
        otra.setAttribute('aria-pressed', 'false');
    });

    if (!estabaAbierta) {
        cardEl.classList.add('is-flipped');
        cardEl.setAttribute('aria-pressed', 'true');
    }
}

function manejarTeclaFlip(evento, cardEl) {
    if (evento.key === 'Enter' || evento.key === ' ') {
        evento.preventDefault();
        voltearTarjetaProceso(cardEl);
    }
}

// Acordeón suave para tarjetas de servicio
function alternarDetalleServicio(idServicio, cardEl) {
    if (cardEl) {
        cardEl.classList.toggle('is-open');
        return;
    }
    const detalle = document.getElementById('detalle-servicio-' + idServicio);
    if (detalle && detalle.closest('.service-card')) {
        detalle.closest('.service-card').classList.toggle('is-open');
    }
}

// Despliega el Demo seleccionado
function seleccionarDemo(idDemo, activo) {
    if (!activo) {
        mostrarToast('Este proyecto demo está en construcción. Pronto estará disponible.', 'info');
        return;
    }
    const panelInv = document.getElementById('panel-demo-inventario');
    const panelCot = document.getElementById('panel-demo-cotizador');
    const panelDiv = document.getElementById('panel-demo-divisas');

    if (idDemo === 1 && panelInv) {
        if (panelCot) panelCot.classList.add('hidden');
        if (panelDiv) panelDiv.classList.add('hidden');
        panelInv.classList.toggle('hidden');
        if (!panelInv.classList.contains('hidden')) {
            cargarInventarioYVentas();
            panelInv.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    } else if (idDemo === 2 && panelCot) {
        if (panelInv) panelInv.classList.add('hidden');
        if (panelDiv) panelDiv.classList.add('hidden');
        panelCot.classList.toggle('hidden');
        if (!panelCot.classList.contains('hidden')) {
            calcularPresupuestoEnJava();
            panelCot.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    } else if (idDemo === 3 && panelDiv) {
        if (panelInv) panelInv.classList.add('hidden');
        if (panelCot) panelCot.classList.add('hidden');
        panelDiv.classList.toggle('hidden');
        if (!panelDiv.classList.contains('hidden')) {
            convertirDivisaEnJava();
            panelDiv.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }
}

function cerrarDemoInventario() {
    const panel = document.getElementById('panel-demo-inventario');
    if (panel) panel.classList.add('hidden');
}

function cerrarDemoCotizador() {
    const panel = document.getElementById('panel-demo-cotizador');
    if (panel) panel.classList.add('hidden');
}

function cerrarDemoDivisas() {
    const panel = document.getElementById('panel-demo-divisas');
    if (panel) panel.classList.add('hidden');
}

// Demo #3: Conversor de Divisas
async function convertirDivisaEnJava(evento) {
    if (evento) evento.preventDefault();
    const montoMxn = parseFloat(document.getElementById('div-monto-mxn').value) || 0;
    const moneda = document.getElementById('div-moneda').value;

    const url = `/api/portafolio/divisas?montoMxn=${montoMxn}&monedaDestino=${encodeURIComponent(moneda)}`;
    const res = await fetch(url);
    if (res.ok) {
        const data = await res.json();
        const montoFormateado = Number(data.montoConvertido).toLocaleString('es-MX', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
        document.getElementById('resultado-divisa').textContent = `$${montoFormateado} ${data.monedaDestino}`;
        document.getElementById('detalle-tasa-divisa').textContent = `Tasa aplicada en Java 21: 1 ${data.monedaDestino} = $${data.tasaAplicada} MXN`;
    }
}

// Demo #2: Calculadora de Cotizaciones
async function calcularPresupuestoEnJava(evento) {
    if (evento) evento.preventDefault();
    const tipo = document.getElementById('cot-tipo').value;
    const modulos = parseInt(document.getElementById('cot-modulos').value) || 0;
    const incluyeBd = document.getElementById('cot-bd')?.checked || false;
    const urgente = document.getElementById('cot-urgente')?.checked || false;

    const url = `/api/portafolio/cotizar?tipoProyecto=${encodeURIComponent(tipo)}&modulosExtra=${modulos}&incluyeBd=${incluyeBd}&urgente=${urgente}`;
    const res = await fetch(url);
    if (res.ok) {
        const data = await res.json();
        const montoFormateado = Number(data.totalEstimado).toLocaleString('es-MX', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
        document.getElementById('resultado-cotizacion').textContent = `$${montoFormateado} ${data.moneda}`;
    }
}

// Formulario de Contacto
async function enviarFormularioContacto(evento) {
    evento.preventDefault();
    const nuevaSolicitud = {
        nombreCliente: document.getElementById('input-nombre').value,
        email: document.getElementById('input-email').value,
        servicioInteres: document.getElementById('input-servicio').value,
        presupuesto: parseFloat(document.getElementById('input-presupuesto').value),
        mensaje: document.getElementById('input-mensaje').value
    };

    const respuesta = await fetch('/api/portafolio/contacto', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nuevaSolicitud)
    });

    if (respuesta.ok) {
        document.getElementById('form-contacto').reset();
        mostrarToast('¡Solicitud guardada con éxito! Te contactaremos pronto.', 'success');
    } else {
        mostrarToast('El presupuesto mínimo aceptado es de $100 USD.', 'error');
    }
}

// =========================================================================
// DEMO #1: SISTEMA DE INVENTARIO, ENTRADAS, SALIDAS Y VENTAS
// =========================================================================

async function cargarInventarioYVentas() {
    const resProd = await fetch('/api/inventario/productos');
    if (!resProd.ok) return;
    const productos = await resProd.json();

    const resVentas = await fetch('/api/inventario/ventas');
    const ventas = resVentas.ok ? await resVentas.json() : [];

    const totalUnidades = productos.reduce((acc, p) => acc + p.stockActual, 0);
    const totalIngresos = ventas.reduce((acc, v) => acc + v.totalVenta, 0);
    const totalGanancia = ventas.reduce((acc, v) => acc + v.gananciaNeta, 0);

    document.getElementById('kpi-productos').textContent = productos.length + ' modelos';
    document.getElementById('kpi-unidades').textContent = totalUnidades + ' piezas';
    document.getElementById('kpi-ingresos').textContent = '$' + totalIngresos.toFixed(2);
    document.getElementById('kpi-ganancia').textContent = '$' + totalGanancia.toFixed(2);

    pintarTablaProductos(productos);

    const tbodyVentas = document.getElementById('tabla-ventas');
    if (ventas.length === 0) {
        tbodyVentas.innerHTML = '<tr><td colspan="5" style="color: var(--muted); text-align:center;">Aún no se han registrado ventas. Usa el botón "Vender" arriba.</td></tr>';
    } else {
        tbodyVentas.innerHTML = ventas.map(v => `
            <tr>
                <td>#${v.id}</td>
                <td>${v.nombreProducto}</td>
                <td>${v.cantidad} piezas</td>
                <td style="color: var(--accent-green); font-weight:600;">$${v.totalVenta.toFixed(2)}</td>
                <td style="color: var(--accent-amber); font-weight:600;">+$${v.gananciaNeta.toFixed(2)}</td>
            </tr>
        `).join('');
    }
}

function pintarTablaProductos(productos) {
    document.getElementById('tabla-productos').innerHTML = productos.map(p => `
        <tr>
            <td><strong>${p.codigo}</strong></td>
            <td>${p.nombre}</td>
            <td>$${p.precioCompra.toFixed(2)}</td>
            <td><strong>$${p.precioVenta.toFixed(2)}</strong></td>
            <td>
                <span class="status-tag ${p.stockActual <= 5 ? 'status-low' : 'status-ready'}">
                    ${p.stockActual} pzs ${p.stockActual <= 5 ? '• Stock bajo' : ''}
                </span>
            </td>
            <td>
                <div class="action-group">
                    <input type="number" id="qty-${p.id}" class="qty-input" value="1" min="1">
                    <button class="btn-sm btn-in" onclick="ejecutarMovimiento(${p.id}, 'entrada')">+ Entrada</button>
                    <button class="btn-sm btn-out" onclick="ejecutarMovimiento(${p.id}, 'salida')">- Salida</button>
                    <button class="btn-sm btn-sell" onclick="ejecutarMovimiento(${p.id}, 'venta')">Vender</button>
                    <button class="btn-sm btn-del" onclick="eliminarProducto(${p.id})" title="Eliminar producto">Eliminar</button>
                </div>
            </td>
        </tr>
    `).join('');
}

async function buscarProductosEnVivo() {
    const texto = document.getElementById('input-buscar').value;
    const res = await fetch(`/api/inventario/buscar?texto=${encodeURIComponent(texto)}`);
    const productosFiltrados = await res.json();
    pintarTablaProductos(productosFiltrados);
}

async function filtrarPorStockBajo() {
    const res = await fetch('/api/inventario/stock-bajo?limite=5');
    const productosBajos = await res.json();
    pintarTablaProductos(productosBajos);
}

async function ejecutarMovimiento(idProducto, tipo) {
    const cantidad = parseInt(document.getElementById('qty-' + idProducto).value);
    const res = await fetch(`/api/inventario/${tipo}?idProducto=${idProducto}&cantidad=${cantidad}`, {
        method: 'POST'
    });

    if (res.ok) {
        await cargarInventarioYVentas();
        mostrarToast(`Movimiento (${tipo}) registrado correctamente.`, 'success');
    } else {
        mostrarToast('Stock insuficiente en bodega o cantidad inválida.', 'error');
    }
}

async function crearNuevoProducto(evento) {
    evento.preventDefault();
    const nuevo = {
        codigo: document.getElementById('prod-codigo').value,
        nombre: document.getElementById('prod-nombre').value,
        precioCompra: parseFloat(document.getElementById('prod-compra').value),
        precioVenta: parseFloat(document.getElementById('prod-venta').value),
        stockActual: parseInt(document.getElementById('prod-stock').value)
    };

    const res = await fetch('/api/inventario/productos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nuevo)
    });

    if (res.ok) {
        document.getElementById('form-producto').reset();
        await cargarInventarioYVentas();
        mostrarToast('Modelo registrado en SQL con éxito.', 'success');
    } else {
        mostrarToast('El precio de venta no puede ser menor al costo, o se alcanzó el límite de 10 productos del Demo.', 'error');
    }
}

async function eliminarProducto(idProducto) {
    if (!confirm('¿Seguro que deseas eliminar este producto del inventario?')) return;
    const res = await fetch(`/api/inventario/productos?idProducto=${idProducto}`, {
        method: 'DELETE'
    });
    if (res.ok) {
        await cargarInventarioYVentas();
        mostrarToast('Producto eliminado del inventario.', 'info');
    } else {
        mostrarToast('Deben quedar al menos 3 productos de muestra en el inventario.', 'error');
    }
}

// =========================================================================
// ESCENA LUNAR Y OLAS EN MOVIMIENTO CONTINUO + PARALLAX DE SCROLL
// =========================================================================

const configOlas = [
    { id: 'ola-1', base: 28, swing: 3.8, speed: 0.9, step: 0.24, bars: [] },
    { id: 'ola-2', base: 22, swing: 4.4, speed: -1.1, step: 0.31, bars: [] },
    { id: 'ola-3', base: 16, swing: 5.0, speed: 1.5, step: 0.38, bars: [] },
    { id: 'ola-4', base: 10, swing: 5.2, speed: -1.8, step: 0.45, bars: [] }
];

function inicializarOlasLunares() {
    configOlas.forEach(ola => {
        const contenedor = document.getElementById(ola.id);
        if (!contenedor) return;
        let barrasHTML = '';
        for (let i = 0; i < 36; i++) {
            barrasHTML += '<i></i>';
        }
        contenedor.innerHTML = barrasHTML;
        ola.bars = Array.from(contenedor.querySelectorAll('i'));
    });

    let faseTiempo = 0;
    const luna = document.querySelector('.luna-nocturna');

    function animarOlasContinuas() {
        faseTiempo += 0.012;
        const scrollY = window.scrollY || 0;
        const angulo = faseTiempo + scrollY * 0.008;

        if (luna) {
            const floatLuna = Math.sin(faseTiempo * 0.6) * 6;
            luna.style.transform = `translate(-50%, ${scrollY * 0.08 + floatLuna}px)`;
        }

        configOlas.forEach(ola => {
            ola.bars.forEach((barra, index) => {
                const onda = Math.sin(angulo * ola.speed + index * ola.step);
                const alturaVh = ola.base + onda * ola.swing;
                barra.style.height = `${alturaVh}vh`;
            });
        });

        requestAnimationFrame(animarOlasContinuas);
    }

    requestAnimationFrame(animarOlasContinuas);
}

// =========================================================================
// BARRA DE PROGRESO DE SCROLL + HEADER DINÁMICO + SCROLL REVEAL + SPOTLIGHT
// =========================================================================

function inicializarEfectosScroll() {
    const progress = document.getElementById('scroll-progress');
    const header = document.getElementById('main-header');

    function actualizarScroll() {
        const scrollTop = window.scrollY || 0;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;

        if (progress) progress.style.width = `${pct}%`;
        if (header) header.classList.toggle('scrolled', scrollTop > 20);
    }

    window.addEventListener('scroll', actualizarScroll, { passive: true });
    actualizarScroll();
}

function inicializarScrollReveal() {
    const elementos = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
        elementos.forEach(el => el.classList.add('is-visible'));
        return;
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    elementos.forEach(el => observer.observe(el));
}

function activarSpotlightTarjetas() {
    document.querySelectorAll('.card').forEach(card => {
        if (card.dataset.spotlightBound) return;
        card.dataset.spotlightBound = '1';
        card.addEventListener('mousemove', e => {
            const rect = card.getBoundingClientRect();
            card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
            card.style.setProperty('--my', `${e.clientY - rect.top}px`);
        });
    });
}

// =========================================================================
// CUMPLIMIENTO LEGAL: BANNER DE COOKIES, PRIVACIDAD, TÉRMINOS Y BAJA (ARCO)
// =========================================================================

function inicializarBannerCookies() {
    const decision = localStorage.getItem('rolicode_cookies_consent');
    const banner = document.getElementById('banner-cookies');
    if (!banner) return;
    if (!decision) {
        banner.classList.remove('hidden');
    } else {
        banner.classList.add('hidden');
    }
}

function aceptarCookies(tipo) {
    localStorage.setItem('rolicode_cookies_consent', tipo);
    const banner = document.getElementById('banner-cookies');
    if (banner) banner.classList.add('hidden');
}

function abrirModalLegal(seccion) {
    const modal = document.getElementById('modal-legal');
    const titulo = document.getElementById('titulo-modal-legal');
    const contenido = document.getElementById('contenido-modal-legal');
    if (!modal) return;

    modal.classList.remove('hidden');

    if (seccion === 'privacidad') {
        titulo.textContent = 'Política de Privacidad y Protección de Datos (RoliCode)';
        contenido.innerHTML = `
            <p><strong>1. Responsable de los Datos:</strong> Uriel (RoliCode Desarrollo Full-Stack).</p>
            <p style="margin-top:0.5rem;"><strong>2. Datos Recabados:</strong> Nombre/Empresa, correo electrónico, servicio de interés, presupuesto estimado y detalles del proyecto enviados voluntariamente mediante el formulario de cotización.</p>
            <p style="margin-top:0.5rem;"><strong>3. Finalidad:</strong> Exclusivamente evaluar, cotizar y dar seguimiento a los servicios de desarrollo solicitados. RoliCode no vende ni transfiere tus datos personales a terceros.</p>
            <p style="margin-top:0.5rem;"><strong>4. Derechos ARCO / Baja de Correos:</strong> Puedes ejercer tu derecho de cancelación y baja inmediata en cualquier momento desde la opción <em>"Baja de Correos"</em> al pie de esta página.</p>
        `;
    } else if (seccion === 'terminos') {
        titulo.textContent = 'Términos y Condiciones de Uso y Servicios';
        contenido.innerHTML = `
            <p><strong>1. Uso del Portafolio y Laboratorio de Demos:</strong> Los proyectos en la pestaña "Demos" son entornos demostrativos interactivos propiedad de RoliCode.</p>
            <p style="margin-top:0.5rem;"><strong>2. Cotizaciones y Presupuestos:</strong> El envío de una solicitud de cotización no constituye un contrato automático; toda prestación de servicios se formaliza mediante propuesta técnica y acuerdo firmado.</p>
            <p style="margin-top:0.5rem;"><strong>3. Propiedad Intelectual:</strong> El código fuente, arquitectura y logotipo de RoliCode están protegidos por las leyes aplicables de propiedad intelectual.</p>
        `;
    } else if (seccion === 'licencias') {
        titulo.textContent = 'Auditoría de Licencias (Fuentes, Imágenes, Logos y Software)';
        contenido.innerHTML = `
            <ul style="padding-left: 1.2rem;">
                <li><strong>Logotipo RoliCode:</strong> Diseño original de Uriel implementado en código vectorial SVG puro (100% autoría propia).</li>
                <li><strong>Animación Lunar y Olas:</strong> Generadas matemáticamente mediante código CSS3 y JavaScript (<code>Math.sin</code>).</li>
                <li><strong>Tipografías:</strong> Uso de la pila nativa del sistema operativo conforme al estándar abierto W3C.</li>
                <li><strong>Motor Backend:</strong> OpenJDK 21, Spring Boot 4 (Apache License 2.0) y PostgreSQL JDBC.</li>
            </ul>
        `;
    } else if (seccion === 'baja') {
        titulo.textContent = 'Baja de Correos y Eliminación de Datos (Derecho al Olvido)';
        contenido.innerHTML = `
            <p style="margin-bottom: 0.75rem;">Si enviaste una solicitud de cotización y deseas eliminar tus registros de nuestra base de datos SQL, ingresa tu correo:</p>
            <form onsubmit="ejecutarBajaDeCorreo(event)" style="display: flex; gap: 0.6rem; flex-wrap: wrap;">
                <input type="email" id="input-email-baja" placeholder="Ingresa tu correo registrado (ej. ana@empresa.com)" style="max-width: 340px;" required>
                <button type="submit" class="btn-sm btn-del" style="padding: 0.6rem 1.1rem;">Dar de Baja mi Correo</button>
            </form>
        `;
    }

    modal.scrollIntoView({ behavior: 'smooth' });
}

function cerrarModalLegal() {
    const modal = document.getElementById('modal-legal');
    if (modal) modal.classList.add('hidden');
}

async function ejecutarBajaDeCorreo(evento) {
    evento.preventDefault();
    const email = document.getElementById('input-email-baja').value;
    const res = await fetch(`/api/portafolio/contacto/baja?email=${encodeURIComponent(email)}`, {
        method: 'DELETE'
    });
    if (res.ok) {
        const data = await res.json();
        mostrarToast(`${data.mensaje} (Eliminados: ${data.registrosEliminados})`, 'success');
        cerrarModalLegal();
    } else {
        mostrarToast('No se encontró ningún registro activo con ese correo.', 'error');
    }
}

// =========================================================================
// FONDO INTERACTIVO DE PUNTOS MAGNÉTICOS + CONEXIONES LUMINOSAS (Canvas 2D)
// =========================================================================

function inicializarPuntosMagneticos() {
    const canvas = document.getElementById('bg-dots');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let width = 0;
    let height = 0;
    let dots = [];
    const spacing = 38;
    const maxDist = 175;
    const mouse = { x: -1000, y: -1000 };
    let tick = 0;

    function construirCuadricula() {
        const rect = canvas.parentElement.getBoundingClientRect();
        width = canvas.width = Math.max(rect.width, window.innerWidth);
        height = canvas.height = Math.max(rect.height, 420);
        dots = [];
        for (let x = spacing / 2; x < width; x += spacing) {
            for (let y = spacing / 2; y < height; y += spacing) {
                dots.push({
                    baseX: x,
                    baseY: y,
                    x: x,
                    y: y,
                    phase: (x + y) * 0.015
                });
            }
        }
    }

    window.addEventListener('mousemove', e => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
    });

    window.addEventListener('mouseleave', () => {
        mouse.x = -1000;
        mouse.y = -1000;
    });

    window.addEventListener('resize', construirCuadricula);
    construirCuadricula();

    function animarPuntos() {
        tick += 0.025;
        ctx.clearRect(0, 0, width, height);

        const activos = [];

        dots.forEach(dot => {
            const dx = mouse.x - dot.baseX;
            const dy = mouse.y - dot.baseY;
            const dist = Math.hypot(dx, dy);

            const pulso = 0.22 + (Math.sin(tick + dot.phase) + 1) * 0.1;
            let radio = 1.6;
            let color = `rgba(56, 189, 248, ${pulso})`;

            if (dist < maxDist) {
                const force = (maxDist - dist) / maxDist;
                dot.x += ((dot.baseX + dx * force * 0.34) - dot.x) * 0.18;
                dot.y += ((dot.baseY + dy * force * 0.34) - dot.y) * 0.18;
                radio = 1.8 + force * 2.1;
                color = `rgba(125, 211, 252, ${0.45 + force * 0.55})`;
                if (force > 0.35) activos.push({ x: dot.x, y: dot.y, force });
            } else {
                dot.x += (dot.baseX - dot.x) * 0.09;
                dot.y += (dot.baseY - dot.y) * 0.09;
            }

            ctx.beginPath();
            ctx.arc(dot.x, dot.y, radio, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.fill();
        });

        // Líneas sutiles conectando puntos activos cerca del cursor
        for (let i = 0; i < activos.length; i++) {
            for (let j = i + 1; j < activos.length; j++) {
                const d = Math.hypot(activos[i].x - activos[j].x, activos[i].y - activos[j].y);
                if (d < 68) {
                    ctx.beginPath();
                    ctx.moveTo(activos[i].x, activos[i].y);
                    ctx.lineTo(activos[j].x, activos[j].y);
                    ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - d / 68) * 0.28})`;
                    ctx.lineWidth = 1;
                    ctx.stroke();
                }
            }
        }

        requestAnimationFrame(animarPuntos);
    }

    animarPuntos();
}

// Inicialización general
inicializarPuntosMagneticos();
inicializarBannerCookies();
inicializarOlasLunares();
inicializarEfectosScroll();
inicializarScrollReveal();
activarSpotlightTarjetas();
cargarDatosDesdeSpringBoot();
