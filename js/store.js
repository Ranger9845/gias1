/* ============================================================
   Gaia's Gifts — shared data store
   Persists class data in the browser (localStorage) so the
   owner dashboard and the public site read/write the same data.
   Includes JSON backup export/import so nothing is ever trapped.
   ============================================================ */

const Store = (() => {
  const KEY = "gaiasgifts.classes.v1";
  const PREF_KEY = "gaiasgifts.prefs.v1";

  // ---- Seed data (used the first time the site is opened) ----
  const SEED = [
    {
      id: "qigong",
      title: "Qigong",
      category: "Movement",
      instructor: "Guided Practitioner",
      icon: "🌬️",
      color: "linear-gradient(135deg,#4a8268,#2f5d46)",
      price: 20,
      unit: "per session",
      schedule: "First Monday monthly · 7:00–8:00 PM",
      duration: "60 minutes",
      location: "16 Broad St, Washington, NJ",
      capacity: 12,
      description:
        "Gentle, flowing movement paired with breath and intention to cultivate and balance your life-force energy. All levels and bodies welcome.",
      active: true,
    },
    {
      id: "breath-empowerment",
      title: "Breath Empowerment",
      category: "Energy",
      instructor: "Certified Facilitator",
      icon: "💨",
      color: "linear-gradient(135deg,#7b5ea7,#4a8268)",
      price: 25,
      unit: "per session",
      schedule: "Second Wednesday monthly · 6:30–8:00 PM",
      duration: "90 minutes",
      location: "16 Broad St, Washington, NJ",
      capacity: 15,
      description:
        "A transformative breathwork journey designed to release stored tension, elevate your vibration, and leave you clear, calm, and energized.",
      active: true,
    },
    {
      id: "food-wisdom",
      title: "Food Wisdom",
      category: "Wellness",
      instructor: "Herbalist & Guide",
      icon: "🌿",
      color: "linear-gradient(135deg,#4a8268,#c9a24b)",
      price: 30,
      unit: "per session",
      schedule: "Third Tuesday monthly · 6:00–7:30 PM",
      duration: "90 minutes",
      location: "16 Broad St, Washington, NJ",
      capacity: 10,
      description:
        "Explore the healing relationship between food, body, and spirit. Learn intuitive, nourishing approaches to eating that support whole-being wellness.",
      active: true,
    },
    {
      id: "conversations-with-crystals",
      title: "Conversations with Crystals",
      category: "Crystals",
      instructor: "Julia · Usui Reiki Master",
      icon: "💎",
      color: "linear-gradient(135deg,#b8a3d8,#7b5ea7)",
      price: 25,
      unit: "per session",
      schedule: "Last Thursday monthly · 7:00–8:30 PM",
      duration: "90 minutes",
      location: "16 Broad St, Washington, NJ",
      capacity: 14,
      description:
        "Learn to connect with the energy and meaning of crystals — how to choose, cleanse, charge, and work with stones to support your intentions and healing.",
      active: true,
    },
    {
      id: "reiki-healing",
      title: "Reiki Healing Circle",
      category: "Energy",
      instructor: "Julia & Colin · Reiki Masters",
      icon: "✨",
      color: "linear-gradient(135deg,#c98a9b,#7b5ea7)",
      price: 35,
      unit: "per session",
      schedule: "Every other Friday · 7:00–8:30 PM",
      duration: "90 minutes",
      location: "16 Broad St, Washington, NJ",
      capacity: 8,
      description:
        "A group energy-healing circle led by our Usui and Kundalini Reiki Masters. Receive gentle, restorative Reiki and learn to share it with others.",
      active: true,
    },
    {
      id: "intro-tarot",
      title: "Intro to Tarot & Oracle",
      category: "Crystals",
      instructor: "Resident Reader",
      icon: "🔮",
      color: "linear-gradient(135deg,#7b5ea7,#1f3a2e)",
      price: 30,
      unit: "per session",
      schedule: "Second Saturday monthly · 2:00–4:00 PM",
      duration: "2 hours",
      location: "16 Broad St, Washington, NJ",
      capacity: 12,
      description:
        "A friendly, beginner-welcome workshop on reading tarot and oracle cards as a tool for reflection, intuition, and personal guidance.",
      active: false,
    },
  ];

  const DEFAULT_PREFS = {
    // NOTE: this is a light gate for a small shop, not bank-grade security.
    // Change it any time from Dashboard → Settings.
    password: "gaia",
    shopName: "Gaia's Gifts",
  };

  function read() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) {
        localStorage.setItem(KEY, JSON.stringify(SEED));
        return clone(SEED);
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : clone(SEED);
    } catch (e) {
      return clone(SEED);
    }
  }

  function write(list) {
    localStorage.setItem(KEY, JSON.stringify(list));
  }

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function uid() {
    return "c-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6);
  }

  // ---- Public API ----
  return {
    CATEGORIES: ["Movement", "Energy", "Wellness", "Crystals", "Other"],

    all() { return read(); },

    active() { return read().filter((c) => c.active); },

    get(id) { return read().find((c) => c.id === id) || null; },

    save(item) {
      const list = read();
      if (item.id && list.some((c) => c.id === item.id)) {
        const i = list.findIndex((c) => c.id === item.id);
        list[i] = { ...list[i], ...item };
      } else {
        item.id = item.id || uid();
        list.push(item);
      }
      write(list);
      return item;
    },

    remove(id) {
      write(read().filter((c) => c.id !== id));
    },

    toggle(id) {
      const list = read();
      const c = list.find((x) => x.id === id);
      if (c) { c.active = !c.active; write(list); }
    },

    resetSeed() { write(clone(SEED)); },

    exportJSON() {
      return JSON.stringify(
        { exportedAt: new Date().toISOString(), classes: read() },
        null,
        2
      );
    },

    importJSON(text) {
      const data = JSON.parse(text);
      const list = Array.isArray(data) ? data : data.classes;
      if (!Array.isArray(list)) throw new Error("File does not contain a classes list.");
      // light validation
      list.forEach((c) => {
        if (!c.title) throw new Error("Every class needs a title.");
        if (!c.id) c.id = uid();
        if (typeof c.active !== "boolean") c.active = true;
      });
      write(list);
      return list.length;
    },

    // ---- Preferences (password / shop name) ----
    prefs() {
      try {
        const raw = localStorage.getItem(PREF_KEY);
        if (!raw) { localStorage.setItem(PREF_KEY, JSON.stringify(DEFAULT_PREFS)); return { ...DEFAULT_PREFS }; }
        return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
      } catch (e) { return { ...DEFAULT_PREFS }; }
    },
    savePrefs(p) {
      const next = { ...this.prefs(), ...p };
      localStorage.setItem(PREF_KEY, JSON.stringify(next));
      return next;
    },
  };
})();

// Shared HTML-escaping helper (used by public site + dashboard)
function escapeHtml(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Tiny toast helper shared across pages
function toast(msg, isError) {
  let el = document.querySelector(".toast");
  if (!el) {
    el = document.createElement("div");
    el.className = "toast";
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.toggle("error", !!isError);
  requestAnimationFrame(() => el.classList.add("show"));
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove("show"), 2600);
}
