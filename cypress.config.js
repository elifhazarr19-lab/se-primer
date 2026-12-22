const { defineConfig } = require('cypress');

module.exports = defineConfig({
  e2e: {
    baseUrl: process.env.BASE_URL || 'https://elifhazarr19-lab.github.io/se-primer/web',
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: false,
    video: true,
    videosFolder: 'cypress/videos',
    defaultCommandTimeout: 10000,
    viewportWidth: 390,
    viewportHeight: 844,
  },
});
