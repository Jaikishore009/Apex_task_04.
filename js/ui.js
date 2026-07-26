/* ============================================
   Apex Planet Internship - Task 4
   UI Render & DOM Manipulation Module
   File: js/ui.js
   ============================================ */

/**
 * Initializes saved theme from LocalStorage.
 */
function initTheme() {
    const savedTheme = localStorage.getItem('app_theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
}

/**
 * Toggles between Dark and Light mode.
 */
function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('app_theme', next);
    showToast(`Switched to ${next} mode`, 'info', 2000);
}

/**
 * Renders Weather Data on screen.
 * @param {Object} data 
 */
function displayWeatherData(data) {
    const cityEl = document.getElementById('weather-city');
    const weatherDateEl = document.getElementById('weather-date');
    const tempEl = document.getElementById('weather-temp');
    const descEl = document.getElementById('weather-desc');
    const iconEl = document.getElementById('weather-icon');
    const humidityEl = document.getElementById('weather-humidity');
    const windEl = document.getElementById('weather-wind');
    const pressureEl = document.getElementById('weather-pressure');
    const feelsLikeEl = document.getElementById('weather-feels-like');
    const weatherDisplay = document.getElementById('weather-display');

    hideWeatherStatus();

    cityEl.textContent = data.isDemo ? `${data.name} (Demo)` : data.name;
    weatherDateEl.textContent = formatCurrentDate();
    tempEl.textContent = data.temp;
    descEl.textContent = data.desc;
    iconEl.src = data.iconUrl;
    iconEl.alt = `${data.desc} weather icon`;
    iconEl.onerror = function() {
        this.onerror = null;
        this.src = 'assets/images/favicon.svg';
    };
    humidityEl.textContent = data.humidity;
    windEl.textContent = data.wind;
    pressureEl.textContent = data.pressure || '1013 hPa';
    feelsLikeEl.textContent = data.feelsLike || `${data.temp}°C`;

    weatherDisplay.classList.remove('hidden');
}

/**
 * Renders 5-Day Weather Forecast cards.
 * @param {Array} forecasts 
 */
function displayForecast(forecasts) {
    const forecastList = document.getElementById('forecast-list');
    if (!forecastList) return;

    forecastList.innerHTML = '';
    forecasts.forEach(f => {
        const card = document.createElement('div');
        card.className = 'forecast-card';
        const img = document.createElement('img');
        img.className = 'forecast-icon';
        img.src = `https://openweathermap.org/img/wn/${f.icon}@2x.png`;
        img.alt = escapeHTML(f.desc);
        img.loading = 'lazy';
        img.onerror = function() {
            this.onerror = null;
            this.src = 'assets/images/favicon.svg';
        };

        const dayDiv = document.createElement('div');
        dayDiv.className = 'forecast-day';
        dayDiv.textContent = f.day;

        const tempDiv = document.createElement('div');
        tempDiv.className = 'forecast-temp';
        tempDiv.innerHTML = `${f.temp}°<span class="forecast-temp-low">${f.tempLow}°</span>`;

        card.appendChild(dayDiv);
        card.appendChild(img);
        card.appendChild(tempDiv);
        forecastList.appendChild(card);
    });
}

/**
 * Shows Weather loading status message.
 * @param {string} text 
 */
function showWeatherStatus(text) {
    const weatherStatus = document.getElementById('weather-status');
    const weatherStatusText = document.getElementById('weather-status-text');
    if (weatherStatusText) weatherStatusText.textContent = text;
    if (weatherStatus) weatherStatus.classList.remove('hidden');
}

/**
 * Hides Weather loading status message.
 */
function hideWeatherStatus() {
    const weatherStatus = document.getElementById('weather-status');
    if (weatherStatus) weatherStatus.classList.add('hidden');
}

/**
 * Renders Todo List based on tasks array and active filter.
 * @param {Array} todos 
 * @param {string} activeFilter 
 * @param {Function} onToggle 
 * @param {Function} onDelete 
 * @param {Function} onEdit
 */
function renderTodos(todos, activeFilter, onToggle, onDelete, onEdit) {
    const todoList = document.getElementById('todo-list');
    const todoEmptyState = document.getElementById('todo-empty-state');
    if (!todoList || !todoEmptyState) return;

    todoList.innerHTML = '';

    const filteredTodos = todos.filter(todo => {
        if (activeFilter === 'active') return !todo.completed;
        if (activeFilter === 'completed') return todo.completed;
        return true;
    });

    if (todos.length === 0) {
        todoEmptyState.classList.remove('hidden');
        todoList.classList.add('hidden');
    } else {
        todoEmptyState.classList.add('hidden');
        todoList.classList.remove('hidden');
    }

    if (filteredTodos.length === 0 && todos.length > 0) {
        const emptyMsg = document.createElement('li');
        emptyMsg.className = 'status-message';
        emptyMsg.textContent = `No ${activeFilter === 'all' ? '' : activeFilter} tasks.`;
        todoList.appendChild(emptyMsg);
        updateTodoStats(todos);
        return;
    }

    filteredTodos.forEach((todo, index) => {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        li.setAttribute('data-todo-id', todo.id);
        li.style.animationDelay = `${index * 0.04}s`;

        const contentDiv = document.createElement('div');
        contentDiv.className = 'todo-item-content';
        contentDiv.addEventListener('click', () => onToggle(todo.id));

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'todo-checkbox';
        checkbox.checked = todo.completed;
        checkbox.setAttribute('aria-label', `Mark task "${escapeHTML(todo.text)}" as ${todo.completed ? 'incomplete' : 'complete'}`);
        checkbox.addEventListener('click', (e) => e.stopPropagation());
        checkbox.addEventListener('change', () => onToggle(todo.id));

        const textSpan = document.createElement('span');
        textSpan.className = 'todo-text';
        textSpan.textContent = todo.text;

        contentDiv.appendChild(checkbox);
        contentDiv.appendChild(textSpan);

        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'todo-actions';

        if (onEdit) {
            const editBtn = document.createElement('button');
            editBtn.className = 'icon-btn todo-edit-btn';
            editBtn.title = 'Edit Task';
            editBtn.setAttribute('aria-label', `Edit task "${escapeHTML(todo.text)}"`);
            editBtn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>`;
            editBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                onEdit(todo.id, todo.text);
            });
            actionsDiv.appendChild(editBtn);
        }

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'icon-btn todo-delete-btn';
        deleteBtn.title = 'Delete Task';
        deleteBtn.setAttribute('aria-label', `Delete task "${escapeHTML(todo.text)}"`);
        deleteBtn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>`;
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            onDelete(todo.id);
        });
        actionsDiv.appendChild(deleteBtn);

        li.appendChild(contentDiv);
        li.appendChild(actionsDiv);
        todoList.appendChild(li);
    });

    updateTodoStats(todos);
}

/**
 * Updates Todo Statistics (badge count, progress bar, clear button state).
 * @param {Array} todos 
 */
function updateTodoStats(todos) {
    const todoCountBadge = document.getElementById('todo-count-badge');
    const todoProgressContainer = document.getElementById('todo-progress-container');
    const todoProgressFill = document.getElementById('todo-progress-fill');
    const todoProgressText = document.getElementById('todo-progress-text');
    const clearCompletedBtn = document.getElementById('clear-completed-btn');

    const total = todos.length;
    const completed = todos.filter(t => t.completed).length;
    const active = total - completed;

    if (todoCountBadge) {
        if (active > 0) {
            todoCountBadge.textContent = active;
            todoCountBadge.classList.remove('hidden');
        } else {
            todoCountBadge.classList.add('hidden');
        }
    }

    if (todoProgressContainer) {
        if (total > 0) {
            todoProgressContainer.classList.remove('hidden');
            const pct = Math.round((completed / total) * 100);
            if (todoProgressFill) todoProgressFill.style.width = `${pct}%`;
            if (todoProgressText) todoProgressText.textContent = `${completed}/${total} completed`;
        } else {
            todoProgressContainer.classList.add('hidden');
        }
    }

    if (clearCompletedBtn) {
        if (completed > 0) {
            clearCompletedBtn.classList.remove('hidden');
        } else {
            clearCompletedBtn.classList.add('hidden');
        }
    }
}
