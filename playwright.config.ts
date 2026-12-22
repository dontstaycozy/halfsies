import { defineConfig } from '@playwright/test';

// Two browsers meet through a PeerServer running on this machine, so the tests
// never touch the public PeerJS service.
export default defineConfig({
  testDir: 'e2e',
  timeout: 60_000,
  // Every test opens its own booth, so they can run side by side.
  fullyParallel: true,
  workers: 5,
  use: {
    baseURL: 'http://localhost:5199',
    channel: 'chrome',
    viewport: { width: 1280, height: 860 },
    permissions: ['camera'],
    actionTimeout: 15_000,
    launchOptions: {
      args: ['--use-fake-device-for-media-stream=device-count=3', '--use-fake-ui-for-media-stream'],
    },
  },
  webServer: [
    { command: 'npx peerjs --port 9199 --path /booth', port: 9199 },
    { command: 'npx vite --port 5199 --strictPort --mode e2e', port: 5199 },
  ],
});
