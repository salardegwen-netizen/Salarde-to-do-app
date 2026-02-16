document.addEventListener('DOMContentLoaded', () => {
    const taskInput = document.getElementById('task-input');
    const addBtn = document.getElementById('add-btn');
    const taskList = document.getElementById('task-list');
    const noTasksMsg = document.getElementById('no-tasks');
    const filterBtns = document.querySelectorAll('.filter-btn');

    let tasks = [];
    let currentFilter = 'all';

    // Load tasks from localStorage
    loadTasks();

    function toggleNoTasks() {
        const visibleTasks = Array.from(taskList.children);
        if (visibleTasks.length === 0) {
            let message = '';
            switch (currentFilter) {
                case 'all':
                    message = 'No tasks yet. Add one to get started!';
                    break;
                case 'active':
                    message = 'No active tasks.';
                    break;
                case 'completed':
                    message = 'No completed tasks.';
                    break;
                case 'deleted':
                    message = 'No deleted tasks.';
                    break;
            }
            noTasksMsg.textContent = message;
            noTasksMsg.style.display = 'block';
        } else {
            noTasksMsg.style.display = 'none';
        }
    }

    // Add task event
    addBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTask();
        }
    });

    // Filter events
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            currentFilter = btn.dataset.filter;
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderTasks();
        });
    });

    function addTask() {
        const taskText = taskInput.value.trim();
        if (taskText === '') return;

        tasks.push({ text: taskText, status: 'active' });
        saveTasks();
        renderTasks();
        taskInput.value = '';
    }

    function createTaskElement(task, index) {
        const li = document.createElement('li');
        li.className = 'task';

        if (task.status === 'completed') {
            li.classList.add('completed');
        } else if (task.status === 'deleted') {
            li.classList.add('deleted');
        }

        if (task.status !== 'deleted') {
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.className = 'task-checkbox';
            checkbox.checked = task.status === 'completed';
            checkbox.addEventListener('change', () => {
                task.status = checkbox.checked ? 'completed' : 'active';
                saveTasks();
                renderTasks();
            });
            li.appendChild(checkbox);
        }

        const span = document.createElement('span');
        span.className = 'task-text';
        span.textContent = task.text;
        li.appendChild(span);

        if (task.status === 'deleted') {
            const restoreBtn = document.createElement('button');
            restoreBtn.className = 'restore-btn';
            restoreBtn.textContent = '↻';
            restoreBtn.addEventListener('click', () => {
                task.status = 'active';
                saveTasks();
                renderTasks();
            });
            li.appendChild(restoreBtn);
        } else {
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'delete-btn';
            deleteBtn.textContent = '×';
            deleteBtn.addEventListener('click', () => {
                task.status = 'deleted';
                saveTasks();
                renderTasks();
            });
            li.appendChild(deleteBtn);
        }

        return li;
    }

    function renderTasks() {
        taskList.innerHTML = '';
        tasks.forEach((task, index) => {
            if (currentFilter === 'all' || task.status === currentFilter) {
                const taskItem = createTaskElement(task, index);
                taskList.appendChild(taskItem);
            }
        });
        toggleNoTasks();
    }

    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }

    function loadTasks() {
        tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        renderTasks();
    }
});