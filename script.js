'use strict';

// 既存のタスク保存データを引き継ぐ
const STORAGE_KEY = 'class-todo-items-v1';

const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const list = document.getElementById('todo-list');
const emptyMessage = document.getElementById('empty-message');

const progressPercent = document.getElementById('progress-percent');
const completedCount = document.getElementById('completed-count');
const taskTotal = document.getElementById('task-total');
const sphereLiquid = document.getElementById('sphere-liquid');
const progressSphere = document.getElementById('progress-sphere');
const oceanBackground = document.getElementById('ocean-background');

const colorButton = document.getElementById('color-change-button');
const waterTint = document.getElementById('water-tint');
const bubbleContainer = document.getElementById('ocean-bubbles');
const fishContainer = document.getElementById('fish-container');

let todos = loadTodos();
let previousPercentage = null;

// ---------- タスク保存 ----------
function loadTodos() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error('タスクの読み込みに失敗しました:', error);
    return [];
  }
}

function saveTodos() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  } catch (error) {
    console.error('タスクの保存に失敗しました:', error);
  }
}

// ---------- 泡 ----------
const NORMAL_BUBBLE_COUNT = 24;

function createNormalBubble() {
  const bubble = document.createElement('span');
  bubble.className = 'progress-bubble';

  const size = 5 + Math.random() * 11;
  const duration = 8 + Math.random() * 10;

  bubble.style.left = `${Math.random() * 100}%`;
  bubble.style.setProperty('--bubble-size', `${size}px`);
  bubble.style.setProperty('--bubble-duration', `${duration}s`);
  bubble.style.animationDelay = `${Math.random() * -duration}s`;

  bubbleContainer.appendChild(bubble);
}

function initializeBubbles() {
  bubbleContainer.replaceChildren();
  for (let i = 0; i < NORMAL_BUBBLE_COUNT; i++) {
    createNormalBubble();
  }
}

function createBonusBubbles(amount) {
  const count = Math.min(Math.max(amount * 2, 2), 18);

  for (let i = 0; i < count; i++) {
    const bubble = document.createElement('span');
    bubble.className = 'progress-bubble bonus-bubble';

    const size = 7 + Math.random() * 13;
    bubble.style.left = `${Math.random() * 100}%`;
    bubble.style.setProperty('--bubble-size', `${size}px`);
    bubble.style.setProperty('--bubble-duration', '3.8s');
    bubble.style.bottom = `${Math.random() * 12}%`;

    bubbleContainer.appendChild(bubble);
    window.setTimeout(() => bubble.remove(), 4000);
  }
}

// ---------- 進捗表示 ----------
function updateProgress() {
  const total = todos.length;
  const completed = todos.filter(todo => todo.completed).length;
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

  if (previousPercentage !== null && percentage > previousPercentage) {
    createBonusBubbles(percentage - previousPercentage);
  }
  previousPercentage = percentage;

  progressPercent.textContent = percentage;
  completedCount.textContent = `${completed} / ${total}`;
  taskTotal.textContent = total;
  sphereLiquid.style.height = `${percentage}%`;

  // タスク達成率に合わせて背景全体を明るくする
  const brightness = 0.72 + (percentage / 100) * 0.58;
  oceanBackground.style.setProperty('--progress-brightness', brightness);
  progressSphere.classList.toggle('fully-completed', total > 0 && completed === total);
}

function render() {
  list.replaceChildren();

  todos.forEach(todo => {
    const item = document.createElement('li');
    item.className = 'todo-item';
    if (todo.completed) item.classList.add('completed');

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = Boolean(todo.completed);
    checkbox.setAttribute('aria-label', `${todo.text}を完了にする`);
    checkbox.addEventListener('change', () => {
      todo.completed = checkbox.checked;
      saveTodos();
      render();
    });

    const text = document.createElement('span');
    text.className = 'todo-text';
    text.textContent = todo.text;

    const deleteButton = document.createElement('button');
    deleteButton.className = 'delete-button';
    deleteButton.type = 'button';
    deleteButton.textContent = '×';
    deleteButton.setAttribute('aria-label', `${todo.text}を削除`);
    deleteButton.addEventListener('click', () => {
      todos = todos.filter(target => target.id !== todo.id);
      saveTodos();
      render();
    });

    item.append(checkbox, text, deleteButton);
    list.appendChild(item);
  });

  emptyMessage.classList.toggle('hidden', todos.length > 0);
  updateProgress();
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const taskText = input.value.trim();
  if (!taskText) return;

  todos.push({
    id: (window.crypto && crypto.randomUUID)
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random()}`,
    text: taskText,
    completed: false
  });

  input.value = '';
  saveTodos();
  render();
  input.focus();
});

// ---------- 水の色変更 ----------
const waterColors = [
  { name: '初期カラー', color: null },
  { name: 'オーシャンブルー', color: '#008cff' },
  { name: 'ターコイズ', color: '#00d5c0' },
  { name: 'ディープパープル', color: '#673ab7' },
  { name: 'エメラルド', color: '#00a878' },
  { name: 'ミッドナイトブルー', color: '#193d9c' },
  { name: 'ローテーション', color: 'rotation' }
];

let currentColorIndex = 0;
let rotationTimer = null;
let rotationColorIndex = 1;

function stopColorRotation() {
  if (rotationTimer !== null) {
    window.clearInterval(rotationTimer);
    rotationTimer = null;
  }
}

function showWaterColor(color) {
  waterTint.style.backgroundColor = color || 'transparent';
}

function applyWaterColor(index) {
  stopColorRotation();

  const selected = waterColors[index];
  colorButton.textContent = `水の色：${selected.name}`;

  if (selected.color === 'rotation') {
    rotationColorIndex = 1;

    const changeColor = () => {
      showWaterColor(waterColors[rotationColorIndex].color);
      rotationColorIndex++;
      if (rotationColorIndex >= waterColors.length - 1) {
        rotationColorIndex = 1;
      }
    };

    changeColor();
    rotationTimer = window.setInterval(changeColor, 5000);
  } else {
    showWaterColor(selected.color);
  }
}

colorButton.addEventListener('click', () => {
  currentColorIndex = (currentColorIndex + 1) % waterColors.length;
  applyWaterColor(currentColorIndex);
});

// ---------- 不定期に魚を泳がせる ----------
const fishTypes = ['🐟', '🐠', '🐟', '🐡'];

function createFish() {
  const fish = document.createElement('span');
  fish.className = 'swimming-fish';
  fish.textContent = fishTypes[Math.floor(Math.random() * fishTypes.length)];

  const duration = 13 + Math.random() * 9;
  fish.style.top = `${12 + Math.random() * 72}%`;
  fish.style.setProperty('--fish-duration', `${duration}s`);
  fish.style.fontSize = `${27 + Math.random() * 22}px`;

  // 左右どちらから泳ぐかをランダムにする
  const fromLeft = Math.random() < 0.5;
  fish.classList.toggle('from-right', !fromLeft);
  fishContainer.appendChild(fish);

  window.setTimeout(() => fish.remove(), duration * 1000 + 200);
}

function scheduleNextFish() {
  const wait = 3500 + Math.random() * 9000;
  window.setTimeout(() => {
    createFish();
    scheduleNextFish();
  }, wait);
}

// ---------- 起動 ----------
initializeBubbles();
render();
scheduleNextFish();
