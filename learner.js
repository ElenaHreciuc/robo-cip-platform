/* public/js/learner.js */
(function () {
  "use strict";

  // =========================================================
  // Registry complet – TOATE modulele + TOATE paginile tale
  // pageHref = /resources/<fisier>.html
  // =========================================================
  const MODULES = window.InventopiaCatalog.modules;

  // =========================================================
  // Helpers
  // =========================================================
  const $ = (id) => document.getElementById(id);

  function getModuleIdFromQuery() {
    const url = new URL(window.location.href);
    const raw = (url.searchParams.get("moduleId") || "").trim();
    if (raw === "algoritmi-lingvistic") return "algoritmi-lingvistici";
    return raw || "algoritmi-lingvistici";
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[c]));
  }

  function clampInt(n, min, max) {
    const x = Number.isFinite(n) ? n : parseInt(n, 10);
    if (!Number.isFinite(x)) return min;
    return Math.max(min, Math.min(max, x));
  }

  function nowIso() {
    return new Date().toISOString();
  }

  function buildOpenLink(item, moduleId) {
    if (!item.pageHref) return "#";
    const url = new URL(item.pageHref, window.location.origin);
    url.searchParams.set("moduleId", moduleId);
    url.searchParams.set("missionId", item.missionId);
    url.searchParams.set("age", ageTrack);
    return url.pathname + url.search;
  }

  // =========================================================
  // Storage
  // =========================================================
  function storageKey(moduleId) {
    return `roboCip:module:${moduleId}`;
  }

  function loadState(moduleId) {
    try {
      const raw = localStorage.getItem(storageKey(moduleId));
      if (!raw) return { moduleId, missions: {}, updatedAt: nowIso() };
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.moduleId !== moduleId) throw new Error("bad");
      if (!parsed.missions || typeof parsed.missions!=="object" || Array.isArray(parsed.missions)) parsed.missions={};
      return parsed;
    } catch {
      return { moduleId, missions: {}, updatedAt: nowIso() };
    }
  }

  function saveState(moduleId, state) {
    state.updatedAt = nowIso();
    try {localStorage.setItem(storageKey(moduleId), JSON.stringify(state));$("learner-save-status").textContent="Autoevaluarea a fost salvată pe acest dispozitiv.";}catch {$("learner-save-status").textContent="Salvarea nu a reușit. Exportă lucrul din Portofoliul meu înainte de a închide pagina.";}
  }

  // =========================================================
  // Core
  // =========================================================
  const moduleId = getModuleIdFromQuery();
  const moduleDef = MODULES[moduleId];

  if (!moduleDef) {
    document.body.innerHTML = `<div style="padding:16px;font-family:system-ui">
      <h2>Modul necunoscut</h2>
      <p>Alege unul dintre modulele din catalog.</p>
      <p><a href="/modules.html">Înapoi la module</a></p>
    </div>`;
    return;
  }

  let state = loadState(moduleId);

  const ageTrack = new URL(window.location.href).searchParams.get("age") || (()=>{try{return localStorage.getItem("roboCip:ageTrack")}catch{return null}})() || "7-8";
  const ageLabels = {"7-8":"7–8 ani · Descopăr","8-9":"8–9 ani · Construiesc","9-10":"9–10 ani · Investighez"};
  const selectedAgeLabel = ageLabels[ageTrack] || ageLabels["7-8"];

  function renderHero() {
    $("module-title").textContent = moduleDef.title;
    $("module-subtitle").textContent = moduleDef.subtitle;
    $("module-hero-tag").textContent = moduleDef.heroTag + " · " + selectedAgeLabel;

    const img = $("module-hero-image");
    img.src = moduleDef.heroImage;
    img.alt = `ROBO-CIP în modulul: ${moduleDef.title}`;
    img.onerror = () => { img.onerror = null; img.src = "/assets/img/robo_hero.png"; };
  }

  function computeProgress() {
    const total = moduleDef.items.length;
    let doneCount = 0, starSum = 0;
    for (const it of moduleDef.items) {
      const ms = state.missions[it.missionId];
      if (ms?.done) doneCount++;
      starSum += clampInt(ms?.stars ?? 0, 0, 3);
    }
    const pct = total ? Math.round((doneCount / total) * 100) : 0;
    return { total, doneCount, pct, starSum };
  }

  function renderProgress() {
    const { total, doneCount, pct, starSum } = computeProgress();
    $("module-progress-label").textContent = `Progres modul: ${doneCount}/${total} resurse (${pct}%)`;
    $("module-progress-fill").style.width = `${pct}%`;
    const bar=document.querySelector("[role=progressbar]");bar.setAttribute("aria-valuemax",String(total));bar.setAttribute("aria-valuenow",String(doneCount));

    const badges = $("module-badges");
    badges.innerHTML = "";
    const b1 = document.createElement("span");
    b1.className = "badge";
    b1.textContent = `★ total: ${starSum}`;
    badges.appendChild(b1);

    const b2 = document.createElement("span");
    b2.className = "badge";
    b2.textContent = `✓ terminate: ${doneCount}`;
    badges.appendChild(b2);
  }

  // Modal
  let modalMissionId = null;

  function ensureMissionState(missionId) {
    if (!state.missions[missionId]) state.missions[missionId] = { done: false, stars: 0, updatedAt: nowIso() };
    return state.missions[missionId];
  }

  function closeModal() {
    const backdrop = $("modal-backdrop");
    backdrop.style.display = "none";
    document.body.style.overflow = "";
    document.onkeydown = null;
    backdrop.setAttribute("aria-hidden","true");
    document.querySelector(`[data-mission-id="${modalMissionId}"] button[data-action="open"]`)?.focus();
  }

  function renderModalStars() {
    const row = $("modal-stars");
    row.innerHTML = "";
    const ms = state.missions[modalMissionId] || { done: false, stars: 0 };
    const current = clampInt(ms.stars ?? 0, 0, 3);

    for (let n = 0; n <= 3; n++) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "star-btn";
      b.setAttribute("aria-pressed", String(n === current));
      b.textContent = n === 0 ? "0" : "★".repeat(n);
      b.onclick = () => setStars(modalMissionId, n);
      row.appendChild(b);
    }
  }

  function renderModalStatus() {
    const ms = state.missions[modalMissionId] || { done: false, stars: 0 };
    const stars = clampInt(ms.stars ?? 0, 0, 3);
    const starsText = stars ? "★".repeat(stars) : "—";
    $("modal-status").textContent = `${ms.verified ? "Verificat în activitate" : ms.done ? "Completat · autoevaluare" : "În lucru"} · ${starsText}`;

    const btn = $("modal-done-toggle");
    btn.textContent = ms.selfDone ? "Autoevaluare: gata ✓" : "Autoevaluare: în lucru";
    btn.onclick = () => toggleDone(modalMissionId);
  }

  function openModal(missionId) {
    const item = moduleDef.items.find((x) => x.missionId === missionId);
    if (!item) return;
    modalMissionId = missionId;

    $("modal-title").textContent = item.pill;
    $("modal-creative").textContent = item.creative || "";

    const resWrap = $("modal-resources");
    const resButtons = $("resource-buttons");
    resButtons.innerHTML = "";

    if (item.pageHref) {
      const a0 = document.createElement("a");
      a0.className = "resource-btn";
      a0.href = buildOpenLink(item, moduleId);
      a0.target = item.missionId === "masina-transformari" ? "_self" : "_blank";
      a0.rel = "noopener";
      a0.textContent = "Deschide activitatea";
      resButtons.appendChild(a0);
    }

    (item.resources || []).forEach((r) => {
      const a = document.createElement("a");
      a.className = "resource-btn";
      a.href = r.href;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = r.label;
      resButtons.appendChild(a);
    });

    resWrap.style.display = resButtons.children.length ? "" : "none";

    renderModalStars();
    renderModalStatus();

    const backdrop = $("modal-backdrop");
    backdrop.style.display = "flex";
    backdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    $("modal-close").onclick = closeModal;
    backdrop.onclick = (e) => { if (e.target === backdrop) closeModal(); };
    $("modal-close").focus();
    document.onkeydown = (e) => {if(e.key==="Escape")closeModal();if(e.key==="Tab"){const nodes=[...backdrop.querySelectorAll("a[href],button:not([disabled])")];const first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}};
  }

  function toggleDone(missionId) {
    const ms = ensureMissionState(missionId);
    ms.selfDone = !(ms.selfDone??false);
    ms.done=ms.selfDone||ms.verified===true;
    ms.source="self";
    ms.updatedAt = nowIso();
    saveState(moduleId, state);
    renderAll();
    if (modalMissionId === missionId) { renderModalStars(); renderModalStatus(); }
  }

  function setStars(missionId, stars) {
    const ms = ensureMissionState(missionId);
    ms.stars = clampInt(stars, 0, 3);
    ms.updatedAt = nowIso();
    saveState(moduleId, state);
    renderAll();
    if (modalMissionId === missionId) { renderModalStars(); renderModalStatus(); }
  }

  function renderCards() {
    const grid = $("resources-grid");
    grid.innerHTML = "";

    for (const item of moduleDef.items) {
      const ms = state.missions[item.missionId] || { done: false, stars: 0 };
      const stars = clampInt(ms.stars ?? 0, 0, 3);
      const starsText = stars ? "★".repeat(stars) : "—";
      const doneText = ms.verified ? "Verificat în activitate" : ms.done ? "Completat · autoevaluare" : "În lucru";

      const bulletsHtml = (item.bullets || []).map((b) => `<li>${escapeHtml(b)}</li>`).join("");
      const openHref = buildOpenLink(item, moduleId);
      const openTarget = item.missionId === "masina-transformari" ? "_self" : "_blank";

      const card = document.createElement("article");
      card.className = `module-card ${moduleDef.cardClass || ""}`;
      card.dataset.missionId = item.missionId;
      if (moduleId === "programare-vizuala" && item.missionId === "scratchjr-steam") card.classList.add("last-centered-sunete");
      if (moduleId === "proiectare-3d" && item.missionId === "masina-transformari") card.classList.add("last-centered-3d");

      card.innerHTML = `
        <div class="module-header-row">
          <span class="module-pill">${escapeHtml(item.pill)}</span>
          <span class="module-mini-label">${escapeHtml(item.miniLabel)}</span>
        </div>

        <div class="module-visual">
          <img src="${escapeHtml(item.image)}" alt="" loading="lazy" decoding="async">
        </div>

        <p class="module-tagline">${escapeHtml(item.tagline)}</p>
        <ul class="module-bullets">${bulletsHtml}</ul>

        <div class="module-footer-row" style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:10px;">
          <span class="mission-chip">${doneText} · ${starsText}</span>
          <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;">
            <a class="module-link" href="${escapeHtml(openHref)}" target="${openTarget}" rel="noopener">Intră în activitate</a>
            <button type="button" class="module-link" data-action="open">Deschide detalii</button>
            <button type="button" class="mission-done-btn" data-action="toggleDone">
              ${ms.selfDone ? "Autoevaluare: gata ✓" : "Autoevaluare: în lucru"}
            </button>
          </div>
        </div>
      `;

      const img = card.querySelector("img");
      img.onerror = () => { img.onerror = null; img.src = "/assets/img/robo_hero.png"; };
      grid.appendChild(card);
    }

    grid.onclick = (e) => {
      const btn = e.target.closest("button[data-action]");
      if (!btn) return;
      const card = btn.closest("article[data-mission-id]");
      if (!card) return;
      const missionId = card.dataset.missionId;
      if (btn.dataset.action === "open") openModal(missionId);
      if (btn.dataset.action === "toggleDone") toggleDone(missionId);
    };
  }

  function renderAll() {
    for(const it of moduleDef.items){const r=InventopiaStore.read(localStorage,InventopiaStore.prefix+it.missionId+":"+ageTrack,null);if(!r&&state.missions[it.missionId]?.source==="activity"&&state.missions[it.missionId]?.age!==ageTrack){state.missions[it.missionId]={...state.missions[it.missionId],done:false,verified:false};}if(r&&r.version===1&&r.id===it.missionId)state.missions[it.missionId]={...(state.missions[it.missionId]||{}),done:r.completed===true||state.missions[it.missionId]?.selfDone===true,verified:r.verified===true};}
    renderHero();
    renderProgress();
    renderCards();
  }

  function init() {
    const backdrop = $("modal-backdrop");
    if (backdrop) backdrop.style.display = "none";
    renderAll();
  }

  window.addEventListener("storage",()=>{state=loadState(moduleId);renderAll()});
  window.addEventListener("focus",()=>{state=loadState(moduleId);renderAll()});
  document.querySelector(".module-back-link").href="/modules.html?age="+ageTrack;
  init();
})();
