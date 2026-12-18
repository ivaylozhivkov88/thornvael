import { Filter, GlProgram, Texture } from 'pixi.js';

/**
 * PX3: custom erosion (dissolve) filter for smoke / fire / energy bursts.
 *
 * Instead of fading the whole sprite's alpha uniformly, fragments are eaten
 * away by a tileable value-noise field: as `threshold` rises over the effect's
 * life, more of the surface falls below the noise threshold and holes open up
 * (negative space — the ground/terrain stays visible through the gaps), with a
 * short tinted edge band at the erosion front. One shader, reused per burst
 * with different tint / edge colour / scale parameters (see VfxSystem bursts).
 *
 * The noise texture is generated procedurally (canvas fbm) and cached. In
 * non-DOM environments (unit tests) construction stays safe: the texture is
 * only built on a real canvas, bursts are never spawned there.
 */

const VERTEX = `
in vec2 aPosition;
out vec2 vTextureCoord;

uniform vec4 uInputSize;
uniform vec4 uOutputFrame;
uniform vec4 uOutputTexture;

vec4 filterVertexPosition(void)
{
    vec2 position = aPosition * uOutputFrame.zw + uOutputFrame.xy;

    position.x = position.x * (2.0 / uOutputTexture.x) - 1.0;
    position.y = position.y * (2.0 * uOutputTexture.z / uOutputTexture.y) - uOutputTexture.z;

    return vec4(position, 0.0, 1.0);
}

vec2 filterTextureCoord(void)
{
    return aPosition * (uOutputFrame.zw * uInputSize.zw);
}

void main(void)
{
    gl_Position = filterVertexPosition();
    vTextureCoord = filterTextureCoord();
}
`;

const FRAGMENT = `
precision highp float;
in vec2 vTextureCoord;
out vec4 finalColor;

uniform sampler2D uTexture;
uniform sampler2D uNoise;
uniform float uThreshold;
uniform vec3 uTint;
uniform vec3 uEdgeColor;
uniform float uEdgeWidth;
uniform float uScale;

void main(void)
{
    vec4 base = texture2D(uTexture, vTextureCoord);
    float n = texture2D(uNoise, vTextureCoord * uScale).r;

    float w = max(uEdgeWidth, 0.001);
    float body = smoothstep(uThreshold, uThreshold + w, n);
    float edge = smoothstep(uThreshold - w, uThreshold, n) * (1.0 - body);

    vec3 col = base.rgb * uTint;
    col = mix(col, uEdgeColor, edge * 0.65);

    float a = base.a * body;
    if (a < 0.004) discard;
    finalColor = vec4(col, a);
}
`;

export interface ErosionFilterOptions {
  /** Dissolve amount 0..1 (0 = intact, 1 = fully eaten). */
  threshold?: number;
  /** Colour multiplier (cooling tint over a burst's life). */
  tint?: number;
  /** Colour of the glowing erosion front. */
  edgeColor?: number;
  /** Width of the edge band in noise units. */
  edgeWidth?: number;
  /** Noise tiling over the sprite (higher = finer holes). */
  scale?: number;
}

function hexToRgb(hex: number): [number, number, number] {
  return [((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255];
}

let noiseTexture: Texture | null = null;

/**
 * Tileable fbm value-noise texture (256², periodic lattices per octave so it
 * wraps seamlessly). Built lazily on first browser use; outside a DOM it
 * returns an inert 1×1 texture so node-side tests can construct the filter.
 */
export function getErosionNoiseTexture(): Texture {
  if (noiseTexture) return noiseTexture;
  if (typeof document === 'undefined') {
    noiseTexture = new Texture();
    return noiseTexture;
  }
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    // jsdom without canvas support: inert placeholder (never rendered in tests).
    noiseTexture = new Texture();
    return noiseTexture;
  }
  const img = ctx.createImageData(size, size);
  const hash = (x: number, y: number): number => {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = (h ^ (h >> 13)) * 1274126177;
    return (((h ^ (h >> 16)) >>> 0) % 10000) / 10000;
  };
  const octave = (period: number, u: number, v: number): number => {
    const x = u * period;
    const y = v * period;
    const x0 = Math.floor(x) % period;
    const y0 = Math.floor(y) % period;
    const x1 = (x0 + 1) % period;
    const y1 = (y0 + 1) % period;
    const fx = x - Math.floor(x);
    const fy = y - Math.floor(y);
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const a = hash(x0, y0);
    const b = hash(x1, y0);
    const c = hash(x0, y1);
    const d = hash(x1, y1);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  };
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      let val = 0;
      let amp = 0.55;
      let total = 0;
      for (const period of [4, 8, 16, 32]) {
        val += octave(period, u, v) * amp;
        total += amp;
        amp *= 0.55;
      }
      const g = Math.round(255 * Math.min(1, Math.max(0, val / total)));
      const idx = (y * size + x) * 4;
      img.data[idx] = g;
      img.data[idx + 1] = g;
      img.data[idx + 2] = g;
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  noiseTexture = Texture.from(canvas);
  noiseTexture.source.wrapMode = 'repeat';
  return noiseTexture;
}

export class ErosionFilter extends Filter {
  readonly uniforms: {
    uThreshold: number;
    uTint: number[];
    uEdgeColor: number[];
    uEdgeWidth: number;
    uScale: number;
  };

  constructor(options: ErosionFilterOptions = {}) {
    const glProgram = GlProgram.from({ vertex: VERTEX, fragment: FRAGMENT, name: 'thornvael-erosion' });
    const noise = getErosionNoiseTexture();
    super({
      glProgram,
      resources: {
        erosionUniforms: {
          uThreshold: { value: options.threshold ?? 0, type: 'f32' },
          uTint: { value: hexToRgb(options.tint ?? 0xffffff), type: 'vec3<f32>' },
          uEdgeColor: { value: hexToRgb(options.edgeColor ?? 0xff8c00), type: 'vec3<f32>' },
          uEdgeWidth: { value: options.edgeWidth ?? 0.12, type: 'f32' },
          uScale: { value: options.scale ?? 3, type: 'f32' },
        },
        uNoiseTexture: noise.source,
        uNoiseSampler: noise.source.style,
      },
    });
    this.uniforms = this.resources.erosionUniforms.uniforms as ErosionFilter['uniforms'];
  }

  /** Dissolve amount 0 (intact) → 1 (fully eaten). */
  get threshold(): number {
    return this.uniforms.uThreshold;
  }
  set threshold(value: number) {
    this.uniforms.uThreshold = Math.max(0, Math.min(1, value));
  }

  setTint(hex: number): void {
    const [r, g, b] = hexToRgb(hex);
    this.uniforms.uTint[0] = r;
    this.uniforms.uTint[1] = g;
    this.uniforms.uTint[2] = b;
  }

  setEdgeColor(hex: number): void {
    const [r, g, b] = hexToRgb(hex);
    this.uniforms.uEdgeColor[0] = r;
    this.uniforms.uEdgeColor[1] = g;
    this.uniforms.uEdgeColor[2] = b;
  }
}
