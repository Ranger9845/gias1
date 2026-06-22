/* Renders the public Classes page from the shared Store */
(function () {
  const grid = document.getElementById("classesGrid");
  const toolbar = document.getElementById("classFilters");
  if (!grid) return;

  let filter = "All";

  function meta(icon, text) {
    if (!text) return "";
    return `<div><span class="ic">${icon}</span><span>${escapeHtml(text)}</span></div>`;
  }

  function priceLabel(c) {
    if (c.price === 0 || c.price === "0") return `<span class="price">Free</span>`;
    const num = typeof c.price === "number" ? `$${c.price}` : escapeHtml(c.price);
    return `<span class="price">${num} <small>${escapeHtml(c.unit || "")}</small></span>`;
  }

  function card(c) {
    return `
      <article class="class-card">
        <div class="class-card__banner" style="background:${c.color || "linear-gradient(135deg,#4a8268,#7b5ea7)"}">
          <span>${c.icon || "✦"}</span>
          <span class="class-card__cat">${escapeHtml(c.category || "Class")}</span>
        </div>
        <div class="class-card__body">
          <h3 class="class-card__title">${escapeHtml(c.title)}</h3>
          ${c.instructor ? `<div class="class-card__instructor">with ${escapeHtml(c.instructor)}</div>` : ""}
          <p class="class-card__desc">${escapeHtml(c.description || "")}</p>
          <div class="class-card__meta">
            ${meta("🗓️", c.schedule)}
            ${meta("⏱️", c.duration)}
            ${meta("📍", c.location)}
            ${c.capacity ? meta("👥", `Up to ${c.capacity} guests`) : ""}
          </div>
          <div class="class-card__foot">
            ${priceLabel(c)}
            <a class="btn btn--primary btn--sm" href="contact.html?class=${encodeURIComponent(c.title)}">Reserve</a>
          </div>
        </div>
      </article>`;
  }

  function render() {
    const all = Store.active();
    const cats = ["All", ...Array.from(new Set(all.map((c) => c.category).filter(Boolean)))];

    // Filter chips
    toolbar.innerHTML = cats
      .map(
        (cat) =>
          `<button class="chip ${cat === filter ? "active" : ""}" data-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`
      )
      .join("");
    toolbar.querySelectorAll(".chip").forEach((b) =>
      b.addEventListener("click", () => {
        filter = b.dataset.cat;
        render();
      })
    );

    const shown = filter === "All" ? all : all.filter((c) => c.category === filter);

    if (!shown.length) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
        <h3>No classes posted yet</h3>
        <p>New offerings are added often — please check back soon or contact the shop.</p>
      </div>`;
      return;
    }
    grid.innerHTML = shown.map(card).join("");
  }

  render();
})();
