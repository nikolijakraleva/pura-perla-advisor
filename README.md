# Pura Perla – Clean Skin Ritual Advisor

Live URL: (add your Netlify link here)

## Files
app.html, styles.css, app.js + client data (products.js, questions.js, rules.js, test-cases.js, data.js – not edited).

## How the routine logic works
1. 16 questions, one at a time. Normal skin stops the questions and shows the Basic routine.
2. `getFlags(answers)` turns the answers into true/false flags (see FLAGS in rules.js).
3. `getRoutine(answers)` returns the first set in ROUTINE_SETS (order 1, 2, 3, 4, 6, 5) whose `needs` are all true and `mustNot` all false; otherwise BASIC_ROUTINE.
4. Product ids are mapped to PRODUCTS and shown as cards. No prices are shown; "ВО КОШНИЧКА" opens the product page on puraperla.mk.
5. Open the Console and run `runTests(getRoutine)` – all 14 tests must pass.
