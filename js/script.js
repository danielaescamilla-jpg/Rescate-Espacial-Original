
const $ = (id) => document.getElementById(id);

const frame = $('gameFrame');
const notice = $('gameNotice');
const statusLine = $('connectionStatus');

let saving = false;

// ========================================
// NAVEGACIÓN
// ========================================

function showPage(name) {
  const selected = $('page-' + name);

  if (!selected) return;

  document.querySelectorAll('.page').forEach(page => {
    page.classList.remove('active-page');
  });

  selected.classList.add('active-page');

  document.querySelectorAll('.nav-link').forEach(button => {
    button.classList.toggle('active', button.dataset.page === name);
  });

  $('mainNav')?.classList.remove('open');
  $('menuToggle')?.setAttribute('aria-expanded', 'false');

  if (name === 'resultados') {
    refreshDashboard();
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Un solo controlador para botones actuales y futuros
document.addEventListener('click', event => {
  const pageButton = event.target.closest('[data-page]');
  const goButton = event.target.closest('[data-go]');

  if (pageButton) {
    event.preventDefault();
    showPage(pageButton.dataset.page);
    return;
  }

  if (goButton) {
    event.preventDefault();
    showPage(goButton.dataset.go);
  }
});

// ========================================
// MENÚ MÓVIL
// ========================================

$('menuToggle')?.addEventListener('click', () => {
  const nav = $('mainNav');
  const open = nav.classList.toggle('open');

  $('menuToggle').setAttribute('aria-expanded', String(open));
});

// ========================================
// TEMA CLARO Y OSCURO
// ========================================

$('themeToggle')?.addEventListener('click', () => {
  document.body.classList.toggle('light');

  $('themeToggle').textContent =
    document.body.classList.contains('light') ? '☾' : '☼';
});

// ========================================
// NIVELES
// ========================================

const levels = [
  {
    number: '01',
    name: 'PRIMER CONTACTO',
    difficulty: 'INICIAL',
    objective: 'Aprende a controlar tu nave y comienza la misión.'
  },
  {
    number: '02',
    name: 'CAMPO DE ASTEROIDES',
    difficulty: 'FÁCIL',
    objective: 'Avanza evitando los obstáculos espaciales.'
  },
  {
    number: '03',
    name: 'ZONA DE PELIGRO',
    difficulty: 'INTERMEDIO',
    objective: 'Continúa el rescate y consigue puntos.'
  },
  {
    number: '04',
    name: 'MISIÓN DE RESCATE',
    difficulty: 'AVANZADO',
    objective: 'Supera los obstáculos y completa el objetivo.'
  },
  {
    number: '05',
    name: 'BATALLA FINAL',
    difficulty: 'FINAL',
    objective: 'Enfrenta el último desafío y termina la misión.'
  }
];

const levelsGrid = $('levelsGrid');

if (levelsGrid) {
  levelsGrid.innerHTML = levels.map(level => `
    <article class="level-card">
      <div class="level-top">
        <span class="level-number">MISIÓN ${level.number}</span>
        <span class="difficulty">${level.difficulty}</span>
      </div>
      <h3>${level.name}</h3>
      <p>${level.objective}</p>
      <div class="level-objective">
        <b>OBJETIVO</b>
        ${level.objective}
      </div>
      <button type="button" class="btn btn-ghost btn-small" data-go="juego">
        IR A JUGAR ↗
      </button>
    </article>
  `).join('');
}

// ========================================
// API Y BASE DE DATOS
// ========================================

async function api(path, options) {
  const response = await fetch(path, options);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `Error HTTP ${response.status}`);
  }

  return data;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));
}

function setStatus(message, ok) {
  if (!statusLine) return;

  statusLine.textContent = message;
  statusLine.className = `status ${ok ? 'ok' : 'error'}`;
}

async function checkApi() {
  try {
    const health = await api('/api/health');

    setStatus(
      `API ${health.status} · Base de datos ${health.database}`,
      true
    );
  } catch (error) {
    setStatus(`No se pudo conectar con la API: ${error.message}`, false);
  }
}

// ========================================
// RESULTADOS Y ESTADÍSTICAS
// ========================================

async function refreshDashboard() {
  try {
    const [stats, ranking, history] = await Promise.all([
      api('/api/stats'),
      api('/api/leaderboard'),
      api('/api/history?limit=15')
    ]);

    $('statGames').textContent = stats.partidas ?? 0;
    $('statWins').textContent = stats.victorias ?? 0;
    $('statRecord').textContent = stats.record ?? 0;

    $('leaderboard').innerHTML = ranking.length
      ? ranking.map(r =>
          `<li><b>${escapeHtml(r.jugador)}</b> — ${r.puntos} pts · nivel ${r.nivel}</li>`
        ).join('')
      : '<li>Aún no hay partidas registradas.</li>';

    $('history').innerHTML = history.length
      ? history.map(r => `
          <tr>
            <td>${escapeHtml(r.jugador)}</td>
            <td>${r.puntos}</td>
            <td>${r.nivel}</td>
            <td>${escapeHtml(r.resultado)}</td>
            <td>${escapeHtml(r.creada_en)}</td>
          </tr>
        `).join('')
      : '<tr><td colspan="5">Todavía no hay registros.</td></tr>';

  } catch (error) {
    setStatus(error.message, false);
  }
}

// ========================================
// CARGA DEL VIDEOJUEGO
// ========================================

if (frame) {
  frame.addEventListener('load', () => {
    frame.hidden = false;
    if (notice) notice.hidden = true;
  });

  frame.addEventListener('error', () => {
    frame.hidden = true;
    if (notice) {
      notice.hidden = false;
      notice.textContent = 'No se pudo cargar el videojuego.';
    }
  });
}

// ========================================
// RECIBIR RESULTADOS DESDE SCRATCH
// ========================================

window.addEventListener('message', async event => {
  if (!frame || event.source !== frame.contentWindow) return;

  const data = event.data;

  if (!data || data.type !== 'RESCATE_SPACIAL_RESULT' || saving) {
    return;
  }

  const jugador = $('playerName')?.value.trim();

  if (!jugador) {
    setStatus('Escribe tu nombre o alias antes de jugar.', false);
    showPage('juego');
    $('playerName')?.focus();
    return;
  }

  const payload = {
    jugador,
    puntos: Number(data.score),
    nivel: Number(data.level),
    duracion_segundos: Number(data.durationSeconds || 0),
    resultado: data.result
  };

  if (
    !Number.isSafeInteger(payload.puntos) ||
    payload.puntos < 0 ||
    !Number.isInteger(payload.nivel) ||
    payload.nivel < 1 ||
    payload.nivel > 5 ||
    !['Victoria', 'Derrota'].includes(payload.resultado)
  ) {
    setStatus('El juego envió datos inválidos.', false);
    return;
  }

  saving = true;

  try {
    await api('/api/partidas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    setStatus('¡Partida guardada correctamente!', true);
    await refreshDashboard();

  } catch (error) {
    setStatus(`No se pudo guardar: ${error.message}`, false);

  } finally {
    saving = false;
  }
});

// ========================================
// INICIAR PÁGINA
// ========================================

showPage('inicio');
checkApi();
refreshDashboard();