/**
 * TaskManagerComponent handles the creation and listing of study tasks with drag and drop support.
 */
class TaskManagerComponent extends HTMLElement {
    constructor() {
        super();
        this.unsubscribe = null;
        this.dragSourceId = null;
    }

    connectedCallback() {
        this.render();
        this.init();
        this.unsubscribe = window.AppStore.subscribe(() => this.renderList());
    }

    disconnectedCallback() {
        if (this.unsubscribe) this.unsubscribe();
    }

    init() {
        this.taskForm = this.querySelector('#taskForm');
        this.subjectInput = this.querySelector('#subjectInput');
        this.taskInput = this.querySelector('#taskInput');
        this.dateInput = this.querySelector('#dateInput');
        this.editTaskIdInput = this.querySelector('#editTaskId');
        this.submitBtnText = this.querySelector('#submitBtnText');
        this.cancelEditBtn = this.querySelector('#cancelEditBtn');
        this.taskList = this.querySelector('#taskList');
        this.emptyState = this.querySelector('#emptyState');
        this.searchInput = this.querySelector('#searchInput');
        this.filterSelect = this.querySelector('#filterSelect');

        if (!this.taskForm) return;

        this.taskForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const editingId = this.editTaskIdInput.value;
            if (editingId) {
                window.AppStore.updateTask(editingId, {
                    subject: this.subjectInput.value.trim(),
                    task: this.taskInput.value.trim(),
                    date: this.dateInput.value
                });
                this.cancelEdit();
            } else {
                window.AppStore.addTask({
                    id: Date.now(),
                    subject: this.subjectInput.value.trim(),
                    task: this.taskInput.value.trim(),
                    date: this.dateInput.value,
                    completed: false
                });
                this.taskForm.reset();
            }
        });

        this.cancelEditBtn.addEventListener('click', () => this.cancelEdit());
        this.searchInput.addEventListener('input', () => this.renderList());
        this.filterSelect.addEventListener('change', () => this.renderList());

        this.renderList();
    }

    editTask(id) {
        const task = window.AppStore.tasks.find(t => t.id == id);
        if (!task) return;
        this.subjectInput.value = task.subject;
        this.taskInput.value = task.task;
        this.dateInput.value = task.date;
        this.editTaskIdInput.value = task.id;
        const lang = window.AppStore.currentLang;
        this.submitBtnText.setAttribute('data-i18n', 'updateTask');
        this.submitBtnText.textContent = window.AppI18n.dictionary[lang].updateTask;
        this.cancelEditBtn.classList.remove('hidden');
        this.subjectInput.focus();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    cancelEdit() {
        this.editTaskIdInput.value = '';
        this.taskForm.reset();
        const lang = window.AppStore.currentLang;
        this.submitBtnText.setAttribute('data-i18n', 'addTask');
        this.submitBtnText.textContent = window.AppI18n.dictionary[lang].addTask;
        this.cancelEditBtn.classList.add('hidden');
    }

    renderList() {
        if (!this.taskList) return;
        this.taskList.innerHTML = '';
        const searchTerm = this.searchInput.value.toLowerCase();
        const filterValue = this.filterSelect.value;
        const tasks = window.AppStore.tasks;
        
        let displayTasks = tasks.filter(task => {
            const matchesSearch = task.subject.toLowerCase().includes(searchTerm) || task.task.toLowerCase().includes(searchTerm);
            const matchesFilter = filterValue === 'all' ? true : (filterValue === 'completed' ? task.completed : !task.completed);
            return matchesSearch && matchesFilter;
        });
        
        if (displayTasks.length === 0) {
            this.emptyState.classList.remove('hidden');
        } else {
            this.emptyState.classList.add('hidden');
            const todayStr = new Date().toISOString().split('T')[0];
            const tomorrowStr = new Date(Date.now() + 86400000).toISOString().split('T')[0];
            const canDrag = (searchTerm === '' && filterValue === 'all');

            displayTasks.forEach(task => {
                const li = document.createElement('li');
                li.className = `task-item group flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-[20px] bg-white dark:bg-slate-800 border ${task.completed ? 'border-transparent opacity-60 bg-slate-50 dark:bg-slate-800/50' : 'border-slate-100 dark:border-slate-700'}`;
                
                if (canDrag) {
                    li.draggable = true;
                    li.addEventListener('dragstart', (e) => { this.dragSourceId = task.id; li.classList.add('dragging'); });
                    li.addEventListener('dragover', (e) => { e.preventDefault(); li.classList.add('drag-over'); });
                    li.addEventListener('dragleave', () => li.classList.remove('drag-over'));
                    li.addEventListener('drop', (e) => {
                        e.stopPropagation(); li.classList.remove('drag-over');
                        if (this.dragSourceId && this.dragSourceId !== task.id) {
                            window.AppStore.reorderTasks(this.dragSourceId, task.id);
                        }
                    });
                    li.addEventListener('dragend', () => li.classList.remove('dragging'));
                }

                let badgeHTML = '';
                if (task.completed) {
                    badgeHTML = `<span class="px-3 py-1 bg-coolTeal-50 dark:bg-coolTeal-900/20 text-coolTeal-600 dark:text-coolTeal-400 text-[10px] font-bold rounded-full border border-coolTeal-100 dark:border-coolTeal-800">Done</span>`;
                } else if (task.date === todayStr) {
                    badgeHTML = `<span class="px-3 py-1 bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 text-[10px] font-bold rounded-full border border-amber-100 dark:border-amber-800/50">Today</span>`;
                } else if (task.date === tomorrowStr) {
                    badgeHTML = `<span class="px-3 py-1 bg-coolBlue-50 dark:bg-coolBlue-900/20 text-coolBlue-600 dark:text-coolBlue-400 text-[10px] font-bold rounded-full border border-coolBlue-100 dark:border-coolBlue-800/50">Tomorrow</span>`;
                } else {
                    const formattedDate = new Date(task.date).toLocaleDateString(window.AppStore.currentLang === 'en' ? 'en-US' : 'gu-IN', { day: 'numeric', month: 'short' });
                    badgeHTML = `<span class="px-3 py-1 bg-slate-50 dark:bg-slate-700 text-slate-500 dark:text-slate-300 text-[10px] font-bold rounded-full border border-slate-200 dark:border-slate-600">${formattedDate}</span>`;
                }

                li.innerHTML = `
                    <div class="flex items-start sm:items-center gap-4 flex-grow overflow-hidden mb-3 sm:mb-0">
                        ${canDrag ? `<i class="fa-solid fa-grip-vertical text-slate-300 dark:text-slate-600 cursor-grab mt-2 sm:mt-0 hover:text-coolBlue-400"></i>` : ''}
                        <div id="check-${task.id}" class="flex-shrink-0 w-6 h-6 rounded-full border-2 cursor-pointer flex items-center justify-center mt-1 sm:mt-0 ${task.completed ? 'bg-coolTeal-500 border-coolTeal-500' : 'border-slate-300 dark:border-slate-600 hover:border-coolTeal-400'} transition-all">
                            ${task.completed ? '<i class="fa-solid fa-check text-white text-xs"></i>' : ''}
                        </div>
                        <div id="labels-${task.id}" class="cursor-pointer overflow-hidden w-full pr-4">
                            <p class="font-bold text-slate-800 dark:text-white text-base leading-tight truncate ${task.completed ? 'line-through text-slate-400 dark:text-slate-500' : ''}">${task.subject}</p>
                            <p class="text-[13px] text-slate-500 dark:text-slate-400 truncate mt-0.5">${task.task}</p>
                        </div>
                    </div>
                    <div class="flex items-center justify-between sm:justify-end w-full sm:w-auto pl-10 sm:pl-0 gap-3">
                        ${badgeHTML}
                        <div class="flex gap-1 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                            <button id="edit-${task.id}" class="text-slate-400 hover:text-coolBlue-500 p-2 rounded-full hover:bg-coolBlue-50 dark:hover:bg-slate-700 transition-colors">
                                <i class="fa-solid fa-pen-to-square"></i>
                            </button>
                            <button id="del-${task.id}" class="text-slate-400 hover:text-red-500 p-2 rounded-full hover:bg-red-50 dark:hover:bg-slate-700 transition-colors">
                                <i class="fa-regular fa-trash-can"></i>
                            </button>
                        </div>
                    </div>
                `;
                
                // Event delegation or local listeners for the items
                li.querySelector(`#check-${task.id}`).onclick = () => window.AppStore.toggleTaskStatus(task.id);
                li.querySelector(`#labels-${task.id}`).onclick = () => window.AppStore.toggleTaskStatus(task.id);
                li.querySelector(`#edit-${task.id}`).onclick = () => this.editTask(task.id);
                li.querySelector(`#del-${task.id}`).onclick = () => window.AppStore.deleteTask(task.id);

                this.taskList.appendChild(li);
            });
        }
    }

    render() {
        this.innerHTML = `
        <div class="app-card p-6 md:p-8 flex-grow">
            <h2 class="text-xl font-bold text-slate-800 dark:text-white mb-6 flex items-center">
                <span class="w-8 h-8 rounded-full bg-coolBlue-100 dark:bg-coolBlue-900/50 text-coolBlue-500 flex items-center justify-center mr-3 text-sm"><i class="fa-solid fa-list-check"></i></span>
                <span data-i18n="taskTitle">Add New Task</span>
            </h2>
            
            <form id="taskForm" class="grid grid-cols-1 md:grid-cols-12 gap-4 mb-8">
                <input type="hidden" id="editTaskId">
                <input type="text" id="subjectInput" required placeholder="Subject (e.g. Math)" class="md:col-span-3 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 px-5 py-3.5 focus:outline-none focus:ring-2 focus:ring-coolTeal-400 focus:border-transparent dark:text-white text-sm font-medium transition-all">
                <input type="text" id="taskInput" required placeholder="What to study?" class="md:col-span-6 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 px-5 py-3.5 focus:outline-none focus:ring-2 focus:ring-coolTeal-400 focus:border-transparent dark:text-white text-sm font-medium transition-all">
                <input type="date" id="dateInput" required class="md:col-span-3 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 px-5 py-3.5 focus:outline-none focus:ring-2 focus:ring-coolTeal-400 focus:border-transparent dark:text-white text-sm font-medium transition-all text-slate-500 dark:text-slate-400">
                <div class="md:col-span-12 flex gap-3 mt-2">
                    <button type="submit" id="submitTaskBtn" class="flex-grow bg-coolBlue-500 hover:bg-coolBlue-600 text-white font-bold py-3.5 rounded-full transition-all shadow-md shadow-coolBlue-500/20 flex justify-center items-center">
                        <i class="fa-solid fa-plus mr-2"></i> <span id="submitBtnText" data-i18n="addTask">Add Task</span>
                    </button>
                    <button type="button" id="cancelEditBtn" class="hidden bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 text-slate-700 dark:text-white font-bold py-3.5 px-8 rounded-full transition-all">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>
            </form>

            <div class="flex flex-col md:flex-row gap-4 mb-6 items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-6">
                <h3 class="text-lg font-bold text-slate-800 dark:text-white" data-i18n="yourTasks">All Tasks</h3>
                <div class="flex gap-3 w-full md:w-auto">
                    <div class="relative flex-grow md:w-56">
                        <i class="fa-solid fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
                        <input type="text" id="searchInput" placeholder="Search..." class="w-full pl-10 pr-4 py-2.5 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-coolBlue-400 focus:border-transparent text-sm outline-none transition-all dark:text-white">
                    </div>
                    <select id="filterSelect" class="py-2.5 px-4 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-coolBlue-400 focus:border-transparent text-sm outline-none font-medium cursor-pointer text-slate-600 dark:text-slate-300 transition-all">
                        <option value="all" data-i18n="filterAll">All</option>
                        <option value="pending" data-i18n="filterPending">Pending</option>
                        <option value="completed" data-i18n="filterCompleted">Completed</option>
                    </select>
                </div>
            </div>

            <div class="relative min-h-[200px]">
                <ul id="taskList" class="space-y-3 max-h-[400px] overflow-y-auto pr-2 pb-2"></ul>
                <div id="emptyState" class="absolute inset-0 flex flex-col items-center justify-center text-slate-400 hidden bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm rounded-2xl z-10">
                    <div class="w-16 h-16 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center mb-3">
                        <i class="fa-regular fa-folder-open text-2xl text-slate-300 dark:text-slate-500"></i>
                    </div>
                    <p class="font-medium text-sm" data-i18n="noTasks">No tasks planned yet. Add one!</p>
                </div>
            </div>
        </div>
        `;
    }
}

customElements.define('app-task-manager', TaskManagerComponent);
