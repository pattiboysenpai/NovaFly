// Main JavaScript for index.html

document.addEventListener('DOMContentLoaded', function() {
    // Update navigation based on login status
    updateNavigation();
    
    // Handle search form submission
    const searchForm = document.getElementById('searchForm');
    if (searchForm) {
        searchForm.addEventListener('submit', handleSearchSubmit);
    }
});

function updateNavigation() {
    const navContainer = document.querySelector('nav .flex.items-center.space-x-4');
    
    if (isLoggedIn()) {
        const user = getUserData();
        navContainer.innerHTML = `
            <a href="pages/flights.html" class="text-gray-700 hover:text-primary px-3 py-2 rounded-md text-sm font-medium">Flights</a>
            <a href="pages/my-bookings.html" class="text-gray-700 hover:text-primary px-3 py-2 rounded-md text-sm font-medium">My Bookings</a>
            <a href="pages/passengers.html" class="text-gray-700 hover:text-primary px-3 py-2 rounded-md text-sm font-medium">Passengers</a>
            ${user.role === 'admin' ? '<a href="pages/admin.html" class="text-gray-700 hover:text-primary px-3 py-2 rounded-md text-sm font-medium">Admin</a>' : ''}
            <div class="relative group">
                <button class="flex items-center space-x-2 text-gray-700 hover:text-primary px-3 py-2 rounded-md text-sm font-medium">
                    <span>👤 ${user.name}</span>
                </button>
                <div class="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 hidden group-hover:block">
                    <a href="pages/profile.html" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Profile</a>
                    <a href="pages/notifications.html" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Notifications</a>
                    <button onclick="handleLogout()" class="w-full text-left block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Logout</button>
                </div>
            </div>
        `;
    }
}

function handleSearchSubmit(e) {
    e.preventDefault();
    
    const origin = document.getElementById('origin').value;
    const destination = document.getElementById('destination').value;
    const date = document.getElementById('date').value;
    const flightClass = document.getElementById('class').value;
    
    if (!origin || !destination) {
        showNotification('Please enter origin and destination', 'error');
        return;
    }
    
    // Build query string
    const params = new URLSearchParams({
        origin,
        destination,
        ...(date && { date }),
        ...(flightClass && { class: flightClass })
    });
    
    // Redirect to flights page with search params
    window.location.href = `pages/flights.html?${params.toString()}`;
}

function handleLogout() {
    removeAuthToken();
    showNotification('Logged out successfully', 'success');
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1000);
}
