// js/events.js

// --- LÓGICA COMPARTIDA DE UI (Header y Sidebar) ---
// (Copiado de home.js / cycle.js para mantener el comportamiento)

const sideMenu = document.getElementById('sideMenu');
const menuBtn = document.getElementById('menuBtn');
const closeMenuBtn = document.getElementById('closeMenuBtn');
const menuOverlay = document.getElementById('menuOverlay');
const logoutBtn = document.getElementById('logoutBtn');
const loadingSpinner = document.getElementById('loadingSpinner');
const modal = document.getElementById('customModal');

// Función helper para mostrar el spinner
function showLoading(show = true) {
    loadingSpinner.classList.toggle('hidden', !show);
}

// Función helper para mostrar el modal (simplificado, tus compañeros deben tener una más completa)
function showCustomModal(title, message, buttons) {
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalMessage').textContent = message;
    const btnContainer = document.getElementById('modalButtons');
    btnContainer.innerHTML = '';
    
    buttons.forEach(btnConfig => {
        const btn = document.createElement('button');
        btn.textContent = btnConfig.text;
        btn.className = btnConfig.className || 'bg-pink-500 text-white font-medium py-2 px-4 rounded-lg hover:bg-pink-600 transition-colors active:scale-95';
        btn.onclick = () => {
            modal.classList.add('hidden');
            if (btnConfig.action) btnConfig.action();
        };
        btnContainer.appendChild(btn);
    });
    modal.classList.remove('hidden');
}

// Lógica del Sidebar
menuBtn.addEventListener('click', () => {
    sideMenu.classList.add('menu-open');
    menuOverlay.classList.remove('hidden');
});

[closeMenuBtn, menuOverlay].forEach(el => {
    el.addEventListener('click', () => {
        sideMenu.classList.remove('menu-open');
        menuOverlay.classList.add('hidden');
    });
});

// Lógica de Cerrar Sesión
logoutBtn.addEventListener('click', () => {
    showCustomModal(
        'Confirmar Cierre de Sesión',
        '¿Estás seguro que deseas cerrar la sesión?',
        [
            { text: 'Cancelar', className: 'bg-gray-200 text-gray-700 font-medium py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors active:scale-95' },
            { text: 'Cerrar Sesión', action: () => {
                window.api.logoutFromBackend(); // Función de api.js
                window.location.href = 'login.html'; // Redirigir (asumiendo que existe un login.html)
            }}
        ]
    );
});


// --- LÓGICA ESPECÍFICA DE EVENTOS ---

const eventsListContainer = document.getElementById('eventsListContainer');
const eventForm = document.getElementById('eventForm');

document.addEventListener('DOMContentLoaded', () => {
    // Si no hay token, redirigir
    // if (!localStorage.getItem('token')) { 
    //     window.location.href = 'login.html';
    //     return;
    // }
    
    loadEvents();
    eventForm.addEventListener('submit', createEventHandler);
});


async function loadEvents() {
    showLoading();
    eventsListContainer.innerHTML = ''; 

    try {
        const eventos = await window.api.events.getAll();
        
        if (eventos.length === 0) {
            eventsListContainer.innerHTML = '<p class="text-gray-500 text-center p-4 bg-white/50 rounded-xl shadow-sm">No tienes eventos importantes registrados.</p>';
            return;
        }

        eventos.forEach(evento => {
            const date = new Date(evento.event_date);
            const dateStr = date.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
            
            // Creamos un card con el estilo de tus compañeros (fondo blanco, sombra)
            const item = document.createElement('div');
            item.className = 'bg-white rounded-xl p-4 shadow-md flex items-center justify-between transition-shadow hover:shadow-lg';
            item.innerHTML = `
                <div>
                    <h4 class="text-base font-semibold text-gray-800">${evento.title}</h4>
                    <p class="text-sm text-pink-500 font-medium">${dateStr}</p>
                    <p class="text-xs text-gray-500 mt-1">${evento.description ? evento.description.substring(0, 50) + '...' : 'Sin descripción'}</p>
                </div>
                <button onclick="window.verDetalle('${evento.id}')"
                        class="text-sm text-pink-500 hover:text-pink-600 font-medium ml-4 flex-shrink-0 active:scale-95">
                    Ver
                </button>
            `;
            eventsListContainer.appendChild(item);
        });

    } catch (error) {
        console.error("Error al cargar eventos:", error);
        eventsListContainer.innerHTML = '<p class="text-red-500 text-center p-4 bg-red-50/50 rounded-xl shadow-sm">Error al cargar eventos. Intenta más tarde.</p>';
    } finally {
        showLoading(false);
    }
}

// --- FUNCIÓN 2: MANEJADOR DEL FORMULARIO (POST) ---
async function createEventHandler(e) {
    e.preventDefault();
    const btn = document.getElementById('submitEventBtn');
    
    // Extracción de datos usando los IDs que has definido
    const nuevoEvento = {
        title: document.getElementById('inputTitulo').value,
        event_date: document.getElementById('inputFecha').value,
        location: document.getElementById('inputLugar').value, // <-- NUEVO
        description: document.getElementById('inputDescripcion').value, // <-- ID COINCIDENTE
        time: document.getElementById('inputHora').value, // <-- NUEVO
    };
    
    // Validación mínima para mostrar el spinner y deshabilitar el botón
    btn.disabled = true;
    btn.innerText = "Guardando...";
    showLoading(); // Muestra el spinner global

    try {
        
        await window.api.events.create(nuevoEvento);
        
        eventForm.reset();
        await loadEvents(); // Recargar la lista
        
        showCustomModal('Éxito', 'Evento guardado correctamente.', [{ text: 'Aceptar' }]);

    } catch (error) {
        showCustomModal('Error', `No se pudo guardar el evento. ${error.message}`, [{ text: 'Cerrar' }]);
        console.error("Error al crear evento:", error);
    } finally {
        btn.disabled = false;
        btn.innerText = "Guardar Evento";
        showLoading(false); // Oculta el spinner
    }
}

window.verDetalle = async function(id) {
    showLoading();
    try {
        const evento = await window.api.events.getById(id);
        
        showCustomModal(
            evento.title,
            `Fecha: ${new Date(evento.event_date).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}\nDescripción: ${evento.description || 'N/A'}`,
            [{ text: 'Cerrar' }]
        );

    } catch (error) {
        showCustomModal('Error', 'No se pudo cargar el detalle del evento.', [{ text: 'Cerrar' }]);
    } finally {
        showLoading(false);
    }
};