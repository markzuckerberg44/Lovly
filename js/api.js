// ========================================
// API CONFIGURATION AND FUNCTIONS
// ========================================

const API_BASE_URL = 'https://lovlyciclo-production.up.railway.app';
const LOCAL_EVENTS_URL = "https://lovly-production.up.railway.app"; // URL de la API local express para eventos importantes

// Helper function to get auth token from localStorage (backend JWT)
async function getAuthToken() {
    const token = localStorage.getItem('token');
    
    if (!token) {
        throw new Error('No hay token de backend. Por favor cierra sesión y vuelve a iniciar sesión.');
    }
    
    console.log('Token retrieved from localStorage:', token ? 'exists' : 'missing');
    return token;
}

// Login to backend API
async function loginToBackend(email, password) {
    try {
        console.log('Intentando login en backend...');
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });
        
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || 'Error al iniciar sesión en el backend');
        }
        
        const data = await response.json();
        console.log('✅ Backend login exitoso:', data);
        
        // Save backend token to localStorage
        localStorage.setItem('token', data.accessToken);
        localStorage.setItem('backendUser', JSON.stringify(data.user));
        
        return data;
    } catch (error) {
        console.error('❌ Backend Login Error:', error);
        throw error;
    }
}

// Register to backend API
async function registerToBackend(email, password, fullName) {
    try {
        console.log('Intentando registro en backend...');
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password, fullName })
        });
        
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || 'Error al registrarse en el backend');
        }
        
        const data = await response.json();
        console.log('✅ Backend register exitoso:', data);
        
        // Save backend token to localStorage
        localStorage.setItem('token', data.accessToken);
        localStorage.setItem('backendUser', JSON.stringify(data.user));
        
        return data;
    } catch (error) {
        console.error('❌ Backend Register Error:', error);
        throw error;
    }
}

// Logout from backend
function logoutFromBackend() {
    localStorage.removeItem('token');
    localStorage.removeItem('backendUser');
    localStorage.removeItem('backendAccessToken'); // Remove old token key if exists
}

// Helper function to make API requests
async function apiRequest(endpoint, method = 'GET', data = null) {
    try {
        const token = await getAuthToken();
        
        const options = {
            method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        };
        
        if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
            options.body = JSON.stringify(data);
        }
        
        const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
        
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || `Error ${response.status}: ${response.statusText}`);
        }
        
        return await response.json();
    } catch (error) {
        console.error('API Request Error:', error);
        throw error;
    }
}

// ========================================
// CYCLE & WELLNESS API FUNCTIONS
// ========================================

// Get active phases (ovulation or period)
async function getActivePhases() {
    return await apiRequest('/cycle/active', 'GET');
}

// Get all phases history (ovulation and period)
async function getAllPhases() {
    return await apiRequest('/cycle/all', 'GET');
}

// Close active ovulation
async function closeActiveOvulation(endDate) {
    return await apiRequest('/cycle/active/ovulation/close', 'PATCH', {
        end_date: endDate
    });
}

// Close active period
async function closeActivePeriod(endDate) {
    return await apiRequest('/cycle/active/period/close', 'PATCH', {
        end_date: endDate
    });
}

// Register ovulation
async function registerOvulation(startDate) {
    // Backend obtiene user_id del JWT y couple_id de la BD automáticamente
    const payload = {
        phase_type: 'ovulation',
        start_date: startDate
    };
    
    console.log('Registrando ovulación:', payload);
    
    return await apiRequest('/cycle/phase', 'POST', payload);
}

// Register period (TODO: implement when ready)
async function registerPeriod(startDate) {
    return await apiRequest('/cycle/phase', 'POST', {
        phase_type: 'period',
        start_date: startDate
    });
}

// Register contraceptive event
async function registerContraceptive(eventDate, method, notes = null) {
    const body = {
        eventDate: eventDate,
        method: method
    };
    
    if (notes) {
        body.notes = notes;
    }
    
    return await apiRequest('/contraceptive-events', 'POST', body);
}

// Get contraceptive events
async function getContraceptiveEvents() {
    return await apiRequest('/contraceptive-events', 'GET');
}

// Register intimacy
async function registerIntimacy(eventDate, usedCondom, notes) {
    return await apiRequest('/intimacy-events', 'POST', {
        eventDate,
        usedCondom: usedCondom === 'yes',
        notes: notes || null
    });
}

// Get intimacy events
async function getIntimacyEvents() {
    return await apiRequest('/intimacy-events', 'GET');
}

async function eventsApiRequest(endpoint, method = 'GET', data = null) {
    try {
        // 1. INTENTO AUTOMÁTICO DE OBTENER EL COUPLE_ID
        // Buscamos en el objeto 'backendUser' que guardaste al hacer login
        let coupleId = null;
        const userStr = localStorage.getItem('backendUser');
        
        if (userStr) {
            const user = JSON.parse(userStr);
            // Ajusta 'couple_id' si en tu base de datos se llama distinto (ej: coupleId, partner_id)
            coupleId = user.couple_id || user.coupleId; 
        }
        
        // Si no hay usuario logueado, usamos un ID de respaldo (para pruebas)
        // OJO: Reemplaza este string con un UUID real de tu tabla 'couples' local para probar
        if (!coupleId) {
            console.warn("No se encontró usuario logueado, usando ID de prueba");
            coupleId = "INGRESA-AQUI-TU-UUID-DE-PRUEBA-DE-SUPABASE"; 
        }

        // 2. CONSTRUCCIÓN DE URL E INYECCIÓN DE ID
        let url = `${LOCAL_EVENTS_URL}${endpoint}`;
        
        // Si es GET, añadimos el ID a la URL
        if (method === 'GET' && coupleId && !url.includes('couple_id')) {
            const separator = url.includes('?') ? '&' : '?';
            url += `${separator}couple_id=${coupleId}`;
        }

        const options = {
            method,
            headers: {
                'Content-Type': 'application/json'
                // Nota: Si tu API local express no pide token, no enviamos Authorization
            }
        };

        // Si es POST, inyectamos el ID en el cuerpo
        if (data) {
            // Si tenemos ID y es un objeto, lo inyectamos
            if (coupleId && typeof data === 'object') {
                data.couple_id = coupleId;
            }
            options.body = JSON.stringify(data);
        }

        const response = await fetch(url, options);

        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.message || "Error en API de eventos");
        }

        return await response.json();
    } catch (error) {
        console.error("Events API error:", error);
        throw error;
    }
}

async function getImportantEvents() {
    // La URL base es localhost:3004, aquí le pegamos el path
    return await eventsApiRequest('/important-events', 'GET');
}

async function getImportantEventById(id) {
    return await eventsApiRequest(`/important-events/${id}`, 'GET');
}

async function createImportantEvent(eventData) {
    // eventData solo necesita { title, event_date, ... }
    return await eventsApiRequest('/important-events', 'POST', eventData);
}

window.api = {
    loginToBackend,
    registerToBackend,
    logoutFromBackend,
    getActivePhases,
    getAllPhases,
    closeActiveOvulation,
    closeActivePeriod,
    registerOvulation,
    registerPeriod,
    registerContraceptive,
    getContraceptiveEvents,
    registerIntimacy,
    getIntimacyEvents,

    events: {
        getAll: getImportantEvents,
        getById: getImportantEventById,
        create: createImportantEvent
    }
};