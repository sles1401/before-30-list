const STORAGE_KEY = "before30_zero_v1";
const THEME_KEY = "before30_theme";

const CATEGORY_LABELS = {
  momentum: "Momentum & Diri",
  eksplorasi: "Eksplorasi Arah",
  finansial: "Finansial Dasar",
  kesehatan: "Mental & Pengalaman",
};

const DEFAULT_ITEMS = [
  {
    id: "m1",
    category: "momentum",
    title: "Tepati 1 janji kecil selama 30 hari",
    desc: "Jalan kaki 20 menit, baca 5–10 halaman, atau tidur lebih teratur. Bukti ke diri sendiri bahwa kamu bisa konsisten.",
    done: false,
    focus: true,
    note: "",
    custom: false,
  },
  {
    id: "m2",
    category: "momentum",
    title: "Selesaikan 1 proyek kecil sampai tuntas",
    desc: "Belajar satu skill dasar (Excel, desain, coding, editing, atau bahasa Inggris) lalu bikin 1 hasil nyata, sekecil apa pun.",
    done: false,
    focus: false,
    note: "",
    custom: false,
  },
  {
    id: "m3",
    category: "momentum",
    title: "Berani kirim lamaran meski belum 100% siap",
    desc: "Anggap saja latihan menghadapi penolakan dan cari tahu standar pasar yang sebenarnya.",
    done: false,
    focus: false,
    note: "",
    custom: false,
  },
  {
    id: "e1",
    category: "eksplorasi",
    title: "Coba 2–3 bidang atau aktivitas berbeda",
    desc: "Lewat kelas gratis, volunteer, magang, atau kerja lepas kecil-kecilan supaya tahu mana yang cocok dan mana yang tidak.",
    done: false,
    focus: false,
    note: "",
    custom: false,
  },
  {
    id: "e2",
    category: "eksplorasi",
    title: "Ngobrol dengan 3–5 orang yang kerjanya bikin penasaran",
    desc: "Tanya bagaimana mereka dulu mulai dari nol dan seperti apa keseharian kerja mereka.",
    done: false,
    focus: false,
    note: "",
    custom: false,
  },
  {
    id: "e3",
    category: "eksplorasi",
    title: "Rapikan CV & LinkedIn sederhana",
    desc: "Siapkan etalase dirimu dari sekarang supaya kalau ada peluang datang, kamu tinggal kirim.",
    done: false,
    focus: false,
    note: "",
    custom: false,
  },
  {
    id: "f1",
    category: "finansial",
    title: "Catat semua pengeluaran selama 1 bulan penuh",
    desc: "Nggak perlu langsung investasi besar, cukup sadar ke mana uangmu pergi setiap bulan.",
    done: false,
    focus: true,
    note: "",
    custom: false,
  },
  {
    id: "f2",
    category: "finansial",
    title: "Buka 1 kantong khusus dana darurat",
    desc: "Mulai dari nominal paling kecil yang nggak bikin stres (misal Rp20.000–Rp50.000), yang penting kebiasaannya jalan.",
    done: false,
    focus: false,
    note: "",
    custom: false,
  },
  {
    id: "f3",
    category: "finansial",
    title: "Belajar masak 3–5 menu simpel & hemat",
    desc: "Lumayan buat menghemat pengeluaran harian sekaligus melatih kemandirian.",
    done: false,
    focus: false,
    note: "",
    custom: false,
  },
  {
    id: "k1",
    category: "kesehatan",
    title: "Detoks media sosial minimal 3–7 hari",
    desc: "Beri ruang istirahat buat pikiran saat mulai sering membandingkan diri dengan pencapaian orang lain.",
    done: false,
    focus: false,
    note: "",
    custom: false,
  },
  {
    id: "k2",
    category: "kesehatan",
    title: "Coba 1 aktivitas fisik rutin yang murah",
    desc: "Lari pagi, skipping, workout di rumah, atau bersepeda untuk jaga energi dan mood.",
    done: false,
    focus: false,
    note: "",
    custom: false,
  },
  {
    id: "k3",
    category: "kesehatan",
    title: "Solo day-trip ke tempat baru",
    desc: "Nggak harus jauh atau mahal, cukup jalan sendirian seharian ke tempat atau kota sebelah untuk melatih percaya diri.",
    done: false,
    focus: false,
    note: "",
    custom: false,
  },
];

let items = loadItems();
let activeStatus = "all";
let activeCategory = "all";
let searchQuery = "";

const checklistContainer = document.getElementById("checklistContainer");
const emptyState = document.getElementById("emptyState");
const completedCountEl = document.getElementById("completedCount");
const totalCountEl = document.getElementById("totalCount");
const progressPercentEl = document.getElementById("progressPercent");
const progressBarFill = document.getElementById("progressBarFill");
const progressTrack = document.querySelector(".progress-bar-track");
const focusCountEl = document.getElementById("focusCount");
const notesCountEl = document.getElementById("notesCount");

const searchInput = document.getElementById("searchInput");
const statusFilters = document.getElementById("statusFilters");
const categoryFilters = document.getElementById("categoryFilters");
const resetFiltersBtn = document.getElementById("resetFiltersBtn");
const resetDataBtn = document.getElementById("resetDataBtn");

const addModal = document.getElementById("addModal");
const openAddModalBtn = document.getElementById("openAddModalBtn");
const closeAddModalBtn = document.getElementById("closeAddModalBtn");
const cancelAddBtn = document.getElementById("cancelAddBtn");
const addForm = document.getElementById("addForm");

const genModal = document.getElementById("genModal");
const openGenModalBtn = document.getElementById("openGenModalBtn");
const closeGenModalBtn = document.getElementById("closeGenModalBtn");
const cancelGenBtn = document.getElementById("cancelGenBtn");
const genForm = document.getElementById("genForm");
const genSubmitBtn = document.getElementById("genSubmitBtn");
const genError = document.getElementById("genError");
const genResults = document.getElementById("genResults");

const planModal = document.getElementById("planModal");
const closePlanModalBtn = document.getElementById("closePlanModalBtn");
const planGoalTitle = document.getElementById("planGoalTitle");
const planGoalDesc = document.getElementById("planGoalDesc");
const planForm = document.getElementById("planForm");
const planConstraint = document.getElementById("planConstraint");
const planSubmitBtn = document.getElementById("planSubmitBtn");
const planError = document.getElementById("planError");
const planContent = document.getElementById("planContent");
const planFirstStep = document.getElementById("planFirstStep");
const planStepsProgress = document.getElementById("planStepsProgress");
const planStepsList = document.getElementById("planStepsList");
const planTipText = document.getElementById("planTipText");

let activePlanItemId = null;

const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");
const exportBtn = document.getElementById("exportBtn");
const importInput = document.getElementById("importInput");

function loadItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_ITEMS);
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length ? parsed : structuredClone(DEFAULT_ITEMS);
  } catch {
    return structuredClone(DEFAULT_ITEMS);
  }
}

function saveItems() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function updateStats() {
  const total = items.length;
  const done = items.filter((i) => i.done).length;
  const pct = total ? Math.round((done / total) * 100) : 0;
  const focus = items.filter((i) => i.focus).length;
  const notes = items.filter((i) => i.note && i.note.trim().length > 0).length;

  completedCountEl.textContent = done;
  totalCountEl.textContent = total;
  progressPercentEl.textContent = `${pct}%`;
  progressBarFill.style.width = `${pct}%`;
  progressTrack.setAttribute("aria-valuenow", pct);
  focusCountEl.textContent = focus;
  notesCountEl.textContent = notes;
}

function getFilteredItems() {
  const q = searchQuery.trim().toLowerCase();
  return items.filter((item) => {
    if (activeStatus === "focus" && !item.focus) return false;
    if (activeStatus === "todo" && item.done) return false;
    if (activeStatus === "done" && !item.done) return false;
    if (activeCategory !== "all" && item.category !== activeCategory) return false;
    if (q) {
      const hay = `${item.title} ${item.desc} ${item.note || ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function createCard(item) {
  const card = document.createElement("article");
  card.className = "card";
  if (item.done) card.classList.add("is-done");
  if (item.focus) card.classList.add("is-focus");

  const top = document.createElement("div");
  top.className = "card-top";

  const tag = document.createElement("span");
  tag.className = "category-tag";
  tag.textContent = CATEGORY_LABELS[item.category] || "Target";

  const actions = document.createElement("div");
  actions.className = "card-actions";

  const planBtn = document.createElement("button");
  planBtn.type = "button";
  const hasPlan = item.plan && Array.isArray(item.plan.steps) && item.plan.steps.length > 0;
  planBtn.className = `plan-btn ${hasPlan ? "has-plan" : ""}`;
  if (hasPlan) {
    const doneSteps = item.plan.steps.filter((s) => s.done).length;
    planBtn.textContent = `🗺️ Plan (${doneSteps}/${item.plan.steps.length})`;
  } else {
    planBtn.textContent = "🗺️ Plan";
  }
  planBtn.title = "Buat atau lihat Action Plan langkah demi langkah";
  planBtn.addEventListener("click", () => openPlanModal(item.id));
  actions.appendChild(planBtn);

  const starBtn = document.createElement("button");
  starBtn.type = "button";
  starBtn.className = `icon-action ${item.focus ? "starred" : ""}`;
  starBtn.title = item.focus ? "Hapus dari Fokus Bulan Ini" : "Tandai Fokus Bulan Ini";
  starBtn.textContent = item.focus ? "★" : "☆";
  starBtn.addEventListener("click", () => {
    item.focus = !item.focus;
    saveItems();
    render();
  });
  actions.appendChild(starBtn);

  if (item.custom) {
    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "icon-action";
    delBtn.title = "Hapus target";
    delBtn.textContent = "🗑";
    delBtn.addEventListener("click", () => {
      items = items.filter((x) => x.id !== item.id);
      saveItems();
      render();
    });
    actions.appendChild(delBtn);
  }

  top.append(tag, actions);

  const main = document.createElement("div");
  main.className = "card-main";

  const checkBtn = document.createElement("button");
  checkBtn.type = "button";
  checkBtn.className = "check-btn";
  checkBtn.setAttribute("aria-label", item.done ? "Tandai belum selesai" : "Tandai selesai");
  checkBtn.textContent = "✓";
  checkBtn.addEventListener("click", () => {
    item.done = !item.done;
    saveItems();
    render();
  });

  const body = document.createElement("div");
  const title = document.createElement("h3");
  title.className = "card-title";
  title.textContent = item.title;

  const desc = document.createElement("p");
  desc.className = "card-desc";
  desc.textContent = item.desc;

  body.append(title, desc);
  main.append(checkBtn, body);

  const noteBox = document.createElement("div");
  noteBox.className = "note-box";

  const noteInput = document.createElement("textarea");
  noteInput.className = "note-input";
  noteInput.placeholder = "Tulis catatan atau progres kecilmu di sini...";
  noteInput.value = item.note || "";
  noteInput.addEventListener("input", (e) => {
    item.note = e.target.value;
    saveItems();
    updateStats();
  });

  noteBox.appendChild(noteInput);
  card.append(top, main, noteBox);
  return card;
}

function render() {
  updateStats();
  const filtered = getFilteredItems();
  checklistContainer.innerHTML = "";

  if (!filtered.length) {
    emptyState.classList.remove("hidden");
    return;
  }

  emptyState.classList.add("hidden");
  const fragment = document.createDocumentFragment();
  filtered.forEach((item) => fragment.appendChild(createCard(item)));
  checklistContainer.appendChild(fragment);
}

function setActivePill(container, attr, value) {
  container.querySelectorAll(".pill").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset[attr] === value);
  });
}

statusFilters.addEventListener("click", (e) => {
  const btn = e.target.closest(".pill");
  if (!btn) return;
  activeStatus = btn.dataset.status;
  setActivePill(statusFilters, "status", activeStatus);
  render();
});

categoryFilters.addEventListener("click", (e) => {
  const btn = e.target.closest(".pill");
  if (!btn) return;
  activeCategory = btn.dataset.category;
  setActivePill(categoryFilters, "category", activeCategory);
  render();
});

searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value;
  render();
});

resetFiltersBtn.addEventListener("click", () => {
  activeStatus = "all";
  activeCategory = "all";
  searchQuery = "";
  searchInput.value = "";
  setActivePill(statusFilters, "status", "all");
  setActivePill(categoryFilters, "category", "all");
  render();
});

resetDataBtn.addEventListener("click", () => {
  if (!confirm("Kembalikan ke daftar awal? Progress dan catatanmu akan direset.")) return;
  items = structuredClone(DEFAULT_ITEMS);
  saveItems();
  render();
});

// Modal
function openModal() {
  addModal.classList.remove("hidden");
  document.getElementById("newTitle").focus();
}

function closeModal() {
  addModal.classList.add("hidden");
  addForm.reset();
}

openAddModalBtn.addEventListener("click", openModal);
closeAddModalBtn.addEventListener("click", closeModal);
cancelAddBtn.addEventListener("click", closeModal);
addModal.addEventListener("click", (e) => {
  if (e.target === addModal) closeModal();
});

addForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = document.getElementById("newTitle").value.trim();
  const desc = document.getElementById("newDesc").value.trim();
  const category = document.getElementById("newCategory").value;
  const focus = document.getElementById("newFocus").checked;
  if (!title) return;

  items.unshift({
    id: `c_${Date.now()}`,
    category,
    title,
    desc: desc || "Target pribadi sebelum 30 tahun.",
    done: false,
    focus,
    note: "",
    custom: true,
  });

  saveItems();
  closeModal();
  render();
});

// AI Goal Generator Modal
function openGenModal() {
  genModal.classList.remove("hidden");
  document.getElementById("genMood").focus();
}

function closeGenModal() {
  genModal.classList.add("hidden");
  genError.classList.add("hidden");
}

openGenModalBtn.addEventListener("click", openGenModal);
closeGenModalBtn.addEventListener("click", closeGenModal);
cancelGenBtn.addEventListener("click", closeGenModal);
genModal.addEventListener("click", (e) => {
  if (e.target === genModal) closeGenModal();
});

function renderGeneratedGoals(goals) {
  genResults.innerHTML = "";
  if (!goals.length) return;

  goals.forEach((goal) => {
    const row = document.createElement("div");
    row.className = "gen-item";

    const head = document.createElement("div");
    head.className = "gen-item-head";

    const tag = document.createElement("span");
    tag.className = "category-tag";
    tag.textContent = CATEGORY_LABELS[goal.category] || "Target";

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "btn btn-primary";
    addBtn.textContent = "+ Tambah ke Daftar";
    addBtn.addEventListener("click", () => {
      items.unshift({
        id: `ai_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        category: goal.category,
        title: goal.title,
        desc: goal.desc,
        done: false,
        focus: false,
        note: "",
        custom: true,
      });
      saveItems();
      render();
      addBtn.textContent = "✓ Ditambahkan";
      addBtn.disabled = true;
    });

    head.append(tag, addBtn);

    const title = document.createElement("h3");
    title.textContent = goal.title;

    const desc = document.createElement("p");
    desc.textContent = goal.desc;

    row.append(head, title, desc);
    genResults.appendChild(row);
  });
}

genForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const mood = document.getElementById("genMood").value.trim();
  const category = document.getElementById("genCategory").value;

  genError.classList.add("hidden");
  genResults.innerHTML = "";
  genSubmitBtn.disabled = true;
  genSubmitBtn.textContent = "Lagi mikir...";

  try {
    const res = await fetch("/api/generate-goal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mood,
        category,
        existingTitles: items.map((i) => i.title),
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || "Gagal menghubungi server AI.");
    }

    renderGeneratedGoals(data.goals || []);
  } catch (err) {
    genError.textContent = err.message || "Terjadi kesalahan saat generate ide.";
    genError.classList.remove("hidden");
  } finally {
    genSubmitBtn.disabled = false;
    genSubmitBtn.textContent = "Generate 3 Ide";
  }
});

// Action Plan Modal
function renderPlanContent(item) {
  if (!item || !item.plan) {
    planContent.classList.add("hidden");
    planSubmitBtn.textContent = "✨ Buatkan Action Plan";
    return;
  }

  planSubmitBtn.textContent = "🔄 Buat Ulang Plan";
  planFirstStep.textContent = item.plan.firstStep || "-";
  planTipText.textContent = item.plan.tip || "-";

  const steps = item.plan.steps || [];
  const doneCount = steps.filter((s) => s.done).length;
  planStepsProgress.textContent = `${doneCount}/${steps.length} selesai`;

  planStepsList.innerHTML = "";
  steps.forEach((step) => {
    const li = document.createElement("li");
    const label = document.createElement("label");
    label.className = `plan-step-item ${step.done ? "done" : ""}`;

    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = Boolean(step.done);
    cb.addEventListener("change", () => {
      step.done = cb.checked;
      saveItems();
      renderPlanContent(item);
      render();
    });

    const span = document.createElement("span");
    span.textContent = step.text;

    label.append(cb, span);
    li.appendChild(label);
    planStepsList.appendChild(li);
  });

  planContent.classList.remove("hidden");
}

function openPlanModal(itemId) {
  const item = items.find((i) => i.id === itemId);
  if (!item) return;
  activePlanItemId = itemId;
  planGoalTitle.textContent = item.title;
  planGoalDesc.textContent = item.desc;
  planError.classList.add("hidden");
  planConstraint.value = "";
  renderPlanContent(item);
  planModal.classList.remove("hidden");
}

function closePlanModal() {
  planModal.classList.add("hidden");
  activePlanItemId = null;
}

closePlanModalBtn.addEventListener("click", closePlanModal);
planModal.addEventListener("click", (e) => {
  if (e.target === planModal) closePlanModal();
});

planForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const item = items.find((i) => i.id === activePlanItemId);
  if (!item) return;

  planError.classList.add("hidden");
  planSubmitBtn.disabled = true;
  planSubmitBtn.textContent = "Lagi nyusun plan...";

  try {
    const res = await fetch("/api/generate-plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: item.title,
        desc: item.desc,
        constraint: planConstraint.value.trim(),
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || "Gagal membuat action plan.");
    }

    item.plan = data.plan;
    saveItems();
    renderPlanContent(item);
    render();
  } catch (err) {
    planError.textContent = err.message || "Terjadi kesalahan saat menyusun plan.";
    planError.classList.remove("hidden");
  } finally {
    planSubmitBtn.disabled = false;
    if (!item.plan) {
      planSubmitBtn.textContent = "✨ Buatkan Action Plan";
    } else {
      planSubmitBtn.textContent = "🔄 Buat Ulang Plan";
    }
  }
});

// Theme
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  themeIcon.textContent = theme === "dark" ? "☀️" : "🌙";
  localStorage.setItem(THEME_KEY, theme);
}

themeToggle.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme");
  applyTheme(current === "dark" ? "light" : "dark");
});

applyTheme(localStorage.getItem(THEME_KEY) || "light");

// Export / Import
exportBtn.addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(items, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "before-30-progress.json";
  a.click();
  URL.revokeObjectURL(url);
});

importInput.addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    if (!Array.isArray(parsed)) throw new Error("Format tidak valid");
    items = parsed;
    saveItems();
    render();
  } catch {
    alert("File JSON tidak valid.");
  } finally {
    importInput.value = "";
  }
});

render();
