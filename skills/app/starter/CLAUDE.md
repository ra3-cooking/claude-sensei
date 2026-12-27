What this app must always do is in moments.md, and app.mjs makes the page. Leave kit/ alone. A change is three steps, whatever it is:

1. `node kit/since.mjs` shows moments.md, app.mjs, what people have put in and when, and what each of them sees now. If something went wrong for somebody, it's in there: don't look in saved/ or kit/, replay it or make copies.
2. One command changes app.mjs (kit/README.md says how), adds what they told you to moments.md, adds one check for it with what happened to them in it, and runs `node moments.check.mjs`. Every line has to work, old ones too. It opens what they've saved with your change, as everybody, so there's nothing else to try. For a new box, fill in the old records with `upgrade` in app.mjs. If online.json exists, `node kit/put-online.mjs` after that, so people get it.
3. Tell them in two or three lines. If it's open, it takes the change in by itself. End with one "Tap any that are true", 3 options at most, from "Some do, some don't" in moments.md. Take out the ones that are settled. When it's empty, stop asking.

If it goes against a line in moments.md, say which one and ask first.
