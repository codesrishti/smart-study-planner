/**
 * ProgressComponent visualizes the completion rate using Chart.js.
 */
class ProgressComponent extends HTMLElement {
    constructor() {
        super();
        this.unsubscribe = null;
        this.chart = null;
    }

    connectedCallback() {
        this.render();
        this.unsubscribe = window.AppStore.subscribe(() => this.updateChart());
        // Small delay to ensure Canvas context is ready post-DOM injection
        setTimeout(() => this.updateChart(), 100);
    }

    disconnectedCallback() {
        if (this.unsubscribe) this.unsubscribe();
    }

    updateChart() {
        const tasks = window.AppStore.tasks;
        const lang = window.AppStore.currentLang;
        const completedTasks = tasks.filter(t => t.completed).length;
        const pendingTasks = tasks.length - completedTasks;
        const total = tasks.length;
        
        const completedCountEl = this.querySelector('#completedCount');
        const pendingCountEl = this.querySelector('#pendingCount');
        if (completedCountEl) completedCountEl.textContent = completedTasks;
        if (pendingCountEl) pendingCountEl.textContent = pendingTasks;

        const percentage = total === 0 ? 0 : Math.round((completedTasks / total) * 100);
        const centerTextEl = this.querySelector('#chartCenterText');
        const completionPercentageEl = this.querySelector('#completionPercentage');
        
        if (centerTextEl) centerTextEl.classList.remove('hidden');
        if (completionPercentageEl) completionPercentageEl.textContent = `${percentage}%`;

        const ctx = this.querySelector('#progressChart').getContext('2d');
        if (this.chart) this.chart.destroy();

        const isDarkMode = window.AppStore.isDarkMode;
        const emptyColor = isDarkMode ? '#334155' : '#f1f5f9';
        const completedColor = '#14b8a6';
        const pendingColor = isDarkMode ? '#475569' : '#e2e8f0';

        const dict = window.AppI18n.dictionary[lang];

        this.chart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: [dict.completed, dict.pending],
                datasets: [{
                    data: total === 0 ? [0, 1] : [completedTasks, pendingTasks],
                    backgroundColor: total === 0 ? [emptyColor, emptyColor] : [completedColor, pendingColor],
                    borderWidth: 0,
                    cutout: '80%',
                    borderRadius: 20
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false }, tooltip: { enabled: total > 0 } },
                animation: { animateScale: true, animateRotate: true }
            }
        });
    }

    render() {
        this.innerHTML = `
        <div class="app-card p-6 md:p-8">
            <h2 class="text-xl font-bold text-slate-800 dark:text-white mb-6 flex items-center">
                <span class="w-8 h-8 rounded-full bg-coolTeal-100 dark:bg-coolTeal-900/50 text-coolTeal-500 flex items-center justify-center mr-3 text-sm"><i class="fa-solid fa-chart-pie"></i></span>
                <span data-i18n="progressTitle">Overall Progress</span>
            </h2>
            
            <div class="relative h-56 w-full flex justify-center items-center">
                <canvas id="progressChart"></canvas>
                <div id="chartCenterText" class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none hidden">
                    <span class="text-4xl font-black text-slate-800 dark:text-white tracking-tight" id="completionPercentage">0%</span>
                    <span class="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1">Done</span>
                </div>
            </div>
            
            <div class="flex justify-center gap-3 mt-6">
                <div class="bg-coolTeal-50 dark:bg-coolTeal-900/20 px-4 py-2.5 rounded-full flex items-center gap-2 flex-1 justify-center border border-coolTeal-100 dark:border-coolTeal-800/30">
                    <div class="w-2 h-2 rounded-full bg-coolTeal-500"></div>
                    <span class="text-xs font-bold text-coolTeal-700 dark:text-coolTeal-400" data-i18n="completed">Completed</span>
                    <span id="completedCount" class="text-sm font-black text-coolTeal-700 dark:text-coolTeal-400 ml-1">0</span>
                </div>
                <div class="bg-slate-50 dark:bg-slate-800 px-4 py-2.5 rounded-full flex items-center gap-2 flex-1 justify-center border border-slate-100 dark:border-slate-700">
                    <div class="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-600"></div>
                    <span class="text-xs font-bold text-slate-600 dark:text-slate-400" data-i18n="pending">Pending</span>
                    <span id="pendingCount" class="text-sm font-black text-slate-600 dark:text-slate-400 ml-1">0</span>
                </div>
            </div>
        </div>
        `;
    }
}

customElements.define('app-progress', ProgressComponent);
