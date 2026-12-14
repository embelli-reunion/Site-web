/**
 * EMBELLI'RÉUNION — Logique Front-End v4
 * - Sas d'entrée : feuilles animées (canvas), soufflées par la souris
 * - Portail : "Pourquoi nous" ou "Estimation"
 * - Assistant d'estimation en 4 étapes (données locales, bientôt Google Sheet)
 * - Thèmes saisonniers, filtres encyclopédie, formulaire WhatsApp / e-mail
 */

const CONTACT_WHATSAPP = "262692333946";
const CONTACT_EMAIL = "embelli.reunion@gmail.com";

/* ==========================================================================
   BASE DE VÉGÉTAUX (locale — sera reliée à votre Google Sheet plus tard)
   sap: 'irritante' => sève problématique (latex/résine) => 100 €/h
   sap: 'douce'     => sève qui ne coule pas (fruitiers)  => 75 €/h
   rate est modifiable ici en un seul endroit.
   ========================================================================== */
const SPECIES = [
  { id: "jacquier",     name: "Jacquier",             type: "arbre",   sap: "irritante", rate: 100, emoji: "🍈", note: "Sève laiteuse (latex) très collante et irritante : chanelles protégées, nettoyage soigneux des outils et du sol. Gros sujets = chantier lourd." },
  { id: "ficus",        name: "Ficus",                type: "arbre",   sap: "irritante", rate: 100, emoji: "🌳", note: "Latex irritant, bois dur et taille spectaculaire sur les sujets âgés : matériel renforcé et protection obligatoire." },
  { id: "araucaria",    name: "Araucaria",            type: "arbre",   sap: "irritante", rate: 100, emoji: "🌲", note: "Résine et aiguilles coupantes : grimpe délicate, chute de branches vertes lourdes. Sujets grands = majoration." },
  { id: "manguier",     name: "Manguier",             type: "arbre",   sap: "douce",     rate: 75,  emoji: "🥭", note: "Sève qui ne coule pas : taille de fructification et d'aération classiques. Idéal avant la saison des mangues." },
  { id: "letchi",       name: "Letchi",               type: "arbre",   sap: "douce",     rate: 75,  emoji: "🍒", note: "Taille douce après récolte pour garder la ramure basse et accessible." },
  { id: "faux-poivrier",name: "Faux poivrier",        type: "arbre",   sap: "douce",     rate: 75,  emoji: "🌿", note: "Bois souple, croissance rapide : entretien régulier conseillé." },
  { id: "avocatier",    name: "Avocatier",            type: "arbre",   sap: "douce",     rate: 75,  emoji: "🥑", note: "Aération de la couronne pour limiter l'humidité et les parasites." },
  { id: "agrumes",      name: "Agrumes (citronnier, oranger...)", type: "arbre", sap: "douce", rate: 75, emoji: "🍊", note: "Petits formats : taille de formation et de fructification rapide." },
  { id: "cocotier",     name: "Cocotier",             type: "palmier", sap: "irritante", rate: 100, emoji: "🥥", note: "Retrait des palmes sèches et des régimes de cocos (risque de chute). ⚠️ Tarif indicatif à confirmer ensemble." },
  { id: "latanier",     name: "Latanier",             type: "palmier", sap: "irritante", rate: 100, emoji: "🌴", note: "Palmier endémique à croissance lente : taille très douce. ⚠️ Tarif indicatif à confirmer ensemble." },
  { id: "autre-palmier",name: "Autre palmier",        type: "palmier", sap: "irritante", rate: 100, emoji: "🌴", note: "Fiche à venir. ⚠️ Tarif indicatif à confirmer ensemble." },
  { id: "autre-arbre",  name: "Autre arbre",          type: "arbre",   sap: "douce",     rate: 75,  emoji: "🌳", note: "Fiche à venir : décrivez l'arbre dans les précisions." }
];

// Durées indicatives (heures) par tranche de hauteur — ajustables ici
const HOURS = {
  taille:   { "h<5": 1.5, "h5-10": 3, "h10-15": 5, "h>15": 8 },
  abattage: { "h<5": 2,   "h5-10": 4, "h10-15": 6, "h>15": 10 }
};

const HEIGHTS = [
  { id: "h<5",    label: "Moins de 5 m",        hint: "Arbre jeune ou petit sujet" },
  { id: "h5-10",  label: "Entre 5 et 10 m",     hint: "Sujet adulte courant" },
  { id: "h10-15", label: "Entre 10 et 15 m",    hint: "Grand sujet" },
  { id: "h>15",   label: "Plus de 15 m",        hint: "Très grand sujet, accès corde" }
];

document.addEventListener("DOMContentLoaded", () => {
  initLeavesGate();
  initPortal();
  initSeasonThemes();
  initEncyclopediaFilters();
  initRevealOnScroll();
  initWizard();
  initBookingForm();
});

/* ==========================================================================
   1. CHAMP DE FEUILLES (canvas) — utilisé par le sas (marqué) et le portail (discret)
   ========================================================================== */
function attachLeafField(canvas, opts = {}) {
  const o = Object.assign(
    { count: 70, mouseRadius: 120, force: 2.2, fall: 1, alphaMin: 0.55, alphaMax: 0.9, swirl: 0.4 },
    opts
  );
  const ctx = canvas.getContext("2d");
  const COLORS = ["#2d5a3c", "#6b8f5e", "#9cb56e", "#b84a14", "#d9a24a", "#4b554e"];
  let leaves = [];
  const mouse = { x: -9999, y: -9999, vx: 0, vy: 0 };

  function resize() {
    canvas.width = canvas.clientWidth || canvas.parentElement.clientWidth;
    canvas.height = canvas.clientHeight || canvas.parentElement.clientHeight;
  }
  resize();
  window.addEventListener("resize", resize);

  function spawn(n) {
    for (let i = 0; i < n; i++) {
      leaves.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: 8 + Math.random() * 14,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.04,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (0.4 + Math.random() * 0.8) * o.fall,
        sway: Math.random() * Math.PI * 2,
        swaySpeed: 0.01 + Math.random() * 0.02,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        alpha: o.alphaMin + Math.random() * (o.alphaMax - o.alphaMin)
      });
    }
  }
  spawn(o.count);

  // La souris souffle : les feuilles proches sont repoussées et virevoltent
  const zone = canvas.parentElement || canvas;
  zone.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.vx = e.clientX - mouse.x;
    mouse.vy = e.clientY - mouse.y;
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });
  zone.addEventListener("mouseleave", () => { mouse.x = -9999; mouse.y = -9999; });
  // Sur mobile : un toucher souffle autour du point touché
  zone.addEventListener("touchmove", (e) => {
    const rect = canvas.getBoundingClientRect();
    const t = e.touches[0];
    mouse.x = t.clientX - rect.left;
    mouse.y = t.clientY - rect.top;
    mouse.vx = 6; mouse.vy = -2;
  }, { passive: true });

  function drawLeaf(l) {
    ctx.save();
    ctx.translate(l.x, l.y);
    ctx.rotate(l.angle);
    ctx.globalAlpha = l.alpha;
    ctx.fillStyle = l.color;
    ctx.beginPath();
    ctx.moveTo(0, -l.size);
    ctx.bezierCurveTo(l.size * 0.7, -l.size * 0.4, l.size * 0.7, l.size * 0.4, 0, l.size);
    ctx.bezierCurveTo(-l.size * 0.7, l.size * 0.4, -l.size * 0.7, -l.size * 0.4, 0, -l.size);
    ctx.fill();
    ctx.restore();
  }

  function burst() {
    leaves.forEach((l) => {
      const dx = l.x - canvas.width / 2;
      const dy = l.y - canvas.height / 2;
      const d = Math.max(1, Math.hypot(dx, dy));
      l.vx += (dx / d) * (6 + Math.random() * 8);
      l.vy += (dy / d) * (6 + Math.random() * 8) - 2;
      l.spin = (Math.random() - 0.5) * 0.5;
    });
  }

  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    leaves.forEach((l) => {
      const dx = l.x - mouse.x;
      const dy = l.y - mouse.y;
      const d = Math.hypot(dx, dy);
      if (d < o.mouseRadius) {
        const f = (o.mouseRadius - d) / o.mouseRadius;
        l.vx += (dx / Math.max(d, 1)) * f * o.force + mouse.vx * f * 0.12;
        l.vy += (dy / Math.max(d, 1)) * f * o.force + mouse.vy * f * 0.12 - f * 0.6;
        l.spin += f * 0.02;
      }
      l.sway += l.swaySpeed;
      l.vx *= 0.96;                                     // frottement de l'air
      l.vy = l.vy * 0.96 + 0.05 * o.fall;               // retombe doucement
      l.x += l.vx + Math.sin(l.sway) * o.swirl;
      l.y += l.vy;
      l.angle += l.spin;
      // rebouclage sur les bords
      if (l.y > canvas.height + 30) { l.y = -30; l.x = Math.random() * canvas.width; l.vy = (0.4 + Math.random() * 0.8) * o.fall; }
      if (l.x > canvas.width + 30) l.x = -30;
      if (l.x < -30) l.x = canvas.width + 30;
      drawLeaf(l);
    });
    mouse.vx *= 0.8; mouse.vy *= 0.8;
    requestAnimationFrame(tick);
  }
  tick();

  return { burst };
}

/* ==========================================================================
   1bis. SAS D'ENTRÉE : feuilles marquées — et PORTAIL : feuilles discrètes
   ========================================================================== */
function initLeavesGate() {
  const gate = document.getElementById("gate");
  const canvas = document.getElementById("leaves-canvas");
  if (!gate || !canvas) return;

  const field = attachLeafField(canvas, { count: 70, mouseRadius: 120, force: 2.2, fall: 1 });
  gate.__burst = field.burst;

  // Portail : mêmes feuilles, en plus rare, plus lentes et plus discrètes
  const portal = document.getElementById("portal");
  const portalCanvas = document.getElementById("portal-canvas");
  if (portal && portalCanvas) {
    attachLeafField(portalCanvas, { count: 18, mouseRadius: 90, force: 0.7, fall: 0.45, alphaMin: 0.22, alphaMax: 0.4, swirl: 0.25 });
  }
}

/* ==========================================================================
   2. ENTRÉE + PORTAIL (pourquoi nous / estimation)
   ========================================================================== */
function enterSite(destination) {
  document.body.dataset.view = destination === "estimate" ? "estimation" : "site";
  document.getElementById("site-header").hidden = false;
  document.getElementById("site-main").hidden = false;
  document.getElementById("site-footer").hidden = false;
  document.getElementById("portal").hidden = true;
  const target = destination === "estimate" ? "#estimation" : "#accueil";
  const el = document.querySelector(target);
  if (el) el.scrollIntoView({ behavior: "instant" });
}

function initPortal() {
  const enterBtn = document.getElementById("enter-btn");
  const gate = document.getElementById("gate");
  const portal = document.getElementById("portal");

  function openPortal() {
    gate.style.transition = "opacity 0.9s ease";
    gate.style.opacity = "0";
    setTimeout(() => { gate.hidden = true; }, 900);
    portal.hidden = false;
  }

  if (enterBtn) {
    enterBtn.addEventListener("click", () => {
      if (gate.__burst) gate.__burst(); // les feuilles s'envolent
      setTimeout(openPortal, 700);
    });
  }

  // Bouton retour : transition douce — le portail s'efface, les feuilles réapparaissent
  const backBtn = document.getElementById("portal-back");
  if (backBtn) {
    backBtn.addEventListener("click", () => {
      portal.style.transition = "opacity 0.7s ease";
      portal.style.opacity = "0";
      setTimeout(() => {
        portal.hidden = true;
        portal.style.opacity = "";
        gate.hidden = false;
        gate.style.opacity = "0";
        requestAnimationFrame(() => { gate.style.opacity = "1"; });
      }, 700);
    });
  }

  document.querySelectorAll(".portal-card").forEach((card) => {
    card.addEventListener("click", () => enterSite(card.dataset.destination));
  });

  // Le lien "Estimation" du menu bascule la vue aussi
  const navEstimate = document.querySelector("[data-nav-estimate]");
  if (navEstimate) {
    navEstimate.addEventListener("click", () => {
      document.body.dataset.view = "estimation";
    });
  }
}

/* ==========================================================================
   3. THÈMES SAISONNIERS
   ========================================================================== */
function initSeasonThemes() {
  const buttons = document.querySelectorAll(".theme-btn");
  const banner = document.getElementById("season-banner");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      document.documentElement.setAttribute("data-season", btn.dataset.setTheme);
      buttons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      if (banner) banner.hidden = btn.dataset.setTheme !== "cyclone";
    });
  });
}

/* ==========================================================================
   4. FILTRES ENCYCLOPÉDIE
   ========================================================================== */
function initEncyclopediaFilters() {
  const tabs = document.querySelectorAll(".wiki-tab");
  const cards = document.querySelectorAll(".wiki-card");
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const filter = tab.dataset.filter;
      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      cards.forEach((card) => {
        card.hidden = filter !== "all" && card.dataset.category !== filter;
      });
    });
  });
}

/* ==========================================================================
   5. APPARITION DOUCE DES SECTIONS (traversée de feuillage)
   ========================================================================== */
function initRevealOnScroll() {
  const els = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) { els.forEach((el) => el.classList.add("revealed")); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add("revealed"); io.unobserve(entry.target); }
    });
  }, { threshold: 0.12 });
  els.forEach((el) => io.observe(el));
}

/* ==========================================================================
   6. ASSISTANT D'ESTIMATION (4 étapes, sauvegarde locale)
   ========================================================================== */
const STORE_KEY = "embelli_estimation_v1";

function loadState() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch { return {}; }
}
function saveState(state) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { /* mode privé */ }
}

function initWizard() {
  const body = document.getElementById("wizard-body");
  const stepsEl = document.getElementById("wizard-steps");
  if (!body || !stepsEl) return;

  let state = loadState();
  if (!state.step) state.step = 1;

  function render() {
    saveState(state);
    stepsEl.querySelectorAll("li").forEach((li) => {
      li.classList.toggle("active", Number(li.dataset.step) === state.step);
      li.classList.toggle("done", Number(li.dataset.step) < state.step);
    });

    if (state.step === 1) renderSpecies(body, state, render);
    else if (state.step === 2) renderPrestation(body, state, render);
    else if (state.step === 3) renderHeight(body, state, render);
    else renderResult(body, state, render);
  }

  render();
}

function renderSpecies(body, state, render) {
  const selected = state.species || "";
  body.innerHTML = `
    <h3>1. Quel végétal voulez-vous faire entretenir ou abattre ?</h3>
    <div class="type-chips">
      <button type="button" class="type-chip ${state.typeFilter !== "palmier" ? "active" : ""}" data-type="arbre">🌳 Arbre</button>
      <button type="button" class="type-chip ${state.typeFilter === "palmier" ? "active" : ""}" data-type="palmier">🌴 Palmier</button>
    </div>
    <input type="search" id="species-search" class="species-search" placeholder="Rechercher un végétal (ex : letchi)..." value="${state.query || ""}" />
    <div class="species-grid" id="species-grid"></div>
    <p class="wizard-note">🌱 Cette liste sera bientôt reliée à mon Google Sheet : photo et fiche maison pour chaque végétal, avec les tarifs appliqués par le passé.</p>
  `;

  const grid = body.querySelector("#species-grid");
  const search = body.querySelector("#species-search");
  const typeFilter = state.typeFilter || "arbre";

  function draw() {
    const q = (search.value || "").trim().toLowerCase();
    state.query = search.value;
    saveState(state);
    grid.innerHTML = "";
    SPECIES
      .filter((s) => s.type === (state.typeFilter || "arbre"))
      .filter((s) => !q || s.name.toLowerCase().includes(q))
      .forEach((s) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "species-card" + (selected === s.id ? " selected" : "");
        card.innerHTML = `<span class="species-emoji">${s.emoji}</span><strong>${s.name}</strong><small>${s.sap === "irritante" ? "Sève problématique — 100 €/h" : "Sève sans souci — 75 €/h"}</small>`;
        card.addEventListener("click", () => {
          state.species = s.id;
          saveState(state);
          grid.querySelectorAll(".species-card").forEach((c) => c.classList.remove("selected"));
          card.classList.add("selected");
          setTimeout(() => { state.step = 2; render(); }, 350);
        });
        grid.appendChild(card);
      });
    if (!grid.children.length) grid.innerHTML = `<p class="wizard-note">Aucun végétal trouvé — choisissez « Autre » ou changez de recherche.</p>`;
  }

  search.addEventListener("input", draw);
  body.querySelectorAll(".type-chip").forEach((chip) => {
    chip.addEventListener("click", () => { state.typeFilter = chip.dataset.type; saveState(state); render(); });
  });
  draw();

  if (state.species) {
    const next = document.createElement("button");
    next.type = "button";
    next.className = "btn btn-outline wizard-next";
    next.textContent = "Continuer →";
    next.addEventListener("click", () => { state.step = 2; render(); });
    body.appendChild(next);
  }
}

function renderPrestation(body, state, render) {
  const sp = SPECIES.find((s) => s.id === state.species);
  body.innerHTML = `
    <button type="button" class="wizard-back">← Retour</button>
    <h3>2. Quelle prestation ? ${sp ? `<small class="wizard-species">${sp.emoji} ${sp.name}</small>` : ""}</h3>
    <div class="option-grid">
      <button type="button" class="option-card ${state.prestation === "taille" ? "selected" : ""}" data-value="taille">
        <span class="species-emoji">✂️</span><strong>Taille d'entretien</strong>
        <small>Élagage, aération, palmes sèches : l'arbre reste en place et en santé.</small>
      </button>
      <button type="button" class="option-card ${state.prestation === "abattage" ? "selected" : ""}" data-value="abattage">
        <span class="species-emoji">🪓</span><strong>Abattage</strong>
        <small>L'arbre doit partir : démontage sécurisé, section par section.</small>
      </button>
    </div>
  `;
  body.querySelector(".wizard-back").addEventListener("click", () => { state.step = 1; render(); });
  body.querySelectorAll(".option-card").forEach((card) => {
    card.addEventListener("click", () => {
      state.prestation = card.dataset.value;
      saveState(state);
      state.step = 3; render();
    });
  });
}

function renderHeight(body, state, render) {
  body.innerHTML = `
    <button type="button" class="wizard-back">← Retour</button>
    <h3>3. À quelle hauteur ?</h3>
    <p class="wizard-note">À l'œil, c'est normal de se tromper un peu — choisissez la tranche la plus proche.</p>
    <div class="option-grid">
      ${HEIGHTS.map((h) => `
        <button type="button" class="option-card ${state.height === h.id ? "selected" : ""}" data-value="${h.id}">
          <strong>${h.label}</strong><small>${h.hint}</small>
        </button>`).join("")}
    </div>
    <div class="form-group wizard-qty">
      <label for="qty">Nombre de sujets</label>
      <input type="number" id="qty" min="1" max="30" value="${state.qty || 1}" />
    </div>
  `;
  body.querySelector(".wizard-back").addEventListener("click", () => { state.step = 2; render(); });
  body.querySelectorAll(".option-card").forEach((card) => {
    card.addEventListener("click", () => {
      state.height = card.dataset.value;
      state.qty = Math.max(1, Number(body.querySelector("#qty").value) || 1);
      saveState(state);
      state.step = 4; render();
    });
  });
}

function renderResult(body, state, render) {
  const sp = SPECIES.find((s) => s.id === state.species);
  const h = HEIGHTS.find((x) => x.id === state.height);
  if (!sp || !h || !state.prestation) { state.step = 1; render(); return; }

  const qty = Math.max(1, state.qty || 1);
  const hours = HOURS[state.prestation][h.id] * qty;
  const low = Math.round((hours * sp.rate * 0.75) / 5) * 5;
  const high = Math.round((hours * sp.rate * 1.25) / 5) * 5;

  body.innerHTML = `
    <button type="button" class="wizard-back">← Retour</button>
    <h3>4. Votre estimation grossière</h3>
    <div class="estimate-summary">
      <div><span>Végétal</span><strong>${sp.emoji} ${sp.name} × ${qty}</strong></div>
      <div><span>Prestation</span><strong>${state.prestation === "abattage" ? "Abattage" : "Taille d'entretien"}</strong></div>
      <div><span>Hauteur</span><strong>${h.label}</strong></div>
      <div><span>Tarif horaire</span><strong>${sp.rate} €/h ${sp.sap === "irritante" ? "(sève problématique)" : "(sève sans souci)"}</strong></div>
      <div><span>Durée estimée</span><strong>≈ ${hours} h</strong></div>
    </div>
    <div class="estimate-price">
      <span>Fourchette indicative</span>
      <strong>${low} € – ${high} €</strong>
    </div>
    <p class="wizard-note">⚠️ Estimation basée sur mes critères de rentabilité, pas un devis. Plus vos informations sont précises (accès, contraintes, photos), plus le devis réel sera proche. La visite ou vos photos font foi.</p>
    <p class="wizard-note">📝 ${sp.note}</p>
    <div class="form-actions">
      <button type="button" class="btn btn-primary" id="est-whatsapp">📱 Envoyer par WhatsApp</button>
      <button type="button" class="btn btn-outline" id="est-email">✉️ Envoyer par e-mail</button>
    </div>
  `;
  body.querySelector(".wizard-back").addEventListener("click", () => { state.step = 3; render(); });

  const message = [
    "Bonjour Stéphane, une estimation réalisée sur votre site :",
    "",
    `Végétal : ${sp.name} × ${qty}`,
    `Prestation : ${state.prestation === "abattage" ? "Abattage" : "Taille d'entretien"}`,
    `Hauteur : ${h.label}`,
    `Fourchette affichée : ${low} € – ${high} € (${hours} h × ${sp.rate} €/h)`,
    "",
    "Je souhaite un devis réel. Je vous enverrai les photos par WhatsApp ou e-mail."
  ].join("\n");

  const wa = body.querySelector("#est-whatsapp");
  if (wa) wa.addEventListener("click", () => window.open(`https://wa.me/${CONTACT_WHATSAPP}?text=${encodeURIComponent(message)}`, "_blank", "noopener"));
  const mail = body.querySelector("#est-email");
  if (mail) mail.addEventListener("click", () => {
    const subject = `Estimation chantier — ${sp.name} (${state.prestation})`;
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
  });
}

/* ==========================================================================
   7. FORMULAIRE DE DEVIS (WhatsApp / e-mail)
   ========================================================================== */
function initBookingForm() {
  const form = document.getElementById("booking-form");
  const feedback = document.getElementById("form-feedback");
  if (!form) return;

  function prepareSubmit() {
    if (!form.checkValidity()) { form.reportValidity(); return null; }
    const constraints = Array.from(form.querySelectorAll('input[name="constraints"]:checked')).map((c) => c.value);
    return {
      lastName: form.lastName.value.trim(), firstName: form.firstName.value.trim(),
      address: form.address.value.trim(), phone: form.phone.value.trim(), email: form.email.value.trim(),
      treeType: form.treeType.value, notes: form.notes.value.trim(), constraints
    };
  }

  function buildMessage(d) {
    const lines = [
      "Bonjour Stéphane, je souhaite un devis d'élagage.",
      "",
      `Nom : ${d.firstName} ${d.lastName}`,
      `Adresse du lieu d'intervention : ${d.address}`,
      `Téléphone : ${d.phone}`
    ];
    if (d.email) lines.push(`E-mail : ${d.email}`);
    lines.push(`Type de végétaux : ${d.treeType}`);
    if (d.constraints.length) lines.push(`Contraintes signalées : ${d.constraints.join(", ")}`);
    if (d.notes) lines.push(`Précisions : ${d.notes}`);
    lines.push("", "Je vous enverrai les photos de l'arbre par WhatsApp ou e-mail.");
    return lines.join("\n");
  }

  const waBtn = document.getElementById("send-whatsapp-btn");
  if (waBtn) waBtn.addEventListener("click", () => {
    const d = prepareSubmit(); if (!d) return;
    window.open(`https://wa.me/${CONTACT_WHATSAPP}?text=${encodeURIComponent(buildMessage(d))}`, "_blank", "noopener");
  });
  const mailBtn = document.getElementById("send-email-btn");
  if (mailBtn) mailBtn.addEventListener("click", () => {
    const d = prepareSubmit(); if (!d) return;
    const subject = `Demande de devis élagage — ${d.firstName} ${d.lastName}`;
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(buildMessage(d))}`;
  });
}
