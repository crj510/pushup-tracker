// Push-Up Tracker App
class PushUpTracker {
    constructor() {
        this.DAILY_GOAL = this.loadDailyGoal();
        this.data = this.loadData();
        this.init();
    }

    loadDailyGoal() {
        const stored = localStorage.getItem('dailyGoal');
        return stored ? parseInt(stored) : 50;
    }

    saveDailyGoal(goal) {
        localStorage.setItem('dailyGoal', goal);
        this.DAILY_GOAL = goal;
    }

    init() {
        this.updateDisplay();
        this.setupEventListeners();
        this.updateDateDisplay();
        this.checkReminders();
    }

    // Data Management
    loadData() {
        const stored = localStorage.getItem('pushupData');
        if (stored) {
            return JSON.parse(stored);
        }
        return {};
    }

    saveData() {
        localStorage.setItem('pushupData', JSON.stringify(this.data));
    }

    getTodayKey() {
        const now = new Date();
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    }

    getTodayTotal() {
        const key = this.getTodayKey();
        return this.data[key] || 0;
    }

    addPushUps(count) {
        const key = this.getTodayKey();
        this.data[key] = (this.data[key] || 0) + count;
        this.saveData();
        this.updateDisplay();
        this.showFeedback(count);
    }

    // Display Updates
    updateDisplay() {
        this.updateTodayDisplay();
        this.updateAnnualProgress();
        this.updateStatistics();
        this.updateHistory();
    }

    updateDateDisplay() {
        const now = new Date();
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        document.getElementById('dateDisplay').textContent = now.toLocaleDateString('en-US', options);
    }

    updateTodayDisplay() {
        const total = this.getTodayTotal();
        const percentage = Math.min((total / this.DAILY_GOAL) * 100, 100);
        
        document.getElementById('todayTotal').textContent = total;
        document.getElementById('progressFill').style.width = `${percentage}%`;
        
        const indicator = document.getElementById('goalIndicator');
        if (total >= this.DAILY_GOAL) {
            indicator.textContent = '🎉';
        } else if (total >= this.DAILY_GOAL * 0.5) {
            indicator.textContent = '💪';
        } else {
            indicator.textContent = '';
        }
    }

    updateAnnualProgress() {
        const now = new Date();
        const year = 2026;
        
        // Calculate days in year
        const startOfYear = new Date(year, 0, 1);
        const endOfYear = new Date(year, 11, 31);
        const totalDaysInYear = Math.ceil((endOfYear - startOfYear) / (1000 * 60 * 60 * 24)) + 1;
        
        // Calculate days elapsed and remaining
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const daysElapsed = Math.ceil((today - startOfYear) / (1000 * 60 * 60 * 24)) + 1;
        const daysRemaining = totalDaysInYear - daysElapsed;
        
        // Calculate annual target
        const annualTarget = this.DAILY_GOAL * totalDaysInYear;
        
        // Calculate on-target goal (where you should be by now)
        const onTargetGoal = this.DAILY_GOAL * daysElapsed;
        
        // Get year total
        const yearData = this.getYearData(now);
        const yearTotal = yearData.reduce((sum, val) => sum + val, 0);
        
        // Calculate percentage
        const percentage = Math.min((yearTotal / annualTarget) * 100, 100);
        
        // Determine if on target, ahead, or behind
        const difference = yearTotal - onTargetGoal;
        let statusEmoji = '';
        let statusColor = '';
        
        if (difference >= 0) {
            statusEmoji = '✅';
            statusColor = 'var(--primary-color)';
        } else {
            statusEmoji = '⚠️';
            statusColor = '#ff9800';
        }
        
        // Update display
        document.getElementById('annualTarget').textContent = annualTarget.toLocaleString();
        document.getElementById('annualCurrent').textContent = yearTotal.toLocaleString();
        document.getElementById('onTargetGoal').textContent = onTargetGoal.toLocaleString();
        document.getElementById('annualPercentage').textContent = percentage.toFixed(1) + '%';
        document.getElementById('annualProgressFill').style.width = `${percentage}%`;
        document.getElementById('daysElapsed').textContent = daysElapsed;
        document.getElementById('daysRemaining').textContent = daysRemaining;
        
        const targetStatus = document.getElementById('targetStatus');
        targetStatus.textContent = statusEmoji;
        targetStatus.style.color = statusColor;
    }

    updateStatistics() {
        const now = new Date();
        
        // Week stats
        const weekData = this.getWeekData(now);
        const weekTotal = weekData.reduce((sum, val) => sum + val, 0);
        const weekDays = weekData.filter(val => val > 0).length;
        const weekAvg = weekDays > 0 ? Math.round(weekTotal / weekDays) : 0;
        
        document.getElementById('weekTotal').textContent = weekTotal;
        document.getElementById('weekAvg').textContent = `Avg: ${weekAvg}/day`;
        
        // Month stats
        const monthData = this.getMonthData(now);
        const monthTotal = monthData.reduce((sum, val) => sum + val, 0);
        const monthDays = monthData.filter(val => val > 0).length;
        const monthAvg = monthDays > 0 ? Math.round(monthTotal / monthDays) : 0;
        
        document.getElementById('monthTotal').textContent = monthTotal;
        document.getElementById('monthAvg').textContent = `Avg: ${monthAvg}/day`;
        
        // Year stats
        const yearData = this.getYearData(now);
        const yearTotal = yearData.reduce((sum, val) => sum + val, 0);
        const yearDays = yearData.filter(val => val > 0).length;
        const yearAvg = yearDays > 0 ? Math.round(yearTotal / yearDays) : 0;
        
        document.getElementById('yearTotal').textContent = yearTotal;
        document.getElementById('yearAvg').textContent = `Avg: ${yearAvg}/day`;
        
        // Streak
        const streak = this.calculateStreak();
        document.getElementById('streakCount').textContent = streak;
    }

    getWeekData(date) {
        const data = [];
        const today = new Date(date);
        const dayOfWeek = today.getDay();
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - dayOfWeek);
        
        for (let i = 0; i <= dayOfWeek; i++) {
            const checkDate = new Date(startOfWeek);
            checkDate.setDate(startOfWeek.getDate() + i);
            const key = this.formatDateKey(checkDate);
            data.push(this.data[key] || 0);
        }
        
        return data;
    }

    getMonthData(date) {
        const data = [];
        const year = date.getFullYear();
        const month = date.getMonth();
        const today = date.getDate();
        
        for (let day = 1; day <= today; day++) {
            const checkDate = new Date(year, month, day);
            const key = this.formatDateKey(checkDate);
            data.push(this.data[key] || 0);
        }
        
        return data;
    }

    getYearData(date) {
        const data = [];
        const year = date.getFullYear();
        
        for (const key in this.data) {
            if (key.startsWith(year.toString())) {
                data.push(this.data[key]);
            }
        }
        
        return data;
    }

    calculateStreak() {
        let streak = 0;
        const today = new Date();
        
        for (let i = 0; i < 365; i++) {
            const checkDate = new Date(today);
            checkDate.setDate(today.getDate() - i);
            const key = this.formatDateKey(checkDate);
            
            if (this.data[key] && this.data[key] >= this.DAILY_GOAL) {
                streak++;
            } else if (i > 0) {
                break;
            }
        }
        
        return streak;
    }

    updateHistory() {
        const historyList = document.getElementById('historyList');
        const sortedDates = Object.keys(this.data).sort().reverse();
        
        if (sortedDates.length === 0) {
            historyList.innerHTML = '<div class="empty-history">No history yet. Start tracking!</div>';
            return;
        }
        
        const recentDates = sortedDates.slice(0, 10);
        historyList.innerHTML = recentDates.map(date => {
            const count = this.data[date];
            const goalMet = count >= this.DAILY_GOAL;
            const dateObj = new Date(date + 'T00:00:00');
            const formattedDate = dateObj.toLocaleDateString('en-US', { 
                weekday: 'short', 
                month: 'short', 
                day: 'numeric' 
            });
            
            return `
                <div class="history-item">
                    <span class="history-date">${formattedDate}</span>
                    <span class="history-count ${goalMet ? 'goal-met' : 'goal-missed'}">
                        ${count} ${goalMet ? '✓' : ''}
                    </span>
                </div>
            `;
        }).join('');
    }

    formatDateKey(date) {
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    }

    // Event Handlers
    setupEventListeners() {
        const addButton = document.getElementById('addButton');
        const pushupInput = document.getElementById('pushupInput');
        const clearButton = document.getElementById('clearDataButton');
        const reminderToggle = document.getElementById('reminderToggle');
        const updateGoalButton = document.getElementById('updateGoalButton');
        const dailyGoalInput = document.getElementById('dailyGoalInput');
        
        addButton.addEventListener('click', () => this.handleAddPushUps());
        pushupInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleAddPushUps();
            }
        });
        
        clearButton.addEventListener('click', () => this.handleClearData());
        
        // Load and set daily goal
        dailyGoalInput.value = this.DAILY_GOAL;
        
        updateGoalButton.addEventListener('click', () => {
            const newGoal = parseInt(dailyGoalInput.value);
            if (newGoal && newGoal > 0 && newGoal <= 999) {
                this.saveDailyGoal(newGoal);
                this.updateDisplay();
                alert(`Daily goal updated to ${newGoal} push-ups!`);
            }
        });
        
        // Load reminder preference
        const reminderEnabled = localStorage.getItem('reminderEnabled') === 'true';
        reminderToggle.checked = reminderEnabled;
        
        reminderToggle.addEventListener('change', (e) => {
            localStorage.setItem('reminderEnabled', e.target.checked);
            if (e.target.checked) {
                this.requestNotificationPermission();
            }
        });
    }

    handleAddPushUps() {
        const input = document.getElementById('pushupInput');
        const count = parseInt(input.value);
        
        if (count && count > 0 && count <= 999) {
            this.addPushUps(count);
            input.value = '';
        }
    }

    handleClearData() {
        if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
            this.data = {};
            this.saveData();
            this.updateDisplay();
        }
    }

    showFeedback(count) {
        const total = this.getTodayTotal();
        
        if (total >= this.DAILY_GOAL && (total - count) < this.DAILY_GOAL) {
            this.showNotification('🎉 Goal Achieved!', `You've completed your daily goal of ${this.DAILY_GOAL} push-ups!`);
        }
    }

    // Notifications
    requestNotificationPermission() {
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }
    }

    showNotification(title, body) {
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(title, { body, icon: 'icon-192.png' });
        }
    }

    checkReminders() {
        const reminderEnabled = localStorage.getItem('reminderEnabled') === 'true';
        if (!reminderEnabled) return;
        
        const now = new Date();
        const hour = now.getHours();
        
        // Check at 8 PM if goal not met
        if (hour === 20) {
            const total = this.getTodayTotal();
            if (total < this.DAILY_GOAL) {
                const remaining = this.DAILY_GOAL - total;
                this.showNotification(
                    '💪 Push-Up Reminder',
                    `You still need ${remaining} push-ups to reach your daily goal!`
                );
            }
        }
        
        // Check again in 1 hour
        setTimeout(() => this.checkReminders(), 60 * 60 * 1000);
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new PushUpTracker();
});

// Service Worker Registration for PWA
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {
        // Service worker registration failed, but app still works
    });
}

// Made with Bob
