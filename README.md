# पापा की कसरत

A Hindi exercise guide: pick a body part, pick a gym or home exercise, watch the looping animation, and hear the steps read aloud.
Plain HTML, CSS and JavaScript with no build step. Works offline after the first visit.

- `exercises.js`: every exercise, its Hindi text and its movement. Edit names, counts and steps here.
- `routines.js`: warm-ups and stretches for each body part.
- `yoga.js`: asanas and yoga sessions.
- `figure.js`: draws the person, the gym machines and the direction arrows.
- `app.js`: screens, read-aloud, rest timer and navigation.
- `sw.js`: offline copy. Change `VERSION` on every update so phones pick it up.

Feedback goes to a one-question Google Form; its address is `FEEDBACK` in `app.js`.

Run locally: `python3 -m http.server 4180`

The optional real video clips are by Goulart, streamed from [wger.de](https://wger.de), licensed [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
