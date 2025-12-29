// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';

// API Endpoints
const API_ENDPOINTS = {
    // Auth
    REGISTER: `${API_BASE_URL}/auth/register`,
    LOGIN: `${API_BASE_URL}/auth/login`,
    PROFILE: `${API_BASE_URL}/auth/profile`,
    UPDATE_PROFILE: `${API_BASE_URL}/auth/profile`,
    CHANGE_PASSWORD: `${API_BASE_URL}/auth/change-password`,
    
    // Flights
    FLIGHTS: `${API_BASE_URL}/flights`,
    SEARCH_FLIGHTS: `${API_BASE_URL}/flights/search`,
    FLIGHT_BY_ID: (id) => `${API_BASE_URL}/flights/${id}`,
    
    // Passengers
    PASSENGERS: `${API_BASE_URL}/passengers`,
    PASSENGER_BY_ID: (id) => `${API_BASE_URL}/passengers/${id}`,
    
    // Bookings
    BOOKINGS: `${API_BASE_URL}/bookings`,
    BOOKING_BY_ID: (id) => `${API_BASE_URL}/bookings/${id}`,
    CANCEL_BOOKING: (id) => `${API_BASE_URL}/bookings/${id}/cancel`,
    BOOKING_BY_REFERENCE: (ref) => `${API_BASE_URL}/bookings/reference/${ref}`,
    
    // Payments
    PAYMENTS: `${API_BASE_URL}/payments`,
    PAYMENT_BY_BOOKING: (bookingId) => `${API_BASE_URL}/payments/booking/${bookingId}`,
    
    // Notifications
    NOTIFICATIONS: `${API_BASE_URL}/notifications`,
    MARK_READ: (id) => `${API_BASE_URL}/notifications/${id}/read`,
    MARK_ALL_READ: `${API_BASE_URL}/notifications/read-all`,
    
    // Admin
    ADMIN_DASHBOARD: `${API_BASE_URL}/admin/dashboard`,
    ADMIN_USERS: `${API_BASE_URL}/admin/users`,
    ADMIN_BOOKINGS: `${API_BASE_URL}/admin/bookings`,
    ADMIN_REVENUE: `${API_BASE_URL}/admin/revenue`,
    BLOCK_USER: (id) => `${API_BASE_URL}/admin/users/${id}/block`,
    UNBLOCK_USER: (id) => `${API_BASE_URL}/admin/users/${id}/unblock`,
};

// Helper function to get auth token
function getAuthToken() {
    return localStorage.getItem('token');
}

// Helper function to set auth token
function setAuthToken(token) {
    localStorage.setItem('token', token);
}

// Helper function to remove auth token
function removeAuthToken() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
}

// Helper function to get user data
function getUserData() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
}

// Helper function to set user data
function setUserData(user) {
    localStorage.setItem('user', JSON.stringify(user));
}

// Helper function to check if user is logged in
function isLoggedIn() {
    return !!getAuthToken();
}

// Helper function to check if user is admin
function isAdmin() {
    const user = getUserData();
    return user && user.role === 'admin';
}

// API request helper with authentication
async function apiRequest(url, options = {}) {
    const token = getAuthToken();
    
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };
    
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    
    try {
        const response = await fetch(url, {
            ...options,
            headers
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            // Handle 401 Unauthorized
            if (response.status === 401) {
                removeAuthToken();
                if (window.location.pathname !== '/pages/login.html' && 
                    window.location.pathname !== '/index.html' &&
                    window.location.pathname !== '/') {
                    showNotification('Session expired. Please login again.', 'error');
                    setTimeout(() => {
                        window.location.href = '/pages/login.html';
                    }, 1500);
                }
            }
            throw new Error(data.message || 'Request failed');
        }
        
        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// Show notification helper
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 px-6 py-4 rounded-lg shadow-lg text-white z-50 ${
        type === 'success' ? 'bg-green-500' : 
        type === 'error' ? 'bg-red-500' : 
        type === 'warning' ? 'bg-yellow-500' : 
        'bg-blue-500'
    }`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.transition = 'opacity 0.5s';
        notification.style.opacity = '0';
        setTimeout(() => notification.remove(), 500);
    }, 3000);
}

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

// Format date
function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Format time
function formatTime(dateString) {
    return new Date(dateString).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Format datetime
function formatDateTime(dateString) {
    return new Date(dateString).toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}
