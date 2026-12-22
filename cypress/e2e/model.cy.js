// Model kararının oyunu değiştirdiğini kanıtlar (AK-7) ve model yokken v1 davranışını korur.

const girisiGec = (kararsiz = false) => {
  cy.contains('button', 'Deneyimliyim').click();
  cy.contains('button', 'Devam Et').click();
  if (kararsiz) ['Test mühendisi', 'Proje yöneticisi', 'Geliştirici'].forEach((r) => cy.contains('button', r).click());
  cy.contains('button', 'Devam Et').click();
  cy.contains('button', 'Kriz Masasına Geç').click();
};
const kararinSonunaGit = (metin) => {
  cy.contains('button', metin).click();
  cy.contains('button', 'Sonraki Karara Geç', { timeout: 10000 }).click();
};
const pDegeri = () => cy.get('[data-cy="p"]', { timeout: 30000 }).invoke('text').then(Number);

describe('Aynı sahne (Karar 2), iki oyuncu', () => {
  it('kararlı oyuncu: p < 0,50, sayaç çalışır', () => {
    cy.visit('/');
    girisiGec();
    cy.contains('button', 'Müdahaleyi Başlat').click();
    kararinSonunaGit('Eski sürüme geri dön');
    cy.contains('Karar 2 · Test').should('be.visible');
    pDegeri().should('be.lessThan', 0.5);
    cy.contains('Karar Sayacı').should('be.visible');
    cy.get('[data-cy="yardim"]').should('not.exist');
  });

  it('tereddütlü oyuncu: p ≥ 0,50, yardım modu açılır ve sayaç kalkar', () => {
    cy.visit('/');
    girisiGec(true);
    cy.contains('button', 'Müdahaleyi Başlat').click();
    cy.contains('Emin değil misin?').click();
    cy.wait(30000); // tereddüt: karar süresi modelin girdisi
    cy.contains('button', 'Karara Dön').click();
    cy.contains('button', 'Eski sürüme geri dön').click();
    cy.contains('button', 'Geri Al').click();
    kararinSonunaGit('Canlıda yama yap');
    cy.contains('Karar 2 · Test').should('be.visible');
    pDegeri().should('be.gte', 0.5);
    cy.get('[data-cy="yardim"]').should('be.visible').and('contain', 'süre baskısı kalktı');
    cy.contains('Karar Sayacı').should('not.exist');
  });
});

describe('Dayanıklılık ve veri', () => {
  it('model dosyası yüklenemezse oyun v1 kurallarıyla sürer', () => {
    cy.intercept('**/model.onnx', { statusCode: 503 }).as('model');
    cy.visit('/');
    cy.wait('@model');
    girisiGec();
    cy.contains('button', 'Müdahaleyi Başlat').click();
    cy.contains('Karar Sayacı').should('be.visible');
    cy.get('[data-cy="p"]').should('not.exist');
  });

  it('veri toplama modu üç satır yazar, model müdahale etmez', () => {
    cy.visit('/?veri=1');
    girisiGec();
    cy.contains('button', 'Müdahaleyi Başlat').click();
    kararinSonunaGit('Canlıda yama yap');
    cy.get('[data-cy="p"]').should('not.exist');
    kararinSonunaGit('Önce kısa test koş');
    cy.contains('button', 'Hasta adlarını maskele').click();
    cy.contains('button', 'Kriz Sonuç Raporunu Gör', { timeout: 10000 }).click();
    cy.get('textarea').invoke('val').then((csv) => {
      const [baslik, ...satirlar] = csv.trim().split('\n').map((s) => s.split(','));
      cy.readFile('data/oturumlar.csv').then((veri) => {
        expect(baslik.join(',')).to.equal(veri.split('\n')[0].trim());
      });
      expect(satirlar.map((s) => s[1])).to.deep.equal(['1', '2', '3']);
      expect(satirlar.map((s) => s[10])).to.deep.equal(['1', '0', '0']);
      expect(satirlar[1][4]).to.equal('1'); // Karar 1'deki B, sahne 2'de önceki yanlış
    });
  });
});
