# Ascent
My weight loss tracker. Plain HTML, CSS and JavaScript: no build step, no server, no accounts. Data stays in the browser on the phone.

- Preview: `powershell -ExecutionPolicy Bypass -File serve.ps1`, then open http://localhost:8123 (add `?demo` or `?demo=stall` for sample data that is never saved).
- Tests: http://localhost:8123/tests/index.html
- Install on a phone: host this folder on any HTTPS static host, open it, then Add to Home Screen.
- After changing any file, bump `V` in `sw.js`, or phones keep the old version.
- Food library, default goals and guides are in `js/data.js`. Exercises are in `js/moves.js`. Calorie and stall logic is in `js/logic.js`.
- Font: Barlow Condensed, SIL Open Font License 1.1.
