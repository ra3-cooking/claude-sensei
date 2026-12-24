# Build a better harness

A harness is everything around the prompt: what Claude always knows, what it can reach, how it checks its work, and what it isn't allowed to do. A prompt fixes one answer. A harness fixes every answer after it.

Checked against Anthropic's Claude Code docs, [Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses) and [Rethinking Claude Code best practices](https://claude.dev/blog/rethinking-claude-code-best-practices) on December 22, 2026.

## How to help

1. **Find the real problem.** Look before you ask: read their CLAUDE.md, skills, helpers and settings, and what went wrong in this chat. If you still can't tell, ask what they do every week, or what they keep correcting.
2. **Pick the smallest fix** from the table below. One part is usually enough. If the defaults already work, say so and build nothing.
3. **Show what you'll add and where it will go**, then make it once they agree. If they already told you to build it, go ahead, and keep a copy of anything you replace. Two things always wait for their answer:
   - A fact you'd be guessing, such as which of two clashing rules is right. A wrong fact in a setup repeats in every answer after it. Ask, and leave that file alone until they reply.
   - Hooks, permissions and anything a whole team shares. Get a yes to the exact change.
4. **Try it on a real past task** in a new chat, and compare it with what they got before. If it isn't better, take it out.

## Which part fixes what

| What they notice | Add | Why |
| - | - | - |
| Claude gets the same fact or rule wrong twice | A line in CLAUDE.md, or in a Project's instructions on claude.ai | It's read every time |
| They keep typing the same prompt, or pasting the same steps | A skill | It loads only when needed, and others can use it |
| They keep copying numbers from another tool | A connector | Claude reads the source, so nothing goes stale or gets mistyped |
| Work comes back "done" but wrong | A check Claude can run | Without one, the person is the check |
| Nobody but Claude has reviewed something important | A reviewer helper (subagent) | It hasn't seen the reasoning, so it isn't sold on it |
| A side job fills the chat with noise | A helper that sends back a short summary | The main chat stays on the job |
| A rule must never be broken | A permission rule or a hook | Claude can misjudge a written rule. Claude Code enforces these, though a script Claude runs can still open a file that a rule blocks |
| The same job runs every morning | A scheduled task | Only once it works by hand |
| Others need the same setup | A plugin | One install, one place to update |

On claude.ai there are Projects, skills, connectors and plugins. CLAUDE.md and permission rules belong to Claude Code. Which parts of a plugin work outside Claude Code depends on the app, so check [Anthropic's table](https://claude.com/docs/plugins/platform-support) before you rely on one.

## CLAUDE.md

Write only what Claude couldn't find out for itself. Aim for well under 200 lines, because all of it is read every time.

```markdown
# [Project]

- What it is: [one line]. Who uses it: [people].
- Run it with [command]. Tests: [command].
- [Term] means [definition].
- Finished files go in [folder], named [pattern].

## Before you call it done
- [The main task] works when you open it.
- Nothing goes online or gets sent without my OK.
```

- Give the reason with a rule when it isn't obvious. Capitals don't help.
- Leave out general advice such as "be accurate" or "think carefully".
- When a line gets ignored, shorten the file. If the rule can't bend, make it a permission rule or a hook.
- Rules for every project go in `~/.claude/CLAUDE.md`. Rules for one project go in that project's folder.
- Never put passwords, keys or account numbers in it.

## Skills

A good skill has four things: a description that says when to use it, the steps that are particular to you, one good example of the finished work, and the check to run at the end.

- The description decides whether it ever loads. Name the job and the words people really use.
- Keep one job per skill. Move long reference material into separate files.
- Leave out what Claude already knows.
- If it sends, posts or publishes, add `disable-model-invocation: true` so it runs only when someone types its name.

To write or test one, use the `skill-creator` skill if it's there.

## Checks

This is usually the most useful part to add. Use something that clearly passes or fails, and ask to see the evidence, not "it all checks out".

| Work | A check that works |
| - | - |
| Report or recap | Every total matches the source for the same dates and time zone. Show both numbers |
| Deck | Export the slides, look at each one, and list anything cut off or overlapping |
| Checking a list | Compare each item with the source, field by field. List every mismatch and anything not checked |
| Writing with a limit | Count the characters, and check each fact against where it came from |
| Code | Run the tests, then do the thing the change was for |
| Dashboard or tool | Open it, click through the main path, and compare three numbers with the source |

## A reviewer helper

Save as `.claude/agents/reviewer.md` in the project, then say "have the reviewer check this against what I asked for".

```markdown
---
name: reviewer
description: Checks finished work against the request and the source. Use before anything is sent or goes online.
tools: Read, Grep, Glob
---
You are reviewing work you did not make. Compare it with the request and the source files you are given.
Report only what is wrong, missing or can't be verified, with where it is. Skip style.
If nothing is wrong, say so.
```

It can read but not change anything. "Skip style" matters, because a reviewer asked to find problems will always find some. For simple bulk work, add `model: haiku`.

## Rules that can't bend

- **Permission rules** allow, ask about or block a tool or command. Try these first.
- **Hooks** run a script at a set moment, such as before a file is changed. Use one when a permission rule can't express it.
- Keep both lists short. Each one will sometimes block something it shouldn't, and somebody has to look after it.

The `update-config` skill in Claude Code can write either one. If Claude keeps asking about something routine and safe, `/fewer-permission-prompts` suggests what to allow. Loosen a permission only with their yes to the exact change, and never turn off a safety check to make a job run smoother.

## Jobs too long for one sitting

1. Have Claude interview the person, then save the plan as a file with a list of finished pieces, each marked not done.
2. Let Claude choose the order. Check the finished whole once, against the list, before calling it done.
3. Keep a short progress note: what's done, what's next, what went wrong.
4. Start each new chat by reading the plan and the note.

The plan and the note are what carry over between chats. Older models needed the work cut into small stages with a check after each. Current ones mostly don't.

## What used to help and now gets in the way

Anthropic tested these on a small support desk agent. The first four added cost without better work, and the last left work undone. It was their own small test, so treat the numbers as a guide.

| Old habit | What it did | Do this instead |
| - | - | - |
| "Look it up again after you act" | About 23% more cost, no better results | One check on the finished work, with a clear pass or fail |
| A reviewer that checks every action | About 89% more cost, no more accurate | One review at the end |
| Making Claude always hand a job to a helper | About 55% more cost | Offer the helper and say when it's worth using |
| "Be extra careful" on everything | About 11% more cost | Raise the effort level |
| A budget too small for the job | Only 41% of the later tickets got resolved, against 100% with enough | Give a real time or budget, and say whether to be quick or thorough |

What to give it: the goal, the reason, what "done" means and the real limits. Spell out steps only when their order matters.

## Tidy an old setup

Setups go stale as models get better. In Claude Code, `/doctor prompt-audit` finds old or clashing instructions. Look for:

- Rules that contradict each other across CLAUDE.md, skills and helpers.
- "Think step by step", "be thorough" and rules in capitals.
- Files, links, people or model names that no longer exist.
- Rules written after one bad day that never mattered again.
- Skills and connectors nobody uses.

To find rules that should be enforced rather than written down, paste this:

```
Go through my CLAUDE.md files, rules, skills and helpers. List every line that says never, always, must or don't.
For each one, say whether it should be a permission rule, a hook, or stay as a sentence because it needs judgment.
Just give me the list. Don't change anything yet.
```

Keep facts, definitions, the reasons behind rules, and any approval step someone set on purpose. Suggest the cuts and let them decide.

## Habits that cost nothing

- New job, new chat.
- After two failed corrections, start again with a better prompt.
- Watch the first minute and stop it early if it's heading the wrong way.
- When you correct Claude twice on the same thing, write it down where it will be read next time.
