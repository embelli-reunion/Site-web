/**
 * EMBELLI'RÉUNION — Logique Front-End v6
 * - Portail d'entrée (feuilles discrètes) puis feuilles en fond sur tout le site
 * - Une seule page : onglets de navigation + surbrillance au défilement (scrollspy)
 * - Fiches devis à onglets + formulaire de contact (WhatsApp / e-mail)
 * - Filtres encyclopédie
 */

const CONTACT_WHATSAPP = "262692333946";
const CONTACT_EMAIL = "embelli.reunion@gmail.com";

/* ==========================================================================
   BASE DE VÉGÉTAUX (locale — sera reliée à votre Google Sheet plus tard)
   sap: 'irritante' => sève problématique (latex/résine) => 100 €/h
   sap: 'douce'     => sève qui ne coule pas (fruitiers)  => 75 €/h
   ========================================================================== */
const SPECIES = [
  { id: "jacquier",      name: "Jacquier",      type: "arbre",   sap: "irritante", rate: 100, emoji: "🍈", note: "Sève laiteuse (latex) très collante et irritante : chanelles protégées, nettoyage soigneux des outils et du sol." },
  { id: "ficus",         name: "Ficus",         type: "arbre",   sap: "irritante", rate: 100, emoji: "🌳", note: "Latex irritant, bois dur : matériel renforcé et protection obligatoire." },
  { id: "araucaria",     name: "Araucaria",     type: "arbre",   sap: "irritante", rate: 100, emoji: "🌲", note: "Résine et aiguilles coupantes : chute de branches vertes lourdes." },
  { id: "manguier",      name: "Manguier",      type: "arbre",   sap: "douce",     rate: 75,  emoji: "🥭", note: "Sève qui ne coule pas : taille de fructification et d'aération classiques." },
  { id: "letchi",        name: "Letchi",        type: "arbre",   sap: "douce",     rate: 75,  emoji: "🍒", note: "Taille douce après récolte pour garder la ramure basse et accessible." },
  { id: "faux-poivrier", name: "Faux poivrier", type: "arbre",   sap: "douce",     rate: 75,  emoji: "🌿", note: "Bois souple, croissance rapide : entretien régulier conseillé." },
  { id: "avocatier",     name: "Avocatier",     type: "arbre",   sap: "douce",     rate: 75,  emoji: "🥑", note: "Aération de la couronne pour limiter l'humidité et les parasites." },
  { id: "agrumes",       name: "Agrumes",       type: "arbre",   sap: "douce",     rate: 75,  emoji: "🍊", note: "Petits formats : taille de formation et de fructification rapide." },
  { id: "cocotier",      name: "Cocotier",      type: "palmier", sap: "irritante", rate: 100, emoji: "🥥", note: "Retrait des palmes sèches et des régimes de cocos (risque de chute)." },
  { id: "latanier",      name: "Latanier",      type: "palmier", sap: "irritante", rate: 100, emoji: "🌴", note: "Palmier endémique à croissance lente : taille très douce." },
  { id: "autre-arbre",   name: "Arbre (autre)", type: "arbre",   sap: "douce",     rate: 75,  emoji: "🌳", note: "Végétal non identifié : fiche à établir ensemble." },
  { id: "autre-palmier", name: "Palmier (autre)", type: "palmier", sap: "irritante", rate: 100, emoji: "🌴", note: "Végétal non identifié : fiche à établir ensemble." }
];

const HEIGHTS = [
  { id: "h<5",    label: "Moins de 5 m" },
  { id: "h5-10",  label: "Entre 5 et 10 m" },
  { id: "h10-15", label: "Entre 10 et 15 m" },
  { id: "h>15",   label: "Plus de 15 m" }
];

const DIAMETERS = [
  { id: "d<30",    label: "Moins de 30 cm" },
  { id: "d30-60",  label: "Entre 30 et 60 cm" },
  { id: "d60-100", label: "Entre 60 cm et 1 m" },
  { id: "d>100",   label: "Plus de 1 m" }
];

const CONSTRAINTS = ["Mobilier aux alentours", "Fils de téléphone", "Fils électrique"];

const HEURISTIC_VOLUME = { "h<5": 2, "h5-10": 5, "h10-15": 9, "h>15": 14 };
const HEURISTIC_DIAM = { "d<30": 0.7, "d30-60": 1, "d60-100": 1.3, "d>100": 1.6 };

document.addEventListener("DOMContentLoaded", () => {
  // Crépuscule / nuit / aube (ou choix manuel de test)
  initNightMode();
  initTodTester();
  // Fond de feuilles sur tout le site : très discret, la lecture d'abord
  const mobile = window.innerWidth < 700 || /Android|iPhone|iPad|Mobi/i.test(navigator.userAgent);
  attachLeafField(document.getElementById("leaves-bg"), {
    count: mobile ? 12 : 22, mouseRadius: 80, force: 0.25, fall: 0.35, alphaMin: 0.1, alphaMax: 0.18, swirl: 0.2, listenOnWindow: true, glow: true
  });
  // Portail : feuilles un peu plus présentes, et lumières la nuit
  attachLeafField(document.getElementById("portal-canvas"), {
    count: mobile ? 12 : 18, mouseRadius: 90, force: 0.7, fall: 0.45, alphaMin: 0.22, alphaMax: 0.4, swirl: 0.25, glow: true
  });
  initPortal();
  initNavScrollSpy();
  initEncyclopediaFilters();
  initRevealOnScroll();
  initFiches();
  initBookingForm();
  initMentions();
});

/* ==========================================================================
   7. MENTIONS LÉGALES — s'affiche comme une page, navigation conservée
   ========================================================================== */
function initMentions() {
  const page = document.getElementById("mentions-legales");
  const link = document.getElementById("mentions-link");
  const back = document.getElementById("mentions-back");
  const main = document.getElementById("site-main");
  const footer = document.querySelector(".site-footer");
  if (!page || !link || !main || !footer) return;

  link.addEventListener("click", (e) => {
    e.preventDefault();
    main.hidden = true;
    footer.hidden = true;
    page.hidden = false;
    window.scrollTo({ top: 0, behavior: "instant" });
  });
  if (back) {
    back.addEventListener("click", () => {
      page.hidden = true;
      main.hidden = false;
      footer.hidden = false;
    });
  }
}

/* ==========================================================================
   1. CHAMP DE FEUILLES — formes réalistes (pétiole, limbe asymétrique, nervure)
   ========================================================================== */
const LEAF_COLORS = [
  ["#2d5a3c", "#1e3d29"], ["#6b8f5e", "#4c6b41"], ["#9cb56e", "#7a9552"],
  ["#b84a14", "#8f370e"], ["#d9a24a", "#b3812f"]
];
const NIGHT_LEAF_COLORS = [
  ["#3d6b4f", "#24422f"], ["#5a7d68", "#3c5945"], ["#7d9a6a", "#5d7a4c"],
  ["#8a5a2e", "#6a431f"]
];

const DUSK_LEAF_COLORS = [
  ["#7a6b3a", "#55491f"], ["#a3742e", "#7a5520"], ["#5d7a4c", "#3f5c33"],
  ["#8f5a2e", "#6a431f"]
];
const DAWN_LEAF_COLORS = [
  ["#c98a5a", "#9a5f33"], ["#d9a24a", "#b3812f"], ["#8a5a2e", "#6a431f"],
  ["#7a6b3a", "#55491f"]
];

// Aube (5h – 5h30, quand le soleil se lève), jour, crépuscule (18h – 19h) puis nuit (19h – 7h)
// Un choix manuel (boutons de test) est mémorisé dans la session et prime sur l'horloge
function initNightMode() {
  const override = sessionStorage.getItem("embelli_tod");
  if (override) {
    document.documentElement.setAttribute("data-tod", override);
    return;
  }
  const now = new Date();
  const t = now.getHours() + now.getMinutes() / 60;
  if (t >= 19 || t < 5) document.documentElement.setAttribute("data-tod", "night");
  else if (t < 5.5) document.documentElement.setAttribute("data-tod", "dawn");
  else if (t >= 18) document.documentElement.setAttribute("data-tod", "dusk");
}

// Petits boutons de test des ambiances (en bas à droite)
function initTodTester() {
  const tester = document.getElementById("tod-tester");
  if (!tester) return;
  const current = document.documentElement.getAttribute("data-tod") || "day";
  tester.querySelectorAll("button").forEach((btn) => {
    const value = btn.dataset.todSet;
    btn.classList.toggle("active", value === current);
    btn.addEventListener("click", () => {
      if (value === "auto") sessionStorage.removeItem("embelli_tod");
      else sessionStorage.setItem("embelli_tod", value);
      location.reload();
    });
  });
}

function attachLeafField(canvas, opts = {}) {
  if (!canvas) return;
  // Accessibilité : pas d'animation si l'utilisateur préfère réduire les mouvements
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const night = document.documentElement.getAttribute("data-tod") === "night";
  const dusk = document.documentElement.getAttribute("data-tod") === "dusk";
  const dawn = document.documentElement.getAttribute("data-tod") === "dawn";
  const palette = night ? NIGHT_LEAF_COLORS : dusk ? DUSK_LEAF_COLORS : dawn ? DAWN_LEAF_COLORS : LEAF_COLORS;
  const o = Object.assign(
    { count: 18, mouseRadius: 90, force: 0.7, fall: 0.45, alphaMin: 0.22, alphaMax: 0.4, swirl: 0.25, listenOnWindow: false, glow: false },
    opts
  );
  const ctx = canvas.getContext("2d");
  let leaves = [];
  const mouse = { x: -9999, y: -9999, vx: 0, vy: 0 };

  // Nuit : 3 halos de lampadaires, étoiles scintillantes et quelques lucioles
  const glow = [];
  if (o.glow && night) {
    [[0.18, 0.75], [0.52, 0.4], [0.85, 0.7]].forEach(([fx, fy]) => {
      glow.push({ type: "lamp", fx: fx, fy: fy, r: 110 + Math.random() * 60, phase: Math.random() * 6.28 });
    });
    for (let i = 0; i < 36; i++) {
      glow.push({ type: "star", fx: Math.random(), fy: Math.random() * 0.9, size: 0.8 + Math.random() * 1.2, phase: Math.random() * 6.28, speed: 0.5 + Math.random() });
    }
    for (let i = 0; i < 6; i++) {
      glow.push({ type: "fly", fx: Math.random(), fy: 0.2 + Math.random() * 0.7, t: Math.random() * 100, phase: Math.random() * 6.28 });
    }
  }
  // Aube : un grand halo de soleil qui se lève, bas sur l'horizon
  if (o.glow && dawn) {
    glow.push({ type: "lamp", fx: 0.5, fy: 1.02, r: 240, phase: 0, a: 1.8 });
  }

  function drawGlow() {
    if (!glow.length) return;
    const t = performance.now() / 1000;
    for (const g of glow) {
      if (g.type === "lamp") {
        const x = g.fx * canvas.width, y = g.fy * canvas.height;
        const flick = 0.75 + 0.25 * Math.sin(t * 2 + g.phase);
        const rad = ctx.createRadialGradient(x, y, 0, x, y, g.r);
        rad.addColorStop(0, "rgba(255, 196, 120, " + (0.2 * flick * (g.a || 1)).toFixed(3) + ")");
        rad.addColorStop(1, "rgba(255, 196, 120, 0)");
        ctx.fillStyle = rad;
        ctx.fillRect(x - g.r, y - g.r, g.r * 2, g.r * 2);
      } else if (g.type === "star") {
        ctx.globalAlpha = 0.08 + 0.25 * (0.5 + 0.5 * Math.sin(t * g.speed + g.phase));
        ctx.fillStyle = "#cfe0ff";
        ctx.beginPath();
        ctx.arc(g.fx * canvas.width, g.fy * canvas.height, g.size, 0, 6.28);
        ctx.fill();
      } else {
        g.t += 0.004;
        const x = (g.fx + 0.08 * Math.sin(g.t + g.phase)) * canvas.width;
        const y = (g.fy + 0.1 * Math.cos(g.t * 0.8 + g.phase)) * canvas.height;
        ctx.globalAlpha = 0.15 + 0.6 * Math.max(0, Math.sin(t * 1.5 + g.phase));
        ctx.fillStyle = "#ffd27a";
        ctx.beginPath();
        ctx.arc(x, y, 1.6, 0, 6.28);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  function resize() {
    canvas.width = canvas.clientWidth || window.innerWidth;
    canvas.height = canvas.clientHeight || window.innerHeight;
  }
  resize();
  window.addEventListener("resize", resize);

  function spawn(n) {
    for (let i = 0; i < n; i++) {
      const [c1, c2] = palette[Math.floor(Math.random() * palette.length)];
      const size = 9 + Math.random() * 15;
      const width = 0.38 + Math.random() * 0.22;
      leaves.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: size,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.03,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (0.4 + Math.random() * 0.8) * o.fall,
        sway: Math.random() * Math.PI * 2,
        swaySpeed: 0.008 + Math.random() * 0.018,
        alpha: o.alphaMin + Math.random() * (o.alphaMax - o.alphaMin),
        sprite: makeSprite(c1, c2, size, width)
      });
    }
  }
  spawn(o.count);

  // La souris souffle : écoute globale ou locale selon le champ
  if (o.listenOnWindow) {
    window.addEventListener("mousemove", (e) => {
      mouse.vx = e.clientX - mouse.x;
      mouse.vy = e.clientY - mouse.y;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });
  } else {
    const zone = canvas.parentElement || canvas;
    zone.addEventListener("mousemove", (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.vx = e.clientX - mouse.x;
      mouse.vy = e.clientY - mouse.y;
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });
    zone.addEventListener("mouseleave", () => { mouse.x = -9999; mouse.y = -9999; });
    zone.addEventListener("touchmove", (e) => {
      const rect = canvas.getBoundingClientRect();
      const t = e.touches[0];
      mouse.x = t.clientX - rect.left;
      mouse.y = t.clientY - rect.top;
      mouse.vx = 6; mouse.vy = -2;
    }, { passive: true });
  }

  // Chaque feuille est pré-dessinée UNE fois dans un petit canvas (sprite) :
  // à chaque image, un simple drawImage au lieu de courbes + dégradé recalculés.
  function makeSprite(color1, color2, size, widthRatio) {
    const pad = Math.ceil(size * 1.4);
    const img = document.createElement("canvas");
    img.width = pad * 2;
    img.height = pad * 2;
    const g = img.getContext("2d");
    g.translate(pad, pad);
    const w = size * widthRatio;
    g.strokeStyle = color2;
    g.lineWidth = Math.max(1, size * 0.08);
    g.beginPath(); g.moveTo(0, size); g.lineTo(0, size * 1.3); g.stroke();
    const grad = g.createLinearGradient(0, size, 0, -size);
    grad.addColorStop(0, color2); grad.addColorStop(1, color1);
    g.fillStyle = grad;
    g.beginPath(); g.moveTo(0, size);
    g.bezierCurveTo(-w * 1.1, size * 0.5, -w * 0.75, -size * 0.4, 0, -size);
    g.bezierCurveTo(w * 0.9, -size * 0.35, w * 1.05, size * 0.45, 0, size);
    g.fill();
    g.globalAlpha = 0.7;
    g.lineWidth = 1;
    g.beginPath(); g.moveTo(0, size * 0.92);
    g.quadraticCurveTo(w * 0.1, 0, 0, -size * 0.9); g.stroke();
    return { img: img, pad: pad };
  }

  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawGlow();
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
      // Rotation amortie et plafonnée : elle ne peut pas s'emballer avec le temps
      l.spin *= 0.99;
      l.spin = Math.max(-0.05, Math.min(0.05, l.spin));
      l.vx *= 0.96;
      l.vy = l.vy * 0.96 + 0.05 * o.fall;
      l.x += l.vx + Math.sin(l.sway) * o.swirl;
      l.y += l.vy;
      l.angle += l.spin;
      if (l.y > canvas.height + 30) { l.y = -30; l.x = Math.random() * canvas.width; l.vy = (0.4 + Math.random() * 0.8) * o.fall; }
      if (l.x > canvas.width + 30) l.x = -30;
      if (l.x < -30) l.x = canvas.width + 30;
      // Rendu : un simple drawImage (rapide)
      ctx.globalAlpha = l.alpha;
      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.rotate(l.angle);
      ctx.drawImage(l.sprite.img, -l.sprite.pad, -l.sprite.pad);
      ctx.restore();
    });
    ctx.globalAlpha = 1;
    mouse.vx *= 0.8; mouse.vy *= 0.8;
    requestAnimationFrame(tick);
  }
  tick();
}

/* ==========================================================================
   2. NAVIGATION (une page, ancres #section + surbrillance au défilement)
   Les liens sont de vraies ancres : l'URL affiche #accueil, #estimation...
   scroll-behavior (CSS) rend le défilement doux, scroll-margin-top compense
   l'en-tête collant. Le JS ne gère que la surbrillance de l'onglet actif.
   ========================================================================== */
function enterSite(anchor) {
  const portal = document.getElementById("portal");
  if (portal && !portal.hidden) {
    portal.style.transition = "opacity 0.8s ease";
    portal.style.opacity = "0";
    setTimeout(() => { portal.hidden = true; }, 800);
  }
  if (anchor) {
    const el = document.getElementById(anchor);
    if (el) el.scrollIntoView({ behavior: "instant" });
  }
}

function initPortal() {
  document.querySelectorAll(".portal-card").forEach((card) => {
    card.addEventListener("click", () => enterSite(card.dataset.destination));
  });
}

function initNavScrollSpy() {
  const links = Array.from(document.querySelectorAll("[data-scroll]"));
  const sections = links
    .map((l) => document.getElementById(l.dataset.scroll))
    .filter(Boolean);

  // Surbrillance de l'onglet selon la section visible
  function update() {
    const offset = 120; // hauteur de l'en-tête collant
    let current = sections[0];
    sections.forEach((s) => {
      if (s.getBoundingClientRect().top <= offset) current = s;
    });
    // bas de page : dernier onglet actif
    if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 40) {
      current = sections[sections.length - 1];
    }
    links.forEach((l) => l.classList.toggle("active", l.dataset.scroll === current.id));
  }
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("hashchange", update);
  update();
}

/* ==========================================================================
   3. FILTRES ENCYCLOPÉDIE (avec mention adaptée à l'onglet)
   ========================================================================== */
const WIKI_NOTES = {
  fruitiers: "Un fruitier bien aéré laisse passer le soleil : moins d'humidité, moins de parasites, et des fruits plus sains.",
  palmiers: "Une couronne débarrassée de ses palmes sèches et de ses régimes, c'est moins de risques au-dessus de vos têtes.",
  ornementaux: "La taille douce respecte le port naturel : l'arbre garde sa silhouette, sa floraison et sa vigueur.",
  racinaire: "On regarde la cime, mais l'essentiel se joue sous nos pieds : le sol est la mémoire cachée de l'arbre.",
  nuisibles: "La plupart des invasions naissent d'un déséquilibre : aérer la ramure et ramasser les fruits tombés suffisent souvent.",
  sol: "Un sol vivant est la fondation du jardin : broyat, compost et vers de terre nourrissent l'arbre en profondeur.",
  endemique: "Les endémiques poussent lentement : chaque taille douce compte pour préserver ce patrimoine."
};

function initEncyclopediaFilters() {
  const tabs = document.querySelectorAll(".wiki-tab");
  const cards = document.querySelectorAll(".wiki-card");
  const note = document.getElementById("wiki-note");
  const applyFilter = (filter) => {
    cards.forEach((card) => {
      card.hidden = card.dataset.category !== filter;
    });
    if (note && WIKI_NOTES[filter]) note.textContent = WIKI_NOTES[filter];
  };
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      applyFilter(tab.dataset.filter);
    });
  });
  // Au chargement : seul l'onglet actif est affiché (pas de vue « Tout voir »)
  const active = document.querySelector(".wiki-tab.active");
  if (active) applyFilter(active.dataset.filter);
}

/* ==========================================================================
   5. APPARITION DOUCE DES SECTIONS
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
   6. FICHES DEVIS À ONGLETS
   ========================================================================== */
const STORE_KEY = "embelli_fiches_v1";

function loadFiches() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || null; } catch { return null; }
}
function saveFiches(state) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { /* mode privé */ }
}

function newFiche(index) {
  return { id: "fiche-" + Date.now() + "-" + index, step: 0, answers: {} };
}

const STEP_ORDER = ["vegetal", "prestation", "hauteur", "diametre", "volume", "contraintes", "evacuation"];
const STEP_LABELS = {
  vegetal: "Identification", prestation: "Prestation", hauteur: "Hauteur estimée",
  diametre: "Diamètre à la base", volume: "Volume estimé", contraintes: "Contraintes", evacuation: "Évacuation"
};

function ficheSpecies(f) {
  return (f.answers.vegetal && SPECIES.find((s) => s.id === f.answers.vegetal)) || null;
}

function ficheComplete(f) {
  const a = f.answers;
  return a.prestation && a.hauteur && a.diametre && a.volume != null && a.evacuation;
}

function ficheEstimate(f) {
  if (!ficheComplete(f)) return null;
  const a = f.answers;
  const sp = ficheSpecies(f);
  const rate = sp ? sp.rate : 75;
  const hours = a.volume * (a.prestation === "abattage" ? 1.0 : 0.8);
  let factor = 1 + Math.min((a.contraintes || []).length * 0.1, 0.3);
  if (a.evacuation === "Oui") factor += 0.2;
  const mid = hours * rate * factor;
  return {
    rate, hours,
    low: Math.round((mid * 0.75) / 5) * 5,
    high: Math.round((mid * 1.25) / 5) * 5
  };
}

function volumeLabel(v) {
  if (v <= 3) return `≈ ${v} m³ — quelques heures`;
  if (v <= 10) return `≈ ${v} m³ — jusqu'à une journée`;
  return `≈ ${v} m³ — plus d'une journée`;
}

function initFiches() {
  const tabsEl = document.getElementById("fiche-tabs");
  const containerEl = document.getElementById("fiche-container");
  const totalEl = document.getElementById("fiche-total");
  if (!tabsEl || !containerEl) return;

  let state = loadFiches() || { fiches: [newFiche(0)], activeId: null };
  if (!state.fiches.length) state.fiches = [newFiche(0)];
  if (!state.activeId || !state.fiches.find((f) => f.id === state.activeId)) {
    state.activeId = state.fiches[0].id;
  }

  function active() { return state.fiches.find((f) => f.id === state.activeId); }

  function render() {
    saveFiches(state);
    renderTabs();
    renderFiche();
    renderTotal();
  }

  function renderTabs() {
    tabsEl.innerHTML = "";
    state.fiches.forEach((f, i) => {
      const tab = document.createElement("div");
      tab.className = "fiche-tab" + (f.id === state.activeId ? " active" : "");
      const sp = ficheSpecies(f);
      const label = sp ? `${sp.emoji} ${sp.name}` : `Fiche ${i + 1}`;
      tab.innerHTML = `<button type="button" class="tab-name">${label}</button>`;
      if (f.id === state.activeId && state.fiches.length > 1) {
        const close = document.createElement("button");
        close.type = "button";
        close.className = "tab-close";
        close.title = "Supprimer cette fiche";
        close.textContent = "×";
        close.addEventListener("click", (e) => {
          e.stopPropagation();
          state.fiches = state.fiches.filter((x) => x.id !== f.id);
          state.activeId = state.fiches[0].id;
          render();
        });
        tab.appendChild(close);
      }
      tab.querySelector(".tab-name").addEventListener("click", () => {
        state.activeId = f.id;
        render();
      });
      tabsEl.appendChild(tab);
    });
    const add = document.createElement("button");
    add.type = "button";
    add.className = "fiche-tab fiche-tab-add";
    add.textContent = "＋ Nouvelle fiche";
    add.addEventListener("click", () => {
      const f = newFiche(state.fiches.length);
      state.fiches.push(f);
      state.activeId = f.id;
      render();
    });
    tabsEl.appendChild(add);
  }

  function stepBlock(f, key, title, bodyHtml, onValidate, valueText) {
    const idx = STEP_ORDER.indexOf(key);
    const answered = idx < f.step;
    const current = idx === f.step;
    const block = document.createElement("div");
    block.className = "step" + (answered ? " answered" : "") + (current ? " current" : "");

    const head = document.createElement("button");
    head.type = "button";
    head.className = "step-head";
    head.innerHTML = `<span class="step-num">${idx + 1}</span><span class="step-title">${title}</span>${valueText ? `<span class="step-value">${valueText}</span>` : ""}`;
    head.addEventListener("click", () => {
      if (answered) { f.step = idx; render(); }
    });
    block.appendChild(head);

    if (current) {
      const body = document.createElement("div");
      body.className = "step-body";
      body.innerHTML = bodyHtml;
      onValidate(body);
      block.appendChild(body);
    }
    return block;
  }

  function pickButton(container, selector, attr, onPick) {
    container.querySelectorAll(selector).forEach((btn) => {
      btn.addEventListener("click", () => onPick(btn.dataset[attr], btn));
    });
  }

  function renderFiche() {
    const f = active();
    containerEl.innerHTML = "";
    const card = document.createElement("div");
    card.className = "fiche-card";
    containerEl.appendChild(card);

    STEP_ORDER.forEach((key, idx) => {
      if (idx > f.step) return;
      const a = f.answers;
      const title = STEP_LABELS[key];
      let valueText = "";
      let bodyHtml = "";
      let onValidate = () => {};

      if (key === "vegetal") {
        valueText = (() => { const s = ficheSpecies(f); return s ? `${s.emoji} ${s.name}` : ""; })();
        bodyHtml = `
          <p class="step-question">Que faut-il entretenir ou abattre ?</p>
          <div class="type-chips">
            <button type="button" class="type-chip ${(a.typeFilter || "arbre") === "arbre" ? "active" : ""}" data-type="arbre">🌳 Arbre</button>
            <button type="button" class="type-chip ${(a.typeFilter || "arbre") === "palmier" ? "active" : ""}" data-type="palmier">🌴 Palmier</button>
          </div>
          <input type="search" class="species-search" placeholder="Rechercher un végétal..." value="${a.query || ""}" />
          <div class="species-grid"></div>
          <p class="wizard-note">🌱 Vous ne trouvez pas ? Choisissez « Arbre (autre) » ou « Palmier (autre) ». Cette liste sera bientôt reliée à mon Google Sheet avec photo et fiche maison.</p>
        `;
        onValidate = (body) => {
          const grid = body.querySelector(".species-grid");
          const search = body.querySelector(".species-search");
          function draw() {
            const q = (search.value || "").trim().toLowerCase();
            a.query = search.value; saveFiches(state);
            grid.innerHTML = "";
            SPECIES
              .filter((s) => s.type === (a.typeFilter || "arbre"))
              .filter((s) => !q || s.name.toLowerCase().includes(q))
              .forEach((s) => {
                const b = document.createElement("button");
                b.type = "button";
                b.className = "species-card" + (a.vegetal === s.id ? " selected" : "");
                b.innerHTML = `<span class="species-emoji">${s.emoji}</span><strong>${s.name}</strong><small>${s.sap === "irritante" ? "Sève problématique — 100 €/h" : "Sève sans souci — 75 €/h"}</small>`;
                b.addEventListener("click", () => {
                  a.vegetal = s.id;
                  saveFiches(state);
                  grid.querySelectorAll(".species-card").forEach((c) => c.classList.remove("selected"));
                  b.classList.add("selected");
                });
                grid.appendChild(b);
              });
            if (!grid.children.length) grid.innerHTML = `<p class="wizard-note">Aucun résultat — prenez « Arbre (autre) » ou « Palmier (autre) ».</p>`;
          }
          search.addEventListener("input", draw);
          body.querySelectorAll(".type-chip").forEach((chip) => {
            chip.addEventListener("click", () => { a.typeFilter = chip.dataset.type; saveFiches(state); renderFiche(); });
          });
          draw();
        };
      }

      if (key === "prestation") {
        valueText = a.prestation === "abattage" ? "Abattage · Démontage" : a.prestation === "taille" ? "Taille d'entretien" : "";
        bodyHtml = `
          <p class="step-question">Quel type d'intervention ?</p>
          <div class="option-grid">
            <button type="button" class="option-card ${a.prestation === "taille" ? "selected" : ""}" data-value="taille">
              <strong>Taille d'entretien</strong><small>L'arbre reste en place : élagage, aération, palmes sèches.</small>
            </button>
            <button type="button" class="option-card ${a.prestation === "abattage" ? "selected" : ""}" data-value="abattage">
              <strong>Abattage · Démontage</strong><small>L'arbre doit partir : démontage sécurisé, section par section.</small>
            </button>
          </div>
        `;
        onValidate = (body) => pickButton(body, ".option-card", "value", (v) => { a.prestation = v; saveFiches(state); });
      }

      if (key === "hauteur") {
        const h = HEIGHTS.find((x) => x.id === a.hauteur);
        valueText = h ? h.label : "";
        bodyHtml = `
          <p class="step-question">À quelle hauteur ?</p>
          <div class="option-grid">
            ${HEIGHTS.map((x) => `<button type="button" class="option-card ${a.hauteur === x.id ? "selected" : ""}" data-value="${x.id}"><strong>${x.label}</strong></button>`).join("")}
          </div>
          <p class="wizard-note">À l'œil, c'est normal de se tromper un peu.</p>
        `;
        onValidate = (body) => pickButton(body, ".option-card", "value", (v) => { a.hauteur = v; saveFiches(state); });
      }

      if (key === "diametre") {
        const d = DIAMETERS.find((x) => x.id === a.diametre);
        valueText = d ? d.label : "";
        bodyHtml = `
          <p class="step-question">Et le diamètre du tronc, à la base ?</p>
          <div class="option-grid">
            ${DIAMETERS.map((x) => `<button type="button" class="option-card ${a.diametre === x.id ? "selected" : ""}" data-value="${x.id}"><strong>${x.label}</strong></button>`).join("")}
          </div>
          <p class="wizard-note">Un tronc épais = plus de matière et plus de temps, quelle que soit la hauteur.</p>
        `;
        onValidate = (body) => pickButton(body, ".option-card", "value", (v) => { a.diametre = v; saveFiches(state); });
      }

      if (key === "volume") {
        if (a.volume == null) {
          a.volume = Math.round((HEURISTIC_VOLUME[a.hauteur] || 5) * (HEURISTIC_DIAM[a.diametre] || 1));
          saveFiches(state);
        }
        valueText = volumeLabel(a.volume);
        bodyHtml = `
          <p class="step-question">Le volume de branches ?</p>
          <p class="wizard-note">Imaginez des <strong>cubes de 1 m³</strong> de branches, comme des cubes de déménagement. Au-delà de <strong>10 cubes</strong>, comptez une journée complète de travail. Pas besoin d'être précis : le devis corrigera.</p>
          <input type="range" class="volume-slider" min="1" max="25" step="1" value="${a.volume}" />
          <p class="volume-label">${volumeLabel(a.volume)}</p>
        `;
        onValidate = (body) => {
          const slider = body.querySelector(".volume-slider");
          const label = body.querySelector(".volume-label");
          slider.addEventListener("input", () => {
            a.volume = Number(slider.value);
            label.textContent = volumeLabel(a.volume);
            saveFiches(state);
          });
        };
      }

      if (key === "contraintes") {
        const list = a.contraintes || [];
        valueText = list.length ? list.join(", ") : "Aucune";
        bodyHtml = `
          <p class="step-question">Y a-t-il des contraintes autour de l'arbre ?</p>
          <div class="constraints-list">
            ${CONSTRAINTS.map((c) => `
              <label class="checkbox-label"><input type="checkbox" value="${c}" ${list.includes(c) ? "checked" : ""} /><span>${c}</span></label>
            `).join("")}
          </div>
        `;
        onValidate = (body) => {
          body.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
            cb.addEventListener("change", () => {
              a.contraintes = Array.from(body.querySelectorAll('input[type="checkbox"]:checked')).map((c) => c.value);
              saveFiches(state);
            });
          });
        };
      }

      if (key === "evacuation") {
        valueText = a.evacuation ? `Évacuation : ${a.evacuation}` : "";
        bodyHtml = `
          <p class="step-question">Et les déchets verts ?</p>
          <div class="option-grid">
            <button type="button" class="option-card ${a.evacuation === "Non" ? "selected" : ""}" data-value="Non">
              <strong>Évacuation : Non</strong><small>Les branches restent sur place — broyat possible pour vos sols.</small>
            </button>
            <button type="button" class="option-card ${a.evacuation === "Oui" ? "selected" : ""}" data-value="Oui">
              <strong>Évacuation : Oui</strong><small>Nous emportons tout (surcoût de manutention et déchetterie).</small>
            </button>
          </div>
        `;
        onValidate = (body) => pickButton(body, ".option-card", "value", (v) => { a.evacuation = v; saveFiches(state); });
      }

      card.appendChild(stepBlock(f, key, title, bodyHtml, onValidate, valueText));
    });

    const currentKey = STEP_ORDER[f.step];
    if (currentKey) {
      const validate = document.createElement("button");
      validate.type = "button";
      validate.className = "btn btn-primary step-validate";
      validate.textContent = currentKey === "evacuation" ? "Voir mon estimation ✓" : "Valider et continuer →";
      validate.addEventListener("click", () => {
        f.step = Math.min(f.step + 1, STEP_ORDER.length);
        saveFiches(state);
        render();
      });
      card.appendChild(validate);
    } else {
      const est = ficheEstimate(f);
      const a = f.answers;
      const sp = ficheSpecies(f);
      const h = HEIGHTS.find((x) => x.id === a.hauteur);
      const d = DIAMETERS.find((x) => x.id === a.diametre);
      const recap = document.createElement("div");
      recap.className = "fiche-estimate";
      recap.innerHTML = `
        <div class="estimate-summary">
          <div><span>Végétal</span><strong>${sp ? `${sp.emoji} ${sp.name}` : "—"}</strong></div>
          <div><span>Prestation</span><strong>${a.prestation === "abattage" ? "Abattage · Démontage" : "Taille d'entretien"}</strong></div>
          <div><span>Hauteur</span><strong>${h ? h.label : "—"}</strong></div>
          <div><span>Diamètre à la base</span><strong>${d ? d.label : "—"}</strong></div>
          <div><span>Volume</span><strong>${volumeLabel(a.volume)}</strong></div>
          <div><span>Contraintes</span><strong>${(a.contraintes || []).length ? a.contraintes.join(", ") : "Aucune"}</strong></div>
          <div><span>Évacuation</span><strong>${a.evacuation}</strong></div>
          <div><span>Durée estimée</span><strong>≈ ${est.hours} h (${est.rate} €/h)</strong></div>
        </div>
        <div class="estimate-price"><span>Fourchette indicative</span><strong>${est.low} € – ${est.high} €</strong></div>
        <p class="wizard-note">⚠️ Estimation grossière basée sur mes critères de rentabilité. Plus vos indications sont précises (photos !), plus le devis réel sera proche. La visite fait foi.</p>
        <p class="wizard-note">📝 ${sp ? sp.note : ""}</p>
        <button type="button" class="btn btn-outline fiche-edit">✏️ Modifier cette fiche</button>
      `;
      recap.querySelector(".fiche-edit").addEventListener("click", () => { f.step = 0; render(); });
      card.appendChild(recap);
    }
  }

  function renderTotal() {
    const estimates = state.fiches.map(ficheEstimate).filter(Boolean);
    if (!estimates.length) { totalEl.innerHTML = ""; return; }
    const low = estimates.reduce((s, e) => s + e.low, 0);
    const high = estimates.reduce((s, e) => s + e.high, 0);
    const lines = state.fiches.map((f, i) => {
      const e = ficheEstimate(f);
      const sp = ficheSpecies(f);
      const name = sp ? sp.name : `Fiche ${i + 1}`;
      return e ? `• ${name} — ${e.low} € à ${e.high} €` : null;
    }).filter(Boolean).join("\n");

    totalEl.innerHTML = `
      <div class="fiche-total-card">
        <h3>Total indicatif du chantier</h3>
        <div class="estimate-price"><span>${state.fiches.length} fiche(s)</span><strong>${low} € – ${high} €</strong></div>
        <div class="form-actions">
          <button type="button" class="btn btn-primary" id="fiches-whatsapp">📱 Envoyer par WhatsApp</button>
          <button type="button" class="btn btn-outline" id="fiches-email">✉️ Envoyer par e-mail</button>
        </div>
      </div>
    `;

    const message = [
      "Bonjour Stéphane, estimation réalisée sur votre site :",
      "",
      lines,
      "",
      `Total indicatif : ${low} € – ${high} €`,
      "",
      "Je souhaite un devis réel. Je vous enverrai les photos par WhatsApp ou e-mail."
    ].join("\n");

    const wa = totalEl.querySelector("#fiches-whatsapp");
    if (wa) wa.addEventListener("click", () => window.open(`https://wa.me/${CONTACT_WHATSAPP}?text=${encodeURIComponent(message)}`, "_blank", "noopener"));
    const mail = totalEl.querySelector("#fiches-email");
    if (mail) mail.addEventListener("click", () => {
      const subject = "Estimation chantier — fiches du site";
      window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
    });
  }

  render();
}

/* ==========================================================================
   7. FORMULAIRE DE CONTACT (WhatsApp / e-mail)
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
