// Syntax check of every script and front-end module (node --check), so a typo fails before deploy.
import { readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const files = ['server.mjs', ...['scripts', 'scripts/lib', 'public', 'public/lib', 'tests']
  .flatMap((d) => readdirSync(d).filter((f) => /\.(mjs|js)$/.test(f)).map((f) => `${d}/${f}`))];
let bad = 0;
for (const f of files) {
  try { execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }); }
  catch (e) { bad++; console.error(`${f}\n${String(e.stderr)}`); }
}
console.log(`syntax: ${files.length - bad}/${files.length} ok`);
if (bad) process.exit(1);
