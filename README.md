# Halfsies

A four-cut photobooth for two people in two places. One person opens a booth and sends the code, the other joins, and both cameras fire at the same moment. You decorate the strip together and each save a copy.

There are no accounts, no database and nothing to pay for. A booth exists only while the two browsers are open.

## Features

- **Six-character invite code**, a link that fills it in, or a QR code to scan
- **You choose who comes in**: the host sees who is at the door before anyone sees them
- **Live video** between the two browsers. Camera only: it never asks for the microphone
- **Phones and computers**, in any combination
- **Shared countdown**: both shutters fire together, even when the two device clocks disagree
- **Decorate together**: 20 designs (Christmas, New Year and other occasions included), colours, patterns, filters, captions and draggable stickers, all synced live
- **Both time zones** on the strip
- **Retake** a single cut
- **Choose your camera**: flip front and back on a phone, pick a webcam on a computer
- **Save** a 1200 × 3600 PNG, or a 4×6 print sheet with two strips
- **Picks up where you left off** when you switch to another app or tab and come back
- **Reconnects by itself** after a network drop, and sends over any photos that were missed
- **Survives a reload**: either person can get back into the same booth

## Run it locally

You need Node 22 or newer.

```bash
npm install
npm run dev
```

Open the address it prints in two browser windows. Browsers only allow the camera on `localhost` or over `https`, so to try it on a phone, deploy it first.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Type check and production build into `dist/` |
| `npm run preview` | Serve the production build |
| `npm run check` | Type check, lint and unit tests |
| `npm run og` | Redraws `public/og.png`, the preview image for shared links. Needs Google Chrome |
| `npm run test:e2e` | Real booths between Chrome windows with fake cameras. Needs Google Chrome installed |

## Deploy to Vercel

### 1. Import the project

1. Push this repository to GitHub.
2. In [Vercel](https://vercel.com/new), choose **Add New → Project** and import it.
3. Vercel detects Vite and reads `vercel.json`. Leave the build settings alone and press **Deploy**.

Or from a terminal: `npx vercel` for a preview, then `npx vercel --prod`.

Vercel runs the lint and unit tests before every build and keeps the old version online when they fail.

That's all. There are no settings to fill in, no other accounts to make, and Vercel's free Hobby plan is enough.

### 2. Try it for real

Send the link to a friend in a chat: a preview picture should appear under it. On Vercel its address is filled in during the build. On any other host, set `SITE_URL` (for example `https://booth.example.com`) when building.

Use two devices on **different** networks, for example a laptop on Wi-Fi and a phone on mobile data. Send the production address: Vercel can ask visitors of preview addresses to log in.

## Managing it

- **Update**: push to `main` and Vercel deploys it. Other branches get a preview address.
- **Tests**: GitHub Actions runs every check, browser tests included, on each push. See the **Actions** tab. To make Vercel wait for them, open **Deployment Checks** in the project's settings and pick both checks.
- **Undo a bad release**: in Vercel, open **Deployments**, pick the last good one and choose **Instant Rollback**.
- **Custom domain**: **Settings → Domains**. `https` is set up for you, and the camera needs it.
- **Update packages**: `npm outdated`, `npm update`, then `npm run check` and `npm run test:e2e`.

### If two people can't connect

The browsers try to connect directly. When their networks block that, the video goes through the free public PeerJS relay instead. It is a shared service without guarantees, so now and then a pair may see "your two networks couldn't connect". What helps:

- Switch one person from Wi-Fi to mobile data, or the other way round
- Turn off any VPN
- Avoid office and school networks

### Your own matchmaking server (optional)

You don't need this. To run your own, host [PeerServer](https://github.com/peers/peerjs-server) somewhere that keeps a process running all the time, then set the `VITE_PEER_*` variables from [.env.example](.env.example) in Vercel, replace `0.peerjs.com` in the `Content-Security-Policy` line of `vercel.json` with your server, and redeploy.

## Privacy

- The website is only files. It has no server code that could receive or store a photo.
- Video, photos and edits are encrypted between the two browsers, including when they pass through the PeerJS relay.
- The PeerJS server that introduces the two browsers sees the booth code and their network addresses, never the pictures.
- To find a route between the two browsers, they also ask a public Google server (STUN) for their own network address. Like any server you contact, it sees that address, but no code, name or picture. Once connected, the two browsers can see each other's network address too.
- Nobody sees the host's camera until the host taps **Let them in**. Names are typed by the visitor and not checked, so if you aren't sure who it is, ask in your chat first.
- A booth holds two people. Once someone is in, anyone else with the code is turned away.
- The fonts are part of the site, so nothing is loaded from Google Fonts.
- The browser remembers your name and chosen camera on your own device, and forgets everything else after the tab closes.

## How it works

```
 Host's browser  <------ video, photos, edits ------>  Guest's browser
        \                 (WebRTC, encrypted)               /
         \---- PeerJS server: finds the other browser -----/
```

- The host's version of the strip is the one that counts. Edits are sent as small messages, and every message is checked on arrival.
- The guest measures the host's clock, so "shutter at 12:00:05.000" means the same instant on both sides.
- Each browser photographs its own camera at full quality and sends the picture over. Until it arrives, a frame of the video call stands in.

### Structure

The interface follows [atomic design](https://atomicdesign.bradfrost.com/).

```
e2e/                Browser tests
public/             Icon and link preview image
scripts/            Draws the link preview image
src/
  components/
    atoms/          Button, TextField, Swatch, VideoFeed, QrCode...
    molecules/      OptionGroup, TabPanels, DesignCard, WaitingCard...
    organisms/      BoothStage, StylePanels, StripEditor, SaveActions...
    templates/      Page layouts with empty slots
    pages/          LobbyPage, RoomPage
  booth/            The session: store, connection, camera, shooting, editing, saving
  hooks/            React glue
  lib/
    strip/          Drawing the strip: designs, patterns, stickers, filters
    media/          Camera, photos, countdown sounds, wake lock
    net/            Messages, booth codes, clock sync, server settings
```

Three rules keep it tidy:

1. Each layer only imports from the layers below it.
2. Atoms and molecules get everything through props. Only organisms and up touch the booth store.
3. `lib/` knows nothing about React or the store.

### Common changes

- **New design or colour**: add a line to `DESIGNS`, `FESTIVE_DESIGNS` or `COLORS` in `src/lib/strip/options.ts`.
- **New sticker**: add an SVG path on a 100 × 100 box to `STICKERS` in `src/lib/strip/stickers.ts`. To offer it as a decoration too, add it to `OPTIONS.decoration`.
- **Changed the messages between browsers**: change `PEER_PREFIX` in `src/booth/connection.ts`, so old and new versions don't meet.

## Browser support

Current Chrome, Edge, Firefox and Safari 16 or newer. Browsers inside apps such as Messenger and Instagram often block the camera; the app asks people to open the link in Safari or Chrome.

## Ideas for later

- Shared undo for stickers and settings
- Installable app (PWA)

## License

[MIT](LICENSE). The fonts, [Jua](https://fonts.google.com/specimen/Jua) and [Gowun Dodum](https://fonts.google.com/specimen/Gowun+Dodum), have their own license, the SIL Open Font License.
