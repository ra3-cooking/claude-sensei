# Claude Sensei

Say what you want the way you'd say it, typos, rambling and all. End with **use sensei**, and Claude writes the prompt you meant, shows it to you and does the work.

Add it once. There's nothing to learn and nothing to pick.

## Add it to Claude

1. Open [Plugins in Claude](https://claude.ai/customize/plugins), in a browser or the desktop app.
2. Press **Add**, then **Add marketplace**, and paste `ra3-cooking/claude-sensei`
3. That only puts it on the list, so there's one more press. Find **sensei** and press **Add** on it. A coding tutor has the same name: ours starts with "Say what you want the way you'd say it".
4. Start a new chat, ask for something, and end with **use sensei**.

To check it's there, press **+** in a new chat, then **Plugins**. You should see **sensei**.

It's saved to your Claude account, so it works on the web, in the desktop app and on your phone. If you use Claude Code with the same account, it shows up there too, the next time you start it.

If it's there and Claude still doesn't pick it up, open **Settings**, then **Capabilities**, and switch on code execution. Skills need it.

## Try it

> my landlord still hasnt fixed the leak under the sink, told him twice, need him to actually do something, use sensei

> ok so the budget sheet is off again, i think its the march tab but not sure, also can you add a total at the bottom, and dont touch the other tabs, use sensei

Claude shows you the better prompt first, then does the job. Only want the prompt? Say **improve my prompt** instead.

## What it does for you

- **Picks the rules that fit.** No AI slop for an email, Prove it works for a budget. It tells you which ones it added. Say **no boosts** to leave them out, or name your own, like **use sensei, stress test it**.
- **Sorts out long, messy asks.** Talk for three minutes if you like. It keeps every request, name, number and limit, and drops the rambling.
- **Keeps to what you said.** It doesn't add facts you didn't give. When it has to assume something, it tells you.

## The window in Claude Code

In the Claude desktop app's Code tab, a terminal or VS Code, you also get a small window above the prompt box with an **Improve** button. It reads the chat and your project first, so it knows what "the app" is.

Only want it in Claude Code? Run this in a terminal:

```bash
claude plugin install sensei --marketplace ra3-cooking/claude-sensei
```

Then start a new chat and use the window:

1. Type what you need, or press a starter such as Email or Budget and finish the sentence.
2. Press **Improve**. Your prompt is rewritten in the box, and **Undo** brings your own words back. Rules that fit the job go on by themselves, under **Added for you**. Press one to take it out.
3. If it asks a question, tap an answer or skip it.
4. Send it when you're happy with it.

**Make it fit you.** Press **About me** in the window. Say what you use Claude for, how you like things explained and anything else it should know. The starters and your prompts change to suit you. All of it is optional.

`/coach` opens the full panel, with boosts, starters, models, About me and My voice.

## What it reads, and where it goes

- **In a regular chat** it's only instructions for Claude. It has no server, and it sends nothing anywhere else.
- **In the window, nothing is sent until you press something.** When you press Improve or a boost, or pick another model for an improved prompt, a small request goes to Claude on your own account. It holds your draft, what you said under About me, the first ask and last few turns of the chat, the names of files changed lately, and the first lines of the project's README or CLAUDE.md.
- **Passwords and keys:** anything that looks like it holds one is left out. It can miss one, so don't type them in.
- **What you save stays on your computer.** That's About me and the messages under My voice. Claude reads your saved messages when you ask it to sound like you. Nobody who made or shared this can see any of it.

## Hide it or remove it

Added it in Claude? Open [your plugins](https://claude.ai/customize/plugins/yours) and remove it there. In Claude Code, `/coach off` hides the window and `/coach on` brings it back. If you installed it from a terminal, this removes it:

```bash
claude plugin uninstall sensei@claude-sensei
```

This is a personal project. It isn't made or endorsed by Anthropic.
