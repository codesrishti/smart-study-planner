/**
 * HeaderComponent handles the top navigation, language toggle, and theme switching.
 */
class HeaderComponent extends HTMLElement {
    constructor() {
        super();
        this.unsubscribe = null;
    }

    connectedCallback() {
        this.render();
        this.init();
        
        // Subscribe to store updates to keep the theme icon synchronized
        this.unsubscribe = window.AppStore.subscribe(() => {
            this.updateThemeIcon();
        });
    }

    disconnectedCallback() {
        if (this.unsubscribe) this.unsubscribe();
    }

    init() {
        const langBtn = this.querySelector('#langBtn');
        const exportBtn = this.querySelector('#exportBtn');
        const themeToggleBtn = this.querySelector('#themeToggleBtn');

        if (langBtn) {
            langBtn.addEventListener('click', () => {
                const newLang = window.AppStore.currentLang === 'en' ? 'gu' : 'en';
                window.AppStore.setLang(newLang);
            });
        }

        if (exportBtn) {
            exportBtn.addEventListener('click', () => {
                window.AppUtils.exportData();
            });
        }

        if (themeToggleBtn) {
            themeToggleBtn.addEventListener('click', () => {
                window.AppStore.toggleDarkMode();
            });
        }

        this.updateThemeIcon();
    }

    updateThemeIcon() {
        const icon = this.querySelector('#themeIcon');
        if (icon) {
            icon.className = window.AppStore.isDarkMode ? 'fa-solid fa-sun text-yellow-400' : 'fa-solid fa-moon text-slate-400';
        }
    }

    render() {
        this.innerHTML = `
        <div class="flex flex-col md:flex-row justify-between items-center gap-4 py-4">
            <div class="flex items-center gap-4 w-full md:w-auto justify-center md:justify-start">
                <div class="w-14 h-14 bg-gradient-to-br from-coolBlue-100 to-coolTeal-100 dark:from-slate-800 dark:to-slate-700 rounded-full flex items-center justify-center text-coolBlue-600 dark:text-coolBlue-400 text-2xl shadow-sm border border-white dark:border-slate-600">
                    <i class="fa-solid fa-graduation-cap"></i>
                </div>
                <div class="text-center md:text-left">
                    <p class="text-sm text-slate-500 dark:text-slate-400 font-medium" data-i18n="greeting">Hello, Student</p>
                    <h2 class="text-2xl font-black text-slate-800 dark:text-white" data-i18n="goodMorning">Start Your Journey</h2>
                </div>
            </div>

            <div class="flex gap-3 justify-center w-full md:w-auto">
                <button id="langBtn" class="px-5 py-2.5 rounded-full bg-white dark:bg-slate-800 shadow-[0_4px_15px_rgb(0,0,0,0.03)] border border-slate-100 dark:border-slate-700 text-sm font-bold text-coolBlue-600 dark:text-coolBlue-400 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all">
                    <i class="fa-solid fa-language mr-1.5"></i> <span>GU / EN</span>
                </button>
                <button id="exportBtn" class="px-5 py-2.5 rounded-full bg-white dark:bg-slate-800 shadow-[0_4px_15px_rgb(0,0,0,0.03)] border border-slate-100 dark:border-slate-700 text-sm font-bold text-coolTeal-600 dark:text-coolTeal-400 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all">
                    <i class="fa-solid fa-download mr-1.5"></i> <span data-i18n="export" class="hidden sm:inline">Export</span>
                </button>
                <button id="themeToggleBtn" class="w-11 h-11 rounded-full bg-white dark:bg-slate-800 shadow-[0_4px_15px_rgb(0,0,0,0.03)] border border-slate-100 dark:border-slate-700 text-slate-400 dark:text-yellow-400 hover:text-coolBlue-500 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all flex items-center justify-center">
                    <i id="themeIcon" class="fa-solid fa-moon text-lg"></i>
                </button>
            </div>
        </div>
        `;
    }
}

customElements.define('app-header', HeaderComponent);
