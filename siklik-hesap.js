/* Sıklık bandı hesapları. Rehber (index.html) ve yönetici paneli (yonetim.html) bu dosyayı birlikte kullanır.
   Kurallar "Sıklık_Bantları_Tüm_Birimler.xlsx" dosyasındaki Açıklama sayfasına göredir:
   * Bantlar her kademe ve her birim türü için ayrı hesaplanır. Birimler o kademedeki sıklığa göre büyükten küçüğe sıralanır.
   * Bir türde 1500 ya da daha çok birim varsa 500'lük bantlar, daha az birim varsa üç eşit dilim (üst, orta, alt) kullanılır.
   * Son bantta 250'den az birim kalırsa bu birimler bir önceki banda katılır (Excel dosyasındaki uygulama).
   * Seçim dışı birimler ve o kademede geçmeyen birimler bant hesabına girmez. */
(function (g) {
  'use strict';
  const ESIK = 1500, GENISLIK = 500, KUYRUK = 250;
  const BANT_RE = /^(Bant \d+|Üst dilim|Orta dilim|Alt dilim)\b/;
  const GECMIYOR = 'Bu kademede geçmiyor';
  const dahilMi = etiket => BANT_RE.test(etiket || '');
  const trSirala = new Intl.Collator('tr').compare;

  function bantEtiketi(sira, N) {
    if (N >= ESIK) {
      const kalan = N % GENISLIK;
      let son = Math.ceil(N / GENISLIK);
      if (kalan && kalan < KUYRUK && son > 1) son -= 1;
      const n = Math.min(Math.ceil(sira / GENISLIK), son);
      const ilk = (n - 1) * GENISLIK + 1, sonSira = n === son ? N : n * GENISLIK;
      return 'Bant ' + n + ' (' + ilk + '-' + sonSira + ')';
    }
    const a = Math.round(N / 3), c = Math.round(2 * N / 3);
    if (sira <= a) return 'Üst dilim (sıra 1-' + a + ')';
    if (sira <= c) return 'Orta dilim (sıra ' + (a + 1) + '-' + c + ')';
    return 'Alt dilim (sıra ' + (c + 1) + '-' + N + ')';
  }
  const kisaBant = etiket => { const m = (etiket || '').match(BANT_RE); return m ? m[1] : etiket; };

  /* Satır biçimi: [birim, türNo, altTürNo, kapsamNo, toplam, (sıklık, sıra, bantNo, havuzNo) x 4 kademe] */
  const SK = k => 5 + 4 * k, SR = k => 6 + 4 * k, BN = k => 7 + 4 * k, HV = k => 8 + 4 * k;

  function etiketNo(veri, metin) {
    if (!veri._etn) { veri._etn = new Map(); veri.etiketler.forEach((e, i) => veri._etn.set(e, i)); }
    metin = metin || '';
    if (!veri._etn.has(metin)) { veri._etn.set(metin, veri.etiketler.length); veri.etiketler.push(metin); }
    return veri._etn.get(metin);
  }

  /* Tür içi sıra ve bantları yeniden hesaplar. Eşit sıklıkta önceki sıra korunur, yeni birimler sona alınır.
     Dönen değer: bandı değişen satır sayısı. */
  function turBantlari(veri) {
    const R = veri.satirlar, E = veri.etiketler, degisen = new Set();
    for (let k = 0; k < veri.kademeler.length; k++) {
      const gruplar = new Map();
      R.forEach((r, i) => {
        let et = E[r[BN(k)]] || '';
        if (!(r[SK(k)] > 0)) { if (dahilMi(et) || !et) { r[BN(k)] = etiketNo(veri, GECMIYOR); degisen.add(i); } r[SR(k)] = 0; return; }
        if (et === GECMIYOR || et === '') et = 'Bant';               // yeni geçen birim hesaba girer
        if (!dahilMi(et) && et !== 'Bant') { r[SR(k)] = 0; return; } // seçim dışı olduğu gibi kalır
        if (!gruplar.has(r[1])) gruplar.set(r[1], []);
        gruplar.get(r[1]).push(i);
      });
      gruplar.forEach(liste => {
        liste.sort((a, b) => (R[b][SK(k)] - R[a][SK(k)]) || ((R[a][SR(k)] || 1e9) - (R[b][SR(k)] || 1e9)) || trSirala(R[a][0], R[b][0]));
        const N = liste.length;
        liste.forEach((i, j) => {
          const r = R[i], yeni = etiketNo(veri, bantEtiketi(j + 1, N));
          if (r[BN(k)] !== yeni) degisen.add(i);
          r[SR(k)] = j + 1; r[BN(k)] = yeni;
        });
      });
    }
    return degisen.size;
  }

  /* Bant özeti: "tür|kademe|bantNo" -> [türdeki birim sayısı, banttaki birim sayısı, en yüksek, en düşük sıklık] */
  function ozet(veri) {
    const O = {}, turN = {}, R = veri.satirlar, E = veri.etiketler;
    for (let k = 0; k < veri.kademeler.length; k++) R.forEach(r => {
      if (!dahilMi(E[r[BN(k)]])) return;
      const t = veri.turler[r[1]], a = t + '|' + k + '|' + r[BN(k)], f = r[SK(k)];
      turN[t + '|' + k] = (turN[t + '|' + k] || 0) + 1;
      const o = O[a] || (O[a] = [0, 0, f, f]); o[1]++; if (f > o[2]) o[2] = f; if (f < o[3]) o[3] = f;
    });
    Object.keys(O).forEach(a => { O[a][0] = turN[a.split('|').slice(0, 2).join('|')]; });
    return O;
  }

  /* Bütün liste: bütün türlerdeki birimler tek listede sıklığa göre sıralanır.
     Eşit sıklıktaki birimler aynı sırayı alır (1 + kendisinden daha sık geçen birim sayısı). */
  function butun(veri) {
    const R = veri.satirlar, E = veri.etiketler, B = { sira: [], N: [] };
    for (let k = 0; k < veri.kademeler.length; k++) {
      const s = new Int32Array(R.length), f = [];
      R.forEach((r, i) => { if (dahilMi(E[r[BN(k)]])) f.push(r[SK(k)]); });
      f.sort((a, b) => b - a);
      const ilk = new Map(); f.forEach((x, j) => { if (!ilk.has(x)) ilk.set(x, j + 1); });
      R.forEach((r, i) => { if (dahilMi(E[r[BN(k)]])) s[i] = ilk.get(r[SK(k)]); });
      B.sira.push(s); B.N.push(f.length);
    }
    return B;
  }

  /* ---------- şifreli yayın ----------
     Her birimin (normalleştirilmiş yazılışının) kaydı ayrı şifrelenir. Birimden PBKDF2-SHA256 ile 512 bit türetilir:
     ilk 10 bayt kaydın kimliğidir (dosya içindeki anahtar), ilk iki bayt kova dosyasını seçer, 16 ile 48. baytlar AES-256-GCM anahtarıdır.
     Böylece bir kaydı bulmak ve açmak için birimin yazılışını bilmek gerekir. */
  const nz = x => (x || '').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u0302]/g, '').normalize('NFC').replace(/[\u2019'`]/g, '').replace(/\s+/g, ' ').trim();
  const b64e = u => { let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
  const b64d = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const hex = u => Array.from(u, x => x.toString(16).padStart(2, '0')).join('');
  async function turet(n, meta) {
    const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(n), 'PBKDF2', false, ['deriveBits']);
    return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: b64d(meta.tuz), iterations: meta.iter, hash: 'SHA-256' }, k, 512));
  }
  const kimlik = bits => hex(bits.subarray(0, 10));
  const kovaNo = (bits, meta) => ((bits[0] << 8) | bits[1]) % meta.kova;
  const kovaAdi = no => String(no).padStart(2, '0') + '.json';
  async function sifrele(bits, nesne) {
    let m = JSON.stringify(nesne); m += ' '.repeat((32 - (new TextEncoder().encode(m).length % 32)) % 32);
    const iv = crypto.getRandomValues(new Uint8Array(12)), key = await crypto.subtle.importKey('raw', bits.slice(16, 48), 'AES-GCM', false, ['encrypt']);
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(m)));
    const p = new Uint8Array(12 + ct.length); p.set(iv); p.set(ct, 12); return b64e(p);
  }
  async function coz(bits, paket) {
    const ham = b64d(paket), key = await crypto.subtle.importKey('raw', bits.slice(16, 48), 'AES-GCM', false, ['decrypt']);
    return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: ham.subarray(0, 12) }, key, ham.subarray(12))));
  }

  g.SIKLIK_HESAP = { bantEtiketi, kisaBant, dahilMi, turBantlari, ozet, butun, etiketNo, GECMIYOR, SK, SR, BN, HV,
    nz, b64e, b64d, turet, kimlik, kovaNo, kovaAdi, sifrele, coz };
})(typeof window !== 'undefined' ? window : globalThis);
