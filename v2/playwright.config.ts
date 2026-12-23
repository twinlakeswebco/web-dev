import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  timeout: 45000,
  use: { baseURL: process.env.TEST_URL || 'http://127.0.0.1:4321', trace: 'retain-on-failure' },
  workers: 3,
  reporter: [['list'], ['json', { outputFile: 'test-results/results.json' }]],
  projects: ['chromium', 'firefox', 'webkit'].map(browserName => ({
    name: browserName,
    use: { browserName: browserName as 'chromium' | 'firefox' | 'webkit',
      ...(browserName === 'chromium' ? { launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } } : {}),
    }
  })),
});
