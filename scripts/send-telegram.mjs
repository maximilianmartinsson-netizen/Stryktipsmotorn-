import { readFile } from 'node:fs/promises';

const required = [
  'TELEGRAM_BOT_TOKEN', 'TELEGRAM_CHAT_ID', 'PUBLIC_URL',
  'HQ_INGEST_URL', 'HQ_INGEST_TOKEN', 'HQ_TELEGRAM_WEBHOOK_SECRET'
];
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

const hook = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/setWebhook`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({
    url: 'https://hq.78.109.16.24.nip.io/api/telegram/webhook',
    secret_token: process.env.HQ_TELEGRAM_WEBHOOK_SECRET,
    allowed_updates: ['callback_query']
  })
});
const hookResult = await hook.json();
if (!hook.ok || !hookResult.ok) throw new Error(`Could not configure Telegram buttons: ${hookResult.description ?? hook.status}`);

let id;
let title;
let stake;
let coupon;
if (isDemo) {
  id = `stryket-tekniskt-test-${Date.now()}`;
  title = 'Stryktipsmotorn – tekniskt HQ-test';
  stake = 1;
  coupon = 'Tekniskt test. Tryck Skippad: ingen krona bokförs.';
} else {
  const round = JSON.parse(await readFile('data/current.json', 'utf8'));
  if (!Array.isArray(round.matches) || round.matches.length !== 13) throw new Error('Current round is missing 13 matches.');
  stake = round.matches.reduce((total, match) => total * (Array.isArray(match.picks) ? match.picks.length : 0), 1);
  if (!Number.isFinite(stake) || stake < 1 || stake > 256) throw new Error('Invalid system cost.');
  const date = String(round.published_at || now.toISOString()).slice(0, 10);
  id = `stryket-${date}`;
  title = String(round.title || `Stryktipset ${date}`).slice(0, 160);
  coupon = round.matches.map((match, index) => `${index + 1}. ${match.home}–${match.away}: ${match.picks.join('')}`).join('\n');
}

const hq = await fetch(process.env.HQ_INGEST_URL, {
  method: 'POST',
  headers: { authorization: `Bearer ${process.env.HQ_INGEST_TOKEN}`, 'content-type': 'application/json' },
  body: JSON.stringify({ type: 'bet', id, project: 'stryket', title, stake, coupon, occurredAt: now.toISOString() })
});
const hqResult = await hq.json().catch(() => ({}));
if (!hq.ok || !hqResult.ok) throw new Error(`HQ rejected coupon: ${hqResult.error ?? hq.status}`);

const text = isDemo
  ? '🧪 Stryktipsmotorn – tekniskt HQ-test. Tryck ❌ Skippad. Då bokförs inga pengar alls.'
  : `⚽ Veckans Stryktips är klart.\n\n${stake}-kronorssystemet och matchanalyserna finns här:\n\nNär du lämnat in: tryck ✅ Lagd. Då bokför MAX HQ insatsen automatiskt.`;
const keyboard = [
  [{ text: isDemo ? 'Öppna demo-kupongen' : 'Öppna veckans kupong', url: url.toString() }],
  [
    { text: '✅ Lagd', callback_data: `hqbet:${id}:placed` },
    { text: '🧪 Test', callback_data: `hqbet:${id}:test` },
    { text: '❌ Skippad', callback_data: `hqbet:${id}:skipped` }
  ]
];

const response = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ chat_id: process.env.TELEGRAM_CHAT_ID, text, reply_markup: { inline_keyboard: keyboard } })
});
const result = await response.json();
if (!response.ok || !result.ok) throw new Error(`Telegram rejected message: ${response.status} ${result.description ?? JSON.stringify(result)}`);
console.log(isDemo ? 'Telegram HQ test card sent.' : 'Telegram HQ coupon card sent.');
