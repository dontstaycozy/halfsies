// Draws public/og.png, the picture chat apps show under a shared link, with the app's own
// strip painter. Run `npm run og` after changing the look of the strip. Needs Google Chrome.
import { writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { createServer } from 'vite';

const server = await createServer({ server: { port: 5198 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage();
  await page.goto('http://localhost:5198/');
  const dataUrl = await page.evaluate(async () => {
    const { paintStrip } = await import('/src/lib/strip/paint.ts');
    const { buddyShots } = await import('/src/lib/strip/buddies.ts');
    const { DEFAULT_STYLE } = await import('/src/lib/strip/style.ts');
    await Promise.all([document.fonts.load('80px Jua'), document.fonts.load('40px "Gowun Dodum"')]);

    const canvas = Object.assign(document.createElement('canvas'), { width: 1200, height: 630 });
    const c = canvas.getContext('2d');
    c.fillStyle = '#ffc7d6';
    c.fillRect(0, 0, 600, 630);
    c.fillStyle = '#c3e1f8';
    c.fillRect(600, 0, 600, 630);

    c.fillStyle = '#3b2340';
    c.font = '124px Jua';
    c.fillText('Halfsies', 64, 270);
    c.font = '38px "Gowun Dodum"';
    c.fillText('Your half, their half,', 68, 350);
    c.fillText('one photo strip.', 68, 402);

    const grid = document.createElement('canvas');
    grid.width = 2312;
    grid.height = 1980;
    paintStrip(grid.getContext('2d'), {
      style: {
        ...DEFAULT_STYLE,
        layout: 'grid',
        colorLeft: '#ffedb3',
        colorRight: '#e4d0f5',
        caption: 'your half, my half',
        dateMode: 'both',
        placeLeft: 'Seoul',
        placeRight: 'Lisbon',
      },
      shots: buddyShots(),
      stickers: [{ id: '1', kind: 'bow', x: 0.04, y: 0.05, scale: 3, rotation: -0.25 }],
      takenAt: Date.UTC(2026, 1, 14, 5, 20),
      zones: { L: 540, R: 0 },
    });
    c.translate(850, 315);
    c.rotate(0.06);
    c.fillStyle = 'rgba(59,35,64,.16)';
    c.fillRect(-296, -252, 616, 528);
    c.imageSmoothingQuality = 'high';
    c.drawImage(grid, -308, -264, 616, 528);
    return canvas.toDataURL('image/png');
  });
  await writeFile(new URL('../public/og.png', import.meta.url), Buffer.from(dataUrl.split(',')[1], 'base64'));
  console.log('Wrote public/og.png');
} finally {
  await browser.close();
  await server.close();
}
