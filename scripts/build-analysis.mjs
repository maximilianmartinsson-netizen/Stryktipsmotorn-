import { readFile, writeFile } from 'node:fs/promises';

const apiKey = process.env.OPENAI_API_KEY;
if (!apiKey) throw new Error('Missing OPENAI_API_KEY. The analysis run is stopped before any request is made.');

const file = 'data/current.json';
const round = JSON.parse(await readFile(file, 'utf8'));
const existingFixtures = Array.isArray(round.matches) && round.matches.length === 13 && !round.matches.some(match => /Match \\d+ -/i.test(`${match.home} ${match.away}`))
  ? round.matches.map((match, index) => `${index + 1}. ${match.home} - ${match.away}`).join('\n')
  : null;
const schema = {
  type: 'object', additionalProperties: false,
  required: ['title', 'published_at', 'matches'],
  properties: {
    title: { type: 'string' },
    published_at: { type: 'string' },
    matches: {
      type: 'array', minItems: 13, maxItems: 13,
      items: {
        type: 'object', additionalProperties: false,
        required: ['home', 'away', 'picks', 'note'],
        properties: {
          home: { type: 'string' }, away: { type: 'string' },
          picks: { type: 'array', minItems: 1, maxItems: 3, items: { type: 'string', enum: ['1', 'X', '2'] } },
          note: { type: 'string', minLength: 80 }
        }
      }
    }
  }
};

const instructions = `Du �r Stryktipsmotorns researchredakt�r. B�rja med att hitta den kommande �ppna Stryktipset-kupongen hos Svenska Spel och fastst�ll exakt 13 matcher. Analysera endast den kupongen. S�k p� webben och prioritera: Svenska Spel f�r kupong/streck, officiella klubb- och ligakanaler, seri�s lokal press och etablerade matchdata. Kontrollera form �ver 1/3/5 matcher, hemma/borta, tabell/motivation, skador/avst�ngningar, m�jliga elvor/rotation, vila/resor, odds/streck, v�der/plan n�r relevant och inb�rdes m�ten endast n�r de �r j�mf�rbara. L�s �ven experter sist och anv�nd dem enbart som motkontroll. Hitta aldrig p� uppgifter fr�n tr�ning bakom st�ngda d�rrar eller privata k�llor. Om en uppgift inte g�r att verifiera, skriv att den �r os�ker eller utel�mna den. V�lj tecken f�r v�rde och sannolikhet, men bygg inte ett system �ver 256 rader. Skriv svenska, konkret och l�ttl�st. I varje note ska du ange korta k�llnamn och tydlig analys.`;

const response = await fetch('https://api.openai.com/v1/responses', {
  method: 'POST',
  headers: { authorization: `Bearer ${apiKey}`, 'content-type': 'application/json' },
  body: JSON.stringify({
    model: process.env.OPENAI_MODEL || 'gpt-6.1-sol',
    tools: [{ type: 'web_search' }],
    instructions,
    input: `Datum/tid nu: ${new Date().toISOString()}. ${existingFixtures ? `Kontrollera att denna befintliga kupong fortfarande st�mmer, och korrigera den annars:\n${existingFixtures}` : 'Det finns �nnu ingen riktig kupong i filen. H�mta sj�lv den �ppna kommande Stryktipset-kupongen fr�n Svenska Spel.'}\n\nReturnera bara JSON enligt schemat.`,
    text: { format: { type: 'json_schema', name: 'stryktips_round', strict: true, schema } }
  })
});
const result = await response.json();
if (!response.ok) throw new Error(`OpenAI request failed: ${result.error?.message ?? JSON.stringify(result)}`);

const output = result.output_text ?? result.output?.flatMap(item => item.content ?? []).find(item => item.type === 'output_text')?.text;
if (!output) throw new Error('OpenAI returned no structured output.');
const analysis = JSON.parse(output);
analysis.published_at = new Date().toISOString();
await writeFile(file, `${JSON.stringify(analysis, null, 2)}\n`, 'utf8');
console.log('Analysis written to data/current.json.');

