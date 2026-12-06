// Posts one UTF-8 message to ntfy.sh. Body comes from stdin so Cyrillic and
// multi-line summaries survive Windows console encoding (which mangles them).
//
//   node tools/ntfy.mjs "Title" < summary.txt
//   echo "text" | node tools/ntfy.mjs
//
// NTFY_TOPIC overrides the default channel; NTFY_SERVER overrides the host.
import { readFileSync } from 'node:fs';

const TOPIC = process.env.NTFY_TOPIC ?? 'thornvael-nightly-7qx4m2';
const SERVER = (process.env.NTFY_SERVER ?? 'https://ntfy.sh').replace(/\/+$/, '');
const title = (process.argv[2] ?? 'Thornvael').replace(/[^\x20-\x7E]/g, '');

const body = (process.argv[3] ?? readFileSync(0, 'utf8')).trim();
if (!body) {
  console.error('ntfy: empty message, nothing sent');
  process.exit(1);
}

const headers = {
  Title: title || 'Thornvael',
  // ntfy only accepts single-line header values, so keep the title short.
  'Content-Type': 'text/plain; charset=utf-8',
};

const res = await fetch(`${SERVER}/${TOPIC}`, {
  method: 'POST',
  headers,
  body: new TextEncoder().encode(body),
});

if (!res.ok) {
  console.error(`ntfy: ${res.status} ${await res.text()}`);
  process.exit(1);
}
console.log(`ntfy: sent ${body.length} chars to ${TOPIC}`);
