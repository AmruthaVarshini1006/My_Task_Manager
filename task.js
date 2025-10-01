// task.js

document.addEventListener("DOMContentLoaded", () => 
    {
    const currentUsername = localStorage.getItem("activeUser"); 
    if (!currentUsername) {
        window.location.href = "login.html"; 
        return; 
    }

    const mainTitle = document.getElementById("main-title");
    mainTitle.textContent = `Hello ${currentUsername}, Get youre work Done!`; 
    let currentFilter = 'all';
    const taskInput = document.getElementById("task-input");
    const addBtn = document.getElementById("add-task-btn");
    const taskList = document.getElementById("task-list");
    const completedCountSpan = document.getElementById("completed-count");
    const totalCountSpan = document.getElementById("total-count");
    const progressBar = document.getElementById("progress-bar");
    const pieChart = document.getElementById("pie-chart");
    const pieChartLegend = document.getElementById("pie-chart-legend");
    const dueDateInput = document.getElementById("due-date-input");
    const dueTimeInput = document.getElementById("due-time-input");
    const filterAllBtn = document.getElementById("filter-all-btn");
    const filterWeekBtn = document.getElementById("filter-week-btn");
    const filterMonthBtn = document.getElementById("filter-month-btn");
    const filterBtns = document.querySelectorAll('.filter-btn');
    const ctx = pieChart.getContext("2d");
    let tasks = JSON.parse(localStorage.getItem(`tasks_${currentUsername}`)) || [];

    function saveTasks() {
        localStorage.setItem(`tasks_${currentUsername}`, JSON.stringify(tasks));
    }

    function showReminder() {
        if (sessionStorage.getItem('reminderShown')) return; 
        const incompleteTasks = tasks.filter(task => !task.completed).length;
        if (tasks.length > 0) {
            if (incompleteTasks === 0) {
                alert(`Great job! You have completed all your tasks!`);
            } 
            else {
                alert(`Welcome back, ${currentUsername}! You still have ${incompleteTasks} task(s) to complete. Time to get to work!`);
            }
        }
        sessionStorage.setItem('reminderShown', 'true');
    }

    function checkDeadlines() {
        const now = new Date();
        let shouldSave = false;
        tasks.forEach((task, index) => {
            if (!task.completed && task.dueDate && !task.notified) {
                const dueDateTimeString = `${task.dueDate}T${task.dueTime || '00:00'}`;
                const dueDateTime = new Date(dueDateTimeString);
                if (dueDateTime < now) {
                    alert(`🚨 URGENT: The task "${task.text}" was due on ${task.dueDate} at ${task.dueTime || 'midnight'}!`);
                    tasks[index].notified = true;
                    shouldSave = true;
                }
            }
        });
        if (shouldSave) {
            saveTasks();
        }
    }

    function updateProgress() {
        const completedTasks = tasks.filter(task => task.completed).length;
        const totalTasks = tasks.length;
        completedCountSpan.textContent = completedTasks;
        totalCountSpan.textContent = totalTasks;
        if (totalTasks > 0) {
            const progressPercentage = (completedTasks / totalTasks) * 100;
            progressBar.style.width = `${progressPercentage}%`;
        } 
        else {
            progressBar.style.width = '0%';
        }

        showPieChart(completedTasks, totalTasks);
    }

    function showPieChart(completed, total) {
        const data = [
            { value: completed, color: 'rgb(40, 167, 69)', label: 'Completed' },
            { value: total - completed, color: 'rgb(220, 53, 69)', label: 'Incomplete' }
        ];
        let totalValue = total;
        let startAngle = 0;
        ctx.clearRect(0, 0, pieChart.width, pieChart.height);
        pieChartLegend.innerHTML = '';
        if (totalValue > 0) {
            data.forEach(item => {
                if (item.value > 0) {
                    const sliceAngle = (item.value / totalValue) * 2 * Math.PI;
                    ctx.beginPath();
                    ctx.moveTo(pieChart.width / 2, pieChart.height / 2);
                    ctx.arc(pieChart.width / 2, pieChart.height / 2, pieChart.width / 2, startAngle, startAngle + sliceAngle);
                    ctx.closePath();
                    ctx.fillStyle = item.color;
                    ctx.fill();
                    const percentage = (item.value / totalValue * 100).toFixed(0);
                    const legendItem = document.createElement('div');
                    legendItem.className = 'legend-item';
                    legendItem.innerHTML = `<div class="legend-color" style="background-color: ${item.color};"></div><div class="legend-text">${item.label}: ${item.value} (${percentage}%)</div>`;
                    pieChartLegend.appendChild(legendItem);
                    startAngle += sliceAngle;
                }
            });
        }
    }
    
    function setTaskFilter(filter) {
        currentFilter = filter;
        filterBtns.forEach(btn => btn.classList.remove('active'));
        document.getElementById(`filter-${filter}-btn`).classList.add('active');
        renderTasks();
    }

    function renderTasks() {
        taskList.innerHTML = '';   
        const sortedTasks = [...tasks].sort((a, b) => {
            const getTaskTime = (task) => {
                if (task.completed) 
                    return new Date(8640000000000000); 
                return task.dueDate ? new Date(`${task.dueDate}T${task.dueTime || '00:00'}`) : new Date(8640000000000000); 
            };
            return getTaskTime(a) - getTaskTime(b);
        });
        const now = new Date();
        now.setHours(0, 0, 0, 0);
        const filteredTasks = sortedTasks.filter(task => {
            if (currentFilter === 'all') {
                return true;
            } 
            if (!task.dueDate) {
                return false; 
            }
            const taskDate = new Date(task.dueDate);
            let endDate = null;
            if (currentFilter === 'week') {
                endDate = new Date(now);
                endDate.setDate(now.getDate() + 7);
            } 
            else if (currentFilter === 'month') {
                endDate = new Date(now);
                endDate.setDate(now.getDate() + 30);
            }
            return taskDate >= now && taskDate <= endDate;
        });
        filteredTasks.forEach((task) => {
            const originalIndex = tasks.findIndex(t => t.text === task.text && t.dueDate === task.dueDate);
            const li = document.createElement('li');
            li.className = 'task-item';
            if (task.completed) {
                task.notified = false;
            }
            const taskTextSpan = document.createElement('span');
            taskTextSpan.className = 'task-text';
            if (task.completed) taskTextSpan.classList.add('completed');
            taskTextSpan.textContent = task.text;
            li.appendChild(taskTextSpan);
            if (task.dueDate) {
                let displayTime = '';
                if (task.dueTime) {
                    displayTime = ` at ${task.dueTime}`;
                }
                const dueSpan = document.createElement('small');
                dueSpan.textContent = ` (Due: ${task.dueDate}${displayTime})`;
                dueSpan.style.marginLeft = '10px';
                dueSpan.style.color = 'rgb( 0, 123, 255)'; 
                li.appendChild(dueSpan); 
            }
            taskTextSpan.addEventListener('click', () => {
                const input = document.createElement('input');
                input.type = 'text';
                input.value = task.text;
                input.className = 'task-rename-input';   
                li.replaceChild(input, taskTextSpan);
                if (li.children.length > 1 && li.children[1].tagName === 'SMALL') {
                    li.children[1].style.display = 'none'; 
                }
                input.focus();
                const finishRename = () => {
                    if (li.children.length > 1 && li.children[1].tagName === 'SMALL') {
                        li.children[1].style.display = ''; 
                    }
                    renameTask(originalIndex, input.value);
                };
                input.addEventListener('keypress', (e) => {
                    if (e.key === 'Enter') finishRename();
                });
                input.addEventListener('blur', finishRename);
            });
            const actionsDiv = document.createElement('div');
            actionsDiv.className = 'actions';
            const completeBtn = document.createElement('button');
            completeBtn.className = 'complete-btn';
            completeBtn.textContent = task.completed ? '↩' : '✓';
            completeBtn.onclick = () => toggleComplete(originalIndex);
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'delete-btn';
            deleteBtn.textContent = '✗';
            deleteBtn.onclick = () => deleteTask(originalIndex);
            actionsDiv.appendChild(completeBtn);
            actionsDiv.appendChild(deleteBtn);
            li.appendChild(actionsDiv);
            taskList.appendChild(li);
        });
        updateProgress();
        saveTasks();
    }
    function addTask() {
        const taskText = taskInput.value.trim();
        const dueDate = dueDateInput.value; 
        const dueTime = dueTimeInput.value; 
        if (taskText !== '') {
            tasks.push({ 
                text: taskText, 
                completed: false, 
                dueDate: dueDate, 
                dueTime: dueTime,
                notified: false 
            });
            taskInput.value = '';
            dueDateInput.value = ''; 
            dueTimeInput.value = '';
            saveTasks();
            renderTasks();
        }
    }

    function toggleComplete(index) {
        tasks[index].completed = !tasks[index].completed;
        saveTasks();
        renderTasks();
    }

    function deleteTask(index) {
        const taskText = tasks[index].text;
        const confirmation = confirm(`Are you sure you want to delete the task: "${taskText}"?`);
        if (confirmation) {
            tasks.splice(index, 1);
            saveTasks();
            renderTasks();
        }
    }

    function renameTask(index, newText) {
        const trimmedText = newText.trim();
        if (trimmedText !== '') tasks[index].text = trimmedText;
        saveTasks();
        renderTasks();
    }

    addBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTask();
    });
    filterAllBtn.addEventListener('click', () => setTaskFilter('all'));
    filterWeekBtn.addEventListener('click', () => setTaskFilter('week'));
    filterMonthBtn.addEventListener('click', () => setTaskFilter('month'));
    renderTasks();
    showReminder(); 
    setInterval(checkDeadlines, 60000); 
    checkDeadlines();
});