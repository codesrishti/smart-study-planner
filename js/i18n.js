window.AppI18n = {
    dictionary: {
        en: {
            greeting: "Hello, Student", goodMorning: "Start Your Journey",
            session: "Learning Buddy", timerTitle: "Focus Timer", start: "Start", pause: "Pause",
            taskTitle: "Add New Task", addTask: "Add Task", updateTask: "Update Task",
            filterAll: "All", filterPending: "Pending", filterCompleted: "Completed",
            yourTasks: "All Tasks", noTasks: "No tasks planned yet. Add one!",
            progressTitle: "Overall Progress", completed: "Completed", pending: "Pending",
            calendar: "Calendar", export: "Export",
            daysHeader: "<div>S</div><div>M</div><div>T</div><div>W</div><div>T</div><div>F</div><div>S</div>",
            alertTimer: "Time's up! Take a well-deserved break. ☕"
        },
        gu: {
            greeting: "નમસ્તે, વિદ્યાર્થી", goodMorning: "તમારી સફર શરૂ કરો",
            session: "લર્નિંગ સાથી", timerTitle: "ફોકસ ટાઈમર", start: "શરૂ", pause: "અટકાવો",
            taskTitle: "નવો ટાસ્ક ઉમેરો", addTask: "ટાસ્ક ઉમેરો", updateTask: "અપડેટ કરો",
            filterAll: "બધા", filterPending: "બાકી", filterCompleted: "પૂર્ણ",
            yourTasks: "બધા ટાસ્ક", noTasks: "કોઈ ટાસ્ક નથી. એક ઉમેરો!",
            progressTitle: "કુલ પ્રગતિ", completed: "પૂર્ણ", pending: "બાકી",
            calendar: "કેલેન્ડર", export: "નિકાસ",
            daysHeader: "<div>ર</div><div>સો</div><div>મં</div><div>બુ</div><div>ગુ</div><div>શુ</div><div>શ</div>",
            alertTimer: "સમય પૂરો! બ્રેક નો સમય થઇ ગયો છે. ☕"
        }
    },
    
    applyLanguage: function() {
        const lang = window.AppStore.currentLang;
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (this.dictionary[lang][key]) {
                el.innerHTML = this.dictionary[lang][key]; 
            }
        });
        
        const calHeader = document.getElementById('calendarDaysHeader');
        if (calHeader) calHeader.innerHTML = this.dictionary[lang].daysHeader;
        
        const subjectInput = document.getElementById('subjectInput');
        if (subjectInput) subjectInput.placeholder = lang === 'en' ? "Subject (e.g. Math)" : "વિષય (દા.ત. ગણિત)";
        
        const taskInput = document.getElementById('taskInput');
        if (taskInput) taskInput.placeholder = lang === 'en' ? "What to study?" : "શું વાંચવાનું છે?";
        
        const searchInput = document.getElementById('searchInput');
        if (searchInput) searchInput.placeholder = lang === 'en' ? "Search..." : "શોધો...";
    }
};

window.AppStore.subscribe(() => {
    window.AppI18n.applyLanguage();
});
