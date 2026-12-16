# Koppla in analysmotorn

Telegram-token och OpenAI API-nyckel �r tv� olika saker. Telegram-token skickar meddelandet. OpenAI API-nyckeln g�r research och skriver analysen.

1. Skapa en API-nyckel p� OpenAI Platform och l�gg en liten separat API-budget.
2. I GitHub: **Settings -> Secrets and variables -> Actions -> New repository secret**.
3. Namn: `OPENAI_API_KEY`. V�rde: hela API-nyckeln. Spara den som en secret, aldrig i en fil eller i chatten.
4. Valfritt: skapa repository variable `OPENAI_MODEL` om du vill v�lja annan modell. Annars anv�nds `gpt-6.1-sol`.
5. �ppna **Actions -> Build weekly analysis -> Run workflow**. Motorn h�mtar d� den �ppna kommande Stryktipset-kupongen fr�n Svenska Spel, g�r research och skriver de 13 matcherna till `data/current.json`.

Varje k�rning anv�nder OpenAI Responses API med webbs�kning. Det kan d�rf�r medf�ra API-kostnad. Den m�ste ha en separat API-billing/budget; ChatGPT Plus �r inte samma sak som API-krediter.

Motorn anv�nder endast offentliga uppgifter och skriver inte in n�got spel. Innan den sparar kupongen k�rs samma 13-matchers- och 256-kronorskoll som f�re Telegram-utskicket.

