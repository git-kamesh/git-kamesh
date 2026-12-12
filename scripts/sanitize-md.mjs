// Usage: node scripts/sanitize-md.mjs [dir=content] [--write]
// Default is check mode: lists findings and exits 1 if any (use in CI).
// --write fixes the files in place.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { sanitizeMarkdown } from './lib/md-sanitizer.mjs';

const args = process.argv.slice(2);
const write = args.includes('--write');
const root = args.find((a) => !a.startsWith('--')) || 'content';

async function* walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else yield p;
  }
}

let files = 0, total = 0;
for await (const f of walk(root)) {
  if (extname(f) !== '.md') continue;
  const src = await readFile(f, 'utf8');
  const { text, findings } = sanitizeMarkdown(src);
  if (!findings.length) continue;
  files++; total += findings.length;
  for (const x of findings) console.log(`${f}:${x.line}  ${x.rule}  ${x.codepoint}`);
  if (write) await writeFile(f, text);
}
console.log(`${total} finding(s) in ${files} file(s)${write ? ' - fixed' : ''}`);
process.exit(!write && total ? 1 : 0);
