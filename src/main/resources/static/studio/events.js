// Módulo 6: Delegación de Eventos (CSP estricto), Selector de Color, Tilt 3D y Arranque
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
        const linkEl = e.target.closest('a[href]');
        if (linkEl && document.body.classList.contains('studio-full-preview')) {
            if (navegarHrefEnStudio(linkEl.getAttribute('href'))) return;
        }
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
    else if (act === 'toggle-panel') {
        const ws = document.querySelector('.studio-workspace');
        if (!ws) return;
        const cls = a === 'left' ? 'hide-left' : 'hide-right';
        const oculto = ws.classList.toggle(cls);
        el.classList.toggle('active', !oculto);
        try { localStorage.setItem('rolicode_studio_' + cls, oculto ? '1' : '0'); } catch (_) {}
    }
    else if (act === 'toggle-preview-full') {
        const activo = document.body.classList.toggle('studio-full-preview');
        document.getElementById('btn-exit-full-preview')?.classList.toggle('hidden', !activo);
        if (activo) {
            objetoSeleccionado = null;
            document.querySelectorAll('.st-obj-selected').forEach(x => x.classList.remove('st-obj-selected'));
        }
    }
    else if (act === 'switch-page') cambiarPaginaActiva(a);
    else if (act === 'add-page') agregarNuevaPagina();
    else if (act === 'del-page') { e.stopPropagation(); eliminarPaginaProyecto(a); }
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
    else if (act === 'save-my-tpl') guardarProyectoComoPlantilla();
    else if (act === 'load-my-tpl') cargarMiPlantillaGuardada(a);
    else if (act === 'export-my-tpl') descargarMiPlantillaJson(a);
    else if (act === 'del-my-tpl') eliminarMiPlantillaGuardada(a);
    else if (act === 'add-block') agregarBloque(a);
    else if (act === 'preview-theme') cambiarTemaPreviewSitio(a);
    else if (act === 'apply-theme-palette') aplicarPaletaSugerida(a);
    else if (act === 'create-gallery-page') crearVentanaGaleria(a || 'collections');
    else if (act === 'gal-filter') { e.stopPropagation(); filtrarGaleriaShowcaseVivo(a, b); }
    else if (act === 'gal-thumb') { e.stopPropagation(); intercambiarMiniaturaGaleriaVivo(a, Number(b), Number(c)); }
    else if (act === 'timed-pick') { e.stopPropagation(); activarTarjetaTimedVivo(a, Number(b)); }
    else if (act === 'timed-nav') { e.stopPropagation(); moverTarjetaTimedVivo(a, Number(b)); }
    else if (act === 'open-lightbox') { e.stopPropagation(); abrirLightboxGaleria(a, Number(b)); }
    else if (act === 'toggle-flip-card') { e.stopPropagation(); el.closest('.st-flip-card')?.classList.toggle('is-flipped'); }
    else if (act === 'close-lightbox') cerrarLightboxGaleria();
    else if (act === 'close-lightbox-backdrop') { if (e.target.id === 'studio-lightbox-modal') cerrarLightboxGaleria(); }
    else if (act === 'nav-lightbox') { e.stopPropagation(); navegarLightboxGaleria(Number(a || 1)); }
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
    if (e.key === 'ArrowLeft' && estadoLightboxStudio) { e.preventDefault(); navegarLightboxGaleria(-1); return; }
    if (e.key === 'ArrowRight' && estadoLightboxStudio) { e.preventDefault(); navegarLightboxGaleria(1); return; }
    if (e.key === 'Escape') {
        if (estadoLightboxStudio) {
            cerrarLightboxGaleria();
            return;
        }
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
        if (document.body.classList.contains('studio-full-preview')) {
            document.body.classList.remove('studio-full-preview');
            document.getElementById('btn-exit-full-preview')?.classList.add('hidden');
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
    else if (act === 'blk-field') { actualizarCampoBloque(a, el.value); if (a === 'galleryStyle' || a === 'lightboxLayout') renderInspector(); }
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
    else if (act === 'blk-field') { actualizarCampoBloque(a, el.value); if (a === 'galleryStyle' || a === 'lightboxLayout') renderInspector(); }
    else if (act === 'blk-bool') { actualizarCampoBloque(a, el.checked); if (a === 'mobileMenu' || a === 'autoplay' || a === 'flipCards') renderInspector(); }
    else if (act === 'shape-field') actualizarFormaBloque(Number(a), b, el.value);
    else if (act === 'shape-bool') actualizarFormaBloque(Number(a), b, el.checked);
    else if (act === 'free-field') actualizarElementoLibre(Number(a), b, el.value);
    else if (act === 'upload-blk-img') subirImagenBloque(el);
    else if (act === 'upload-item-img') subirImagenItem(Number(a), el);
    else if (act === 'upload-gal-thumb') subirMiniaturaGaleria(Number(a), Number(b), el);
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
    else if (act === 'navlink-page') {
        if (el.value) {
            actualizarLinkNavbar(Number(a), 'href', el.value);
            renderInspector();
        }
    }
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


// Arranque final una vez cargados todos los módulos
// Tooltip explicativo diferido (aparece tras mantener el cursor 3 segundos sobre un botón/apartado)
(function iniciarTooltipsDiferidosStudio() {
    const tip = document.createElement('div');
    tip.id = 'studio-delayed-tooltip';
    tip.className = 'studio-delayed-tooltip';
    tip.setAttribute('role', 'tooltip');
    document.body.appendChild(tip);

    let timer = null;
    let targetActivo = null;

    function ocultar() {
        if (timer) { clearTimeout(timer); timer = null; }
        targetActivo = null;
        tip.classList.remove('is-visible');
    }

    function obtenerTextoAyuda(el) {
        if (!el) return '';
        const small = el.querySelector('small');
        if (small && small.textContent.trim()) return small.textContent.trim();
        if (el.dataset.help) return el.dataset.help;
        if (el.dataset.origTitle) return el.dataset.origTitle;
        if (el.getAttribute('title')) {
            el.dataset.origTitle = el.getAttribute('title');
            el.removeAttribute('title');
            return el.dataset.origTitle;
        }
        return '';
    }

    document.addEventListener('mouseover', (e) => {
        const cand = e.target.closest('.lib-item, .tpl-card, [data-help], .studio-topbar [title], .studio-topbar [data-orig-title], .inspector-tabs [title]');
        if (cand === targetActivo) return;
        ocultar();
        if (!cand) return;
        const texto = obtenerTextoAyuda(cand);
        if (!texto) return;
        targetActivo = cand;
        timer = setTimeout(() => {
            if (targetActivo !== cand) return;
            tip.textContent = texto;
            tip.classList.add('is-visible');
            const r = cand.getBoundingClientRect();
            const tw = tip.offsetWidth || 240;
            const th = tip.offsetHeight || 56;
            let left = r.right + 10;
            if (left + tw > window.innerWidth - 12) left = Math.max(12, r.left - tw - 10);
            if (r.top < 75) left = Math.max(12, Math.min(window.innerWidth - tw - 12, r.left));
            let top = r.top < 75 ? (r.bottom + 8) : Math.max(12, Math.min(window.innerHeight - th - 12, r.top));
            tip.style.left = `${left}px`;
            tip.style.top = `${top}px`;
        }, 3000);
    });

    document.addEventListener('mouseout', (e) => {
        if (!targetActivo) return;
        const rel = e.relatedTarget;
        if (!rel || !targetActivo.contains(rel)) ocultar();
    });
    document.addEventListener('mousedown', ocultar);
    document.addEventListener('scroll', ocultar, true);
})();

// =========================================================================
// DRAG & DROP DESDE PC Y CTRL+V DIRECTO EN CUALQUIER CUADRO DE IMAGEN
// =========================================================================
let ultimoDropzoneImgActivo = null;

function inyectarArchivoEnInputFile(fileInput, file) {
    if (!fileInput || !file) return false;
    try {
        const dt = new DataTransfer();
        dt.items.add(file);
        fileInput.files = dt.files;
        fileInput.dispatchEvent(new Event('change', { bubbles: true }));
        return true;
    } catch {
        return false;
    }
}

function pegarArchivoEnDropzoneActivo(file) {
    if (!file) return false;
    // Si el modal de Biblioteca está abierto, sube directo a la Biblioteca
    const mMed = document.getElementById('modal-media');
    if (mMed && !mMed.classList.contains('hidden')) {
        const inpMed = mMed.querySelector('input[type="file"]');
        if (inpMed && inyectarArchivoEnInputFile(inpMed, file)) return true;
    }
    if (!ultimoDropzoneImgActivo || !document.body.contains(ultimoDropzoneImgActivo)) {
        ultimoDropzoneImgActivo = null;
        return false;
    }
    const inp = ultimoDropzoneImgActivo.querySelector('input[type="file"]');
    if (!inp) return false;
    return inyectarArchivoEnInputFile(inp, file);
}

(function iniciarDragDropImagenesStudio() {
    const DROP_SEL = '.img-upload-box, .st-gal-thumb-slot, #modal-media .modal-box, .st-selectable-card[data-b="item"], .canvas-block';
    let currentHoverZone = null;

    const limpiarHover = () => {
        if (currentHoverZone) {
            currentHoverZone.classList.remove('is-drop-hover');
            currentHoverZone = null;
        }
    };

    // Rastrea qué cuadro de imagen tiene el foco o el cursor para Ctrl+V preciso
    document.addEventListener('mouseover', (e) => {
        const box = e.target.closest?.('.img-upload-box, .st-gal-thumb-slot');
        if (box) ultimoDropzoneImgActivo = box;
    });
    document.addEventListener('mousedown', (e) => {
        const box = e.target.closest?.('.img-upload-box, .st-gal-thumb-slot');
        document.querySelectorAll('.is-paste-target').forEach(x => x.classList.remove('is-paste-target'));
        if (box) {
            ultimoDropzoneImgActivo = box;
            box.classList.add('is-paste-target');
        } else {
            ultimoDropzoneImgActivo = null;
        }
    });

    const tieneArchivos = (ev) => {
        const types = ev.dataTransfer?.types;
        return types && Array.from(types).includes('Files');
    };

    window.addEventListener('dragover', (e) => {
        if (!tieneArchivos(e)) return;
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
        const zone = e.target.closest?.(DROP_SEL);
        if (zone !== currentHoverZone) {
            limpiarHover();
            if (zone) {
                zone.classList.add('is-drop-hover');
                currentHoverZone = zone;
            }
        }
    });

    window.addEventListener('dragleave', (e) => {
        if (e.relatedTarget === null) limpiarHover();
    });

    window.addEventListener('drop', (e) => {
        if (!tieneArchivos(e)) return;
        e.preventDefault();
        const zone = e.target.closest?.(DROP_SEL) || currentHoverZone;
        limpiarHover();
        const files = Array.from(e.dataTransfer?.files || []).filter(f => f.type.startsWith('image/') || /\.svg$/i.test(f.name));
        if (!files.length || !zone) return;

        // Caso 1: Cuadro de imagen del Inspector o slot de miniatura o Modal Biblioteca
        const inp = zone.querySelector('input[type="file"]');
        if (inp && (zone.matches('.img-upload-box, .st-gal-thumb-slot') || zone.closest('#modal-media'))) {
            if (zone.closest('#modal-media') && files.length > 1) {
                try {
                    const dt = new DataTransfer();
                    files.forEach(f => dt.items.add(f));
                    inp.files = dt.files;
                    inp.dispatchEvent(new Event('change', { bubbles: true }));
                    return;
                } catch { /* fallback 1 archivo */ }
            }
            inyectarArchivoEnInputFile(inp, files[0]);
            return;
        }

        // Caso 2: Soltar directo sobre una tarjeta de galería / catálogo / beneficios en el lienzo
        if (zone.matches('.st-selectable-card[data-b="item"]')) {
            const blkId = zone.dataset.a;
            const itemIdx = Number(zone.dataset.c);
            const blk = proyecto?.blocks.find(x => x.id === blkId);
            if (blk && blk.items?.[itemIdx]) {
                comprimirImagenADataUrl(files[0], (dataUrl) => {
                    blk.items[itemIdx].image = registrarMediaEnProyecto(dataUrl, files[0].name || 'imagen-soltada.webp');
                    renderCanvas();
                    if (bloqueSeleccionadoId === blkId) renderInspector();
                });
            }
            return;
        }

        // Caso 3: Soltar directo sobre un bloque del lienzo
        if (zone.matches('.canvas-block')) {
            const blkId = zone.dataset.blockId || zone.dataset.a;
            const blk = proyecto?.blocks.find(x => x.id === blkId);
            if (blk) {
                comprimirImagenADataUrl(files[0], (dataUrl) => {
                    const ref = registrarMediaEnProyecto(dataUrl, files[0].name || 'imagen-bloque.webp');
                    if (blk.type === 'gallery') {
                        blk.items.push({ title: `Foto ${blk.items.length + 1}`, image: ref });
                    } else if (blk.type === 'navbar') {
                        blk.logoImage = ref;
                    } else {
                        blk.image = ref;
                    }
                    bloqueSeleccionadoId = blkId;
                    renderCanvas();
                    renderInspector();
                });
            }
        }
    });
})();

// =========================================================================
// REORDENAMIENTO POR ARRASTRE DE PESTAÑAS EN EL INSPECTOR (GALERÍAS, CARDS)
// =========================================================================
(function iniciarReordenarTarjetasInspector() {
    let dragInfo = null; // { blockId, tipo, fromIdx, cardEl }
    let hoverCard = null;
    let dropAfter = false;

    const limpiarIndicadores = () => {
        if (hoverCard) {
            hoverCard.classList.remove('is-drop-before', 'is-drop-after');
            hoverCard = null;
        }
    };

    document.addEventListener('dragstart', (e) => {
        const head = e.target.closest?.('.shape-card-head[draggable="true"]');
        if (!head) return;
        const card = head.closest('.item-editor-box[data-reorder-blk]');
        if (!card) return;
        dragInfo = {
            blockId: card.dataset.reorderBlk,
            tipo: card.dataset.reorderTipo,
            fromIdx: Number(card.dataset.reorderIdx),
            cardEl: card
        };
        card.classList.add('is-reordering');
        if (e.dataTransfer) {
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', `${dragInfo.tipo}:${dragInfo.fromIdx}`);
        }
    });

    document.addEventListener('dragover', (e) => {
        if (!dragInfo) return;
        const target = e.target.closest?.('.item-editor-box[data-reorder-blk]');
        if (!target || target === dragInfo.cardEl) return;
        if (target.dataset.reorderBlk !== dragInfo.blockId || target.dataset.reorderTipo !== dragInfo.tipo) return;
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
        const rect = target.getBoundingClientRect();
        const isAfter = (e.clientY - rect.top) > rect.height / 2;
        if (hoverCard !== target || dropAfter !== isAfter) {
            limpiarIndicadores();
            hoverCard = target;
            dropAfter = isAfter;
            target.classList.add(isAfter ? 'is-drop-after' : 'is-drop-before');
        }
    });

    document.addEventListener('drop', (e) => {
        if (!dragInfo) return;
        const target = e.target.closest?.('.item-editor-box[data-reorder-blk]') || hoverCard;
        const info = dragInfo;
        const after = dropAfter;
        dragInfo = null;
        info.cardEl?.classList.remove('is-reordering');
        limpiarIndicadores();
        if (!target || target === info.cardEl) return;
        if (target.dataset.reorderBlk !== info.blockId || target.dataset.reorderTipo !== info.tipo) return;
        e.preventDefault();
        let toIdx = Number(target.dataset.reorderIdx);
        if (after && toIdx < info.fromIdx) toIdx += 1;
        else if (!after && toIdx > info.fromIdx) toIdx -= 1;
        if (toIdx !== info.fromIdx) {
            reordenarElementoDeBloque(info.blockId, info.tipo, info.fromIdx, toIdx);
        }
    });

    document.addEventListener('dragend', () => {
        if (dragInfo?.cardEl) dragInfo.cardEl.classList.remove('is-reordering');
        dragInfo = null;
        limpiarIndicadores();
    });
})();

aplicarTemaStudio(localStorage.getItem('rolicode_studio_theme') || 'dark');
try {
    const ws = document.querySelector('.studio-workspace');
    if (ws && localStorage.getItem('rolicode_studio_hide-left') === '1') {
        ws.classList.add('hide-left');
        document.getElementById('btn-toggle-left')?.classList.remove('active');
    }
    if (ws && localStorage.getItem('rolicode_studio_hide-right') === '1') {
        ws.classList.add('hide-right');
        document.getElementById('btn-toggle-right')?.classList.remove('active');
    }
} catch (_) {}

// Auto-restaura sesión si ya autenticó en esta pestaña
if (sessionStorage.getItem('rolicode_studio_ok') === '1') {
    mostrarWorkspace();
}
