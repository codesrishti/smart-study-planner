window.AppUtils = {
    initNotifications: function() {
        if ("Notification" in window && Notification.permission === "default") {
            document.addEventListener('click', () => Notification.requestPermission(), { once: true });
        }
    },
    
    sendNotification: function(title, body) {
        if ("Notification" in window && Notification.permission === "granted") {
            new Notification(title, { body, icon: 'https://cdn-icons-png.flaticon.com/512/3135/3135810.png' });
        } else {
            alert(`${title}\n${body}`);
        }
    },
    
    exportData: function() {
        const dataStr = JSON.stringify(window.AppStore.tasks, null, 2);
        const blob = new Blob([dataStr], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = "SmartStudyPlanner_Tasks.json";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
};
