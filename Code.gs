// PERSONAL FINANCE — backend Google Sheets (Apps Script)
// 1) Ganti SECRET di bawah dengan kode rahasia buatanmu sendiri (samakan dengan yang di app).
// 2) Deploy > New deployment > Web app > Execute as: Me, Who has access: Anyone.
//    Kalau Code.gs diubah: Deploy > Manage deployments > Edit > Version: New version > Deploy.
// Google Sheet "Maxim Tracker Data" dibuat otomatis di Drive-mu saat pertama dipakai.

const SECRET = 'GANTI_KODE_RAHASIA';

const SCHEMA = {
  maxim:    ['id', 'date', 'start', 'end', 'income', 'tip', 'km', 'note', 'komPct', 'fuelKm', 'wallet', 'walletName', 'odo'],
  wingstop: ['id', 'date', 'start', 'end', 'rate', 'note', 'hours', 'wallet', 'walletName'],
  expense:  ['id', 'date', 'wallet', 'walletName', 'category', 'categoryName', 'amount', 'note'],
  wallet:   ['id', 'name', 'opening'],
  category: ['id', 'name'],
  adjust:   ['id', 'date', 'wallet', 'walletName', 'diff', 'actual', 'note'],
  setting:  ['id', 'value'],
  income:   ['id', 'date', 'wallet', 'walletName', 'amount', 'note'],
  transfer: ['id', 'date', 'from', 'fromName', 'to', 'toName', 'amount', 'note', 'adminWallet', 'adminWalletName', 'admin'],
  place:    ['id', 'name', 'url'],
  coin:     ['id', 'date', 'kind', 'c100', 'c200', 'c500', 'c1000', 'amount', 'note']
};
const TAB = { maxim: 'Maxim', wingstop: 'Wingstop', expense: 'Pengeluaran', wallet: 'Dompet', category: 'Kategori', adjust: 'Penyesuaian', setting: 'Pengaturan', income: 'Pemasukan', transfer: 'Transfer', place: 'Discovery', coin: 'Koin' };
const NUM = { maxim: ['income', 'tip', 'km', 'komPct', 'fuelKm', 'odo'], wingstop: ['rate', 'hours'], expense: ['amount'], wallet: ['opening'], category: [], adjust: ['diff', 'actual'], setting: ['value'], income: ['amount'], transfer: ['amount', 'admin'], place: [], coin: ['c100', 'c200', 'c500', 'c1000', 'amount'] };
const BLANK = ['komPct', 'fuelKm', 'hours', 'odo']; // kosong = entri lama (pakai nilai bawaan di app)
const TYPES = Object.keys(SCHEMA);

function ss_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('SSID');
  if (id) return SpreadsheetApp.openById(id);
  const ss = SpreadsheetApp.create('Maxim Tracker Data');
  props.setProperty('SSID', ss.getId());
  return ss;
}

function sheet_(type) {
  const ss = ss_();
  let s = ss.getSheetByName(TAB[type]);
  const old = ss.getSheetByName('Data'); // sheet lama versi Maxim Tracker
  if (!s && type === 'maxim' && old) { old.setName(TAB.maxim); s = old; }
  if (s) { fixHeader_(s, type); return s; }
  const all = ss.getSheets();
  if (all.length === 1 && all[0].getLastRow() === 0) { // sheet kosong bawaan
    s = all[0];
    s.setName(TAB[type]);
  } else {
    s = ss.insertSheet(TAB[type]);
  }
  const cols = SCHEMA[type];
  s.appendRow(cols);
  s.setFrozenRows(1);
  // kolom teks (id, tanggal, jam, nama, catatan) dikunci sebagai teks agar tidak diubah otomatis
  cols.forEach((c, i) => {
    if (NUM[type].indexOf(c) < 0) s.getRange(1, i + 1, s.getMaxRows(), 1).setNumberFormat('@');
  });
  return s;
}

// sheet lama belum punya kolom baru: tambahkan judul kolomnya
function fixHeader_(s, type) {
  const cols = SCHEMA[type];
  const h = s.getRange(1, 1, 1, cols.length).getValues()[0];
  cols.forEach((c, i) => {
    if (h[i] === '') {
      s.getRange(1, i + 1, 1, 1).setValues([[c]]);
      if (NUM[type].indexOf(c) < 0) s.getRange(1, i + 1, s.getMaxRows(), 1).setNumberFormat('@');
    }
  });
}

function num_(c, v) {
  if (v === '' || v == null) return BLANK.indexOf(c) >= 0 ? '' : 0;
  return +v || 0;
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function rows_(type) {
  const s = sheet_(type), cols = SCHEMA[type], n = s.getLastRow();
  if (n < 2) return [];
  return s.getRange(2, 1, n - 1, cols.length).getValues()
    .map(r => {
      const o = {};
      cols.forEach((c, i) => {
        if (NUM[type].indexOf(c) >= 0) o[c] = (r[i] === '' && BLANK.indexOf(c) >= 0) ? null : (+r[i] || 0);
        else o[c] = r[i] === '' ? '' : String(r[i]);
      });
      return o;
    })
    .filter(o => o.id);
}

function doGet(e) {
  const p = e.parameter || {};
  if (p.key !== SECRET) return out_({ ok: false, error: 'Kode rahasia salah' });
  if (p.action === 'list') {
    const all = {};
    TYPES.forEach(t => all[t] = rows_(t));
    return out_({ ok: true, ver: 7, all: all, data: all.maxim });
  }
  return out_({ ok: false, error: 'Aksi tidak dikenal' });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const b = JSON.parse(e.postData.contents);
    if (b.key !== SECRET) return out_({ ok: false, error: 'Kode rahasia salah' });
    const type = b.type || 'maxim';
    if (type !== 'all' && !SCHEMA[type]) return out_({ ok: false, error: 'Tipe tidak dikenal' });

    if (b.action === 'add' || b.action === 'addMany') {
      const cols = SCHEMA[type], s = sheet_(type);
      const list = b.action === 'add' ? [b.row || b.order] : (b.rows || b.orders || []);
      const have = new Set(rows_(type).map(o => String(o.id)));
      const rows = list
        .filter(o => o && o.id && !have.has(String(o.id)))
        .map(o => cols.map(c => NUM[type].indexOf(c) >= 0 ? num_(c, o[c]) : (o[c] == null ? '' : String(o[c]))));
      if (rows.length) s.getRange(s.getLastRow() + 1, 1, rows.length, cols.length).setValues(rows);
      return out_({ ok: true, added: rows.length });
    }

    if (b.action === 'delete') {
      const s = sheet_(type), n = s.getLastRow();
      if (n >= 2) {
        const ids = s.getRange(2, 1, n - 1, 1).getValues().map(r => String(r[0]));
        const i = ids.indexOf(String(b.id));
        if (i > -1) s.deleteRow(i + 2);
      }
      return out_({ ok: true });
    }

    if (b.action === 'clear') {
      (type === 'all' ? TYPES : [type]).forEach(t => {
        const s = sheet_(t), n = s.getLastRow();
        if (n > 1) s.deleteRows(2, n - 1);
      });
      return out_({ ok: true });
    }

    return out_({ ok: false, error: 'Aksi tidak dikenal' });
  } catch (err) {
    return out_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
