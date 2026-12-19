const STORAGE_KEY = 'gramatica_b1_c2_aciertos_v1';
let TOPICS = [];
let currentLevel = 'ALL';
let searchTerm = '';
let solved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');

const topicsList = document.getElementById('topicsList');
const searchInput = document.getElementById('searchInput');
const scoreBadge = document.getElementById('scoreBadge');
const quizDialog = document.getElementById('quizDialog');

async function loadTopics() {
  topicsList.innerHTML = '<p>Cargando temario...</p>';
  try {
    const response = await fetch('./temario.json');
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    TOPICS = await response.json();
    updateScore();
    renderTopics();
  } catch (err) {
    topicsList.innerHTML =
      '<p>No se pudo cargar <code>temario.json</code>. Verifica que esté dentro de <code>www/</code>.</p>';
    console.error('Error cargando temario.json:', err);
  }
}

function updateScore() {
  const done = Object.values(solved).filter(Boolean).length;
  scoreBadge.textContent = `${done}/${TOPICS.length}`;
}

function renderTopics() {
  const filtered = TOPICS.filter((t) => {
    const matchLevel = currentLevel === 'ALL' || t.level === currentLevel;
    const q = searchTerm.trim().toLowerCase();
    const matchText =
      !q ||
      t.title.toLowerCase().includes(q) ||
      t.rule.toLowerCase().includes(q) ||
      t.examples.some((e) => e.toLowerCase().includes(q));
    return matchLevel && matchText;
  });

  if (filtered.length === 0) {
    topicsList.innerHTML = '<p>No hay temas que coincidan con tu búsqueda.</p>';
    return;
  }

  topicsList.innerHTML = filtered
    .map(
      (t) => `
      <article class="card">
        <div class="card-head">
          <h2>${t.title}</h2>
          <span class="level-tag">${t.level} ${solved[t.id] ? '✓' : ''}</span>
        </div>
        <p>${t.rule}</p>
        <ul class="examples">${t.examples.map((ex) => `<li>${ex}</li>`).join('')}</ul>
        <button class="practice-btn" data-id="${t.id}">Practicar</button>
      </article>
    `
    )
    .join('');

  topicsList.querySelectorAll('.practice-btn').forEach((btn) => {
    btn.addEventListener('click', () => openQuiz(btn.dataset.id));
  });
}

function openQuiz(topicId) {
  const topic = TOPICS.find((t) => t.id === topicId);
  if (!topic) return;

  const titleEl = document.getElementById('quizTitle');
  const promptEl = document.getElementById('quizPrompt');
  const optionsEl = document.getElementById('quizOptions');
  const feedbackEl = document.getElementById('quizFeedback');

  titleEl.textContent = `${topic.level} · ${topic.title}`;
  promptEl.textContent = topic.quiz.prompt;
  feedbackEl.textContent = '';
  optionsEl.innerHTML = '';

  topic.quiz.options.forEach((opt, idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = opt;
    b.addEventListener('click', () => {
      if (idx === topic.quiz.answer) {
        feedbackEl.textContent = 'Correcto.';
        solved[topic.id] = true;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(solved));
        updateScore();
        renderTopics();
      } else {
        feedbackEl.textContent = 'Revisa la regla e inténtalo de nuevo.';
      }
    });
    optionsEl.appendChild(b);
  });

  quizDialog.showModal();
}

document.getElementById('closeQuizBtn').addEventListener('click', () => quizDialog.close());

searchInput.addEventListener('input', (e) => {
  searchTerm = e.target.value;
  renderTopics();
});

document.querySelectorAll('#levelFilters button').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#levelFilters button').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currentLevel = btn.dataset.level;
    renderTopics();
  });
});

loadTopics();
