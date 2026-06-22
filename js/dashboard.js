/* ============================================================
   Owner Dashboard logic
   ============================================================ */
(function () {
  const SESSION_KEY = "gaiasgifts.session";

  // ---------- Login gate ----------
  const loginView = document.getElementById("loginView");
  const appView = document.getElementById("appView");
  const loginForm = document.getElementById("loginForm");
  const loginPass = document.getElementById("loginPass");

  function isAuthed() { return sessionStorage.getItem(SESSION_KEY) === "1"; }

  function showApp() {
    loginView.classList.add("hidden");
    appView.classList.remove("hidden");
    boot();
  }

  if (isAuthed()) {
    showApp();
  } else {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const ok = loginPass.value === Store.prefs().password;
      if (ok) {
        sessionStorage.setItem(SESSION_KEY, "1");
        showApp();
      } else {
        toast("Incorrect password", true);
        loginPass.value = "";
        loginPass.focus();
      }
    });
  }

  document.getElementById("logoutBtn").addEventListener("click", () => {
    sessionStorage.removeItem(SESSION_KEY);
    location.reload();
  });

  // ---------- App ----------
  let booted = false;
  function boot() {
    if (booted) return;
    booted = true;
    bindNav();
    bindToolbar();
    bindModal();
    bindSettings();
    refresh();
  }

  // Section nav
  function bindNav() {
    const buttons = document.querySelectorAll(".dash-nav button");
    buttons.forEach((b) =>
      b.addEventListener("click", () => {
        buttons.forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        document.querySelectorAll("[data-section]").forEach((s) => s.classList.add("hidden"));
        document.querySelector(`[data-section="${b.dataset.target}"]`).classList.remove("hidden");
      })
    );
  }

  function bindToolbar() {
    document.getElementById("addBtn").addEventListener("click", () => openModal());
    document.getElementById("exportBtn").addEventListener("click", exportBackup);
    document.getElementById("importBtn").addEventListener("click", () =>
      document.getElementById("importFile").click()
    );
    document.getElementById("importFile").addEventListener("change", importBackup);
  }

  // ---------- KPIs + table ----------
  function refresh() {
    const list = Store.all();
    const active = list.filter((c) => c.active);
    const cats = new Set(list.map((c) => c.category).filter(Boolean));
    const seats = active.reduce((n, c) => n + (Number(c.capacity) || 0), 0);

    setText("kpiTotal", list.length);
    setText("kpiActive", active.length);
    setText("kpiHidden", list.length - active.length);
    setText("kpiCats", cats.size);
    setText("kpiSeats", seats);

    const tbody = document.getElementById("classRows");
    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:40px;color:var(--muted)">
        No classes yet. Click <strong>+ Add Class</strong> to create your first one.</td></tr>`;
      return;
    }

    tbody.innerHTML = list
      .map(
        (c) => `
      <tr>
        <td>
          <div style="display:flex;align-items:center;gap:11px">
            <span style="font-size:1.4rem">${c.icon || "✦"}</span>
            <div>
              <strong>${escapeHtml(c.title)}</strong>
              <div style="font-size:0.82rem;color:var(--muted)">${escapeHtml(c.instructor || "")}</div>
            </div>
          </div>
        </td>
        <td><span class="tag tag--cat">${escapeHtml(c.category || "—")}</span></td>
        <td>${escapeHtml(c.schedule || "—")}</td>
        <td>${c.price === 0 || c.price === "0" ? "Free" : (typeof c.price === "number" ? "$" + c.price : escapeHtml(c.price || "—"))}</td>
        <td>
          <button class="tag ${c.active ? "tag--on" : "tag--off"}" data-toggle="${c.id}" style="border:none;cursor:pointer">
            ${c.active ? "● Live" : "○ Hidden"}
          </button>
        </td>
        <td>
          <div class="row-actions">
            <button class="icon-btn" data-edit="${c.id}" title="Edit">✏️</button>
            <button class="icon-btn danger" data-del="${c.id}" title="Delete">🗑️</button>
          </div>
        </td>
      </tr>`
      )
      .join("");

    tbody.querySelectorAll("[data-edit]").forEach((b) =>
      b.addEventListener("click", () => openModal(b.dataset.edit))
    );
    tbody.querySelectorAll("[data-del]").forEach((b) =>
      b.addEventListener("click", () => del(b.dataset.del))
    );
    tbody.querySelectorAll("[data-toggle]").forEach((b) =>
      b.addEventListener("click", () => {
        Store.toggle(b.dataset.toggle);
        refresh();
        toast("Visibility updated");
      })
    );
  }

  function del(id) {
    const c = Store.get(id);
    if (!c) return;
    if (confirm(`Delete “${c.title}”? This cannot be undone.`)) {
      Store.remove(id);
      refresh();
      toast("Class deleted");
    }
  }

  // ---------- Modal (add / edit) ----------
  const backdrop = document.getElementById("modalBackdrop");
  const form = document.getElementById("classForm");

  function bindModal() {
    document.getElementById("modalClose").addEventListener("click", closeModal);
    document.getElementById("modalCancel").addEventListener("click", closeModal);
    backdrop.addEventListener("click", (e) => { if (e.target === backdrop) closeModal(); });

    // Populate category select
    const sel = form.elements.category;
    sel.innerHTML = Store.CATEGORIES.map((c) => `<option value="${c}">${c}</option>`).join("");

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const f = form.elements;
      const priceRaw = f.price.value.trim();
      const item = {
        id: f.id.value || undefined,
        title: f.title.value.trim(),
        category: f.category.value,
        instructor: f.instructor.value.trim(),
        icon: f.icon.value.trim() || "✦",
        price: priceRaw === "" ? "" : (isNaN(Number(priceRaw)) ? priceRaw : Number(priceRaw)),
        unit: f.unit.value.trim(),
        schedule: f.schedule.value.trim(),
        duration: f.duration.value.trim(),
        location: f.location.value.trim(),
        capacity: f.capacity.value ? Number(f.capacity.value) : "",
        description: f.description.value.trim(),
        color: f.color.value,
        active: f.active.checked,
      };
      if (!item.title) { toast("Title is required", true); return; }
      Store.save(item);
      closeModal();
      refresh();
      toast(f.id.value ? "Class updated" : "Class added");
    });
  }

  const PALETTE = [
    "linear-gradient(135deg,#4a8268,#2f5d46)",
    "linear-gradient(135deg,#7b5ea7,#4a8268)",
    "linear-gradient(135deg,#b8a3d8,#7b5ea7)",
    "linear-gradient(135deg,#c98a9b,#7b5ea7)",
    "linear-gradient(135deg,#4a8268,#c9a24b)",
    "linear-gradient(135deg,#7b5ea7,#1f3a2e)",
  ];

  function openModal(id) {
    const c = id ? Store.get(id) : null;
    document.getElementById("modalTitle").textContent = c ? "Edit Class" : "Add Class";
    const f = form.elements;
    f.id.value = c ? c.id : "";
    f.title.value = c ? c.title : "";
    f.category.value = c ? c.category || "Movement" : "Movement";
    f.instructor.value = c ? c.instructor || "" : "";
    f.icon.value = c ? c.icon || "" : "✦";
    f.price.value = c && c.price !== "" ? c.price : "";
    f.unit.value = c ? c.unit || "per session" : "per session";
    f.schedule.value = c ? c.schedule || "" : "";
    f.duration.value = c ? c.duration || "" : "";
    f.location.value = c ? c.location || "16 Broad St, Washington, NJ" : "16 Broad St, Washington, NJ";
    f.capacity.value = c ? c.capacity || "" : "";
    f.description.value = c ? c.description || "" : "";
    f.active.checked = c ? !!c.active : true;

    // color swatches
    const wrap = document.getElementById("colorSwatches");
    const current = c ? c.color || PALETTE[0] : PALETTE[0];
    f.color.value = current;
    wrap.innerHTML = PALETTE.map(
      (p) =>
        `<button type="button" data-color="${p}" style="width:38px;height:38px;border-radius:10px;border:3px solid ${p === current ? "var(--green-900)" : "transparent"};background:${p};cursor:pointer"></button>`
    ).join("");
    wrap.querySelectorAll("[data-color]").forEach((b) =>
      b.addEventListener("click", () => {
        f.color.value = b.dataset.color;
        wrap.querySelectorAll("button").forEach((x) => (x.style.borderColor = "transparent"));
        b.style.borderColor = "var(--green-900)";
      })
    );

    backdrop.classList.add("show");
    setTimeout(() => f.title.focus(), 50);
  }

  function closeModal() { backdrop.classList.remove("show"); }

  // ---------- Backup ----------
  function exportBackup() {
    const blob = new Blob([Store.exportJSON()], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `gaias-gifts-classes-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast("Backup downloaded");
  }

  function importBackup(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const n = Store.importJSON(reader.result);
        refresh();
        toast(`Imported ${n} classes`);
      } catch (err) {
        toast("Import failed: " + err.message, true);
      }
      e.target.value = "";
    };
    reader.readAsText(file);
  }

  // ---------- Settings ----------
  function bindSettings() {
    const p = Store.prefs();
    document.getElementById("setShopName").value = p.shopName;

    document.getElementById("settingsForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("setShopName").value.trim();
      const newPass = document.getElementById("setNewPass").value;
      const patch = { shopName: name || "Gaia's Gifts" };
      if (newPass) patch.password = newPass;
      Store.savePrefs(patch);
      document.getElementById("setNewPass").value = "";
      toast("Settings saved");
    });

    document.getElementById("resetBtn").addEventListener("click", () => {
      if (confirm("Reset all classes back to the original starter set? Your current classes will be replaced.")) {
        Store.resetSeed();
        refresh();
        toast("Reset to starter classes");
      }
    });
  }

  function setText(id, v) {
    const el = document.getElementById(id);
    if (el) el.textContent = v;
  }
})();
