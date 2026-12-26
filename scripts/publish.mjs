#!/usr/bin/env node
// Automatyczna publikacja zmian: testy -> build -> commit -> push.
// Jeśli testy lub build się nie powiodą, NIC nie jest commitowane ani wysyłane.
// Użycie: npm run publish -- "Opis zmiany"
import { spawnSync, execSync } from 'node:child_process';

const sh = (cmd) => spawnSync(cmd, { shell: true, stdio: 'inherit' });
const capture = (cmd) => execSync(cmd, { encoding: 'utf8' }).trim();

const subject = process.argv.slice(2).join(' ').trim() || 'Aktualizacja aplikacji';

const branch = capture('git rev-parse --abbrev-ref HEAD');
if (branch !== 'main') {
  console.error(`Jesteś na gałęzi „${branch}”. Publikacja działa tylko z „main”.`);
  process.exit(1);
}

console.log('\n==> 1/3 Testy jednostkowe');
if (sh('npm test').status !== 0) {
  console.error('\nTesty nie przeszły – publikacja anulowana. Nic nie zostało zapisane ani wysłane.');
  process.exit(1);
}

console.log('\n==> 2/3 Budowanie aplikacji');
if (sh('npm run build').status !== 0) {
  console.error('\nBudowanie nie powiodło się – publikacja anulowana.');
  process.exit(1);
}

const pending = capture('git status --porcelain');
if (!pending) {
  console.log('\nBrak zmian do opublikowania.');
  process.exit(0);
}

console.log('\n==> 3/3 Commit i wysłanie do GitHub (GitHub Actions wykona testy i wdroży stronę)');
sh('git add -A');
const message = `${subject}\n\nCo-Authored-By: Claude Haiku 5.5 <noreply@anthropic.com>\n`;
const commit = spawnSync('git', ['commit', '-F', '-'], { input: message, stdio: ['pipe', 'inherit', 'inherit'] });
if (commit.status !== 0) {
  console.error('Commit się nie powiódł.');
  process.exit(1);
}
if (sh('git push origin main').status !== 0) {
  console.error('Wysłanie do GitHub się nie powiodło. Commit pozostał lokalnie.');
  process.exit(1);
}
console.log('\nGotowe. Zmiany wysłane; wdrożenie śledź w zakładce Actions repozytorium.');
