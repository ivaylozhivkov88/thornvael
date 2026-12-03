import index from './data/generated-item-icons.json';

const GENERATED = index as {
  byName: Record<string, string>;
  byCategory: Record<string, string[]>;
};

function normalizedName(name: string): string {
  return name.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function stableHash(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) hash = Math.imul(hash ^ value.charCodeAt(i), 16777619);
  return hash >>> 0;
}

/** Prefer a matching generated illustration; otherwise choose a stable gear-category illustration. */
export function generatedItemIcon(name: string, category: string, fallback: string): string {
  const exact = GENERATED.byName[normalizedName(name)];
  if (exact) return `itemicons/${exact}`;
  const pool = GENERATED.byCategory[category];
  if (!pool?.length) return fallback;
  return `itemicons/${pool[stableHash(normalizedName(name)) % pool.length]}`;
}
