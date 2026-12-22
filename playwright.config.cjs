const {defineConfig} = require('@playwright/test');

const baseURL = 'http://127.0.0.1:4186';
module.exports = defineConfig({
  testDir: './tests',
  forbidOnly: !!process.env.CI,
  workers: 2,
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: {
    baseURL, locale: 'ru-RU', reducedMotion: 'reduce',
    screenshot: 'only-on-failure', trace: 'retain-on-failure',
    serviceWorkers: 'block'
  },
  projects: [
    {name: 'desktop', use: {viewport: {width: 1440, height: 900}}},
    {name: 'mobile', use: {viewport: {width: 375, height: 812}, isMobile: true, hasTouch: true}}
  ],
  webServer: {
    command: 'node node_modules/http-server/bin/http-server _site -a 127.0.0.1 -p 4186 -c-1 -s',
    url: baseURL + '/index.html',
    reuseExistingServer: false
  }
});
