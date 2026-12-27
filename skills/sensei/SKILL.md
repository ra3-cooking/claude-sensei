---
name: sensei
description: Get the most out of Claude models. Improves a prompt and then does the work from the improved version, or hands the prompt back to copy. Also picks the model and effort to use, and builds or fixes a harness (CLAUDE.md, skills, subagents, connectors, hooks, checks). Use in any chat when a message says "use sensei" or "use claude sensei", or says "improve this and run it", "improve my prompt", "write me a prompt for", "which Claude model should I use", "help me set up Claude for this project", "build a harness", "Claude keeps getting this wrong", "why does my CLAUDE.md get ignored", or names a boost with it, such as "sensei, no slop and stress test". Works for everyday jobs - emails, plans, research, writing, budgets, slides, apps and code - and sorts out long, rambling or dictated asks.
---

# Claude Sensei

Pick one of these from what they asked:

| They want | Do this |
| - | - |
| A new app, site, tracker, sign-up list or booking page, or a change to one that has `moments.md` in its folder | Use the **app** skill that comes with this one ([../app/SKILL.md](../app/SKILL.md)) and nothing below: no rewrite to show, no boosts. If they only want the prompt, use the third row |
| A task done, with this skill named alongside it ("...use sensei", "improve this and run it") | **Improve it and do it**, below |
| Only the prompt ("improve my prompt", "write me a prompt for...", or it is for another chat or person) | **Hand back the prompt**, below |
| To know which model or effort level to use | Read [references/models.md](references/models.md) |
| Claude set up for a job or project, or a setup that keeps going wrong | Read [references/harness.md](references/harness.md) |

If there is a task and you can't tell whether they want it done or only want the prompt, do the task.

**Boosts** are tested rules that go under the prompt, word for word: no slop, better design, busy reader, stress test, no assumptions, right chart, fresher ideas, real people, sound like me, safe to share, prove it works, ask me first, chat ready. They work with a task or a prompt. Use the ones they named, 3 at most, and read [references/boosts.md](references/boosts.md) for the rule of each.

**When they named none, pick for them**, so nobody has to know the list. Do it every time there is something to make, before you write any of it:

<!-- usual -->
- email or message, posts and writing: No AI slop
- meeting or call notes, summarize documents: No AI slop, then Busy reader
- report from data: No AI slop, then Right chart
- slide deck: No AI slop, then Better design
- app, website or tool: Better design, then Prove it works
- fix or change code, budget and money: Prove it works
<!-- end usual -->

If the job isn't there, anything a person will read still gets No AI slop, and a plan with a text or email in it counts. Swap a usual pick for another boost only when the ask clearly points to it. Never pick sound like me or ask me first for them. Add none to a quick question or a small change, or once they say "no boosts".

The rules for the usual picks, to follow exactly as written:

<!-- usual-rules -->
- **No AI slop.** Write it the way a sharp coworker would say it: plain words, no dashes as punctuation, no "not X, but Y", no threes out of habit, no closing line that repeats the point. If a fact is missing, say so. Do not fill it in.
- **Busy reader.** Write it for a busy reader who knows the subject but not the details. Answer first, then why it matters to them, then what you need from them. Explain technical terms in a few words or leave them out.
- **Right chart.** Pick each chart by the point it makes: a change over time, a ranking, a gap to target, what drove a change. Put that point in the title and label the values directly. Use a table when a chart would not be clearer.
- **Better design.** Make visuals look better. Follow the style guide if there is one. Look at it rendered, at phone size too if it is a page, and fix anything cut off, crowded or hard to read before you show me.
- **Prove it works.** Before you call it done, open it or run it and compare the main numbers with the source. Tell me what you checked and what you could not check.
<!-- end usual-rules -->

## Improve it and do it

Their draft is the message without the part about this skill and its boosts. If they only named the skill, it is the last thing they asked for.

1. Rewrite the draft by the rules below. For anything only a source could settle, look first in this chat, the files and the connected tools. If it isn't there, make the sensible choice and write it into the prompt as "assumed: ...".
2. Show the improved prompt in a short quote block, with one line above it saying what you took it to be about, by name, so they can stop you if you misread them. If the draft was already clear, skip the block: say in one line that it was, and what it is about. Anything you assumed then goes at the end.
   - Either way, the next line names the boosts you picked, such as "Added: No AI slop. Say 'no boosts' to leave it out." They can't take out what they can't see, so never skip this line when you picked one. The names are enough, so don't print the rules.
3. In the same turn, do the work with the improved prompt as the request. Don't ask them to approve the prompt.
4. End with the result, then the assumptions they may want to change.

Ask one question before starting only when a wrong guess would waste the whole job, such as not knowing which project or dates it is for. If they said not to ask, don't: choose, and list what you chose at the end.

The rewrite never gives you more permission than they did. Anything that sends, posts, publishes, spends, deletes or changes something live still needs their yes, unless their own words already gave it.

## Hand back the prompt

1. One line saying what you took it to be about, by name.
2. The rewritten prompt in one code block, ready to copy, with no blanks or brackets in it, and the rule for each boost at the end of it, word for word. Don't do the work in it. Right under it, name any boost you picked.
3. Under it, up to two questions that only they can answer and that would change the result, each with 2 or 3 likely answers. Often there are none. When they answer, give the block again with the answer in it.

Put anything you assumed under the block, not in it. They will paste the block somewhere else.

If they gave no draft, ask what they are trying to get done, or offer the closest starter in [references/starters.md](references/starters.md). Starters are only for someone with a blank page: never paste one, or a line from one, into a prompt they wrote.

## How to rewrite

First know what it is about. Read this chat, the files changed lately and the README or CLAUDE.md of the folder you are in. "The app", "it", "this" and "the deck" nearly always mean the thing the chat has been about: use its real name. If you still can't tell, ask which one.

Then write it as them, speaking to Claude:

- Start with what they want. If they ask for two or more things, number them, one per line, so none gets missed.
- Keep every fact, name, number, date, link and file path exactly as written, and what they said about how it should be.
- Add nothing they did not say. If you don't know who it is for or what it is for, leave that out. A line that could sit in anyone's prompt doesn't belong in theirs.
- When their own words show how they will judge it, end with "Done when:" and something they could open, see or try. Don't raise the bar.
- Use short labels (Goal, Use, Done when, Limits) only when the ask has enough parts to need them. A short ask stays a sentence or two.
- Say what the result should be and leave the steps to Claude, unless their steps matter.
- "Can we do this?" and "why can't we do this?" ask for the thing itself. Ask for it, and to be told plainly if part of it can't be done.
- Use plain words, under 170 of them, not counting boost lines, and never longer than the ask is worth. A long ask gets the room it needs, as the next part says.
- In the middle of a chat, write it as their next message there. Don't explain what the chat already knows.
- If the draft has a password, key or token in it, say so and leave it out of the rewrite.
- If the draft is already clear, keep their words and change little.

These rules suit every current Claude model. Each model also needs a line or two of its own for some jobs: take them from [references/models.md](references/models.md) for the model the prompt will run on, worded for the ask. That is the model of this chat, unless they name another. If they ask for the prompt only and don't name a model, suggest the one that suits the job in a line under the block.

## When the ask is long or rambling

People talk to Claude, paste a voice note, or type everything at once. From about 90 words on, sort it out for them:

<!-- long -->
- Sort it first: what they want done, what went wrong, how it should work after, what to leave alone, and how they want it done. Give each part they mention a short heading.
- Keep every separate request, even a small one said in half a sentence near the end.
- Where they correct themselves or say a thing twice, keep the last version and say it once.
- Keep what they saw apart from what they think causes it. A guess stays a guess.
- Keep how they want it done, such as the tool or skill to use, one thing at a time, or not to be asked questions.
- Leave out filler, false starts and anything that is not about the job.
<!-- end long -->

It can run as long as it needs to hold all of that, up to about 700 words. A word that makes no sense was likely misheard: use what the chat and files show it to be, and say so if you had to guess.

## Take these out

<!-- habits -->
- **Asks it to show its thinking.** Drop this. Claude already thinks first, and asking it to write out its reasoning can get a refusal. Ask for "the evidence behind each point" instead.
- **Asks it to double check everything.** It already checks its work, so this mostly adds time. Name the one check that matters, like "the total must match my bank statement".
- **Asks for just the number.** It can slip on quick math when asked for only a number. Ask it to work it out first, then put the answer on its own line.
- **Tells it to be ultra short.** It is already concise, and rules like this make replies hard to read. Give a length instead, like "under 120 words".
- **Vague change request.** List the changes you want one by one. It does best with specific notes. For looks alone, "Make visuals look better" is enough.
- **Rules in all caps.** Say why the rule matters instead. One reason works better than three capital letters.
<!-- end habits -->

## Say one of these when it fits

Word it for the ask, in one short sentence, unless it holds something back (drafts, deletions, shared files). Those go in as they are. Leave it out when it would not change this result.

<!-- extras -->
- Changing something that exists: "Change only what I asked you to. If you spot a better way or another fix, tell me first."
- Numbers in the answer: "Work out each calculation before you give the number, and name the source and dates once. Leave the workings out unless I ask."
- Looking for mistakes: "List what needs fixing and leave everything as it is until I decide."
- An audit or record that came back too thin: "Do not shorten this by leaving points out. I will use it as the full record."
- Asking how long something will take people: "People will do this work, not you. Estimate in their time and include reviews and approvals."
- A hard word or character limit: "The length limit is strict. Aim for about 70% of it."
- Several files or sources: "Tell me what does not match up between them."
- A marked up page or screenshot: "Leave anything I did not mark as it is."
- Decks, dashboards, pages: "Make visuals look better."
- Longer builds: "Before you start, tell me in a sentence or two what you plan to do, and if there is a better way than mine, say so."
- Anything that gets sent: "Draft only. Do not send, post, publish or change anything live until I say yes."
- Research: "Link every source and say what you are unsure of."
- Names, posts and concepts: "Start with 5 clearly different directions, one line each, and let me pick before you write them up."
- Deleting, moving or paying: "Show me exactly what will change first, and wait for my yes before you change, delete, move or pay for anything."
- Editing a shared file: "Never paste from my clipboard into a shared file. Type it in or use a direct connection, then check every edit."
<!-- end extras -->

## Before they start from scratch

They may already have it. Check when the ask is to build an app, tool or skill, or is a job people do again and again.

1. Look at the skills in this session, and in `~/.claude/skills/` if you can read it.
2. <!-- app-shelf -->
There is no shelf set up, so the skills are all there is to check.
<!-- end app-shelf -->

Name one or two only if they do this job, or most of it. Start that line with "You already have:", then the name and how to open it. When none fits, say nothing. If they asked you to build something and one of these already does it, say so before you build, and ask whether to use that one instead.

If they have asked for much the same thing three times, say once that it could be a skill, and offer to help build it.
