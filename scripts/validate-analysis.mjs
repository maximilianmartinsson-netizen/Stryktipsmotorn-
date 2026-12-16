import { readFile } from 'node:fs/promises';

const file = process.argv[2] ?? 'data/current.json';
const raw = await readFile(file, 'utf8');
const round = JSON.parse(raw);
const errors = [];
const signs = new Set(['1', 'X', '2']);

if (!round.title || /ej publicerad/i.test(round.title)) errors.push('Saknar en publicerad rubrik.');
if (!round.published_at) errors.push('Saknar published_at.');
if (!Array.isArray(round.matches) || round.matches.length !== 13) errors.push('M�ste inneh�lla exakt 13 matcher.');

let rows = 1;
for (const [index, match] of (round.matches ?? []).entries()) {
  const number = index + 1;
  if (!match.home || !match.away || /Match \d+ -/i.test(`${match.home} ${match.away}`)) errors.push(`Match ${number}: riktiga hemma- och bortalag saknas.`);
  if (!Array.isArray(match.picks) || !match.picks.length || match.picks.some(sign => !signs.has(sign))) errors.push(`Match ${number}: tecknen m�ste vara 1, X och/eller 2.`);
  else rows *= match.picks.length;
  if (typeof match.note !== 'string' || match.note.trim().length < 50) errors.push(`Match ${number}: skriv minst en kort, faktisk motivering (50 tecken).`);
}

if (rows > 256) errors.push(`Systemet kostar ${rows} kr och g�r �ver 256 kr.`);
if (rows < 1) errors.push('Systemet saknar rader.');
if (errors.length) {
  console.error(`Analysen �r inte klar - Telegram skickas inte.\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log(`Analysen �r klar: ${rows} rader / ${rows} kr.`);

