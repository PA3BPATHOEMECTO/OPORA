(() => {
  const STORAGE_KEY = 'opora_state_v2';
  let memoryFallbackStorage = null;

  const MONTHS_GEN = [
    'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
    'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'
  ];

  const MONTHS_NOM = [
    'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
    'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
  ];

  const WEEKDAYS_FULL = [
    'Воскресенье', 'Понедельник', 'Вторник', 'Среда',
    'Четверг', 'Пятница', 'Суббота'
  ];

  function toDateKey(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function parseDateKey(key) {
    const [y, m, d] = key.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function formatHumanDate(key) {
    const d = parseDateKey(key);
    return `${d.getDate()} ${MONTHS_GEN[d.getMonth()]} ${d.getFullYear()}`;
  }

  function formatShortDate(key) {
    const d = parseDateKey(key);
    return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}`;
  }

  function formatFullDateWithWeekday(key) {
    const d = parseDateKey(key);
    return `${WEEKDAYS_FULL[d.getDay()]}, ${d.getDate()} ${MONTHS_GEN[d.getMonth()]} ${d.getFullYear()}`;
  }

  function nowTimeHM() {
    const n = new Date();
    return `${String(n.getHours()).padStart(2, '0')}:${String(n.getMinutes()).padStart(2, '0')}`;
  }

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function buildInitialDemoState() {
    const today = toDateKey(new Date());
    const tomorrowDate = new Date();
    tomorrowDate.setDate(tomorrowDate.getDate() + 1);
    const tomorrow = toDateKey(tomorrowDate);

    // Небольшая история самочувствия за последние 5 дней для наглядности графика
    const checkins = {};
    const sampleMem = [3, 4, 3, 4, 4];
    const sampleEng = [3, 3, 4, 4, 4];
    for (let i = 4; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      checkins[toDateKey(d)] = {
        memory: sampleMem[4 - i],
        energy: sampleEng[4 - i]
      };
    }

    return {
      theme: 'light',
      days: {
        [today]: {
          intention: 'Спокойный ритм без спешки. Делать по одному шагу и сразу отмечать.',
          notes: 'Важно: не держать дела в голове — всё сразу записывать в верхнюю строку.',
          tasks: [
            {
              id: uid(),
              time: '08:30',
              category: 'Здоровье',
              title: 'Стакан воды и утренний приём препаратов',
              note: 'Органайзер лежит на кухне справа от фильтра',
              repeat: 'daily',
              done: true,
              doneAt: '08:35'
            },
            {
              id: uid(),
              time: '09:30',
              category: 'Быт',
              title: 'Лёгкий завтрак и проветривание комнаты',
              note: '',
              repeat: 'none',
              done: true,
              doneAt: '09:42'
            },
            {
              id: uid(),
              time: '12:00',
              category: 'Дела',
              title: 'Разобрать важные сообщения и оплатить связь',
              note: 'Не отвлекаться на лишние вкладки, идти строго по списку',
              repeat: 'none',
              done: false,
              doneAt: null
            },
            {
              id: uid(),
              time: '16:30',
              category: 'Отдых',
              title: 'Спокойная прогулка 30 минут без телефона',
              note: 'Ключи и телефон положить в правый карман куртки',
              repeat: 'none',
              done: false,
              doneAt: null
            },
            {
              id: uid(),
              time: '21:00',
              category: 'Здоровье',
              title: 'Вечерний приём препаратов и подготовка ко сну',
              note: 'Поставить будильник на утро и убрать экран подальше от кровати',
              repeat: 'daily',
              done: false,
              doneAt: null
            }
          ]
        }
      },
      recurringRules: [
        {
          id: 'rec-1',
          time: '08:30',
          category: 'Здоровье',
          title: 'Стакан воды и утренний приём препаратов',
          note: 'Органайзер лежит на кухне справа от фильтра',
          repeat: 'daily'
        },
        {
          id: 'rec-2',
          time: '21:00',
          category: 'Здоровье',
          title: 'Вечерний приём препаратов и подготовка ко сну',
          note: 'Поставить будильник на утро и убрать экран подальше от кровати',
          repeat: 'daily'
        }
      ],
      rituals: [
        { id: 'r1', title: 'Утренние препараты приняты', hint: 'Проверить ячейку сегодняшнего дня' },
        { id: 'r2', title: 'Входная дверь закрыта на замок', hint: 'Проверить ручку перед выходом или сном' },
        { id: 'r3', title: 'Плита, вода и техника выключены', hint: 'Спокойный визуальный осмотр кухни' },
        { id: 'r4', title: 'Вечерние препараты приняты', hint: 'Отметить сразу после приёма' }
      ],
      ritualLogs: {
        [today]: {
          r1: '08:35'
        }
      },
      checkins,
      inbox: [
        { id: uid(), text: 'Купить батарейки для тонометра', time: '09:10' }
      ],
      calendarEvents: [
        {
          id: uid(),
          date: tomorrow,
          time: '11:00',
          title: 'Плановый визит к врачу',
          desc: 'Взять паспорт, полис, выписку и блокнот с вопросами'
        }
      ],
      memoryCards: [
        {
          id: uid(),
          tag: 'Вещи и дом',
          pinned: true,
          title: 'Где лежат документы и запасные ключи',
          body: 'Паспорт, полис и медицинская папка — верхняя полка шкафа в прихожей (серая папка).
Запасной комплект ключей — в ящике комода слева.',
          updatedAt: formatHumanDate(today)
        },
        {
          id: uid(),
          tag: 'Важные правила',
          pinned: true,
          title: 'Если забыл, зачем открыл телефон или вошёл в комнату',
          body: '1. Остановиться на 5 секунд и спокойно выдохнуть.
2. Открыть вкладку «Сегодня» и посмотреть карточку «Сейчас по плану».
3. Не ругать себя — система помнит за вас.',
          updatedAt: formatHumanDate(today)
        },
        {
          id: uid(),
          tag: 'Здоровье и схемы',
          pinned: false,
          title: 'Правило отметки важных действий',
          body: 'Любое важное бытовое действие (препараты, дверь, плита) отмечать в блоке «Контроль действий» в ту же секунду. Если стоит время — значит действие точно выполнено.',
          updatedAt: formatHumanDate(today)
        }
      ],
      templates: [
        {
          id: 'tpl-default-1',
          name: 'Спокойный базовый день',
          tasks: [
            { time: '08:30', category: 'Здоровье', title: 'Вода и утренний приём препаратов', note: '' },
            { time: '09:30', category: 'Быт', title: 'Завтрак и приведение пространства в порядок', note: '' },
            { time: '13:00', category: 'Дела', title: 'Одна главная задача дня (не более 45 минут)', note: '' },
            { time: '17:00', category: 'Отдых', title: 'Прогулка или тихий отдых без экранов', note: '' },
            { time: '21:00', category: 'Здоровье', title: 'Вечерний приём препаратов и подготовка ко сну', note: '' }
          ]
        }
      ]
    };
  }

  let state = loadState();
  let activeView = 'today';
  let selectedDateKey = toDateKey(new Date());
  let calendarCursor = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  let taskFilter = 'all';
  let categoryFilter = 'all';
  let memorySearchQuery = '';
  let lastSnapshotForUndo = null;
  let breathInterval = null;

  // Переменные таймера фокуса
  let focusTargetTaskId = null;
  let focusDurationSec = 20 * 60;
  let focusRemainingSec = 20 * 60;
  let focusRunning = false;
  let focusInterval = null;

  function loadState() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY) || memoryFallbackStorage;
      if (!raw) return buildInitialDemoState();
      const parsed = JSON.parse(raw);
      return { ...buildInitialDemoState(), ...parsed };
    } catch (e) {
      return buildInitialDemoState();
    }
  }

  function saveState(recordUndo = false) {
    if (recordUndo) {
      lastSnapshotForUndo = JSON.stringify(state);
    }
    const serialized = JSON.stringify(state);
    memoryFallbackStorage = serialized;
    try {
      window.localStorage.setItem(STORAGE_KEY, serialized);
    } catch (e) {
      // В режиме строгой приватности данные продолжают работать в оперативной памяти
    }
  }

  function ensureDayRecord(dateKey) {
    if (!state.days[dateKey]) {
      state.days[dateKey] = {
        intention: '',
        notes: '',
        tasks: []
      };
    }
    // Автоматически подставляем повторяющиеся задачи, если их ещё нет в этом дне
    const dObj = parseDateKey(dateKey);
    const dayOfWeek = dObj.getDay(); // 0 = Вс, 6 = Сб
    const isWeekday = dayOfWeek >= 1 && dayOfWeek <= 5;

    (state.recurringRules || []).forEach((rule) => {
      if (rule.repeat === 'weekdays' && !isWeekday) return;
      const alreadyExists = state.days[dateKey].tasks.some((t) => t.ruleId === rule.id || (t.title === rule.title && t.time === rule.time));
      if (!alreadyExists) {
        state.days[dateKey].tasks.push({
          id: uid(),
          ruleId: rule.id,
          time: rule.time || '',
          category: rule.category || 'Дела',
          title: rule.title,
          note: rule.note || '',
          repeat: rule.repeat,
          done: false,
          doneAt: null
        });
      }
    });

    return state.days[dateKey];
  }

  // Тосты с кнопкой отмены
  const toastContainer = document.getElementById('toast-container');
  function showToast(message, allowUndo = false) {
    if (!toastContainer) return;
    const el = document.createElement('div');
    el.className = 'toast';
    const span = document.createElement('span');
    span.textContent = message;
    el.appendChild(span);

    if (allowUndo && lastSnapshotForUndo) {
      const snapshot = lastSnapshotForUndo;
      const undoBtn = document.createElement('button');
      undoBtn.type = 'button';
      undoBtn.className = 'toast-undo';
      undoBtn.textContent = 'Отменить';
      undoBtn.addEventListener('click', () => {
        state = JSON.parse(snapshot);
        saveState(false);
        renderAll();
        el.remove();
        showToast('Действие отменено');
      });
      el.appendChild(undoBtn);
    }

    toastContainer.appendChild(el);
    setTimeout(() => {
      if (el.parentNode) el.remove();
    }, allowUndo ? 5500 : 3200);
  }

  // Тема оформления
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const metaTheme = document.getElementById('meta-theme-color');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#111110' : '#F4F2ED');
    }
  }

  // Живые часы, шкала суток и якорь текущего момента
  function updateClockAndAnchor() {
    const now = new Date();
    const todayKey = toDateKey(now);
    const h = now.getHours();
    const m = now.getMinutes();
    const s = now.getSeconds();

    const clockEl = document.getElementById('live-clock');
    if (clockEl) {
      clockEl.textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }

    const dateEl = document.getElementById('live-date');
    if (dateEl) {
      dateEl.textContent = formatFullDateWithWeekday(todayKey);
    }

    let phase = 'День';
    if (h >= 5 && h < 12) phase = 'Утро';
    else if (h >= 12 && h < 18) phase = 'День';
    else if (h >= 18 && h < 23) phase = 'Вечер';
    else phase = 'Ночь';

    const phaseEl = document.getElementById('day-phase');
    if (phaseEl) phaseEl.textContent = phase;

    // Прогресс активного дня (с 06:00 до 23:00)
    const nowMinutes = h * 60 + m;
    const startMin = 6 * 60;
    const endMin = 23 * 60;
    const dayPct = Math.max(0, Math.min(100, Math.round(((nowMinutes - startMin) / (endMin - startMin)) * 100)));
    const arcFill = document.getElementById('day-arc-fill');
    const arcPctEl = document.getElementById('day-arc-pct');
    if (arcFill) arcFill.style.width = `${dayPct}%`;
    if (arcPctEl) arcPctEl.textContent = `День: ${dayPct}%`;

    // Расчёт "Сейчас по плану" и "Далее"
    const todayRec = ensureDayRecord(todayKey);
    const pendingTimed = todayRec.tasks
      .filter((t) => !t.done)
      .sort((a, b) => (a.time || '99:99').localeCompare(b.time || '99:99'));

    let currentTask = null;
    let nextTask = null;

    for (const t of pendingTimed) {
      if (!t.time) {
        if (!currentTask) currentTask = t;
        else if (!nextTask) nextTask = t;
        continue;
      }
      const [th, tm] = t.time.split(':').map(Number);
      const tMin = th * 60 + tm;
      if (tMin <= nowMinutes + 20) {
        currentTask = t;
      } else if (!nextTask) {
        nextTask = t;
      }
    }

    if (!currentTask && pendingTimed.length > 0) {
      currentTask = pendingTimed[0];
      nextTask = pendingTimed[1] || null;
    }

    focusTargetTaskId = currentTask ? currentTask.id : null;

    const currentEl = document.getElementById('anchor-current-task');
    const nextEl = document.getElementById('anchor-next-task');
    const calmNextEl = document.getElementById('calm-next-step');

    if (currentEl) {
      if (currentTask) {
        const prefix = currentTask.time ? `${currentTask.time} — ` : '';
        currentEl.textContent = prefix + currentTask.title;
        if (calmNextEl) calmNextEl.textContent = `Ближайший шаг: ${prefix}${currentTask.title}`;
      } else {
        currentEl.textContent = todayRec.tasks.length > 0 ? 'Все задачи на сегодня выполнены' : 'Свободное время по графику';
        if (calmNextEl) calmNextEl.textContent = 'На сегодня обязательных пунктов больше нет. Можно спокойно отдыхать.';
      }
    }

    if (nextEl) {
      if (nextTask) {
        const prefix = nextTask.time ? `${nextTask.time} — ` : '';
        nextEl.textContent = prefix + nextTask.title;
      } else {
        nextEl.textContent = 'Нет следующих пунктов';
      }
    }
  }

  // Навигация вкладок со скользящей капсулой
  function updateSwitcherPill() {
    const activeBtn = document.querySelector(`.switch-btn[data-view="${activeView}"]`);
    const switcherPill = document.getElementById('switcher-pill');
    if (!activeBtn || !switcherPill) return;
    switcherPill.style.width = `${activeBtn.offsetWidth}px`;
    switcherPill.style.transform = `translateX(${activeBtn.offsetLeft - 4}px)`;
  }

  function switchView(viewName) {
    activeView = viewName;
    document.querySelectorAll('.switch-btn').forEach((btn) => {
      const isMatch = btn.dataset.view === viewName;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-selected', String(isMatch));
    });
    document.querySelectorAll('.view-panel').forEach((panel) => {
      panel.hidden = panel.id !== `view-${viewName}`;
    });
    updateSwitcherPill();
    if (viewName === 'calendar') renderCalendar();
    if (viewName === 'memory') renderMemoryCards();
    if (viewName === 'insights') renderInsights();
  }

  // Шкалы самочувствия (Ясность памяти и Энергия)
  function renderCheckinDots() {
    const dayCheckin = (state.checkins && state.checkins[selectedDateKey]) || {};
    document.querySelectorAll('.scale-dot').forEach((btn) => {
      const metric = btn.dataset.metric;
      const val = Number(btn.dataset.val);
      btn.classList.toggle('active', dayCheckin[metric] === val);
    });
  }

  // Быстрая фиксация мысли
  function renderInbox() {
    const captureList = document.getElementById('capture-inbox-list');
    if (!captureList) return;
    captureList.innerHTML = '';
    state.inbox.forEach((item) => {
      const chip = document.createElement('div');
      chip.className = 'inbox-chip';

      const timeSpan = document.createElement('span');
      timeSpan.className = 'inbox-chip-time';
      timeSpan.textContent = item.time;

      const textSpan = document.createElement('span');
      textSpan.textContent = item.text;

      const toPlanBtn = document.createElement('button');
      toPlanBtn.className = 'inbox-chip-btn';
      toPlanBtn.type = 'button';
      toPlanBtn.textContent = 'В план';
      toPlanBtn.addEventListener('click', () => {
        saveState(true);
        const rec = ensureDayRecord(selectedDateKey);
        rec.tasks.push({
          id: uid(),
          time: '',
          category: 'Дела',
          title: item.text,
          note: `Из быстрой фиксации (${item.time})`,
          repeat: 'none',
          done: false,
          doneAt: null
        });
        state.inbox = state.inbox.filter((x) => x.id !== item.id);
        saveState(false);
        renderAll();
        showToast('Добавлено в распорядок дня', true);
      });

      const delBtn = document.createElement('button');
      delBtn.className = 'inbox-chip-del';
      delBtn.type = 'button';
      delBtn.setAttribute('aria-label', 'Удалить');
      delBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>';
      delBtn.addEventListener('click', () => {
        saveState(true);
        state.inbox = state.inbox.filter((x) => x.id !== item.id);
        saveState(false);
        renderInbox();
        showToast('Запись удалена', true);
      });

      chip.append(timeSpan, textSpan, toPlanBtn, delBtn);
      captureList.appendChild(chip);
    });
  }

  // Подсчёт серии дней с выполненными задачами
  function calculateStreak() {
    let streak = 0;
    const d = new Date();
    for (let i = 0; i < 60; i++) {
      const k = toDateKey(d);
      const rec = state.days[k];
      if (rec && rec.tasks && rec.tasks.some((t) => t.done)) {
        streak++;
        d.setDate(d.getDate() - 1);
      } else if (i === 0) {
        d.setDate(d.getDate() - 1);
      } else {
        break;
      }
    }
    return Math.max(streak, 1);
  }

  // Рендер распорядка дня и прогресса
  function renderSchedule() {
    const todayKey = toDateKey(new Date());
    const isToday = selectedDateKey === todayKey;
    const heading = document.getElementById('selected-day-heading');
    const subheading = document.getElementById('selected-day-subheading');
    const returnBtn = document.getElementById('btn-return-today');

    if (heading && subheading && returnBtn) {
      if (isToday) {
        heading.textContent = 'Распорядок на сегодня';
        subheading.textContent = 'Чёткий план действий с фиксацией точного времени выполнения';
        returnBtn.classList.add('hidden');
      } else {
        heading.textContent = `Распорядок: ${formatHumanDate(selectedDateKey)}`;
        subheading.textContent = WEEKDAYS_FULL[parseDateKey(selectedDateKey).getDay()];
        returnBtn.classList.remove('hidden');
      }
    }

    const rec = ensureDayRecord(selectedDateKey);
    const intentionInput = document.getElementById('day-intention-input');
    const notesTextarea = document.getElementById('day-notes-textarea');
    if (intentionInput) intentionInput.value = rec.intention || '';
    if (notesTextarea) notesTextarea.value = rec.notes || '';

    renderCheckinDots();

    // Кольцо прогресса
    const total = rec.tasks.length;
    const doneCount = rec.tasks.filter((t) => t.done).length;
    const pct = total === 0 ? 0 : Math.round((doneCount / total) * 100);
    const circumference = 169.65;
    const offset = circumference - (pct / 100) * circumference;

    const ringFill = document.getElementById('progress-ring-fill');
    const ringText = document.getElementById('progress-percent');
    const countText = document.getElementById('progress-count');
    const streakBadge = document.getElementById('streak-badge');

    if (ringFill) ringFill.style.strokeDashoffset = String(offset);
    if (ringText) ringText.textContent = `${pct}%`;
    if (countText) countText.textContent = `${doneCount} из ${total}`;
    if (streakBadge) streakBadge.textContent = `Ритм: ${calculateStreak()} дн.`;

    // Мини-сводка контроля действий
    const logsForDay = state.ritualLogs[selectedDateKey] || {};
    const confirmedRituals = state.rituals.filter((r) => Boolean(logsForDay[r.id])).length;
    const ritualsMini = document.getElementById('rituals-summary-mini');
    if (ritualsMini) ritualsMini.textContent = `Контроль: ${confirmedRituals} из ${state.rituals.length}`;

    // Сортировка и фильтрация
    const sorted = [...rec.tasks].sort((a, b) => (a.time || '99:99').localeCompare(b.time || '99:99'));
    const filtered = sorted.filter((t) => {
      if (taskFilter === 'pending' && t.done) return false;
      if (taskFilter === 'done' && !t.done) return false;
      if (categoryFilter !== 'all' && (t.category || 'Дела') !== categoryFilter) return false;
      return true;
    });

    const listEl = document.getElementById('schedule-list');
    if (!listEl) return;
    listEl.innerHTML = '';

    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.innerHTML = `
        <p>${total === 0 ? 'На этот день пока нет записей' : 'В выбранном фильтре пунктов нет'}</p>
        <span>Нажмите «Добавить пункт» или примените готовый шаблон дня</span>
      `;
      listEl.appendChild(empty);
      updateClockAndAnchor();
      return;
    }

    filtered.forEach((task, index) => {
      const card = document.createElement('div');
      card.className = `task-card${task.done ? ' is-done' : ''}`;
      card.style.animationDelay = `${Math.min(index * 45, 320)}ms`;

      const checkBtn = document.createElement('button');
      checkBtn.className = 'check-trigger';
      checkBtn.type = 'button';
      checkBtn.setAttribute('aria-label', task.done ? 'Снять отметку' : 'Отметить выполненным');
      checkBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
      checkBtn.addEventListener('click', () => {
        saveState(true);
        task.done = !task.done;
        task.doneAt = task.done ? nowTimeHM() : null;
        saveState(false);
        renderSchedule();
        if (task.done) {
          showToast(`Выполнено в ${task.doneAt}`, true);
        }
      });

      const content = document.createElement('div');
      content.className = 'task-content';

      const metaTop = document.createElement('div');
      metaTop.className = 'task-meta-top';

      if (task.time) {
        const timeBadge = document.createElement('span');
        timeBadge.className = 'task-time-badge';
        timeBadge.textContent = task.time;
        metaTop.appendChild(timeBadge);
      }

      const catBadge = document.createElement('span');
      catBadge.className = 'task-cat-badge';
      catBadge.textContent = task.category || 'Дела';
      metaTop.appendChild(catBadge);

      if (task.repeat && task.repeat !== 'none') {
        const repBadge = document.createElement('span');
        repBadge.className = 'task-repeat-badge';
        repBadge.textContent = task.repeat === 'daily' ? 'Ежедневно' : 'Будни';
        metaTop.appendChild(repBadge);
      }

      if (task.done && task.doneAt) {
        const doneStamp = document.createElement('span');
        doneStamp.className = 'task-done-stamp';
        doneStamp.textContent = `Выполнено в ${task.doneAt}`;
        metaTop.appendChild(doneStamp);
      }

      const titleEl = document.createElement('div');
      titleEl.className = 'task-title-text';
      titleEl.textContent = task.title;

      content.append(metaTop, titleEl);

      if (task.note) {
        const noteEl = document.createElement('div');
        noteEl.className = 'task-note-text';
        noteEl.textContent = task.note;
        content.appendChild(noteEl);
      }

      const actions = document.createElement('div');
      actions.className = 'task-row-actions';

      const focusBtn = document.createElement('button');
      focusBtn.className = 'mini-icon-btn';
      focusBtn.type = 'button';
      focusBtn.title = 'Запустить таймер фокуса';
      focusBtn.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>';
      focusBtn.addEventListener('click', () => openFocusModal(task));

      const editBtn = document.createElement('button');
      editBtn.className = 'mini-icon-btn';
      editBtn.type = 'button';
      editBtn.title = 'Изменить';
      editBtn.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>';
      editBtn.addEventListener('click', () => openTaskModal(task));

      const delBtn = document.createElement('button');
      delBtn.className = 'mini-icon-btn del';
      delBtn.type = 'button';
      delBtn.title = 'Удалить';
      delBtn.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>';
      delBtn.addEventListener('click', () => {
        saveState(true);
        rec.tasks = rec.tasks.filter((t) => t.id !== task.id);
        if (task.ruleId) {
          state.recurringRules = (state.recurringRules || []).filter((r) => r.id !== task.ruleId);
        }
        saveState(false);
        renderSchedule();
        showToast('Пункт удалён', true);
      });

      actions.append(focusBtn, editBtn, delBtn);
      card.append(checkBtn, content, actions);
      listEl.appendChild(card);
    });

    updateClockAndAnchor();
  }

  // Контроль действий (ежедневные ритуалы с точным временем)
  function renderRituals() {
    const list = document.getElementById('rituals-list');
    if (!list) return;
    list.innerHTML = '';
    const logsForDay = state.ritualLogs[selectedDateKey] || {};

    state.rituals.forEach((ritual) => {
      const stamp = logsForDay[ritual.id];
      const isConfirmed = Boolean(stamp);

      const item = document.createElement('div');
      item.className = `ritual-item${isConfirmed ? ' confirmed' : ''}`;
      item.setAttribute('role', 'button');
      item.setAttribute('tabindex', '0');

      const left = document.createElement('div');
      left.className = 'ritual-left';

      const shield = document.createElement('div');
      shield.className = 'ritual-shield';
      shield.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';

      const info = document.createElement('div');
      info.className = 'ritual-info';

      const name = document.createElement('div');
      name.className = 'ritual-name';
      name.textContent = ritual.title;
      info.appendChild(name);

      if (ritual.hint) {
        const hint = document.createElement('div');
        hint.className = 'ritual-hint';
        hint.textContent = ritual.hint;
        info.appendChild(hint);
      }

      left.append(shield, info);

      const rightWrap = document.createElement('div');
      rightWrap.style.display = 'flex';
      rightWrap.style.alignItems = 'center';
      rightWrap.style.gap = '6px';

      const stampEl = document.createElement('span');
      stampEl.className = 'ritual-stamp';
      stampEl.textContent = isConfirmed ? `В ${stamp}` : 'Не отмечено';

      const delBtn = document.createElement('button');
      delBtn.className = 'mini-icon-btn del';
      delBtn.type = 'button';
      delBtn.title = 'Удалить пункт контроля';
      delBtn.innerHTML = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>';
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        saveState(true);
        state.rituals = state.rituals.filter((r) => r.id !== ritual.id);
        saveState(false);
        renderRituals();
        renderSchedule();
        showToast('Пункт контроля удалён', true);
      });

      rightWrap.append(stampEl, delBtn);
      item.append(left, rightWrap);

      const toggleAction = () => {
        saveState(true);
        if (!state.ritualLogs[selectedDateKey]) state.ritualLogs[selectedDateKey] = {};
        if (state.ritualLogs[selectedDateKey][ritual.id]) {
          delete state.ritualLogs[selectedDateKey][ritual.id];
          saveState(false);
          renderRituals();
          renderSchedule();
          showToast('Отметка снята', true);
        } else {
          const t = nowTimeHM();
          state.ritualLogs[selectedDateKey][ritual.id] = t;
          saveState(false);
          renderRituals();
          renderSchedule();
          showToast(`Подтверждено в ${t}`, true);
        }
      };

      item.addEventListener('click', toggleAction);
      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleAction();
        }
      });

      list.appendChild(item);
    });
  }

  // КАЛЕНДАРЬ
  function renderCalendar() {
    const year = calendarCursor.getFullYear();
    const month = calendarCursor.getMonth();
    const titleEl = document.getElementById('calendar-month-title');
    if (titleEl) titleEl.textContent = `${MONTHS_NOM[month]} ${year}`;

    const grid = document.getElementById('calendar-days-grid');
    if (!grid) return;
    grid.innerHTML = '';

    const firstDay = new Date(year, month, 1);
    let startOffset = firstDay.getDay() - 1;
    if (startOffset < 0) startOffset = 6;

    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();
    const todayKey = toDateKey(new Date());
    const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

    for (let i = 0; i < totalCells; i++) {
      let cellDate;
      let isOther = false;

      if (i < startOffset) {
        cellDate = new Date(year, month - 1, prevMonthDays - startOffset + i + 1);
        isOther = true;
      } else if (i >= startOffset + daysInMonth) {
        cellDate = new Date(year, month + 1, i - (startOffset + daysInMonth) + 1);
        isOther = true;
      } else {
        cellDate = new Date(year, month, i - startOffset + 1);
      }

      const key = toDateKey(cellDate);
      const cell = document.createElement('div');
      cell.className = 'cal-day-cell';
      if (isOther) cell.classList.add('other-month');
      if (key === todayKey) cell.classList.add('is-today');
      if (key === selectedDateKey) cell.classList.add('is-selected');

      const num = document.createElement('span');
      num.className = 'cal-day-num';
      num.textContent = String(cellDate.getDate());

      const dots = document.createElement('div');
      dots.className = 'cal-day-dots';

      const dayRec = state.days[key];
      const hasDone = dayRec && dayRec.tasks && dayRec.tasks.some((t) => t.done);
      const hasEvents = state.calendarEvents.some((ev) => ev.date === key) || (dayRec && dayRec.notes && dayRec.notes.trim().length > 0);

      if (hasDone) {
        const d1 = document.createElement('span');
        d1.className = 'dot dot-done';
        dots.appendChild(d1);
      }
      if (hasEvents) {
        const d2 = document.createElement('span');
        d2.className = 'dot dot-event';
        dots.appendChild(d2);
      }

      cell.append(num, dots);
      cell.addEventListener('click', () => {
        selectedDateKey = key;
        if (isOther) {
          calendarCursor = new Date(cellDate.getFullYear(), cellDate.getMonth(), 1);
        }
        renderCalendar();
      });

      grid.appendChild(cell);
    }

    renderCalendarSidebar();
  }

  function renderCalendarSidebar() {
    const selTitle = document.getElementById('cal-selected-date-title');
    if (selTitle) selTitle.textContent = formatHumanDate(selectedDateKey);

    const summaryEl = document.getElementById('cal-day-summary');
    const dayRec = state.days[selectedDateKey];
    if (summaryEl) {
      if (dayRec && dayRec.tasks.length > 0) {
        const done = dayRec.tasks.filter((t) => t.done).length;
        summaryEl.textContent = `В распорядке: ${done} из ${dayRec.tasks.length} выполнено.${dayRec.notes ? ' Есть текстовая заметка дня.' : ''}`;
      } else if (dayRec && dayRec.notes) {
        summaryEl.textContent = `Заметка дня: ${dayRec.notes}`;
      } else {
        summaryEl.textContent = 'На эту дату задач в распорядке пока нет.';
      }
    }

    const dayEventsEl = document.getElementById('cal-day-events-list');
    if (dayEventsEl) {
      dayEventsEl.innerHTML = '';
      const events = state.calendarEvents
        .filter((ev) => ev.date === selectedDateKey)
        .sort((a, b) => (a.time || '99:99').localeCompare(b.time || '99:99'));

      if (events.length === 0) {
        dayEventsEl.innerHTML = '<p class="micro-desc">Отметок на эту дату нет.</p>';
      } else {
        events.forEach((ev) => {
          dayEventsEl.appendChild(buildCalEventNode(ev, false));
        });
      }
    }

    const upcomingEl = document.getElementById('cal-upcoming-list');
    if (upcomingEl) {
      upcomingEl.innerHTML = '';
      const todayKey = toDateKey(new Date());
      const upcoming = state.calendarEvents
        .filter((ev) => ev.date >= todayKey)
        .sort((a, b) => a.date.localeCompare(b.date) || (a.time || '').localeCompare(b.time || ''))
        .slice(0, 4);

      if (upcoming.length === 0) {
        upcomingEl.innerHTML = '<p class="micro-desc">Ближайших событий не запланировано.</p>';
      } else {
        upcoming.forEach((ev) => {
          upcomingEl.appendChild(buildCalEventNode(ev, true));
        });
      }
    }
  }

  function buildCalEventNode(ev, showDate) {
    const row = document.createElement('div');
    row.className = 'cal-event-item';

    const left = document.createElement('div');
    const title = document.createElement('div');
    title.className = 'cal-event-title';
    title.textContent = `${ev.time ? ev.time + ' — ' : ''}${ev.title}`;
    left.appendChild(title);

    const metaParts = [];
    if (showDate) metaParts.push(formatHumanDate(ev.date));
    if (ev.desc) metaParts.push(ev.desc);
    if (metaParts.length > 0) {
      const meta = document.createElement('div');
      meta.className = 'cal-event-meta';
      meta.textContent = metaParts.join(' · ');
      left.appendChild(meta);
    }

    const delBtn = document.createElement('button');
    delBtn.className = 'mini-icon-btn del';
    delBtn.type = 'button';
    delBtn.title = 'Удалить отметку';
    delBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>';
    delBtn.addEventListener('click', () => {
      saveState(true);
      state.calendarEvents = state.calendarEvents.filter((x) => x.id !== ev.id);
      saveState(false);
      renderCalendar();
      showToast('Отметка удалена', true);
    });

    row.append(left, delBtn);
    return row;
  }

  // ОПОРНАЯ ПАМЯТЬ
  function renderMemoryCards() {
    const memoryGrid = document.getElementById('memory-cards-grid');
    if (!memoryGrid) return;
    memoryGrid.innerHTML = '';

    const sorted = [...state.memoryCards].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
    const filtered = sorted.filter((card) => {
      if (!memorySearchQuery) return true;
      return (
        card.title.toLowerCase().includes(memorySearchQuery) ||
        card.body.toLowerCase().includes(memorySearchQuery) ||
        card.tag.toLowerCase().includes(memorySearchQuery)
      );
    });

    if (filtered.length === 0) {
      memoryGrid.innerHTML = '<div class="empty-state surface-card"><p>Карточки не найдены</p><span>Создайте новую опорную карточку для важных сведений</span></div>';
      return;
    }

    filtered.forEach((card, idx) => {
      const el = document.createElement('article');
      el.className = `memory-card surface-card interactive-card${card.pinned ? ' is-pinned' : ''}`;
      el.style.animationDelay = `${Math.min(idx * 50, 300)}ms`;

      const top = document.createElement('div');
      top.className = 'memory-card-top';

      const tagGroup = document.createElement('div');
      tagGroup.className = 'memory-tag-group';

      const tag = document.createElement('span');
      tag.className = 'memory-tag';
      tag.textContent = card.tag;
      tagGroup.appendChild(tag);

      if (card.pinned) {
        const pin = document.createElement('span');
        pin.className = 'pin-badge';
        pin.textContent = 'Закреплено';
        tagGroup.appendChild(pin);
      }

      const actions = document.createElement('div');
      actions.style.display = 'flex';
      actions.style.gap = '4px';

      const copyBtn = document.createElement('button');
      copyBtn.className = 'mini-icon-btn';
      copyBtn.type = 'button';
      copyBtn.title = 'Скопировать текст карточки';
      copyBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
      copyBtn.addEventListener('click', () => {
        if (navigator.clipboard) {
          navigator.clipboard.writeText(`${card.title}
${card.body}`).catch(() => {});
        }
        showToast('Текст карточки скопирован');
      });

      const editBtn = document.createElement('button');
      editBtn.className = 'mini-icon-btn';
      editBtn.type = 'button';
      editBtn.title = 'Редактировать';
      editBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>';
      editBtn.addEventListener('click', () => openMemoryModal(card));

      const delBtn = document.createElement('button');
      delBtn.className = 'mini-icon-btn del';
      delBtn.type = 'button';
      delBtn.title = 'Удалить';
      delBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>';
      delBtn.addEventListener('click', () => {
        saveState(true);
        state.memoryCards = state.memoryCards.filter((c) => c.id !== card.id);
        saveState(false);
        renderMemoryCards();
        showToast('Карточка удалена', true);
      });

      actions.append(copyBtn, editBtn, delBtn);
      top.append(tagGroup, actions);

      const bodyWrap = document.createElement('div');
      const title = document.createElement('h3');
      title.className = 'memory-card-title';
      title.textContent = card.title;

      const body = document.createElement('p');
      body.className = 'memory-card-body';
      body.textContent = card.body;
      bodyWrap.append(title, body);

      const footer = document.createElement('div');
      footer.className = 'memory-card-footer';
      footer.textContent = `Обновлено: ${card.updatedAt}`;

      el.append(top, bodyWrap, footer);
      memoryGrid.appendChild(el);
    });
  }

  // ДИНАМИКА И ЖУРНАЛ (SVG-график на 14 дней + журнал контроля)
  function renderInsights() {
    const container = document.getElementById('wellbeing-chart-container');
    if (container) {
      const days = [];
      for (let i = 13; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const key = toDateKey(d);
        const entry = (state.checkins && state.checkins[key]) || {};
        days.push({
          key,
          label: formatShortDate(key),
          memory: entry.memory || null,
          energy: entry.energy || null
        });
      }

      const w = 640;
      const h = 210;
      const padL = 32;
      const padR = 16;
      const padT = 20;
      const padB = 30;
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;

      const getX = (idx) => padL + (idx / (days.length - 1)) * plotW;
      const getY = (val) => padT + plotH - ((val - 1) / 4) * plotH;

      let gridLines = '';
      for (let v = 1; v <= 5; v++) {
        const y = getY(v);
        gridLines += `<line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="var(--border)" stroke-width="1"/>`;
        gridLines += `<text x="10" y="${y + 4}" fill="var(--ink-muted)" font-size="11" font-family="var(--font-mono)">${v}</text>`;
      }

      let xLabels = '';
      days.forEach((d, idx) => {
        if (idx % 2 === 0 || idx === days.length - 1) {
          xLabels += `<text x="${getX(idx)}" y="${h - 8}" text-anchor="middle" fill="var(--ink-muted)" font-size="10" font-family="var(--font-mono)">${d.label}</text>`;
        }
      });

      const buildPath = (field, color) => {
        const pts = days
          .map((d, idx) => (d[field] ? { x: getX(idx), y: getY(d[field]), val: d[field] } : null))
          .filter(Boolean);
        if (pts.length === 0) return '';
        let pathD = `M ${pts[0].x} ${pts[0].y}`;
        for (let i = 1; i < pts.length; i++) {
          pathD += ` L ${pts[i].x} ${pts[i].y}`;
        }
        const circles = pts
          .map((p) => `<circle cx="${p.x}" cy="${p.y}" r="4.2" fill="${color}" stroke="var(--surface-strong)" stroke-width="1.5"/>`)
          .join('');
        return `<path d="${pathD}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>${circles}`;
      };

      container.innerHTML = `
        <svg viewBox="0 0 ${w} ${h}" width="100%" height="210" style="display:block;overflow:visible">
          ${gridLines}
          ${xLabels}
          ${buildPath('energy', 'var(--bronze)')}
          ${buildPath('memory', 'var(--accent)')}
        </svg>
      `;
    }

    // Журнал подтверждённых действий
    const auditEl = document.getElementById('audit-log-list');
    if (auditEl) {
      auditEl.innerHTML = '';
      const logsForDay = state.ritualLogs[selectedDateKey] || {};
      const dayRec = ensureDayRecord(selectedDateKey);

      const entries = [];
      state.rituals.forEach((r) => {
        if (logsForDay[r.id]) {
          entries.push({ time: logsForDay[r.id], title: r.title, type: 'Контроль' });
        }
      });
      dayRec.tasks.forEach((t) => {
        if (t.done && t.doneAt) {
          entries.push({ time: t.doneAt, title: t.title, type: 'Распорядок' });
        }
      });

      entries.sort((a, b) => a.time.localeCompare(b.time));

      if (entries.length === 0) {
        auditEl.innerHTML = '<p class="micro-desc">За выбранную дату подтверждённых действий пока нет.</p>';
      } else {
        entries.forEach((item) => {
          const row = document.createElement('div');
          row.className = 'audit-row';
          row.innerHTML = `<span>${item.title}</span><span class="audit-time">${item.time}</span>`;
          auditEl.appendChild(row);
        });
      }
    }
  }

  // УПРАВЛЕНИЕ МОДАЛЬНЫМИ ОКНАМИ
  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.hidden = false;
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.hidden = true;
    if (id === 'modal-calm') stopBreathing();
    if (id === 'modal-focus-timer') pauseFocusTimer();
  }

  function openTaskModal(task = null) {
    document.getElementById('modal-task-title').textContent = task ? 'Изменить пункт распорядка' : 'Новый пункт распорядка';
    document.getElementById('task-edit-id').value = task ? task.id : '';
    document.getElementById('task-time').value = task ? (task.time || '') : '';
    document.getElementById('task-category').value = task ? (task.category || 'Дела') : 'Дела';
    document.getElementById('task-title').value = task ? task.title : '';
    document.getElementById('task-note').value = task ? (task.note || '') : '';
    document.getElementById('task-repeat').value = task ? (task.repeat || 'none') : 'none';
    openModal('modal-task');
    setTimeout(() => document.getElementById('task-title').focus(), 40);
  }

  function openMemoryModal(card = null) {
    document.getElementById('modal-memory-title').textContent = card ? 'Изменить карточку' : 'Новая карточка опорной памяти';
    document.getElementById('memory-edit-id').value = card ? card.id : '';
    document.getElementById('memory-tag').value = card ? card.tag : 'Вещи и дом';
    document.getElementById('memory-pinned').value = card && card.pinned ? 'true' : 'false';
    document.getElementById('memory-title').value = card ? card.title : '';
    document.getElementById('memory-body').value = card ? card.body : '';
    openModal('modal-memory');
    setTimeout(() => document.getElementById('memory-title').focus(), 40);
  }

  // Таймер фокуса "Один шаг сейчас"
  function updateFocusDisplay() {
    const m = Math.floor(focusRemainingSec / 60);
    const s = focusRemainingSec % 60;
    const disp = document.getElementById('focus-timer-display');
    if (disp) disp.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function pauseFocusTimer() {
    focusRunning = false;
    clearInterval(focusInterval);
    const btn = document.getElementById('btn-focus-toggle');
    if (btn) btn.textContent = 'Продолжить таймер';
  }

  function openFocusModal(task = null) {
    pauseFocusTimer();
    const rec = ensureDayRecord(selectedDateKey);
    const target = task || rec.tasks.find((t) => t.id === focusTargetTaskId) || rec.tasks.find((t) => !t.done);
    focusTargetTaskId = target ? target.id : null;

    document.getElementById('focus-modal-task-name').textContent = target ? target.title : 'Свободная сессия спокойного внимания';
    document.getElementById('focus-modal-task-note').textContent = target && target.note ? target.note : 'Двигайтесь спокойно, только один шаг за раз.';
    focusRemainingSec = focusDurationSec;
    updateFocusDisplay();
    document.getElementById('btn-focus-toggle').textContent = 'Запустить таймер';
    openModal('modal-focus-timer');
  }

  // Шаблоны дня
  function renderTemplatesList() {
    const list = document.getElementById('templates-list');
    if (!list) return;
    list.innerHTML = '';
    state.templates.forEach((tpl) => {
      const row = document.createElement('div');
      row.className = 'template-item';

      const info = document.createElement('div');
      info.innerHTML = `<strong>${tpl.name}</strong><div class="micro-desc">Пунктов в шаблоне: ${tpl.tasks.length}</div>`;

      const btns = document.createElement('div');
      btns.style.display = 'flex';
      btns.style.gap = '6px';

      const applyBtn = document.createElement('button');
      applyBtn.className = 'btn-primary btn-sm';
      applyBtn.type = 'button';
      applyBtn.textContent = 'Применить';
      applyBtn.addEventListener('click', () => {
        saveState(true);
        const rec = ensureDayRecord(selectedDateKey);
        tpl.tasks.forEach((t) => {
          rec.tasks.push({
            id: uid(),
            time: t.time || '',
            category: t.category || 'Дела',
            title: t.title,
            note: t.note || '',
            repeat: 'none',
            done: false,
            doneAt: null
          });
        });
        saveState(false);
        closeModal('modal-templates');
        renderSchedule();
        showToast(`Шаблон «${tpl.name}» применён`, true);
      });

      const delBtn = document.createElement('button');
      delBtn.className = 'mini-icon-btn del';
      delBtn.type = 'button';
      delBtn.title = 'Удалить шаблон';
      delBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>';
      delBtn.addEventListener('click', () => {
        saveState(true);
        state.templates = state.templates.filter((x) => x.id !== tpl.id);
        saveState(false);
        renderTemplatesList();
      });

      btns.append(applyBtn, delBtn);
      row.append(info, btns);
      list.appendChild(row);
    });
  }

  // Спокойная пауза (дыхание 4-4-6)
  function startBreathing() {
    const breathCircle = document.getElementById('breath-circle');
    const breathText = document.getElementById('breath-instruction');
    if (!breathCircle || !breathText) return;
    if (window.setLivingCanvasCalm) window.setLivingCanvasCalm(true);

    let step = 0;
    const cycle = () => {
      if (step === 0) {
        breathCircle.className = 'breath-circle-inner inhale';
        breathText.textContent = 'Вдох';
        step = 1;
        breathInterval = setTimeout(cycle, 4000);
      } else if (step === 1) {
        breathCircle.className = 'breath-circle-inner hold';
        breathText.textContent = 'Пауза';
        step = 2;
        breathInterval = setTimeout(cycle, 4000);
      } else {
        breathCircle.className = 'breath-circle-inner exhale';
        breathText.textContent = 'Выдох';
        step = 0;
        breathInterval = setTimeout(cycle, 6000);
      }
    };
    cycle();
  }

  function stopBreathing() {
    clearTimeout(breathInterval);
    if (window.setLivingCanvasCalm) window.setLivingCanvasCalm(false);
    const breathCircle = document.getElementById('breath-circle');
    if (breathCircle) breathCircle.className = 'breath-circle-inner';
  }

  // ГЛОБАЛЬНОЕ ДЕЛЕГИРОВАНИЕ СОБЫТИЙ (гарантирует безотказную кликабельность всех элементов)
  document.addEventListener('click', (e) => {
    const target = e.target;

    // 1. Переключение вкладок
    const switchBtn = target.closest('.switch-btn');
    if (switchBtn && switchBtn.dataset.view) {
      switchView(switchBtn.dataset.view);
      return;
    }

    // 2. Закрытие модалок по кнопке [data-close-modal]
    const closeBtn = target.closest('[data-close-modal]');
    if (closeBtn) {
      closeModal(closeBtn.dataset.closeModal);
      return;
    }

    // 3. Закрытие модалок по клику на затемнённый фон
    if (target.classList && target.classList.contains('modal-backdrop')) {
      closeModal(target.id);
      return;
    }

    // 4. Фильтр статуса задач
    const filterChip = target.closest('.filter-chip[data-filter]');
    if (filterChip) {
      document.querySelectorAll('.filter-chip[data-filter]').forEach((c) => c.classList.remove('active'));
      filterChip.classList.add('active');
      taskFilter = filterChip.dataset.filter;
      renderSchedule();
      return;
    }

    // 5. Фильтр категорий
    const catPill = target.closest('.cat-pill[data-cat]');
    if (catPill) {
      document.querySelectorAll('.cat-pill[data-cat]').forEach((c) => c.classList.remove('active'));
      catPill.classList.add('active');
      categoryFilter = catPill.dataset.cat;
      renderSchedule();
      return;
    }

    // 6. Шкалы ясности памяти и энергии
    const scaleDot = target.closest('.scale-dot');
    if (scaleDot) {
      const metric = scaleDot.dataset.metric;
      const val = Number(scaleDot.dataset.val);
      if (!state.checkins) state.checkins = {};
      if (!state.checkins[selectedDateKey]) state.checkins[selectedDateKey] = {};
      state.checkins[selectedDateKey][metric] = val;
      saveState(false);
      renderCheckinDots();
      if (activeView === 'insights') renderInsights();
      const badge = document.getElementById('checkin-saved-badge');
      if (badge) badge.textContent = 'Записано';
      showToast(metric === 'memory' ? `Ясность памяти: ${val} из 5` : `Уровень энергии: ${val} из 5`);
      return;
    }

    // 7. Пресеты минут таймера фокуса
    const focusMinBtn = target.closest('[data-focus-min]');
    if (focusMinBtn) {
      pauseFocusTimer();
      document.querySelectorAll('[data-focus-min]').forEach((b) => b.classList.remove('active'));
      focusMinBtn.classList.add('active');
      focusDurationSec = Number(focusMinBtn.dataset.focusMin) * 60;
      focusRemainingSec = focusDurationSec;
      updateFocusDisplay();
      return;
    }
  });

  // Прямые обработчики основных кнопок и форм
  function bindDirectHandlers() {
    document.getElementById('btn-theme')?.addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      applyTheme(state.theme);
      saveState(false);
    });

    document.getElementById('btn-calm')?.addEventListener('click', () => {
      openModal('modal-calm');
      startBreathing();
    });

    document.getElementById('btn-start-focus-now')?.addEventListener('click', () => openFocusModal());

    document.getElementById('btn-focus-toggle')?.addEventListener('click', () => {
      if (focusRunning) {
        pauseFocusTimer();
      } else {
        focusRunning = true;
        document.getElementById('btn-focus-toggle').textContent = 'Пауза';
        focusInterval = setInterval(() => {
          if (focusRemainingSec > 0) {
            focusRemainingSec--;
            updateFocusDisplay();
          } else {
            pauseFocusTimer();
            showToast('Время сессии фокуса завершено');
          }
        }, 1000);
      }
    });

    document.getElementById('btn-focus-complete')?.addEventListener('click', () => {
      if (focusTargetTaskId) {
        const rec = ensureDayRecord(selectedDateKey);
        const task = rec.tasks.find((t) => t.id === focusTargetTaskId);
        if (task && !task.done) {
          saveState(true);
          task.done = true;
          task.doneAt = nowTimeHM();
          saveState(false);
          renderSchedule();
          showToast(`Задача отмечена выполненной в ${task.doneAt}`, true);
        }
      }
      closeModal('modal-focus-timer');
    });

    document.getElementById('btn-return-today')?.addEventListener('click', () => {
      selectedDateKey = toDateKey(new Date());
      renderAll();
    });

    document.getElementById('btn-open-task-modal')?.addEventListener('click', () => openTaskModal());

    document.getElementById('btn-carry-over')?.addEventListener('click', () => {
      const current = parseDateKey(selectedDateKey);
      current.setDate(current.getDate() - 1);
      const yesterdayKey = toDateKey(current);
      const yRec = state.days[yesterdayKey];
      if (!yRec || !yRec.tasks.some((t) => !t.done)) {
        showToast('За предыдущий день невыполненных дел нет');
        return;
      }
      saveState(true);
      const targetRec = ensureDayRecord(selectedDateKey);
      const unfinished = yRec.tasks.filter((t) => !t.done);
      unfinished.forEach((t) => {
        targetRec.tasks.push({
          ...t,
          id: uid(),
          repeat: 'none',
          done: false,
          doneAt: null
        });
      });
      saveState(false);
      renderSchedule();
      showToast(`Перенесено пунктов: ${unfinished.length}`, true);
    });

    document.getElementById('btn-templates')?.addEventListener('click', () => {
      renderTemplatesList();
      openModal('modal-templates');
    });

    document.getElementById('btn-save-template')?.addEventListener('click', () => {
      const nameInput = document.getElementById('new-template-name');
      const name = nameInput.value.trim();
      if (!name) {
        showToast('Введите название шаблона');
        return;
      }
      const rec = ensureDayRecord(selectedDateKey);
      if (rec.tasks.length === 0) {
        showToast('В текущем дне нет пунктов для сохранения');
        return;
      }
      state.templates.unshift({
        id: uid(),
        name,
        tasks: rec.tasks.map((t) => ({
          time: t.time,
          category: t.category,
          title: t.title,
          note: t.note
        }))
      });
      nameInput.value = '';
      saveState(false);
      renderTemplatesList();
      showToast('Шаблон сохранён');
    });

    document.getElementById('btn-add-ritual')?.addEventListener('click', () => {
      document.getElementById('ritual-title').value = '';
      document.getElementById('ritual-hint').value = '';
      openModal('modal-ritual');
      setTimeout(() => document.getElementById('ritual-title').focus(), 40);
    });

    document.getElementById('btn-add-cal-event')?.addEventListener('click', () => {
      document.getElementById('cal-event-date').value = selectedDateKey;
      document.getElementById('cal-event-time').value = '';
      document.getElementById('cal-event-title').value = '';
      document.getElementById('cal-event-desc').value = '';
      openModal('modal-cal-event');
      setTimeout(() => document.getElementById('cal-event-title').focus(), 40);
    });

    document.getElementById('cal-prev-month')?.addEventListener('click', () => {
      calendarCursor = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth() - 1, 1);
      renderCalendar();
    });

    document.getElementById('cal-next-month')?.addEventListener('click', () => {
      calendarCursor = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth() + 1, 1);
      renderCalendar();
    });

    document.getElementById('cal-today-btn')?.addEventListener('click', () => {
      const now = new Date();
      selectedDateKey = toDateKey(now);
      calendarCursor = new Date(now.getFullYear(), now.getMonth(), 1);
      renderCalendar();
    });

    document.getElementById('btn-open-day-in-schedule')?.addEventListener('click', () => {
      switchView('today');
      renderAll();
    });

    document.getElementById('btn-add-memory-card')?.addEventListener('click', () => openMemoryModal());

    document.getElementById('memory-search')?.addEventListener('input', (e) => {
      memorySearchQuery = e.target.value.trim().toLowerCase();
      renderMemoryCards();
    });

    document.getElementById('day-intention-input')?.addEventListener('input', (e) => {
      const rec = ensureDayRecord(selectedDateKey);
      rec.intention = e.target.value;
      saveState(false);
    });

    let notesTimer = null;
    document.getElementById('day-notes-textarea')?.addEventListener('input', (e) => {
      const statusEl = document.getElementById('notes-save-status');
      if (statusEl) statusEl.textContent = 'Сохранение...';
      const rec = ensureDayRecord(selectedDateKey);
      rec.notes = e.target.value;
      clearTimeout(notesTimer);
      notesTimer = setTimeout(() => {
        saveState(false);
        if (statusEl) statusEl.textContent = 'Сохранено';
      }, 300);
    });

    // Форма быстрой фиксации
    document.getElementById('quick-capture-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('quick-capture-input');
      const text = input.value.trim();
      if (!text) return;
      saveState(true);
      state.inbox.unshift({
        id: uid(),
        text,
        time: nowTimeHM()
      });
      input.value = '';
      saveState(false);
      renderInbox();
      showToast('Мысль зафиксирована', true);
    });

    // Форма задачи
    document.getElementById('form-task')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const editId = document.getElementById('task-edit-id').value;
      const time = document.getElementById('task-time').value;
      const category = document.getElementById('task-category').value;
      const title = document.getElementById('task-title').value.trim();
      const note = document.getElementById('task-note').value.trim();
      const repeat = document.getElementById('task-repeat').value;
      if (!title) return;

      saveState(true);
      const rec = ensureDayRecord(selectedDateKey);
      if (editId) {
        const existing = rec.tasks.find((t) => t.id === editId);
        if (existing) {
          existing.time = time;
          existing.category = category;
          existing.title = title;
          existing.note = note;
          existing.repeat = repeat;
        }
      } else {
        let ruleId = null;
        if (repeat !== 'none') {
          ruleId = 'rec-' + uid();
          if (!state.recurringRules) state.recurringRules = [];
          state.recurringRules.push({ id: ruleId, time, category, title, note, repeat });
        }
        rec.tasks.push({
          id: uid(),
          ruleId,
          time,
          category,
          title,
          note,
          repeat,
          done: false,
          doneAt: null
        });
      }
      saveState(false);
      closeModal('modal-task');
      renderSchedule();
      showToast(editId ? 'Изменения сохранены' : 'Пункт добавлен в распорядок', true);
    });

    // Форма пункта контроля
    document.getElementById('form-ritual')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('ritual-title').value.trim();
      const hint = document.getElementById('ritual-hint').value.trim();
      if (!title) return;
      saveState(true);
      state.rituals.push({ id: uid(), title, hint });
      saveState(false);
      closeModal('modal-ritual');
      renderRituals();
      renderSchedule();
      showToast('Добавлено в контроль действий', true);
    });

    // Форма отметки в календаре
    document.getElementById('form-cal-event')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const date = document.getElementById('cal-event-date').value;
      const time = document.getElementById('cal-event-time').value;
      const title = document.getElementById('cal-event-title').value.trim();
      const desc = document.getElementById('cal-event-desc').value.trim();
      if (!date || !title) return;

      saveState(true);
      state.calendarEvents.push({ id: uid(), date, time, title, desc });
      selectedDateKey = date;
      const dObj = parseDateKey(date);
      calendarCursor = new Date(dObj.getFullYear(), dObj.getMonth(), 1);
      saveState(false);
      closeModal('modal-cal-event');
      renderCalendar();
      showToast('Отметка сохранена в календаре', true);
    });

    // Форма карточки опорной памяти
    document.getElementById('form-memory')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const editId = document.getElementById('memory-edit-id').value;
      const tag = document.getElementById('memory-tag').value;
      const pinned = document.getElementById('memory-pinned').value === 'true';
      const title = document.getElementById('memory-title').value.trim();
      const body = document.getElementById('memory-body').value.trim();
      if (!title || !body) return;

      saveState(true);
      const todayStr = formatHumanDate(toDateKey(new Date()));
      if (editId) {
        const existing = state.memoryCards.find((c) => c.id === editId);
        if (existing) {
          existing.tag = tag;
          existing.pinned = pinned;
          existing.title = title;
          existing.body = body;
          existing.updatedAt = todayStr;
        }
      } else {
        state.memoryCards.unshift({
          id: uid(),
          tag,
          pinned,
          title,
          body,
          updatedAt: todayStr
        });
      }
      saveState(false);
      closeModal('modal-memory');
      renderMemoryCards();
      showToast('Карточка сохранена', true);
    });

    // Копирование текстового отчёта за 7 дней
    document.getElementById('btn-copy-weekly-report')?.addEventListener('click', () => {
      const lines = ['ОПОРА — Сводка за последние 7 дней:'];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const k = toDateKey(d);
        const rec = state.days[k];
        const chk = (state.checkins && state.checkins[k]) || {};
        const done = rec ? rec.tasks.filter((t) => t.done).length : 0;
        const tot = rec ? rec.tasks.length : 0;
        lines.push(`${formatHumanDate(k)}: выполнено ${done}/${tot}, ясность памяти ${chk.memory || '-'}/5, энергия ${chk.energy || '-'}/5`);
      }
      const reportText = lines.join('
');
      if (navigator.clipboard) {
        navigator.clipboard.writeText(reportText).catch(() => {});
      }
      showToast('Текстовый отчёт за 7 дней скопирован');
    });

    // Синхронизация и перенос
    document.getElementById('btn-sync')?.addEventListener('click', () => {
      const area = document.getElementById('sync-code-area');
      if (area) area.value = '';
      openModal('modal-sync');
    });

    document.getElementById('btn-export-json')?.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `opora-backup-${toDateKey(new Date())}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Файл резервной копии скачан');
    });

    document.getElementById('input-import-json')?.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const imported = JSON.parse(reader.result);
          if (!imported || typeof imported !== 'object' || !imported.days) {
            throw new Error('Invalid');
          }
          saveState(true);
          state = { ...buildInitialDemoState(), ...imported };
          saveState(false);
          applyTheme(state.theme);
          renderAll();
          closeModal('modal-sync');
          showToast('Данные успешно загружены из файла', true);
        } catch (err) {
          showToast('Ошибка: неверный формат файла копии');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    document.getElementById('btn-copy-sync-code')?.addEventListener('click', async () => {
      const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(state))));
      const area = document.getElementById('sync-code-area');
      area.value = encoded;
      try {
        await navigator.clipboard.writeText(encoded);
        showToast('Код состояния скопирован');
      } catch (e) {
        area.select();
        showToast('Код сформирован в поле ниже — скопируйте его');
      }
    });

    document.getElementById('btn-paste-sync-code')?.addEventListener('click', () => {
      const raw = document.getElementById('sync-code-area').value.trim();
      if (!raw) {
        showToast('Вставьте код состояния в поле ниже');
        return;
      }
      try {
        const decoded = JSON.parse(decodeURIComponent(escape(atob(raw))));
        if (!decoded || !decoded.days) throw new Error('Invalid');
        saveState(true);
        state = { ...buildInitialDemoState(), ...decoded };
        saveState(false);
        applyTheme(state.theme);
        renderAll();
        closeModal('modal-sync');
        showToast('Состояние восстановлено', true);
      } catch (e) {
        showToast('Не удалось распознать код состояния');
      }
    });

    document.getElementById('btn-reset-demo')?.addEventListener('click', () => {
      saveState(true);
      const today = toDateKey(new Date());
      state = {
        theme: state.theme,
        days: { [today]: { intention: '', notes: '', tasks: [] } },
        recurringRules: [],
        rituals: [
          { id: 'r1', title: 'Утренние препараты приняты', hint: '' },
          { id: 'r2', title: 'Входная дверь закрыта', hint: '' },
          { id: 'r3', title: 'Плита и вода выключены', hint: '' },
          { id: 'r4', title: 'Вечерние препараты приняты', hint: '' }
        ],
        ritualLogs: {},
        checkins: {},
        inbox: [],
        calendarEvents: [],
        memoryCards: [],
        templates: state.templates
      };
      saveState(false);
      renderAll();
      closeModal('modal-sync');
      showToast('Демо-записи очищены', true);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-backdrop:not([hidden])').forEach((m) => closeModal(m.id));
      }
    });

    window.addEventListener('resize', updateSwitcherPill, { passive: true });
  }

  function renderAll() {
    applyTheme(state.theme);
    renderInbox();
    renderSchedule();
    renderRituals();
    renderCalendar();
    renderMemoryCards();
    renderInsights();
    updateSwitcherPill();
  }

  function init() {
    bindDirectHandlers();
    renderAll();
    updateClockAndAnchor();
    setInterval(updateClockAndAnchor, 1000);
    setTimeout(updateSwitcherPill, 60);

    if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
