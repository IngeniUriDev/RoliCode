async function autenticarAdmin(evento) {
    if (evento) evento.preventDefault();
    const clave = document.getElementById('input-clave-admin').value;
    const msgEstado = document.getElementById('mensaje-estado-admin');
    const cajaLogin = document.getElementById('caja-login-admin');
    const panelPrivado = document.getElementById('contenedor-privado-admin');

    const res = await fetch(`/api/portafolio/contacto?clave=${encodeURIComponent(clave)}`);
    if (res.ok) {
        const solicitudes = await res.json();
        cajaLogin.classList.add('hidden');
        panelPrivado.classList.remove('hidden');
        msgEstado.textContent = '';
        document.getElementById('kpi-total-solicitudes').textContent = solicitudes.length;

        const contenedor = document.getElementById('lista-solicitudes');
        if (solicitudes.length === 0) {
            contenedor.innerHTML = '';
            const emptyCard = document.createElement('div');
            emptyCard.className = 'card';
            const h3 = document.createElement('h3');
            h3.textContent = 'Bandeja de Entrada Limpia';
            const p = document.createElement('p');
            p.textContent = 'Actualmente hay 0 solicitudes de cotización registradas. Cuando un cliente envíe el formulario en la página pública, aparecerá aquí.';
            emptyCard.append(h3, p);
            contenedor.appendChild(emptyCard);
        } else {
            contenedor.innerHTML = '';
            solicitudes.forEach(sol => {
                const card = document.createElement('div');
                card.className = 'card';

                const code = document.createElement('span');
                code.className = 'card-code';
                code.textContent = `Ticket SQL #${sol.id} • ${sol.servicioInteres || ''}`;

                const h3 = document.createElement('h3');
                h3.textContent = `${sol.nombreCliente || ''} (${sol.email || ''})`;

                const p = document.createElement('p');
                p.textContent = sol.mensaje || '';

                const tag = document.createElement('span');
                tag.className = 'status-tag status-ready';
                tag.textContent = `Presupuesto: $${sol.presupuesto ?? 0} MXN`;

                card.append(code, h3, p, tag);
                contenedor.appendChild(card);
            });
        }
    } else {
        const errData = await res.json().catch(() => ({}));
        msgEstado.style.color = 'var(--accent-red)';
        msgEstado.textContent = errData.error || 'Acceso denegado: Contraseña incorrecta.';
    }
}

function cerrarSesion() {
    document.getElementById('input-clave-admin').value = '';
    document.getElementById('contenedor-privado-admin').classList.add('hidden');
    document.getElementById('caja-login-admin').classList.remove('hidden');
}

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('form-login-admin')?.addEventListener('submit', autenticarAdmin);
    document.getElementById('btn-refresh-admin')?.addEventListener('click', () => autenticarAdmin());
    document.getElementById('btn-logout-admin')?.addEventListener('click', cerrarSesion);
});
