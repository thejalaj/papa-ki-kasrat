# कसरत (Kasrat)

An exercise and yoga guide in Hindi and English: pick a body part, pick a gym or home exercise, watch the looping animation, and hear the steps read aloud.
Plain HTML, CSS and JavaScript with no build step. Works offline after the first visit.

- `exercises.js`: every exercise, its Hindi text and its movement. Edit names, counts and steps here.
- `routines.js`: warm-ups and stretches for each body part, from gentle to harder (`FLOW`), and where each should be felt (`FELT`).
- `yoga.js`: asanas and yoga sessions.
- `english.js`: the English words for every move, loaded only in English. Button and voice text is in `app.js` as `tr('Hindi', 'English')`.
- `guide.js`: "How to use the app", shown over the real screens. Loaded only when opened; `#help` opens it directly.
- `figure.js`: draws the person, the gym machines and the direction arrows.
- `app.js`: screens, language, name and the weight and sets log (all kept only on the phone), choosing the most natural voice the phone has, read-aloud, rest timer and navigation.
- `sw.js`: offline copy. Change `VERSION` on every update so phones pick it up.

Feedback goes to a one-question Google Form; its address is `FEEDBACK` in `app.js`.

Run locally: `python3 -m http.server 4180`

The optional real video clips are by Goulart, streamed from [wger.de](https://wger.de), licensed [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

Each body part has its own list of warm-ups and stretches in `routines.js`; people can add one more, or mark a sore part to get a move for it. Opening a move ticks it as done for the day, and finishing shows a celebration screen. All of this is kept only on the phone.
