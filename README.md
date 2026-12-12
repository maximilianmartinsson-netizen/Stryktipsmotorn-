# Stryktipsmotorn

En frist�ende kupongbyggare f�r Stryktipset. �ppna `index.html` i valfri webbl�sare.

Den r�knar rader och kostnad, sparar dina �ndringar lokalt i webbl�saren och kan exportera kupongen som JSON. Den h�mtar ingen data, ger inga vinstl�ften och l�mnar inte in spel.

## Telegram varje l�rdag 15.00

1. L�gg projektet i ett GitHub-repo och sl� p� **Settings  Pages  GitHub Actions**.
2. Skapa en bot hos `@BotFather`, starta sedan en chatt med boten eller l�gg den i din Telegram-grupp.
3. I GitHub: **Settings  Secrets and variables  Actions**. Skapa dessa *Repository secrets*:
   - `TELEGRAM_BOT_TOKEN` - token fr�n BotFather.
   - `TELEGRAM_CHAT_ID` - din privata chatt, grupp eller kanal som boten f�r skriva i.
   - `PUBLIC_URL` - den publicerade GitHub Pages-adressen, exempelvis `https://ditt-namn.github.io/stryktipsbot/`.
4. Fyll veckans 13 matcher i `data/current.json`, g�r en commit och pusha f�re klockan 15. D� publiceras den p� l�nken med `?round=current`.

`send-telegram.yml` k�r b�de 13:00 och 14:00 UTC men skickar endast n�r klockan faktiskt �r 15:00 i Stockholm, s� sommar- och vintertid blir r�tt. GitHub Actions kan ibland vara n�gon minut sen vid h�g belastning.

