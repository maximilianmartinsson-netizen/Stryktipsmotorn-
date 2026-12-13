const required = ['TELEGRAM_BOT_TOKEN', 'TELEGRAM_CHAT_ID', 'PUBLIC_URL'];
for (const key of required) if (!process.env[key]) throw new Error(`Missing required secret: ${key}`);

const now = new Date();
const stockholm = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Stockholm', weekday: 'short', hour: '2-digit', hour12: false
}).formatToParts(now);
const part = type => stockholm.find(x => x.type === type)?.value;

if (process.env.GITHUB_EVENT_NAME !== 'workflow_dispatch' && (part('weekday') !== 'Sat' || part('hour') !== '15')) {
  console.log('Not 15:00 Saturday in Stockholm - no message sent.');
  process.exit(0);
}

const url = new URL(process.env.PUBLIC_URL);
url.searchParams.set('round', 'current');
const text = `⚽ Veckans Stryktips är klart.

256-kronorssystemet och matchanalyserna finns här:`;
const response = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
  method: 'POST',
  headers: {'content-type': 'application/json'},
  body: JSON.stringify({
    chat_id: process.env.TELEGRAM_CHAT_ID,
    text,
    reply_markup: {inline_keyboard: [[{text: 'Öppna veckans kupong', url: url.toString()}]]}
  })
});
const result = await response.json();
if (!response.ok || !result.ok) {
  throw new Error(`Telegram rejected message: ${response.status} ${result.description ?? JSON.stringify(result)}`);
}
console.log('Telegram link sent.');
