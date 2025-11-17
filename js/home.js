// ========================================
// HOME PAGE
// ========================================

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
    
    // Get user profile
    const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();
    
    if (profileError) {
        console.error('Error fetching profile:', profileError);
    } else {
        console.log('User profile:', profile);
    }
    
    // Load cycle status
    async function loadCycleStatus() {
        const cycleStatusContent = document.getElementById('cycleStatusContent');
        
        try {
            const activePhases = await window.api.getActivePhases();
            
            if (activePhases.hasActivePeriod) {
                const periodPhase = activePhases.activePhases.find(p => p.phase_type === 'period');
                const startDate = new Date(periodPhase.start_date + 'T00:00:00');
                const daysAgo = Math.floor((new Date() - startDate) / (1000 * 60 * 60 * 24));
                
                cycleStatusContent.innerHTML = `
                    <div class="text-center">
                        <div class="flex items-center justify-center gap-2 mb-2">
                            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2">
                                <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path>
                            </svg>
                            <p class="text-xl font-semibold text-red-600">Periodo activo</p>
                        </div>
                        <p class="text-sm text-gray-600">Comenzó hace ${daysAgo} día${daysAgo !== 1 ? 's' : ''}</p>
                    </div>
                `;
            } else if (activePhases.hasActiveOvulation) {
                const ovulationPhase = activePhases.activePhases.find(p => p.phase_type === 'ovulation');
                const startDate = new Date(ovulationPhase.start_date + 'T00:00:00');
                const daysAgo = Math.floor((new Date() - startDate) / (1000 * 60 * 60 * 24));
                
                cycleStatusContent.innerHTML = `
                    <div class="text-center">
                        <div class="flex items-center justify-center gap-2 mb-2">
                            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2">
                                <circle cx="12" cy="12" r="10"></circle>
                                <circle cx="12" cy="12" r="3"></circle>
                            </svg>
                            <p class="text-xl font-semibold text-amber-600">Ovulación activa</p>
                        </div>
                        <p class="text-sm text-gray-600">Comenzó hace ${daysAgo} día${daysAgo !== 1 ? 's' : ''}</p>
                    </div>
                `;
            } else {
                cycleStatusContent.innerHTML = `
                    <div class="text-center">
                        <div class="flex items-center justify-center gap-2 mb-2">
                            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2">
                                <circle cx="12" cy="12" r="10"></circle>
                                <path d="M9 12l2 2 4-4"></path>
                            </svg>
                            <p class="text-xl font-semibold text-green-600">Sin fases activas</p>
                        </div>
                        <p class="text-sm text-gray-600">Todo normal</p>
                    </div>
                `;
            }
        } catch (error) {
            console.error('Error loading cycle status:', error);
            cycleStatusContent.innerHTML = `
                <p class="text-gray-400 text-sm text-center">No se pudo cargar el estado del ciclo</p>
            `;
        }
    }
    
    // Load cycle status on page load
    loadCycleStatus();
    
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
            
            // Remove active class from all items
            navItems.forEach(nav => {
                nav.classList.remove('text-pink-500');
                nav.classList.add('text-gray-400');
            });
            
            // Add active class to clicked item
            this.classList.remove('text-gray-400');
            this.classList.add('text-pink-500');
            
            // Navigate to pages
            if (page === 'home') {
                // Already on this page
                return;
            } else if (page === 'cycle') {
                window.location.href = 'cycle.html';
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
    
    // TODO: Load actual data from APIs
    // - Check for important dates today/tomorrow
    // - Check cycle status from API
    // - Display real information instead of placeholders
});
