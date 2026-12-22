import { tahminEt, kaynak } from './model.js';
import { GIRIS, KARARLAR, kararSonucu, son } from './senaryo.js';

const kok = document.getElementById('uygulama');
const url = new URLSearchParams(location.search);
const DEPO = 'se-primer-oturumlar';
const SUTUNLAR = ['oturum', 'sahne_no', 'seviye', 'onceki_sure_sn', 'onceki_yanlis_sayisi', 'ipucu_sayisi',
  'geri_al_sayisi', 'giris_degisim', 'karar_suresi_sn', 'secim', 'ipucu_gerekti', 'kaynak'];

let o; // oyun durumu
let zamanlayici;
let veriModu = url.has('veri');

const saniye = (baslangic) => Math.round((performance.now() - baslangic) / 100) / 10;
const kimlikUret = () => [...crypto.getRandomValues(new Uint8Array(4))].map((b) => b.toString(16).padStart(2, '0')).join('');

function goster(html, olaylar = {}) {
  clearInterval(zamanlayici);
  kok.innerHTML = html;
  for (const [secici, islev] of Object.entries(olaylar)) {
    kok.querySelectorAll(secici).forEach((el) => el.addEventListener('click', () => islev(el)));
  }
  window.scrollTo(0, 0);
}

function basla() {
  o = {
    oturum: kimlikUret(), seviye: 'Yeni başladım', rol: 'Geliştirici', hedef: 'Mimari',
    secimler: {}, satirlar: [], yanlis: 0, ipucu: 0, geriAl: 0, degisim: 0, oncekiSure: 0,
  };
  giris(0);
}

// --- Giriş ---------------------------------------------------------------

function giris(adim) {
  const { alan, baslik, aciklama, secenekler } = GIRIS[adim];
  let secildi = false;
  goster(`
    <div class="ust"><span>SE Primer v2</span><span>${adim + 1} / 3</span></div>
    <h1>${baslik}</h1><p class="soluk">${aciklama}</p>
    ${secenekler.map(([ad, tanim]) => `<button class="secenek" data-ad="${ad}" aria-pressed="${o[alan] === ad}"><b>${ad}</b><small>${tanim}</small></button>`).join('')}
    ${adim === 0 ? `<label class="kart onay"><input type="checkbox" id="veri" ${veriModu ? 'checked' : ''}>
      <span><b>Veri toplama modu</b><small>Karar süreleri ve seçimler anonim olarak yalnız bu tarayıcıda tutulur, sen paylaşmazsan bir yere gitmez. Ad, e-posta, cihaz bilgisi alınmaz. Katılım isteğe bağlı.</small></span></label>` : ''}
    <div class="alt"><button class="ana">${adim === 2 ? 'Kriz Masasına Geç' : 'Devam Et'}</button></div>`, {
    '.secenek': (el) => {
      if (secildi && o[alan] !== el.dataset.ad) o.degisim += 1; // ilk seçim değişiklik sayılmaz
      secildi = true;
      o[alan] = el.dataset.ad;
      kok.querySelectorAll('.secenek').forEach((b) => b.setAttribute('aria-pressed', b === el));
    },
    '.ana': () => {
      if (adim === 0) veriModu = document.getElementById('veri').checked;
      if (adim < 2) giris(adim + 1); else alarm();
    },
  });
}

function alarm() {
  const acilis = performance.now();
  goster(`
    <div class="ust"><span>Acil kriz alarmı</span><span>08:00</span></div>
    <div class="kart alarm"><h1>Randevu sistemi çöktü. 300 hasta bekliyor.</h1>
      <p>Dün gece yeni sürüm canlıya çıktı. 08:25'e kadar sistemi ayağa kaldır.</p></div>
    <div class="kart"><small>Nöbetçi: ${o.rol} · Odak: ${o.hedef} · ${o.seviye}</small>
      <small>[07:59:45] v2.5.0 yayınlandı<br>[08:00:03] Bağlantı havuzu doldu (50/50)<br>[08:00:12] Randevu istekleri 500 dönüyor</small></div>
    <div class="alt"><button class="ana">Müdahaleyi Başlat</button></div>`, {
    '.ana': () => { o.oncekiSure = saniye(acilis); karar(1); },
  });
}

// --- Karar ---------------------------------------------------------------

async function karar(sahne) {
  const ekran = {
    sahne, acilis: performance.now(), tutor: false, geriAl: 0, kalan: 60, yardim: false, p: null,
    girdi: {
      seviye: o.seviye === 'Deneyimliyim' ? 1 : 0, sahne_no: sahne, onceki_sure_sn: o.oncekiSure,
      onceki_yanlis_sayisi: o.yanlis, ipucu_sayisi: o.ipucu, geri_al_sayisi: o.geriAl, giris_degisim: o.degisim,
    },
  };
  o.ekran = ekran;
  kararCiz(ekran);
  try {
    const { p, esik } = await tahminEt(ekran.girdi);
    Object.assign(ekran, { p, esik, yardim: p >= esik && !veriModu }); // veri toplarken model müdahale etmez
  } catch { return; } // model yok: v1 kuralları
  if (o.ekran === ekran && ekran.gorunur) kararCiz(ekran);
}

function kararCiz(e) {
  const k = KARARLAR[e.sahne];
  const sayac = e.girdi.seviye === 1 && !e.yardim;
  const secenek = (harf) => `<button class="sec" data-harf="${harf}"><b>${harf}. ${k[harf][0]}</b><small>${k[harf][1]}</small></button>`;
  goster(`
    <div class="ust"><span>Karar ${e.sahne} · ${k.alan}</span><span>${k.saat}</span></div>
    <h2>${k.soru}</h2><p class="soluk">${k.baglam}</p>
    ${sayac ? `<div class="kart"><div class="ust"><span>Karar Sayacı</span><b data-cy="sayac">${e.kalan} sn</b></div><div class="cubuk"><i style="width:${e.kalan / 0.6}%"></i></div></div>` : ''}
    ${e.yardim ? `<div class="kart yardim" data-cy="yardim"><b>Yardım modu açık${e.girdi.seviye === 1 ? ' · süre baskısı kalktı' : ''}</b><p>${k.somut}</p></div>`
      : e.girdi.seviye === 0 ? `<div class="kart ipucu"><b>Nöbetçi İpucu</b><p>${k.ipucu}</p></div>` : ''}
    ${secenek('A')}${secenek('B')}
    <div class="alt"><button class="ikincil tutor">Emin değil misin? Sokratik tutora danış</button>
      ${e.p === null || veriModu ? '' : `<p class="model">Model: yardım ihtiyacı p = <span data-cy="p">${e.p.toFixed(6)}</span> · eşik ${e.esik.toFixed(2)}</p>`}</div>`, {
    '.sec': (el) => secimYap(e, el.dataset.harf),
    '.tutor': () => tutor(e),
  });
  e.gorunur = true;
  if (sayac) sayaciBaslat(e);
}

function sayaciBaslat(e) {
  zamanlayici = setInterval(() => {
    e.kalan -= 1;
    const yazi = kok.querySelector('[data-cy="sayac"]');
    if (yazi) {
      yazi.textContent = `${e.kalan} sn`;
      kok.querySelector('.cubuk i').style.width = `${e.kalan / 0.6}%`;
    }
    if (e.kalan <= 0) kesinlestir(e, 'B', saniye(e.acilis), true);
  }, 1000);
}

function tutor(e) {
  const k = KARARLAR[e.sahne];
  if (!e.tutor) { e.tutor = true; e.soru = 0; }
  e.gorunur = false;
  goster(`
    <div class="ust"><span>Sokratik tutor · Karar ${e.sahne}</span></div>
    <div class="kart ipucu"><b>Cevabı söylemem, ama şunu düşün:</b><p>${k.tutor[e.soru % k.tutor.length]}</p></div>
    <button class="ikincil baska">Başka bir açıdan sor</button>
    <div class="alt"><button class="ana">Karara Dön</button></div>`, {
    '.baska': () => { e.soru += 1; tutor(e); },
    '.ana': () => kararCiz(e),
  });
  if (e.girdi.seviye === 1 && !e.yardim) sayaciBaslat(e); // tutor sayacı durdurmaz (spec V7)
}

function secimYap(e, harf) {
  const sure = saniye(e.acilis);
  e.gorunur = false;
  goster(`
    <div class="ust"><span>Karar ${e.sahne} · seçim yapıldı</span></div>
    <div class="kart"><h2>${harf}. ${KARARLAR[e.sahne][harf][0]}</h2><small>3 saniye içinde vazgeçebilirsin.</small></div>
    <button class="ikincil geri">Geri Al</button>`, {
    '.geri': () => { e.geriAl += 1; kararCiz(e); },
  });
  zamanlayici = setInterval(() => kesinlestir(e, harf, sure, false), 3000);
}

function kesinlestir(e, harf, sure, sureDoldu) {
  clearInterval(zamanlayici);
  e.gorunur = false;
  o.secimler[e.sahne] = harf;
  o.satirlar.push({
    oturum: o.oturum, ...e.girdi, karar_suresi_sn: sure, secim: harf,
    ipucu_gerekti: Number(harf === 'B' || e.tutor || e.geriAl > 0), kaynak: 'gercek',
  });
  o.yanlis += Number(harf === 'B');
  o.ipucu += Number(e.tutor);
  o.geriAl += e.geriAl;
  o.oncekiSure = sure;
  sonuc(e.sahne, harf, sureDoldu);
}

function sonuc(sahne, harf, sureDoldu) {
  const [sistem, veri, neden] = kararSonucu(sahne, o.secimler);
  goster(`
    <div class="ust"><span>Karar ${sahne} sonucu</span></div>
    ${sureDoldu ? '<div class="kart alarm"><b>Süre doldu. Ekip B seçeneğini uyguladı.</b></div>' : ''}
    <div class="kart"><small>Verilen karar</small><h2>${harf}. ${KARARLAR[sahne][harf][0]}</h2>
      <p><span class="${sistem === 'Sistem Ayakta' ? 'iyi' : 'kotu'}">${sistem}</span> · <span class="${veri === 'Veri Güvende' ? 'iyi' : 'kotu'}">${veri}</span></p></div>
    <div class="kart"><b>Neden?</b><p>${neden}</p></div>
    <div class="alt"><button class="ana">${sahne === 3 ? 'Kriz Sonuç Raporunu Gör' : 'Sonraki Karara Geç'}</button></div>`, {
    '.ana': () => (sahne === 3 ? bitis() : karar(sahne + 1)),
  });
}

// --- Bitiş ve veri -------------------------------------------------------

const depoOku = () => { try { return JSON.parse(localStorage.getItem(DEPO)) ?? []; } catch { return []; } };
const csv = (satirlar) => [SUTUNLAR.join(','), ...satirlar.map((s) => SUTUNLAR.map((a) => s[a]).join(','))].join('\n') + '\n';

function bitis() {
  const [baslik, aciklama, iyi] = son(o.secimler);
  let satirlar = o.satirlar;
  if (veriModu) {
    satirlar = [...depoOku(), ...o.satirlar];
    try { localStorage.setItem(DEPO, JSON.stringify(satirlar)); } catch { /* depo kapalı: yalnız bu oturum */ }
  }
  goster(`
    <div class="ust"><span>Kriz sonuç raporu</span><span>08:25</span></div>
    <div class="kart"><h1 class="${iyi ? 'iyi' : 'kotu'}">${baslik}</h1><p>${aciklama}</p>
      <small>${[1, 2, 3].map((n) => `Karar ${n}: ${o.secimler[n]}`).join(' · ')}</small></div>
    ${veriModu ? `<div class="kart"><b>Bu tarayıcıda ${satirlar.length / 3} oturum var</b>
      <small>Oynamayı bitirince dosyayı indir ya da metni kopyalayıp seni davet eden kişiye gönder.</small>
      <textarea readonly aria-label="Oturum verisi">${csv(satirlar)}</textarea>
      <button class="ikincil indir">CSV indir</button><button class="ikincil kopyala">Metni kopyala</button></div>` : ''}
    <div class="alt"><button class="ana yeniden">Yeniden Oyna</button></div>`, {
    '.yeniden': basla,
    '.indir': () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([csv(satirlar)], { type: 'text/csv' }));
      a.download = `oturumlar_${o.oturum}.csv`;
      a.click();
    },
    '.kopyala': async (el) => {
      kok.querySelector('textarea').select();
      try { await navigator.clipboard.writeText(csv(satirlar)); el.textContent = 'Kopyalandı'; } catch { el.textContent = 'Metin seçildi, elle kopyala'; }
    },
  });
}

// --- Parite kancası ------------------------------------------------------
// ?parite={"seviye":0,...} → oyun açılmaz; aynı tahminEt() fonksiyonunun sonucu gösterilir.

async function parite(json) {
  goster('<p>Model yükleniyor…</p>');
  try {
    const { p } = await tahminEt(JSON.parse(json));
    goster('<div class="parite">p = <span data-cy="p"></span><br><small data-cy="kaynak"></small></div>');
    kok.querySelector('[data-cy="p"]').textContent = p.toFixed(8);
    kok.querySelector('[data-cy="kaynak"]').textContent = kaynak;
  } catch (e) {
    goster('<p data-cy="hata"></p>');
    kok.querySelector('[data-cy="hata"]').textContent = `Hata: ${e.message}`;
  }
}

if (url.has('parite')) parite(url.get('parite')); else basla();
