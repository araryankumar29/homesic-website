/**
 * HOMESIC · one lead sheet for all three sites
 *
 * Receives leads from:
 *   - Website            (Book a call dialog, Contact page form)
 *   - Kitchen estimator  (quote form)
 *   - Wardrobe estimator (quote form + later feedback updates)
 *
 * Every lead becomes one row on the "Leads" tab. A lead that is sent again with
 * the same Ref (the wardrobe estimator re-sends when the customer adds feedback)
 * updates its existing row instead of adding a duplicate.
 *
 * Setup: see leads/SETUP.md in the homesic-website repo.
 * After ANY change to this file: Deploy → Manage deployments → Edit → New version.
 */

const SHEET_NAME = 'Leads';

// Must match LEADS.token / CONFIG.leadToken in the three sites.
// It only filters out random junk posts; it is visible in the page source.
const TOKEN = 'hs-3ee2dfbd99f469a50e9e593e';

// [column header, field name sent by the sites]
const COLUMNS = [
  ['Received',        'received'],
  ['Source',          'source'],
  ['Form',            'form'],
  ['Ref',             'ref'],
  ['Name',            'name'],
  ['Phone',           'phone'],
  ['Email',           'email'],
  ['City',            'city'],
  ['Interested in',   'interest'],
  ['Preferred date',  'date'],
  ['Preferred time',  'time'],
  ['Message',         'message'],
  ['Quote total (₹)', 'total'],
  ['Summary',         'summary'],
  ['Details',         'details'],
  ['Page',            'page'],
  ['Last updated',    'updated'],
];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (data.token !== TOKEN) return json({ ok: false, error: 'unauthorized' });
    if (!clean(data.name) || !clean(data.phone)) return json({ ok: false, error: 'missing name or phone' });

    const sheet = getSheet();
    const now = new Date();
    const ref = clean(data.ref);
    const refCol = COLUMNS.findIndex(c => c[1] === 'ref') + 1;

    // Update an existing row with the same Ref, if there is one.
    let rowIndex = 0;
    if (ref && sheet.getLastRow() > 1) {
      const hit = sheet.getRange(2, refCol, sheet.getLastRow() - 1, 1)
        .createTextFinder(ref).matchEntireCell(true).findNext();
      if (hit) rowIndex = hit.getRow();
    }

    const row = COLUMNS.map(([, key]) => {
      if (key === 'received') return rowIndex ? sheet.getRange(rowIndex, 1).getValue() : now;
      if (key === 'updated') return now;
      if (key === 'total') return Number(data.total) || '';
      if (key === 'phone') return "'" + clean(data.phone);   // always text: keeps leading 0 / +
      return safe(data[key]);
    });

    const updated = !!rowIndex;
    if (updated) sheet.getRange(rowIndex, 1, 1, row.length).setValues([row]);
    else { sheet.appendRow(row); rowIndex = sheet.getLastRow(); }
    tidyRow(sheet, rowIndex);

    return json({ ok: true, updated: updated });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Opening the Web app URL in a browser shows this, so you can check it is live.
function doGet() {
  return json({ ok: true, service: 'Homesic leads' });
}

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(COLUMNS.map(c => c[0]));
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, COLUMNS.length).setFontWeight('bold');
    sheet.getRange('A:A').setNumberFormat('dd mmm yyyy, hh:mm');
    sheet.getRange('Q:Q').setNumberFormat('dd mmm yyyy, hh:mm');
    sheet.getRange('M:M').setNumberFormat('#,##,##0');
  }
  return sheet;
}

// Keeps every lead on one line: long multi-line details are clipped, not wrapped.
// Click a cell to read all of it in the formula bar.
function tidyRow(sheet, row) {
  sheet.getRange(row, 1, 1, COLUMNS.length)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP)
    .setVerticalAlignment('top');
  sheet.setRowHeightsForced(row, 1, 21);   // forced: line breaks would otherwise auto-grow it
}

// Run once from the editor to tidy rows that arrived before tidyRow existed.
function tidyAll() {
  const sheet = getSheet();
  for (let r = 2; r <= sheet.getLastRow(); r++) tidyRow(sheet, r);
}

function clean(v) {
  if (v === undefined || v === null) return '';
  return (typeof v === 'string' ? v : JSON.stringify(v)).trim().slice(0, 5000);
}

// Stops "+91 98…" or "=…" being read as a formula.
function safe(v) {
  const s = clean(v);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// Run this once from the editor (select setup → Run) to create the header row
// and grant permissions before deploying.
function setup() {
  getSheet();
}
