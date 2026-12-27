# Claude Sensei

Tell Claude about the app you want in one messy line. Sensei asks a few things you can tap, builds it, tests it, and hands you something your people can use from their phones.

> make me something for lending out our canoes, people keep texting me and i lose track

You don't need a good prompt, and you don't need to know what to ask for. You know things about your own life that decide whether the app works, like who gets the last canoe or what a late one costs. Sensei gets those out of you with a few taps. The rest it finds out later: **when something happens that needs a rule, the app asks you, and goes by your answer from then on.**

It's good for everyday asks too. End any message with **use sensei** and Claude writes the prompt you meant, shows it to you and does the work.

## Add it to Claude

1. Open [Plugins in Claude](https://claude.ai/customize/plugins), in a browser or the desktop app.
2. Press **Add**, then **Add marketplace**, and paste `ra3-cooking/claude-sensei`
3. That only puts it on the list, so there's one more press. Find **sensei** and press **Add** on it. A coding tutor has the same name: ours starts with "Say what you want the way you'd say it".
4. Start something new, and say what you want.

To check it's there, press **+** in a new chat, then **Plugins**. You should see **sensei**.

It's saved to your Claude account, so it works on the web, in the desktop app and on your phone. If you use Claude Code with the same account, it shows up there too, the next time you start it.

If it's there and Claude still doesn't pick it up, open **Settings**, then **Capabilities**, and switch on code execution. Skills need it.

**Where to use what.** Apps and the window need Claude Code, which comes with a paid Claude plan. If you don't see the window in a regular chat, nothing is broken.

| Where you are | What you get |
| :- | :- |
| Claude Code: the desktop app's **Code** tab, a terminal or VS Code | Real apps, the window above the prompt box, and `/coach` |
| Regular chat, on the web, in the desktop app or on your phone | **use sensei** for any ask. An app comes out as a page in the chat, which does less |

## Build an app

1. Open the Claude desktop app, click **Code**, and pick an empty folder. If it asks where to run, pick **Local**.
2. Say what you want, however it comes out. If you keep track of it on paper, in a sheet or in a chat now, add a photo. Messy is fine.
3. Tap what fits when it asks, and skip what you like. It asks once.
4. When it says it's ready, double-click **Start here** in the folder.
5. For everybody's phone, double-click **Put it online**. It's free and says what to do. You make a free Cloudflare account or sign in to one, and you have an hour to do it.

After that, use it. When a rule of yours would change something, the app asks you. If none of its answers fit, type your own, and the next time you're with Claude it gets built in. Anything else you want different, just tell Claude in the same folder.

**Good for:** sign-ups, bookings, lending, rotas, who owes what, jobs and extras, orders, anything where people text you and you keep track.

**Not so good for, and worth knowing before you start:**

- It's made for small apps with rules, for you and people you know. Not for a shop that takes card payments, or anything medical or legal.
- It needs Node, a free program from [nodejs.org](https://nodejs.org). If it isn't there, Claude tells you.
- You run it, so you can see everybody's links and answers unless you've told it to keep something from you.
- It hasn't been tried on Windows yet.

## Use it for anything else

> my landlord still hasnt fixed the leak under the sink, told him twice, need him to actually do something, use sensei

> ok so the budget sheet is off again, i think its the march tab but not sure, also can you add a total at the bottom, and dont touch the other tabs, use sensei

Claude shows you the better prompt first, then does the job. Only want the prompt? Say **improve my prompt** instead.

- **Picks the rules that fit.** No AI slop for an email, Prove it works for a budget. It tells you which ones it added. Say **no boosts** to leave them out, or name your own, like **use sensei, stress test it**.
- **Sorts out long, messy asks.** Talk for three minutes if you like. It keeps every request, name, number and limit, and drops the rambling.
- **Keeps to what you said.** It doesn't add facts you didn't give. When it has to assume something, it tells you.

## The window in Claude Code

In Claude Code you also get a small window above the prompt box with an **Improve** button. It reads the chat and your project first, so it knows what "the app" is. You don't need it to build an app: just say what you want.

### Get the window in the desktop app

1. Open the Claude desktop app and click the **Code** tab. The window doesn't show in regular chats, in a browser or on your phone.
2. Sign in with the account you added sensei to.
3. Start a new session that runs on your computer. If it asks where to run, pick **Local**, not Cloud.
4. The window sits right above the box you type in.

### Get it in a terminal or VS Code

Run this in a terminal, then start a new session:

```bash
claude plugin install sensei --marketplace ra3-cooking/claude-sensei
```

### Don't see the window?

Try these in order, in Claude Code:

1. **Turn it on.** Type `/coach on`. It may have been hidden.
2. **Start a new session.** One that was open before you added sensei won't have it. In a terminal, `/reload-plugins` works too.
3. **Check sensei is there.** In the desktop app, press **+** by the box, then **Plugins**. If it's missing, follow [Add it to Claude](#add-it-to-claude) again. Step 3 is the one people miss.
4. **Remove the other sensei.** If you added the coding tutor with the same name, take it off. Two plugins with the same name get in each other's way.
5. **Update Claude.** Type `/status` and look for the Claude Code version. The desktop app needs 2.1.286 or later, a terminal needs 2.1.287, and the VS Code extension needs 2.1.299.
6. **On a work account?** Your company may block windows like this one. **use sensei** can still work in a regular chat.

If Claude Code doesn't know `/coach` at all, sensei hasn't loaded, so start at step 2.

### Use the window

1. Type what you need, or press a starter such as Email or Budget and finish the sentence.
2. Press **Improve**. Your prompt is rewritten in the box, and **Undo** brings your own words back. Rules that fit the job go on by themselves, under **Added for you**. Press one to take it out.
3. If it asks a question, tap an answer or skip it.
4. Send it when you're happy with it.

**Make it fit you.** Press **About me** in the window. Say what you use Claude for, how you like things explained and anything else it should know. The starters and your prompts change to suit you. All of it is optional.

`/coach` opens the full panel, with boosts, starters, models, About me and My voice.

## What it reads, and where it goes

- **An app you build** is in your folder, with what people put in it. Nobody else has it. If you put it online, it's in your own Cloudflare account.
- **In a regular chat** Sensei is only instructions for Claude. It has no server, and it sends nothing anywhere else.
- **In the window, nothing is sent until you press something.** When you press Improve or a boost, or pick another model for an improved prompt, a small request goes to Claude on your own account. It holds your draft, what you said under About me, the first ask and last few turns of the chat, the names of files changed lately, and the first lines of the project's README or CLAUDE.md.
- **Passwords and keys:** anything that looks like it holds one is left out. It can miss one, so don't type them in.
- **What you save stays on your computer.** That's About me and the messages under My voice. Claude reads your saved messages when you ask it to sound like you. Nobody who made or shared this can see any of it.

## Getting new versions

New versions don't always arrive by themselves, so check now and then.

**Added it in Claude?**

1. Open [Plugins in Claude](https://claude.ai/customize/plugins).
2. Press **Add**, then **Manage marketplaces**.
3. Open the menu beside **claude-sensei** and press **Check for updates**. If you see **Sync automatically**, turn it on and you won't have to do this again.
4. Start a new chat.

**Installed it from a terminal?** Run these two, in this order. The first one gets the latest list, and without it the second says you're already up to date.

```bash
claude plugin marketplace update claude-sensei
```

```bash
claude plugin update sensei@claude-sensei
```

Then start a new session.

## Hide it or remove it

Added it in Claude? Open [your plugins](https://claude.ai/customize/plugins/yours) and remove it there. In Claude Code, `/coach off` hides the window and `/coach on` brings it back. If you installed it from a terminal, this removes it:

```bash
claude plugin uninstall sensei@claude-sensei
```

This is a personal project. It isn't made or endorsed by Anthropic.
