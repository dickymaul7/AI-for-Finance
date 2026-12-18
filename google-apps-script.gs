/**
 * Google Apps Script — Pencatat Lead Form AI for Finance ke Google Sheets
 *
 * Cara pasang (2 menit):
 * 1. Buka Google Sheets baru (misal judul: "Leads AI for Finance 2027").
 * 2. Klik menu: Extensions (Ekstensi) -> Apps Script.
 * 3. Hapus kode default, lalu paste seluruh kode file ini dan klik Save.
 * 4. Klik Deploy -> New deployment -> Type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Klik Deploy -> salin Web app URL (https://script.google.com/macros/s/.../exec).
 * 6. Tempelkan URL tersebut ke konstanta `GOOGLE_SHEETS_WEBHOOK_URL` di `script.js`.
 */

const SHEET_NAME = "Leads";
const HEADERS = [
  "Waktu",
  "Nama",
  "Nomor WhatsApp",
  "Email",
  "Perusahaan",
  "Jabatan",
  "Jenis Pendaftaran",
  "Topik",
  "Catatan",
  "Asal Iklan",
  "URL Halaman"
];

function getOrCreateSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.getSheets()[0];
    if (sheet.getLastRow() === 0) {
      sheet.setName(SHEET_NAME);
    } else {
      sheet = ss.insertSheet(SHEET_NAME);
    }
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    let data = {};
    if (e && e.parameter && Object.keys(e.parameter).length > 0) {
      data = e.parameter;
    } else if (e && e.postData && e.postData.contents) {
      try {
        data = JSON.parse(e.postData.contents);
      } catch (_) {
        data = {};
      }
    }

    const sheet = getOrCreateSheet_();
    const waktu =
      data.waktu ||
      Utilities.formatDate(new Date(), "Asia/Jakarta", "yyyy-MM-dd HH:mm:ss") + " WIB";

    // Tambahkan prefix apostrof pada nomor WA agar nol di depan (08...) tidak hilang di Sheets
    const waText = data.whatsapp ? "'" + String(data.whatsapp).trim() : "";

    sheet.appendRow([
      waktu,
      data.nama || "",
      waText,
      data.email || "",
      data.perusahaan || "",
      data.jabatan || "",
      data.jenis_pendaftaran || "",
      data.topik || "",
      data.catatan || "",
      data.asal_iklan || "Direct / Organik",
      data.url_halaman || ""
    ]);

    return ContentService.createTextOutput(
      JSON.stringify({ status: "ok" })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ status: "error", message: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return ContentService.createTextOutput(
    JSON.stringify({ status: "ready", service: "AI for Finance Lead Logger" })
  ).setMimeType(ContentService.MimeType.JSON);
}
