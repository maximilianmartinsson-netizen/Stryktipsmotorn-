const required = ['TELEGRAM_BOT_TOKEN', 'TELEGRAM_CHAT_ID', 'PUBLIC_URL'];
for (const key of required) if (!process.env[key]) throw new Error(`Missing required secret: ${key}`);

const isDemo = process.env.GITHUB_EVENT_NAME === 'workflow_dispatch';
const now = new Date();
const stockholm = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Stockholm', weekday: 'short', hour: '2-digit', hour12: false
}).formatToParts(now);
const part = type => stockholm.find(x => x.type === type)?.value;

if (!isDemo && (part('weekday') !== 'Sat' || part('hour') !== '15')) {
  console.log('Not 15:00 Saturday in Stockholm - no message sent.');
  process.exit(0);
}

const url = new URL(process.env.PUBLIC_URL);
url.searchParams.set('round', 'current');

const liveText = `⚽ Veckans Stryktips är klart.

256-kronorssystemet och matchanalyserna finns här:`;

const demoText = `🧪 DEMO — så här får du lördagens analys

Fejkade matcher och exempeldata. Inget här är aktuellt spelråd.

Jag väger: form 1/3/5, hemma/borta, tabell & motivation, skador/avstängningar, troliga elvor/rotation, odds & streck, H2H, klubb- och lokalpress, veckans träning/uttalanden, vila/resor, väder/plan och domare.

1. Arsenal–Chelsea | 1X
Form: 4-1-0 mot 2-2-1 (demo). Hemmafördel.
Veckan: Exempel — Arsenal har tränat fasta situationer. H2H: ofta tajt.
→ 1X: stabil grund, men krysset har värde.

2. Liverpool–Newcastle | 1
Form: stark hemmatrend (demo). Bortalaget har lång resa och kort vila.
→ 1: tydlig hemmagrund.

3. Man City–Tottenham | 1X
Trupp: Exempel — osäker nyckelspelare i City. Marknaden är för hårt viktad mot ettan.
→ 1X: garderar favoriten.

4. Man United–Aston Villa | X2
Form: Villa bättre över fem matcher (demo). Lokalt: gästerna testar hög press.
→ X2: bortasidan har värde.

5. Barcelona–Atlético Madrid | 1X
H2H: ofta taktiska, låga marginaler. Väder/plan neutralt (demo).
→ 1X: Barcelona hemma, men inte läge att spika.

6. Real Madrid–Sevilla | 1
Trupp & form: Real har bredare elva och Sevilla saknar fart bakåt (demo).
→ 1: spikförslag.

7. Bayern München–Dortmund | 1X
Derbyeffekt och historiskt jämna perioder. Strecken drar upp ettan för mycket.
→ 1X: klassisk värdegardering.

8. Juventus–Napoli | X2
Napoli har bättre bortasiffror i exemplet och färre frågetecken i elvan.
→ X2: gå emot hemmastrecket.

9. Inter–Milan | 1X
Derby: H2H väger lättare än aktuell truppform. Marknaden pekar mot jämnt.
→ 1X: Inter som grund, krysset med.

10. PSG–Marseille | 1
Motivation, bredd och hemmaplan talar samma väg (demo).
→ 1: spikförslag.

11. Benfica–Porto | 1X
Lokala rapporter: Benfica har tränat avslut och Porto prioriterar defensiv struktur (demo).
→ 1X: tajt toppmöte.

12. Ajax–Feyenoord | X2
Formkurvan och presspelet lutar åt Feyenoord i exemplet.
→ X2: bortavärde.

13. Celtic–Rangers | 1X
Derby, hög intensitet och osäker startelva gör krysset relevant.
→ 1X: hemmafördel med skydd.

🎯 DEMOSYSTEM: spikar 2, 6 och 10. Övriga väljs efter värde och byggs till 256 kr.`;

const text = isDemo ? demoText : liveText;
const buttonText = isDemo ? 'Öppna demo-kupongen' : 'Öppna veckans kupong';
const response = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
  method: 'POST',
  headers: {'content-type': 'application/json'},
  body: JSON.stringify({
    chat_id: process.env.TELEGRAM_CHAT_ID,
    text,
    reply_markup: {inline_keyboard: [[{text: buttonText, url: url.toString()}]]}
  })
});
const result = await response.json();
if (!response.ok || !result.ok) {
  throw new Error(`Telegram rejected message: ${response.status} ${result.description ?? JSON.stringify(result)}`);
}
console.log(isDemo ? 'Telegram demo sent.' : 'Telegram link sent.');
