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
    
    // Loading spinner functions
    function showLoading() {
        document.getElementById('loadingSpinner').classList.remove('hidden');
    }
    
    function hideLoading() {
        document.getElementById('loadingSpinner').classList.add('hidden');
    }
    
    // Get user profile with invite code
    const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('invite_code')
        .eq('id', session.user.id)
        .single();
    
    if (profileError) {
        console.error('Error fetching profile:', profileError);
        showAlert('Error al cargar tu código de invitación');
        return;
    }
    
    // Display user's invite code
    const inviteCodeElement = document.getElementById('inviteCode');
    inviteCodeElement.textContent = profile.invite_code;
    
    // Check if user is already paired
    try {
        showLoading();
        const coupleInfo = await window.api.getMyCouple();
        hideLoading();
        
        if (coupleInfo.hasCouple) {
            // User is already paired, hide the join form and show couple info
            const partner = coupleInfo.members.find(m => m.user_id !== session.user.id);
            const joinFormSection = document.querySelector('.bg-white.rounded-2xl.p-6.shadow-lg:last-of-type');
            
            joinFormSection.innerHTML = `
                <h3 class="text-lg font-semibold text-gray-800 mb-3">Estado de Relación</h3>
                <div class="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                    <div class="flex items-center gap-3 mb-3">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2">
                            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                            <polyline points="22 4 12 14.01 9 11.01"></polyline>
                        </svg>
                        <p class="text-green-700 font-semibold">Ya estás emparejado/a</p>
                    </div>
                    <div class="bg-white rounded-lg p-3">
                        <p class="text-sm text-gray-600 mb-1">Tu pareja:</p>
                        <p class="text-lg font-semibold text-gray-800">${partner.display_name}</p>
                    </div>
                </div>
                
                <button id="terminateRelationshipBtn" class="w-full py-3 bg-red-500 text-white rounded-lg font-semibold hover:bg-red-600 transition-colors active:scale-95 flex items-center justify-center gap-2">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="15" y1="9" x2="9" y2="15"></line>
                        <line x1="9" y1="9" x2="15" y2="15"></line>
                    </svg>
                    Terminar Relación
                </button>
            `;
            
            // Add event listener to terminate button
            const terminateBtn = document.getElementById('terminateRelationshipBtn');
            if (terminateBtn) {
                terminateBtn.addEventListener('click', handleTerminateRelationship);
            }
        }
    } catch (error) {
        hideLoading();
        console.error('Error checking couple status:', error);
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
    
    // Handle terminate relationship
    async function handleTerminateRelationship() {
        showModal(
            'Terminar Relación',
            '¿Estás seguro de que deseas terminar la relación?\n\nEsto eliminará TODOS los datos compartidos:\n\n• Historial de ovulaciones y periodos\n• Eventos de intimidad\n• Eventos anticonceptivos\n• Todos los registros compartidos\n\nEsta acción NO SE PUEDE DESHACER.',
            [
                {
                    text: 'Cancelar',
                    className: 'flex-1 py-3 bg-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-300 transition-colors',
                    onClick: null
                },
                {
                    text: 'Terminar Relación',
                    className: 'flex-1 py-3 bg-red-500 text-white rounded-xl font-semibold hover:bg-red-600 transition-colors',
                    onClick: async () => {
                        try {
                            showLoading();
                            const result = await window.api.leaveCouple();
                            hideLoading();
                            
                            showAlert('Relación terminada exitosamente. Ahora puedes emparejarte con otra persona.');
                            
                            // Reload page to show pairing form
                            setTimeout(() => {
                                window.location.reload();
                            }, 1500);
                        } catch (error) {
                            hideLoading();
                            console.error('Error terminating relationship:', error);
                            
                            if (error.message.includes('No estás en una relación')) {
                                showAlert('No estás en una relación actualmente');
                            } else {
                                showAlert('Error al terminar la relación: ' + error.message);
                            }
                        }
                    }
                }
            ]
        );
    }
    
    // Copy code button
    const copyBtn = document.getElementById('copyBtn');
    if (copyBtn) {
        copyBtn.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(profile.invite_code);
                showAlert('Código copiado al portapapeles');
            } catch (err) {
                console.error('Error copying code:', err);
                showAlert('Error al copiar el código');
            }
        });
    }
    
    // Join form submission (only if not paired)
    const joinForm = document.getElementById('joinForm');
    if (joinForm) {
        joinForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const partnerCode = document.getElementById('partnerCode').value.trim().toUpperCase();
            
            if (!partnerCode) {
                showAlert('Por favor ingresa un código válido');
                return;
            }
            
            if (partnerCode === profile.invite_code) {
                showAlert('No puedes usar tu propio código');
                return;
            }
            
            try {
                // Check if user is already paired
                const coupleInfo = await window.api.getMyCouple();
                
                if (coupleInfo.hasCouple) {
                    // User is already in a couple
                    const partner = coupleInfo.members.find(m => m.user_id !== session.user.id);
                    showAlert(`Ya estás emparejado/a con ${partner.display_name}. No puedes unirte a otra relación.`);
                    return;
                }
                
                // User is not paired, proceed with pairing
                showLoading();
                
                try {
                    const result = await window.api.joinCouple(partnerCode);
                    hideLoading();
                    
                    showAlert('¡Emparejamiento exitoso! Ahora estás conectado/a con tu pareja.');
                    
                    // Reload page to show paired status
                    setTimeout(() => {
                        window.location.reload();
                    }, 1500);
                } catch (joinError) {
                    hideLoading();
                    console.error('Error joining couple:', joinError);
                    
                    if (joinError.message.includes('Código de invitación no válido') || joinError.message.includes('not found')) {
                        showAlert('Código de invitación no válido. Verifica e intenta nuevamente.');
                    } else if (joinError.message.includes('Ya estás en una pareja')) {
                        showAlert('Ya estás en una pareja. No puedes unirte a otra relación.');
                    } else if (joinError.message.includes('ya está en una pareja')) {
                        showAlert('Esa persona ya está emparejada con alguien más.');
                    } else {
                        showAlert('Error al unirse: ' + joinError.message);
                    }
                }
            } catch (error) {
                console.error('Error checking couple status:', error);
                showAlert('Error al verificar estado de emparejamiento');
            }
        });
    }
    
    // Bottom navigation functionality
    const navItems = document.querySelectorAll('.nav-item');
    
    navItems.forEach(item => {
        item.addEventListener('click', function() {
            const page = this.getAttribute('data-page');
            
            if (page === 'home') {
                window.location.href = 'home.html';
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
    const coupleInfoBtn = document.getElementById('coupleInfoBtn');
    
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
    
    // Invite partner button (already on this page)
    invitePartnerBtn.addEventListener('click', () => {
        closeMenu();
    });
    
    // Couple info button
    coupleInfoBtn.addEventListener('click', () => {
        closeMenu();
        window.location.href = 'couple-info.html';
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
});
