import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// Read-only check of every file referenced by the paperdoll layer tables.
const layers = JSON.parse(readFileSync('src/doll-layers.json', 'utf8'));
const failures = [];
let references = 0;
for (const [figure, entries] of Object.entries(layers)) {
  for (const [key, layer] of Object.entries(entries)) {
    for (const property of ['file', 'armFile', 'eraserFile', 'cutFile']) {
      if (!layer[property]) continue;
      references++;
      const path = join('public/townart', layer.dir ?? 'doll', layer[property]);
      if (!existsSync(path)) failures.push(`${figure} ${key} ${property}: ${path}`);
    }
    if (![layer.x, layer.y, layer.w, layer.h].every(Number.isFinite) || layer.w <= 0 || layer.h <= 0) {
      failures.push(`${figure} ${key}: invalid bounds`);
    }
  }
  console.log(`${figure}: ${Object.keys(entries).length} layers`);
}
console.log(`${references} file references, ${failures.length} failures`);
if (failures.length) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
}
