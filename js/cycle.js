// ========================================
// CYCLE & WELLNESS PAGE
// ========================================

// Loading spinner functions
function showLoading() {
    document.getElementById('loadingSpinner').classList.remove('hidden');
}

function hideLoading() {
    document.getElementById('loadingSpinner').classList.add('hidden');
}

// Function to format date (global)
function formatDate(dateString) {
    const date = new Date(dateString + 'T00:00:00');
    return date.toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' });
}

// Page initialization
document.addEventListener('DOMContentLoaded', async () => {
    const supabase = window.supabaseClient;
    
    // Check if user is authenticated
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
        // User is not logged in, redirect to login page
        window.location.href = 'index.html';
        return;
    }
    
    console.log('User logged in:', session.user);
    
    // Get user profile to check gender
    const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('gender')
        .eq('id', session.user.id)
        .single();
    
    if (profileError) {
        console.error('Error fetching profile:', profileError);
    }
    
    const userGender = profile?.gender;
    console.log('User gender:', userGender);
    
    // Show/hide buttons based on gender - get button references
    const ovulationBtn = document.querySelector('[data-action="ovulation"]');
    const periodBtn = document.querySelector('[data-action="period"]');
    const contraceptiveBtn = document.querySelector('[data-action="contraceptive"]');
    const intimacyBtn = document.querySelector('[data-action="intimacy"]');
    
    if (userGender === 'male') {
        // Hide ovulation, period, and contraceptive buttons for men
        if (ovulationBtn) ovulationBtn.style.display = 'none';
        if (periodBtn) periodBtn.style.display = 'none';
        if (contraceptiveBtn) contraceptiveBtn.style.display = 'none';
    }
    
    // Custom Modal Functions
    function showModal(title, message, buttons) {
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
    }
    
    function hideModal() {
        document.getElementById('customModal').classList.add('hidden');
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
    
    // Bottom navigation functionality
    const navItems = document.querySelectorAll('.nav-item');
    
    navItems.forEach(item => {
        item.addEventListener('click', function() {
            const page = this.getAttribute('data-page');
            
            if (page === 'home') {
                window.location.href = 'home.html';
            } else if (page === 'cycle') {
                // Already on this page
                return;
            } else if (page === 'events') {
                window.location.href = 'events.html';
            } else {
                showAlert(`Página "${page}" en construcción`);
            }
        });
    });
    
    // Menu functionality
    const menuBtn = document.getElementById('menuBtn');
    const closeMenuBtn = document.getElementById('closeMenuBtn');
    const menuOverlay = document.getElementById('menuOverlay');
    const sideMenu = document.getElementById('sideMenu');
    const logoutBtn = document.getElementById('logoutBtn');
    const invitePartnerBtn = document.getElementById('invitePartnerBtn');
    
    // Open menu
    menuBtn.addEventListener('click', (e) => {
        e.preventDefault();
        console.log('Opening menu...');
        menuOverlay.classList.remove('hidden');
        sideMenu.classList.add('menu-open');
    });
    
    // Close menu function
    const closeMenu = () => {
        console.log('Closing menu...');
        menuOverlay.classList.add('hidden');
        sideMenu.classList.remove('menu-open');
    };
    
    // Close menu with button
    closeMenuBtn.addEventListener('click', closeMenu);
    
    // Close menu with overlay
    menuOverlay.addEventListener('click', closeMenu);
    
    // Invite partner button
    invitePartnerBtn.addEventListener('click', () => {
        window.location.href = 'invite.html';
    });
    
    // Logout functionality
    logoutBtn.addEventListener('click', async () => {
        showConfirm('¿Deseas cerrar sesión?', async () => {
            const { error } = await supabase.auth.signOut();
            
            // Also logout from backend
            window.api.logoutFromBackend();
            
            if (error) {
                console.error('Error signing out:', error);
                showAlert('Error al cerrar sesión');
            } else {
                window.location.href = 'index.html';
            }
        });
    });
    
    // Load active phases on page load
    await loadActivePhases();
    
    // TODO: Implement calendar functionality
    
    // Function to load and display active phases
    async function loadActivePhases() {
        try {
            const token = localStorage.getItem('token');
            if (!token) return;
            
            const activePhases = await window.api.getActivePhases();
            console.log('Active phases loaded:', activePhases);
            
            const container = document.getElementById('activePhasesContainer');
            const list = document.getElementById('activePhasesList');
            
            if (!activePhases.activePhases || activePhases.activePhases.length === 0) {
                container.classList.add('hidden');
                return;
            }
            
            // Show container and clear previous content
            container.classList.remove('hidden');
            list.innerHTML = '';
            
            // Display each active phase
            activePhases.activePhases.forEach(phase => {
                const phaseCard = document.createElement('div');
                phaseCard.className = 'bg-gradient-to-br from-pink-50 to-purple-50 rounded-xl p-4 border border-pink-200';
                
                const phaseTitle = phase.phase_type === 'ovulation' ? '🌸 Ovulación Activa' : '🩸 Periodo Activo';
                const phaseColor = phase.phase_type === 'ovulation' ? 'text-purple-600' : 'text-pink-600';
                
                phaseCard.innerHTML = `
                    <div class="flex items-center justify-between mb-2">
                        <h4 class="font-semibold ${phaseColor}">${phaseTitle}</h4>
                        <button 
                            class="px-4 py-2 bg-white text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-100 transition-colors shadow-sm"
                            onclick="handleClosePhase('${phase.phase_type}', '${phase.start_date}')"
                        >
                            Finalizar
                        </button>
                    </div>
                    <p class="text-sm text-gray-600">Inicio: ${formatDate(phase.start_date)}</p>
                `;
                
                list.appendChild(phaseCard);
            });
        } catch (error) {
            console.error('Error loading active phases:', error);
        }
    }
    
    // Function to handle closing a phase
    window.handleClosePhase = async function(phaseType, startDate) {
        showFormModal(`Finalizar ${phaseType === 'ovulation' ? 'Ovulación' : 'Periodo'}`, [
            {
                label: 'Fecha de finalización',
                type: 'date',
                name: 'endDate',
                required: true
            }
        ], async (formData) => {
            try {
                console.log(`Closing ${phaseType} with end date:`, formData.endDate);
                
                // Validate end date is after start date
                if (new Date(formData.endDate) < new Date(startDate)) {
                    showAlert('La fecha de finalización no puede ser anterior a la fecha de inicio.');
                    return;
                }
                
                showLoading();
                let response;
                if (phaseType === 'ovulation') {
                    response = await window.api.closeActiveOvulation(formData.endDate);
                } else {
                    response = await window.api.closeActivePeriod(formData.endDate);
                }
                
                console.log('Phase closed successfully:', response);
                
                // Reload active phases
                await loadActivePhases();
                hideLoading();
                showAlert(`${phaseType === 'ovulation' ? 'Ovulación' : 'Periodo'} finalizado correctamente`);
            } catch (error) {
                hideLoading();
                console.error(`Error closing ${phaseType}:`, error);
                
                if (error.message.includes('No hay')) {
                    showAlert(`No tienes ${phaseType === 'ovulation' ? 'una ovulación activa' : 'un periodo activo'} para cerrar`);
                } else if (error.message.includes('fecha de fin')) {
                    showAlert('La fecha de finalización no puede ser anterior a la fecha de inicio.');
                } else if (error.message.includes('Unauthorized') || error.message.includes('401')) {
                    showAlert('Tu sesión ha expirado. Por favor cierra sesión y vuelve a iniciar sesión.');
                } else {
                    showAlert('Error: ' + error.message);
                }
            }
        });
    };
    
    // Function to load and display active phases
    async function loadActivePhases() {
        try {
            const token = localStorage.getItem('token');
            if (!token) return;
            
            const activePhases = await window.api.getActivePhases();
            console.log('Active phases loaded:', activePhases);
            
            const container = document.getElementById('activePhasesContainer');
            const list = document.getElementById('activePhasesList');
            
            if (!activePhases.activePhases || activePhases.activePhases.length === 0) {
                container.classList.add('hidden');
                return;
            }
            
            // Show container and clear previous content
            container.classList.remove('hidden');
            list.innerHTML = '';
            
            // Display each active phase
            activePhases.activePhases.forEach(phase => {
                const phaseCard = document.createElement('div');
                phaseCard.className = 'bg-gradient-to-br from-pink-50 to-purple-50 rounded-xl p-4 border border-pink-200';
                
                const phaseTitle = phase.phase_type === 'ovulation' ? '🌸 Ovulación Activa' : '🩸 Periodo Activo';
                const phaseColor = phase.phase_type === 'ovulation' ? 'text-purple-600' : 'text-pink-600';
                
                phaseCard.innerHTML = `
                    <div class="flex items-center justify-between mb-2">
                        <h4 class="font-semibold ${phaseColor}">${phaseTitle}</h4>
                        <button 
                            class="px-4 py-2 bg-white text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-100 transition-colors shadow-sm"
                            onclick="handleClosePhase('${phase.phase_type}', '${phase.start_date}')"
                        >
                            Finalizar
                        </button>
                    </div>
                    <p class="text-sm text-gray-600">Inicio: ${formatDate(phase.start_date)}</p>
                `;
                
                list.appendChild(phaseCard);
            });
        } catch (error) {
            console.error('Error loading active phases:', error);
        }
    }
    
    // TODO: Load actual cycle data from APIs
    // TODO: Implement calendar functionality
    
    // Action buttons handlers (using already declared button variables)
    
    // Ovulation button
    if (ovulationBtn) {
        ovulationBtn.addEventListener('click', async () => {
            try {
                // Check if backend token exists
                const token = localStorage.getItem('token');
                if (!token) {
                    showAlert('Tu sesión ha expirado. Por favor cierra sesión y vuelve a iniciar sesión.');
                    return;
                }
                
                // Check for active phases
                showLoading();
                console.log('Verificando fases activas...');
                const activePhases = await window.api.getActivePhases();
                hideLoading();
                console.log('Active phases:', activePhases);
                
                if (activePhases.hasActiveOvulation) {
                    showAlert('Ya tienes una ovulación activa. Debes cerrarla primero antes de registrar una nueva.');
                    return;
                }
                
                if (activePhases.hasActivePeriod) {
                    showAlert('No puedes registrar ovulación mientras tienes un periodo activo.');
                    return;
                }
                
                // Show form to register ovulation
                showFormModal('Registrar Ovulación', [
                    {
                        label: 'Fecha de inicio',
                        type: 'date',
                        name: 'startDate',
                        required: true
                    }
                ], async (formData) => {
                    try {
                        showLoading();
                        console.log('Sending ovulation data:', formData);
                        const response = await window.api.registerOvulation(formData.startDate);
                        console.log('Ovulation registered successfully:', response);
                        
                        // Reload active phases to show the new one
                        await loadActivePhases();
                        hideLoading();
                        showAlert('Ovulación registrada correctamente');
                    } catch (error) {
                        hideLoading();
                        console.error('Error registering ovulation:', error);
                        
                        if (error.message.includes('Unauthorized') || error.message.includes('401')) {
                            showAlert('Tu sesión ha expirado. Por favor cierra sesión y vuelve a iniciar sesión para continuar.');
                        } else {
                            showAlert('Error al registrar ovulación: ' + error.message);
                        }
                    }
                });
            } catch (error) {
                hideLoading();
                console.error('Error checking active phases:', error);
                
                if (error.message.includes('Unauthorized') || error.message.includes('401')) {
                    showAlert('Tu sesión ha expirado. Por favor cierra sesión y vuelve a iniciar sesión.');
                } else {
                    showAlert('Error al verificar fases activas: ' + error.message);
                }
            }
        });
    }
    
    // Period button
    if (periodBtn) {
        periodBtn.addEventListener('click', async () => {
            try {
                // Check if backend token exists
                const token = localStorage.getItem('token');
                if (!token) {
                    showAlert('Tu sesión ha expirado. Por favor cierra sesión y vuelve a iniciar sesión.');
                    return;
                }
                
                // Check for active phases
                showLoading();
                console.log('Verificando fases activas...');
                const activePhases = await window.api.getActivePhases();
                hideLoading();
                console.log('Active phases:', activePhases);
                
                if (activePhases.hasActivePeriod) {
                    showAlert('Ya tienes un periodo activo. Debes cerrarlo primero antes de registrar uno nuevo.');
                    return;
                }
                
                if (activePhases.hasActiveOvulation) {
                    showAlert('No puedes registrar periodo mientras tienes una ovulación activa.');
                    return;
                }
                
                // Show form to register period
                showFormModal('Registrar Periodo', [
                    {
                        label: 'Fecha de inicio',
                        type: 'date',
                        name: 'startDate',
                        required: true
                    }
                ], async (formData) => {
                    try {
                        showLoading();
                        console.log('Sending period data:', formData);
                        const response = await window.api.registerPeriod(formData.startDate);
                        console.log('Period registered successfully:', response);
                        
                        // Reload active phases to show the new one
                        await loadActivePhases();
                        hideLoading();
                        showAlert('Periodo registrado correctamente');
                    } catch (error) {
                        hideLoading();
                        console.error('Error registering period:', error);
                        
                        if (error.message.includes('Unauthorized') || error.message.includes('401')) {
                            showAlert('Tu sesión ha expirado. Por favor cierra sesión y vuelve a iniciar sesión para continuar.');
                        } else {
                            showAlert('Error al registrar periodo: ' + error.message);
                        }
                    }
                });
            } catch (error) {
                hideLoading();
                console.error('Error checking active phases:', error);
                
                if (error.message.includes('Unauthorized') || error.message.includes('401')) {
                    showAlert('Tu sesión ha expirado. Por favor cierra sesión y vuelve a iniciar sesión.');
                } else {
                    showAlert('Error al verificar fases activas: ' + error.message);
                }
            }
        });
    }
    
    // Contraceptive button
    if (contraceptiveBtn) {
        contraceptiveBtn.addEventListener('click', () => {
            showFormModal('Registrar Anticonceptivo', [
                {
                    label: 'Fecha',
                    type: 'date',
                    name: 'eventDate',
                    required: true
                },
                {
                    label: 'Tipo de anticonceptivo',
                    type: 'text',
                    name: 'method',
                    placeholder: 'Ej: Pastilla, Inyección, DIU...',
                    required: true
                },
                {
                    label: 'Notas (opcional)',
                    type: 'textarea',
                    name: 'notes',
                    placeholder: 'Agrega cualquier información adicional...',
                    required: false
                }
            ], async (formData) => {
                try {
                    // Check if backend token exists
                    const token = localStorage.getItem('token');
                    if (!token) {
                        showAlert('Tu sesión ha expirado. Por favor cierra sesión y vuelve a iniciar sesión.');
                        return;
                    }
                    
                    showLoading();
                    console.log('Sending contraceptive data:', formData);
                    const response = await window.api.registerContraceptive(
                        formData.eventDate,
                        formData.method,
                        formData.notes
                    );
                    console.log('Contraceptive event registered successfully:', response);
                    hideLoading();
                    showAlert('Anticonceptivo registrado correctamente');
                } catch (error) {
                    hideLoading();
                    console.error('Error registering contraceptive event:', error);
                    
                    if (error.message.includes('Unauthorized') || error.message.includes('401')) {
                        showAlert('Tu sesión ha expirado. Por favor cierra sesión y vuelve a iniciar sesión para continuar.');
                    } else if (error.message.includes('not part of a couple') || error.message.includes('no pertenece')) {
                        showAlert('Debes estar emparejado/a para registrar eventos anticonceptivos.');
                    } else {
                        showAlert('Error al registrar anticonceptivo: ' + error.message);
                    }
                }
            });
        });
    }
    
    // Intimacy button
    if (intimacyBtn) {
        intimacyBtn.addEventListener('click', () => {
            showFormModal('Registrar Intimidad', [
                {
                    label: 'Fecha del encuentro',
                    type: 'date',
                    name: 'eventDate',
                    required: true
                },
                {
                    label: '¿Usaron condón?',
                    type: 'select',
                    name: 'usedCondom',
                    options: [
                        { value: 'yes', label: 'Sí' },
                        { value: 'no', label: 'No' }
                    ],
                    required: true
                },
                {
                    label: 'Nota (opcional)',
                    type: 'textarea',
                    name: 'notes',
                    placeholder: 'Agrega cualquier información adicional...',
                    required: false
                }
            ], async (formData) => {
                try {
                    // Check if backend token exists
                    const token = localStorage.getItem('token');
                    if (!token) {
                        showAlert('Tu sesión ha expirado. Por favor cierra sesión y vuelve a iniciar sesión.');
                        return;
                    }
                    
                    showLoading();
                    console.log('Sending intimacy data:', formData);
                    const response = await window.api.registerIntimacy(
                        formData.eventDate,
                        formData.usedCondom,
                        formData.notes
                    );
                    console.log('Intimacy event registered successfully:', response);
                    hideLoading();
                    showAlert('Encuentro íntimo registrado correctamente');
                } catch (error) {
                    hideLoading();
                    console.error('Error registering intimacy event:', error);
                    
                    if (error.message.includes('Unauthorized') || error.message.includes('401')) {
                        showAlert('Tu sesión ha expirado. Por favor cierra sesión y vuelve a iniciar sesión para continuar.');
                    } else if (error.message.includes('not part of a couple') || error.message.includes('no pertenece')) {
                        showAlert('Debes estar emparejado/a para registrar eventos de intimidad.');
                    } else {
                        showAlert('Error al registrar encuentro: ' + error.message);
                    }
                }
            });
        });
    }
    
    // Form Modal Function
    function showFormModal(title, fields, onSubmit) {
        const modal = document.getElementById('customModal');
        const modalTitle = document.getElementById('modalTitle');
        const modalMessage = document.getElementById('modalMessage');
        const modalButtons = document.getElementById('modalButtons');
        
        modalTitle.textContent = title;
        
        // Create form
        let formHTML = '<form id="dynamicForm" class="space-y-4">';
        fields.forEach(field => {
            formHTML += `<div class="text-left">`;
            formHTML += `<label class="block text-sm font-medium text-gray-700 mb-1">${field.label}</label>`;
            
            if (field.type === 'textarea') {
                formHTML += `<textarea name="${field.name}" ${field.required ? 'required' : ''} 
                    placeholder="${field.placeholder || ''}"
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent resize-none"
                    rows="3"></textarea>`;
            } else if (field.type === 'select') {
                formHTML += `<select name="${field.name}" ${field.required ? 'required' : ''}
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent">`;
                field.options.forEach(opt => {
                    formHTML += `<option value="${opt.value}">${opt.label}</option>`;
                });
                formHTML += `</select>`;
            } else {
                formHTML += `<input type="${field.type}" name="${field.name}" ${field.required ? 'required' : ''}
                    placeholder="${field.placeholder || ''}"
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                    ${field.type === 'date' ? 'max="' + new Date().toISOString().split('T')[0] + '"' : ''}>`;
            }
            formHTML += `</div>`;
        });
        formHTML += '</form>';
        
        modalMessage.innerHTML = formHTML;
        modalButtons.innerHTML = '';
        
        // Cancel button
        const cancelBtn = document.createElement('button');
        cancelBtn.textContent = 'Cancelar';
        cancelBtn.className = 'flex-1 py-3 bg-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-300 transition-colors';
        cancelBtn.onclick = () => hideModal();
        modalButtons.appendChild(cancelBtn);
        
        // Submit button
        const submitBtn = document.createElement('button');
        submitBtn.textContent = 'Guardar';
        submitBtn.className = 'flex-1 py-3 bg-pink-500 text-white rounded-xl font-semibold hover:bg-pink-600 transition-colors';
        submitBtn.onclick = () => {
            const form = document.getElementById('dynamicForm');
            if (form.checkValidity()) {
                const formData = new FormData(form);
                const data = Object.fromEntries(formData.entries());
                hideModal();
                onSubmit(data);
            } else {
                form.reportValidity();
            }
        };
        modalButtons.appendChild(submitBtn);
        
        modal.classList.remove('hidden');
    }
    
    // Load active phases after everything is initialized
    loadActivePhases();
    
    // Load event history
    loadEventHistory();
    
    // Filter buttons
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active state
            filterButtons.forEach(b => {
                b.classList.remove('bg-pink-500', 'text-white');
                b.classList.add('bg-white', 'text-gray-700');
            });
            btn.classList.remove('bg-white', 'text-gray-700');
            btn.classList.add('bg-pink-500', 'text-white');
            
            // Filter events
            const filter = btn.getAttribute('data-filter');
            filterEvents(filter);
        });
    });
});

// Current filter state
let currentFilter = 'ovulation';
let allEvents = [];

// Load all events
async function loadEventHistory() {
    try {
        const token = localStorage.getItem('token');
        if (!token) {
            document.getElementById('eventsContainer').innerHTML = `
                <div class="bg-white/50 rounded-xl p-4 text-center text-gray-500 text-sm">
                    Inicia sesión para ver tu historial
                </div>
            `;
            return;
        }
        
        showLoading();
        
        // Fetch all event types in parallel
        const [intimacyEvents, contraceptiveEvents, allPhases] = await Promise.all([
            window.api.getIntimacyEvents().catch(() => []),
            window.api.getContraceptiveEvents().catch(() => []),
            window.api.getAllPhases().catch(() => [])
        ]);
        
        // Separate ovulation and period from allPhases
        const ovulationPhases = allPhases.filter(p => p.phase_type === 'ovulation');
        const periodPhases = allPhases.filter(p => p.phase_type === 'period');
        
        // Combine all events with type labels
        allEvents = [
            ...intimacyEvents.map(e => ({ ...e, type: 'intimacy', date: e.event_date })),
            ...contraceptiveEvents.map(e => ({ ...e, type: 'contraceptive', date: e.event_date })),
            ...ovulationPhases.map(e => ({ ...e, type: 'ovulation', date: e.start_date })),
            ...periodPhases.map(e => ({ ...e, type: 'period', date: e.start_date }))
        ];
        
        // Sort by date (most recent first)
        allEvents.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        hideLoading();
        
        // Display filtered events based on current filter
        filterEvents(currentFilter);
    } catch (error) {
        hideLoading();
        console.error('Error loading event history:', error);
        document.getElementById('eventsContainer').innerHTML = `
            <div class="bg-white/50 rounded-xl p-4 text-center text-red-500 text-sm">
                Error al cargar el historial
            </div>
        `;
    }
}

// Filter events
function filterEvents(filter) {
    currentFilter = filter;
    const filtered = allEvents.filter(e => e.type === filter);
    displayEvents(filtered);
}

// Display events
function displayEvents(events) {
    const container = document.getElementById('eventsContainer');
    
    if (events.length === 0) {
        container.innerHTML = `
            <div class="bg-white/50 rounded-xl p-4 text-center text-gray-500 text-sm">
                No hay registros de ${getFilterLabel(currentFilter)}
            </div>
        `;
        return;
    }
    
    container.innerHTML = events.map(event => {
        const icon = getEventIcon(event.type);
        const title = getEventTitle(event);
        const details = getEventDetails(event);
        const dateStr = formatDate(event.date);
        
        return `
            <div class="bg-white rounded-xl p-4 shadow-sm">
                <div class="flex items-start gap-3">
                    <div class="flex-shrink-0">
                        ${icon}
                    </div>
                    <div class="flex-1 min-w-0">
                        <h4 class="text-sm font-semibold text-gray-800 mb-1">${title}</h4>
                        <p class="text-xs text-gray-600 mb-1">${dateStr}</p>
                        ${details ? `<p class="text-xs text-gray-500 mt-2">${details}</p>` : ''}
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// Get event icon
function getEventIcon(type) {
    const icons = {
        ovulation: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#ff69b4" stroke-width="2" class="flex-shrink-0">
            <circle cx="12" cy="12" r="10"></circle>
            <circle cx="12" cy="12" r="3"></circle>
        </svg>`,
        period: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#ff69b4" stroke-width="2" class="flex-shrink-0">
            <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path>
        </svg>`,
        intimacy: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#ff69b4" stroke-width="2" class="flex-shrink-0">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
        </svg>`,
        contraceptive: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#ff69b4" stroke-width="2" class="flex-shrink-0">
            <rect x="3" y="3" width="18" height="18" rx="2"></rect>
            <path d="M9 12h6"></path>
            <path d="M12 9v6"></path>
        </svg>`
    };
    return icons[type] || '';
}

// Get event title
function getEventTitle(event) {
    const titles = {
        ovulation: 'Ovulación',
        period: 'Periodo',
        intimacy: 'Encuentro Íntimo',
        contraceptive: 'Anticonceptivo'
    };
    return titles[event.type] || 'Evento';
}

// Get event details
function getEventDetails(event) {
    switch (event.type) {
        case 'ovulation':
        case 'period':
            return event.end_date ? `Desde ${formatDate(event.start_date)} hasta ${formatDate(event.end_date)}` : 'En curso';
        case 'intimacy':
            const condom = event.used_condom ? 'Con protección' : 'Sin protección';
            return event.notes ? `${condom} - ${event.notes}` : condom;
        case 'contraceptive':
            return event.notes ? `${event.method} - ${event.notes}` : event.method;
        default:
            return '';
    }
}

// Get filter label
function getFilterLabel(filter) {
    const labels = {
        ovulation: 'ovulación',
        period: 'periodo',
        intimacy: 'intimidad',
        contraceptive: 'anticonceptivo'
    };
    return labels[filter] || '';
}
