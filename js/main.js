/* ============================================
   Apex Planet Internship - Task 4
   Main Controller & Application Workflow
   File: js/main.js
   ============================================ */

// Global State
let apiKey = localStorage.getItem('weather_api_key') || '';
let lastSearchedCity = localStorage.getItem('last_searched_city') || 'London';
let todos = JSON.parse(localStorage.getItem('todos')) || [];
let activeTodoFilter = 'all';

// Initialize Theme immediately to prevent FOUC
initTheme();

document.addEventListener('DOMContentLoaded', () => {
    // ------------------------------------
    // Theme Toggle Handler
    // ------------------------------------
    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', toggleTheme);
    }

    // ------------------------------------
    // Weather Application Setup
    // ------------------------------------
    const weatherSearchInput = document.getElementById('weather-search-input');
    const weatherSearchBtn = document.getElementById('weather-search-btn');
    const apiKeyToggleBtn = document.getElementById('api-key-toggle-btn');
    const apiKeyConfig = document.getElementById('api-key-config');
    const apiKeyInput = document.getElementById('api-key-input');
    const saveKeyBtn = document.getElementById('save-key-btn');

    if (apiKey && apiKeyInput) {
        apiKeyInput.value = apiKey;
    }

    if (apiKeyToggleBtn && apiKeyConfig) {
        apiKeyToggleBtn.addEventListener('click', () => {
            const isHidden = apiKeyConfig.classList.toggle('hidden');
            apiKeyToggleBtn.setAttribute('aria-expanded', !isHidden);
        });
    }

    if (saveKeyBtn && apiKeyInput) {
        saveKeyBtn.addEventListener('click', () => {
            apiKey = apiKeyInput.value.trim();
            localStorage.setItem('weather_api_key', apiKey);
            apiKeyConfig.classList.add('hidden');
            if (apiKeyToggleBtn) apiKeyToggleBtn.setAttribute('aria-expanded', 'false');
            showToast(apiKey ? 'API key saved!' : 'API key cleared — using demo data', 'success');
            fetchWeather(lastSearchedCity);
        });
    }

    if (weatherSearchBtn) {
        weatherSearchBtn.addEventListener('click', triggerWeatherSearch);
    }

    if (weatherSearchInput) {
        weatherSearchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') triggerWeatherSearch();
        });
    }

    function triggerWeatherSearch() {
        const city = weatherSearchInput.value.trim();
        if (!city) {
            showToast('Please enter a city name', 'info', 2000);
            return;
        }
        fetchWeather(city);
    }

    // ------------------------------------
    // Todo Application Setup
    // ------------------------------------
    const todoInput = document.getElementById('todo-input');
    const todoAddBtn = document.getElementById('todo-add-btn');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const clearCompletedBtn = document.getElementById('clear-completed-btn');

    if (todoAddBtn) {
        todoAddBtn.addEventListener('click', addTodo);
    }

    if (todoInput) {
        todoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') addTodo();
        });
    }

    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const targetBtn = e.currentTarget;
            filterBtns.forEach(b => b.classList.remove('active'));
            targetBtn.classList.add('active');
            activeTodoFilter = targetBtn.getAttribute('data-filter');
            renderTodoList();
        });
    });

    if (clearCompletedBtn) {
        clearCompletedBtn.addEventListener('click', () => {
            const completedCount = todos.filter(t => t.completed).length;
            if (completedCount === 0) return;
            todos = todos.filter(todo => !todo.completed);
            saveTodos();
            renderTodoList();
            showToast(`Cleared ${completedCount} completed task${completedCount > 1 ? 's' : ''}`, 'success');
        });
    }

    function addTodo() {
        const text = todoInput.value.trim();
        if (!text) {
            showToast('Please enter a task description', 'error', 2000);
            return;
        }

        const newTodo = {
            id: Date.now(),
            text: text,
            completed: false,
            createdAt: new Date().toISOString()
        };

        todos.push(newTodo);
        saveTodos();
        renderTodoList();
        todoInput.value = '';
        todoInput.focus();
        showToast('Task added!', 'success', 2000);
    }

    function toggleTodoComplete(id) {
        todos = todos.map(todo => {
            if (todo.id === id) {
                return { ...todo, completed: !todo.completed };
            }
            return todo;
        });
        saveTodos();
        renderTodoList();
    }

    function editTodo(id, currentText) {
        const newText = prompt('Edit task:', currentText);
        if (newText === null) return; // User cancelled
        const trimmed = newText.trim();
        if (!trimmed) {
            showToast('Task content cannot be empty', 'error');
            return;
        }
        todos = todos.map(todo => todo.id === id ? { ...todo, text: trimmed } : todo);
        saveTodos();
        renderTodoList();
        showToast('Task updated!', 'success', 2000);
    }

    function deleteTodo(id) {
        const todoItem = document.querySelector(`[data-todo-id="${id}"]`);
        if (todoItem) {
            todoItem.style.transform = 'translateX(100%)';
            todoItem.style.opacity = '0';
            setTimeout(() => {
                todos = todos.filter(todo => todo.id !== id);
                saveTodos();
                renderTodoList();
            }, 200);
        } else {
            todos = todos.filter(todo => todo.id !== id);
            saveTodos();
            renderTodoList();
        }
    }

    function saveTodos() {
        localStorage.setItem('todos', JSON.stringify(todos));
    }

    function renderTodoList() {
        renderTodos(todos, activeTodoFilter, toggleTodoComplete, deleteTodo, editTodo);
    }

    // ------------------------------------
    // Fetch Weather Data Function
    // ------------------------------------
    async function fetchWeather(city) {
        showWeatherStatus('Loading weather data...');
        const weatherError = document.getElementById('weather-error');
        const weatherDisplay = document.getElementById('weather-display');

        if (weatherError) weatherError.classList.add('hidden');
        if (weatherDisplay) weatherDisplay.classList.add('hidden');

        if (!apiKey) {
            setTimeout(() => {
                const demoData = getDemoWeatherData(city);
                displayWeatherData({
                    ...demoData,
                    iconUrl: `https://openweathermap.org/img/wn/${demoData.icon}@2x.png`,
                    isDemo: true
                });
                lastSearchedCity = demoData.name;
                localStorage.setItem('last_searched_city', lastSearchedCity);
                displayForecast(getDemoForecastData());
            }, 400);
            return;
        }

        try {
            const response = await fetch(
                `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`
            );

            if (!response.ok) throw new Error('City not found');

            const data = await response.json();
            displayWeatherData({
                name: data.name,
                temp: Math.round(data.main.temp),
                desc: data.weather[0].description,
                iconUrl: `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`,
                humidity: `${data.main.humidity}%`,
                wind: `${data.wind.speed} m/s`,
                pressure: `${data.main.pressure} hPa`,
                feelsLike: `${Math.round(data.main.feels_like)}°C`,
                isDemo: false
            });

            lastSearchedCity = data.name;
            localStorage.setItem('last_searched_city', lastSearchedCity);
            fetchForecast(city);
        } catch (error) {
            hideWeatherStatus();
            if (weatherError) {
                weatherError.textContent = `Error: ${error.message || 'Could not fetch weather'}. Check API key or city name.`;
                weatherError.classList.remove('hidden');
            }
            showToast('Could not fetch weather data', 'error');
        }
    }

    async function fetchForecast(city) {
        if (!apiKey) {
            displayForecast(getDemoForecastData());
            return;
        }

        try {
            const response = await fetch(
                `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`
            );
            if (!response.ok) return;

            const data = await response.json();
            const dailyForecasts = [];
            const seen = new Set();
            data.list.forEach(item => {
                const date = item.dt_txt.split(' ')[0];
                const hour = parseInt(item.dt_txt.split(' ')[1].split(':')[0]);
                if (!seen.has(date) && hour >= 11 && hour <= 14) {
                    seen.add(date);
                    dailyForecasts.push({
                        day: new Date(item.dt * 1000).toLocaleDateString('en-US', { weekday: 'short' }),
                        temp: Math.round(item.main.temp),
                        tempLow: Math.round(item.main.temp_min),
                        icon: item.weather[0].icon,
                        desc: item.weather[0].description
                    });
                }
            });

            displayForecast(dailyForecasts.slice(0, 5));
        } catch (e) {
            // Silently handle network edge case
        }
    }

    // ------------------------------------
    // Initial App Load
    // ------------------------------------
    fetchWeather(lastSearchedCity);
    renderTodoList();
});
