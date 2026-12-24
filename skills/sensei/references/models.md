# Which Claude model, and how hard it should think

<!-- checked -->
Checked against Anthropic's docs on 2026-12-23.
<!-- end checked -->

<!-- app-models -->
When this page looks old, check [Choosing a model](https://platform.claude.com/docs/en/about-claude/models/choosing-a-model).
<!-- end app-models -->

Answer with one model, one effort level and one reason. Don't list them all.

## Pick a model

<!-- pick -->
| Model | Use it for | API price per million tokens | Start at |
| - | - | - | - |
| **Opus 5.6** | Most real work: decks, analysis, plans, and building apps or tools. | $4 in, $20 out | medium |
| **Haiku 5.5** | Simple jobs in bulk: naming files, sorting comments, pulling fields out of documents. | $0.1 in, $0.5 out (long prompts $0.5 in, $2.5 out) | medium |
| **Sonnet 5.6** | Clear jobs with set limits: emails, notes, writing from an idea you already have, small fixes, a report in a fixed format. | $2 in, $10 out | medium |
| **Fable 5.2** | The longest and hardest jobs, such as research carried through to a finished deck, or a build that runs for hours. | $8 in, $40 out | high |
<!-- end pick -->

Pick the smallest model that should do the job well. Start with the usual one, Opus, when the job needs judgment, involves real money, or is hard to describe.

If Opus gets something wrong, fix the prompt or raise the effort before moving to Fable. A missing date range fails on every model.

**An earlier version does not save money.** It costs the same as the new one or more. To spend less, use a smaller model (Sonnet or Haiku) or a lower effort level. Go back a version only when something that ran well on it got worse.

<!-- past -->
| Earlier version | API price per million tokens |
| - | - |
| Fable 5.1 | $10 in, $50 out |
| Opus 5.5 | $4 in, $20 out |
| Sonnet 5.5 | $2 in, $10 out |
<!-- end past -->

## Pick an effort level

Effort is how much Claude thinks. In Claude Code, models start on medium unless you change it. For a long job on Fable, start on high, because it stops early more often below that.

- **Low:** quick back and forth, brainstorms, first sketches.
- **Medium:** everyday work with a clear scope.
- **High:** mistakes are easy to miss, such as reconciling numbers or changing something other people rely on.
- **Extra high:** hard work where high still fell short.
- **Max:** rare. It can overthink ordinary work, and it costs more.

In Claude Code, use `/model` and `/effort`, or put `ultrathink` in one message that needs more thought. In the apps, use the model menu.

Don't use effort to control length. Ask for the length you want.

## What each one needs in a prompt

Use the lines for the model the prompt will run on, and only the ones for that kind of job. Never stack lines for two models.

<!-- lines -->
### Fable 5.2

It treats the word never as absolute and can stop for approvals nobody needs, so name the exact step that needs a yes and write "ask me before" instead of "never". Keep style rules few: it follows them so closely that the writing turns choppy.

- For app, website or tool, slide deck, report from data, research or compare, check a file or plan, something else: "Finish every part before you stop. If you hit an ordinary problem, work through it. Ask me only before something risky or hard to undo."
- For report from data, research or compare, check a file or plan: "Write the final answer for someone who has not seen your work: main points first, plain words, no terms you made up along the way."

[Anthropic's guide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2)

### Opus 5.6

It works best from a clear goal and a way to judge the result, with the steps left open. Leave out rules about writing very short: it is already concise.

- For app, website or tool, slide deck: "Make visuals look better."
- For research or compare, summarize documents: "Search narrowly first and go wider only if that misses. I will only see your final answer, so put everything that matters in it."

[Anthropic's guide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-6)

### Sonnet 5.6

It follows formatting instructions very closely, so ask only for formatting the draft calls for. It can change or send things nobody asked for, so be clear about what it may touch.

- For app, website or tool, fix or change code, budget and money: "Find the best way to do this. If you want to change or send anything outside it, suggest it to me first."
- For app, website or tool, fix or change code, budget and money, report from data, check a file or plan: "When you finish, tell me every change you made and anything that failed, that you assumed or that you did not check."
- For research or compare: "Run a few searches at a time, and write up each part once it has a good source."

[Anthropic's guide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-sonnet-5-6)

### Haiku 5.5

It can answer from memory when facts may have changed, and can say it is done without checking. Name what to look up and what a finished result looks like.

- For research or compare, plan a trip or project, report from data, email or message, something else: "Today is {today}. Look up anything that may have changed since your training, even if you feel sure."
- For app, website or tool, fix or change code, budget and money, report from data, something else: "Keep going until every item is done, then run a real check and tell me what it showed."

[Anthropic's guide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-haiku-5-5)

### Fable 5.1

It can stop to ask permission for work the request already covers, so make clear what is already approved.

- For app, website or tool, slide deck, report from data, research or compare, check a file or plan, something else: "Do every step I asked for before you stop. You do not need to check with me on anything I already asked for, unless it can't be undone."
- For summarize documents, research or compare: "Put it in your own words, with quotation marks around anything you copy."
- For email or message, posts and writing, plan a trip or project: "Say things directly, without flourishes or metaphors."

[Anthropic's guide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-1)

### Opus 5.5

It gets to work quickly on loose requests, so say where the background is. For anything visual, name the styles to avoid: "do not look generic" only swaps one default for another.

- For app, website or tool, slide deck: "Avoid the usual AI look: no cream background, no italic accent words in headlines, no numbered section labels, no pill shaped buttons."
- For report from data, budget and money, check a file or plan, meeting or call notes: "Before you start, look through the files, tabs and threads you can reach for anything this depends on, even if I did not mention it."

[Anthropic's guide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-5)

### Sonnet 5.5

On an open request it can start building when the person only wants ideas or a plan. If the draft asks for ideas, options or a plan, say that is all they want for now.

- For app, website or tool, fix or change code, report from data: "Keep going until all of it is done. Stop to ask only if you can't go on without me, or before a risky step."
- For research or compare, plan a trip or project, report from data, something else: "Look up anything that may have changed, such as rules, prices and dates, even if you feel sure."

[Anthropic's guide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-sonnet-5-5)
<!-- end lines -->

## Handing Opus 5.6 a big job

From Anthropic's [guide to Opus 5.6](https://claude.dev/blog/getting-the-most-out-of-opus-5-6):

- **Give it the whole problem and a way to score it**, such as a number to beat or a file it must match. Leave the steps open.
- **Attach the sketch, screenshot or marked-up page.** For a change, say "leave anything I didn't mark as it is".
- **With several sources, add "tell me what doesn't match up".** It finds clashes, and you can see it read them.
- **Say how much checking you want.** For something people will see: "Treat your first version as a draft. Have a fresh helper critique it, then fix it. Two rounds at most." For a small fix: "Check it once and stop."
- **Give it a time**, such as "aim for about 60 minutes". Some long jobs stopped early with this, so look at what's left.
- **Plan on one follow-up.** List the changes you want one by one.

## Using more than one

- Keep the main chat on Opus and give simple bulk work to Haiku helpers.
- A second Claude doesn't give a smarter answer to the same question. It helps when the work splits into separate parts, or when you want a reviewer who didn't do the work.
- Before changing the model on something that runs every week, run both on three past examples and compare.
