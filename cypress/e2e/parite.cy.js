// Diferansiyel test: aynı model.onnx, iki ortam. Kahin: tests/parite.py → tests/parite.json.
// Kabul (spec §8.5, AK-8): her referans girdide |tarayıcı − Python| < 1e-4.

const { girdiler, tolerans } = require('../../tests/parite.json');

describe('Parite: tarayıcı (onnxruntime-web) ↔ Python (onnxruntime)', () => {
  girdiler.forEach(({ ad, girdi, p }) => {
    it(`${ad}: |Δ| < ${tolerans}`, () => {
      cy.visit('/', { qs: { parite: JSON.stringify(girdi) } });
      cy.get('[data-cy="p"]', { timeout: 30000 }).invoke('text').then((metin) => {
        const fark = Math.abs(Number(metin) - p);
        cy.log(`tarayıcı ${metin} · Python ${p} · |Δ| ${fark.toExponential(1)}`);
        expect(fark).to.be.lessThan(tolerans);
      });
    });
  });

  it('eksik özellikte sayı uydurmaz, hata gösterir', () => {
    cy.visit('/', { qs: { parite: JSON.stringify({ seviye: 1 }) } });
    cy.get('[data-cy="hata"]', { timeout: 30000 }).should('contain', 'eksik özellik');
    cy.get('[data-cy="p"]').should('not.exist');
  });
});
