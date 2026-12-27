(() => {
  const STORAGE_KEY = "the_yearbook_2027_v1";
  const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  const todayISO = () => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };

  const getLast7Days = () => {
    const arr = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      const label = d.toLocaleDateString(undefined, { weekday: "short", day: "numeric" });
      arr.push({ iso, label, isToday: i === 0 });
    }
    return arr;
  };

  const getTodayDayName = () => new Date().toLocaleDateString(undefined, { weekday: "long" });

  const createDefaultState = () => {
    const t = todayISO();
    return {
      goals: [
        {
          id: "g-" + Date.now() + "-1",
          title: "Build Strong Fitness",
          description: "Consistent strength training and cardio throughout 2027.",
          milestones: [
            { id: "m-1", text: "Complete 4 weeks of 3x/week workouts", done: true },
            { id: "m-2", text: "Run a 5K under 28 minutes", done: false },
            { id: "m-3", text: "Run a half marathon", done: false }
          ]
        },
        {
          id: "g-" + Date.now() + "-2",
          title: "Read 12 Books",
          description: "One meaningful book every month to sharpen thinking.",
          milestones: [
            { id: "m-4", text: "Finish 3 books in Q1", done: false },
            { id: "m-5", text: "Finish 6 books by mid-year", done: false }
          ]
        }
      ],
      habits: [
        { id: "h-1", name: "Read 20 pages", logs: { [t]: true } },
        { id: "h-2", name: "Morning walk / workout", logs: {} },
        { id: "h-3", name: "No screens 30 min before bed", logs: {} }
      ],
      weekly: DAYS.reduce((acc, day) => {
        acc[day] = {
          focus: day === "Monday" ? "Set weekly priorities & deep work" : "",
          priorities: "",
          tasks: ""
        };
        return acc;
      }, {}),
      checkins: {
        [t]: { water: 4, sleep: 7.5, movementMinutes: 30, movementNote: "Morning walk" }
      }
    };
  };

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      return {
        goals: Array.isArray(parsed.goals) ? parsed.goals : [],
        habits: Array.isArray(parsed.habits) ? parsed.habits : [],
        weekly: parsed.weekly || createDefaultState().weekly,
        checkins: parsed.checkins || {}
      };
    } catch {
      return createDefaultState();
    }
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  // Toast helper
  let toastTimer;
  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  // Subtle confetti celebration
  function launchConfetti() {
    const canvas = document.getElementById("confetti-canvas");
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ["#10b981", "#06b6d4", "#8b5cf6", "#f59e0b", "#f43f5e"];
    const pieces = Array.from({ length: 42 }, () => ({
      x: canvas.width / 2 + (Math.random() - 0.5) * 200,
      y: canvas.height / 2,
      vx: (Math.random() - 0.5) * 11,
      vy: Math.random() * -11 - 4,
      size: Math.random() * 6 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 60 + Math.random() * 25
    }));
    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = 0;
      pieces.forEach(p => {
        if (p.life <= 0) return;
        alive++;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.32;
        p.life--;
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, p.life / 85);
        ctx.fillRect(p.x, p.y, p.size, p.size);
      });
      if (alive > 0) requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    tick();
  }

  // 3D Tilt effect on desktop pointers
  function initTilt() {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    document.querySelectorAll(".tilt-card").forEach(card => {
      if (card.dataset.tiltReady) return;
      card.dataset.tiltReady = "1";
      card.addEventListener("mousemove", e => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg) translateY(-2px)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  // Navigation
  const sidebar = document.querySelector(".sidebar");
  const navBtns = document.querySelectorAll(".nav-btn");
  const views = document.querySelectorAll(".view");

  function switchView(viewName) {
    navBtns.forEach(b => b.classList.toggle("active", b.dataset.view === viewName));
    views.forEach(v => v.classList.toggle("active", v.id === `view-${viewName}`));
    sidebar.classList.remove("open");
    renderAll();
  }

  navBtns.forEach(btn => btn.addEventListener("click", () => switchView(btn.dataset.view)));
  document.querySelectorAll("[data-jump]").forEach(btn =>
    btn.addEventListener("click", () => switchView(btn.dataset.jump))
  );
  document.getElementById("mobile-menu-btn").addEventListener("click", () => {
    sidebar.classList.toggle("open");
  });

  // Escape HTML safely
  const esc = str =>
    String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  // Calculations
  function calcGoalsStats() {
    let totalMilestones = 0;
    let doneMilestones = 0;
    state.goals.forEach(g => {
      totalMilestones += g.milestones.length;
      doneMilestones += g.milestones.filter(m => m.done).length;
    });
    const pct = totalMilestones ? Math.round((doneMilestones / totalMilestones) * 100) : 0;
    return { count: state.goals.length, totalMilestones, doneMilestones, pct };
  }

  function calcHabitsToday() {
    const t = todayISO();
    const total = state.habits.length;
    const done = state.habits.filter(h => h.logs && h.logs[t]).length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    return { total, done, pct };
  }

  function calcHabitStreak(habit) {
    let streak = 0;
    const d = new Date();
    while (true) {
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      if (habit.logs && habit.logs[iso]) {
        streak++;
        d.setDate(d.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  }

  function getCheckin(dateISO) {
    if (!state.checkins[dateISO]) {
      state.checkins[dateISO] = { water: 0, sleep: 0, movementMinutes: 0, movementNote: "" };
    }
    return state.checkins[dateISO];
  }

  // Render Overview
  function renderOverview() {
    const now = new Date();
    document.getElementById("current-date").textContent = now.toLocaleDateString(undefined, {
      weekday: "long", year: "numeric", month: "long", day: "numeric"
    });

    const end2027 = new Date("2027-12-31T23:59:59");
    const daysLeft = Math.max(0, Math.ceil((end2027 - now) / (1000 * 60 * 60 * 24)));
    document.getElementById("year-days-left").textContent = `${daysLeft} days left in 2027`;

    const gStats = calcGoalsStats();
    const hStats = calcHabitsToday();
    const cToday = getCheckin(todayISO());

    const ringGoals = document.getElementById("ring-goals");
    const ringHabits = document.getElementById("ring-habits");
    const circumference = 264;
    ringGoals.style.strokeDashoffset = circumference - (circumference * gStats.pct) / 100;
    ringHabits.style.strokeDashoffset = circumference - (circumference * hStats.pct) / 100;

    document.getElementById("stat-goals-pct").textContent = `${gStats.pct}%`;
    document.getElementById("stat-goals-sub").textContent = `${gStats.doneMilestones} of ${gStats.totalMilestones} milestones done`;
    document.getElementById("stat-habits-pct").textContent = `${hStats.pct}%`;
    document.getElementById("stat-habits-sub").textContent = `${hStats.done} of ${hStats.total} completed`;
    document.getElementById("stat-goals-count").textContent = gStats.count;

    const checkinScore =
      (cToday.water >= 8 ? 1 : 0) +
      (cToday.sleep >= 7 ? 1 : 0) +
      (cToday.movementMinutes >= 30 ? 1 : 0);
    document.getElementById("stat-checkin-score").textContent = `${checkinScore}/3`;
    document.getElementById("stat-checkin-sub").textContent =
      checkinScore === 3 ? "All targets hit today!" : "Keep building today's score";

    // Goals snapshot
    const listEl = document.getElementById("overview-goals-list");
    if (!state.goals.length) {
      listEl.innerHTML = `<p class="empty-msg">No goals yet. Head to Goals to create your first 2027 goal.</p>`;
    } else {
      listEl.innerHTML = state.goals.slice(0, 4).map(g => {
        const done = g.milestones.filter(m => m.done).length;
        const pct = g.milestones.length ? Math.round((done / g.milestones.length) * 100) : 0;
        return `
          <div class="overview-goal-item">
            <div class="overview-goal-top">
              <span>${esc(g.title)}</span>
              <span>${pct}%</span>
            </div>
            <div class="progress-bar-track">
              <div class="progress-bar-fill fill-violet" style="width:${pct}%"></div>
            </div>
          </div>`;
      }).join("");
    }

    // Today's focus
    const dayName = getTodayDayName();
    const dayPlan = state.weekly[dayName] || { focus: "", priorities: "", tasks: "" };
    document.getElementById("overview-weekly-summary").innerHTML = dayPlan.focus
      ? `<strong>${dayName}:</strong> ${esc(dayPlan.focus)}`
      : `<strong>${dayName}:</strong> No focus set yet. Click "Open Week" to plan your day.`;

    // Check-in snapshot
    document.getElementById("overview-checkin-summary").innerHTML = `
      <div class="mini-pill"><strong>${cToday.water}</strong><span>Water</span></div>
      <div class="mini-pill"><strong>${cToday.sleep}h</strong><span>Sleep</span></div>
      <div class="mini-pill"><strong>${cToday.movementMinutes}m</strong><span>Move</span></div>
    `;
  }

  // Render Goals
  function renderGoals() {
    const gStats = calcGoalsStats();
    document.getElementById("goals-overall-pct").textContent = `${gStats.pct}%`;
    document.getElementById("goals-overall-bar").style.width = `${gStats.pct}%`;

    const container = document.getElementById("goals-container");
    if (!state.goals.length) {
      container.innerHTML = `<div class="panel empty-msg">No goals yet. Add your first 2027 goal above!</div>`;
      return;
    }

    container.innerHTML = state.goals.map(g => {
      const done = g.milestones.filter(m => m.done).length;
      const total = g.milestones.length;
      const pct = total ? Math.round((done / total) * 100) : 0;

      const milestonesHTML = g.milestones.map(m => `
        <div class="milestone-item">
          <label class="milestone-label ${m.done ? "done" : ""}">
            <input type="checkbox" data-toggle-ms="${g.id}::${m.id}" ${m.done ? "checked" : ""} />
            <span>${esc(m.text)}</span>
          </label>
          <button class="icon-btn del" data-del-ms="${g.id}::${m.id}" title="Delete milestone">×</button>
        </div>
      `).join("");

      return `
        <article class="goal-card tilt-card">
          <div class="goal-card-top">
            <h3>${esc(g.title)}</h3>
            <div class="goal-actions">
              <button class="icon-btn" data-edit-goal="${g.id}">Edit</button>
              <button class="icon-btn del" data-del-goal="${g.id}">Delete</button>
            </div>
          </div>
          <p class="goal-desc">${esc(g.description || "No description added.")}</p>
          <div class="progress-bar-track">
            <div class="progress-bar-fill fill-violet" style="width:${pct}%"></div>
          </div>
          <div class="goal-meta">
            <span>${done} / ${total} milestones</span>
            <strong>${pct}%</strong>
          </div>
          <div class="milestone-list">${milestonesHTML || `<p class="empty-msg" style="padding:8px">Add a milestone below.</p>`}</div>
          <form class="add-milestone-form" data-add-ms="${g.id}">
            <input type="text" placeholder="Add milestone..." required />
            <button type="submit" class="btn-primary">+</button>
          </form>
        </article>`;
    }).join("");

    // Bind goal events
    container.querySelectorAll("[data-edit-goal]").forEach(btn => {
      btn.addEventListener("click", () => {
        const g = state.goals.find(x => x.id === btn.dataset.editGoal);
        if (!g) return;
        document.getElementById("goal-edit-id").value = g.id;
        document.getElementById("goal-title-input").value = g.title;
        document.getElementById("goal-desc-input").value = g.description;
        document.getElementById("goal-form-title").textContent = "Edit Goal";
        document.getElementById("goal-submit-btn").textContent = "Save Changes";
        document.getElementById("goal-cancel-btn").classList.remove("hidden");
        document.getElementById("goal-title-input").focus();
      });
    });

    container.querySelectorAll("[data-del-goal]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.goals = state.goals.filter(x => x.id !== btn.dataset.delGoal);
        saveState();
        renderAll();
        showToast("Goal deleted.");
      });
    });

    container.querySelectorAll("[data-toggle-ms]").forEach(cb => {
      cb.addEventListener("change", () => {
        const [gid, mid] = cb.dataset.toggleMs.split("::");
        const g = state.goals.find(x => x.id === gid);
        const m = g?.milestones.find(x => x.id === mid);
        if (!m) return;
        m.done = cb.checked;
        saveState();
        renderAll();
        if (m.done) launchConfetti();
      });
    });

    container.querySelectorAll("[data-del-ms]").forEach(btn => {
      btn.addEventListener("click", () => {
        const [gid, mid] = btn.dataset.delMs.split("::");
        const g = state.goals.find(x => x.id === gid);
        if (!g) return;
        g.milestones = g.milestones.filter(x => x.id !== mid);
        saveState();
        renderAll();
      });
    });

    container.querySelectorAll("[data-add-ms]").forEach(form => {
      form.addEventListener("submit", e => {
        e.preventDefault();
        const input = form.querySelector("input");
        const text = input.value.trim();
        if (!text) return;
        const g = state.goals.find(x => x.id === form.dataset.addMs);
        if (!g) return;
        g.milestones.push({ id: "m-" + Date.now(), text, done: false });
        saveState();
        renderAll();
        showToast("Milestone added.");
      });
    });
  }

  // Goal Form submit
  document.getElementById("goal-form").addEventListener("submit", e => {
    e.preventDefault();
    const editId = document.getElementById("goal-edit-id").value;
    const title = document.getElementById("goal-title-input").value.trim();
    const description = document.getElementById("goal-desc-input").value.trim();
    if (!title) return;

    if (editId) {
      const g = state.goals.find(x => x.id === editId);
      if (g) {
        g.title = title;
        g.description = description;
      }
      showToast("Goal updated.");
    } else {
      state.goals.unshift({
        id: "g-" + Date.now(),
        title,
        description,
        milestones: []
      });
      showToast("Goal created!");
    }

    resetGoalForm();
    saveState();
    renderAll();
  });

  document.getElementById("goal-cancel-btn").addEventListener("click", resetGoalForm);

  function resetGoalForm() {
    document.getElementById("goal-edit-id").value = "";
    document.getElementById("goal-title-input").value = "";
    document.getElementById("goal-desc-input").value = "";
    document.getElementById("goal-form-title").textContent = "Add New Goal";
    document.getElementById("goal-submit-btn").textContent = "Add Goal";
    document.getElementById("goal-cancel-btn").classList.add("hidden");
  }

  // Render Habits
  function renderHabits() {
    const hStats = calcHabitsToday();
    document.getElementById("habits-today-pct").textContent = `${hStats.pct}%`;
    document.getElementById("habits-today-bar").style.width = `${hStats.pct}%`;

    const days = getLast7Days();
    const head = document.getElementById("habit-table-head");
    const body = document.getElementById("habit-table-body");
    const empty = document.getElementById("habits-empty");

    head.innerHTML =
      `<th>Habit</th>` +
      days.map(d => `<th class="${d.isToday ? "today-col" : ""}">${d.label}</th>`).join("") +
      `<th>Streak</th><th></th>`;

    if (!state.habits.length) {
      body.innerHTML = "";
      empty.classList.remove("hidden");
      return;
    }
    empty.classList.add("hidden");

    body.innerHTML = state.habits.map(h => {
      const cells = days.map(d => {
        const checked = Boolean(h.logs && h.logs[d.iso]);
        return `<td>
          <button class="habit-check ${checked ? "checked" : ""}" data-toggle-habit="${h.id}::${d.iso}" aria-label="Toggle ${esc(h.name)} on ${d.iso}">✓</button>
        </td>`;
      }).join("");

      const streak = calcHabitStreak(h);
      return `
        <tr>
          <td>${esc(h.name)}</td>
          ${cells}
          <td><span class="streak-badge">${streak}d</span></td>
          <td><button class="icon-btn del" data-del-habit="${h.id}" title="Delete habit">Delete</button></td>
        </tr>`;
    }).join("");

    body.querySelectorAll("[data-toggle-habit]").forEach(btn => {
      btn.addEventListener("click", () => {
        const [hid, iso] = btn.dataset.toggleHabit.split("::");
        const h = state.habits.find(x => x.id === hid);
        if (!h) return;
        h.logs = h.logs || {};
        h.logs[iso] = !h.logs[iso];
        saveState();
        renderAll();
        if (h.logs[iso] && iso === todayISO()) launchConfetti();
      });
    });

    body.querySelectorAll("[data-del-habit]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.habits = state.habits.filter(x => x.id !== btn.dataset.delHabit);
        saveState();
        renderAll();
        showToast("Habit removed.");
      });
    });
  }

  document.getElementById("habit-form").addEventListener("submit", e => {
    e.preventDefault();
    const input = document.getElementById("habit-name-input");
    const name = input.value.trim();
    if (!name) return;
    state.habits.push({ id: "h-" + Date.now(), name, logs: {} });
    input.value = "";
    saveState();
    renderAll();
    showToast("Habit added!");
  });

  // Render Weekly Planner
  function renderWeekly() {
    const todayName = getTodayDayName();
    const grid = document.getElementById("weekly-grid");
    grid.innerHTML = DAYS.map(day => {
      const data = state.weekly[day] || { focus: "", priorities: "", tasks: "" };
      const isToday = day === todayName;
      return `
        <article class="day-card ${isToday ? "is-today" : ""}">
          <h3>
            <span>${day}</span>
            ${isToday ? `<span class="today-tag">Today</span>` : ""}
          </h3>
          <div class="day-field">
            <label>Daily Focus</label>
            <input type="text" data-day="${day}" data-field="focus" value="${esc(data.focus)}" placeholder="Main theme for ${day}..." />
          </div>
          <div class="day-field">
            <label>Top Priorities</label>
            <textarea rows="2" data-day="${day}" data-field="priorities" placeholder="1. Priority one&#10;2. Priority two">${esc(data.priorities)}</textarea>
          </div>
          <div class="day-field">
            <label>Tasks</label>
            <textarea rows="3" data-day="${day}" data-field="tasks" placeholder="List tasks for ${day}...">${esc(data.tasks)}</textarea>
          </div>
        </article>`;
    }).join("");

    const indicator = document.getElementById("weekly-saved-indicator");
    grid.querySelectorAll("[data-day]").forEach(el => {
      el.addEventListener("input", () => {
        const { day, field } = el.dataset;
        if (!state.weekly[day]) state.weekly[day] = { focus: "", priorities: "", tasks: "" };
        state.weekly[day][field] = el.value;
        saveState();
        indicator.textContent = "Saved just now";
        renderOverview();
      });
    });
  }

  // Render Daily Check-in
  const datePicker = document.getElementById("checkin-date-picker");
  datePicker.value = todayISO();

  function renderCheckin() {
    const d = datePicker.value || todayISO();
    const c = getCheckin(d);

    document.getElementById("water-value").textContent = c.water;
    document.getElementById("water-bar").style.width = `${Math.min(100, (c.water / 8) * 100)}%`;

    document.getElementById("sleep-value").textContent = c.sleep;
    document.getElementById("sleep-bar").style.width = `${Math.min(100, (c.sleep / 8) * 100)}%`;

    document.getElementById("move-minutes").value = c.movementMinutes || "";
    document.getElementById("move-note").value = c.movementNote || "";
    document.getElementById("move-bar").style.width = `${Math.min(100, (c.movementMinutes / 30) * 100)}%`;

    const historyEl = document.getElementById("checkin-history");
    const dates = Object.keys(state.checkins).sort().reverse().slice(0, 6);
    if (!dates.length) {
      historyEl.innerHTML = `<p class="empty-msg">No check-in history yet.</p>`;
    } else {
      historyEl.innerHTML = dates.map(dt => {
        const entry = state.checkins[dt];
        return `
          <div class="history-item">
            <strong>${dt}</strong>
            <div>💧 ${entry.water} glasses</div>
            <div>🌙 ${entry.sleep} hrs</div>
            <div>⚡ ${entry.movementMinutes} min ${entry.movementNote ? `(${esc(entry.movementNote)})` : ""}</div>
          </div>`;
      }).join("");
    }
  }

  datePicker.addEventListener("change", renderCheckin);

  document.getElementById("water-plus").addEventListener("click", () => {
    const c = getCheckin(datePicker.value || todayISO());
    c.water = Math.min(30, (c.water || 0) + 1);
    saveState();
    renderAll();
    if (c.water === 8) launchConfetti();
  });

  document.getElementById("water-minus").addEventListener("click", () => {
    const c = getCheckin(datePicker.value || todayISO());
    c.water = Math.max(0, (c.water || 0) - 1);
    saveState();
    renderAll();
  });

  document.getElementById("sleep-plus").addEventListener("click", () => {
    const c = getCheckin(datePicker.value || todayISO());
    c.sleep = Math.min(24, Math.round(((c.sleep || 0) + 0.5) * 10) / 10);
    saveState();
    renderAll();
  });

  document.getElementById("sleep-minus").addEventListener("click", () => {
    const c = getCheckin(datePicker.value || todayISO());
    c.sleep = Math.max(0, Math.round(((c.sleep || 0) - 0.5) * 10) / 10);
    saveState();
    renderAll();
  });

  document.getElementById("move-minutes").addEventListener("input", e => {
    const c = getCheckin(datePicker.value || todayISO());
    c.movementMinutes = Math.max(0, parseInt(e.target.value, 10) || 0);
    saveState();
    renderOverview();
    document.getElementById("move-bar").style.width = `${Math.min(100, (c.movementMinutes / 30) * 100)}%`;
  });

  document.getElementById("move-note").addEventListener("input", e => {
    const c = getCheckin(datePicker.value || todayISO());
    c.movementNote = e.target.value;
    saveState();
  });

  // Export JSON Backup
  document.getElementById("export-btn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `the-yearbook-2027-backup-${todayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Backup exported as JSON!");
  });

  // Import JSON Backup
  document.getElementById("import-input").addEventListener("change", e => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || typeof parsed !== "object") throw new Error("Invalid JSON");
        state = {
          goals: Array.isArray(parsed.goals) ? parsed.goals : [],
          habits: Array.isArray(parsed.habits) ? parsed.habits : [],
          weekly: parsed.weekly || createDefaultState().weekly,
          checkins: parsed.checkins || {}
        };
        saveState();
        renderAll();
        showToast("Backup restored successfully!");
      } catch {
        showToast("Could not import file — invalid JSON format.");
      }
      e.target.value = "";
    };
    reader.readAsText(file);
  });

  // Reset Modal
  const resetModal = document.getElementById("reset-modal");
  document.getElementById("reset-btn").addEventListener("click", () => {
    resetModal.classList.remove("hidden");
  });
  document.getElementById("reset-cancel-btn").addEventListener("click", () => {
    resetModal.classList.add("hidden");
  });
  document.getElementById("reset-confirm-btn").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    state = {
      goals: [],
      habits: [],
      weekly: DAYS.reduce((acc, d) => {
        acc[d] = { focus: "", priorities: "", tasks: "" };
        return acc;
      }, {}),
      checkins: {}
    };
    saveState();
    resetModal.classList.add("hidden");
    renderAll();
    showToast("All planner data has been reset.");
  });

  function renderAll() {
    renderOverview();
    renderGoals();
    renderHabits();
    renderWeekly();
    renderCheckin();
    initTilt();
  }

  renderAll();
})();
