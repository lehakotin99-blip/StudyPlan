const STORAGE_TASKS = "studyplan_tasks";
    const STORAGE_SCHEDULE = "studyplan_schedule";

    let tasks = loadTasks();
    let schedule = loadSchedule();
    let currentCalendarDate = new Date();

    const priorityWeight = {
      "Высокий": 3,
      "Средний": 2,
      "Низкий": 1
    };

    function loadTasks() {
      const saved = localStorage.getItem(STORAGE_TASKS);

      if (saved) {
        return JSON.parse(saved);
      }

      return [
        {
          id: createId(),
          title: "Подготовить отчёт по практике",
          subject: "Проектная деятельность",
          date: getDateOffset(2),
          priority: "Высокий",
          status: "В работе",
          description: "Оформить разделы отчёта, таблицы и список источников."
        },
        {
          id: createId(),
          title: "Решить задачи к семинару",
          subject: "Математический анализ",
          date: getDateOffset(4),
          priority: "Средний",
          status: "Новое",
          description: "Подготовить задания из методических материалов."
        },
        {
          id: createId(),
          title: "Повторить лекцию",
          subject: "Программирование",
          date: getDateOffset(1),
          priority: "Низкий",
          status: "Новое",
          description: "Повторить тему функций и массивов."
        }
      ];
    }

    function loadSchedule() {
      const saved = localStorage.getItem(STORAGE_SCHEDULE);

      if (saved) {
        return JSON.parse(saved);
      }

      return [
        {
          id: createId(),
          subject: "Математический анализ",
          day: "Понедельник",
          time: "09:00–10:30",
          room: "412",
          type: "Лекция"
        },
        {
          id: createId(),
          subject: "Программирование",
          day: "Понедельник",
          time: "10:40–12:10",
          room: "215",
          type: "Практика"
        },
        {
          id: createId(),
          subject: "История России",
          day: "Вторник",
          time: "12:40–14:10",
          room: "308",
          type: "Семинар"
        }
      ];
    }

    function saveData() {
      localStorage.setItem(STORAGE_TASKS, JSON.stringify(tasks));
      localStorage.setItem(STORAGE_SCHEDULE, JSON.stringify(schedule));
    }

    function createId() {
      return Date.now().toString(36) + Math.random().toString(36).slice(2);
    }

    function getDateOffset(offset) {
      const date = new Date();
      date.setDate(date.getDate() + offset);
      return date.toISOString().slice(0, 10);
    }

    function isOverdue(task) {
      if (task.status === "Выполнено") {
        return false;
      }

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const taskDate = new Date(task.date);
      taskDate.setHours(0, 0, 0, 0);

      return taskDate < today;
    }

    function getTaskDisplayStatus(task) {
      return isOverdue(task) ? "Просрочено" : task.status;
    }

    function getStatusClass(status) {
      if (status === "Выполнено") return "status-done";
      if (status === "В работе") return "status-progress";
      if (status === "Просрочено") return "status-overdue";
      return "status-new";
    }

    function getPriorityClass(priority) {
      if (priority === "Высокий") return "priority-high";
      if (priority === "Средний") return "priority-medium";
      return "priority-low";
    }

    function formatDate(dateString) {
      if (!dateString) return "—";

      const date = new Date(dateString + "T00:00:00");
      return date.toLocaleDateString("ru-RU", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
      });
    }

    function escapeHtml(value) {
      return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
    }

    function openSection(sectionId) {
      document.querySelectorAll(".section").forEach(section => {
        section.classList.remove("active");
      });

      document.getElementById(sectionId).classList.add("active");

      document.querySelectorAll(".nav button").forEach(button => {
        button.classList.toggle("active", button.dataset.section === sectionId);
      });

      if (sectionId === "calendar") {
        renderCalendar();
      }
    }

    function showTaskForm(taskId = null) {
      openSection("tasks");

      const form = document.getElementById("taskForm");
      form.classList.add("active");

      if (taskId) {
        const task = tasks.find(item => item.id === taskId);

        if (!task) return;

        document.getElementById("taskFormTitle").textContent = "Редактирование задания";
        document.getElementById("editingTaskId").value = task.id;
        document.getElementById("taskTitle").value = task.title;
        document.getElementById("taskSubject").value = task.subject;
        document.getElementById("taskDate").value = task.date;
        document.getElementById("taskPriority").value = task.priority;
        document.getElementById("taskStatus").value = task.status;
        document.getElementById("taskDescription").value = task.description;
      } else {
        clearTaskForm();
        document.getElementById("taskFormTitle").textContent = "Новое задание";
      }

      form.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function clearTaskForm() {
      document.getElementById("editingTaskId").value = "";
      document.getElementById("taskTitle").value = "";
      document.getElementById("taskSubject").value = "";
      document.getElementById("taskDate").value = "";
      document.getElementById("taskPriority").value = "Средний";
      document.getElementById("taskStatus").value = "Новое";
      document.getElementById("taskDescription").value = "";
    }

    function hideTaskForm() {
      document.getElementById("taskForm").classList.remove("active");
      clearTaskForm();
    }

    function saveTask() {
      const editingId = document.getElementById("editingTaskId").value;
      const title = document.getElementById("taskTitle").value.trim();
      const subject = document.getElementById("taskSubject").value.trim();
      const date = document.getElementById("taskDate").value;
      const priority = document.getElementById("taskPriority").value;
      const status = document.getElementById("taskStatus").value;
      const description = document.getElementById("taskDescription").value.trim();

      if (!title || !subject || !date) {
        alert("Заполните название задания, дисциплину и срок выполнения.");
        return;
      }

      if (editingId) {
        tasks = tasks.map(task => {
          if (task.id !== editingId) return task;

          return {
            ...task,
            title,
            subject,
            date,
            priority,
            status,
            description: description || "Описание не указано"
          };
        });
      } else {
        tasks.push({
          id: createId(),
          title,
          subject,
          date,
          priority,
          status,
          description: description || "Описание не указано"
        });
      }

      saveData();
      hideTaskForm();
      renderAll();
    }

    function deleteTask(id) {
      if (!confirm("Удалить задание?")) return;

      tasks = tasks.filter(task => task.id !== id);
      saveData();
      renderAll();
    }

    function completeTask(id) {
      tasks = tasks.map(task => {
        if (task.id !== id) return task;

        return {
          ...task,
          status: "Выполнено"
        };
      });

      saveData();
      renderAll();
    }

    function renderTasks() {
      const list = document.getElementById("taskList");
      const search = document.getElementById("searchInput").value.trim().toLowerCase();
      const statusFilter = document.getElementById("statusFilter").value;
      const priorityFilter = document.getElementById("priorityFilter").value;
      const sortFilter = document.getElementById("sortFilter").value;

      let filtered = tasks.filter(task => {
        const displayStatus = getTaskDisplayStatus(task);
        const matchesSearch =
          task.title.toLowerCase().includes(search) ||
          task.subject.toLowerCase().includes(search);

        const matchesStatus =
          statusFilter === "all" || displayStatus === statusFilter;

        const matchesPriority =
          priorityFilter === "all" || task.priority === priorityFilter;

        return matchesSearch && matchesStatus && matchesPriority;
      });

      filtered.sort((a, b) => {
        if (sortFilter === "dateDesc") {
          return new Date(b.date) - new Date(a.date);
        }

        if (sortFilter === "priority") {
          return priorityWeight[b.priority] - priorityWeight[a.priority];
        }

        return new Date(a.date) - new Date(b.date);
      });

      if (filtered.length === 0) {
        list.innerHTML = `<div class="empty-state">Задания не найдены.</div>`;
        return;
      }

      list.innerHTML = filtered.map(task => {
        const displayStatus = getTaskDisplayStatus(task);

        return `
          <div class="task-card">
            <div class="task-info">
              <h3>${escapeHtml(task.title)}</h3>
              <p>${escapeHtml(task.subject)} • срок: ${formatDate(task.date)}</p>
              <p>Приоритет: <span class="${getPriorityClass(task.priority)}">${escapeHtml(task.priority)}</span></p>
              <p>${escapeHtml(task.description)}</p>
              <span class="status ${getStatusClass(displayStatus)}">${displayStatus}</span>
            </div>

            <div class="task-controls">
              ${
                task.status !== "Выполнено"
                  ? `<button class="btn btn-secondary btn-small" onclick="completeTask('${task.id}')">Выполнено</button>`
                  : ""
              }
              <button class="btn btn-secondary btn-small" onclick="showTaskForm('${task.id}')">Изменить</button>
              <button class="btn btn-danger btn-small" onclick="deleteTask('${task.id}')">Удалить</button>
            </div>
          </div>
        `;
      }).join("");
    }

    function renderHome() {
      const total = tasks.length;
      const done = tasks.filter(task => task.status === "Выполнено").length;
      const overdue = tasks.filter(task => isOverdue(task)).length;

      const nearest = tasks
        .filter(task => task.status !== "Выполнено")
        .sort((a, b) => new Date(a.date) - new Date(b.date))[0];

      document.getElementById("totalTasks").textContent = total;
      document.getElementById("doneTasks").textContent = done;
      document.getElementById("overdueTasks").textContent = overdue;
      document.getElementById("nearestDeadline").textContent = nearest
        ? formatDate(nearest.date)
        : "—";

      const homeList = document.getElementById("homeTaskList");

      const nearestTasks = tasks
        .filter(task => task.status !== "Выполнено")
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .slice(0, 4);

      if (nearestTasks.length === 0) {
        homeList.innerHTML = `<div class="empty-state">Ближайших задач нет.</div>`;
        return;
      }

      homeList.innerHTML = nearestTasks.map(task => {
        const displayStatus = getTaskDisplayStatus(task);

        return `
          <div class="task-card">
            <div class="task-info">
              <h3>${escapeHtml(task.title)}</h3>
              <p>${escapeHtml(task.subject)} • срок: ${formatDate(task.date)}</p>
              <span class="status ${getStatusClass(displayStatus)}">${displayStatus}</span>
            </div>
            <div class="task-controls">
              <button class="btn btn-secondary btn-small" onclick="showTaskForm('${task.id}')">Открыть</button>
            </div>
          </div>
        `;
      }).join("");
    }

    function showScheduleForm() {
      document.getElementById("scheduleForm").classList.add("active");
    }

    function hideScheduleForm() {
      document.getElementById("scheduleForm").classList.remove("active");
      document.getElementById("lessonSubject").value = "";
      document.getElementById("lessonTime").value = "";
      document.getElementById("lessonRoom").value = "";
      document.getElementById("lessonType").value = "Лекция";
      document.getElementById("lessonDay").value = "Понедельник";
    }

    function saveLesson() {
      const subject = document.getElementById("lessonSubject").value.trim();
      const day = document.getElementById("lessonDay").value;
      const time = document.getElementById("lessonTime").value.trim();
      const room = document.getElementById("lessonRoom").value.trim();
      const type = document.getElementById("lessonType").value;

      if (!subject || !time || !room) {
        alert("Заполните дисциплину, время и аудиторию.");
        return;
      }

      schedule.push({
        id: createId(),
        subject,
        day,
        time,
        room,
        type
      });

      saveData();
      hideScheduleForm();
      renderSchedule();
    }

    function deleteLesson(id) {
      if (!confirm("Удалить занятие из расписания?")) return;

      schedule = schedule.filter(item => item.id !== id);
      saveData();
      renderSchedule();
    }

    function renderSchedule() {
      const list = document.getElementById("scheduleList");
      const dayOrder = {
        "Понедельник": 1,
        "Вторник": 2,
        "Среда": 3,
        "Четверг": 4,
        "Пятница": 5,
        "Суббота": 6
      };

      const sorted = [...schedule].sort((a, b) => {
        if (dayOrder[a.day] !== dayOrder[b.day]) {
          return dayOrder[a.day] - dayOrder[b.day];
        }

        return a.time.localeCompare(b.time);
      });

      if (sorted.length === 0) {
        list.innerHTML = `<div class="empty-state">Расписание пока пустое.</div>`;
        return;
      }

      list.innerHTML = sorted.map(item => `
        <div class="schedule-card">
          <div class="schedule-info">
            <h3>${escapeHtml(item.subject)}</h3>
            <p>${escapeHtml(item.day)}, ${escapeHtml(item.time)}, аудитория ${escapeHtml(item.room)}</p>
            <span class="status status-new">${escapeHtml(item.type)}</span>
          </div>

          <div class="schedule-controls">
            <button class="btn btn-danger btn-small" onclick="deleteLesson('${item.id}')">Удалить</button>
          </div>
        </div>
      `).join("");
    }

    function renderCalendarWeekdays() {
      const weekdays = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
      document.getElementById("calendarWeekdays").innerHTML = weekdays
        .map(day => `<div class="weekday">${day}</div>`)
        .join("");
    }

    function renderCalendar() {
      renderCalendarWeekdays();

      const grid = document.getElementById("calendarGrid");
      const title = document.getElementById("calendarTitle");

      const year = currentCalendarDate.getFullYear();
      const month = currentCalendarDate.getMonth();

      const monthName = currentCalendarDate.toLocaleDateString("ru-RU", {
        month: "long",
        year: "numeric"
      });

      title.textContent = monthName[0].toUpperCase() + monthName.slice(1);

      const firstDay = new Date(year, month, 1);
      const lastDay = new Date(year, month + 1, 0);

      let firstWeekday = firstDay.getDay();
      firstWeekday = firstWeekday === 0 ? 7 : firstWeekday;

      const cells = [];

      for (let i = 1; i < firstWeekday; i++) {
        cells.push(`<div class="day empty"></div>`);
      }

      for (let day = 1; day <= lastDay.getDate(); day++) {
        const dateString = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

        const dayTasks = tasks.filter(task => task.date === dateString);

        const taskMarkup = dayTasks.map(task => `
          <div class="calendar-task ${task.status === "Выполнено" ? "done" : ""}">
            ${escapeHtml(task.title)}
          </div>
        `).join("");

        cells.push(`
          <div class="day">
            <div class="day-number">${day}</div>
            ${taskMarkup}
          </div>
        `);
      }

      grid.innerHTML = cells.join("");
    }

    function changeMonth(direction) {
      currentCalendarDate.setMonth(currentCalendarDate.getMonth() + direction);
      renderCalendar();
    }

    function renderProfile() {
      const total = tasks.length;
      const done = tasks.filter(task => task.status === "Выполнено").length;
      const overdue = tasks.filter(task => isOverdue(task)).length;
      const progress = total === 0 ? 0 : Math.round((done / total) * 100);

      document.getElementById("progressText").textContent = `Выполнено ${progress}% задач`;
      document.getElementById("progressFill").style.width = `${progress}%`;

      document.getElementById("profileStats").innerHTML = `
        Всего задач: ${total}<br>
        Выполнено: ${done}<br>
        Просрочено: ${overdue}<br>
        Занятий в расписании: ${schedule.length}
      `;
    }

    function resetData() {
      if (!confirm("Сбросить все данные приложения?")) return;

      localStorage.removeItem(STORAGE_TASKS);
      localStorage.removeItem(STORAGE_SCHEDULE);

      tasks = loadTasks();
      schedule = loadSchedule();

      saveData();
      renderAll();
    }

    function renderAll() {
      renderHome();
      renderTasks();
      renderSchedule();
      renderCalendar();
      renderProfile();
    }

    document.querySelectorAll(".nav button").forEach(button => {
      button.addEventListener("click", () => {
        openSection(button.dataset.section);
      });
    });

    document.getElementById("homeAddTaskBtn").addEventListener("click", () => showTaskForm());
    document.getElementById("showTaskFormBtn").addEventListener("click", () => showTaskForm());
    document.getElementById("saveTaskBtn").addEventListener("click", saveTask);
    document.getElementById("cancelTaskBtn").addEventListener("click", hideTaskForm);

    document.getElementById("showScheduleFormBtn").addEventListener("click", showScheduleForm);
    document.getElementById("saveLessonBtn").addEventListener("click", saveLesson);
    document.getElementById("cancelLessonBtn").addEventListener("click", hideScheduleForm);

    document.getElementById("searchInput").addEventListener("input", renderTasks);
    document.getElementById("statusFilter").addEventListener("change", renderTasks);
    document.getElementById("priorityFilter").addEventListener("change", renderTasks);
    document.getElementById("sortFilter").addEventListener("change", renderTasks);

    document.getElementById("prevMonthBtn").addEventListener("click", () => changeMonth(-1));
    document.getElementById("nextMonthBtn").addEventListener("click", () => changeMonth(1));

    document.getElementById("resetDataBtn").addEventListener("click", resetData);

    saveData();
    renderAll();