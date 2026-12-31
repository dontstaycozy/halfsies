import { create } from 'zustand';
import type { CameraInfo, Facing } from '@/lib/media/camera';
import type { Person } from '@/lib/net/protocol';
import { DEFAULT_STYLE } from '@/lib/strip/style';
import type { ShotPair, Side, Sticker, StripStyle, ZonePair } from '@/lib/strip/types';

export type View = 'lobby' | 'booth' | 'edit';
export type Role = 'host' | 'guest';
/** What fills the other half while nobody is there. */
export type Waiting =
  /** Host: nobody has come yet, or they left. */
  | 'invite'
  /** Host: the guest dropped out and may come back by itself. */
  | 'away'
  /** Guest: first try. */
  | 'knocking'
  /** Guest: at the door until the host lets them in. */
  | 'asking'
  /** Guest: trying again after a drop. */
  | 'reconnecting'
  /** Guest: gave up trying. */
  | 'lost'
  /** Guest: the host left. */
  | 'closed';

export interface BoothState {
  view: View;
  busy: boolean;
  lobbyError: string;
  toast: { id: number; text: string } | null;

  role: Role | null;
  code: string;
  me: Person | null;
  them: Person | null;
  connected: boolean;
  waiting: Waiting | null;
  /** Host: who is at the door. */
  knocker: { id: string; name: string } | null;
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  cameras: CameraInfo[];
  cameraId: string;
  facing: Facing | undefined;
  switchingCamera: boolean;
  /** Whether each picture is shown like a mirror. */
  mirrored: boolean;
  theirMirrored: boolean;

  style: StripStyle;
  stickers: Sticker[];
  selectedId: string | null;
  shots: ShotPair[];
  takenAt: number;
  zones: ZonePair;
  saved: boolean;

  shooting: boolean;
  count: number | null;
  activeCut: number | null;
  /** Goes up with each photo, which replays the flash. */
  flashes: number;
}

export const emptyShots = (): ShotPair[] => [{}, {}, {}, {}];

export const useBooth = create<BoothState>()(() => ({
  view: 'lobby',
  busy: false,
  lobbyError: '',
  toast: null,

  role: null,
  code: '',
  me: null,
  them: null,
  connected: false,
  waiting: null,
  knocker: null,
  localStream: null,
  remoteStream: null,
  cameras: [],
  cameraId: '',
  facing: undefined,
  switchingCamera: false,
  mirrored: true,
  theirMirrored: true,

  style: DEFAULT_STYLE,
  stickers: [],
  selectedId: null,
  shots: emptyShots(),
  takenAt: Date.now(),
  zones: { L: 0, R: 0 },
  saved: true,

  shooting: false,
  count: null,
  activeCut: null,
  flashes: 0,
}));

export const getBooth = useBooth.getState;
export const setBooth = useBooth.setState;

export const mySide = (role = getBooth().role): Side => (role === 'guest' ? 'R' : 'L');
export const theirSide = (role = getBooth().role): Side => (role === 'guest' ? 'L' : 'R');
export const hasPhotos = (shots = getBooth().shots) => shots.some((s) => s.L || s.R);

let toastTimer: ReturnType<typeof setTimeout> | undefined;
let toastId = 0;
export function say(text: string, ms = 3800) {
  clearTimeout(toastTimer);
  setBooth({ toast: { id: ++toastId, text } });
  toastTimer = setTimeout(() => setBooth({ toast: null }), ms);
}
