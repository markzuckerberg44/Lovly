// ========================================
// AUTH SYSTEM - LOGIN & SIGNUP
// ========================================

// Get DOM elements
const loginContainer = document.getElementById('loginContainer');
const signupContainer = document.getElementById('signupContainer');
const showSignupBtn = document.getElementById('showSignup');
const showLoginBtn = document.getElementById('showLogin');
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const loginError = document.getElementById('loginError');
const signupError = document.getElementById('signupError');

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
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const submitBtn = loginForm.querySelector('.btn-primary');
    
    // Validation
    if (!email || !password) {
        showError(loginError, 'Por favor completa todos los campos');
        return;
    }
    
    // Show loading
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;
    clearErrors();
    
    try {
        // TODO: Implement Supabase authentication
        // const { data, error } = await supabase.auth.signInWithPassword({
        //     email: email,
        //     password: password
        // });
        
        // Simulate API call (remove when implementing real auth)
        await simulateAPICall();
        
        // For now, simulate successful login
        console.log('Login successful:', { email });
        
        // TODO: Redirect to home page after successful login
        alert('Login exitoso! (Implementar redirección)');
        
    } catch (error) {
        showError(loginError, 'Error al iniciar sesión. Verifica tus credenciales.');
        console.error('Login error:', error);
    } finally {
        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;
    }
});

// Signup form submission
signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const name = document.getElementById('signupName').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('signupConfirmPassword').value;
    const gender = document.querySelector('input[name="gender"]:checked')?.value;
    const submitBtn = signupForm.querySelector('.btn-primary');
    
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
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;
    clearErrors();
    
    try {
        // TODO: Implement Supabase signup
        // const { data, error } = await supabase.auth.signUp({
        //     email: email,
        //     password: password,
        //     options: {
        //         data: {
        //             full_name: name,
        //             gender: gender
        //         }
        //     }
        // });
        
        // Simulate API call (remove when implementing real auth)
        await simulateAPICall();
        
        // For now, simulate successful signup
        console.log('Signup successful:', { name, email, gender });
        
        // TODO: Create profile in database through API
        // TODO: Redirect to onboarding or home page
        alert(`Cuenta creada exitosamente para ${name} (${gender === 'male' ? 'Hombre' : 'Mujer'})! (Implementar redirección)`);
        
        // Show login form
        signupContainer.classList.add('hidden');
        loginContainer.classList.remove('hidden');
        signupForm.reset();
        genderOptions.forEach(opt => opt.classList.remove('selected'));
        
    } catch (error) {
        showError(signupError, 'Error al crear la cuenta. Intenta de nuevo.');
        console.error('Signup error:', error);
    } finally {
        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;
    }
});

// Helper functions
function showError(element, message) {
    element.textContent = message;
    element.classList.add('show');
    
    setTimeout(() => {
        element.classList.remove('show');
    }, 5000);
}

function clearErrors() {
    loginError.classList.remove('show');
    signupError.classList.remove('show');
}

function simulateAPICall() {
    return new Promise(resolve => setTimeout(resolve, 1000));
}

// ========================================
// TODO: Initialize Supabase client
// ========================================
// import { createClient } from '@supabase/supabase-js'
// const supabaseUrl = 'YOUR_SUPABASE_URL'
// const supabaseKey = 'YOUR_SUPABASE_KEY'
// const supabase = createClient(supabaseUrl, supabaseKey)
