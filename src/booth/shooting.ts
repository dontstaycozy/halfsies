import { decodePhoto, encodePhoto, grabFrame } from '@/lib/media/photo';
import { beep } from '@/lib/media/sound';
import { ClockSync } from '@/lib/net/clock';
import type { HeldPhotos, ShootPlan } from '@/lib/net/protocol';
import type { Shot, Side } from '@/lib/strip/types';
import { emptyShots, getBooth, mySide, say, setBooth, theirSide } from './store';
import { send } from './transport';

/** Time between one shutter and the next countdown. */
const PAUSE_MS = 1700;
/** How long to wait for the partner's full-quality photos before showing the strip anyway. */
const PHOTO_WAIT_MS = 6000;

export const hostClock = new ClockSync();
const hostNow = () => Date.now() + hostClock.offset;
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const videos: Partial<Record<Side, HTMLVideoElement>> = {};
/** The stage hands over its <video> elements so photos can be taken from them. */
export function registerVideo(side: Side, element: HTMLVideoElement | null) {
  if (element) videos[side] = element;
  else delete videos[side];
}

export const getVideo = (side: Side) => videos[side];

let current: ShootPlan | null = null;
export function cancelShoot() {
  current = null;
  setBooth({ shooting: false, count: null, activeCut: null });
}

export function requestShoot(cuts: number[]) {
  const { role, shooting, connected } = getBooth();
  if (shooting || !connected) return;
  if (role === 'host') startShoot(cuts);
  else send({ type: 'shoot-request', cuts });
}

/** Host only: picks the start time that both browsers count down to. */
export function startShoot(cuts: number[]) {
  const { shooting, connected, me, them, style, takenAt } = getBooth();
  if (shooting || !connected || !me) return;
  const retake = cuts.length < 4;
  const plan: ShootPlan = {
    id: Math.random().toString(36).slice(2, 12),
    startsAt: Date.now() + (retake ? 2200 : 1000),
    seconds: style.seconds,
    cuts,
    takenAt: retake ? takenAt : Date.now(),
    zones: { L: me.zone, R: them?.zone ?? me.zone },
  };
  send({ type: 'shoot', plan });
  void runShoot(plan);
}

export async function runShoot(plan: ShootPlan) {
  if (current) return;
  current = plan;
  const cancelled = () => current !== plan;
  const retake = plan.cuts.length < 4;
  setBooth({ shooting: true, view: 'booth', takenAt: plan.takenAt, zones: plan.zones });
  if (retake) say(`Retaking cut ${plan.cuts[0] + 1}. Get ready!`, 2400);
  else setBooth({ shots: emptyShots() });

  const countdown = plan.seconds * 1000;
  for (const [n, cut] of plan.cuts.entries()) {
    setBooth({ activeCut: cut });
    const shutterAt = plan.startsAt + n * (countdown + PAUSE_MS) + countdown;
    let shown = 0;
    while (hostNow() < shutterAt) {
      const left = shutterAt - hostNow();
      const second = Math.ceil(left / 1000);
      if (second <= plan.seconds && second !== shown) {
        shown = second;
        setBooth({ count: second });
        beep(second === 1 ? 880 : 620);
      }
      await sleep(Math.max(4, Math.min(60, left)));
      if (cancelled()) return;
    }
    setBooth({ count: null });
    takePhoto(cut, plan.id);
  }

  const missing = () => plan.cuts.some((cut) => !getBooth().shots[cut][theirSide()]?.final);
  const giveUpAt = Date.now() + PHOTO_WAIT_MS;
  while (getBooth().connected && missing() && Date.now() < giveUpAt) await sleep(120);
  await sleep(700);
  if (cancelled()) return;
  cancelShoot();
  setBooth({ view: 'edit' });
}

function keepPhoto(cut: number, side: Side, shot: Shot) {
  const existing = getBooth().shots[cut][side];
  // Their real photo can arrive before we grab the stand-in frame. Never downgrade.
  if (!shot.final && existing?.final && existing.id === shot.id) return;
  setBooth((s) => ({
    shots: s.shots.map((pair, i) => (i === cut ? { ...pair, [side]: shot } : pair)),
    saved: false,
  }));
}

function takePhoto(cut: number, id: string) {
  setBooth((s) => ({ flashes: s.flashes + 1 }));
  beep(1500, 0.05, 0.05);
  const mine = mySide();
  const theirs = theirSide();
  const { mirrored, theirMirrored } = getBooth();
  const own = videos[mine] && grabFrame(videos[mine], mirrored);
  if (own) {
    const shot = { canvas: own, id, final: true, mirrored };
    keepPhoto(cut, mine, shot);
    void sendPhoto(cut, mine, shot);
  }
  // A frame of their video fills in until the photo from their own camera arrives.
  const preview = videos[theirs] && grabFrame(videos[theirs], theirMirrored);
  if (preview) keepPhoto(cut, theirs, { canvas: preview, id, final: false, mirrored: theirMirrored });
}

async function sendPhoto(cut: number, side: Side, { canvas, id, mirrored }: Shot) {
  send({ type: 'photo', cut, side, id, mirrored }, await encodePhoto(canvas));
}

const slot = (cut: number, side: Side) => `${cut}${side}`;

export function heldPhotos(): HeldPhotos {
  const held: HeldPhotos = {};
  getBooth().shots.forEach((pair, cut) => {
    for (const side of ['L', 'R'] as const) {
      const shot = pair[side];
      if (shot?.final && shot.id) held[slot(cut, side)] = shot.id;
    }
  });
  return held;
}

/** After a drop or a reload, fills the gaps in what the other person has. */
export function sendMissingPhotos(theyHave: HeldPhotos) {
  getBooth().shots.forEach((pair, cut) => {
    for (const side of ['L', 'R'] as const) {
      const shot = pair[side];
      const theirs = theyHave[slot(cut, side)];
      // We know best which photo of ourselves is the newest. For theirs, only fill in a blank.
      const needed = side === mySide() ? theirs !== shot?.id : !theirs;
      if (shot?.final && needed) void sendPhoto(cut, side, shot);
    }
  });
}

interface IncomingPhoto {
  cut: number;
  side: Side;
  mirrored: boolean;
  id?: string;
}
export async function receivePhoto({ cut, side, id, mirrored }: IncomingPhoto, bytes: BlobPart) {
  // They may fill in a half we lost, but never replace one we took.
  if (side === mySide() && getBooth().shots[cut][side]) return;
  const canvas = await decodePhoto(bytes);
  if (!canvas || !getBooth().connected) return;
  keepPhoto(cut, side, { canvas, id, final: true, mirrored });
  const { view, shooting, shots } = getBooth();
  if (view === 'booth' && !shooting && shots.every((s) => s.L?.final && s.R?.final)) setBooth({ view: 'edit' });
}
