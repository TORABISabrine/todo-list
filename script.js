const form = document.querySelector('#task-form');
const input = document.querySelector('#task-input');
const taskList = document.querySelector('#task-list');
const emptyState = document.querySelector('#empty-state');
const remainingCount = document.querySelector('#remaining-count');
const totalCount = document.querySelector('#total-count');
const progressFill = document.querySelector('#progress-fill');
const progressNote = document.querySelector('#progress-note');
const clearCompleted = document.querySelector('#clear-completed');
const filterButtons = document.querySelectorAll('.filter');

let tasks = JSON.parse(localStorage.getItem('taskflow-tasks') || '[]');
let currentFilter = 'all';

document.querySelector('#today').textContent = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'long', day: 'numeric', month: 'long'
}).format(new Date());

function saveTasks() {
  localStorage.setItem('taskflow-tasks', JSON.stringify(tasks));
}

function renderTasks() {
  taskList.innerHTML = '';
  const visibleTasks = tasks.filter(task => {
    if (currentFilter === 'active') return !task.completed;
    if (currentFilter === 'completed') return task.completed;
    return true;
  });

  visibleTasks.forEach(task => {
    const item = document.createElement('li');
    item.className = `task-item${task.completed ? ' completed' : ''}`;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-check';
    checkbox.checked = task.completed;
    checkbox.setAttribute('aria-label', `Marquer "${task.text}" comme terminée`);
    checkbox.addEventListener('change', () => {
      task.completed = checkbox.checked;
      saveTasks();
      renderTasks();
    });

    const text = document.createElement('span');
    text.className = 'task-text';
    text.textContent = task.text;

    const deleteButton = document.createElement('button');
    deleteButton.className = 'delete-button';
    deleteButton.type = 'button';
    deleteButton.textContent = '×';
    deleteButton.setAttribute('aria-label', `Supprimer "${task.text}"`);
    deleteButton.addEventListener('click', () => {
      tasks = tasks.filter(entry => entry.id !== task.id);
      saveTasks();
      renderTasks();
    });

    item.append(checkbox, text, deleteButton);
    taskList.append(item);
  });

  const remaining = tasks.filter(task => !task.completed).length;
  const completed = tasks.length - remaining;
  remainingCount.textContent = remaining;
  totalCount.textContent = `${tasks.length} tâche${tasks.length > 1 ? 's' : ''}`;
  progressFill.style.width = tasks.length ? `${(completed / tasks.length) * 100}%` : '0%';
  progressNote.textContent = tasks.length ? `${completed}/${tasks.length} terminée${completed > 1 ? 's' : ''}` : 'Commençons !';
  emptyState.style.display = visibleTasks.length ? 'none' : 'block';
  taskList.style.display = visibleTasks.length ? 'grid' : 'none';
  clearCompleted.disabled = completed === 0;
  clearCompleted.style.opacity = completed === 0 ? '.45' : '1';
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  tasks.unshift({ id: `${Date.now()}-${Math.random()}`, text, completed: false });
  saveTasks();
  input.value = '';
  currentFilter = 'all';
  updateFilterButtons();
  renderTasks();
  input.focus();
});

function updateFilterButtons() {
  filterButtons.forEach(button => {
    button.classList.toggle('active', button.dataset.filter === currentFilter);
  });
}

filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    currentFilter = button.dataset.filter;
    updateFilterButtons();
    renderTasks();
  });
});

clearCompleted.addEventListener('click', () => {
  tasks = tasks.filter(task => !task.completed);
  saveTasks();
  renderTasks();
});

renderTasks();
