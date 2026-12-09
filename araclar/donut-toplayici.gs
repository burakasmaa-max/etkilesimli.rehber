/**
 * Soru Yazım Rehberi: düzeltme önerilerini bu Google E-Tablosuna yazar.
 *
 * Kurulum (README.md dosyasındaki "Düzeltme önerileri" bölümüne de bakınız):
 * 1. Yeni bir Google E-Tablosu açınız. Uzantılar > Apps Script menüsüne giriniz.
 * 2. Açılan düzenleyicideki kodun tamamını silip bu dosyanın içeriğini yapıştırınız ve kaydediniz.
 * 3. Dağıt > Yeni dağıtım > Tür: Web uygulaması seçiniz.
 *    Yürütme: Ben. Erişimi olanlar: Herkes. Dağıt düğmesine basıp izinleri onaylayınız.
 * 4. Verilen web uygulaması adresini (https://script.google.com/macros/s/.../exec)
 *    index.html içindeki DONUT_ADRESI satırına yazınız.
 */

const SAYFA_ADI = 'Dönütler';
// Her yeni öneride e-posta almak isterseniz adresi yazınız (örnek: 'ad@akdeniz.edu.tr'). Boş kalırsa e-posta gönderilmez.
const BILDIRIM_EPOSTA = '';

const BASLIKLAR = ['Tarih', 'Yer', 'Dönüt türü', 'Düzeltilecek metin', 'Öneri ya da açıklama',
  'Ad soyad', 'E-posta', 'Bağlantı', 'Tarayıcı', 'Durum', 'Ekip notu'];

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p.web) return yanit_('ok'); // otomatik gönderimlere karşı gizli alan doluysa kaydetme
  const kisa = (x, n) => String(x || '').slice(0, n || 3000);
  if (!kisa(p.aciklama).trim()) return yanit_('bos');

  const kilit = LockService.getScriptLock();
  kilit.waitLock(20000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(SAYFA_ADI) || ss.insertSheet(SAYFA_ADI);
    if (sh.getLastRow() === 0) {
      sh.appendRow(BASLIKLAR);
      sh.getRange(1, 1, 1, BASLIKLAR.length).setFontWeight('bold').setBackground('#132d4e').setFontColor('#ffffff');
      sh.setFrozenRows(1);
    }
    // Hücreye = + - @ ile başlayan metin formül sayılmasın
    const guvenli = x => /^[=+\-@]/.test(x) ? "'" + x : x;
    sh.appendRow([new Date(), kisa(p.konum, 500), kisa(p.tur, 100), kisa(p.secilen, 1500), kisa(p.aciklama),
      kisa(p.ad, 150), kisa(p.eposta, 150), kisa(p.baglanti, 500), kisa(p.tarayici, 300), 'Yeni', ''].map(guvenli));
  } finally {
    kilit.releaseLock();
  }

  if (BILDIRIM_EPOSTA) {
    MailApp.sendEmail(BILDIRIM_EPOSTA, 'Soru Yazım Rehberi: yeni düzeltme önerisi',
      'Yer: ' + kisa(p.konum, 500) + '\nTür: ' + kisa(p.tur, 100) + '\n\nDüzeltilecek metin:\n' + kisa(p.secilen, 1500) +
      '\n\nÖneri:\n' + kisa(p.aciklama) + '\n\nGönderen: ' + (kisa(p.ad, 150) || 'belirtilmedi') + ' ' + kisa(p.eposta, 150) +
      '\nBağlantı: ' + kisa(p.baglanti, 500));
  }
  return yanit_('ok');
}

// Adres tarayıcıda açıldığında çalıştığını gösterir.
function doGet() {
  return yanit_('Dönüt toplayıcı çalışıyor.');
}

function yanit_(metin) {
  return ContentService.createTextOutput(metin).setMimeType(ContentService.MimeType.TEXT);
}
