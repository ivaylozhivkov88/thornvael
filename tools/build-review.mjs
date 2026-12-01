// Builds the local Act I review page: node tools/build-review.mjs [--serve]
// Output: .planning/review-act1/{index.html,data.js} (not part of the game bundle). Paths are relative to game/.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync, statSync, copyFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { join, dirname, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, '.planning', 'review-act1');
const rd = (d) => (existsSync(join(root, d)) ? readdirSync(join(root, d)) : []);
const json = (f) => JSON.parse(readFileSync(join(root, f), 'utf8'));
const assets = json('assets.json').assets ?? [];
const prov = new Map(assets.map((a) => [a.path, a]));
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
const pretty = (s) => s.replace(/\.[a-z0-9]+$/i, '').replace(/[_-]+/g, ' ');
const item = (path, label, extra = {}) => ({ path, label, src: prov.get(`public/${path}`)?.source ?? '', ...extra });

const campaign = json('public/data/campaign.json');
const act1 = campaign.nodes.filter((n) => (n.act ?? 1) === 1);
const voices = rd('public/audio/voices').filter((f) => f.endsWith('.m4a'));
const audio = rd('public/audio').filter((f) => f.endsWith('.m4a') && !f.endsWith('_ev0.m4a'));
const used = new Set();
const takeVoices = (pred) => voices.filter((f) => pred(f) && !used.has(f)).map((f) => (used.add(f), f));
const aud = (f, dir = 'audio') => item(`${dir}/${f}`, pretty(f), { kind: 'audio' });

const groups = [];
// Per mission / town voice clips
for (const n of act1) {
  const id = n.id.replace(/-/g, '_');
  const ts = slug(n.title ?? n.id);
  const mnum = (n.id.match(/^m\d+/) ?? [''])[0];
  const files = takeVoices((f) => f.startsWith(`mc_${id}_`) || f.startsWith(`mt_${id}`) || f.startsWith(`map__${ts}__`) || (mnum && f.startsWith(`${mnum}_`)));
  const musicHints = n.kind === 'town' ? [`music_${n.id.replace(/^town-/, 'town_')}`, `amb_${n.id.replace(/-/g, '_')}`] : [];
  const extra = audio.filter((f) => musicHints.some((h) => f.startsWith(h)));
  groups.push({ title: `${n.kind === 'town' ? 'Town' : 'Mission'}: ${n.title ?? n.id}`, id: n.id, items: [...files.map((f) => aud(f, 'audio/voices')), ...extra.map((f) => aud(f))] });
}
groups.push({ title: 'Act I cutscenes and lore voice', id: 'act1-voice', items: takeVoices((f) => /^cs_act1_/.test(f) || /^lore__/.test(f) || /^town__/.test(f) || /^bd_/.test(f)).map((f) => aud(f, 'audio/voices')) });
groups.push({ title: 'Mercenary and NPC barks', id: 'barks', items: voices.filter((f) => f.startsWith('bark__') && !used.has(f)).map((f) => aud(f, 'audio/voices')) });
groups.push({ title: 'Act I music and ambience', id: 'music', items: audio.filter((f) => /^(music_(explore|battle|town_thornwick|victory|defeat|stinger|char_select|main_menu)|amb_)/.test(f) && !/act[234]/.test(f) && !/(oakhaven|redmarsh|ironcamp|forge)/.test(f)).map((f) => aud(f)) });
groups.push({ title: 'SFX (combat, UI, town, spells, steps)', id: 'sfx', items: audio.filter((f) => !/^(music_|amb_)/.test(f)).map((f) => aud(f)) });

// Art
const portraits = [...rd('public/townart/portraits').map((f) => `townart/portraits/${f}`), ...rd('public/townart').filter((f) => /^portrait-/.test(f)).map((f) => `townart/${f}`)];
groups.push({ title: 'Portraits (NPC, mercenary, hero)', id: 'portraits', items: portraits.map((p) => item(p, pretty(p.split('/').pop()), { kind: 'image' })) });
const sprites = rd('public/sprites').filter((f) => f.endsWith('.json')).map((f) => {
  const name = f.replace(/\.json$/, '');
  if (!existsSync(join(root, `public/sprites/${name}.png`))) return null;
  const fr = Object.entries(json(`public/sprites/${f}`).frames ?? {});
  const pick = fr.find(([k]) => /stand|idle/.test(k)) ?? fr[0];
  if (!pick) return null;
  const { x, y, w, h } = pick[1].frame;
  return item(`sprites/${name}.png`, name, { kind: 'sprite', rect: [x, y, w, h] });
}).filter(Boolean);
groups.push({ title: 'Unit and enemy sprites (first idle frame)', id: 'sprites', items: sprites });
groups.push({ title: 'Town NPC sheet', id: 'townnpcs', items: [item('townnpcs/townnpcs.png', 'townnpcs sheet', { kind: 'image' })] });
groups.push({ title: 'Item icons', id: 'itemicons', items: rd('public/itemicons').filter((f) => /\.(png|webp|jpg)$/.test(f)).map((f) => item(`itemicons/${f}`, pretty(f), { kind: 'image', small: true })) });

const data = { generated: new Date().toISOString(), groups: groups.filter((g) => g.items.length) };
mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'data.js'), `window.REVIEW_DATA = ${JSON.stringify(data)};\n`);
copyFileSync(join(root, 'tools', 'review-act1.html'), join(out, 'index.html'));
console.log(`review page: ${data.groups.length} groups, ${data.groups.reduce((n, g) => n + g.items.length, 0)} items -> ${out}`);

if (process.argv.includes('--serve')) {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.m4a': 'audio/mp4' };
  createServer((req, res) => {
    const p = resolve(root, '.' + decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
    if (!p.startsWith(root) || !existsSync(p) || statSync(p).isDirectory()) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'content-type': types[extname(p)] ?? 'application/octet-stream' });
    res.end(readFileSync(p));
  }).listen(4179, '127.0.0.1', () => console.log('open http://127.0.0.1:4179/.planning/review-act1/index.html'));
}
