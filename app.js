/**
 * EMBELLI'RÉUNION — Logique Front-End
 * - Thèmes saisonniers (Épuré / Cyclone / Endémique)
 * - Filtres de l'encyclopédie réunionnaise
 * - Formulaire de devis : envoi par WhatsApp ou e-mail (message pré-rempli)
 *
 * Note : la connexion Google Apps Script (planning en ligne) sera réintégrée ici
 * plus tard — voir la variable APPS_SCRIPT_URL prévue dans la version précédente.
 */

// Coordonnées de réception des demandes
const CONTACT_WHATSAPP = "262692333946";
const CONTACT_EMAIL = "embelli.reunion@gmail.com";

document.addEventListener("DOMContentLoaded", () => {
  initSeasonThemes();
  initEncyclopediaFilters();
  initBookingForm();
});

/* ==========================================================================
   1. THÈMES SAISONNIERS (ÉPURÉ / CYCLONE / ENDÉMIQUE)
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
   2. FILTRES ENCYCLOPÉDIE PÉI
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
   3. FORMULAIRE DE DEVIS : ENVOI PAR WHATSAPP / E-MAIL
   ========================================================================== */
function collectRequestData(form) {
  const constraints = Array.from(
    form.querySelectorAll('input[name="constraints"]:checked')
  ).map((c) => c.value);

  return {
    lastName: form.lastName.value.trim(),
    firstName: form.firstName.value.trim(),
    address: form.address.value.trim(),
    phone: form.phone.value.trim(),
    email: form.email.value.trim(),
    treeType: form.treeType.value,
    notes: form.notes.value.trim(),
    constraints
  };
}

function buildRequestMessage(d) {
  const lines = [
    "Bonjour Stéphane, je souhaite un devis d'élagage.",
    "",
    `Nom : ${d.firstName} ${d.lastName}`,
    `Adresse du lieu d'intervention : ${d.address}`,
    `Téléphone : ${d.phone}`
  ];

  if (d.email) lines.push(`E-mail : ${d.email}`);
  lines.push(`Type de végétaux : ${d.treeType}`);

  if (d.constraints.length > 0) {
    lines.push(`Contraintes signalées : ${d.constraints.join(", ")}`);
  }
  if (d.notes) {
    lines.push(`Précisions : ${d.notes}`);
  }
  lines.push("");
  lines.push("Je vous enverrai les photos de l'arbre par WhatsApp ou e-mail.");

  return lines.join("\n");
}

function initBookingForm() {
  const form = document.getElementById("booking-form");
  const feedback = document.getElementById("form-feedback");
  if (!form) return;

  function prepareSubmit() {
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
}
