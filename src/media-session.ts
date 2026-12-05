/**
 * Media Session API wiring for the main theme.
 *
 * Android Chrome/Edge show a media notification (and the lock screen a card) for any
 * playing <audio>; iOS 16+ shows one in Control Center and on the lock screen. Both read
 * `navigator.mediaSession.metadata`, and the lock-screen play/pause buttons call the
 * action handlers registered here. Everything is optional and silently ignored where the
 * API is missing, so playback never depends on it.
 *
 * Typed locally instead of using lib.dom's MediaSession types so the module stays safe on
 * the `safari16` build target, where those global types are only partially declared.
 */

export interface MediaSessionMetadata {
  readonly title: string;
  readonly artist: string;
  readonly album: string;
  readonly artwork?: ReadonlyArray<{ readonly src: string; readonly sizes: string; readonly type: string }>;
}

export interface MediaSessionHandlers {
  play(): void;
  pause(): void;
}

type SessionPlaybackState = 'none' | 'paused' | 'playing';

interface MediaSessionLike {
  metadata: unknown;
  playbackState: SessionPlaybackState;
  setActionHandler(action: string, handler: (() => void) | null): void;
}

interface MediaMetadataLike {
  new (init: Record<string, unknown>): unknown;
}

function getSession(): MediaSessionLike | null {
  if (typeof navigator === 'undefined') return null;
  const session = (navigator as Navigator & { mediaSession?: MediaSessionLike }).mediaSession;
  if (!session || typeof session.setActionHandler !== 'function') return null;
  return session;
}

/** Shows the track on the lock screen / notification and routes its buttons to the game. */
export function installMediaSession(metadata: MediaSessionMetadata, handlers: MediaSessionHandlers): void {
  const session = getSession();
  if (!session) return;
  try {
    const Meta = (globalThis as { MediaMetadata?: MediaMetadataLike }).MediaMetadata;
    if (Meta) {
      session.metadata = new Meta({
        title: metadata.title,
        artist: metadata.artist,
        album: metadata.album,
        artwork: metadata.artwork ?? [],
      });
    }
  } catch {
    // metadata is cosmetic; keep the handlers
  }
  const bind = (action: string, run: () => void, state: SessionPlaybackState): void => {
    try {
      session.setActionHandler(action, () => {
        run();
        setMediaSessionPlaybackState(state);
      });
    } catch {
      // unsupported action on this browser
    }
  };
  bind('play', handlers.play, 'playing');
  bind('pause', handlers.pause, 'paused');
  bind('stop', handlers.pause, 'paused');
  setMediaSessionPlaybackState('playing');
}

/** Clears the lock-screen card when the theme is no longer the active track. */
export function clearMediaSession(): void {
  const session = getSession();
  if (!session) return;
  try {
    session.metadata = null;
  } catch {
    // ignore
  }
  for (const action of ['play', 'pause', 'stop']) {
    try {
      session.setActionHandler(action, null);
    } catch {
      // ignore
    }
  }
  setMediaSessionPlaybackState('none');
}

export function setMediaSessionPlaybackState(state: SessionPlaybackState): void {
  const session = getSession();
  if (!session) return;
  try {
    session.playbackState = state;
  } catch {
    // ignore
  }
}
