// ========================================
// INVITE PARTNER PAGE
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
    
    // Copy code button
    const copyBtn = document.getElementById('copyBtn');
    copyBtn.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(profile.invite_code);
            showAlert('Código copiado al portapapeles');
        } catch (err) {
            console.error('Error copying code:', err);
            showAlert('Error al copiar el código');
        }
    });
    
    // Join form submission
    const joinForm = document.getElementById('joinForm');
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
        
        // TODO: Implement couple pairing logic
        // 1. Verify partner code exists in profiles table
        // 2. Create or update couple record
        // 3. Add both users to couple_members table
        
        console.log('Partner code entered:', partnerCode);
        showAlert('Funcionalidad de emparejamiento en construcción');
    });
    
    // Back button
    const backBtn = document.getElementById('backBtn');
    backBtn.addEventListener('click', () => {
        window.location.href = 'home.html';
    });
    
    // Bottom navigation functionality
    const navItems = document.querySelectorAll('.nav-item');
    
    navItems.forEach(item => {
        item.addEventListener('click', function() {
            const page = this.getAttribute('data-page');
            
            if (page === 'home') {
                window.location.href = 'home.html';
            } else if (page === 'cycle') {
                window.location.href = 'cycle.html';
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
    
    // Invite partner button (already on this page)
    invitePartnerBtn.addEventListener('click', () => {
        closeMenu();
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
