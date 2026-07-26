/* ============================================
   Apex Planet Internship - Task 4
   Utility Functions & Helpers
   File: js/utils.js
   ============================================ */

/**
 * Toast Notification System
 * Displays feedback popups for user actions.
 * @param {string} message - Message text to display
 * @param {string} type - 'success' | 'error' | 'info'
 * @param {number} duration - Duration in milliseconds
 */
function showToast(message, type = 'info', duration = 3000) {
    const toastContainer = document.getElementById('toast-container');
    if (!toastContainer) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icons = {
        success: `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`,
        error: `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>`,
        info: `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`
    };

    toast.innerHTML = `${icons[type] || icons.info}<span>${escapeHTML(message)}</span>`;
    toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('toast-exit');
        setTimeout(() => toast.remove(), 250);
    }, duration);
}

/**
 * Sanitizes input text to prevent XSS.
 * @param {string} str 
 * @returns {string}
 */
function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

/**
 * Formats the current date into a user-friendly string.
 * @returns {string} E.g., "Friday, Jul 24, 2026"
 */
function formatCurrentDate() {
    const now = new Date();
    return now.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

/**
 * Generates demo weather data when no API key is set.
 * @param {string} city 
 * @returns {Object}
 */
function getDemoWeatherData(city) {
    const cleanCity = city.trim().toLowerCase();
    const demoCities = {
        london: { name: 'London', temp: 18, desc: 'scattered clouds', icon: '03d', humidity: '72%', wind: '4.5 m/s', pressure: '1015 hPa', feelsLike: '17°C' },
        tokyo: { name: 'Tokyo', temp: 26, desc: 'clear sky', icon: '01d', humidity: '55%', wind: '2.1 m/s', pressure: '1010 hPa', feelsLike: '28°C' },
        'new york': { name: 'New York', temp: 22, desc: 'light rain', icon: '10d', humidity: '80%', wind: '5.2 m/s', pressure: '1008 hPa', feelsLike: '24°C' },
        paris: { name: 'Paris', temp: 19, desc: 'few clouds', icon: '02d', humidity: '64%', wind: '3.1 m/s', pressure: '1018 hPa', feelsLike: '18°C' },
        sydney: { name: 'Sydney', temp: 15, desc: 'broken clouds', icon: '04d', humidity: '60%', wind: '6.7 m/s', pressure: '1022 hPa', feelsLike: '13°C' },
        mumbai: { name: 'Mumbai', temp: 32, desc: 'haze', icon: '50d', humidity: '78%', wind: '3.6 m/s', pressure: '1006 hPa', feelsLike: '38°C' },
        dubai: { name: 'Dubai', temp: 38, desc: 'sunny', icon: '01d', humidity: '42%', wind: '4.1 m/s', pressure: '1004 hPa', feelsLike: '42°C' },
        singapore: { name: 'Singapore', temp: 30, desc: 'thunderstorm', icon: '11d', humidity: '84%', wind: '3.2 m/s', pressure: '1009 hPa', feelsLike: '35°C' }
    };

    return demoCities[cleanCity] || {
        name: city.charAt(0).toUpperCase() + city.slice(1),
        temp: Math.floor(Math.random() * 20) + 10,
        desc: 'overcast clouds',
        icon: '04d',
        humidity: `${Math.floor(Math.random() * 40) + 50}%`,
        wind: `${(Math.random() * 6 + 1).toFixed(1)} m/s`,
        pressure: `${Math.floor(Math.random() * 30) + 1000} hPa`,
        feelsLike: `${Math.floor(Math.random() * 20) + 8}°C`
    };
}

/**
 * Generates demo 5-day forecast data.
 * @returns {Array}
 */
function getDemoForecastData() {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const icons = ['01d', '02d', '03d', '10d', '04d'];
    const forecasts = [];
    const today = new Date();

    for (let i = 1; i <= 5; i++) {
        const futureDate = new Date(today);
        futureDate.setDate(today.getDate() + i);
        const baseTemp = Math.floor(Math.random() * 15) + 12;
        forecasts.push({
            day: days[futureDate.getDay()],
            temp: baseTemp + Math.floor(Math.random() * 5),
            tempLow: baseTemp - Math.floor(Math.random() * 5),
            icon: icons[Math.floor(Math.random() * icons.length)],
            desc: 'demo forecast'
        });
    }

    return forecasts;
}

