const required = ['TELEGRAM_BOT_TOKEN', 'TELEGRAM_CHAT_ID', 'PUBLIC_URL'];
for (const key of required) if (!process.env[key]) throw new Error(`Missing required secret: ${key}`);

const checkedAt = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Stockholm', weekday: 'long', hour: '2-digit', minute: '2-digit'
}).format(new Date());
const url = new URL(process.env.PUBLIC_URL);
url.searchParams.set('round', 'current');
const text = `? Stryktipsmotorn: kontroll klar (${checkedAt}).\n\nAnalysen och 256-kronorssystemet har uppdaterats. Jag forts�tter kontrollera veckan och sena �ndringar f�re l�rdagens l�nk.`;

const response = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
  method: 'POST', headers: { 'content-type': 'application/json' },
  body: JSON.stringify({
    chat_id: process.env.TELEGRAM_CHAT_ID,
    text,
    reply_markup: { inline_keyboard: [[{ text: '�ppna aktuell kupong', url: url.toString() }]] }
  })
});
const result = await response.json();
if (!response.ok || !result.ok) throw new Error(`Telegram rejected message: ${result.description ?? response.status}`);
console.log('Analysis status sent.');

