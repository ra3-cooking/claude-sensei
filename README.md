# Claude Sensei

A small window above the prompt box in Claude Code. Type what you want the way you'd say it, press **Improve**, and it writes the prompt you meant.

It works in the Claude desktop app's Code tab, Claude Code in a terminal, and VS Code. It doesn't show in regular Claude chats.

## Install it

**In the Claude desktop app:** open the Code tab, press **+** next to the prompt box, then **Plugins**, then **Add marketplace**. Type `ra3-cooking/claude-sensei`, then press **Add plugin**.

**In a terminal:**

```bash
claude plugin install sensei --marketplace ra3-cooking/claude-sensei
```

Then start a new chat. The window is just above the prompt box.

## Use it

1. Type what you need, or press a starter such as Email or Budget and finish the sentence.
2. Press **Improve**. Your prompt is rewritten in the box, and **Undo** brings your own words back.
3. If it asks a question, tap an answer or skip it.
4. Send it when you're happy with it.

You can also end any message with **use sensei**. Claude improves the prompt, shows it to you and does the work.

## Make it fit you

Press **About me** in the window. Say what you use Claude for, how you like things explained and anything else it should know. The starters and your prompts change to suit you. All of it is optional.

`/coach` opens the full panel, with boosts, starters, models, About me and My voice.

## What it reads, and where it goes

- **Nothing is sent until you press something.** When you press Improve or a boost, or pick another model for an improved prompt, a small request goes to Claude on your own account. It holds your draft, what you said under About me, the first ask and last few turns of the chat, the names of files changed lately, and the first lines of the project's README or CLAUDE.md.
- **Passwords and keys:** anything that looks like it holds one is left out. It can miss one, so don't type them in.
- **What you save stays on your computer.** That's About me and the messages under My voice. Claude reads your saved messages when you ask it to sound like you. Nobody who made or shared this can see any of it.

## Hide it or remove it

`/coach off` hides the window and `/coach on` brings it back. To remove it:

```bash
claude plugin uninstall sensei@claude-sensei
```

This is a personal project. It isn't made or endorsed by Anthropic.
