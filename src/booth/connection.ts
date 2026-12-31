import { Peer, type DataConnection, type MediaConnection } from 'peerjs';
import { beep, unlockSound } from '@/lib/media/sound';
import { keepScreenOn } from '@/lib/media/wakeLock';
import { getPeerOptions } from '@/lib/net/peerOptions';
import type { Message } from '@/lib/net/protocol';
import { inviteLink, inviteMessage, newRoomCode, parseRoomCode } from '@/lib/net/roomCode';
import { localZone } from '@/lib/strip/date';
import { startCamera, stopCamera } from './camera';
import { changeSetting, putSticker, removeSticker } from './editing';
import { admittedGuest, guestToken, hostedCode, savedName } from './memory';
import {
  cancelShoot,
  heldPhotos,
  hostClock,
  receivePhoto,
  runShoot,
  sendMissingPhotos,
  startShoot,
} from './shooting';
import { emptyShots, getBooth, hasPhotos, say, setBooth } from './store';
import { fromPacket, getCall, getConnection, send, setCall, setConnection, toPacket } from './transport';

/** Keeps our codes apart from other apps on the shared PeerJS server. Change it when the messages change. */
const PEER_PREFIX = 'halfsies-booth-v5-';
const PING_EVERY_MS = 3000;
const SILENT_MS = 9000;
const LOST_MS = 14_000;
const JOIN_TIMEOUT_MS = 25_000;
/** How long a guest waits at the door for an answer. */
const ASK_FOR_MS = 300_000;
const MAX_KNOCKERS = 5;
const RECONNECT_FOR_MS = 90_000;
const RECONNECT_TIMEOUT_MS = 12_000;
const RECONNECT_PAUSE_MS = 2000;
const MAX_PHOTO_BYTES = 8_000_000;

const TEXT = {
  network: "Can't reach the connection service right now. Check your internet and try again.",
  badCode: 'Invite codes have 6 letters and numbers. Check it and try again.',
  noBooth: 'No open booth has that code. Check the code, and ask them to keep the booth open on their screen.',
  blocked:
    "The booth is there, but your two networks couldn't connect. Switch one of you to different Wi-Fi or mobile data, turn off any VPN, and try again.",
  full: 'Two people are already in that booth.',
  noAnswer: 'Nobody answered. Ask them to look at the booth on their screen, then try again.',
  declined: "They didn't let you in. Check with them, then try again.",
  closed: 'They closed the booth.',
};

let peer: Peer | null = null;
const peerOptions = getPeerOptions();
let heardAt = 0;
/** Whether we have already greeted this person, to say "is back" instead of "is here". */
let met = false;
let heartbeat: ReturnType<typeof setInterval> | undefined;
/** Goes up on every create, join, reconnect and leave, so slow steps can tell they are out of date. */
let attempt = 0;

interface Knocker {
  connection: DataConnection;
  name: string;
  token: string;
}
/** Host only: people at the door, first come first served. */
let knockers: Knocker[] = [];

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/* ---------- entering ---------- */

const failInLobby = (text: string) => setBooth({ view: 'lobby', busy: false, lobbyError: text });

function city(): string {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? '';
  return (zone.split('/').pop() ?? '').replaceAll('_', ' ').slice(0, 16);
}

function closeCamera() {
  stopCamera();
  keepScreenOn(false);
}

/** Camera and name. Returns false when it failed or was overtaken. */
async function prepare(name: string): Promise<boolean> {
  const mine = ++attempt;
  const current = () => mine === attempt;
  setBooth({ lobbyError: '', busy: true });
  unlockSound();
  try {
    await startCamera(current);
  } catch (error) {
    if (current()) failInLobby((error as Error).message);
    return false;
  }
  if (!current()) return false;
  const trimmed = name.trim().slice(0, 14);
  savedName.set(trimmed);
  setBooth({ me: { name: trimmed, city: city(), zone: localZone() } });
  return true;
}

export async function createRoom(name: string) {
  if (!(await prepare(name))) return;
  setBooth({ role: 'host' });
  const reopened = hostedCode.get();
  let code = reopened ?? newRoomCode();
  let tries = 0;

  const open = () => {
    const p = new Peer(PEER_PREFIX + code, peerOptions);
    peer = p;
    let opened = false;
    p.on('open', () => {
      if (opened || p !== peer) return;
      opened = true;
      hostedCode.set(code);
      keepScreenOn(true);
      setBooth({ code, busy: false, view: 'booth', waiting: 'invite' });
    });
    p.on('connection', (c) => {
      let knocked = false;
      c.on('data', (data) => {
        if (knocked || p !== peer) return;
        const { message } = fromPacket(data);
        if (message?.type !== 'knock') return;
        knocked = true;
        answerDoor({ connection: c, name: message.name, token: message.guest });
      });
    });
    // Guests only call once they are let in, so a call from anyone else is never answered.
    p.on('call', (call) => {
      const { localStream } = getBooth();
      if (!localStream || call.peer !== getConnection()?.peer) return call.close();
      startCall(call);
      call.answer(localStream);
    });
    p.on('disconnected', () => {
      // Lost the matchmaking server only. Reconnect so the code keeps working.
      setTimeout(() => p === peer && !p.destroyed && p.disconnected && p.reconnect(), 1500);
    });
    p.on('error', (error) => {
      if (opened || p !== peer) return;
      p.destroy();
      if (error.type === 'unavailable-id' && tries++ < 5) {
        // After a reload the server can hold our old code for a moment. Try it again before moving on.
        const retrySame = code === reopened && tries < 4;
        if (!retrySame) code = newRoomCode();
        setTimeout(() => p === peer && open(), retrySame ? 1500 : 0);
      } else {
        closeCamera();
        failInLobby(TEXT.network);
      }
    });
  };
  open();
}

/* ---------- the host's door ---------- */

/** The camera only goes to someone the host said yes to. The guest who was let in can come back freely. */
function answerDoor(knocker: Knocker) {
  const { connection: c, token } = knocker;
  if (token && token === admittedGuest.get()) return admit(knocker);
  const occupied = getConnection() && Date.now() - heardAt < SILENT_MS;
  if (occupied || knockers.length >= MAX_KNOCKERS) return turnAway(c, 'room-full');
  c.on('close', () => forget(c));
  void c.send(toPacket({ type: 'wait' }));
  knockers.push(knocker);
  showKnocker();
  beep(520, 0.25);
}

function showKnocker() {
  const [next] = knockers;
  setBooth({ knocker: next ? { id: next.connection.connectionId, name: next.name } : null });
}

function forget(c: DataConnection) {
  knockers = knockers.filter((k) => k.connection !== c);
  showKnocker();
}

function turnAway(c: DataConnection, type: 'room-full' | 'declined') {
  void c.send(toPacket({ type }));
  setTimeout(() => c.close(), 600);
}

function admit({ connection: c, token }: Knocker) {
  const existing = getConnection();
  setConnection(null);
  existing?.close();
  met &&= token === admittedGuest.get();
  admittedGuest.set(token);
  const others = knockers.filter((k) => k.connection !== c);
  knockers = [];
  showKnocker();
  for (const other of others) turnAway(other.connection, 'room-full');
  void c.send(toPacket({ type: 'let-in' }));
  wire(c);
}

/** The host's answer. It names who it is for, in case someone else is at the door by now. */
export function answerKnock(id: string, welcome: boolean) {
  const knocker = knockers.find((k) => k.connection.connectionId === id);
  if (!knocker) return;
  if (welcome) return admit(knocker);
  forget(knocker.connection);
  turnAway(knocker.connection, 'declined');
}

/* ---------- joining ---------- */

function startCall(call: MediaConnection) {
  getCall()?.close();
  setCall(call);
  call.on('stream', (stream) => call === getCall() && setBooth({ remoteStream: stream }));
}

export async function joinRoom(input: string, name: string) {
  const code = parseRoomCode(input);
  if (!code) return failInLobby(TEXT.badCode);
  if (!(await prepare(name))) return;
  const mine = attempt;
  if (code !== getBooth().code) {
    met = false;
    hostClock.reset();
  }
  keepScreenOn(true);
  setBooth((s) => ({
    role: 'guest',
    code,
    busy: false,
    waiting: 'knocking',
    view: s.view === 'edit' ? 'edit' : 'booth',
  }));
  const problem = await knock(code, JOIN_TIMEOUT_MS);
  if (problem && mine === attempt) giveUp(problem);
}

/** Tries once to get into a booth. Answers null when it worked, or what went wrong. */
function knock(code: string, timeoutMs: number): Promise<string | null> {
  return new Promise((resolve) => {
    peer?.destroy();
    const p = new Peer(peerOptions);
    peer = p;
    let done = false;
    let problem = TEXT.network;
    let reached = false;
    let asking = false;
    const finish = (result: string | null) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      if (result) p.destroy();
      resolve(result);
    };
    let timer = setTimeout(() => finish(problem), timeoutMs);

    const enter = (c: DataConnection) => {
      wire(c);
      finish(null);
      const call = () => {
        const { localStream } = getBooth();
        if (localStream && c === getConnection()) startCall(p.call(c.peer, localStream));
      };
      if (p.open) return call();
      // The line to the matchmaker dropped during the wait, and a call needs it.
      p.once('open', call);
      if (p.disconnected) p.reconnect();
    };

    p.on('open', () => {
      if (done || reached || p !== peer) return;
      reached = true;
      // The matchmaker answers, so from here on a failure is between the two networks.
      problem = TEXT.blocked;
      const c = p.connect(PEER_PREFIX + code, { reliable: true });
      c.on('open', () => {
        problem = TEXT.noAnswer;
        void c.send(toPacket({ type: 'knock', name: getBooth().me?.name ?? '', guest: guestToken() }));
      });
      c.on('data', (data) => {
        if (done || p !== peer) return;
        switch (fromPacket(data).message?.type) {
          case 'wait':
            asking = true;
            clearTimeout(timer);
            timer = setTimeout(() => finish(problem), ASK_FOR_MS);
            setBooth({ waiting: 'asking' });
            break;
          case 'let-in':
            enter(c);
            break;
          case 'declined':
            finish(TEXT.declined);
            break;
          case 'room-full':
            finish(TEXT.full);
            break;
        }
      });
      c.on('close', () => finish(asking ? TEXT.closed : problem));
    });
    p.on('error', (error) => {
      // At the door only the line to the host matters.
      if (asking && error.type === 'network') return;
      finish(error.type === 'peer-unavailable' ? TEXT.noBooth : TEXT.network);
    });
  });
}

/** Guest only. Keeps knocking for a while, which also covers the host reloading their page. */
async function reconnect() {
  const mine = ++attempt;
  const { code } = getBooth();
  setBooth({ waiting: 'reconnecting' });
  const until = Date.now() + RECONNECT_FOR_MS;
  while (Date.now() < until) {
    const problem = navigator.onLine ? await knock(code, RECONNECT_TIMEOUT_MS) : TEXT.network;
    if (mine !== attempt || !problem) return;
    if (problem === TEXT.declined || problem === TEXT.full) return giveUp(problem);
    setBooth({ waiting: 'reconnecting' });
    await sleep(RECONNECT_PAUSE_MS);
    if (mine !== attempt) return;
  }
  setBooth({ waiting: 'lost' });
}

export function rejoin() {
  const { code, me } = getBooth();
  void joinRoom(code, me?.name ?? '');
}

/** Back to the lobby with a reason, unless there are photos worth staying for. */
function giveUp(text: string) {
  attempt++;
  dropConnection();
  peer?.destroy();
  peer = null;
  if (hasPhotos()) {
    setBooth({ waiting: 'lost' });
    say(text, 7000);
  } else {
    closeCamera();
    setBooth({ role: null, waiting: null });
    failInLobby(text);
  }
}

/* ---------- while connected ---------- */

function wire(c: DataConnection) {
  setConnection(c);
  heardAt = Date.now();
  setBooth({ connected: true, waiting: null, busy: false });

  c.on('data', (data) => {
    if (c !== getConnection()) return;
    const { message, bytes } = fromPacket(data);
    if (!message) return;
    heardAt = Date.now();
    handle(message, bytes);
  });
  c.on('close', () => c === getConnection() && partnerGone('dropped'));
  c.on('error', () => c === getConnection() && partnerGone('dropped'));

  const { me, role, mirrored } = getBooth();
  if (me) send({ type: 'hello', person: me, mirrored, photos: heldPhotos() });
  const ping = () => send({ type: 'ping', sentAt: Date.now() });
  if (role === 'guest') for (let i = 0; i < 8; i++) setTimeout(ping, i * 150);
  clearInterval(heartbeat);
  heartbeat = setInterval(() => {
    if (Date.now() - heardAt > LOST_MS) partnerGone('dropped');
    else ping();
  }, PING_EVERY_MS);
}

function handle(message: Message, bytes?: ArrayBuffer) {
  const { role, shooting } = getBooth();
  switch (message.type) {
    case 'hello':
      setBooth({ them: message.person, theirMirrored: message.mirrored });
      say(`${message.person.name || 'Your person'} is ${met ? 'back' : 'here'}!`);
      met = true;
      if (role === 'host') {
        if (Object.keys(message.photos).length && !hasPhotos()) send({ type: 'want-state' });
        else {
          fillInDefaults();
          sendState();
        }
      }
      sendMissingPhotos(message.photos);
      break;
    case 'want-state':
      sendState();
      break;
    case 'state':
      // The host's version wins, unless the host just reloaded and asked for ours.
      setBooth((s) => ({
        style: { ...s.style, ...message.style },
        stickers: message.stickers,
        ...(!shooting && { takenAt: message.takenAt, zones: message.zones }),
      }));
      break;
    case 'photo':
      if (bytes && bytes.byteLength <= MAX_PHOTO_BYTES) void receivePhoto(message, bytes);
      break;
    case 'camera':
      setBooth({ theirMirrored: message.mirrored });
      break;
    case 'setting':
      changeSetting(message.key, message.value, 'remote');
      break;
    case 'sticker':
      putSticker(message.sticker, 'remote');
      break;
    case 'sticker-removed':
      removeSticker(message.id, 'remote');
      break;
    case 'shoot-request':
      if (role === 'host') startShoot(message.cuts);
      break;
    case 'shoot':
      if (role === 'guest') void runShoot(message.plan);
      break;
    case 'show-booth':
      if (!shooting) setBooth({ view: 'booth' });
      break;
    case 'ping':
      send({ type: 'pong', sentAt: message.sentAt, hostTime: Date.now() });
      break;
    case 'pong':
      // Moving the clock in the middle of a countdown would make it jump.
      if (role === 'guest' && !shooting) hostClock.sample(message.sentAt, Date.now(), message.hostTime);
      break;
    case 'bye':
      partnerGone('left');
      break;
  }
}

function fillInDefaults() {
  const { me, them, style } = getBooth();
  if (!style.caption && me?.name && them?.name) changeSetting('caption', `${me.name} & ${them.name}`.slice(0, 28));
  if (!style.placeLeft && me) changeSetting('placeLeft', me.city);
  if (!style.placeRight && them) changeSetting('placeRight', them.city);
}

function sendState() {
  const { style, stickers, takenAt, zones } = getBooth();
  send({ type: 'state', style, stickers, takenAt, zones });
}

/* ---------- leaving ---------- */

function partnerGone(how: 'left' | 'dropped') {
  const { role } = getBooth();
  dropConnection();
  if (role === 'host') {
    setBooth({ waiting: how === 'left' ? 'invite' : 'away' });
    if (how === 'left') say('They left the booth. The same code still works.');
  } else if (how === 'left') {
    setBooth({ waiting: 'closed' });
    say('They closed the booth. You can still save your strip.');
  } else {
    void reconnect();
  }
}

function dropConnection() {
  clearInterval(heartbeat);
  const c = getConnection();
  setConnection(null);
  c?.close();
  getCall()?.close();
  setCall(null);
  setBooth({ connected: false, them: null, remoteStream: null });
}

export function leaveRoom() {
  attempt++;
  send({ type: 'bye' });
  clearInterval(heartbeat);
  // Give the goodbye a moment to go out before the connection closes under it.
  const [oldPeer, oldCall] = [peer, getCall()];
  peer = null;
  setCall(null);
  setConnection(null);
  knockers = [];
  admittedGuest.set(null);
  met = false;
  hostClock.reset();
  setTimeout(() => {
    oldCall?.close();
    oldPeer?.destroy();
  }, 400);

  cancelShoot();
  closeCamera();
  hostedCode.set(null);
  history.replaceState(null, '', location.pathname);
  setBooth((s) => ({
    view: 'lobby',
    busy: false,
    lobbyError: '',
    role: null,
    code: '',
    me: null,
    them: null,
    connected: false,
    waiting: null,
    knocker: null,
    remoteStream: null,
    shots: emptyShots(),
    stickers: [],
    selectedId: null,
    saved: true,
    style: { ...s.style, caption: '', placeLeft: '', placeRight: '' },
  }));
}

/* ---------- small actions ---------- */

export function backToBoothTogether() {
  send({ type: 'show-booth' });
  setBooth({ view: 'booth' });
}

export async function sendInvite() {
  const { code } = getBooth();
  const url = inviteLink(code);
  const text = inviteMessage(code, url);
  if (navigator.share && matchMedia('(pointer:coarse)').matches) {
    try {
      // The link is part of the text. Passed separately, apps glue it on or drop the text.
      await navigator.share({ text });
      return;
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    say('Invite copied. Paste it in your chat.');
  } catch {
    say(`Send them this link: ${url}`, 12_000);
  }
}

export function watchPage() {
  addEventListener('beforeunload', (event) => {
    if (!getBooth().saved && hasPhotos()) event.preventDefault();
  });
  // Frees the code right away when the tab closes.
  addEventListener('pagehide', (event) => {
    if (!event.persisted) peer?.destroy();
  });
  // After changing networks the host's old line to the matchmaker is dead, but can take
  // minutes to notice. Hanging up makes it reconnect now, so the guest can find the booth.
  addEventListener('online', () => {
    if (getBooth().role === 'host' && peer?.open) peer.disconnect();
  });
}
