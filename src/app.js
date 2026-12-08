const STORE_USERS = 'tallerpro_users_v1';
const STORE_SESSION = 'tallerpro_session_v1';
const STORE_ORDERS = 'tallerpro_orders_v1';
const app = document.querySelector('#app');

const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
};
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const getSession = () => read(STORE_SESSION, null);
const allOrders = () => read(STORE_ORDERS, []);
const money = (value) => new Intl.NumberFormat('es-SV', { style: 'currency', currency: 'USD' }).format(Number(value || 0));
const safe = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const today = () => new Date().toISOString().slice(0, 10);

function renderAuth(mode = 'login', error = '') {
  const isRegister = mode === 'register';
  app.innerHTML = `
    <main class="auth-shell">
      <section class="auth-art">
        <div class="brand"><span class="brand-mark">T</span><span>Taller<span class="brand-light">Pro</span></span></div>
        <div class="art-copy"><span class="eyebrow">ORDEN Y CONTROL</span><h1>Tu taller,<br><em>en marcha.</em></h1><p>Una forma sencilla de organizar los servicios y dar seguimiento a cada vehículo.</p></div>
        <div class="art-bottom"><span class="status-dot"></span> Panel de órdenes de servicio</div>
        <div class="art-orbit orbit-one"></div><div class="art-orbit orbit-two"></div>
      </section>
      <section class="auth-form-wrap">
        <div class="auth-form">
          <span class="eyebrow">${isRegister ? 'CREA TU ESPACIO' : 'BIENVENIDA DE NUEVO'}</span>
          <h2>${isRegister ? 'Crear cuenta' : 'Iniciar sesión'}</h2>
          <p class="muted">${isRegister ? 'Registra tus datos para comenzar a organizar el taller.' : 'Ingresa tus datos para ver tus órdenes.'}</p>
          ${error ? `<div class="alert">${safe(error)}</div>` : ''}
          <form id="auth-form" novalidate>
            ${isRegister ? `<label>Nombre completo<input name="name" autocomplete="name" placeholder="Ej. Darlyn Andrade" required /></label>` : ''}
            <label>Correo electrónico<input name="email" type="email" autocomplete="email" placeholder="nombre@correo.com" required /></label>
            <label>Contraseña<input name="password" type="password" autocomplete="${isRegister ? 'new-password' : 'current-password'}" placeholder="${isRegister ? 'Al menos 6 caracteres' : 'Tu contraseña'}" required /></label>
            <button class="button primary full" type="submit">${isRegister ? 'Crear cuenta' : 'Entrar'} <span>→</span></button>
          </form>
          <p class="switch-auth">${isRegister ? '¿Ya tienes cuenta?' : '¿Primera vez aquí?'} <button id="switch-auth" class="text-button">${isRegister ? 'Inicia sesión' : 'Crea una cuenta'}</button></p>
          <p class="demo-note">Proyecto académico de demostración. Usa datos ficticios.</p>
        </div>
      </section>
    </main>`;
  document.querySelector('#switch-auth').addEventListener('click', () => renderAuth(isRegister ? 'login' : 'register'));
  document.querySelector('#auth-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const email = data.email.trim().toLowerCase();
    const users = read(STORE_USERS, []);
    if (!email.includes('@')) return renderAuth(mode, 'Escribe un correo electrónico válido.');
    if (data.password.length < 6) return renderAuth(mode, 'La contraseña debe tener al menos 6 caracteres.');
    if (isRegister) {
      if (!data.name.trim()) return renderAuth(mode, 'Escribe tu nombre.');
      if (users.some((user) => user.email === email)) return renderAuth(mode, 'Ya existe una cuenta con ese correo.');
      const user = { id: crypto.randomUUID(), name: data.name.trim(), email, password: data.password };
      write(STORE_USERS, [...users, user]);
      write(STORE_SESSION, { userId: user.id });
      renderDashboard();
    } else {
      const user = users.find((item) => item.email === email && item.password === data.password);
      if (!user) return renderAuth(mode, 'El correo o la contraseña no coinciden.');
      write(STORE_SESSION, { userId: user.id });
      renderDashboard();
    }
  });
}

function currentUser() {
  const session = getSession();
  return session ? read(STORE_USERS, []).find((user) => user.id === session.userId) : null;
}
function userOrders() {
  const user = currentUser();
  return allOrders().filter((order) => order.userId === user?.id).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}
function renderDashboard() {
  const user = currentUser();
  if (!user) return renderAuth();
  const orders = userOrders();
  const active = orders.filter((order) => order.status !== 'Entregado').length;
  const waiting = orders.filter((order) => order.status === 'En espera').length;
  app.innerHTML = `
    <div class="app-shell">
      <aside class="sidebar">
        <div class="brand"><span class="brand-mark">T</span><span>Taller<span class="brand-light">Pro</span></span></div>
        <div class="side-label">ESPACIO DE TRABAJO</div>
        <button class="nav-item selected"><span class="nav-icon">▦</span> Órdenes</button>
        <div class="sidebar-bottom"><div class="user-avatar">${safe(user.name.charAt(0).toUpperCase())}</div><div class="user-meta"><strong>${safe(user.name)}</strong><span>${safe(user.email)}</span></div><button id="logout" class="logout" title="Cerrar sesión">↪</button></div>
      </aside>
      <main class="main-content">
        <header class="topbar"><div class="breadcrumbs">Taller <span>/</span> <strong>Órdenes de servicio</strong></div><span class="today-label">${new Intl.DateTimeFormat('es-SV', { dateStyle: 'long' }).format(new Date())}</span></header>
        <section class="page-content">
          <div class="page-heading"><div><span class="eyebrow">RESUMEN DEL TALLER</span><h1>Órdenes de servicio</h1><p class="muted">Administra los trabajos y mantén cada cambio guardado.</p></div><button id="new-order" class="button primary">＋ Nueva orden</button></div>
          <div class="stats-grid">
            <article class="stat-card"><div class="stat-icon icon-blue">▤</div><span>Total de órdenes</span><strong>${orders.length}</strong><small>Registradas en este espacio</small></article>
            <article class="stat-card"><div class="stat-icon icon-amber">◷</div><span>En proceso</span><strong>${active}</strong><small>Órdenes sin entregar</small></article>
            <article class="stat-card"><div class="stat-icon icon-green">↗</div><span>En espera</span><strong>${waiting}</strong><small>Pendientes de revisión</small></article>
          </div>
          <section class="orders-panel"><div class="panel-heading"><div><h2>Actividad reciente</h2><p class="muted">${orders.length ? `${orders.length} ${orders.length === 1 ? 'orden registrada' : 'órdenes registradas'}` : 'Tus órdenes aparecerán aquí'}</p></div><span class="table-tag">${orders.length} TOTAL</span></div>
            ${orders.length ? `<div class="table-wrap"><table><thead><tr><th>CLIENTE / VEHÍCULO</th><th>PLACA</th><th>SERVICIO</th><th>ESTADO</th><th>MONTO ESTIMADO</th><th></th></tr></thead><tbody>${orders.map(orderRow).join('')}</tbody></table></div>` : `<div class="empty-state"><div class="empty-icon">⌕</div><h3>Aún no hay órdenes</h3><p>Registra un servicio para comenzar a llevar el control.</p><button id="empty-new" class="button outline">Crear primera orden</button></div>`}
          </section>
          <p class="storage-note"><span>●</span> Los datos de esta demostración se guardan en este dispositivo y navegador.</p>
        </section>
      </main>
    </div>`;
  document.querySelector('#new-order').addEventListener('click', () => renderOrderForm());
  document.querySelector('#empty-new')?.addEventListener('click', () => renderOrderForm());
  document.querySelector('#logout').addEventListener('click', () => { localStorage.removeItem(STORE_SESSION); renderAuth(); });
  document.querySelectorAll('[data-edit]').forEach((button) => button.addEventListener('click', () => renderOrderForm(button.dataset.edit)));
  document.querySelectorAll('[data-delete]').forEach((button) => button.addEventListener('click', () => deleteOrder(button.dataset.delete)));
}
function orderRow(order) {
  return `<tr><td><div class="customer-cell"><span class="car-icon">⌁</span><div><strong>${safe(order.customer)}</strong><small>${safe(order.vehicle)}</small></div></div></td><td>${safe(order.plate)}</td><td>${safe(order.service)}</td><td><span class="badge ${order.status === 'Entregado' ? 'badge-green' : order.status === 'En espera' ? 'badge-amber' : 'badge-blue'}"><i></i>${safe(order.status)}</span></td><td class="amount">${money(order.amount)}</td><td><div class="row-actions"><button data-edit="${safe(order.id)}" title="Editar orden">Editar</button><button data-delete="${safe(order.id)}" title="Eliminar orden" class="delete-action">×</button></div></td></tr>`;
}
function renderOrderForm(orderId = '') {
  const existing = orderId ? userOrders().find((order) => order.id === orderId) : null;
  const values = existing || { customer: '', phone: '', vehicle: '', plate: '', service: '', status: 'En proceso', amount: '', date: today(), notes: '' };
  app.innerHTML = `<div class="form-shell"><header class="form-topbar"><button id="back" class="back-button">← <span>Volver a órdenes</span></button><div class="brand compact"><span class="brand-mark">T</span><span>Taller<span class="brand-light">Pro</span></span></div></header><main class="form-page"><div class="form-title"><span class="eyebrow">${existing ? 'ACTUALIZAR SERVICIO' : 'NUEVO SERVICIO'}</span><h1>${existing ? 'Editar orden' : 'Crear orden'}</h1><p class="muted">Completa la información del cliente y del vehículo.</p></div><form id="order-form" class="order-card"><div class="form-section-title"><span class="section-number">01</span><div><h2>Datos del servicio</h2><p>Información principal de la orden</p></div></div><div class="fields-grid"><label>Nombre del cliente <b>*</b><input name="customer" value="${safe(values.customer)}" placeholder="Nombre completo" required /></label><label>Teléfono<input name="phone" value="${safe(values.phone)}" placeholder="0000-0000" /></label><label>Vehículo <b>*</b><input name="vehicle" value="${safe(values.vehicle)}" placeholder="Marca, modelo y año" required /></label><label>Placa <b>*</b><input name="plate" value="${safe(values.plate)}" placeholder="Ej. P123-456" required /></label><label class="span-2">Servicio solicitado <b>*</b><input name="service" value="${safe(values.service)}" placeholder="Ej. Cambio de aceite y revisión" required /></label><label>Estado<select name="status"><option ${values.status === 'En espera' ? 'selected' : ''}>En espera</option><option ${values.status === 'En proceso' ? 'selected' : ''}>En proceso</option><option ${values.status === 'Entregado' ? 'selected' : ''}>Entregado</option></select></label><label>Monto estimado (USD)<input name="amount" type="number" min="0" step="0.01" value="${safe(values.amount)}" placeholder="0.00" /></label><label>Fecha de ingreso<input name="date" type="date" value="${safe(values.date)}" /></label><label class="span-2">Notas adicionales<textarea name="notes" rows="3" placeholder="Detalles del diagnóstico o del trabajo...">${safe(values.notes)}</textarea></label></div><div class="form-footer"><span><b>*</b> Campos obligatorios</span><div><button type="button" id="cancel" class="button outline">Cancelar</button><button type="submit" class="button primary">${existing ? 'Guardar cambios' : 'Guardar orden'} <span>→</span></button></div></div></form></main></div>`;
  document.querySelector('#back').addEventListener('click', renderDashboard);
  document.querySelector('#cancel').addEventListener('click', renderDashboard);
  document.querySelector('#order-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const user = currentUser();
    const all = allOrders();
    const now = new Date().toISOString();
    const next = { ...values, ...data, id: existing?.id || crypto.randomUUID(), userId: user.id, amount: Number(data.amount || 0), updatedAt: now, createdAt: existing?.createdAt || now };
    write(STORE_ORDERS, existing ? all.map((item) => item.id === existing.id ? next : item) : [...all, next]);
    renderDashboard();
  });
}
function deleteOrder(id) {
  if (!confirm('¿Quieres eliminar esta orden?')) return;
  write(STORE_ORDERS, allOrders().filter((order) => order.id !== id));
  renderDashboard();
}

if (getSession() && currentUser()) renderDashboard(); else renderAuth();
