// GS3 task-artifact report: every DONE queue row must point at an artifact
// (commit hash, CI/Deploy run id, or a report/screenshot path); every
// IN PROGRESS row must carry a timestamped continuation point. Report-only
// (exit 0): legacy rows predating the rule are listed, not blocked — see
// docs/TASK-ARTIFACT.md. Optional argv[2] overrides the queue path (tests).
import { readFileSync } from 'node:fs';

const queuePath = process.argv[2] || 'docs/AGENT-QUEUE.md';
const lines = readFileSync(queuePath, 'utf8').split('\n');
const rows = lines.filter((l) => l.startsWith('| ') && l.split('|').length >= 6);

const artifactRe = /`[0-9a-f]{7,40}`|\b\d{10,}\b|\.planning\/|\.md\b|\.png\b/;
const stampRe = /\d{4}-\d{2}-\d{2} \d{2}:\d{2}/;

let doneCount = 0;
const doneNoArtifact = [];
const inProgressNoStamp = [];
for (const row of rows) {
  const cells = row.split('|');
  const id = cells[1].trim();
  const status = cells[4] ?? '';
  if (status.includes('DONE')) {
    doneCount++;
    if (!artifactRe.test(status)) doneNoArtifact.push(id);
  }
  if (status.includes('IN PROGRESS') && !stampRe.test(status)) inProgressNoStamp.push(id);
}

console.log(`GS3 artifact report for ${queuePath}`);
console.log(`DONE rows: ${doneCount}; without artifact reference: ${doneNoArtifact.length}`);
if (doneNoArtifact.length) console.log(doneNoArtifact.map((id) => ` - DONE-no-artifact: ${id}`).join('\n'));
console.log(`IN PROGRESS rows without timestamped continuation point: ${inProgressNoStamp.length}`);
if (inProgressNoStamp.length) console.log(inProgressNoStamp.map((id) => ` - INPROGRESS-no-stamp: ${id}`).join('\n'));
