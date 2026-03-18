window.addEventListener('DOMContentLoaded', () => {
    // 1. Core Services Initialization
    window.AppUtils.initNotifications();
    window.AppI18n.applyLanguage();

    // 2. Initial Application Logic
    const todayStr = new Date().toISOString().split('T')[0];
    const dueToday = window.AppStore.tasks.filter(t => !t.completed && t.date === todayStr).length;
    
    if (dueToday > 0) {
        setTimeout(() => {
            window.AppUtils.sendNotification("Tasks Due Today!", `You have ${dueToday} pending task(s) to finish today. Let's study! 📚`);
        }, 3000);
    }
});
