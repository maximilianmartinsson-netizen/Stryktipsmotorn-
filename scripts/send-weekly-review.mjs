import { readFile } from 'node:fs/promises';

const required = ['TELEGRAM_BOT_TOKEN', 'TELEGRAM_CHAT_ID'];
for (const key of required) if (!process.env[key]) throw new Error(`Missing required secret: ${key}`);

const review = JSON.parse(await readFile('data/review-latest.json', 'utf8'));
if (!review.title || !review.summary || !Array.isArray(review.lessons) || !review.lessons.length) {
  throw new Error('Weekly review needs title, summary and at least one lesson.');
}
const lessons = review.lessons.slice(0, 3).map((lesson, index) => `${index + 1}. ${lesson}`).join('\n');
const text = `?? ${review.title}\n\n${review.summary}\n\nVad motorn l�r sig:\n${lessons}`;

const response = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
  method: 'POST', headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ chat_id: process.env.TELEGRAM_CHAT_ID, text })
});
const result = await response.json();
if (!response.ok || !result.ok) throw new Error(`Telegram rejected message: ${result.description ?? response.status}`);
console.log('Weekly review sent.');

