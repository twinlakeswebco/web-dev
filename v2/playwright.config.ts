import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests', testMatch: '**/*.spec.ts', timeout: 45000,
  webServer: {
    command: 'npm run preview',
    port: 4321,
    timeout: 120 * 1000,
    reuseExistingServer: true,
  },
  use: { baseURL: 'http://localhost:4321', trace: 'off' },
  workers: 3, reporter: [['list'], ['json', { outputFile: 'test-results/results.json' }]],
  projects: ['chromium', 'webkit', 'firefox'].map(browserName => {
    const isFirefox = browserName === 'firefox';
    return {
      name: browserName,
      use: { browserName: browserName as 'chromium' | 'webkit' | 'firefox', ...(isFirefox ? { headless: true, launchOptions: { executablePath: '/Applications/Firefox.app/Contents/MacOS/firefox' }, locale: 'en-US', viewport: { width: 1280, height: 720 }, ignoreHTTPSErrors: true, permissions: [], firefoxUserPrefs: { 'media.navigator.permission.disabled': true, 'permissions.default.microphone': 1, 'permissions.default.camera': 1 } } : {}), ...(browserName === 'chromium' ? { launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } } : {}) }
    };
  }),
});