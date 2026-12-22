(() => {
  'use strict';

  const STORAGE_DEVICE_KEY = 'rolicode_quiz_device_id';
  const LETTERS = ['A', 'B', 'C', 'D'];
  const CATEGORY_ICONS = {
    POO: '🧩',
    JAVA_CORE: '☕',
    SPRING_BOOT: '🍃',
    JPA: '🗄️',
    TESTING: '🧪',
    KAFKA: '⚡',
    PATRONES: '🏗️',
    SQL: '🧮',
    SEGURIDAD: '🔐',
    ARQUITECTURA_API: '🌐',
    COMUNICACION: '🗣️'
  };

  const state = {
    dispositivoId: obtenerOCrearDispositivoId(),
    modo: 'ESTUDIO',
    categoriaFiltro: null,
    preguntas: [],
    indiceActual: 0,
    aciertos: 0,
    segundos: 0,
    timerId: null,
    bloqueado: false,
    warmupItems: [],
    warmupIndex: 0,
    warmupPreguntasPendientes: []
  };

  const els = {
    views: {
      home: document.getElementById('view-home'),
      warmup: document.getElementById('view-warmup'),
      quiz: document.getElementById('view-quiz'),
      result: document.getElementById('view-result'),
      history: document.getElementById('view-history'),
      glossary: document.getElementById('view-glossary')
    },
    statTotal: document.getElementById('stat-total'),
    statSesiones: document.getElementById('stat-sesiones'),
    statFallos: document.getElementById('stat-fallos'),
    selectDificultad: document.getElementById('select-dificultad'),
    selectCantidad: document.getElementById('select-cantidad'),
    btnStartEntrevista: document.getElementById('btn-start-entrevista'),
    btnRepasoLigero: document.getElementById('btn-repaso-ligero'),
    categoriasGrid: document.getElementById('categorias-grid'),
    btnExitWarmup: document.getElementById('btn-exit-warmup'),
    warmupProgressText: document.getElementById('warmup-progress-text'),
    warmupProgressBar: document.getElementById('warmup-progress-bar'),
    wCategoria: document.getElementById('w-categoria'),
    wTermino: document.getElementById('w-termino'),
    wResumen: document.getElementById('w-resumen'),
    wAnalogia: document.getElementById('w-analogia'),
    wCodigo: document.getElementById('w-codigo'),
    wFrase: document.getElementById('w-frase'),
    btnWarmupPrev: document.getElementById('btn-warmup-prev'),
    btnWarmupNext: document.getElementById('btn-warmup-next'),
    btnWarmupStartQuiz: document.getElementById('btn-warmup-start-quiz'),
    glossaryCount: document.getElementById('glossary-count'),
    pendingCount: document.getElementById('pending-count'),
    glossarySearch: document.getElementById('glossary-search'),
    glossaryCategory: document.getElementById('glossary-category'),
    glossaryList: document.getElementById('glossary-list'),
    pendingList: document.getElementById('pending-list'),
    tabDictAll: document.getElementById('tab-dict-all'),
    tabDictPending: document.getElementById('tab-dict-pending'),
    dictAllPanel: document.getElementById('dict-all-panel'),
    dictPendingPanel: document.getElementById('dict-pending-panel'),
    btnToggleSuggest: document.getElementById('btn-toggle-suggest'),
    btnCancelSuggest: document.getElementById('btn-cancel-suggest'),
    formSuggestTerm: document.getElementById('form-suggest-term'),
    sugCategoria: document.getElementById('sug-categoria'),
    sugTermino: document.getElementById('sug-termino'),
    sugResumen: document.getElementById('sug-resumen'),
    sugAnalogia: document.getElementById('sug-analogia'),
    sugCodigo: document.getElementById('sug-codigo'),
    sugFrase: document.getElementById('sug-frase'),
    btnExitQuiz: document.getElementById('btn-exit-quiz'),
    quizProgressText: document.getElementById('quiz-progress-text'),
    quizProgressBar: document.getElementById('quiz-progress-bar'),
    quizTimer: document.getElementById('quiz-timer'),
    qCategoria: document.getElementById('q-categoria'),
    qDificultad: document.getElementById('q-dificultad'),
    qCodigo: document.getElementById('q-codigo'),
    qEnunciado: document.getElementById('q-enunciado'),
    qCodigoEjemplo: document.getElementById('q-codigo-ejemplo'),
    qOpciones: document.getElementById('q-opciones'),
    qFeedback: document.getElementById('q-feedback'),
    feedbackBadge: document.getElementById('feedback-badge'),
    feedbackExplicacion: document.getElementById('feedback-explicacion'),
    feedbackTip: document.getElementById('feedback-tip'),
    btnNextQuestion: document.getElementById('btn-next-question'),
    resultModoPill: document.getElementById('result-modo-pill'),
    resultPorcentaje: document.getElementById('result-porcentaje'),
    resultTitulo: document.getElementById('result-titulo'),
    resultDetalle: document.getElementById('result-detalle'),
    btnRetryFallos: document.getElementById('btn-retry-fallos'),
    btnBackHome: document.getElementById('btn-back-home'),
    historyList: document.getElementById('history-list'),
    btnRefreshHistory: document.getElementById('btn-refresh-history'),
    navButtons: document.querySelectorAll('.nav-item'),
    toast: document.getElementById('toast')
  };

  function obtenerOCrearDispositivoId() {
    let id = localStorage.getItem(STORAGE_DEVICE_KEY);
    if (!id) {
      id = (typeof crypto !== 'undefined' && crypto.randomUUID)
        ? crypto.randomUUID()
        : 'dev-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10);
      localStorage.setItem(STORAGE_DEVICE_KEY, id);
    }
    return id;
  }

  function mostrarToast(mensaje) {
    els.toast.textContent = mensaje;
    els.toast.classList.remove('hidden');
    window.clearTimeout(mostrarToast._t);
    mostrarToast._t = window.setTimeout(() => els.toast.classList.add('hidden'), 2800);
  }

  function cambiarVista(nombreVista, navActivo) {
    Object.entries(els.views).forEach(([key, el]) => {
      el.classList.toggle('active', key === nombreVista);
    });
    if (navActivo) {
      els.navButtons.forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.nav === navActivo);
      });
    }
  }

  function formatearTiempo(seg) {
    const m = String(Math.floor(seg / 60)).padStart(2, '0');
    const s = String(seg % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function detenerCronometro() {
    if (state.timerId) {
      window.clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function iniciarCronometro() {
    detenerCronometro();
    state.segundos = 0;
    els.quizTimer.textContent = '00:00';
    state.timerId = window.setInterval(() => {
      state.segundos += 1;
      els.quizTimer.textContent = formatearTiempo(state.segundos);
    }, 1000);
  }

  async function cargarResumen() {
    try {
      const res = await fetch(`/api/trivia/resumen?dispositivoId=${encodeURIComponent(state.dispositivoId)}`);
      if (!res.ok) throw new Error('Error al cargar el resumen');
      const data = await res.json();

      els.statTotal.textContent = data.totalPreguntas;
      els.statSesiones.textContent = data.sesionesCompletadas;
      els.statFallos.textContent = data.fallosPendientes;

      els.categoriasGrid.innerHTML = '';
      if (els.glossaryCategory.options.length <= 1) {
        data.categorias.forEach((cat) => {
          const opt = document.createElement('option');
          opt.value = cat.clave;
          opt.textContent = cat.titulo;
          els.glossaryCategory.appendChild(opt);

          const optForm = document.createElement('option');
          optForm.value = cat.clave;
          optForm.textContent = cat.titulo;
          els.sugCategoria.appendChild(optForm);
        });
      }
      data.categorias.forEach((cat) => {
        const icon = CATEGORY_ICONS[cat.clave] || '📘';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cat-card';
        btn.innerHTML = `
          <div class="cat-left">
            <span class="cat-icon" aria-hidden="true">${icon}</span>
            <div class="cat-info">
              <h4>${escaparHtml(cat.titulo)}</h4>
              <p>${escaparHtml(cat.descripcion)}</p>
            </div>
          </div>
          <div class="cat-right">
            <span class="cat-count">${cat.totalPreguntas}</span>
            <span class="cat-arrow" aria-hidden="true">›</span>
          </div>
        `;
        btn.addEventListener('click', () => iniciarSesion('ESTUDIO', cat.clave));
        els.categoriasGrid.appendChild(btn);
      });
    } catch (err) {
      els.categoriasGrid.innerHTML = '<div class="empty-state">No pudimos cargar el temario en este momento. Intenta recargar en unos segundos.</div>';
    }
  }

  async function iniciarSesion(modo, categoria = null) {
    const dificultad = els.selectDificultad.value;
    const cantidad = els.selectCantidad.value;

    const params = new URLSearchParams({
      modo,
      cantidad,
      dispositivoId: state.dispositivoId
    });
    if (categoria) params.set('categoria', categoria);
    if (dificultad && modo !== 'REPASO_ERRORES') params.set('dificultad', dificultad);

    try {
      const res = await fetch(`/api/trivia/sesion?${params.toString()}`);
      if (!res.ok) throw new Error('No se pudo crear la sesión');
      const preguntas = await res.json();

      if (!preguntas.length) {
        mostrarToast(
          modo === 'REPASO_ERRORES'
            ? '¡Excelente! No tienes fallos pendientes por repasar.'
            : 'No hay preguntas disponibles para ese filtro.'
        );
        return;
      }

      state.modo = modo;
      state.categoriaFiltro = categoria;
      state.preguntas = preguntas;
      state.indiceActual = 0;
      state.aciertos = 0;
      state.bloqueado = false;

      cambiarVista('quiz', modo === 'ENTREVISTA' ? 'entrevista' : (modo === 'REPASO_ERRORES' ? 'repaso' : 'home'));
      iniciarCronometro();
      renderizarPreguntaActual();
    } catch (err) {
      mostrarToast('Error al iniciar la sesión de preguntas.');
    }
  }

  function renderizarPreguntaActual() {
    const p = state.preguntas[state.indiceActual];
    const total = state.preguntas.length;

    state.bloqueado = false;
    els.quizProgressText.textContent = `${state.indiceActual + 1} / ${total}`;
    els.quizProgressBar.style.width = `${((state.indiceActual + 1) / total) * 100}%`;

    els.qCategoria.textContent = p.categoriaTitulo;
    els.qDificultad.textContent = p.dificultad;
    els.qCodigo.textContent = p.codigo;
    els.qEnunciado.textContent = p.enunciado;

    if (p.codigoEjemplo) {
      els.qCodigoEjemplo.querySelector('code').textContent = p.codigoEjemplo;
      els.qCodigoEjemplo.classList.remove('hidden');
    } else {
      els.qCodigoEjemplo.classList.add('hidden');
    }

    els.qFeedback.classList.add('hidden');
    els.qOpciones.innerHTML = '';

    p.opciones.forEach((texto, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option-btn';
      btn.innerHTML = `<span class="option-letter">${LETTERS[idx]}</span><span>${escaparHtml(texto)}</span>`;
      btn.addEventListener('click', () => responderPregunta(idx, btn));
      els.qOpciones.appendChild(btn);
    });

    els.btnNextQuestion.textContent =
      state.indiceActual === total - 1 ? 'Ver resultado final →' : 'Siguiente pregunta →';
  }

  async function responderPregunta(indiceSeleccionado, botonSeleccionado) {
    if (state.bloqueado) return;
    state.bloqueado = true;

    const p = state.preguntas[state.indiceActual];
    const botones = Array.from(els.qOpciones.querySelectorAll('.option-btn'));
    botones.forEach((b) => { b.disabled = true; });

    try {
      const res = await fetch('/api/trivia/validar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          preguntaId: p.id,
          indiceSeleccionado,
          dispositivoId: state.dispositivoId
        })
      });
      if (!res.ok) throw new Error('Error validando respuesta');
      const data = await res.json();

      if (data.correcta) {
        state.aciertos += 1;
        botonSeleccionado.classList.add('correct');
        els.feedbackBadge.textContent = '✓ ¡Respuesta correcta!';
        els.feedbackBadge.className = 'feedback-badge ok';
        els.feedbackExplicacion.textContent = data.explicacion;
      } else {
        botonSeleccionado.classList.add('wrong');
        if (botones[data.indiceCorrecto]) {
          botones[data.indiceCorrecto].classList.add('correct');
        }
        const textoElegida = p.opciones[indiceSeleccionado] || '';
        const textoCorrecta = p.opciones[data.indiceCorrecto] || '';
        els.feedbackBadge.textContent = '✕ Respuesta incorrecta';
        els.feedbackBadge.className = 'feedback-badge err';
        els.feedbackExplicacion.textContent =
          `Elegiste ${LETTERS[indiceSeleccionado]} ("${textoElegida}"), pero no es la adecuada aquí. ` +
          `La correcta es ${LETTERS[data.indiceCorrecto]} ("${textoCorrecta}") porque: ${data.explicacion}`;
      }

      els.feedbackTip.textContent = data.tipEntrevista;
      els.statFallos.textContent = data.fallosPendientes;
      els.qFeedback.classList.remove('hidden');
      els.qFeedback.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch (err) {
      state.bloqueado = false;
      botones.forEach((b) => { b.disabled = false; });
      mostrarToast('No se pudo validar tu respuesta. Reintenta.');
    }
  }

  async function avanzarOSalirResultado() {
    if (state.indiceActual < state.preguntas.length - 1) {
      state.indiceActual += 1;
      renderizarPreguntaActual();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    detenerCronometro();
    const total = state.preguntas.length;
    const porcentaje = Math.round((state.aciertos * 100) / total);

    els.resultModoPill.textContent = state.modo.replace('_', ' ');
    els.resultPorcentaje.textContent = `${porcentaje}%`;
    els.resultTitulo.textContent =
      porcentaje >= 80 ? '¡Nivel de entrevista sólido!' :
      porcentaje >= 60 ? 'Buen avance, afina los detalles' :
      'Sigue practicando, usa el Repaso';
    els.resultDetalle.textContent =
      `Acertaste ${state.aciertos} de ${total} preguntas en ${formatearTiempo(state.segundos)}.`;

    cambiarVista('result', 'home');

    try {
      await fetch('/api/trivia/intentos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dispositivoId: state.dispositivoId,
          modo: state.modo,
          categoriaFiltro: state.categoriaFiltro,
          totalPreguntas: total,
          aciertos: state.aciertos,
          tiempoSegundos: state.segundos
        })
      });
      await cargarResumen();
    } catch (_) {
      // No bloquea la pantalla de resultados si falla el guardado
    }
  }

  async function cargarHistorial() {
    try {
      const res = await fetch(`/api/trivia/intentos?dispositivoId=${encodeURIComponent(state.dispositivoId)}`);
      if (!res.ok) throw new Error('Error cargando historial');
      const items = await res.json();

      if (!items.length) {
        els.historyList.innerHTML = '<div class="empty-state">Aún no has completado sesiones en este dispositivo.</div>';
        return;
      }

      els.historyList.innerHTML = items.map((item) => {
        const fecha = item.fechaCreacion ? new Date(item.fechaCreacion).toLocaleString('es-MX', {
          day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
        }) : '';
        const etiqueta = item.categoriaFiltro ? `${item.modo} · ${item.categoriaFiltro}` : item.modo;
        return `
          <div class="history-item">
            <div>
              <strong>${escaparHtml(etiqueta)}</strong>
              <div class="history-meta">${item.aciertos}/${item.totalPreguntas} aciertos · ${formatearTiempo(item.tiempoSegundos)} · ${escaparHtml(fecha)}</div>
            </div>
            <span class="history-score">${item.porcentaje}%</span>
          </div>
        `;
      }).join('');
    } catch (_) {
      els.historyList.innerHTML = '<div class="empty-state">No se pudo cargar el historial.</div>';
    }
  }

  function escaparHtml(str) {
    return String(str)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  function abrirSesionConPreguntas(modo, categoria, preguntas) {
    state.modo = modo;
    state.categoriaFiltro = categoria;
    state.preguntas = preguntas;
    state.indiceActual = 0;
    state.aciertos = 0;
    state.bloqueado = false;

    cambiarVista('quiz', modo === 'ENTREVISTA' ? 'entrevista' : (modo === 'REPASO_ERRORES' ? 'repaso' : 'home'));
    iniciarCronometro();
    renderizarPreguntaActual();
  }

  async function iniciarRepasoLigeroAntesDeEntrevista() {
    const dificultad = els.selectDificultad.value;
    const cantidad = els.selectCantidad.value;

    const params = new URLSearchParams({
      modo: 'ENTREVISTA',
      cantidad,
      dispositivoId: state.dispositivoId
    });
    if (dificultad) params.set('dificultad', dificultad);

    try {
      const resPreg = await fetch(`/api/trivia/sesion?${params.toString()}`);
      if (!resPreg.ok) throw new Error('No se pudo preparar la entrevista');
      const preguntas = await resPreg.json();
      if (!preguntas.length) {
        mostrarToast('No hay preguntas disponibles para ese nivel.');
        return;
      }

      const categoriasUnicas = [...new Set(preguntas.map((p) => p.categoria))];
      const warmupParams = new URLSearchParams({ limite: '6' });
      categoriasUnicas.forEach((c) => warmupParams.append('categorias', c));

      const resWarmup = await fetch(`/api/trivia/repaso-ligero?${warmupParams.toString()}`);
      if (!resWarmup.ok) throw new Error('No se pudo cargar el repaso ligero');
      const conceptos = await resWarmup.json();

      state.warmupPreguntasPendientes = preguntas;
      state.warmupItems = conceptos;
      state.warmupIndex = 0;

      cambiarVista('warmup', 'entrevista');
      renderizarTarjetaWarmup();
    } catch (_) {
      mostrarToast('No se pudo cargar el repaso ligero.');
    }
  }

  function renderizarTarjetaWarmup() {
    const item = state.warmupItems[state.warmupIndex];
    const total = state.warmupItems.length;
    if (!item) return;

    els.warmupProgressText.textContent = `Concepto ${state.warmupIndex + 1} / ${total}`;
    els.warmupProgressBar.style.width = `${((state.warmupIndex + 1) / total) * 100}%`;
    els.wCategoria.textContent = item.categoriaTitulo;
    els.wTermino.textContent = item.termino;
    els.wResumen.textContent = item.resumenSencillo;
    els.wAnalogia.textContent = item.analogia;
    els.wCodigo.querySelector('code').textContent = item.ejemploCodigo;
    els.wFrase.textContent = item.fraseEntrevista;

    els.btnWarmupPrev.disabled = state.warmupIndex === 0;
    els.btnWarmupNext.disabled = state.warmupIndex === total - 1;
  }

  async function cargarGlosario() {
    const params = new URLSearchParams();
    if (els.glossaryCategory.value) params.set('categoria', els.glossaryCategory.value);
    if (els.glossarySearch.value.trim()) params.set('q', els.glossarySearch.value.trim());

    try {
      const res = await fetch(`/api/trivia/glosario?${params.toString()}`);
      if (!res.ok) throw new Error('Error al cargar glosario');
      const items = await res.json();
      els.glossaryCount.textContent = `${items.length}`;

      if (!items.length) {
        els.glossaryList.innerHTML = '<div class="empty-state">No se encontraron conceptos con ese filtro.</div>';
        return;
      }

      els.glossaryList.innerHTML = items.map((item) => `
        <article class="glossary-item">
          <div class="question-meta">
            <span class="tag">${escaparHtml(item.categoriaTitulo)}</span>
          </div>
          <h4>${escaparHtml(item.termino)}</h4>
          <p>${escaparHtml(item.resumenSencillo)}</p>
          <div class="analogy-box">
            <strong>💡 Ejemplo sencillo:</strong>
            <p>${escaparHtml(item.analogia)}</p>
          </div>
          <pre class="code-block"><code>${escaparHtml(item.ejemploCodigo)}</code></pre>
          <div class="tip-box">
            <strong>🎤 Cómo decirlo en entrevista:</strong>
            <p>${escaparHtml(item.fraseEntrevista)}</p>
          </div>
        </article>
      `).join('');
    } catch (_) {
      els.glossaryList.innerHTML = '<div class="empty-state">No pudimos cargar el diccionario en este momento.</div>';
    }
  }

  async function cargarSugerenciasPendientes() {
    try {
      const res = await fetch('/api/trivia/glosario/sugerencias');
      if (!res.ok) throw new Error('Error al cargar sugerencias');
      const items = await res.json();
      els.pendingCount.textContent = `${items.length}`;

      if (!items.length) {
        els.pendingList.innerHTML = '<div class="empty-state">No hay sugerencias pendientes. Pulsa "+ Sugerir" para agregar un término nuevo.</div>';
        return;
      }

      els.pendingList.innerHTML = '';
      items.forEach((item) => {
        const card = document.createElement('article');
        card.className = 'glossary-item';
        card.innerHTML = `
          <div class="question-meta">
            <span class="tag">${escaparHtml(item.categoriaTitulo)}</span>
            <span class="tag tag-level">Pendiente</span>
          </div>
          <h4>${escaparHtml(item.termino)}</h4>
          <p>${escaparHtml(item.resumenSencillo)}</p>
          ${item.analogia ? `<div class="analogy-box"><strong>💡 Analogía:</strong><p>${escaparHtml(item.analogia)}</p></div>` : ''}
          ${item.ejemploCodigo ? `<pre class="code-block"><code>${escaparHtml(item.ejemploCodigo)}</code></pre>` : ''}
          <div class="pending-actions">
            <button type="button" class="btn-accept">✓ Aceptar</button>
            <button type="button" class="btn-danger-outline">✕ Descartar</button>
          </div>
        `;
        card.querySelector('.btn-accept').addEventListener('click', () => aprobarSugerencia(item.id));
        card.querySelector('.btn-danger-outline').addEventListener('click', () => descartarSugerencia(item.id));
        els.pendingList.appendChild(card);
      });
    } catch (_) {
      els.pendingList.innerHTML = '<div class="empty-state">No pudimos cargar las sugerencias pendientes.</div>';
    }
  }

  async function enviarSugerencia(event) {
    event.preventDefault();
    const payload = {
      categoria: els.sugCategoria.value,
      termino: els.sugTermino.value.trim(),
      resumenSencillo: els.sugResumen.value.trim(),
      analogia: els.sugAnalogia.value.trim() || null,
      ejemploCodigo: els.sugCodigo.value.trim() || null,
      fraseEntrevista: els.sugFrase.value.trim() || null
    };
    if (!payload.termino || !payload.resumenSencillo) {
      mostrarToast('Completa el término y la explicación sencilla.');
      return;
    }
    try {
      const res = await fetch('/api/trivia/glosario/sugerencias', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Error guardando sugerencia');
      els.formSuggestTerm.reset();
      els.formSuggestTerm.classList.add('hidden');
      mostrarToast('Sugerencia guardada. Revísala en la pestaña Sugerencias.');
      cambiarTabDiccionario('pending');
      await cargarSugerenciasPendientes();
    } catch (_) {
      mostrarToast('No pudimos guardar tu sugerencia.');
    }
  }

  async function aprobarSugerencia(id) {
    try {
      const res = await fetch(`/api/trivia/glosario/sugerencias/${id}/aprobar`, { method: 'PATCH' });
      if (!res.ok) throw new Error('Error aprobando');
      mostrarToast('✓ Término aceptado y agregado al diccionario.');
      await Promise.all([cargarSugerenciasPendientes(), cargarGlosario()]);
    } catch (_) {
      mostrarToast('No pudimos aceptar la sugerencia.');
    }
  }

  async function descartarSugerencia(id) {
    try {
      const res = await fetch(`/api/trivia/glosario/sugerencias/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Error descartando');
      mostrarToast('Sugerencia descartada.');
      await cargarSugerenciasPendientes();
    } catch (_) {
      mostrarToast('No pudimos descartar la sugerencia.');
    }
  }

  function cambiarTabDiccionario(tab) {
    const esPendientes = tab === 'pending';
    els.tabDictAll.classList.toggle('active', !esPendientes);
    els.tabDictAll.setAttribute('aria-selected', String(!esPendientes));
    els.tabDictPending.classList.toggle('active', esPendientes);
    els.tabDictPending.setAttribute('aria-selected', String(esPendientes));
    els.dictAllPanel.classList.toggle('hidden', esPendientes);
    els.dictPendingPanel.classList.toggle('hidden', !esPendientes);
  }

  function registrarEventos() {
    els.btnStartEntrevista.addEventListener('click', () => iniciarSesion('ENTREVISTA'));
    els.btnRepasoLigero.addEventListener('click', iniciarRepasoLigeroAntesDeEntrevista);
    els.btnExitWarmup.addEventListener('click', () => {
      cambiarVista('home', 'home');
      cargarResumen();
    });
    els.btnWarmupPrev.addEventListener('click', () => {
      if (state.warmupIndex > 0) {
        state.warmupIndex -= 1;
        renderizarTarjetaWarmup();
      }
    });
    els.btnWarmupNext.addEventListener('click', () => {
      if (state.warmupIndex < state.warmupItems.length - 1) {
        state.warmupIndex += 1;
        renderizarTarjetaWarmup();
      }
    });
    els.btnWarmupStartQuiz.addEventListener('click', () => {
      if (state.warmupPreguntasPendientes.length) {
        abrirSesionConPreguntas('ENTREVISTA', null, state.warmupPreguntasPendientes);
      } else {
        iniciarSesion('ENTREVISTA');
      }
    });
    els.glossarySearch.addEventListener('input', cargarGlosario);
    els.glossaryCategory.addEventListener('change', cargarGlosario);
    els.btnToggleSuggest.addEventListener('click', () => els.formSuggestTerm.classList.toggle('hidden'));
    els.btnCancelSuggest.addEventListener('click', () => els.formSuggestTerm.classList.add('hidden'));
    els.formSuggestTerm.addEventListener('submit', enviarSugerencia);
    els.tabDictAll.addEventListener('click', () => {
      cambiarTabDiccionario('all');
      cargarGlosario();
    });
    els.tabDictPending.addEventListener('click', () => {
      cambiarTabDiccionario('pending');
      cargarSugerenciasPendientes();
    });

    els.btnNextQuestion.addEventListener('click', avanzarOSalirResultado);
    els.btnExitQuiz.addEventListener('click', () => {
      detenerCronometro();
      cambiarVista('home', 'home');
      cargarResumen();
    });
    els.btnBackHome.addEventListener('click', () => {
      cambiarVista('home', 'home');
      cargarResumen();
    });
    els.btnRetryFallos.addEventListener('click', () => iniciarSesion('REPASO_ERRORES'));
    els.btnRefreshHistory.addEventListener('click', cargarHistorial);

    els.navButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.nav;
        detenerCronometro();
        if (target === 'home') {
          cambiarVista('home', 'home');
          cargarResumen();
        } else if (target === 'entrevista') {
          iniciarSesion('ENTREVISTA');
        } else if (target === 'glossary') {
          cambiarVista('glossary', 'glossary');
          cargarGlosario();
          cargarSugerenciasPendientes();
        } else if (target === 'repaso') {
          iniciarSesion('REPASO_ERRORES');
        } else if (target === 'history') {
          cambiarVista('history', 'history');
          cargarHistorial();
        }
      });
    });
  }

  function registrarServiceWorker() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw-quiz.js').catch(() => {});
    }
  }

  registrarEventos();
  registrarServiceWorker();
  cargarResumen();
})();
