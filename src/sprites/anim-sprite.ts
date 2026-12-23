import { EnemyAnimSprite } from './enemy-anim';
import { BossAnimSprite } from './boss-anim';
import { Paket12AnimSprite } from './paket12-anim';

/** Any animated unit sprite (paket-6 two-direction family/boss or paket-12 16-direction actor). */
export type AnimSprite = EnemyAnimSprite | BossAnimSprite | Paket12AnimSprite;

export function isAnimSprite(s: unknown): s is AnimSprite {
  return s instanceof EnemyAnimSprite || s instanceof BossAnimSprite || s instanceof Paket12AnimSprite;
}
