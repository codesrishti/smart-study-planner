/**
 * TimerComponent handles Pomodoro focus sessions.
 */
class TimerComponent extends HTMLElement {
    constructor() {
        super();
        this.timerInterval = null;
        this.timeLeft = 25 * 60;
        this.isRunning = false;
    }

    connectedCallback() {
        this.render();
        this.init();
    }

    init() {
        this.display = this.querySelector('#timerDisplay');
        this.startBtn = this.querySelector('#startTimerBtn');
        this.pauseBtn = this.querySelector('#pauseTimerBtn');
        this.resetBtn = this.querySelector('#resetTimerBtn');

        this.startBtn.addEventListener('click', () => this.startTimer());
        this.pauseBtn.addEventListener('click', () => this.pauseTimer());
        this.resetBtn.addEventListener('click', () => this.resetTimer());
        
        this.updateDisplay();
    }

    updateDisplay() {
        const minutes = Math.floor(this.timeLeft / 60);
        const seconds = this.timeLeft % 60;
        this.display.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    startTimer() {
        if (!this.isRunning) {
            this.isRunning = true;
            this.startBtn.classList.add('hidden');
            this.pauseBtn.classList.remove('hidden');
            
            this.timerInterval = setInterval(() => {
                this.timeLeft--;
                this.updateDisplay();
                
                if (this.timeLeft <= 0) {
                    clearInterval(this.timerInterval);
                    this.isRunning = false;
                    const lang = window.AppStore.currentLang;
                    window.AppUtils.sendNotification("Time's Up!", window.AppI18n.dictionary[lang].alertTimer);
                    this.resetTimer();
                }
            }, 1000);
        }
    }

    pauseTimer() {
        clearInterval(this.timerInterval);
        this.isRunning = false;
        this.pauseBtn.classList.add('hidden');
        this.startBtn.classList.remove('hidden');
    }

    resetTimer() {
        clearInterval(this.timerInterval);
        this.isRunning = false;
        this.timeLeft = 25 * 60;
        this.updateDisplay();
        this.pauseBtn.classList.add('hidden');
        this.startBtn.classList.remove('hidden');
    }

    render() {
        this.innerHTML = `
        <div class="app-card p-6 md:p-8 bg-gradient-to-br from-coolBlue-50 via-white to-coolTeal-50 dark:from-slate-800 dark:via-slate-800 dark:to-slate-800/80 border border-white dark:border-slate-700 relative overflow-hidden">
            <div class="absolute -top-10 -right-10 w-40 h-40 bg-coolTeal-200 dark:bg-coolTeal-900/30 rounded-full blur-3xl opacity-50"></div>
            <div class="absolute bottom-10 -left-10 w-32 h-32 bg-coolBlue-200 dark:bg-coolBlue-900/30 rounded-full blur-3xl opacity-50"></div>
            
            <div class="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
                <div class="text-center md:text-left">
                    <span class="inline-block px-3 py-1 bg-white dark:bg-slate-700 text-coolTeal-600 dark:text-coolTeal-400 text-xs font-bold rounded-full mb-3 shadow-sm border border-coolTeal-100 dark:border-slate-600 uppercase tracking-wider" data-i18n="session">Learning Buddy</span>
                    <h2 class="text-2xl md:text-3xl font-black text-slate-800 dark:text-white mb-2 leading-tight">Focus & Achieve <br/> <span class="text-gradient">Greatness Today</span></h2>
                </div>

                <div class="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-[24px] p-5 shadow-sm border border-white/50 dark:border-slate-700 flex flex-col items-center min-w-[260px]">
                    <p class="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest mb-1 flex items-center">
                        <i class="fa-regular fa-clock mr-1.5"></i> <span data-i18n="timerTitle">Focus Timer</span>
                    </p>
                    <div id="timerDisplay" class="text-5xl font-black text-coolBlue-600 dark:text-coolBlue-400 tracking-tighter mb-4 font-mono">25:00</div>
                    <div class="flex gap-2 w-full">
                        <button id="startTimerBtn" class="flex-grow bg-coolTeal-500 hover:bg-coolTeal-600 text-white py-3 rounded-full font-bold transition-all shadow-lg shadow-coolTeal-500/30">
                            <span data-i18n="start">Start</span>
                        </button>
                        <button id="pauseTimerBtn" class="flex-grow bg-amber-500 hover:bg-amber-600 text-white py-3 rounded-full font-bold transition-all shadow-lg shadow-amber-500/30 hidden">
                            <span data-i18n="pause">Pause</span>
                        </button>
                        <button id="resetTimerBtn" class="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 w-12 h-12 rounded-full font-bold transition-all flex items-center justify-center flex-shrink-0">
                            <i class="fa-solid fa-rotate-right"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>
        `;
    }
}

customElements.define('app-timer', TimerComponent);
