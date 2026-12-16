/**
 * Mobile Virtual Analog Movement Stick (Phase 11).
 * Provides a responsive, translucent 360-degree virtual joystick
 * in the lower-left corner for direct hero movement on mobile and touch devices.
 */

export interface VirtualStickOptions {
  radius?: number;
  onVectorChange?: (dx: number, dy: number) => void;
}

/**
 * True only when the device really has a touch screen. Media queries alone are
 * not proof: headless Chromium (CI, Playwright) reports `(pointer: coarse)`
 * with zero touch points, and some desktops report one too. The stick is
 * touch-only, so this gate is checked on every enable path, including the
 * explicit ON toggle — a desktop with a mouse never shows the stick.
 */
export function hasTouchInput(): boolean {
  if (typeof navigator === 'undefined') return false;
  return (navigator.maxTouchPoints ?? 0) > 0;
}

export class VirtualStick {
  public readonly root: HTMLElement;
  private readonly base: HTMLElement;
  private readonly thumb: HTMLElement;

  private active = false;
  private pointerId: number | null = null;
  private centerX = 0;
  private centerY = 0;
  private radius = 42;
  private readonly maxRadius: number;

  private vecX = 0;
  private vecY = 0;
  private enabled = true;

  constructor(opts?: VirtualStickOptions) {
    if (opts?.radius) this.radius = opts.radius;
    this.maxRadius = this.radius;

    this.root = document.createElement('div');
    this.root.id = 'virtual-stick-container';
    this.root.className = 'virtual-stick-container';

    this.base = document.createElement('div');
    this.base.className = 'virtual-stick-base';

    this.thumb = document.createElement('div');
    this.thumb.className = 'virtual-stick-thumb';

    const innerRing = document.createElement('div');
    innerRing.className = 'virtual-stick-ring';

    this.base.append(innerRing, this.thumb);
    this.root.append(this.base);

    // Touch-only visibility: real touch hardware is required on every path.
    // `'ontouchstart' in window` is true in every desktop Chrome and
    // `(pointer: coarse)` matches in headless Chromium with zero touch points,
    // so neither can tell a phone from a mouse on its own.
    let pref = 'auto';
    try {
      pref = localStorage.getItem('thornvael.virtualStick') ?? 'auto';
    } catch {
      // storage unavailable
    }

    const touch = hasTouchInput();
    const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
    const noHover = typeof matchMedia === 'function' && matchMedia('(hover: none)').matches;
    const mediaSaysTouch = typeof matchMedia !== 'function' || coarse || noHover;

    if (pref === 'off') {
      this.enabled = false;
    } else if (pref === 'on') {
      // An explicit ON from another session still needs a touch screen;
      // a stuck 'on' value must never resurrect the stick on a desktop.
      this.enabled = touch;
    } else {
      this.enabled = touch && mediaSaysTouch;
    }

    this.root.style.display = this.enabled ? 'block' : 'none';

    this.bindEvents();
    document.body.append(this.root);
  }

  private bindEvents(): void {
    const handleDown = (clientX: number, clientY: number, id: number) => {
      if (!this.enabled) return;
      this.active = true;
      this.pointerId = id;
      const rect = this.base.getBoundingClientRect();
      this.centerX = rect.left + rect.width / 2;
      this.centerY = rect.top + rect.height / 2;
      // compact (phone landscape) sticks are smaller: keep the thumb inside the base
      this.radius = Math.max(16, Math.min(this.maxRadius, rect.width / 2 - 4));
      this.root.classList.add('is-dragging');
      this.updatePosition(clientX, clientY);
    };

    const handleMove = (clientX: number, clientY: number) => {
      if (!this.active) return;
      this.updatePosition(clientX, clientY);
    };

    const handleUp = () => {
      if (!this.active) return;
      this.active = false;
      this.pointerId = null;
      this.vecX = 0;
      this.vecY = 0;
      this.thumb.style.transform = 'translate(0px, 0px)';
      this.root.classList.remove('is-dragging');
      this.resetHome();
    };

    this.base.addEventListener('pointerdown', (e) => {
      // Mouse never drives the stick: on desktop (and on touch-laptops with a
      // mouse) clicks must reach the map for click-to-move.
      if (e.pointerType === 'mouse') return;
      e.preventDefault();
      e.stopPropagation();
      try {
        this.base.setPointerCapture(e.pointerId);
      } catch {
        // synthetic pointer ids (tests/unsupported devices) cannot be captured
      }
      handleDown(e.clientX, e.clientY, e.pointerId);
    });

    // Wild-Rift style floating origin: a press anywhere over the left half of the map
    // moves the ring under the thumb and starts the drag, so the player never has to
    // aim at a fixed circle. Captured on `window` so the press never reaches the map.
    if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
    window.addEventListener(
      'pointerdown',
      (e: PointerEvent) => {
        if (!this.enabled || this.active) return;
        // Mouse clicks are click-to-move, never stick drags.
        if (e.pointerType === 'mouse') return;
        const target = e.target as HTMLElement | null;
        if (target?.closest('.virtual-stick-container, button, a, input, .gothic-hud, .bar, .squad-bar, .gothic-dialogue-overlay, .sheet, dialog, .pause-menu, .town-ui, .waypoint-modal-backdrop')) return;
        if (e.clientX > window.innerWidth * 0.45 || e.clientY < window.innerHeight * 0.35) return;
        this.placeAt(e.clientX, e.clientY);
        e.preventDefault();
        e.stopPropagation();
        handleDown(e.clientX, e.clientY, e.pointerId);
      },
      { capture: true },
    );

    window.addEventListener(
      'pointermove',
      (e: PointerEvent) => {
        if (this.pointerId !== e.pointerId) return;
        e.preventDefault();
        e.stopPropagation();
        handleMove(e.clientX, e.clientY);
      },
      { capture: true },
    );

    const endHandler = (e: PointerEvent) => {
      if (this.pointerId !== e.pointerId) return;
      e.preventDefault();
      e.stopPropagation();
      handleUp();
    };
    window.addEventListener('pointerup', endHandler, { capture: true });
    window.addEventListener('pointercancel', endHandler, { capture: true });
  }

  /** Show the ring with its centre under the thumb (clamped to the viewport). */
  private placeAt(clientX: number, clientY: number): void {
    const half = (this.root.offsetWidth || 132) / 2;
    const x = Math.max(half + 4, Math.min(window.innerWidth - half - 4, clientX));
    const y = Math.max(half + 4, Math.min(window.innerHeight - half - 4, clientY));
    this.root.style.left = `${Math.round(x - half)}px`;
    this.root.style.top = `${Math.round(y - half)}px`;
    this.root.style.bottom = 'auto';
  }

  /** Return the ring to its idle anchor after the drag ends. */
  private resetHome(): void {
    this.root.style.left = '';
    this.root.style.top = '';
    this.root.style.bottom = '';
  }

  private updatePosition(clientX: number, clientY: number): void {
    const rawDx = clientX - this.centerX;
    const rawDy = clientY - this.centerY;
    const dist = Math.hypot(rawDx, rawDy);

    if (dist < 4) {
      this.vecX = 0;
      this.vecY = 0;
      this.thumb.style.transform = 'translate(0px, 0px)';
      return;
    }

    const clampedDist = Math.min(dist, this.radius);
    const angle = Math.atan2(rawDy, rawDx);
    const offsetX = Math.cos(angle) * clampedDist;
    const offsetY = Math.sin(angle) * clampedDist;

    this.thumb.style.transform = `translate(${offsetX.toFixed(1)}px, ${offsetY.toFixed(1)}px)`;

    // Normalized directional vector [-1.0, 1.0]
    this.vecX = offsetX / this.radius;
    this.vecY = offsetY / this.radius;
  }

  /** Current normalized analog movement vector */
  getMovementVector(): [number, number] {
    if (!this.enabled || !this.active) return [0, 0];
    return [this.vecX, this.vecY];
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  setEnabled(on: boolean): void {
    // Touch-only: even an explicit ON cannot show the stick on a device
    // without a touch screen. The requested value is still stored, so the
    // choice travels with the profile; it just takes effect on touch hardware.
    const effective = on && hasTouchInput();
    this.enabled = effective;
    this.root.style.display = effective ? 'block' : 'none';
    if (!effective) {
      this.active = false;
      this.vecX = 0;
      this.vecY = 0;
    }
    try {
      localStorage.setItem('thornvael.virtualStick', on ? 'on' : 'off');
    } catch {
      // storage unavailable
    }
  }

  destroy(): void {
    this.root.remove();
  }
}
