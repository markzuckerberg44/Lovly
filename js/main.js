// ========================================
// AUTH SYSTEM - LOGIN & SIGNUP
// ========================================

// Wait for DOM to be ready
document.addEventListener('DOMContentLoaded', async () => {
    // Get Supabase client from config.js
    const supabase = window.supabaseClient;
    
    // Check if user is already logged in
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
        // User is logged in, redirect to home
        window.location.href = 'home.html';
        return;
    }

    // Get DOM elements
    const loginContainer = document.getElementById('loginContainer');
    const signupContainer = document.getElementById('signupContainer');
    const showSignupBtn = document.getElementById('showSignup');
    const showLoginBtn = document.getElementById('showLogin');
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    const loginError = document.getElementById('loginError');
    const signupError = document.getElementById('signupError');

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
        showModal('Cuenta Creada', message, [
            {
                text: 'Aceptar',
                className: 'flex-1 py-3 bg-pink-500 text-white rounded-xl font-semibold hover:bg-pink-600 transition-colors',
                onClick: null
            }
        ]);
    }

    // Gender selection functionality
    const genderOptions = document.querySelectorAll('.gender-option');
    genderOptions.forEach(option => {
        option.addEventListener('click', function() {
            genderOptions.forEach(opt => opt.classList.remove('selected'));
            this.classList.add('selected');
            this.querySelector('input[type="radio"]').checked = true;
        });
    });

    // Toggle between login and signup
    showSignupBtn.addEventListener('click', (e) => {
        e.preventDefault();
        loginContainer.classList.add('hidden');
        signupContainer.classList.remove('hidden');
        clearErrors();
    });

    showLoginBtn.addEventListener('click', (e) => {
        e.preventDefault();
        signupContainer.classList.add('hidden');
        loginContainer.classList.remove('hidden');
        clearErrors();
    });

    // Login form submission
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value;
        const submitBtn = e.target.querySelector('button[type="submit"]');
        
        // Validation
        if (!email || !password) {
            showError(loginError, 'Por favor completa todos los campos');
            return;
        }
        
        // Show loading
        if (submitBtn) {
            submitBtn.classList.add('btn-loading');
            submitBtn.disabled = true;
        }
        clearErrors();
        
        try {
            // Authenticate with Supabase
            const { data, error } = await supabase.auth.signInWithPassword({
                email: email,
                password: password
            });
            
            if (error) throw error;
            
            console.log('Login successful in Supabase:', data.user);
            
            // Now login to backend to get JWT token
            try {
                const backendData = await window.api.loginToBackend(email, password);
                console.log('✅ Login successful in backend');
                console.log('Token guardado:', localStorage.getItem('token'));
            } catch (backendError) {
                console.error('❌ Backend login error:', backendError);
                showError(loginError, 'Error al conectar con el servidor. Por favor intenta de nuevo.');
                return; // Don't redirect if backend login fails
            }
            
            // Redirect to home page
            window.location.href = 'home.html';
            
        } catch (error) {
            console.error('Login error:', error);
            
            if (error.message.includes('Invalid login credentials')) {
                showError(loginError, 'Email o contraseña incorrectos');
            } else if (error.message.includes('Email not confirmed')) {
                showError(loginError, 'Por favor confirma tu email antes de iniciar sesión');
            } else {
                showError(loginError, 'Error al iniciar sesión. Intenta de nuevo.');
            }
        } finally {
            if (submitBtn) {
                submitBtn.classList.remove('btn-loading');
                submitBtn.disabled = false;
            }
        }
    });

    // Signup form submission
    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const name = document.getElementById('signupName').value.trim();
        const email = document.getElementById('signupEmail').value.trim();
        const password = document.getElementById('signupPassword').value;
        const confirmPassword = document.getElementById('signupConfirmPassword').value;
        const gender = document.querySelector('input[name="gender"]:checked')?.value;
        const submitBtn = e.target.querySelector('button[type="submit"]');
        
        // Validation
        if (!name || !email || !password || !confirmPassword || !gender) {
            showError(signupError, 'Por favor completa todos los campos');
            return;
        }
        
        if (password !== confirmPassword) {
            showError(signupError, 'Las contraseñas no coinciden');
            return;
        }
        
        if (password.length < 6) {
            showError(signupError, 'La contraseña debe tener al menos 6 caracteres');
            return;
        }
        
        // Show loading
        if (submitBtn) {
            submitBtn.classList.add('btn-loading');
            submitBtn.disabled = true;
        }
        clearErrors();
        
        try {
            // Step 1: Sign up user with Supabase Auth
            const { data: authData, error: authError } = await supabase.auth.signUp({
                email: email,
                password: password,
                options: {
                    data: {
                        display_name: name,
                        gender: gender
                    }
                }
            });
            
            if (authError) throw authError;
            
            console.log('User created:', authData.user);
            
            // Step 2: Generate unique invite code
            const inviteCode = generateInviteCode();
            
            // Step 3: Create profile in profiles table
            const { error: profileError } = await supabase
                .from('profiles')
                .insert({
                    id: authData.user.id,
                    display_name: name,
                    gender: gender,
                    invite_code: inviteCode
                });
            
            if (profileError) throw profileError;
            
            console.log('Profile created successfully');
            
            // Step 4: Register in backend to get JWT token
            try {
                await window.api.registerToBackend(email, password, name);
                console.log('Backend registration successful');
            } catch (backendError) {
                console.error('Backend registration error:', backendError);
                // Continue anyway, user can login later
            }
            
            // Success message
            showAlert(`¡Cuenta creada exitosamente, ${name}!\n\nTu código de invitación: ${inviteCode}\n\nRevisa tu email para confirmar tu cuenta.`);
            
            // Show login form
            signupContainer.classList.add('hidden');
            loginContainer.classList.remove('hidden');
            signupForm.reset();
            genderOptions.forEach(opt => opt.classList.remove('selected'));
            
        } catch (error) {
            console.error('Signup error:', error);
            
            if (error.message.includes('already registered')) {
                showError(signupError, 'Este email ya está registrado');
            } else if (error.message.includes('invalid email')) {
                showError(signupError, 'Email inválido');
            } else if (error.code === '23505') {
                // Duplicate key error (invite_code might already exist)
                showError(signupError, 'Error al generar código único. Intenta de nuevo.');
            } else {
                showError(signupError, 'Error al crear la cuenta. Intenta de nuevo.');
            }
        } finally {
            if (submitBtn) {
                submitBtn.classList.remove('btn-loading');
                submitBtn.disabled = false;
            }
        }
    });

    // Helper functions
    function showError(element, message) {
        element.textContent = message;
        element.classList.remove('hidden');
        
        setTimeout(() => {
            element.classList.add('hidden');
        }, 5000);
    }

    function clearErrors() {
        loginError.classList.add('hidden');
        signupError.classList.add('hidden');
    }

    function generateInviteCode() {
        // Generate a unique 8-character code (letters and numbers)
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let code = '';
        for (let i = 0; i < 8; i++) {
            code += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return code;
    }
});
