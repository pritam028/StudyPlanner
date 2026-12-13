
const subjects = [
  { name: "Java Programming", progress: 75, color: "#9c7aff" },
  { name: "Data Structures", progress: 60, color: "#57b5ff" },
  { name: "DBMS", progress: 85, color: "#ff83cb" },
  { name: "Mathematics", progress: 45, color: "#ffb66e" }
];

let tasks = JSON.parse(localStorage.getItem("studyTasks")) || [
  { id: 1, name: "Complete Java OOP concepts", subject: "Java", date: "2026-12-14", done: false },
  { id: 2, name: "Practice SQL queries", subject: "DBMS", date: "2026-12-15", done: true },
  { id: 3, name: "Revise Linked Lists", subject: "Data Structures", date: "2026-12-16", done: false }
];

const $ = id => document.getElementById(id);

function saveTasks() {
  localStorage.setItem("studyTasks", JSON.stringify(tasks));
}

function renderSubjects() {
  $("subjectCount").textContent = subjects.length;
  $("subjectList").innerHTML = subjects.map(subject => `
    <div class="subject-row">
      <div class="subject-top">
        <b>${subject.name}</b>
        <small>${subject.progress}%</small>
      </div>
      <div class="progress">
        <span style="width:${subject.progress}%;background:${subject.color}"></span>
      </div>
    </div>
  `).join("");
}

function renderTasks() {
  const completed = tasks.filter(task => task.done).length;
  $("completedCount").textContent = completed;
  $("pendingCount").textContent = tasks.length - completed;

  if (!tasks.length) {
    $("taskList").innerHTML = '<p class="empty">No tasks yet. Add your first study task!</p>';
    return;
  }

  $("taskList").innerHTML = tasks.map(task => `
    <div class="task-row ${task.done ? "task-done" : ""}">
      <div class="task-left">
        <input type="checkbox" ${task.done ? "checked" : ""}
          onchange="toggleTask(${task.id})">
        <div>
          <b>${escapeHTML(task.name)}</b>
          <small>${escapeHTML(task.subject)} · Due: ${task.date}</small>
        </div>
      </div>
      <button class="delete-btn" onclick="deleteTask(${task.id})">Delete</button>
    </div>
  `).join("");
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;",
    '"': "&quot;", "'": "&#39;"
  })[char]);
}

function toggleTask(id) {
  tasks = tasks.map(task =>
    task.id === id ? { ...task, done: !task.done } : task
  );
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter(task => task.id !== id);
  saveTasks();
  renderTasks();
}

let editingId = null;

function openModal() {
  editingId = null;
  $("taskForm").reset();
  $("modalTitle").textContent = "Add New Task";
  $("taskDate").value = new Date().toISOString().slice(0, 10);
  $("taskModal").classList.remove("hidden");
  $("taskName").focus();
}

function closeModal() {
  $("taskModal").classList.add("hidden");
}

$("addTask").addEventListener("click", openModal);
$("addTaskTop").addEventListener("click", openModal);
$("cancelModal").addEventListener("click", closeModal);

$("taskForm").addEventListener("submit", event => {
  event.preventDefault();

  const name = $("taskName").value.trim();
  const subject = $("taskSubject").value;
  const date = $("taskDate").value;

  if (!name || !date) return;

  tasks.push({
    id: Date.now(),
    name,
    subject,
    date,
    done: false
  });

  saveTasks();
  renderTasks();
  closeModal();
});

let seconds = 25 * 60;
let timerInterval = null;
let running = false;

function updateTimer() {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  $("timerDisplay").textContent =
    `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

$("startTimer").addEventListener("click", () => {
  if (running) {
    clearInterval(timerInterval);
    running = false;
    $("startTimer").textContent = "Resume";
    return;
  }

  running = true;
  $("startTimer").textContent = "Pause";

  timerInterval = setInterval(() => {
    seconds--;
    updateTimer();

    if (seconds <= 0) {
      clearInterval(timerInterval);
      running = false;
      $("startTimer").textContent = "Start";
      seconds = 25 * 60;
      updateTimer();
      alert("Great work! Focus session completed. Take a break!");
    }
  }, 1000);
});

$("resetTimer").addEventListener("click", () => {
  clearInterval(timerInterval);
  running = false;
  seconds = 25 * 60;
  updateTimer();
  $("startTimer").textContent = "Start";
});

$("todayDate").textContent = new Date().toLocaleDateString("en-IN", {
  weekday: "long", year: "numeric", month: "long", day: "numeric"
});

new Chart($("studyChart"), {
  type: "bar",
  data: {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    datasets: [{
      label: "Study Hours",
      data: [2, 3.5, 2.5, 4, 3, 5, 2],
      backgroundColor: "#9274ff",
      borderRadius: 7,
      barThickness: 17
    }]
  },
  options: {
    responsive: true,
    plugins: {
      legend: { display: false }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: "#8993ad" }
      },
      y: {
        beginAtZero: true,
        grid: { color: "#29334d" },
        ticks: { color: "#8993ad", stepSize: 1 }
      }
    }
  }
});

renderSubjects();
renderTasks();
updateTimer();
