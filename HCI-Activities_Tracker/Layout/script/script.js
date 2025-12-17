document.addEventListener('DOMContentLoaded', () => {
    // --- Sidebar Toggle Logic ---
    const burgerIcon = document.getElementById('burger-icon');
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('overlay');

    function toggleSidebar() {
        sidebar.classList.toggle('open');
        overlay.classList.toggle('visible');
        document.body.classList.toggle('no-scroll');
    }

    if (burgerIcon && sidebar && overlay) {
        burgerIcon.addEventListener('click', toggleSidebar);
        overlay.addEventListener('click', toggleSidebar);
    }
    
    const dailyTotalTime = {
            Exercise: 3498, 
            Hobby: 300, 
            Socialize: 1000, 
            Study: 2350, 
            Work: 4000
        };

    const weeklyTotalTime = {
            Exercise: 3498, 
            Hobby: 2800, 
            Socialize: 1000, 
            Study: 2350, 
            Work: 4000
        };
    
    const monthlyTotalTime = {
            Exercise: 3498, 
            Hobby: 3000, 
            Socialize: 4000, 
            Study: 2350, 
            Work: 4000
        };
    
        const TotalTime = {
            Exercise: 3498, 
            Hobby: 3000, 
            Socialize: 4000, 
            Study: 2350, 
            Work: 4000
        };

    // --- Global Utility Functions and Mock Data (Shared) ---
    const activitiesData = [
        { name: 'Socialize', iconClass: 'fas fa-users', initialTime: dailyTotalTime.Socialize },
        { name: 'Hobby', iconClass: 'fas fa-paint-brush', initialTime: dailyTotalTime.Hobby },
        { name: 'Study', iconClass: 'fas fa-book-open', initialTime: dailyTotalTime.Study },
        { name: 'Exercise', iconClass: 'fas fa-running', initialTime: dailyTotalTime.Exercise },
        { name: 'Work', iconClass: 'fas fa-briefcase', initialTime: dailyTotalTime.Work },
    ];
    
    let goalsData = {
        daily: [
            { name: 'Socialize', totalTimeSec: dailyTotalTime.Socialize, goalHours: null, icon: 'fas fa-users' },
            { name: 'Hobby', totalTimeSec: dailyTotalTime.Hobby, goalHours: null, icon: 'fas fa-paint-brush' },
            { name: 'Study', totalTimeSec: dailyTotalTime.Study, goalHours: null, icon: 'fas fa-book-open' },
            { name: 'Exercise', totalTimeSec: dailyTotalTime.Exercise, goalHours: null, icon: 'fas fa-running' },
            { name: 'Work', totalTimeSec: dailyTotalTime.Work, goalHours: null, icon: 'fas fa-briefcase' },
        ],
        weekly: [
            { name: 'Socialize', totalTimeSec: weeklyTotalTime.Socialize, goalHours: null, icon: 'fas fa-users' },
            { name: 'Hobby', totalTimeSec: weeklyTotalTime.Hobby, goalHours: null, icon: 'fas fa-paint-brush' },
            { name: 'Study', totalTimeSec: weeklyTotalTime.Study, goalHours: null, icon: 'fas fa-book-open' },
            { name: 'Exercise', totalTimeSec: weeklyTotalTime.Exercise, goalHours: null, icon: 'fas fa-running' },
            { name: 'Work', totalTimeSec: weeklyTotalTime.Work, goalHours: null, icon: 'fas fa-briefcase' },
        ],
        monthly: [
            { name: 'Socialize', totalTimeSec: monthlyTotalTime.Socialize, goalHours: null, icon: 'fas fa-users' },
            { name: 'Hobby', totalTimeSec: monthlyTotalTime.Hobby, goalHours: null, icon: 'fas fa-paint-brush' },
            { name: 'Study', totalTimeSec: monthlyTotalTime.Study, goalHours: null, icon: 'fas fa-book-open' },
            { name: 'Exercise', totalTimeSec: monthlyTotalTime.Exercise, goalHours: null, icon: 'fas fa-running' },
            { name: 'Work', totalTimeSec: monthlyTotalTime.Work, goalHours: null, icon: 'fas fa-briefcase' },
        ]
    };

    const dashboardData = { 
        totalTrackedSecondsToday: 0, totalActivitiesToday: 5,
        insights: [
            { name: 'Exercise', timeSeconds: weeklyTotalTime.Exercise, percentage: 0.0, trend: 'Same as last week', icon: 'fas fa-running' },
            { name: 'Socialize', timeSeconds: weeklyTotalTime.Socialize, percentage: 0.0, trend: 'Same as last week', icon: 'fas fa-users' },
            { name: 'Hobby', timeSeconds: weeklyTotalTime.Hobby, percentage: 0.0, trend: 'Same as last week', icon: 'fas fa-paint-brush' },
            { name: 'Study', timeSeconds: weeklyTotalTime.Study, percentage: 0.0, trend: 'Up from last week', icon: 'fas fa-book-open' },
            { name: 'Work', timeSeconds: weeklyTotalTime.Work, percentage: 0.0, trend: 'Down from last week', icon: 'fas fa-briefcase' },
        ]
    };

    function formatTime(seconds, includeSeconds = false) {
        if (seconds === null) return 'N/A';
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        if (includeSeconds) return `${h}h ${m}m ${s}s`;
        return `${h}h ${m}m`;
    }
    function calculateProgress(total, goal) { return Math.min((total / goal) * 100, 100); }
    window.addNewActivity = function() { alert('Opening dialog to add a new activity...'); }

    // --- View Specific Initialization Logic ---

    if (document.getElementById('tracking-view')) {
        const activityGrid = document.getElementById('activity-grid');
        const noActivityBanner = document.getElementById('no-activity-banner');
        let activeActivity = null; let startTime = 0; let timerInterval = null;
        
        if (!document.getElementById('active-banner')) {
             document.getElementById('tracking-view').insertAdjacentHTML('beforeend', `
                <div class="currently-active-banner" id="active-banner">
                    <i class="fas fa-users large-icon"></i><h3 id="banner-activity-name"></h3>
                    <div class="active-time-display" id="banner-timer">0s</div>
                    <div class="total-time-today-label">Total time today: 0s</div>
                    <button class="stop-activity-btn" onclick="stopActivity(activeActivity ? activeActivity.name : '')">
                        <i class="fas fa-stop-circle"></i> Stop Activity
                    </button>
                </div>`);
        }
        const activeBanner = document.getElementById('active-banner');
        const bannerTimer = document.getElementById('banner-timer');
        const bannerActivityName = document.getElementById('banner-activity-name');

        function updateTimerDisplay() {
            if (!activeActivity) return;
            const currentTotal = activeActivity.initialTime + Math.floor((Date.now() - startTime) / 1000);
            const formattedTimeWithSeconds = formatTime(currentTotal, true);
            const currentCardDuration = document.querySelector(`.card[data-activity-name="${activeActivity.name}"] .duration-display`);
            if (currentCardDuration) currentCardDuration.textContent = formattedTimeWithSeconds;
            bannerTimer.textContent = `${currentTotal % 60}s`; 
        }

        function renderTrackingCards() {
            document.querySelectorAll('.activity-card').forEach(card => card.remove());

            activitiesData.forEach(activity => {
                const card = document.createElement('div');
                card.classList.add('card', 'activity-card');
                card.setAttribute('data-activity-name', activity.name);
                if (activeActivity && activeActivity.name === activity.name) { card.classList.add('active-tracking'); }

                card.innerHTML = `
                    <div class="icon"><i class="${activity.iconClass}"></i></div><span class="activity-name">${activity.name}</span>
                    <span class="duration-display">${formatTime(activity.initialTime, true)}</span>
                    <button class="start-btn" onclick="startActivity('${activity.name}')">Start</button>
                    <button class="stop-btn" onclick="stopActivity('${activity.name}')" style="display:none;">Stop</button>
                `;
                activityGrid.insertBefore(card, document.querySelector('.add-card'));
            });
            noActivityBanner.style.display = activeActivity ? 'none' : 'flex';
            activeBanner.style.display = activeActivity ? 'block' : 'none';
        }

        window.startActivity = function(activityName) {
            if (activeActivity) { window.stopActivity(activeActivity.name); }
            activeActivity = activitiesData.find(a => a.name === activityName);
            startTime = Date.now(); timerInterval = setInterval(updateTimerDisplay, 1000);
            bannerActivityName.textContent = activeActivity.name;
            renderTrackingCards(); updateTimerDisplay();
            document.querySelector(`.card[data-activity-name="${activityName}"] .start-btn`).style.display = 'none';
            document.querySelector(`.card[data-activity-name="${activityName}"] .stop-btn`).style.display = 'block';
        }

        window.stopActivity = function(activityName) {
            if (!activeActivity) return; clearInterval(timerInterval); timerInterval = null;
            const elapsedSeconds = Math.floor((Date.now() - startTime) / 1000);
            activeActivity.initialTime += elapsedSeconds;
            activeActivity = null; startTime = 0;
            renderTrackingCards();
        }
        
        renderTrackingCards();

    } else if (document.getElementById('goals-view')) {
        const goalsGrid = document.getElementById('goals-grid');
        const timeframeButtons = document.querySelectorAll('.timeframe-btn');
        let currentActiveTimeframe = 'daily'; 

        function renderGoals(timeframe) {
            currentActiveTimeframe = timeframe;
            goalsGrid.innerHTML = '';
            const currentGoals = goalsData[timeframe];

            if (currentGoals.length === 0) {
                goalsGrid.innerHTML = '<p>No goals set for this timeframe.</p>';
                return;
            }

            currentGoals.forEach(goal => {
                const progressPercentage = calculateProgress(goal.totalTimeSec, goal.goalHours * 3600);
                const formattedTotal = formatTime(goal.totalTimeSec, false);
                const card = document.createElement('div');
                card.classList.add('goal-card');
                
                let contentHTML;

                if (goal.goalHours === null) {
                    contentHTML = `
                        <div class="goal-card-content">
                            <span class="goal-time-logged">${formattedTotal}</span>
                            <span class="no-goal-text">No goal set</span>
                        </div>
                        <div class="progress-container">
                            <span class="goal-percentage">0%</span>
                            <div class="progress-bar-container">
                                <div class="progress-bar" style="width: 0%;"></div>
                            </div>
                        </div>`;
                } else {
                    contentHTML = `
                         <div class="goal-card-content">
                            <span class="goal-time-logged">${formattedTotal}</span>
                            <span class="no-goal-text">Goal: ${goal.goalHours}h</span>
                        </div>
                        <div class="progress-container">
                            <span class="goal-percentage">${Math.round(progressPercentage)}%</span>
                            <div class="progress-bar-container">
                                <div class="progress-bar" style="width: ${progressPercentage}%;"></div>
                            </div>
                        </div>`;
                }

                card.innerHTML = `
                    <div class="goal-card-header">
                        <span class="goal-name">${goal.name}</span>
                         <button class="set-goal-btn" onclick="editGoal('${goal.name}')" title="Set/Edit Goal">
                            <i class="fas fa-pencil-alt"></i>
                        </button>
                    </div>
                    ${contentHTML}
                `;
                goalsGrid.appendChild(card);
            });
        }

        window.editGoal = function(activityName) {
            const currentGoalData = goalsData[currentActiveTimeframe].find(g => g.name === activityName);
            const currentGoalHours = currentGoalData.goalHours || 0;
            const newGoalInput = prompt(`Set new goal (in hours) for ${activityName} (${currentActiveTimeframe}). Current goal is ${currentGoalHours}h:`, currentGoalHours);

            if (newGoalInput !== null) {
                const newGoalHours = parseFloat(newGoalInput);
                if (!isNaN(newGoalHours) && newGoalHours >= 0) {
                    currentGoalData.goalHours = newGoalHours;
                    renderGoals(currentActiveTimeframe);
                } else if (newGoalInput === "") {
                     currentGoalData.goalHours = null;
                     renderGoals(currentActiveTimeframe);
                } else {
                    alert("Invalid input. Please enter a positive number.");
                }
            }
        }

        timeframeButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                timeframeButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
                renderGoals(button.getAttribute('data-timeframe'));
            });
        });

        renderGoals('daily');

    } else if (document.getElementById('dashboard-view')) {
        const summaryCard = document.getElementById('summary-card');
        const insightsGrid = document.getElementById('insights-grid');

        function renderDashboardSummary() {
            summaryCard.innerHTML = `
                <div>
                    <p class="subtitle">Total Time Tracked Today</p>
                    <p class="total-time">${dashboardData.totalTrackedSecondsToday}s</p>
                    <p class="subtitle">Across ${dashboardData.totalActivitiesToday} activities</p>
                </div>
                <i class="fas fa-chart-bar chart-icon"></i>
            `;
        }

        function renderDashboardInsights() {
            insightsGrid.innerHTML = '';
            dashboardData.insights.forEach((insight, index) => {
                const card = document.createElement('div'); card.classList.add('insight-card');
                card.innerHTML = `<div class="insight-header"><span>#${index + 1}</span><i class="${insight.icon}"></i></div>
                    <span class="insight-name">${insight.name}</span><span class="insight-time">${insight.timeSeconds}s</span>
                    <span class="insight-percentage">${insight.percentage}% of total time</span><div class="insight-trend">${insight.trend}</div>`;
                insightsGrid.appendChild(card);
            });
        }
        
        renderDashboardSummary(); renderDashboardInsights();
    }
});
