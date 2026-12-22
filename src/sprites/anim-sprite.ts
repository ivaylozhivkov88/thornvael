import { EnemyAnimSprite } from './enemy-anim';
import { BossAnimSprite } from './boss-anim';

/** Any paket-6 two-direction animated unit sprite (regular family or boss). */
export type AnimSprite = EnemyAnimSprite | BossAnimSprite;

export function isAnimSprite(s: unknown): s is AnimSprite {
  return s instanceof EnemyAnimSprite || s instanceof BossAnimSprite;
}
