/**
 * EMBELLI'RÉUNION — Logique Front-End
 * - Animation fluide de l'arboriste grimpeur (descente en rappel)
 * - Gestion des thèmes saisonniers (Épuré / Cyclone / Endémique)
 * - Filtres de l'encyclopédie réunionnaise
 * - Planning 2 parties (Public & Privé) avec Drag & Drop et connexion Google Apps Script
 * - Envoi de la demande de devis par WhatsApp ou e-mail (message pré-rempli)
 */

// 1. URL de votre Web App Google Apps Script (à remplacer après déploiement de Code.gs)
const APPS_SCRIPT_URL = "";

// Coordonnées de réception des demandes
const CONTACT_WHATSAPP = "262692333946";
const CONTACT_EMAIL = "embelli.reunion@gmail.com";

// Code PIN simple pour ouvrir l'espace de gestion privé sur le site (modifiable)
const ADMIN_PIN = "97438";

// Créneaux d'exemple (Mercredi matin & Samedi matin + plage privée exemple)
let planningSlots = [
  { id: "slot-1", date: "Mercredi prochain", period: "Matin (9h30 - 12h00)", status: "available", label: "Créneau devis disponible" },
  { id: "slot-2", date: "Samedi prochain", period: "Matin (9h30 - 12h00)", status: "available", label: "Créneau devis disponible" },
  { id: "slot-3", date: "Mercredi suivant", period: "Matin (9h30 - 12h00)", status: "available", label: "Créneau devis disponible" },
  { id: "slot-4", date: "Jeudi prochain", period: "Matin (9h30 - 12h00)", status: "private", label: "RDV Garage Sainte-Marie (Privé)" }
];

document.addEventListener("DOMContentLoaded", () => {
  initClimberAnimation();
  initSeasonThemes();
  initEncyclopediaFilters();
  loadPlanning();
  initBookingForm();
  initAdminDragAndDrop();
});

/* ==========================================================================
   1. ANIMATION NOIR & BLANC : L'ÉLAGUEUR QUI DESCEND EN RAPPEL
   ========================================================================== */
function initClimberAnimation() {
  const climber = document.getElementById("climber-figure");
  const mainRope = document.getElementById("main-rope");
  if (!climber || !mainRope) return;

  let startTime = null;
  const duration = 5500; // Descente douce sur 5,5 secondes

  function animateDescent(timestamp) {
    if (!startTime) startTime = timestamp;
    const elapsed = timestamp - startTime;
    const progress = Math.min(elapsed / duration, 1);

    // Courbe d'accélération/freinage réaliste d'un descendeur sur corde
    const ease = 1 - Math.pow(1 - progress, 3);
    const offsetY = -115 + ease * 135; // Démarre haut dans la cime et descend

    climber.setAttribute("transform", `translate(0, ${offsetY.toFixed(1)})`);
    mainRope.setAttribute("y2", (260 + offsetY).toFixed(1));

    if (progress < 1) {
      requestAnimationFrame(animateDescent);
    }
  }

  requestAnimationFrame(animateDescent);
}

/* ==========================================================================
   2. THÈMES SAISONNIERS CSS (ÉPURÉ / CYCLONE / ENDÉMIQUE)
   ========================================================================== */
function initSeasonThemes() {
  const buttons = document.querySelectorAll(".theme-btn");
  const banner = document.getElementById("season-banner");

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const season = btn.dataset.setTheme;
      document.documentElement.setAttribute("data-season", season);

      buttons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      if (banner) {
        banner.hidden = season !== "cyclone";
      }
    });
  });
}

/* ==========================================================================
   3. FILTRES ENCYCLOPÉDIE PÉI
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
   4. CHARGEMENT & AFFICHAGE DU PLANNING (PUBLIC + PRIVÉ)
   ========================================================================== */
async function loadPlanning() {
  if (APPS_SCRIPT_URL) {
    try {
      const res = await fetch(`${APPS_SCRIPT_URL}?action=getSlots`);
      const data = await res.json();
      if (Array.isArray(data.slots) && data.slots.length > 0) {
        planningSlots = data.slots;
      }
    } catch (err) {
      console.warn("Mode local actif (Google Sheet non encore connecté) :", err);
    }
  }
  renderPublicSlots();
  renderAdminKanban();
}

function renderPublicSlots() {
  const container = document.getElementById("slots-list");
  if (!container) return;

  const publicSlots = planningSlots.filter((s) => s.status === "available");
  container.innerHTML = "";

  if (publicSlots.length === 0) {
    container.innerHTML = `<p class="calendar-sub">Tous les créneaux devis en ligne sont complets pour cette semaine. Contactez-moi au <strong>0692 333 946</strong> ou par WhatsApp.</p>`;
    return;
  }

  publicSlots.forEach((slot) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "slot-btn";
    btn.dataset.slotId = slot.id;
    btn.innerHTML = `
      <div>
        <strong>${slot.date}</strong><br />
        <small>${slot.period}</small>
      </div>
      <span class="slot-tag">Disponible</span>
    `;

    btn.addEventListener("click", () => {
      document.querySelectorAll(".slot-btn").forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
      document.getElementById("selected-slot-id").value = slot.id;
      document.getElementById("selected-slot-display").textContent =
        `Créneau sélectionné : ${slot.date} — ${slot.period}`;
    });

    container.appendChild(btn);
  });
}

/* ==========================================================================
   5. FORMULAIRE DE DEMANDE DE DEVIS (+ ENVOI WHATSAPP / E-MAIL)
   ========================================================================== */
function collectRequestData(form) {
  const slotId = document.getElementById("selected-slot-id").value;
  const slot = planningSlots.find((s) => s.id === slotId);
  const constraints = Array.from(
    form.querySelectorAll('input[name="constraints"]:checked')
  ).map((c) => c.value);

  return {
    slot,
    lastName: form.lastName.value.trim(),
    firstName: form.firstName.value.trim(),
    address: form.address.value.trim(),
    phone: form.phone.value.trim(),
    email: form.email.value.trim(),
    treeType: form.treeType.value,
    photoChannel: form.photoChannel.value,
    notes: form.notes.value.trim(),
    constraints
  };
}

function buildRequestMessage(d) {
  const photosLabel =
    d.photoChannel === "Email"
      ? "par e-mail"
      : d.photoChannel === "SurPlace"
        ? "à voir directement sur place"
        : "par WhatsApp";

  const lines = [
    "Bonjour Stéphane, je souhaite un devis d'élagage.",
    "",
    `Créneau souhaité : ${d.slot ? `${d.slot.date} — ${d.slot.period}` : "à convenir ensemble"}`,
    `Nom : ${d.firstName} ${d.lastName}`,
    `Adresse du lieu d'intervention : ${d.address}`,
    `Téléphone : ${d.phone}`,
    `E-mail : ${d.email}`,
    `Type de végétaux : ${d.treeType}`
  ];

  if (d.constraints.length > 0) {
    lines.push(`Contraintes signalées : ${d.constraints.join(", ")}`);
  }
  if (d.notes) {
    lines.push(`Précisions : ${d.notes}`);
  }
  lines.push(`Photos de l'arbre : je vous les enverrai ${photosLabel}.`);

  return lines.join("\n");
}

function initBookingForm() {
  const form = document.getElementById("booking-form");
  const feedback = document.getElementById("form-feedback");
  if (!form) return;

  // Vérifie le créneau et les champs obligatoires avant tout envoi
  function prepareSubmit() {
    const slotId = document.getElementById("selected-slot-id").value;
    if (!slotId) {
      feedback.textContent = "Merci de sélectionner un créneau disponible à gauche avant de valider.";
      feedback.style.color = "#9c3818";
      return null;
    }
    if (!form.checkValidity()) {
      form.reportValidity();
      return null;
    }
    return collectRequestData(form);
  }

  // Bouton WhatsApp : ouvre WhatsApp avec le message pré-rempli
  const waBtn = document.getElementById("send-whatsapp-btn");
  if (waBtn) {
    waBtn.addEventListener("click", () => {
      const data = prepareSubmit();
      if (!data) return;
      const url = `https://wa.me/${CONTACT_WHATSAPP}?text=${encodeURIComponent(buildRequestMessage(data))}`;
      window.open(url, "_blank", "noopener");
    });
  }

  // Bouton e-mail : ouvre le client mail avec objet et corps pré-remplis
  const mailBtn = document.getElementById("send-email-btn");
  if (mailBtn) {
    mailBtn.addEventListener("click", () => {
      const data = prepareSubmit();
      if (!data) return;
      const subject = `Demande de devis élagage — ${data.firstName} ${data.lastName}`;
      const href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(buildRequestMessage(data))}`;
      window.location.href = href;
    });
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = prepareSubmit();
    if (!data) return;

    const payload = {
      action: "bookSlot",
      slotId: data.slot ? data.slot.id : "",
      slotDate: data.slot ? `${data.slot.date} (${data.slot.period})` : "",
      lastName: data.lastName,
      firstName: data.firstName,
      address: data.address,
      phone: data.phone,
      email: data.email,
      treeType: data.treeType,
      photoChannel: data.photoChannel,
      notes: data.notes,
      constraints: data.constraints
    };

    // Mise à jour locale immédiate
    if (data.slot) {
      data.slot.status = "booked";
      data.slot.label = `${data.firstName} ${data.lastName} — ${data.address} (${data.phone})`;
    }

    if (APPS_SCRIPT_URL) {
      try {
        await fetch(APPS_SCRIPT_URL, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      } catch (err) {
        console.error("Erreur d'envoi Google Sheet :", err);
      }
    }

    renderPublicSlots();
    renderAdminKanban();
    form.reset();
    document.getElementById("selected-slot-id").value = "";
    document.getElementById("selected-slot-display").textContent = "Demande enregistrée !";
    feedback.textContent =
      "Votre demande de visite devis est enregistrée. Stéphane vous confirme le passage rapidement.";
    feedback.style.color = "#2d5a3c";
  });
}

/* ==========================================================================
   6. ESPACE PRIVÉ : DRAG & DROP + AJOUT DE PLAGES PERSO / CHANTIERS
   ========================================================================== */
function initAdminDragAndDrop() {
  const toggleBtn = document.getElementById("toggle-admin-btn");
  const closeBtn = document.getElementById("close-admin-btn");
  const adminPanel = document.getElementById("admin-panel");
  const addBtn = document.getElementById("add-slot-btn");

  if (toggleBtn && adminPanel) {
    toggleBtn.addEventListener("click", () => {
      const code = prompt("Code d'accès planning privé Stéphane (par défaut : 97438) :");
      if (code === ADMIN_PIN) {
        adminPanel.hidden = false;
        adminPanel.scrollIntoView({ behavior: "smooth" });
      }
    });
  }

  if (closeBtn && adminPanel) {
    closeBtn.addEventListener("click", () => {
      adminPanel.hidden = true;
    });
  }

  if (addBtn) {
    addBtn.addEventListener("click", () => {
      const dateVal = document.getElementById("new-slot-date").value || "Nouvelle date";
      const periodVal = document.getElementById("new-slot-period").value;
      const statusVal = document.getElementById("new-slot-type").value;
      const labelVal = document.getElementById("new-slot-label").value.trim() ||
        (statusVal === "private" ? "Plage personnelle bloquée" : "Créneau devis disponible");

      planningSlots.push({
        id: "slot-" + Date.now(),
        date: dateVal,
        period: periodVal,
        status: statusVal,
        label: labelVal
      });

      renderPublicSlots();
      renderAdminKanban();
    });
  }

  // Zones de dépôt Drag & Drop
  document.querySelectorAll(".kanban-col").forEach((col) => {
    col.addEventListener("dragover", (e) => e.preventDefault());
    col.addEventListener("drop", (e) => {
      e.preventDefault();
      const draggedId = e.dataTransfer.getData("text/plain");
      const newStatus = col.dataset.status;
      const item = planningSlots.find((s) => s.id === draggedId);
      if (item && newStatus) {
        item.status = newStatus;
        renderPublicSlots();
        renderAdminKanban();
      }
    });
  });
}

function renderAdminKanban() {
  const cols = {
    available: document.getElementById("col-available"),
    booked: document.getElementById("col-booked"),
    private: document.getElementById("col-private")
  };
  if (!cols.available) return;

  Object.values(cols).forEach((el) => (el.innerHTML = ""));

  planningSlots.forEach((slot) => {
    const card = document.createElement("div");
    card.className = "kanban-item";
    card.draggable = true;
    card.innerHTML = `
      <strong>${slot.date} — ${slot.period}</strong>
      <small>${slot.label}</small>
    `;
    card.addEventListener("dragstart", (e) => {
      e.dataTransfer.setData("text/plain", slot.id);
    });
    if (cols[slot.status]) {
      cols[slot.status].appendChild(card);
    }
  });
}
