/**
 * CalendarComponent showcases upcoming tasks in a visual calendar grid.
 */
class CalendarComponent extends HTMLElement {
    constructor() {
        super();
        this.unsubscribe = null;
    }

    connectedCallback() {
        this.render();
        this.unsubscribe = window.AppStore.subscribe(() => this.renderCalendar());
        this.renderCalendar();
    }

    disconnectedCallback() {
        if (this.unsubscribe) this.unsubscribe();
    }

    renderCalendar() {
        const lang = window.AppStore.currentLang;
        const tasks = window.AppStore.tasks;
        const date = new Date();
        const year = date.getFullYear();
        const month = date.getMonth();
        
        const mNames = window.AppI18n.currentLang === 'en' 
            ? ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
            : ["જાન્યુઆરી", "ફેબ્રુઆરી", "માર્ચ", "એપ્રિલ", "મે", "જૂન", "જુલાઈ", "ઓગસ્ટ", "સપ્ટેમ્બર", "ઓક્ટોબર", "નવેમ્બર", "ડિસેમ્બર"];
        
        const currentMonthYearEl = this.querySelector('#currentMonthYear');
        if (currentMonthYearEl) currentMonthYearEl.textContent = `${mNames[month]} ${year}`;
        
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const calendarGrid = this.querySelector('#calendarGrid');
        
        if (!calendarGrid) return;
        calendarGrid.innerHTML = '';

        const taskDates = tasks.filter(t => !t.completed).map(t => t.date);

        for (let i = 0; i < firstDay; i++) {
            const emptyDiv = document.createElement('div');
            emptyDiv.className = 'py-2';
            calendarGrid.appendChild(emptyDiv);
        }

        for (let i = 1; i <= daysInMonth; i++) {
            const dayDiv = document.createElement('div');
            const currentDateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
            const isToday = (i === date.getDate() && month === new Date().getMonth() && year === new Date().getFullYear());
            const hasTask = taskDates.includes(currentDateStr);

            let classes = 'py-2 rounded-full cursor-default relative transition-all hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center aspect-square ';
            
            if (isToday) {
                classes += 'bg-coolBlue-500 text-white shadow-md shadow-coolBlue-500/30 ';
            } else if (hasTask) {
                classes += 'text-coolBlue-600 dark:text-coolBlue-400 bg-coolBlue-50 dark:bg-coolBlue-900/30 font-bold border border-coolBlue-100 dark:border-coolBlue-800/50 ';
            } else {
                classes += 'text-slate-600 dark:text-slate-400 hover:text-coolBlue-500 ';
            }

            dayDiv.className = classes;
            dayDiv.innerHTML = `${i} ${hasTask && !isToday ? '<span class="absolute bottom-1 w-1.5 h-1.5 bg-coolTeal-400 rounded-full"></span>' : ''}`;
            calendarGrid.appendChild(dayDiv);
        }
    }

    render() {
        this.innerHTML = `
        <div class="app-card p-6 md:p-8 flex-grow">
            <div class="flex justify-between items-center mb-6">
                <h2 class="text-xl font-bold text-slate-800 dark:text-white flex items-center">
                    <span class="w-8 h-8 rounded-full bg-coolBlue-100 dark:bg-coolBlue-900/50 text-coolBlue-500 flex items-center justify-center mr-3 text-sm"><i class="fa-solid fa-calendar-days"></i></span>
                    <span data-i18n="calendar">Calendar</span>
                </h2>
                <span id="currentMonthYear" class="text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-3 py-1.5 rounded-full"></span>
            </div>
            
            <div class="w-full">
                <div class="grid grid-cols-7 gap-1 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3" id="calendarDaysHeader">
                    <div>S</div><div>M</div><div>T</div><div>W</div><div>T</div><div>F</div><div>S</div>
                </div>
                <div id="calendarGrid" class="grid grid-cols-7 gap-y-2 gap-x-1 text-center text-sm font-semibold"></div>
            </div>
        </div>
        `;
    }
}

customElements.define('app-calendar', CalendarComponent);
