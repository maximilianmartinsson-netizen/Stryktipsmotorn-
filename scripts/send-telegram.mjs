const required = ['TELEGRAM_BOT_TOKEN', 'TELEGRAM_CHAT_ID', 'PUBLIC_URL'];
for (const key of required) if (!process.env[key]) throw new Error(`Missing required secret: ${key}`);

const now = new Date();
const stockholm = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Stockholm', weekday: 'short', hour: '2-digit', hour12: false
}).formatToParts(now);
const part = type => stockholm.find(x => x.type === type)?.value;

// Workflow wakes both 15:00 CET and 15:00 CEST candidates; only the real Swedish 15:00 sends.
if (process.env.GITHUB_EVENT_NAME !== 'workflow_dispatch' && (part('weekday') !== 'Sat' || part('hour') !== '15')) {
  console.log('Not 15:00 Saturday in Stockholm - no message sent.');
  process.exit(0);
}

const url = new URL(process.env.PUBLIC_URL);
url.searchParams.set('round', 'current');
const text = `? Veckans Stryktips �r klart.\n\n256-kronorssystemet och matchanalyserna finns h�r:`;
const response = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
  method: 'POST', headers: {'content-type': 'application/json'},
  body: JSON.stringify({chat_id: process.env.TELEGRAM_CHAT_ID, text, reply_markup: {inline_keyboard: [[{text: '�ppna veckans kupong', url: url.toString()}]]}})
});
if (!response.ok) throw new Error(`Telegram rejected message: ${response.status} ${await response.text()}`);
console.log('Telegram link sent.');

