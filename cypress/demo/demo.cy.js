// Demo kaydı: aynı sahnede (Karar 2) iki oyuncu, modelden iki farklı karar. 60–90 sn.
// npx cypress run --browser chrome --config specPattern=cypress/demo/*.cy.js

const altyazi = (metin) => cy.document().then((d) => {
  const el = d.getElementById('altyazi') ?? d.body.appendChild(Object.assign(d.createElement('div'), { id: 'altyazi' }));
  el.style.cssText = 'position:fixed;bottom:0;left:0;right:0;padding:12px 14px;background:#38bdf8;color:#04121c;font:600 14px/1.4 system-ui;z-index:9;pointer-events:none';
  el.textContent = metin;
  // Sürekli küçük hareket: ekran değişmezse kayıt kare yazmıyor.
  el.getAnimations().forEach((x) => x.cancel());
  el.animate([{ opacity: 1 }, { opacity: 0.9 }], { duration: 700, iterations: Infinity, direction: 'alternate' });
  d.getElementById('uygulama').style.minHeight = 'calc(100vh - 66px)'; // altyazı oyunu örtmesin
});
const tikla = (metin, bekle = 900) => { cy.contains('button', metin).click(); cy.wait(bekle); };
const gec = (metin) => {
  cy.contains('button', metin).click();
  cy.contains('button', 'Sonraki Karara Geç', { timeout: 10000 }).should('be.visible');
  cy.wait(1500);
  cy.contains('button', 'Sonraki Karara Geç').click();
};

it('SE Primer v2 demo', () => {
  cy.visit('/');
  altyazi('1. oyuncu: Deneyimliyim diyor, hızlı ve kararlı.');
  cy.wait(2500);
  tikla('Deneyimliyim'); tikla('Devam Et'); tikla('Devam Et'); tikla('Kriz Masasına Geç', 1800);
  tikla('Müdahaleyi Başlat', 2500);
  gec('Eski sürüme geri dön');
  cy.get('[data-cy="p"]').invoke('text').then((p) => altyazi(`Karar 2, 1. oyuncu: p = ${Number(p).toFixed(2)} < 0,50. Sayaç çalışıyor, ipucu yok.`));
  cy.contains('Karar Sayacı').should('be.visible');
  cy.wait(7000);

  cy.visit('/');
  altyazi('2. oyuncu: O da Deneyimliyim diyor, ama tereddütlü.');
  cy.wait(2000);
  tikla('Deneyimliyim'); tikla('Devam Et');
  altyazi('Girişte fikrini değiştiriyor.');
  tikla('Test mühendisi'); tikla('Proje yöneticisi'); tikla('Geliştirici'); tikla('Devam Et'); tikla('Kriz Masasına Geç', 1500);
  tikla('Müdahaleyi Başlat', 1500);
  altyazi('Karar 1: tutora danışıyor, uzun düşünüyor.');
  cy.contains('Emin değil misin?').click();
  cy.wait(11000); tikla('Başka bir açıdan sor', 11000); tikla('Karara Dön', 4000);
  altyazi('Seçiyor, geri alıyor, sonra B diyor.');
  tikla('Eski sürüme geri dön', 1200); tikla('Geri Al', 1500);
  gec('Canlıda yama yap');
  cy.get('[data-cy="p"]').invoke('text').then((p) => altyazi(`Aynı sahne, 2. oyuncu: p = ${Number(p).toFixed(2)} ≥ 0,50. Yardım modu açıldı, sayaç kalktı.`));
  cy.get('[data-cy="yardim"]').should('be.visible');
  cy.contains('Karar Sayacı').should('not.exist');
  cy.wait(9000);
});
