// ========================================
// API CONFIGURATION AND FUNCTIONS
// ========================================

const API_BASE_URL = 'https://lovlyciclo-production.up.railway.app';
const API_EVENTS_BASE_URL = "http://localhost:3004"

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
        const options = {
            method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        if (data) {
            options.body = JSON.stringify(data);
        }

        const response = await fetch(`${API_EVENTS_BASE_URL}${endpoint}`, options);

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
async function getImportantEvents(coupleId) {
    return await eventsApiRequest(`/important-events?couple_id=${coupleId}`, 'GET');
}

async function getImportantEventById(id) {
    return await eventsApiRequest(`/important-events/${id}`, 'GET');
}

async function createImportantEvent(eventData) {
    return await eventsApiRequest(`/important-events`, 'POST', eventData);
}
// Export functions to window object for global access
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
    getIntimacyEvents
};
window.api.getImportantEvents = getImportantEvents;
window.api.getImportantEventById = getImportantEventById;
window.api.createImportantEvent = createImportantEvent;
