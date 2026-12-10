/**
 * EMBELLI'RÉUNION — GOOGLE APPS SCRIPT (Code.gs)
 * Relie le site web GitHub Pages à votre Google Sheet (onglets "Planning" et "Devis_FactureNet")
 *
 * INSTALLATION :
 * 1. Créez un Google Sheet avec deux onglets : "Planning" et "Devis_FactureNet".
 * 2. Extensions > Apps Script > Collez ce code > Enregistrer.
 * 3. Déployer > Nouveau déploiement > Type : Application Web > Accès : Tout le monde.
 * 4. Copiez l'URL fournie dans la constante APPS_SCRIPT_URL de app.js.
 */

const SHEET_PLANNING = "Planning";
const SHEET_DEVIS = "Devis_FactureNet";
const OWNER_EMAIL = "embelli.reunion@gmail.com";

function doGet(e) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_PLANNING);
  if (!sheet) {
    return jsonResponse({ slots: [] });
  }

  const rows = sheet.getDataRange().getValues();
  const slots = [];

  // Colonnes attendues dans "Planning" : ID | Date | Creneau | Statut (available/booked/private) | Libelle
  for (let i = 1; i < rows.length; i++) {
    const [id, date, period, status, label] = rows[i];
    if (id) {
      slots.push({
        id: String(id),
        date: String(date),
        period: String(period),
        status: String(status || "available"),
        label: String(label || "")
      });
    }
  }

  return jsonResponse({ slots: slots });
}

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.getActiveSpreadsheet();

    if (data.action === "bookSlot") {
      // 1. Enregistrement prêt pour import/copie dans Facture.net
      let devisSheet = ss.getSheetByName(SHEET_DEVIS);
      if (!devisSheet) {
        devisSheet = ss.insertSheet(SHEET_DEVIS);
        devisSheet.appendRow([
          "Date demande",
          "Créneau souhaité",
          "Nom",
          "Prénom",
          "Adresse intervention",
          "Téléphone",
          "Email",
          "Type végétal",
          "Canal photos",
          "Précisions"
        ]);
      }

      devisSheet.appendRow([
        new Date(),
        data.slotDate,
        data.lastName,
        data.firstName,
        data.address,
        data.phone,
        data.email,
        data.treeType,
        data.photoChannel,
        data.notes
      ]);

      // 2. Passage du créneau en statut "booked" dans l'onglet Planning
      const planSheet = ss.getSheetByName(SHEET_PLANNING);
      if (planSheet) {
        const rows = planSheet.getDataRange().getValues();
        for (let i = 1; i < rows.length; i++) {
          if (String(rows[i][0]) === String(data.slotId)) {
            planSheet.getRange(i + 1, 4).setValue("booked");
            planSheet.getRange(i + 1, 5).setValue(`${data.firstName} ${data.lastName} - ${data.address}`);
            break;
          }
        }
      }

      // 3. Notification par e-mail à Stéphane
      MailApp.sendEmail({
        to: OWNER_EMAIL,
        subject: `[Embelli'Réunion] Nouvelle demande devis : ${data.firstName} ${data.lastName}`,
        body:
          `Créneau demandé : ${data.slotDate}\n` +
          `Client : ${data.firstName} ${data.lastName}\n` +
          `Adresse : ${data.address}\n` +
          `Tél : ${data.phone}\n` +
          `Email : ${data.email}\n` +
          `Végétaux : ${data.treeType} | Photos : ${data.photoChannel}\n` +
          `Notes : ${data.notes}`
      });

      return jsonResponse({ success: true });
    }

    return jsonResponse({ success: false, message: "Action inconnue" });
  } catch (err) {
    return jsonResponse({ success: false, error: err.message });
  }
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
