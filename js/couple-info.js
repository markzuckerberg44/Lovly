document.addEventListener('DOMContentLoaded', async () => {
    const supabase = window.supabaseClient;
    
    // Check if user is authenticated
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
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
    
    // Format date for display
    function formatDateForDisplay(dateString) {
        const date = new Date(dateString + 'T00:00:00');
        return date.toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }
    
    // Calculate time together
    function calculateTimeTogether(startDate) {
        const start = new Date(startDate + 'T00:00:00');
        const today = new Date();
        
        const diffTime = Math.abs(today - start);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        const diffMonths = Math.floor(diffDays / 30);
        const diffYears = Math.floor(diffMonths / 12);
        
        let timeString = '';
        if (diffYears > 0) {
            const remainingMonths = diffMonths - (diffYears * 12);
            timeString = `${diffYears} año${diffYears > 1 ? 's' : ''}`;
            if (remainingMonths > 0) {
                timeString += ` y ${remainingMonths} mes${remainingMonths > 1 ? 'es' : ''}`;
            }
        } else if (diffMonths > 0) {
            timeString = `${diffMonths} mes${diffMonths > 1 ? 'es' : ''}`;
        } else {
            timeString = `${diffDays} día${diffDays > 1 ? 's' : ''}`;
        }
        
        return timeString;
    }
    
    // Display relationship date
    function displayRelationshipDate(date, hideForm = true) {
        const display = document.getElementById('currentDateDisplay');
        const dateText = document.getElementById('dateText');
        const timeTogetherText = document.getElementById('timeTogetherText');
        const dateInputForm = document.getElementById('dateInputForm');
        const cancelEditBtn = document.getElementById('cancelEditBtn');
        
        dateText.textContent = formatDateForDisplay(date);
        timeTogetherText.textContent = `Llevan juntos: ${calculateTimeTogether(date)}`;
        
        display.classList.remove('hidden');
        
        if (hideForm) {
            dateInputForm.classList.add('hidden');
            cancelEditBtn.classList.add('hidden');
        }
    }
    
    // Show edit form
    function showEditForm() {
        const display = document.getElementById('currentDateDisplay');
        const dateInputForm = document.getElementById('dateInputForm');
        const cancelEditBtn = document.getElementById('cancelEditBtn');
        
        display.classList.add('hidden');
        dateInputForm.classList.remove('hidden');
        cancelEditBtn.classList.remove('hidden');
    }
    
    // Hide edit form
    function hideEditForm(savedDate) {
        if (savedDate) {
            displayRelationshipDate(savedDate, true);
        }
    }
    
    // Load couple info and relationship date
    async function loadCoupleInfo() {
        try {
            showLoading();
            const coupleInfo = await window.api.getMyCouple();
            hideLoading();
            
            if (!coupleInfo.hasCouple) {
                // Not paired
                document.getElementById('notPairedMessage').classList.remove('hidden');
                document.getElementById('relationshipDateSection').classList.add('hidden');
                return;
            }
            
            // Show relationship date section
            document.getElementById('notPairedMessage').classList.add('hidden');
            document.getElementById('relationshipDateSection').classList.remove('hidden');
            
            // If there's a saved date, display it and hide form
            if (coupleInfo.relationship_start_date) {
                document.getElementById('relationshipDateInput').value = coupleInfo.relationship_start_date;
                displayRelationshipDate(coupleInfo.relationship_start_date, true);
            } else {
                // No date saved, show form
                document.getElementById('currentDateDisplay').classList.add('hidden');
                document.getElementById('dateInputForm').classList.remove('hidden');
                document.getElementById('cancelEditBtn').classList.add('hidden');
            }
        } catch (error) {
            hideLoading();
            console.error('Error loading couple info:', error);
            showAlert('Error al cargar información de la pareja');
        }
    }
    
    // Save relationship date
    const saveDateBtn = document.getElementById('saveDateBtn');
    const editDateBtn = document.getElementById('editDateBtn');
    const cancelEditBtn = document.getElementById('cancelEditBtn');
    
    // Edit date button
    if (editDateBtn) {
        editDateBtn.addEventListener('click', () => {
            showEditForm();
        });
    }
    
    // Cancel edit button
    if (cancelEditBtn) {
        cancelEditBtn.addEventListener('click', () => {
            const currentDate = document.getElementById('relationshipDateInput').value;
            if (currentDate) {
                hideEditForm(currentDate);
            }
        });
    }
    
    // Save date button
    if (saveDateBtn) {
        saveDateBtn.addEventListener('click', async () => {
            const dateInput = document.getElementById('relationshipDateInput');
            const selectedDate = dateInput.value;
            
            if (!selectedDate) {
                showAlert('Por favor selecciona una fecha');
                return;
            }
            
            // Validate not future date
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const inputDate = new Date(selectedDate + 'T00:00:00');
            
            if (inputDate > today) {
                showAlert('La fecha no puede ser en el futuro');
                return;
            }
            
            try {
                showLoading();
                const result = await window.api.setRelationshipStartDate(selectedDate);
                hideLoading();
                
                showAlert('Fecha guardada exitosamente');
                
                // Display the saved date and hide form
                displayRelationshipDate(selectedDate, true);
            } catch (error) {
                hideLoading();
                console.error('Error saving date:', error);
                
                if (error.message.includes('No estás en una relación')) {
                    showAlert('Debes estar emparejado para establecer una fecha');
                } else {
                    showAlert('Error al guardar la fecha: ' + error.message);
                }
            }
        });
    }
    
    // Load couple info on page load
    loadCoupleInfo();
    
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
        menuOverlay.classList.remove('hidden');
        sideMenu.classList.add('menu-open');
    });
    
    // Close menu function
    const closeMenu = () => {
        menuOverlay.classList.add('hidden');
        sideMenu.classList.remove('menu-open');
    };
    
    // Close menu with button
    closeMenuBtn.addEventListener('click', closeMenu);
    
    // Close menu with overlay
    menuOverlay.addEventListener('click', closeMenu);
    
    // Couple info button (already on this page)
    coupleInfoBtn.addEventListener('click', () => {
        closeMenu();
    });
    
    // Invite partner button
    invitePartnerBtn.addEventListener('click', () => {
        closeMenu();
        window.location.href = 'invite.html';
    });
    
    // Logout functionality
    logoutBtn.addEventListener('click', async () => {
        showConfirm('¿Deseas cerrar sesión?', async () => {
            const { error } = await supabase.auth.signOut();
            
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
