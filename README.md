# Pura Perla – Clean Skin Ritual Advisor

Live URL: (add your Netlify link here)

## Files
- `app.html`, `styles.css`, `app.js` – the advisor
- `i18n.js` – Macedonian and English texts (the client's `questions.js` is not edited; its English texts are in `QUESTION_EN`)
- `products.js`, `questions.js`, `rules.js`, `test-cases.js`, `data.js` – client data, not edited
- `netlify/functions/analyze-skin.js` + `netlify.toml` – the optional AI photo analysis

## How the routine logic works
1. 16 questions, one at a time. Normal skin stops the questions and shows the Basic routine.
2. `getFlags(answers)` turns the answers into true/false flags (see FLAGS in rules.js).
3. `getRoutine(answers)` returns the first set in ROUTINE_SETS whose `needs` are all true and `mustNot` all false; otherwise BASIC_ROUTINE.
4. Product ids are mapped to PRODUCTS and shown as cards. No prices are shown; "ВО КОШНИЧКА" opens the product page on puraperla.mk.
5. In the Console run `runTests(getRoutine)` – all 14 tests must pass.

## Extras
- Skin-weather tip (Open-Meteo, with sample-data fallback)
- Why this routine, print, share
- MK / EN switch, light / dark mode (dark mode is built from the shop's teal #04626c)
- Photo import: the AI only **suggests answers** (skin type, concerns, blackheads, acne). The person checks them, and the client's rules (`getRoutine`) still choose the products.

## AI photo analysis – setup (optional)
The photo is resized in the browser (this also removes hidden data such as location) and sent once to the Netlify function, which asks Claude for a JSON suggestion. The website does not store the photo. The person must tick a consent box first.

1. Get an API key at console.anthropic.com and set a monthly spend limit there.
2. In Netlify: Site configuration > Environment variables, add
   - `ANTHROPIC_API_KEY` = your key
   - `ALLOWED_ORIGIN` = your site address, e.g. `https://your-site.netlify.app` (stops other websites using your key)
3. Deploy again. Without the key, the photo button shows "AI analysis is not available" and the normal questions still work.
4. To test locally use `npx netlify dev` (Live Server cannot run functions).
