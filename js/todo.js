// Frontend to fetch and display todos for the current couple
// Strategy:
// 1) Try to get the logged-in user via `window.supabaseClient.auth.getUser()`.
// 2) If user exists, query `profiles` table to get `couple_id`.
// 3) Call backend endpoint `/todos/{couple_id}` to get that couple's todos.
// 4) Fallback: if no session, try `localStorage.couple_id` or ask the user.

async function getCurrentCoupleId() {
  try {
    // 1) Fast path: localStorage (useful for testing or when session isn't available yet)
    const stored = localStorage.getItem('couple_id');
    if (stored) {
      console.debug('Using couple_id from localStorage', stored);
      return stored;
    }

    // 2) If supabase client is available, try to get logged user and profile
    if (window.supabaseClient && window.supabaseClient.auth) {
      console.debug('supabaseClient detected, attempting to get user');
      const { data: userData, error: userError } = await window.supabaseClient.auth.getUser();
      if (userError) console.warn('supabase.auth.getUser error', userError);

      // support different shapes defensively
      const user = (userData && (userData.user || userData)) ? (userData.user || userData) : null;
      console.debug('Resolved user from supabase:', user);

      if (user && user.id) {
        const { data: profileData, error: profileError } = await window.supabaseClient
          .from('profiles')
          .select('couple_id')
          .eq('id', user.id)
          .single();

        if (profileError) console.warn('profile fetch error', profileError);
        console.debug('profileData from supabase:', profileData);

        // profileData may be the row itself or an object with a `data` field depending on client/version
        const profile = profileData && profileData.couple_id ? profileData : (profileData && profileData.data ? profileData.data : null);
        if (profile && profile.couple_id) {
          localStorage.setItem('couple_id', profile.couple_id);
          return profile.couple_id;
        }
      }
    } else {
      console.debug('window.supabaseClient not present');
    }

    // 3) last resort: ask the user (minimal, non-blocking)
    const promptId = prompt('Introduce tu couple_id para ver las tareas (cancel para omitir):');
    if (promptId) {
      localStorage.setItem('couple_id', promptId);
      return promptId;
    }
    return null;
  } catch (e) {
    console.warn('getCurrentCoupleId failed', e);
    return null;
  }
}

async function fetchTodosForCouple(coupleId) {
  const relativeUrl = `/todos/${encodeURIComponent(coupleId)}`;
  const absoluteUrl = `http://127.0.0.1:8000/todos/${encodeURIComponent(coupleId)}`;

  try {
    console.debug('Trying fetch (relative):', relativeUrl);
    const res = await fetch(relativeUrl);
    if (res.ok) {
      console.debug('Fetch (relative) OK', res.status);
      return await res.json();
    }
    console.warn('Fetch (relative) returned non-ok status', res.status);
  } catch (e) {
    console.warn('Fetch (relative) failed:', e);
  }

  // Fallback to absolute (useful when opening file:// or if frontend origin differs)
  try {
    console.debug('Trying fetch (absolute):', absoluteUrl);
    const res2 = await fetch(absoluteUrl);
    if (res2.ok) {
      console.debug('Fetch (absolute) OK', res2.status);
      return await res2.json();
    }
    console.warn('Fetch (absolute) returned non-ok status', res2.status);
  } catch (e2) {
    console.warn('Fetch (absolute) failed:', e2);
  }

  showAlert('No se pudo obtener las tareas desde el backend. Revisa la consola para más detalles.');
  return null;
}

// Generic request helper that tries relative then absolute origin
async function requestToBackend(path, options = {}) {
  const rel = path.startsWith('/') ? path : '/' + path;
  const abs = `http://127.0.0.1:8000${rel}`;
  let lastError = null;
  try {
    console.debug('requestToBackend try relative', rel, options);
    const r = await fetch(rel, options);
    if (r.ok) return await r.json();
    const text = await r.text().catch(() => '');
    console.warn('requestToBackend relative returned non-ok', r.status, text);
    lastError = { status: r.status, body: text };
  } catch (e) {
    console.warn('requestToBackend relative failed', e);
    lastError = { exception: String(e) };
  }

  try {
    console.debug('requestToBackend try absolute', abs, options);
    const r2 = await fetch(abs, options);
    if (r2.ok) return await r2.json();
    const text2 = await r2.text().catch(() => '');
    console.warn('requestToBackend absolute returned non-ok', r2.status, text2);
    lastError = { status: r2.status, body: text2 };
  } catch (e2) {
    console.warn('requestToBackend absolute failed', e2);
    lastError = { exception: String(e2) };
  }

  const message = 'requestToBackend: request failed - ' + JSON.stringify(lastError);
  throw new Error(message);
}

function renderTodos(todos) {
  console.debug('renderTodos called with:', todos);
  // support responses like { data: [...] }
  if (todos && todos.data && Array.isArray(todos.data)) {
    todos = todos.data;
  }
  const container = document.getElementById('todosContainer');
  const loading = document.getElementById('loading');
  if (loading) loading.remove();

  if (!todos || todos.length === 0) {
    container.innerHTML = '<p class="text-gray-500">No hay tareas para mostrar.</p>';
    return;
  }

  container.innerHTML = '';
  todos.forEach(t => {
    const card = document.createElement('div');
    card.className = 'bg-white rounded-2xl p-4 shadow-md group transition hover:shadow-lg';
    // prettier, richer card: avatar, metadata, styled toggle and actions
    const initials = escapeHtml((t.title || '').split(' ').map(s=>s[0]||'').slice(0,2).join('').toUpperCase());
    const titleClasses = t.completed ? 'font-semibold text-gray-800 line-through opacity-60' : 'font-semibold text-gray-800';
    const descClasses = t.completed ? 'text-sm text-gray-600 mt-1 line-through opacity-60' : 'text-sm text-gray-600 mt-1';
    card.innerHTML = `
      <div class="flex items-start gap-4">
        <div class="flex-shrink-0">
          <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-400 to-pink-600 flex items-center justify-center text-white font-bold">${initials || 'T'}</div>
        </div>
        <div class="flex-1">
          <div class="flex justify-between items-start">
            <div>
              <h3 class="${titleClasses}">${escapeHtml(t.title || '')}</h3>
              <p class="${descClasses}">${escapeHtml(t.description || '')}</p>
            </div>
            <div class="text-sm text-gray-500 text-right">
              <div class="text-xs">${escapeHtml(t.target_date || '')}</div>
              <div class="text-xs">${escapeHtml(t.target_time || '')}</div>
              <div class="mt-2 flex gap-2 justify-end">
                <button class="text-sm px-2 py-1 bg-gray-100 rounded-md edit-todo-btn" data-id="${t.id}">Editar</button>
                <button class="text-sm px-2 py-1 text-red-500 bg-red-50 rounded-md delete-todo-btn" data-id="${t.id}">Eliminar</button>
              </div>
            </div>
          </div>

          <div class="mt-3 flex items-center justify-between">
            <div class="flex items-center gap-3">
              <label class="flex items-center gap-3 cursor-pointer select-none">
                <input type="checkbox" class="todo-completed-checkbox hidden" data-id="${t.id}" ${t.completed ? 'checked' : ''} />
                <span class="todo-switch-outer w-12 h-6 rounded-full p-1 ${t.completed ? 'bg-pink-500' : 'bg-gray-200'} transition-colors">
                  <span class="todo-switch-inner bg-white w-4 h-4 rounded-full shadow transform ${t.completed ? 'translate-x-6' : ''} block"></span>
                </span>
                <span class="todo-switch-text text-sm text-gray-600">${t.completed ? 'Completada' : 'Marcar como hecha'}</span>
              </label>
            </div>
            <div class="text-xs text-gray-400">ID: ${escapeHtml((t.id||'').slice(0,8))}</div>
          </div>
        </div>
      </div>
    `;
    container.appendChild(card);
  });

  // Attach event listeners
  container.querySelectorAll('.todo-completed-checkbox').forEach(cb => {
    cb.addEventListener('change', async function (ev) {
      const id = this.getAttribute('data-id');
      const checked = this.checked;
      // Update UI in place to avoid reordering
      try {
        // optimistic UI update
        const label = this.closest('label');
        const switchOuter = label ? label.querySelector('.todo-switch-outer') : null;
        const switchInner = label ? label.querySelector('.todo-switch-inner') : null;
        const textSpan = label ? label.querySelector('.todo-switch-text') : null;

        if (checked) {
          if (switchOuter) switchOuter.classList.remove('bg-gray-200'), switchOuter.classList.add('bg-pink-500');
          if (switchInner) switchInner.classList.add('translate-x-6');
          if (textSpan) textSpan.textContent = 'Completada';
        } else {
          if (switchOuter) switchOuter.classList.remove('bg-pink-500'), switchOuter.classList.add('bg-gray-200');
          if (switchInner) switchInner.classList.remove('translate-x-6');
          if (textSpan) textSpan.textContent = 'Marcar como hecha';
        }

        // title and description style update
        const cardEl = this.closest('.group');
        if (cardEl) {
          const titleEl = cardEl.querySelector('h3');
          const descEl = cardEl.querySelector('p');
          if (titleEl) {
            if (checked) {
              titleEl.classList.add('line-through');
              titleEl.classList.add('opacity-60');
            } else {
              titleEl.classList.remove('line-through');
              titleEl.classList.remove('opacity-60');
            }
          }
          if (descEl) {
            if (checked) {
              descEl.classList.add('line-through');
              descEl.classList.add('opacity-60');
            } else {
              descEl.classList.remove('line-through');
              descEl.classList.remove('opacity-60');
            }
          }
        }

        // Send update to backend
        await patchTodoCompleted(id, checked);
      } catch (e) {
        console.warn('Failed to toggle completed', e);
        // revert UI state if request failed
        try { this.checked = !this.checked; } catch (err) {}
        showAlert('No se pudo actualizar la tarea. Revisa la consola.');
      }
    });
  });

  container.querySelectorAll('.delete-todo-btn').forEach(btn => {
    btn.addEventListener('click', async function (ev) {
      const id = this.getAttribute('data-id');
      showConfirm('¿Eliminar tarea?', async () => {
        try {
          await deleteTodo(id);
          const coupleId = localStorage.getItem('couple_id');
          const todos = await fetchTodosForCouple(coupleId);
          renderTodos(todos);
        } catch (e) {
          console.warn('deleteTodo failed', e);
          showAlert('No se pudo eliminar la tarea. Revisa la consola.');
        }
      });
    });
  });

  // Edit buttons
  container.querySelectorAll('.edit-todo-btn').forEach(btn => {
    btn.addEventListener('click', async function (ev) {
      const id = this.getAttribute('data-id');
      try {
        // fetch the current todo item to prefill
        const resp = await requestToBackend(`/todos/item/${encodeURIComponent(id)}`);
        if (resp) showEditTodoModal(resp);
      } catch (e) {
        console.warn('Failed to fetch todo for edit', e);
        showAlert('No se pudo abrir el editor. Revisa la consola.');
      }
    });
  });
}

// Patch completed status
async function patchTodoCompleted(todoId, completed) {
  // Endpoint expects query param 'completed' (as bool)
  const path = `/todos/${encodeURIComponent(todoId)}/completed?completed=${completed}`;
  return await requestToBackend(path, { method: 'PATCH' });
}

// Delete todo
async function deleteTodo(todoId) {
  const path = `/todos/${encodeURIComponent(todoId)}`;
  return await requestToBackend(path, { method: 'DELETE' });
}

// Create todo (expects payload with couple_id, created_by_user_id, title, description, target_date, target_time)
async function createTodo(payload) {
  const path = `/todos/`;
  return await requestToBackend(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
}

// Update todo via PUT
async function updateTodo(todoId, payload) {
  const path = `/todos/${encodeURIComponent(todoId)}`;
  return await requestToBackend(path, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
}

// Add floating Add Task button and handler
function ensureAddTaskButton() {
  if (document.getElementById('addTaskBtn')) return;
  const btn = document.createElement('button');
  btn.id = 'addTaskBtn';
    btn.className = 'fixed bottom-24 right-6 w-20 h-20 rounded-full shadow-2xl z-50 flex items-center justify-center transform hover:scale-105 transition-transform focus:outline-none';
    btn.innerHTML = `
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="0" y="0" width="24" height="24" rx="12" fill="url(#g)" />
        <g stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 7v10" />
          <path d="M7 12h10" />
        </g>
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#ec4899" />
            <stop offset="100%" stop-color="#db2777" />
          </linearGradient>
        </defs>
      </svg>
    `;
    btn.setAttribute('aria-label', 'Agregar tarea');
    btn.title = 'Agregar tarea';
    // Add a subtle ring for focus accessibility
    btn.style.boxShadow = '0 10px 25px rgba(219,39,119,0.18)';
    btn.style.background = 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)';
  btn.title = 'Agregar tarea';
  btn.addEventListener('click', () => showCreateTodoModal());
  document.body.appendChild(btn);
}

function showCreateTodoModal() {
  try {
    const modal = document.getElementById('customModal');
    const modalTitle = document.getElementById('modalTitle');
    const modalMessage = document.getElementById('modalMessage');
    const modalButtons = document.getElementById('modalButtons');

    modalTitle.textContent = 'Crear nueva tarea';
    modalMessage.innerHTML = `
      <div class="flex flex-col gap-3">
        <input id="newTodoTitle" class="border p-2 rounded" placeholder="Título" />
        <textarea id="newTodoDesc" class="border p-2 rounded" placeholder="Descripción"></textarea>
        <input id="newTodoDate" type="date" class="border p-2 rounded" />
        <input id="newTodoTime" type="time" class="border p-2 rounded" />
      </div>
    `;
    modalButtons.innerHTML = '';

    const cancelBtn = document.createElement('button');
    cancelBtn.textContent = 'Cancelar';
    cancelBtn.className = 'flex-1 py-3 bg-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-300 transition-colors';
    cancelBtn.onclick = hideModal;
    modalButtons.appendChild(cancelBtn);

    const createBtn = document.createElement('button');
    createBtn.textContent = 'Crear';
    createBtn.className = 'flex-1 py-3 bg-pink-500 text-white rounded-xl font-semibold hover:bg-pink-600 transition-colors';
    createBtn.onclick = async () => {
      const title = document.getElementById('newTodoTitle').value.trim();
      const desc = document.getElementById('newTodoDesc').value.trim();
      const date = document.getElementById('newTodoDate').value || null;
      const time = document.getElementById('newTodoTime').value || null;
      const coupleId = localStorage.getItem('couple_id');
      if (!title) { showAlert('El título es obligatorio'); return; }

      // Try to populate created_by_user_id from supabase session if available
      let createdBy = '';
      try {
        if (window.supabaseClient && window.supabaseClient.auth) {
          const { data: ud, error: ue } = await window.supabaseClient.auth.getUser();
          if (ue) console.debug('getUser error', ue);
          const user = ud && (ud.user || ud) ? (ud.user || ud) : null;
          if (user && user.id) createdBy = String(user.id);
        }
      } catch (e) {
        console.warn('Could not get supabase user id', e);
      }

      const payload = {
        couple_id: coupleId,
        created_by_user_id: createdBy || '',
        title: title,
        description: desc,
        target_date: date,
        target_time: time
      };
      try {
        console.debug('Creating todo payload:', payload);
        const resp = await createTodo(payload);
        console.debug('Create response:', resp);
        hideModal();
        const todos = await fetchTodosForCouple(coupleId);
        renderTodos(todos);
      } catch (e) {
        console.warn('createTodo failed', e);
        showAlert('No se pudo crear la tarea. Revisa la consola.\n' + (e && e.message ? e.message : ''));
      }
    };
    modalButtons.appendChild(createBtn);

    modal.classList.remove('hidden');
  } catch (e) {
    console.warn('showCreateTodoModal error', e);
  }
}

function showEditTodoModal(todo) {
  try {
    const modal = document.getElementById('customModal');
    const modalTitle = document.getElementById('modalTitle');
    const modalMessage = document.getElementById('modalMessage');
    const modalButtons = document.getElementById('modalButtons');

    modalTitle.textContent = 'Editar tarea';
    modalMessage.innerHTML = `
      <div class="flex flex-col gap-3">
        <input id="editTodoTitle" class="border p-2 rounded" placeholder="Título" value="${escapeHtml(todo.title || '')}" />
        <textarea id="editTodoDesc" class="border p-2 rounded" placeholder="Descripción">${escapeHtml(todo.description || '')}</textarea>
        <input id="editTodoDate" type="date" class="border p-2 rounded" value="${escapeHtml(todo.target_date || '')}" />
        <input id="editTodoTime" type="time" class="border p-2 rounded" value="${escapeHtml(todo.target_time || '')}" />
      </div>
    `;
    modalButtons.innerHTML = '';

    const cancelBtn = document.createElement('button');
    cancelBtn.textContent = 'Cancelar';
    cancelBtn.className = 'flex-1 py-3 bg-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-300 transition-colors';
    cancelBtn.onclick = hideModal;
    modalButtons.appendChild(cancelBtn);

    const saveBtn = document.createElement('button');
    saveBtn.textContent = 'Guardar';
    saveBtn.className = 'flex-1 py-3 bg-pink-500 text-white rounded-xl font-semibold hover:bg-pink-600 transition-colors';
    saveBtn.onclick = async () => {
      const title = document.getElementById('editTodoTitle').value.trim();
      const desc = document.getElementById('editTodoDesc').value.trim();
      const date = document.getElementById('editTodoDate').value || null;
      const time = document.getElementById('editTodoTime').value || null;
      if (!title) { showAlert('El título es obligatorio'); return; }
      const payload = {
        title: title,
        description: desc,
        target_date: date,
        target_time: time
      };
      try {
        await updateTodo(todo.id, payload);
        hideModal();
        const coupleId = localStorage.getItem('couple_id');
        const todos = await fetchTodosForCouple(coupleId);
        renderTodos(todos);
      } catch (e) {
        console.warn('updateTodo failed', e);
        showAlert('No se pudo actualizar la tarea. Revisa la consola.');
      }
    };
    modalButtons.appendChild(saveBtn);

    modal.classList.remove('hidden');
  } catch (e) {
    console.warn('showEditTodoModal error', e);
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Init
document.addEventListener('DOMContentLoaded', async () => {
  // Ensure any leftover modal is hidden on page load (avoid flash of 'en construcción')
  try {
    hideModal();
    const mt = document.getElementById('modalTitle'); if (mt) mt.textContent = '';
    const mm = document.getElementById('modalMessage'); if (mm) mm.textContent = '';
    const mb = document.getElementById('modalButtons'); if (mb) mb.innerHTML = '';
  } catch (e) {}
  const coupleId = await getCurrentCoupleId();
  if (!coupleId) {
    const container = document.getElementById('todosContainer');
    if (container) container.innerHTML = '<p class="text-gray-500">No hay pareja identificada. Inicia sesión o introduce tu código.</p>';
    return;
  }

  const todos = await fetchTodosForCouple(coupleId);
  renderTodos(todos);
  // Ensure the Add Task button is available after we have a coupleId
  ensureAddTaskButton();
});

// --- UI helpers: reuse minimal modal + nav/menu behavior like other pages ---
function showModal(title, message, buttons) {
  try {
    const modal = document.getElementById('customModal');
    const modalTitle = document.getElementById('modalTitle');
    const modalMessage = document.getElementById('modalMessage');
    const modalButtons = document.getElementById('modalButtons');

    modalTitle.textContent = title;
    modalMessage.textContent = message;
    modalButtons.innerHTML = '';

    buttons.forEach(btn => {
      const button = document.createElement('button');
      button.textContent = btn.text;
      button.className = btn.className;
      button.onclick = () => {
        hideModal();
        if (btn.onClick) btn.onClick();
      };
      modalButtons.appendChild(button);
    });

    modal.classList.remove('hidden');
  } catch (e) {
    console.warn('showModal error', e);
  }
}

function hideModal() {
  try { document.getElementById('customModal').classList.add('hidden'); } catch (e) {}
}

function showAlert(message) {
  showModal('Aviso', message, [
    {
      text: 'Aceptar',
      className: 'flex-1 py-3 bg-pink-500 text-white rounded-xl font-semibold hover:bg-pink-600 transition-colors',
      onClick: null
    }
  ]);
}

function showConfirm(message, onConfirm) {
  showModal('Confirmar', message, [
    {
      text: 'Cancelar',
      className: 'flex-1 py-3 bg-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-300 transition-colors',
      onClick: null
    },
    {
      text: 'Confirmar',
      className: 'flex-1 py-3 bg-pink-500 text-white rounded-xl font-semibold hover:bg-pink-600 transition-colors',
      onClick: onConfirm
    }
  ]);
}

// Attach bottom nav behavior and menu handlers (safe, non-intrusive)
document.addEventListener('DOMContentLoaded', () => {
  try {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
      item.addEventListener('click', function (ev) {
        const page = this.getAttribute('data-page');

        // Manage active classes
        navItems.forEach(nav => {
          nav.classList.remove('text-pink-500');
          nav.classList.add('text-gray-400');
        });

        this.classList.remove('text-gray-400');
        this.classList.add('text-pink-500');

        // If it's an anchor, let default navigation happen
        if (this.tagName === 'A') return;

        // Navigate or show placeholder
        if (page === 'home') {
          window.location.href = 'home.html';
        } else if (page === 'cycle') {
          window.location.href = 'cycle.html';
        } else if (page === 'todo') {
          // we're on todo page
          return;
        } else if (page === 'events' || page === 'goals') {
          showAlert(`Página "${page}" en construcción`);
        } else {
          showAlert(`Página "${page}" en construcción`);
        }
      });
    });

    // Menu handlers
    const supabase = window.supabaseClient;
    const menuBtn = document.getElementById('menuBtn');
    const closeMenuBtn = document.getElementById('closeMenuBtn');
    const menuOverlay = document.getElementById('menuOverlay');
    const sideMenu = document.getElementById('sideMenu');
    const logoutBtn = document.getElementById('logoutBtn');
    const invitePartnerBtn = document.getElementById('invitePartnerBtn');

    function openMenu() {
      if (menuOverlay) menuOverlay.classList.remove('hidden');
      if (sideMenu) {
        // Tailwind classes: remove off-screen and add visible
        sideMenu.classList.remove('translate-x-full');
        sideMenu.classList.add('translate-x-0');
      }
    }
    function closeMenu() {
      if (menuOverlay) menuOverlay.classList.add('hidden');
      if (sideMenu) {
        sideMenu.classList.remove('translate-x-0');
        sideMenu.classList.add('translate-x-full');
      }
    }

    if (menuBtn) menuBtn.addEventListener('click', (e) => { e.preventDefault(); openMenu(); });
    if (closeMenuBtn) closeMenuBtn.addEventListener('click', closeMenu);
    if (menuOverlay) menuOverlay.addEventListener('click', closeMenu);
    if (invitePartnerBtn) invitePartnerBtn.addEventListener('click', () => { window.location.href = 'invite.html'; });

    if (logoutBtn) logoutBtn.addEventListener('click', async () => {
      showConfirm('¿Deseas cerrar sesión?', async () => {
        try {
          if (supabase && supabase.auth) await supabase.auth.signOut();
        } catch (e) { console.warn('supabase signOut failed', e); }
        try { if (window.api && window.api.logoutFromBackend) window.api.logoutFromBackend(); } catch (e) {}
        window.location.href = 'index.html';
      });
    });
  } catch (e) {
    console.warn('Nav/menu init failed', e);
  }
});
