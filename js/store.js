window.AppStore = {
    tasks: JSON.parse(localStorage.getItem('smartStudyTasks')) || [],
    currentLang: 'en',
    isDarkMode: localStorage.getItem('studyPlannerTheme') === 'dark',
    listeners: [],

    subscribe: function(listener) {
        this.listeners.push(listener);
    },

    notify: function() {
        this.listeners.forEach(function(listener) { listener(); });
    },

    saveTasks: function() {
        localStorage.setItem('smartStudyTasks', JSON.stringify(this.tasks));
        this.notify();
    },

    addTask: function(task) {
        this.tasks.push(task);
        this.saveTasks();
    },

    updateTask: function(id, updatedFields) {
        const index = this.tasks.findIndex(t => t.id == id);
        if (index !== -1) {
            this.tasks[index] = { ...this.tasks[index], ...updatedFields };
            this.saveTasks();
        }
    },

    deleteTask: function(id) {
        this.tasks = this.tasks.filter(t => t.id != id);
        this.saveTasks();
    },

    toggleTaskStatus: function(id) {
        this.tasks = this.tasks.map(t => {
            if (t.id == id) return { ...t, completed: !t.completed };
            return t;
        });
        this.saveTasks();
    },
    
    reorderTasks: function(fromId, toId) {
        const fromIdx = this.tasks.findIndex(t => t.id == fromId);
        const toIdx = this.tasks.findIndex(t => t.id == toId);
        const movedItem = this.tasks.splice(fromIdx, 1)[0];
        this.tasks.splice(toIdx, 0, movedItem);
        this.saveTasks();
    },

    setLang: function(lang) {
        this.currentLang = lang;
        this.notify();
    },

    toggleDarkMode: function() {
        this.isDarkMode = !this.isDarkMode;
        localStorage.setItem('studyPlannerTheme', this.isDarkMode ? 'dark' : 'light');
        document.documentElement.classList.toggle('dark', this.isDarkMode);
        this.notify();
    }
};

// Initialize dark mode class on load before component rendering
if (window.AppStore.isDarkMode) {
    document.documentElement.classList.add('dark');
}
