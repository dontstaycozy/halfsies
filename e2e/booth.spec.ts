import { readFile } from 'node:fs/promises';
import { expect, test, type Browser, type Locator, type Page } from '@playwright/test';

const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };

/** Each person gets a separate browser profile, like two real devices. */
async function person(browser: Browser, options: Parameters<Browser['newContext']>[0] = {}) {
  const context = await browser.newContext({ timezoneId: 'Asia/Manila', ...options });
  const page = await context.newPage();
  page.on('pageerror', (error) => {
    throw error;
  });
  // Chrome's second fake camera crashes any tab that shows it, even an empty page. Leaves two good ones.
  await page.addInitScript(() => {
    const media = navigator.mediaDevices;
    const original = media.enumerateDevices.bind(media);
    media.enumerateDevices = async () => (await original()).filter((device) => device.label !== 'fake_device_1');
  });
  return page;
}

async function openBooth(page: Page, name = 'Mina') {
  await page.goto('/');
  await page.getByLabel('Your name').fill(name);
  await page.getByRole('button', { name: 'Open a booth' }).click();
  const code = page.getByText(/^[A-Z2-9]{6}$/);
  await expect(code).toBeVisible();
  return code.innerText();
}

async function joinBooth(page: Page, code: string, name = 'Leo') {
  await page.goto(`/#${code}`);
  await page.getByLabel('Your name').fill(name);
  await page.getByRole('button', { name: 'Join' }).click();
}

const door = (page: Page) => page.getByRole('region', { name: 'Someone at the door' });
const letIn = (host: Page) => door(host).getByRole('button', { name: 'Let them in' }).click();

const start = (page: Page) => page.getByRole('button', { name: 'Start 4 cuts' });
const strip = (page: Page) => page.getByLabel(/^Your photo strip/);
const tabs = (page: Page) =>
  page.getByRole('group', { name: /^(Decorate|Choose your strip)$/ }).and(page.locator('div')).getByRole('button');
const tab = (page: Page, name: string) => tabs(page).filter({ hasText: name });

/** Opens every tab and checks that the page never gets taller than the window. */
async function expectNoScrolling(page: Page) {
  for (const button of await tabs(page).all()) {
    await button.click();
    const extra = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    expect(extra, `with the ${await button.innerText()} tab open`).toBeLessThanOrEqual(0);
  }
  await tabs(page).first().click();
}

/** Both halves of the stage show video that is really playing. */
const expectBothVideos = (page: Page) =>
  expect
    .poll(() =>
      page.locator('video').evaluateAll(
        (all) =>
          all.filter((v) => {
            const video = v as HTMLVideoElement;
            const [track] = (video.srcObject as MediaStream | null)?.getVideoTracks() ?? [];
            return video.videoWidth && !video.paused && track?.readyState === 'live' && !track.muted;
          }).length,
      ), { timeout: 15_000 })
    .toBe(2);

const booth = (page: Page) =>
  page.evaluate(async () => {
    const { getBooth } = await import('/src/booth/store.ts' as string);
    const { stickers, shots, theirMirrored, cameraId } = getBooth();
    return {
      stickers: stickers as { x: number; y: number }[],
      allFinal: shots.every((s: Record<string, { final: boolean }>) => s.L?.final && s.R?.final) as boolean,
      ids: shots.map((s: Record<string, { id: string }>) => [s.L?.id, s.R?.id]) as string[][],
      theirMirrored: theirMirrored as boolean,
      cameraId: cameraId as string,
    };
  });

async function takeStrip(host: Page, guest: Page) {
  await host.getByRole('button', { name: '3', exact: true }).click();
  await start(host).click();
  await expect(strip(host)).toBeVisible({ timeout: 35_000 });
  await expect(strip(guest)).toBeVisible();
}

async function download(page: Page, button: Locator, path: string) {
  const saving = page.waitForEvent('download');
  await button.click();
  const file = await saving;
  await file.saveAs(path);
  return { name: file.suggestedFilename(), bytes: await readFile(path) };
}

test('a computer and a phone take, decorate and save a strip', async ({ browser }, testInfo) => {
  const host = await person(browser);
  const guest = await person(browser, { ...PHONE, timezoneId: 'Europe/Lisbon' });
  const code = await openBooth(host);
  await expect(start(host)).toBeDisabled();
  await joinBooth(guest, code);
  await letIn(host);
  await Promise.all([expectBothVideos(host), expectBothVideos(guest)]);
  const video = (await host.locator('video').first().boundingBox())!;
  const stage = (await host.getByLabel('Live booth').boundingBox())!;
  expect(video.height).toBeGreaterThan(stage.height * 0.8);
  await host.screenshot({ path: testInfo.outputPath('booth.png') });
  await guest.screenshot({ path: testInfo.outputPath('phone-booth.png') });
  await takeStrip(host, guest);

  await tab(guest, 'Date').click();
  await expect(guest.getByLabel('Caption')).toHaveValue('Mina & Leo');
  await guest.getByRole('button', { name: 'Both our times' }).click();
  await tab(host, 'Date').click();
  await expect(host.getByLabel('Left place')).toHaveValue('Manila');
  await expect(host.getByLabel('Right place')).toHaveValue('Lisbon');

  await tab(guest, 'Stickers').click();
  await guest.getByRole('button', { name: 'Add heart' }).click();
  await guest.getByRole('button', { name: 'Bigger' }).click();
  await strip(guest).scrollIntoViewIfNeeded();
  const box = (await strip(guest).boundingBox())!;
  const [sticker] = (await booth(guest)).stickers;
  await guest.mouse.move(box.x + sticker.x * box.width, box.y + sticker.y * box.height);
  await guest.mouse.down();
  await guest.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5, { steps: 8 });
  await guest.mouse.up();
  await expect.poll(async () => (await booth(host)).stickers[0]?.x).toBeCloseTo(0.5, 1);
  expect((await booth(host)).stickers).toEqual((await booth(guest)).stickers);
  expect((await booth(host)).allFinal).toBe(true);
  expect((await booth(guest)).allFinal).toBe(true);
  await host.screenshot({ path: testInfo.outputPath('edit.png') });
  await guest.screenshot({ path: testInfo.outputPath('phone-edit.png'), fullPage: true });

  const png = await download(
    host,
    host.getByRole('button', { name: 'Save the strip' }),
    testInfo.outputPath('strip.png'),
  );
  expect(png.name).toMatch(/^halfsies-\d{4}-\d\d-\d\d\.png$/);
  expect([png.bytes.readUInt32BE(16), png.bytes.readUInt32BE(20)]).toEqual([1200, 3600]);

  await tab(guest, 'Retake').click();
  await guest.getByRole('button', { name: 'Cut 2' }).click();
  await expect(host.getByText('Retaking cut 2')).toBeVisible();
  await expect(strip(host)).toBeVisible({ timeout: 15_000 });
});

for (const [device, options] of Object.entries({
  'small laptop': { viewport: { width: 1280, height: 640 } },
  'narrow window': { viewport: { width: 1010, height: 700 } },
  phone: PHONE,
})) {
  test(`the code and photo boxes fit on a ${device}`, async ({ browser }, testInfo) => {
    const page = await person(browser, options);
    const code = await openBooth(page);
    await page.evaluate(async () => {
      const { setBooth } = await import('/src/booth/store.ts' as string);
      setBooth({ code: 'WMWMWM' });
    });
    await expect(page.getByText(code)).toHaveCount(0);
    await page.screenshot({ path: testInfo.outputPath('widest.png') });
    const text = (await page.getByText('WMWMWM', { exact: true }).boundingBox())!;
    const card = (await page.getByText('WMWMWM', { exact: true }).locator('..').boundingBox())!;
    expect(text.x).toBeGreaterThanOrEqual(card.x);
    expect(text.x + text.width).toBeLessThanOrEqual(card.x + card.width);

    const thumbs = page.getByRole('img', { name: /^Cut \d/ });
    const controls = (await thumbs.first().locator('../..').boundingBox())!;
    const [first, last] = [(await thumbs.first().boundingBox())!, (await thumbs.last().boundingBox())!];
    expect(first.x).toBeGreaterThanOrEqual(controls.x);
    expect(last.x + last.width).toBeLessThanOrEqual(controls.x + controls.width);
  });
}

test('a festive design and its greeting show up for both, next to the names', async ({ browser }, testInfo) => {
  const host = await person(browser);
  const guest = await person(browser, PHONE);
  const code = await openBooth(host);
  await joinBooth(guest, code);
  await letIn(host);
  await expectBothVideos(host);
  await tab(host, 'Festive').click();
  await host.getByRole('button', { name: 'New Year', exact: true }).click();
  await tab(guest, 'Festive').click();
  await expect(guest.getByRole('button', { name: 'New Year', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(guest.getByRole('combobox', { name: 'Greeting' })).toHaveValue('newYear');
  const caption = (page: Page) =>
    page.evaluate(async () => (await import('/src/booth/store.ts' as string)).getBooth().style.caption as string);
  await expect.poll(() => caption(guest)).toBe('Mina & Leo');
  await host.screenshot({ path: testInfo.outputPath('festive.png') });
  await guest.screenshot({ path: testInfo.outputPath('festive-phone.png'), fullPage: true });

  // An everyday design takes the greeting away again.
  await tab(guest, 'Design').click();
  await guest.getByRole('button', { name: 'Picnic' }).click();
  await expect(host.getByRole('combobox', { name: 'Greeting' })).toHaveValue('');
});

test('in a narrow window the booth fits without scrolling', async ({ browser }) => {
  const page = await person(browser, { viewport: { width: 1130, height: 740 } });
  await openBooth(page);
  await expectNoScrolling(page);
});

test('on a laptop everything fits without scrolling', async ({ browser }, testInfo) => {
  const laptop = { viewport: { width: 1366, height: 680 } };
  const host = await person(browser, laptop);
  const guest = await person(browser, laptop);
  const code = await openBooth(host);
  await expectNoScrolling(host);
  await host.screenshot({ path: testInfo.outputPath('laptop-booth.png') });
  await joinBooth(guest, code);
  await letIn(host);
  await expectBothVideos(host);
  await takeStrip(host, guest);
  await expectNoScrolling(host);
  await host.screenshot({ path: testInfo.outputPath('laptop-edit.png') });
});

test('the microphone is never asked for', async ({ browser }) => {
  const page = await person(browser);
  await page.addInitScript(() => {
    const original = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia = (constraints) => {
      document.documentElement.dataset.audio = String(!!constraints?.audio);
      return original(constraints);
    };
  });
  await openBooth(page);
  await expect(page.locator('html')).toHaveAttribute('data-audio', 'false');
  await expect(page.getByText(/\bmic\b|mute/i)).toHaveCount(0);
});

test('a third person is turned away without disturbing the pair', async ({ browser }) => {
  const host = await person(browser);
  const guest = await person(browser);
  const stranger = await person(browser);
  const code = await openBooth(host);
  await joinBooth(guest, code);
  await letIn(host);
  await expectBothVideos(host);
  const partnerStream = () =>
    host.evaluate(async () => (await import('/src/booth/store.ts' as string)).getBooth().remoteStream.id);
  const before = await partnerStream();

  await joinBooth(stranger, code, 'Nosy');
  await expect(stranger.getByRole('alert')).toHaveText('Two people are already in that booth.');
  expect(await partnerStream()).toBe(before);
  await expect(host.getByText(/^Leo,/)).toBeVisible();
  await expectBothVideos(host);
});

/** Chrome's fake cameras don't say which way they point. This gives them a front and a back, like a phone. */
async function giveFrontAndBackCamera(page: Page) {
  await page.addInitScript(() => {
    const media = navigator.mediaDevices;
    const original = media.getUserMedia.bind(media);
    media.getUserMedia = async (constraints) => {
      const video = constraints!.video as MediaTrackConstraints;
      const mode = video.facingMode as string | { exact: string } | undefined;
      const facing = (typeof mode === 'object' ? mode.exact : mode) ?? 'user';
      const cameras = (await media.enumerateDevices()).filter((device) => device.kind === 'videoinput');
      const deviceId = { exact: cameras[facing === 'environment' ? 1 : 0].deviceId };
      const stream = await original({ video: { ...video, facingMode: undefined, deviceId } });
      const [track] = stream.getVideoTracks();
      const settings = track.getSettings.bind(track);
      track.getSettings = () => ({ ...settings(), facingMode: facing });
      return stream;
    };
  });
}

test('flipping also works when cameras do not say which way they point', async ({ browser }) => {
  const page = await person(browser, PHONE);
  await openBooth(page);
  const first = (await booth(page)).cameraId;
  await page.getByRole('button', { name: 'Flip camera' }).click();
  await expect.poll(async () => (await booth(page)).cameraId).not.toBe(first);
});

test('both can switch cameras without restarting the call', async ({ browser }) => {
  const host = await person(browser);
  const guest = await person(browser, PHONE);
  await giveFrontAndBackCamera(guest);
  const code = await openBooth(host);
  await joinBooth(guest, code);
  await letIn(host);
  await Promise.all([expectBothVideos(host), expectBothVideos(guest)]);

  const picker = host.getByRole('combobox', { name: 'Camera' });
  const first = await picker.inputValue();
  const ids = await picker.locator('option').evaluateAll((all) => all.map((o) => (o as HTMLOptionElement).value));
  const other = ids.find((id) => id !== first)!;
  await picker.selectOption(other);
  await expect(picker).toBeEnabled();
  await expect(picker).toHaveValue(other);
  // The new picture really comes from the camera that was picked.
  expect(
    await host.locator('video').first().evaluate(
      (v) => ((v as HTMLVideoElement).srcObject as MediaStream).getVideoTracks()[0].getSettings().deviceId,
    ),
  ).toBe(other);

  const before = (await booth(guest)).cameraId;
  await guest.getByRole('button', { name: 'Flip camera' }).click();
  await expect.poll(async () => (await booth(guest)).cameraId).not.toBe(before);
  await Promise.all([expectBothVideos(host), expectBothVideos(guest)]);
  // A back camera isn't a mirror, on either screen.
  await expect.poll(async () => (await booth(host)).theirMirrored).toBe(false);
  await guest.getByRole('button', { name: 'Flip camera' }).click();
  await expect.poll(async () => (await booth(host)).theirMirrored).toBe(true);
});

/** Makes some cameras fail the way Windows does when another program has them. */
async function makeBusy(page: Page, which: 'first' | 'all') {
  await page.addInitScript((busy) => {
    const media = navigator.mediaDevices;
    const original = media.getUserMedia.bind(media);
    media.getUserMedia = async (constraints) => {
      const [first] = (await media.enumerateDevices()).filter((device) => device.kind === 'videoinput');
      const { deviceId } = constraints!.video as { deviceId?: { exact: string } };
      if (busy === 'all' || !deviceId || deviceId.exact === first.deviceId) {
        throw new DOMException('Could not start video source', 'NotReadableError');
      }
      return original(constraints);
    };
  }, which);
}

test('a busy camera is skipped for one that works', async ({ browser }) => {
  const page = await person(browser);
  await makeBusy(page, 'first');
  await openBooth(page);
  const picker = page.getByRole('combobox', { name: 'Camera' });
  await expect(picker.locator('option').nth(1)).toHaveAttribute('value', await picker.inputValue());
});

test('says so when no camera will start', async ({ browser }) => {
  const page = await person(browser);
  await makeBusy(page, 'all');
  await page.goto('/');
  await page.getByRole('button', { name: 'Open a booth' }).click();
  await expect(page.getByRole('alert')).toContainText("Your camera won't start");
  await expect(page.getByRole('button', { name: 'Open a booth' })).toBeEnabled();
});

const localStreamId = (page: Page) =>
  page.evaluate(async () => (await import('/src/booth/store.ts' as string)).getBooth().localStream.id as string);
/** What the page notices when you come back from another app or tab. */
const comeBack = (page: Page) => page.evaluate(() => void document.dispatchEvent(new Event('visibilitychange')));

for (const [what, breakCamera] of Object.entries({
  'was switched off': (page: Page) =>
    page.evaluate(async () => {
      const { getBooth } = await import('/src/booth/store.ts' as string);
      getBooth().localStream.getTracks()[0].stop();
    }),
  // Says it is on, but no new pictures arrive.
  'is frozen': (page: Page) =>
    page.evaluate(() => {
      HTMLVideoElement.prototype.requestVideoFrameCallback = () => 0;
    }),
})) {
  test(`the camera comes back after leaving the page when it ${what}`, async ({ browser }) => {
    const host = await person(browser);
    const guest = await person(browser, PHONE);
    const code = await openBooth(host);
    await joinBooth(guest, code);
  await letIn(host);
    await Promise.all([expectBothVideos(host), expectBothVideos(guest)]);

    const [stream, camera] = [await localStreamId(guest), (await booth(guest)).cameraId];
    await breakCamera(guest);
    await comeBack(guest);
    await expect.poll(() => localStreamId(guest)).not.toBe(stream);
    expect((await booth(guest)).cameraId).toBe(camera);
    // Moving again on both screens, without anyone pressing a button.
    const frames = () =>
      host.evaluate(() => [...document.querySelectorAll('video')].map((v) => v.getVideoPlaybackQuality().totalVideoFrames));
    await expectBothVideos(guest);
    const before = await frames();
    await expect.poll(async () => (await frames()).every((n, i) => n > before[i] + 5)).toBe(true);
  });
}

test('a working camera is left alone, and paused videos play again', async ({ browser }) => {
  const page = await person(browser, PHONE);
  await openBooth(page);
  const stream = await localStreamId(page);
  await page.locator('video').evaluate((v) => (v as HTMLVideoElement).pause());
  // Also when the video is scrolled out of view.
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await comeBack(page);
  await page.waitForTimeout(2500);
  expect(await localStreamId(page)).toBe(stream);
  expect(await page.locator('video').evaluate((v) => (v as HTMLVideoElement).paused)).toBe(false);
});

test('the invite is shared as one tidy message', async ({ browser }) => {
  const page = await person(browser, PHONE);
  await page.addInitScript(() => {
    navigator.share = async (data) => {
      document.documentElement.dataset.shared = JSON.stringify(data);
    };
  });
  const code = await openBooth(page);
  await page.getByRole('button', { name: 'Send the invite' }).click();
  const shared = JSON.parse((await page.locator('html').getAttribute('data-shared'))!);
  expect(Object.keys(shared)).toEqual(['text']);
  expect(shared.text).toContain(`\nTap to join:\nhttp://localhost:5199/#${code}\n`);
});

test('a dropped connection comes back by itself', async ({ browser }) => {
  const host = await person(browser);
  const guest = await person(browser);
  const code = await openBooth(host);
  await joinBooth(guest, code);
  await letIn(host);
  await Promise.all([expectBothVideos(host), expectBothVideos(guest)]);
  await host.getByRole('button', { name: '3', exact: true }).click();
  await start(host).click();
  await expect.poll(async () => (await booth(guest)).ids[0][1]).toBeTruthy();

  // Cut the line in the middle of the four cuts, without any goodbye.
  await guest.evaluate(async () => {
    const { getConnection } = await import('/src/booth/transport.ts' as string);
    getConnection().peerConnection.close();
  });
  await expect(guest.getByText('Leo is back!').or(guest.getByText('Mina is back!'))).toBeVisible({ timeout: 40_000 });
  await Promise.all([expectBothVideos(host), expectBothVideos(guest)]);
  // Both end up with all eight halves, including the ones taken while apart.
  await expect.poll(async () => (await booth(host)).allFinal, { timeout: 20_000 }).toBe(true);
  await expect.poll(async () => (await booth(guest)).allFinal).toBe(true);
  expect((await booth(host)).ids).toEqual((await booth(guest)).ids);
});

test('a guest can reload and take the same spot', async ({ browser }) => {
  const host = await person(browser);
  const guest = await person(browser);
  const code = await openBooth(host);
  await joinBooth(guest, code);
  await letIn(host);
  await expectBothVideos(host);

  await guest.reload();
  await guest.getByRole('button', { name: 'Join' }).click();
  await Promise.all([expectBothVideos(host), expectBothVideos(guest)]);
});

test('a host can reload, keep the code and get the photos back', async ({ browser }) => {
  const host = await person(browser);
  const guest = await person(browser);
  const code = await openBooth(host);
  await joinBooth(guest, code);
  await letIn(host);
  await expectBothVideos(host);
  await takeStrip(host, guest);

  host.on('dialog', (dialog) => dialog.accept());
  await host.reload();
  await host.getByRole('button', { name: `Reopen booth ${code}` }).click();
  // The guest finds the booth again without doing anything, and hands back the photos.
  await expect(strip(host)).toBeVisible({ timeout: 40_000 });
  expect((await booth(host)).allFinal).toBe(true);
});

test('nobody sees the host before being let in', async ({ browser }, testInfo) => {
  const host = await person(browser, PHONE);
  const stranger = await person(browser);
  const guest = await person(browser);
  const code = await openBooth(host);
  const videos = (page: Page) => page.locator('video').count();

  await joinBooth(stranger, code, 'Nosy');
  await expect(stranger.getByText('Waiting for them to let you in…')).toBeVisible();
  await expect(door(host)).toContainText('Nosy wants to come in');
  await host.screenshot({ path: testInfo.outputPath('door-phone.png') });
  await stranger.screenshot({ path: testInfo.outputPath('asking.png') });
  // Long enough for a call to have come through.
  await stranger.waitForTimeout(2000);
  expect([await videos(host), await videos(stranger)]).toEqual([1, 1]);

  // The next in line has to wait for their own answer.
  await joinBooth(guest, code);
  await expect(guest.getByText('Waiting for them to let you in…')).toBeVisible();
  await door(host).getByRole('button', { name: 'Turn away' }).click();
  await expect(stranger.getByRole('alert')).toContainText("They didn't let you in");
  expect(await videos(stranger)).toBe(0);
  await expect(door(host)).toContainText('Leo wants to come in');
  await letIn(host);
  await expect(door(host)).toHaveCount(0);
  await Promise.all([expectBothVideos(host), expectBothVideos(guest)]);
});

test('someone who stops waiting disappears from the door', async ({ browser }) => {
  const host = await person(browser);
  const guest = await person(browser);
  const code = await openBooth(host);
  await joinBooth(guest, code);
  await expect(door(host)).toBeVisible();
  await guest.getByRole('button', { name: 'Leave' }).click();
  await expect(door(host)).toHaveCount(0, { timeout: 15_000 });

  // The other way round, the guest hears that the booth is gone.
  await joinBooth(guest, code);
  await expect(guest.getByText('Waiting for them to let you in…')).toBeVisible();
  await host.getByRole('button', { name: 'Leave' }).click();
  await expect(guest.getByRole('alert')).toHaveText('They closed the booth.', { timeout: 15_000 });
});

test('a guest can still get in when the matchmaker drops out during the wait', async ({ browser }) => {
  const host = await person(browser);
  const guest = await person(browser);
  await guest.addInitScript(() => {
    const Original = WebSocket;
    window.WebSocket = class extends Original {
      constructor(...args: ConstructorParameters<typeof Original>) {
        super(...args);
        if (String(args[0]).includes('peerjs')) addEventListener('cut-the-line', () => this.close(), { once: true });
      }
    };
  });
  const code = await openBooth(host);
  await joinBooth(guest, code);
  await expect(door(host)).toBeVisible();
  await guest.evaluate(() => void dispatchEvent(new Event('cut-the-line')));
  await guest.waitForTimeout(500);
  await letIn(host);
  await Promise.all([expectBothVideos(host), expectBothVideos(guest)]);
});

test('after a crash the strip can still be saved', async ({ browser }, testInfo) => {
  const host = await person(browser);
  const guest = await person(browser);
  const code = await openBooth(host);
  await joinBooth(guest, code);
  await letIn(host);
  await expectBothVideos(host);
  await takeStrip(host, guest);

  const setCameras = (cameras: unknown) =>
    host.evaluate(async (value) => {
      const { setBooth } = await import('/src/booth/store.ts' as string);
      setBooth({ view: 'booth', cameras: value });
    }, cameras);
  // Something the page can't be drawn with.
  await setCameras(null);
  await expect(host.getByRole('heading', { name: 'Something went wrong' })).toBeVisible();
  await host.screenshot({ path: testInfo.outputPath('crash.png') });
  const save = host.getByRole('button', { name: 'Save the strip' });
  expect((await download(host, save, testInfo.outputPath('strip.png'))).bytes.length).toBeGreaterThan(50_000);
  await setCameras([]);
  await host.getByRole('button', { name: 'Try again' }).click();
  await expectBothVideos(host);
});

test('the finished site works under its own security rules and only talks to the matchmaker', async ({ browser }, testInfo) => {
  const site = { baseURL: 'http://localhost:5197' };
  const host = await person(browser, site);
  const guest = await person(browser, { ...site, ...PHONE });
  const complaints: string[] = [];
  const hosts = new Set<string>();
  for (const page of [host, guest]) {
    page.on('console', (message) => message.type() === 'error' && complaints.push(message.text()));
    page.on('request', (request) => /^http/.test(request.url()) && hosts.add(new URL(request.url()).host));
  }
  const code = await openBooth(host);
  await joinBooth(guest, code);
  await letIn(host);
  await Promise.all([expectBothVideos(host), expectBothVideos(guest)]);
  await takeStrip(host, guest);
  await download(host, host.getByRole('button', { name: 'Save the strip' }), testInfo.outputPath('strip.png'));
  const policy = (await host.request.get('/')).headers()['content-security-policy'];
  expect(policy).toContain("default-src 'self'");
  const fonts = await host.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family));
  expect([...new Set(fonts.map((name) => name.replaceAll('"', '')))].sort()).toEqual(['Gowun Dodum', 'Jua']);
  expect(complaints).toEqual([]);
  expect([...hosts].sort()).toEqual(['localhost:5197', 'localhost:9199']);
});

test('explains a wrong code', async ({ browser }) => {
  const page = await person(browser);
  await joinBooth(page, 'ZZZZ99');
  // PeerServer holds messages for a missing peer for 5 seconds before it says so.
  await expect(page.getByRole('alert')).toContainText('No open booth has that code', { timeout: 15_000 });
});
