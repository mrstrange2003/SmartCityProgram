const API_BASE = ""; // Same origin

// --- State Management ---
let currentUser = null;
let energyChart = null;

// --- DOM Elements ---
const loginScreen = document.getElementById('login-screen');
const dashboardScreen = document.getElementById('dashboard-screen');
const loginBtn = document.getElementById('login-btn');
const logoutBtn = document.getElementById('logout-btn');

// --- Auth Functions ---
async function login() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
        const response = await fetch(`${API_BASE}/api/v1/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        if (!response.ok) throw new Error('Login failed');

        const data = await response.json();
        localStorage.setItem('token', data.access_token);
        showDashboard();
    } catch (err) {
        alert('Invalid credentials. Please try again.');
        console.error(err);
    }
}

function logout() {
    localStorage.removeItem('token');
    loginScreen.classList.remove('hidden');
    dashboardScreen.classList.add('hidden');
}

async function showDashboard() {
    const token = localStorage.getItem('token');
    if (!token) return;

    loginScreen.classList.add('hidden');
    dashboardScreen.classList.remove('hidden');

    // Initial Data Load
    fetchUserData();
    fetchDevices();
    fetchReadings();
    fetchAISuggestions();
}

// --- Data Fetching ---
async function apiFetch(endpoint) {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE}${endpoint}`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    if (response.status === 401) logout();
    return response.json();
}

async function fetchUserData() {
    try {
        const user = await apiFetch('/api/v1/auth/me');
        document.getElementById('user-display').innerText = user.email.split('@')[0];
    } catch (err) { console.error(err); }
}

async function fetchReadings() {
    try {
        // Fetch last 7 days of readings
        const readings = await apiFetch('/api/v1/households/me/readings');
        
        // Calculate total for "Today" (approximate from last 24 entries if hourly)
        const todayReadings = readings.slice(-24);
        const totalToday = todayReadings.reduce((sum, r) => sum + r.consumption_kwh, 0);
        const totalCost = todayReadings.reduce((sum, r) => sum + (r.cost_estimate_inr || 0), 0);

        document.getElementById('today-usage').innerText = totalToday.toFixed(2);
        document.getElementById('current-cost').innerText = totalCost.toFixed(0);

        updateChart(readings);
    } catch (err) { console.error(err); }
}

async function fetchDevices() {
    try {
        const devices = await apiFetch('/api/v1/households/me/devices');
        const grid = document.getElementById('devices-grid');
        grid.innerHTML = '';

        const iconMap = {
            'EV_CHARGER': '🚗',
            'HVAC': '❄️',
            'WASHER': '🧺',
            'REFRIGERATOR': '🧊',
            'LIGHTING': '💡'
        };

        devices.slice(0, 4).forEach(dev => {
            const card = document.createElement('div');
            card.className = 'device-card glass';
            card.innerHTML = `
                <span class="icon">${iconMap[dev.device_type] || '🔌'}</span>
                <h4>${dev.name}</h4>
                <p class="power">${dev.is_online ? dev.rated_power_watts + 'W' : 'Offline'}</p>
                <div class="status">${dev.is_online ? '● Active' : '○ Locked'}</div>
            `;
            grid.appendChild(card);
        });
    } catch (err) { console.error(err); }
}

async function fetchAISuggestions() {
    try {
        const data = await apiFetch('/api/v1/households/me/schedules/ai-suggest');
        const list = document.getElementById('ai-list');
        list.innerHTML = '';

        const suggestions = data.suggestions || [];
        if (suggestions.length === 0) {
            list.innerHTML = '<p class="hint">No optimization needed yet.</p>';
            return;
        }

        suggestions.slice(0, 2).forEach(s => {
            const item = document.createElement('div');
            item.className = 'ai-item';
            item.innerHTML = `
                <h4>Schedule ${s.device_name}</h4>
                <p>Move usage to <strong>${s.suggested_start} - ${s.suggested_end}</strong></p>
                <p class="hint">Reason: ${s.reason}</p>
            `;
            list.appendChild(item);
        });
    } catch (err) { 
        document.getElementById('ai-list').innerHTML = '<p class="hint">Feature only available with historical data.</p>';
    }
}

// --- Chart.js Integration ---
function updateChart(readings) {
    const ctx = document.getElementById('energyChart').getContext('2d');
    
    // Group by day for a 7-day view
    const dailyData = {};
    readings.forEach(r => {
        const date = new Date(r.timestamp).toLocaleDateString('en-US', { weekday: 'short' });
        dailyData[date] = (dailyData[date] || 0) + r.consumption_kwh;
    });

    const labels = Object.keys(dailyData);
    const values = Object.values(dailyData);

    if (energyChart) energyChart.destroy();

    energyChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Usage (kWh)',
                data: values,
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                fill: true,
                tension: 0.4,
                borderWidth: 3,
                pointRadius: 4,
                pointBackgroundColor: '#3b82f6'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { color: '#94a3b8' }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: '#94a3b8' }
                }
            }
        }
    });
}

// --- Event Listeners ---
loginBtn.addEventListener('click', login);
logoutBtn.addEventListener('click', logout);

// Auto-login check
if (localStorage.getItem('token')) {
    showDashboard();
}
