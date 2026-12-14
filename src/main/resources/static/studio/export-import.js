// Módulo 5: Exportador Multi-Framework (.zip binario) e Importador Frontend (.zip / .json / .html)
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
.st-fluid-stage { position: relative; width: 100%; margin: 0 auto; box-sizing: border-box; }
.st-fluid-stage > * { max-width: 100%; }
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
.st-gal-filters { display: flex; flex-wrap: wrap; gap: 0.45rem; margin-bottom: 1.35rem; }
.st-gal-pill { padding: 0.42rem 0.9rem; border-radius: 9px; border: 1px solid rgba(150,186,0,0.28); background: var(--card); color: var(--text); font-size: 0.82rem; font-weight: 600; cursor: pointer; }
.st-gal-pill.is-active { background: var(--accent); color: #0f0a1a; border-color: var(--accent); }
.st-gal-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1.15rem; }
.st-gal-col-card { display: flex; flex-direction: column; gap: 0.65rem; }
.st-gal-main-wrap { width: 100%; aspect-ratio: 16 / 10; overflow: hidden; }
.st-gal-main-wrap img { width: 100%; height: 100%; object-fit: cover; display: block; }
.st-gal-thumbs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.45rem; }
.st-gal-thumb-btn { padding: 0; border: none; background: transparent; border-radius: 10px; overflow: hidden; height: 64px; cursor: pointer; }
.st-gal-thumb-btn img { width: 100%; height: 100%; object-fit: cover; display: block; }
.st-gal-col-foot { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; }
.st-gal-count { display: inline-flex; align-items: center; gap: 0.28rem; font-size: 0.78rem; color: var(--muted); }
.st-gal-menu-img { position: relative; width: 100%; aspect-ratio: 16 / 10; overflow: hidden; }
.st-gal-menu-img img { width: 100%; height: 100%; object-fit: cover; display: block; }
.st-gal-cat-tag { position: absolute; top: 10px; left: 10px; padding: 0.18rem 0.55rem; border-radius: 999px; background: var(--accent); color: #0f0a1a; font-size: 0.68rem; font-weight: 700; }
.st-gal-bento { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.9rem; }
.st-bento-item { position: relative; min-height: 230px; overflow: hidden; }
.st-bento-wide { grid-column: span 2; }
.st-bento-item img { width: 100%; height: 100%; object-fit: cover; display: block; }
.st-bento-overlay { position: absolute; inset: auto 0 0 0; padding: 1.4rem 1rem 0.9rem; background: linear-gradient(to top, rgba(10,8,18,0.88), rgba(10,8,18,0.35) 60%, transparent); }
@media (max-width: 768px) { .st-gal-bento { grid-template-columns: 1fr; } .st-bento-wide { grid-column: span 1; } }
.st-gal-pm { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); grid-auto-rows: minmax(210px, auto); grid-auto-flow: dense; gap: 0.55rem; }
.st-pm-tile { position: relative; overflow: hidden; cursor: pointer; min-height: 210px; background: #141414; }
.st-pm-tile img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform 0.35s ease; }
.st-pm-tile:hover img { transform: scale(1.04); }
.st-pm-hero { grid-column: span 2; grid-row: span 3; min-height: 460px; }
.st-pm-tall { grid-row: span 2; min-height: 360px; }
.st-pm-big { grid-column: span 2; grid-row: span 2; min-height: 360px; }
.st-pm-wide { grid-column: span 2; }
.st-pm-label { position: absolute; bottom: 1.15rem; left: 1.15rem; right: 1.15rem; z-index: 2; text-transform: uppercase; color: #f8fafc; pointer-events: none; text-shadow: 0 2px 12px rgba(0,0,0,0.75); }
.st-pm-label h3 { margin: 0; font-size: clamp(1.1rem, 2.2vw, 1.75rem); letter-spacing: 0.06em; line-height: 1.1; }
.st-pm-label span { font-size: 0.78rem; opacity: 0.9; letter-spacing: 0.08em; }
.st-pm-overlay { position: absolute; inset: 0; z-index: 3; background: rgba(0,0,0,0.62); color: #f8fafc; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.45rem; opacity: 0; transition: opacity 0.25s ease; text-transform: uppercase; letter-spacing: 0.08em; }
.st-pm-tile:hover .st-pm-overlay { opacity: 1; }
@media (max-width: 900px) { .st-gal-pm { grid-template-columns: repeat(2, minmax(0, 1fr)); } .st-pm-hero { grid-row: span 2; min-height: 320px; } }
@media (max-width: 600px) { .st-gal-pm { grid-template-columns: 1fr; } .st-pm-hero, .st-pm-tall, .st-pm-big, .st-pm-wide { grid-column: span 1; grid-row: span 1; min-height: 240px; } }
.st-timed-stage { position: relative; min-height: 520px; overflow: hidden; display: flex; align-items: flex-end; box-shadow: 0 20px 48px rgba(0,0,0,0.48); background: #0d0a16; }
@keyframes stTimedExpand { 0% { opacity: 0.35; transform: scale(1.1); } 100% { opacity: 1; transform: scale(1); } }
.st-timed-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; animation: stTimedExpand 0.72s cubic-bezier(0.22,1,0.36,1) both; }
.st-timed-scrim { position: absolute; inset: 0; background: linear-gradient(95deg, rgba(10,8,18,0.86) 0%, rgba(10,8,18,0.45) 48%, rgba(10,8,18,0.25) 100%), linear-gradient(to top, rgba(10,8,18,0.82) 0%, transparent 45%); pointer-events: none; }
.st-timed-content { position: relative; z-index: 3; width: 100%; display: grid; grid-template-columns: minmax(0,1fr) minmax(0,1.15fr); gap: 1.5rem; align-items: end; padding: 2.2rem 2rem 1.8rem; }
.st-timed-left { display: flex; flex-direction: column; gap: 0.65rem; color: #fff; }
.st-timed-eyebrow { display: inline-flex; align-items: center; gap: 0.5rem; font-size: 0.76rem; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: rgba(255,255,255,0.86); }
.st-timed-eyebrow::before { content: ""; width: 24px; height: 2.5px; border-radius: 999px; background: var(--accent); }
.st-timed-title { margin: 0; font-size: clamp(1.65rem, 3.8vw, 3rem); line-height: 1.04; text-transform: uppercase; letter-spacing: 0.03em; color: #fff; }
.st-timed-desc { margin: 0; font-size: 0.88rem; line-height: 1.55; color: rgba(241,245,249,0.86); max-width: 440px; }
.st-timed-cta-row { display: flex; align-items: center; gap: 0.8rem; margin-top: 0.35rem; flex-wrap: wrap; }
.st-timed-open-btn { padding: 0.48rem 1.15rem; border-radius: 999px; border: 1.5px solid rgba(255,255,255,0.72); background: rgba(255,255,255,0.08); color: #fff; font-size: 0.74rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; cursor: pointer; }
.st-timed-right { display: flex; flex-direction: column; gap: 1rem; min-width: 0; }
.st-timed-deck { display: flex; gap: 0.75rem; overflow-x: auto; padding: 0.25rem 0.15rem 0.35rem; scrollbar-width: none; }
.st-timed-mini { position: relative; flex: 0 0 132px; height: 188px; padding: 0; border: 1.5px solid rgba(255,255,255,0.22); border-radius: 13px; overflow: hidden; background: #171026; cursor: pointer; box-shadow: 0 12px 26px rgba(0,0,0,0.48); transition: transform 0.25s ease, border-color 0.2s ease; text-align: left; }
.st-timed-mini:hover { transform: translateY(-6px) scale(1.03); border-color: var(--accent); }
.st-timed-mini img { width: 100%; height: 100%; object-fit: cover; display: block; }
.st-timed-mini-cap { position: absolute; inset: auto 0 0 0; padding: 1.4rem 0.55rem 0.55rem; background: linear-gradient(to top, rgba(10,8,18,0.92), transparent); color: #fff; display: flex; flex-direction: column; gap: 0.12rem; }
.st-timed-mini-cap small { font-size: 0.6rem; opacity: 0.85; text-transform: uppercase; }
.st-timed-mini-cap strong { font-size: 0.76rem; line-height: 1.15; text-transform: uppercase; }
.st-timed-controls { display: flex; align-items: center; gap: 0.55rem; }
.st-timed-arrow { width: 36px; height: 36px; border-radius: 50%; border: 1.5px solid rgba(255,255,255,0.45); background: rgba(15,11,26,0.48); color: #fff; font-size: 1.25rem; cursor: pointer; flex-shrink: 0; }
.st-timed-bar { flex: 1; height: 3px; border-radius: 999px; background: rgba(255,255,255,0.24); overflow: hidden; }
.st-timed-bar span { display: block; height: 100%; background: var(--accent); transition: width 0.35s ease; }
.st-timed-num { font-size: 1.15rem; color: #fff; min-width: 28px; text-align: right; }
@media (max-width: 820px) { .st-timed-content { grid-template-columns: 1fr; padding: 1.4rem 1.1rem; } .st-timed-mini { flex: 0 0 104px; height: 146px; } }
.st-lb-backdrop { position: fixed; inset: 0; z-index: 9999; background: rgba(8,6,16,0.88); backdrop-filter: blur(8px); display: none; align-items: center; justify-content: center; padding: 1.5rem; }
.st-lb-backdrop.is-open { display: flex; }
.st-lb-close { position: fixed; top: 1rem; right: 1.25rem; width: 42px; height: 42px; border-radius: 50%; border: 1px solid rgba(255,255,255,0.28); background: rgba(15,11,26,0.85); color: #fff; font-size: 1.55rem; cursor: pointer; }
.st-lb-dialog { max-width: min(960px, 90vw); max-height: 88vh; border-radius: 16px; overflow: hidden; background: var(--card); border: 1px solid rgba(255,255,255,0.14); display: flex; flex-direction: column; }
.st-lb-dialog.is-blank { background: transparent; border: none; }
.st-lb-dialog.is-side { flex-direction: row; max-width: min(1040px, 92vw); }
.st-lb-img-wrap { background: #0b0814; display: flex; align-items: center; justify-content: center; flex: 1 1 auto; }
.st-lb-img-wrap img { display: block; max-width: 100%; max-height: 74vh; object-fit: contain; }
.st-lb-dialog.is-blank .st-lb-img-wrap img { max-height: 86vh; border-radius: 12px; }
.st-lb-info { padding: 1.1rem 1.3rem; color: var(--text); display: flex; flex-direction: column; gap: 0.45rem; overflow-y: auto; }
.st-lb-dialog.is-side .st-lb-info { width: 320px; flex-shrink: 0; border-left: 1px solid rgba(150,186,0,0.2); justify-content: center; }
@media (max-width: 768px) { .st-lb-dialog.is-side { flex-direction: column; } .st-lb-dialog.is-side .st-lb-info { width: 100%; border-left: none; } }
.st-flip-card { perspective: 1100px; cursor: pointer; }
.st-flip-inner { position: relative; width: 100%; height: 100%; min-height: inherit; transform-style: preserve-3d; transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1); }
.st-flip-card:not(.is-click-only):hover .st-flip-inner, .st-flip-card.is-flipped .st-flip-inner { transform: rotateY(180deg); }
.st-flip-face { position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden; display: flex; flex-direction: column; overflow: hidden; }
.st-flip-back { transform: rotateY(180deg); padding: 1.25rem; justify-content: center; text-align: left; }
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
.sr-el.sr-visible { opacity: var(--sr-op, 1); translate: 0 0; scale: 1; }
${generarCssResponsiveExport()}
`;
}

function generarArchivosProyecto(stack) {
    asegurarPaginasProyecto();
    const dataJson = JSON.stringify(proyecto, null, 2);
    const css = generarCssBaseExport();
    const tieneCatalogo = proyecto.pages.some(pg => (pg.blocks || []).some(b => b.type === 'catalog'));

    if (stack === 'html') {
        const renderListaBloquesHtml = (listaBloques) => (listaBloques || []).map(b => {
            asegurarEstilos(b);
            const anim = claseAnimacion(b.animation);
            const pad = `${b.paddingY}px 1.5rem`;
            const capaImg = renderCapaImagenBloque(b, false);
            const esImgFondo = b.imgLayer === 'background';
            const capaImgBg = (esImgFondo ? capaImg : '') + renderFormasBloque(b, false, 'bg');
            const capaImgFloat = esImgFondo ? '' : capaImg;
            const minHExp = estiloMinHeightBloque(b);
            if (b.type === 'blank') {
                const capaFormasExp = renderFormasBloque(b, false, 'stage');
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
                return `<section class="section ${anim}" data-r-id="blk-${escHtml(b.id)}" style="position:relative;overflow:hidden;background:${b.customBg || proyecto.bg};padding:${pad}">${capaImgBg}<div class="st-fluid-stage" style="max-width:${b.maxWidth}px;min-height:${Number(b.minHeight || 340)}px">${capaImgFloat}${capaFormasExp}${inner}</div></section>`;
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
                const capaFormasExp = renderFormasBloque(b, false, 'stage');
                const tSz = Number(b.titleSize || 34);
                const sSz = Number(b.subtitleSize || 16);
                const al = b.textAlign || 'center';
                const mAuto = al === 'center' ? 'margin-left:auto;margin-right:auto;' : al === 'right' ? 'margin-left:auto;margin-right:0;' : 'margin-left:0;margin-right:auto;';
                const tf = (b.offsetX || b.offsetY) ? `transform:translate(${Number(b.offsetX || 0)}px,${Number(b.offsetY || 0)}px);` : '';
                return `<header class="hero ${anim}" data-r-id="blk-${escHtml(b.id)}" style="position:relative;overflow:hidden;background:${b.customBg || proyecto.bg};color:${b.textColor || '#f8fafc'};text-align:${al};${minHExp}padding:${pad}">${capaImgBg}<div class="st-fluid-stage" style="max-width:${b.maxWidth}px">${capaImgFloat}${capaFormasExp}<div style="position:relative;z-index:3;width:100%;padding:0.5rem 0.75rem;${tf}"><div style="font-size:0.8rem;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:${b.borderColor || 'var(--accent)'};margin-bottom:0.7rem">${escHtml(proyecto.siteName)}</div><h1 style="font-size:clamp(1.35rem,4.2vw,${tSz}px);line-height:1.18;max-width:740px;${mAuto}margin-bottom:0.9rem;color:${b.textColor || '#f8fafc'}">${escHtml(b.title)}</h1><p style="font-size:clamp(0.88rem,2.2vw,${sSz}px);color:${b.mutedColor || 'var(--muted)'};max-width:620px;${mAuto}margin-bottom:1.5rem;line-height:1.6">${escHtml(b.subtitle)}</p><a class="btn" style="${estiloBotonBloque(b)}" href="${escHtml(b.ctaHref)}">${heroInnerExp}</a></div></div></header>`;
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
            if (b.type === 'features') {
                const featBg = b.customBg ? `background:${b.customBg};` : '';
                const featCol = b.textColor ? `color:${b.textColor};` : '';
                if (b.flipCards) {
                    const clickCls = b.flipTrigger === 'click' ? ' is-click-only' : '';
                    return `<section class="${anim}" style="position:relative;overflow:visible;${featBg}${featCol}padding:${pad}"><div style="max-width:${b.maxWidth}px;margin:0 auto;position:relative">${capaImg}<div style="position:relative;z-index:3"><h2 style="text-align:center;${featCol}">${escHtml(b.heading)}</h2><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(${b.cardSize}px,1fr))">${b.items.map(i => {
                        const mh = Math.max(250, Number(i.cardMinH || (i.image ? 280 : 230)));
                        const bTit = String(i.backTitle || '').trim() || i.title;
                        const bDesc = String(i.backDesc || '').trim() || i.desc || '';
                        const fSub = String(i.backDesc || '').trim() ? (i.desc || '') : '';
                        return `<div class="st-flip-card${clickCls}" style="min-height:${mh}px"><div class="st-flip-inner"><div class="card st-flip-face st-flip-front" style="border-radius:${b.radius}px;border-top:3px solid var(--accent)">${i.image ? `<img src="${escHtml(i.image)}" alt="${escHtml(i.title)}" style="height:${Number(i.imgH || 155)}px;width:100%;object-fit:cover">` : ''}<div class="card-pad" style="flex:1;display:flex;flex-direction:column;justify-content:center"><h3 style="margin:0 0 ${fSub ? '0.35rem' : '0'}">${escHtml(i.title)}</h3>${fSub ? `<p style="margin:0;color:var(--muted);font-size:0.86rem">${escHtml(fSub)}</p>` : ''}</div></div><div class="card st-flip-face st-flip-back" style="border-radius:${b.radius}px;border:2px solid var(--accent)"><h3 style="color:var(--accent);margin:0 0 0.5rem">${escHtml(bTit)}</h3><p style="margin:0 0 0.85rem;white-space:pre-line">${escHtml(bDesc)}</p>${i.backBtnText ? `<a class="btn" href="${escHtml(i.backBtnHref || '#contacto')}" style="align-self:flex-start">${escHtml(i.backBtnText)}</a>` : ''}</div></div></div>`;
                    }).join('')}</div></div></div></section>`;
                }
                return `<section class="${anim}" style="position:relative;overflow:visible;${featBg}${featCol}padding:${pad}"><div style="max-width:${b.maxWidth}px;margin:0 auto;position:relative">${capaImg}<div style="position:relative;z-index:3"><h2 style="text-align:center;${featCol}">${escHtml(b.heading)}</h2><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(${b.cardSize}px,1fr))">${b.items.map(i => `<div class="card" style="border-radius:${b.radius}px;${(i.offsetX || i.offsetY) ? `transform:translate(${Number(i.offsetX || 0)}px,${Number(i.offsetY || 0)}px);` : ''}${i.cardMinH ? `min-height:${Number(i.cardMinH)}px;` : ''}">${i.image ? `<img src="${escHtml(i.image)}" alt="${escHtml(i.title)}">` : ''}<div class="card-pad"><h3>${escHtml(i.title)}</h3><p>${escHtml(i.desc)}</p></div></div>`).join('')}</div></div></div></section>`;
            }
            if (b.type === 'catalog') return `<section id="catalogo" class="section ${anim}" style="position:relative;overflow:visible;padding:${pad};max-width:${b.maxWidth}px">${capaImg}<div style="position:relative;z-index:3"><h2 style="text-align:center">${escHtml(b.heading)}</h2><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(${b.cardSize}px,1fr))">${b.items.map(i => `<div class="card" style="border-radius:${b.radius}px;${(i.offsetX || i.offsetY) ? `transform:translate(${Number(i.offsetX || 0)}px,${Number(i.offsetY || 0)}px);` : ''}${i.cardMinH ? `min-height:${Number(i.cardMinH)}px;` : ''}">${i.image ? `<img src="${escHtml(i.image)}" alt="${escHtml(i.title)}">` : ''}<div class="card-pad"><h3>${escHtml(i.title)}</h3><p>${escHtml(i.desc)}</p><div class="price">$${Number(i.price).toFixed(2)} MXN</div><button class="btn" style="border-radius:${b.radius}px" onclick="agregarAlCarrito('${escHtml(i.title)}', ${Number(i.price)})">Agregar al carrito</button></div></div>`).join('')}</div></div></section>`;
            if (b.type === 'gallery') return `<section class="section ${anim}" data-lb-layout="${escHtml(b.lightboxLayout || 'bottom')}" style="position:relative;overflow:visible;padding:${pad};max-width:${b.maxWidth}px">${capaImg}<div style="position:relative;z-index:3"><h2 style="text-align:center">${escHtml(b.heading)}</h2><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(${b.cardSize}px,1fr))">${b.items.map(i => `<figure class="card" style="border-radius:${b.radius}px;${(i.offsetX || i.offsetY) ? `transform:translate(${Number(i.offsetX || 0)}px,${Number(i.offsetY || 0)}px);` : ''}${i.cardMinH ? `min-height:${Number(i.cardMinH)}px;` : ''}">${i.image ? `<img class="st-lb-trigger" style="cursor:zoom-in" src="${escHtml(i.image)}" alt="${escHtml(i.title)}" data-lb-title="${escHtml(i.title || '')}" data-lb-desc="${escHtml(i.lightboxInfo || '')}">` : ''}<figcaption class="card-pad"><strong>${escHtml(i.title)}</strong></figcaption></figure>`).join('')}</div></div></section>`;
            if (b.type === 'gallery-showcase') {
                const est = b.galleryStyle || 'collections';
                const lbLayout = b.lightboxLayout || 'bottom';
                const its = Array.isArray(b.items) ? b.items : [];
                const cats = [...new Set(its.map(x => String(x.category || '').trim()).filter(Boolean))];
                const svgIcon = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>';
                const pills = cats.length ? `<div class="st-gal-filters"><button type="button" class="st-gal-pill is-active" data-gal-cat="all">Todos</button>${cats.map(c => `<button type="button" class="st-gal-pill" data-gal-cat="${escHtml(c)}">${escHtml(c)}</button>`).join('')}</div>` : '';
                const lbAttrs = (i) => `class="st-gal-main-img st-lb-trigger" style="cursor:zoom-in" data-lb-title="${escHtml(i.title || '')}" data-lb-cat="${escHtml(i.category || '')}" data-lb-price="${escHtml(i.price || '')}" data-lb-desc="${escHtml(i.lightboxInfo ?? i.desc ?? '')}"`;
                let cards = '';
                let gCls = 'st-gal-grid';
                if (est === 'collections') {
                    cards = its.map(i => {
                        const ths = (Array.isArray(i.thumbs) ? i.thumbs : []).slice(0, 3).map(t => t ? `<button type="button" class="st-gal-thumb-btn"><img src="${escHtml(t)}" alt="${escHtml(i.title)}"></button>` : '').join('');
                        return `<article class="card st-gal-col-card" data-gal-item="${escHtml(i.category || '')}" style="border-radius:${b.radius}px;padding:0.9rem"><div class="st-gal-main-wrap" style="border-radius:${Math.max(4, b.radius - 4)}px">${i.image ? `<img ${lbAttrs(i)} src="${escHtml(i.image)}" alt="${escHtml(i.title)}">` : ''}</div><div class="st-gal-thumbs">${ths}</div><div class="st-gal-col-foot"><div><h3 style="margin:0;font-size:1rem">${escHtml(i.title)}</h3><span style="font-size:0.74rem;color:var(--muted)">${escHtml(i.category || '')}</span></div><span class="st-gal-count">${svgIcon} ${escHtml(i.count || '12')}</span></div></article>`;
                    }).join('');
                } else if (est === 'menu-grid') {
                    cards = its.map(i => `<article class="card st-gal-menu-card" data-gal-item="${escHtml(i.category || '')}" style="border-radius:${b.radius}px;overflow:hidden"><div class="st-gal-menu-img">${i.image ? `<img ${lbAttrs(i)} src="${escHtml(i.image)}" alt="${escHtml(i.title)}">` : ''}${i.category ? `<span class="st-gal-cat-tag">${escHtml(i.category)}</span>` : ''}</div><div class="card-pad"><div style="display:flex;justify-content:space-between;gap:0.5rem;margin-bottom:0.35rem"><h3 style="margin:0">${escHtml(i.title)}</h3>${i.price ? `<strong style="color:var(--accent)">${escHtml(i.price)}</strong>` : ''}</div><p style="margin:0;color:var(--muted);font-size:0.86rem">${escHtml(i.desc || '')}</p></div></article>`).join('');
                } else if (est === 'bento') {
                    gCls = 'st-gal-bento';
                    cards = its.map((i, idx) => `<article class="st-bento-item${(idx % 4 === 0 || idx % 4 === 3) ? ' st-bento-wide' : ''}" data-gal-item="${escHtml(i.category || '')}" style="border-radius:${b.radius}px">${i.image ? `<img ${lbAttrs(i)} src="${escHtml(i.image)}" alt="${escHtml(i.title)}">` : ''}<div class="st-bento-overlay">${i.category ? `<span class="st-gal-cat-tag" style="position:static">${escHtml(i.category)}</span>` : ''}<h3 style="margin:0.3rem 0 0.15rem;color:#fff">${escHtml(i.title)}</h3><p style="margin:0;color:rgba(255,255,255,0.85);font-size:0.82rem">${escHtml(i.desc || '')}</p></div></article>`).join('');
                } else if (est === 'portfolio-mosaic') {
                    gCls = 'st-gal-pm';
                    const sp = ['st-pm-hero', 'st-pm-tall', 'st-pm-tall', 'st-pm-wide', '', '', '', '', 'st-pm-big', 'st-pm-wide'];
                    cards = its.map((i, idx) => `<article class="st-pm-tile ${sp[idx % sp.length]}" data-gal-item="${escHtml(i.category || '')}" style="border-radius:4px">${i.image ? `<img ${lbAttrs(i)} src="${escHtml(i.image)}" alt="${escHtml(i.title)}">` : ''}<div class="st-pm-label"><h3>${escHtml(i.title)}</h3><span>${escHtml(i.category || i.price || '')}</span></div><div class="st-pm-overlay" style="pointer-events:none">${svgIcon}<strong>Ver Imagen</strong></div></article>`).join('');
                } else if (est === 'timed-cards') {
                    gCls = 'st-timed-shell';
                    const timedData = its.map(i => ({ title: i.title || '', category: i.category || '', desc: i.desc || i.lightboxInfo || '', price: i.price || '', image: i.image || '' }));
                    cards = `<div class="st-timed-stage" data-timed-items='${escHtml(JSON.stringify(timedData))}' style="border-radius:${b.radius}px"></div>`;
                } else {
                    cards = its.map(i => `<figure class="card" data-gal-item="${escHtml(i.category || '')}" style="border-radius:${b.radius}px;padding:0.7rem;margin:0"><div class="st-gal-main-wrap" style="border-radius:${Math.max(4, b.radius - 6)}px">${i.image ? `<img ${lbAttrs(i)} src="${escHtml(i.image)}" alt="${escHtml(i.title)}">` : ''}</div><figcaption style="padding:0.7rem 0.25rem 0.2rem"><div style="display:flex;justify-content:space-between;align-items:center"><strong>${escHtml(i.title)}</strong><span style="font-size:0.72rem;color:var(--accent)">${escHtml(i.category || '')}</span></div><p style="margin:0.3rem 0 0;font-size:0.82rem;color:var(--muted)">${escHtml(i.desc || '')}</p></figcaption></figure>`).join('');
                }
                return `<section class="section ${anim}" data-mod="gallery-showcase" data-lb-layout="${escHtml(lbLayout)}" style="position:relative;overflow:visible;padding:${pad};max-width:${b.maxWidth}px">${capaImg}<div style="position:relative;z-index:3"><h2 style="font-size:clamp(1.5rem,3.4vw,2.3rem);margin-bottom:0.45rem">${escHtml(b.heading || '')}</h2>${b.subtitle ? `<p style="color:var(--muted);max-width:660px;margin-bottom:1.1rem">${escHtml(b.subtitle)}</p>` : ''}${pills}<div class="${gCls}">${cards}</div></div></section>`;
            }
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
                const capaFormasExp = renderFormasBloque(b, false, 'stage');
                const tSz = Number(b.titleSize || 25);
                const sSz = Number(b.subtitleSize || 15);
                const al = b.textAlign || 'center';
                const tf = (b.offsetX || b.offsetY) ? `transform:translate(${Number(b.offsetX || 0)}px,${Number(b.offsetY || 0)}px);` : '';
                return `<section id="contacto" class="cta-band ${anim}" data-r-id="blk-${escHtml(b.id)}" style="position:relative;overflow:hidden;text-align:${al};${minHExp}padding:${pad}">${capaImgBg}<div class="st-fluid-stage" style="max-width:${b.maxWidth}px">${capaImgFloat}${capaFormasExp}<div style="position:relative;z-index:3;${tf}"><h2 style="font-size:clamp(1.2rem,3.6vw,${tSz}px)">${escHtml(b.title)}</h2><p style="font-size:clamp(0.86rem,2vw,${sSz}px);margin:0.5rem auto 1.2rem;max-width:580px">${escHtml(b.subtitle)}</p><a class="btn btn-accent" style="${estiloBotonBloque(b)}" href="${escHtml(b.buttonHref)}">${ctaInnerExp}</a></div></div></section>`;
            }
            const tfF = (b.offsetX || b.offsetY) ? `transform:translate(${Number(b.offsetX || 0)}px,${Number(b.offsetY || 0)}px);` : '';
            return `<footer class="${anim}" style="position:relative;overflow:hidden;text-align:${b.textAlign || 'center'};font-size:${Number(b.footerSize || 14)}px;padding:${pad}">${capaImg}<div style="position:relative;z-index:3;${tfF}">${escHtml(b.text)}</div></footer>`;
        }).join('\n  ');

        const cartBar = tieneCatalogo ? `<div class="cart-bar"><strong>${escHtml(proyecto.siteName)}</strong><span id="cart-info">Carrito: 0 productos ($0.00 MXN)</span></div>\n  ` : '';
        const themeBtn = proyecto.enableThemeToggle ? `\n  <button class="theme-fab" id="site-theme-btn" onclick="alternarTemaSitio()">Modo Claro</button>` : '';
        const gfUrlExp = generarUrlGoogleFontsProyecto();
        const gfTagExp = gfUrlExp ? `\n  <link rel="preconnect" href="https://fonts.googleapis.com">\n  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n  <link rel="stylesheet" href="${gfUrlExp}">` : '';

        const paginasHtmlFiles = {};
        (proyecto.pages || []).forEach(pg => {
            const nombreArchivo = pg.slug === 'index' ? 'index.html' : `${pg.slug}.html`;
            const titPag = pg.slug === 'index' ? proyecto.siteName : `${pg.name} — ${proyecto.siteName}`;
            const bodyPg = renderListaBloquesHtml(pg.blocks || []);
            paginasHtmlFiles[nombreArchivo] = `<!DOCTYPE html>\n<html lang="es">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>${escHtml(titPag)}</title>${gfTagExp}\n  <link rel="stylesheet" href="./styles.css">\n</head>\n<body>\n  ${cartBar}${bodyPg}${themeBtn}\n  <script src="./app.js"></script>\n</body>\n</html>\n`;
        });

        return {
            ...paginasHtmlFiles,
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

// Galerías Interactivas con Filtros y Miniaturas Intercambiables
document.querySelectorAll('[data-mod="gallery-showcase"]').forEach(sec => {
  const pills = sec.querySelectorAll('.st-gal-pill');
  const cards = sec.querySelectorAll('[data-gal-item]');
  pills.forEach(p => {
    p.addEventListener('click', () => {
      pills.forEach(x => x.classList.remove('is-active'));
      p.classList.add('is-active');
      const cat = p.dataset.galCat || 'all';
      cards.forEach(c => {
        c.style.display = (cat === 'all' || c.dataset.galItem === cat) ? '' : 'none';
      });
    });
  });
  sec.querySelectorAll('.st-gal-col-card').forEach(card => {
    const mainImg = card.querySelector('.st-gal-main-img');
    card.querySelectorAll('.st-gal-thumb-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const tImg = btn.querySelector('img');
        if (!mainImg || !tImg) return;
        const prev = mainImg.src;
        mainImg.src = tImg.src;
        tImg.src = prev;
      });
    });
  });
});

// Lightbox de Imagen Ampliada (Solo imagen / Debajo / Al costado)
(function initExportLightbox() {
  const triggers = document.querySelectorAll('.st-lb-trigger');
  if (!triggers.length) return;
  const bd = document.createElement('div');
  bd.className = 'st-lb-backdrop';
  bd.innerHTML = '<button type="button" class="st-lb-close" aria-label="Cerrar">&times;</button><div class="st-lb-dialog"><div class="st-lb-img-wrap"><img src="" alt=""></div><div class="st-lb-info"></div></div>';
  document.body.appendChild(bd);
  const dlg = bd.querySelector('.st-lb-dialog');
  const img = bd.querySelector('img');
  const info = bd.querySelector('.st-lb-info');
  const cerrar = () => bd.classList.remove('is-open');
  bd.querySelector('.st-lb-close').addEventListener('click', cerrar);
  bd.addEventListener('click', (e) => { if (e.target === bd) cerrar(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrar(); });
  triggers.forEach(el => {
    el.addEventListener('click', () => {
      const sec = el.closest('[data-lb-layout]');
      const layout = sec ? sec.dataset.lbLayout : 'bottom';
      const t = el.dataset.lbTitle || '';
      const c = el.dataset.lbCat || '';
      const p = el.dataset.lbPrice || '';
      const d = el.dataset.lbDesc || '';
      const tieneInfo = layout !== 'none' && Boolean(t || c || p || d);
      img.src = el.src;
      img.alt = t || 'Imagen ampliada';
      dlg.className = 'st-lb-dialog ' + (!tieneInfo ? 'is-blank' : (layout === 'side' ? 'is-side' : 'is-bottom'));
      if (tieneInfo) {
        info.style.display = '';
        info.innerHTML = (c ? '<span class="st-gal-cat-tag" style="position:static;align-self:flex-start">' + c + '</span>' : '')
          + '<div style="display:flex;justify-content:space-between;align-items:baseline;gap:0.6rem"><h3 style="margin:0">' + t + '</h3>' + (p ? '<strong style="color:var(--accent)">' + p + '</strong>' : '') + '</div>'
          + (d ? '<p style="margin:0;color:var(--muted);line-height:1.5;white-space:pre-line">' + d + '</p>' : '');
      } else {
        info.style.display = 'none';
      }
      bd.classList.add('is-open');
    });
  });
})();

// Tarjetas Flip 3D (clic / toque en móvil y escritorio)
document.querySelectorAll('.st-flip-card').forEach(card => {
  card.addEventListener('click', (e) => {
    if (e.target.closest('a, button')) return;
    card.classList.toggle('is-flipped');
  });
});

// Tarjetas Expandibles (Timed Card Opening: clic en tarjeta, flechas o rueda del mouse)
document.querySelectorAll('.st-timed-stage[data-timed-items]').forEach(stage => {
  let items = [];
  try { items = JSON.parse(stage.dataset.timedItems || '[]'); } catch (_) {}
  if (!items.length) return;
  let idx = 0;
  let wheelLock = false;
  function pintar() {
    const n = items.length;
    const cur = items[idx];
    const deck = [];
    for (let k = 1; k < Math.min(n, 5); k++) {
      const ti = (idx + k) % n;
      const it = items[ti];
      deck.push('<button type="button" class="st-timed-mini" data-ti="' + ti + '">' + (it.image ? '<img src="' + it.image + '" alt="">' : '') + '<span class="st-timed-mini-cap"><small>' + (it.category || '') + '</small><strong>' + (it.title || '') + '</strong></span></button>');
    }
    const pct = Math.round(((idx + 1) / n) * 100);
    stage.innerHTML = (cur.image ? '<img class="st-timed-bg" src="' + cur.image + '" alt="">' : '')
      + '<div class="st-timed-scrim"></div>'
      + '<div class="st-timed-content"><div class="st-timed-left">'
      + '<span class="st-timed-eyebrow">' + (cur.category || '') + '</span>'
      + '<h3 class="st-timed-title">' + (cur.title || '') + '</h3>'
      + (cur.desc ? '<p class="st-timed-desc">' + cur.desc + '</p>' : '')
      + (cur.price ? '<strong style="color:var(--accent);font-size:1.1rem">' + cur.price + '</strong>' : '')
      + '</div><div class="st-timed-right"><div class="st-timed-deck">' + deck.join('') + '</div>'
      + '<div class="st-timed-controls"><button type="button" class="st-timed-arrow" data-td="-1">&#8249;</button><button type="button" class="st-timed-arrow" data-td="1">&#8250;</button><div class="st-timed-bar"><span style="width:' + pct + '%"></span></div><strong class="st-timed-num">' + String(idx + 1).padStart(2, '0') + '</strong></div>'
      + '</div></div>';
  }
  stage.addEventListener('click', (e) => {
    const pick = e.target.closest('[data-ti]');
    const nav = e.target.closest('[data-td]');
    if (pick) { idx = Number(pick.dataset.ti); pintar(); }
    if (nav) { idx = (idx + Number(nav.dataset.td) + items.length) % items.length; pintar(); }
  });
  stage.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaY) < 12) return;
    e.preventDefault();
    if (wheelLock) return;
    wheelLock = true;
    idx = (idx + (e.deltaY > 0 ? 1 : -1) + items.length) % items.length;
    pintar();
    setTimeout(() => { wheelLock = false; }, 380);
  }, { passive: false });
  pintar();
});

// Transiciones al hacer scroll (IntersectionObserver nativo)
const srObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('sr-visible');
      srObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.05 });
document.querySelectorAll('.sr-el').forEach(el => {
  const r = el.getBoundingClientRect();
  if (r.top < window.innerHeight * 0.96 && r.bottom > 0) {
    requestAnimationFrame(() => el.classList.add('sr-visible'));
  } else {
    srObserver.observe(el);
  }
});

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
      body = '<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center">' + (iL ? '<div class="car-diag-bg" style="background-image:url(' + iL + ')"></div>' : '') + '<div class="car-diag-panels"><div class="car-diag-panel is-left" style="background-image:url(' + iL + ')"></div><div class="car-diag-panel is-right" style="background-image:url(' + iR + ')"></div></div><div style="position:absolute;inset:auto 0 28px 0;text-align:center;z-index:3;color:#fff"><h3>' + (sl.title || '') + '</h3><p style="color:#f1effa">' + (sl.subtitle || '') + '</p></div></div>' + arrows + dotsBar;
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

    if (stack === 'react' || stack === 'react-ts' || stack === 'vue') {
        const htmlPack = generarArchivosProyecto('html');
        const pagesMap = {};
        let fontsLinks = '';
        Object.entries(htmlPack).forEach(([fname, content]) => {
            if (!fname.endsWith('.html') || typeof content !== 'string') return;
            const slug = fname.replace(/\.html$/, '');
            if (fname === 'index.html') {
                const links = content.match(/<link[^>]+fonts\.googleapis\.com[^>]*>/gi) || [];
                fontsLinks = links.join('\n  ');
            }
            const bodyMatch = content.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
            const rawBody = bodyMatch ? bodyMatch[1] : content;
            pagesMap[slug] = rawBody.replace(/<script[^>]*src="\.\/(?:app|script)\.js"[^>]*><\/script>/gi, '').trim();
        });

        const runtimeJs = `// Runtime interactivo generado por RoliCode Studio\nexport function initSiteRuntime() {\n  try {\n${htmlPack['app.js'] || ''}\n    if (typeof alternarTemaSitio === 'function') window.alternarTemaSitio = alternarTemaSitio;\n    if (typeof agregarAlCarrito === 'function') window.agregarAlCarrito = agregarAlCarrito;\n  } catch (e) {\n    console.warn('[RoliCode Runtime]', e);\n  }\n}\n`;
        const pkgName = (proyecto.siteName || 'sitio-web').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'sitio-web';

        if (stack === 'react' || stack === 'react-ts') {
            const esTs = stack === 'react-ts';
            const ext = esTs ? 'tsx' : 'jsx';
            const files = {
                'package.json': JSON.stringify({
                    name: pkgName,
                    private: true,
                    version: '1.0.0',
                    type: 'module',
                    scripts: { dev: 'vite', build: 'vite build' },
                    dependencies: { react: '^19.0.0', 'react-dom': '^19.0.0' },
                    devDependencies: esTs
                        ? { '@vitejs/plugin-react': '^4.3.0', vite: '^6.0.0', typescript: '^5.7.0', '@types/react': '^19.0.0', '@types/react-dom': '^19.0.0' }
                        : { '@vitejs/plugin-react': '^4.3.0', vite: '^6.0.0' }
                }, null, 2),
                'vite.config.js': `import { defineConfig } from 'vite';\nimport react from '@vitejs/plugin-react';\n\nexport default defineConfig({\n  plugins: [react()]\n});\n`,
                'index.html': `<!DOCTYPE html>\n<html lang="es">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>${escHtml(proyecto.siteName)}</title>\n  ${fontsLinks}\n</head>\n<body><div id="root"></div><script type="module" src="/src/main.${ext}"></script></body>\n</html>\n`,
                'src/styles.css': htmlPack['styles.css'] || css,
                'src/pages.json': JSON.stringify(pagesMap, null, 2),
                'src/siteRuntime.js': runtimeJs,
                [`src/main.${ext}`]: `import React from 'react';\nimport ReactDOM from 'react-dom/client';\nimport App from './App';\nimport './styles.css';\n\nReactDOM.createRoot(document.getElementById('root')${esTs ? '!' : ''}).render(<React.StrictMode><App /></React.StrictMode>);\n`,
                [`src/App.${ext}`]: `import { useEffect, useRef, useState } from 'react';\nimport pagesRaw from './pages.json';\nimport { initSiteRuntime } from './siteRuntime.js';\n\nconst PAGES${esTs ? ': Record<string, string>' : ''} = pagesRaw;\n\nexport default function App() {\n  const [slug, setSlug] = useState('index');\n  const hostRef = useRef${esTs ? '<HTMLDivElement | null>' : ''}(null);\n\n  useEffect(() => {\n    initSiteRuntime();\n    window.scrollTo({ top: 0, behavior: 'smooth' });\n  }, [slug]);\n\n  const handleClick = (e${esTs ? ': React.MouseEvent<HTMLDivElement>' : ''}) => {\n    const link = (e.target as HTMLElement)?.closest?.('a');\n    if (!link) return;\n    const href = (link.getAttribute('href') || '').trim();\n    const m = href.match(/^\\.?\\/?([a-z0-9-]+)\\.html$/i);\n    if (m && PAGES[m[1]]) {\n      e.preventDefault();\n      setSlug(m[1]);\n    }\n  };\n\n  return (\n    <div\n      ref={hostRef}\n      onClick={handleClick}\n      dangerouslySetInnerHTML={{ __html: PAGES[slug] || PAGES.index || '' }}\n    />\n  );\n}\n`,
                'README.md': `# ${proyecto.siteName} (${esTs ? 'React + TypeScript' : 'React'})\nEjecuta \`npm install\` y luego \`npm run dev\`.\n`
            };
            if (esTs) {
                files['tsconfig.json'] = JSON.stringify({
                    compilerOptions: { target: 'ES2020', lib: ['ES2020', 'DOM'], module: 'ESNext', moduleResolution: 'bundler', resolveJsonModule: true, allowJs: true, jsx: 'react-jsx', strict: false }
                }, null, 2);
            } else {
                files[`src/App.${ext}`] = files[`src/App.${ext}`].replace('(e.target as HTMLElement)', 'e.target');
            }
            return files;
        }

        // Vue 3 (Vite)
        return {
            'package.json': JSON.stringify({
                name: pkgName,
                private: true,
                version: '1.0.0',
                type: 'module',
                scripts: { dev: 'vite', build: 'vite build' },
                dependencies: { vue: '^3.5.0' },
                devDependencies: { '@vitejs/plugin-vue': '^5.2.0', vite: '^6.0.0' }
            }, null, 2),
            'vite.config.js': `import { defineConfig } from 'vite';\nimport vue from '@vitejs/plugin-vue';\n\nexport default defineConfig({\n  plugins: [vue()]\n});\n`,
            'index.html': `<!DOCTYPE html>\n<html lang="es">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>${escHtml(proyecto.siteName)}</title>\n  ${fontsLinks}\n</head>\n<body><div id="app"></div><script type="module" src="/src/main.js"></script></body>\n</html>\n`,
            'src/styles.css': htmlPack['styles.css'] || css,
            'src/pages.json': JSON.stringify(pagesMap, null, 2),
            'src/siteRuntime.js': runtimeJs,
            'src/main.js': `import { createApp } from 'vue';\nimport App from './App.vue';\nimport './styles.css';\ncreateApp(App).mount('#app');\n`,
            'src/App.vue': `<script setup>\nimport { ref, onMounted, watch, nextTick } from 'vue';\nimport pages from './pages.json';\nimport { initSiteRuntime } from './siteRuntime.js';\n\nconst slug = ref('index');\n\nonMounted(() => initSiteRuntime());\nwatch(slug, async () => {\n  await nextTick();\n  initSiteRuntime();\n  window.scrollTo({ top: 0, behavior: 'smooth' });\n});\n\nfunction onRootClick(e) {\n  const link = e.target?.closest?.('a');\n  if (!link) return;\n  const href = (link.getAttribute('href') || '').trim();\n  const m = href.match(/^\\.?\\/?([a-z0-9-]+)\\.html$/i);\n  if (m && pages[m[1]]) {\n    e.preventDefault();\n    slug.value = m[1];\n  }\n}\n</script>\n\n<template>\n  <div @click="onRootClick" v-html="pages[slug] || pages.index || ''"></div>\n</template>\n`,
            'README.md': `# ${proyecto.siteName} (Vue 3 + Vite)\nEjecuta \`npm install\` y luego \`npm run dev\`.\n`
        };
    }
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
    const esVite = stackSeleccionado === 'react' || stackSeleccionado === 'react-ts' || stackSeleccionado === 'vue';
    const mapaUrlMedia = {};
    for (const [id, item] of Object.entries(media)) {
        const dec = dataUrlABytesYExt(item?.dataUrl);
        if (dec) {
            const rutaZip = esVite ? `public/images/${id}.${dec.ext}` : `images/${id}.${dec.ext}`;
            const rutaUrl = esVite ? `/images/${id}.${dec.ext}` : `./images/${id}.${dec.ext}`;
            archivos[rutaZip] = dec.bytes;
            mapaUrlMedia[id] = rutaUrl;
        }
    }
    if (Object.keys(mapaUrlMedia).length) {
        for (const [k, v] of Object.entries(archivos)) {
            if (typeof v === 'string') {
                archivos[k] = v.replace(/media:\/\/(m-\d+)/g, (full, id) => mapaUrlMedia[id] || full);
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

