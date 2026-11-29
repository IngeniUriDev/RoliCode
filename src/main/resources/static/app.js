// Efecto de desaparición hacia el usuario al dar clic en imagenDev1.png y apertura de crecimiento.html
function entrarACrecimiento(imagen) {
    if (!imagen) return;
    imagen.classList.add('portal-zoom-out');
    setTimeout(() => {
        window.location.href = './crecimiento.html';
    }, 520);
}

// Corrección bfcache: Si el usuario presiona "Atrás" en el navegador, restauramos imagenDev1.png al instante
window.addEventListener('pageshow', () => {
    document.querySelectorAll('.portal-zoom-out').forEach(el => {
        el.classList.remove('portal-zoom-out');
    });
});

// Lista oficial de las 5 pestañas principales de RoliCode
const PESTANAS_ROLICODE = ['servicios', 'productos', 'demos', 'nosotros', 'contacto'];

// Función para cambiar entre las 5 pestañas: Servicios, Productos, Demos, Nosotros y Contacto
function mostrarPestana(nombrePestana, boton) {
    PESTANAS_ROLICODE.forEach(p => {
        const seccion = document.getElementById('vista-' + p);
        if (seccion) {
            seccion.classList.toggle('hidden', p !== nombrePestana);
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

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Permite navegar a una pestaña desde botones internos (ej. "Probar Demo" o "Cotizar Proyecto")
function irAPestana(nombrePestana) {
    const botones = document.querySelectorAll('header nav .tab-btn');
    const indice = PESTANAS_ROLICODE.indexOf(nombrePestana);
    mostrarPestana(nombrePestana, botones[indice] || null);
}

// Al abrir la página, intenta sincronizar datos dinámicos desde Spring Boot.
// Si estás en Live Server (sin Backend Java encendido), conserva el contenido estático sin romperse (Graceful Fallback).
async function cargarDatosDesdeSpringBoot() {
    try {
        const resPerfil = await fetch('/api/portafolio/perfil');
        if (!resPerfil.ok) return;
        const perfil = await resPerfil.json();
        document.getElementById('nav-empresa').textContent = perfil.empresa;
        const navEstado = document.getElementById('nav-estado');
        if (navEstado) navEstado.textContent = perfil.estado;
        document.getElementById('hero-nombre').textContent = 'Hola, somos ' + perfil.empresa;
        document.getElementById('hero-rol').textContent = perfil.rol;

        if (perfil.biografia) {
            document.getElementById('hero-bio').textContent = perfil.biografia;
        }
        if (perfil.tecnologias) {
            const badges = perfil.tecnologias
                .split(',')
                .map(t => `<span class="status-tag status-ready">${t.trim()}</span>`)
                .join('');
            document.getElementById('hero-tech').innerHTML = `
                <div style="font-size: 0.78rem; text-transform: uppercase; letter-spacing: 1px; color: var(--accent); margin-bottom: 0.45rem; font-weight: 700;">
                    Lenguajes y Tecnologías
                </div>
                <div style="display: flex; flex-wrap: wrap; gap: 0.4rem;">
                    ${badges}
                </div>
            `;
        }

        const resServicios = await fetch('/api/portafolio/servicios');
        if (resServicios.ok) {
            const servicios = await resServicios.json();
            document.getElementById('contenedor-servicios').innerHTML = servicios.map(s => `
                <div class="card" style="cursor: pointer;" onclick="alternarDetalleServicio(${s.id})">
                    <span class="card-code">#${s.codigo}</span>
                    <h3>${s.titulo} <span style="font-size:0.85rem; color:var(--accent);">▼</span></h3>
                    <div id="detalle-servicio-${s.id}" class="hidden" style="margin-top: 0.6rem; border-top: 1px solid #334155; padding-top: 0.6rem;">
                        <p>${s.descripcion}</p>
                    </div>
                </div>
            `).join('');
        }

        const resDemos = await fetch('/api/portafolio/demos');
        if (resDemos.ok) {
            const demos = await resDemos.json();
            document.getElementById('contenedor-demos').innerHTML = demos.map(d => `
                <div class="card" style="cursor: pointer;" onclick="seleccionarDemo(${d.id}, ${d.activo})">
                    <h3>${d.nombre}</h3>
                    <p>${d.descripcion}</p>
                    <span class="status-tag ${d.activo ? 'status-ready' : 'status-wip'}">
                        ${d.activo ? 'Haz clic para abrir el Demo' : 'Próximamente'}
                    </span>
                </div>
            `).join('');
        }

        await cargarInventarioYVentas();
    } catch (error) {
        // Modo Diseño Estático (Live Server): el HTML base ya está visible y funcional
        console.info('Modo vista previa estática activo (Backend Spring Boot no detectado en este puerto).');
    }
}

// Despliega u oculta la información de un Servicio al hacer clic en su tarjeta
function alternarDetalleServicio(idServicio) {
    const detalle = document.getElementById('detalle-servicio-' + idServicio);
    if (detalle) {
        detalle.classList.toggle('hidden');
    }
}

// Despliega el Demo seleccionado cuando el usuario hace clic en su contenedor
function seleccionarDemo(idDemo, activo) {
    if (!activo) {
        alert('Este proyecto demo está en construcción. Pronto estará disponible.');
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
            panelInv.scrollIntoView({ behavior: 'smooth' });
        }
    } else if (idDemo === 2 && panelCot) {
        if (panelInv) panelInv.classList.add('hidden');
        if (panelDiv) panelDiv.classList.add('hidden');
        panelCot.classList.toggle('hidden');
        if (!panelCot.classList.contains('hidden')) {
            calcularPresupuestoEnJava();
            panelCot.scrollIntoView({ behavior: 'smooth' });
        }
    } else if (idDemo === 3 && panelDiv) {
        if (panelInv) panelInv.classList.add('hidden');
        if (panelCot) panelCot.classList.add('hidden');
        panelDiv.classList.toggle('hidden');
        if (!panelDiv.classList.contains('hidden')) {
            convertirDivisaEnJava();
            panelDiv.scrollIntoView({ behavior: 'smooth' });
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

// Llama al endpoint @GetMapping("/divisas") en PortafolioController (Demo #3 de Uriel)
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

// Llama al endpoint @GetMapping("/cotizar") en PortafolioController (calculado en MXN)
async function calcularPresupuestoEnJava(evento) {
    if (evento) evento.preventDefault();
    const tipo = document.getElementById('cot-tipo').value;
    const modulos = parseInt(document.getElementById('cot-modulos').value) || 0;
    const incluyeBd = document.getElementById('cot-bd').checked;
    const urgente = document.getElementById('cot-urgente').checked;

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

// Envía una nueva solicitud de contacto mediante POST /api/portafolio/contacto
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
        alert('¡Solicitud guardada con éxito en la Base de Datos SQL!');
    } else {
        alert('Regla del Chef (Service): El presupuesto mínimo aceptado es de $100 USD.');
    }
}

// =========================================================================
// LÓGICA DEL DEMO #1: SISTEMA DE INVENTARIO, ENTRADAS, SALIDAS Y VENTAS
// =========================================================================

async function cargarInventarioYVentas() {
    const resProd = await fetch('/api/inventario/productos');
    const productos = await resProd.json();

    const resVentas = await fetch('/api/inventario/ventas');
    const ventas = await resVentas.json();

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
                    ${p.stockActual} piezas (${p.codigo}) ${p.stockActual <= 5 ? '- Pocas piezas' : ''}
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
    } else {
        alert('Regla de Negocio en InventarioService: Stock insuficiente en bodega o cantidad inválida.');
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
    } else {
        alert('Regla del Chef (InventarioService): El Precio de Venta no puede ser menor al Costo de Compra, o se alcanzó el límite máximo de 10 productos del Demo.');
    }
}

async function eliminarProducto(idProducto) {
    if (!confirm('¿Seguro que deseas eliminar este producto del inventario?')) return;
    const res = await fetch(`/api/inventario/productos?idProducto=${idProducto}`, {
        method: 'DELETE'
    });
    if (res.ok) {
        await cargarInventarioYVentas();
    } else {
        alert('Protección de Memoria del Demo: Deben quedar al menos 3 productos de muestra en el inventario.');
    }
}

// =========================================================================
// LÓGICA DE LA ESCENA LUNAR Y OLAS ANIMADAS CON EL SCROLL (Lección 15)
// =========================================================================

// Configuración de las 4 olas (igual que en el CodePen: altura base, amplitud y velocidad)
const configOlas = [
    { id: 'ola-1', base: 34, swing: 4.5, speed: 1.0, step: 0.24 },
    { id: 'ola-2', base: 27, swing: 5.2, speed: -1.2, step: 0.31 },
    { id: 'ola-3', base: 20, swing: 6.0, speed: 1.8, step: 0.38 },
    { id: 'ola-4', base: 13, swing: 6.2, speed: -2.2, step: 0.45 }
];

function inicializarOlasLunares() {
    // En vez de escribir 160 etiquetas <i> a mano en el HTML, las creamos con un ciclo:
    configOlas.forEach(ola => {
        const contenedor = document.getElementById(ola.id);
        if (!contenedor) return;
        let barrasHTML = '';
        for (let i = 0; i < 40; i++) {
            barrasHTML += '<i></i>';
        }
        contenedor.innerHTML = barrasHTML;
    });

    // Pintamos la posición inicial de las olas y escuchamos el evento "scroll" del mouse
    actualizarOlasConScroll();
    window.addEventListener('scroll', actualizarOlasConScroll);
}

function actualizarOlasConScroll() {
    const scrollY = window.scrollY || 0;
    // Convertimos los píxeles de scroll en un ángulo (radianes) para la función matemática Seno (Math.sin)
    const anguloScroll = scrollY * 0.015;

    // Efecto Parallax suave en la Luna al bajar con el scroll
    const luna = document.querySelector('.luna-nocturna');
    if (luna) {
        luna.style.transform = `translate(-50%, ${scrollY * 0.12}px)`;
    }

    // Calculamos la altura de cada barrita <i> usando la onda Seno (Math.sin) igual que en el CodePen
    configOlas.forEach(ola => {
        const contenedor = document.getElementById(ola.id);
        if (!contenedor) return;
        const barras = contenedor.querySelectorAll('i');
        barras.forEach((barra, index) => {
            const onda = Math.sin(anguloScroll * ola.speed + index * ola.step);
            const alturaVh = ola.base + onda * ola.swing;
            barra.style.height = `${alturaVh}vh`;
        });
    });
}

// =========================================================================
// CUMPLIMIENTO LEGAL: BANNER DE COOKIES, PRIVACIDAD, TÉRMINOS Y BAJA (ARCO)
// =========================================================================

function inicializarBannerCookies() {
    const decision = localStorage.getItem('rolicode_cookies_consent');
    const banner = document.getElementById('banner-cookies');
    if (banner && !decision) {
        banner.classList.remove('hidden');
    } else if (banner) {
        banner.style.display = 'none';
    }
}

function aceptarCookies(tipo) {
    localStorage.setItem('rolicode_cookies_consent', tipo);
    const banner = document.getElementById('banner-cookies');
    if (banner) {
        banner.style.display = 'none';
    }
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
            <p><strong>1. Uso del Portafolio y Laboratorio de Demos:</strong> Los proyectos en la pestaña "Laboratorio de Demos" (como el Sistema de Inventario y POS) son entornos demostrativos interactivos propiedad de RoliCode.</p>
            <p style="margin-top:0.5rem;"><strong>2. Cotizaciones y Presupuestos:</strong> El envío de una solicitud de cotización no constituye un contrato automático; toda prestación de servicios de desarrollo se formaliza mediante propuesta técnica y acuerdo firmado entre el cliente y RoliCode.</p>
            <p style="margin-top:0.5rem;"><strong>3. Propiedad Intelectual:</strong> El código fuente, arquitectura y logotipo de RoliCode están protegidos por las leyes aplicables de propiedad intelectual.</p>
        `;
    } else if (seccion === 'licencias') {
        titulo.textContent = 'Auditoría de Licencias (Fuentes, Imágenes, Logos y Software)';
        contenido.innerHTML = `
            <ul style="padding-left: 1.2rem;">
                <li><strong>Logotipo RoliCode:</strong> Diseño original de Uriel implementado en código vectorial SVG puro (100% autoría propia, libre de regalías de terceros).</li>
                <li><strong>Animación Lunar y Olas:</strong> Generadas matemáticamente mediante código CSS3 y JavaScript (<code>Math.sin</code>) sin utilizar imágenes con copyright.</li>
                <li><strong>Tipografías (Fuentes):</strong> Uso de la pila nativa del sistema operativo (<code>Segoe UI, system-ui, sans-serif</code>) conforme al estándar abierto W3C, sin redistribuir fuentes comerciales restringidas.</li>
                <li><strong>Motor Backend:</strong> OpenJDK 21, Spring Boot 4 (Apache License 2.0) y PostgreSQL JDBC (PostgreSQL License).</li>
            </ul>
        `;
    } else if (seccion === 'baja') {
        titulo.textContent = 'Baja de Correos y Eliminación de Datos (Derecho al Olvido)';
        contenido.innerHTML = `
            <p style="margin-bottom: 0.75rem;">Si enviaste una solicitud de cotización y deseas dar de baja tu correo electrónico y eliminar tus registros de nuestra base de datos SQL, ingresa tu correo a continuación:</p>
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
        alert(`${data.mensaje} (Registros eliminados: ${data.registrosEliminados})`);
        cerrarModalLegal();
    } else {
        alert('No se encontró ningún registro activo con ese correo electrónico en la base de datos.');
    }
}

// =========================================================================
// FONDO INTERACTIVO DE PUNTOS MAGNÉTICOS ESTILO ANTIGRAVITY (Canvas 2D)
// =========================================================================
function inicializarPuntosMagneticos() {
    const canvas = document.getElementById('bg-dots');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let width = 0;
    let height = 0;
    let dots = [];
    const spacing = 34; // Separación en píxeles entre cada punto de la cuadrícula
    const maxDist = 160; // Radio de influencia magnética del cursor
    const mouse = { x: -1000, y: -1000 };

    function construirCuadricula() {
        const rect = canvas.parentElement.getBoundingClientRect();
        width = canvas.width = Math.max(rect.width, window.innerWidth);
        height = canvas.height = Math.max(rect.height, 360);
        dots = [];
        for (let x = spacing / 2; x < width; x += spacing) {
            for (let y = spacing / 2; y < height; y += spacing) {
                dots.push({ baseX: x, baseY: y, x: x, y: y });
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
        ctx.clearRect(0, 0, width, height);

        dots.forEach(dot => {
            const dx = mouse.x - dot.baseX;
            const dy = mouse.y - dot.baseY;
            const dist = Math.hypot(dx, dy);

            let radio = 1.8;
            let color = 'rgba(4, 24, 57, 0.45)'; // Azul Google suave en reposo

            if (dist < maxDist) {
                const force = (maxDist - dist) / maxDist;
                // Atracción magnética suave hacia el cursor
                dot.x += ((dot.baseX + dx * force * 0.35) - dot.x) * 0.2;
                dot.y += ((dot.baseY + dy * force * 0.35) - dot.y) * 0.2;
                radio = 1.8 + force * 1.8; // Crecen ligeramente al acercarse al mouse
                color = `rgba(56, 189, 248, ${0.5 + force * 0.5})`; // Brillo cian intenso cerca del cursor
            } else {
                // Retorno elástico a su posición original
                dot.x += (dot.baseX - dot.x) * 0.1;
                dot.y += (dot.baseY - dot.y) * 0.1;
            }

            ctx.beginPath();
            ctx.arc(dot.x, dot.y, radio, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.fill();
        });

        requestAnimationFrame(animarPuntos);
    }

    animarPuntos();
}

inicializarPuntosMagneticos();
inicializarBannerCookies();
inicializarOlasLunares();
cargarDatosDesdeSpringBoot();
