import { Container, Sprite, type Texture } from 'pixi.js';
import type { PackedAtlas } from './extra-atlases';
import type { SpellAnimClip, SpellStaticEffect } from './spell-vfx-atlas';

/** One frame of the 8-frame delivered clips is ~55 ms, so a full clip ends in ~0.45 s. */
export const SPELL_VFX_FRAME_MS = 55;
/** A static aura lingers a little longer than a clip so the buff is readable. */
export const SPELL_AURA_MS = 1100;
/** World px the 128px spell cell is scaled to: three tiles across. */
const ANIM_SPAN_TILES = 3;
/** The 256px aura cell reads best a touch larger than the clip. */
const AURA_SPAN_TILES = 3.5;

interface LiveFx {
  sprite: Sprite;
  born: number;
  /** Clip frames in order; a static aura keeps one texture for its whole life. */
  frames: Texture[];
  frameMs: number;
  lifeMs: number;
  fadeFrom: number;
}

/**
 * T-024 — draws the approved additive spell sheets over the battlefield.
 *
 * The layer owns nothing but sprites: the textures belong to the loaded
 * `PackedAtlas`, so destroying a finished sprite must not free the atlas. It is
 * deliberately passive (no simulation, no balance) — `play`/`aura` are called
 * from the renderer's existing fx events.
 */
export class SpellVfxLayer {
  readonly container = new Container();
  private animAtlas: PackedAtlas | null = null;
  private staticAtlas: PackedAtlas | null = null;
  private live: LiveFx[] = [];

  setAtlases(animAtlas: PackedAtlas | null | undefined, staticAtlas: PackedAtlas | null | undefined): void {
    this.animAtlas = animAtlas ?? null;
    this.staticAtlas = staticAtlas ?? null;
    if (!this.animAtlas && !this.staticAtlas) this.clear();
  }

  get hasArt(): boolean {
    return Boolean(this.animAtlas || this.staticAtlas);
  }

  /** Frames of one delivered clip, in order; null when the atlas or clip is absent. */
  clipFrames(atlas: PackedAtlas | null, clip: SpellAnimClip): Texture[] | null {
    if (!atlas) return null;
    const frames: Texture[] = [];
    for (let i = 0; i < 8; i++) {
      const tex = atlas.textures[`${clip}/${String(i).padStart(2, '0')}`];
      if (!tex) return null;
      frames.push(tex);
    }
    return frames;
  }

  /** Play the animated clip at a world position (renderer world px). */
  play(clip: SpellAnimClip, x: number, y: number, tile: number, now: number): void {
    const frames = this.clipFrames(this.animAtlas, clip);
    if (!frames) return;
    this.spawn(
      frames,
      x,
      y,
      (tile * ANIM_SPAN_TILES) / 128,
      now,
      SPELL_VFX_FRAME_MS,
      frames.length * SPELL_VFX_FRAME_MS,
    );
  }

  /** Show a static aura sheet at a world position for `SPELL_AURA_MS`. */
  aura(effect: SpellStaticEffect, x: number, y: number, tile: number, now: number): void {
    const tex = this.staticAtlas?.textures[effect];
    if (!tex) return;
    this.spawn([tex], x, y, (tile * AURA_SPAN_TILES) / 256, now, SPELL_AURA_MS, SPELL_AURA_MS);
  }

  private spawn(
    frames: Texture[],
    x: number,
    y: number,
    scale: number,
    now: number,
    frameMs: number,
    lifeMs: number,
  ): void {
    // Cap concurrent sheets so a busy wave cannot balloon the layer.
    while (this.live.length >= 48) this.retire(0);
    const sprite = new Sprite(frames[0]);
    sprite.anchor.set(0.5);
    sprite.position.set(x, y);
    sprite.scale.set(scale);
    sprite.blendMode = 'add';
    sprite.eventMode = 'none';
    this.container.addChild(sprite);
    // Keep the sheets above the units and scenery that were added after us.
    if (this.container.parent) this.container.parent.addChild(this.container);
    this.live.push({ sprite, born: now, frames, frameMs, lifeMs, fadeFrom: lifeMs * 0.7 });
  }

  /** Advance every live sheet; call once per rendered frame with the same clock as the casts. */
  update(now: number): void {
    for (let i = this.live.length - 1; i >= 0; i--) {
      const fx = this.live[i];
      const age = now - fx.born;
      if (age >= fx.lifeMs) {
        this.retire(i);
        continue;
      }
      const frame = Math.min(fx.frames.length - 1, Math.floor(age / fx.frameMs));
      if (fx.frames.length > 1 && fx.sprite.texture !== fx.frames[frame]) fx.sprite.texture = fx.frames[frame];
      // Ease out over the tail so the black plate never pops off.
      const fade = age <= fx.fadeFrom ? 1 : 1 - (age - fx.fadeFrom) / (fx.lifeMs - fx.fadeFrom);
      fx.sprite.alpha = Math.max(0, Math.min(1, fade));
    }
  }

  private retire(index: number): void {
    const fx = this.live[index];
    if (!fx) return;
    this.live.splice(index, 1);
    fx.sprite.removeFromParent();
    fx.sprite.destroy({ texture: false, textureSource: false });
  }

  clear(): void {
    for (let i = this.live.length - 1; i >= 0; i--) this.retire(i);
    this.live.length = 0;
  }

  get activeCount(): number {
    return this.live.length;
  }
}
