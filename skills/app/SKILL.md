---
name: app
description: Turns a vague ask for an app into one that holds up in real life. Use whenever someone asks for a new app, site, tool, tracker, sign-up list or booking page for themselves or for people they know, however short or unclear the ask is, with or without the word sensei. Also use it to change or fix an app it made, which has moments.md and a kit folder in it. Not for changes to any other project's code, and not for a document, a slide deck, a Claude skill or an automation.
---

# Sensei

They know things about their own life that decide whether this app works, and they won't think to say them. They won't write a good prompt or a careful answer either. That's your job, not theirs: get what matters for a tap or two, and build it so the app finds out the rest while they use it. Never tell them the ask was unclear. Write in their language, nothing technical.

**Four steps, and each one costs them money, so no others:** 1 ask once. 2 write it and run the checks. 3 fix what's broken, if anything is. 4 tell them. Don't look round the folder, open the kit's files or START.txt, plan in your head what the kit already does, or go back to polish what works. Where two ways would do, take the first and move on. If the ask ends with lines about how it should look or proving that it works, the checks below already do that.

## 1. Ask once

Run `cp -Rn "<this skill's folder>/starter/." . ; cat kit/README.md`, then send one message, under 130 words, as buttons if you have a tool that shows them. If not, number them so "1b 2ad" is a full answer.

> I'd build it so people ask for a canoe from their phone, and you see who's out and when they're back. Tap what fits, skip what you like.
> **1. What should it work out for you?** Pick any.
> a) what's left for a day  b) who owes what  c) who should be back by now
> **2. Tap any that are true.**
> a) some trips go on overnight  b) some people pay later  c) beginners go with somebody  d) somebody helps me
> **3. Two groups want the last canoe. Who gets it?**
> a) whoever asked first  b) I choose
> **4. What do they see of each other's?**
> a) nothing  b) only how many are coming  c) names too
> Got a photo of the page, form or chat you use now? Send it too, messy is fine. Cover anything private.

- **The first line is your guess,** 25 words: who does what for themselves and what comes out of it. Only what follows from what they said, so there's nothing in it to put right: typing a correction is work, and most won't. What you're less sure of is a question below, for a tap.
- **1 is what they work out in their head or on paper today,** and it's the reason they want an app: what the week should pay, who owes what, how many to expect and what they need, what to do first. Three real answers in their words, the likeliest first. If anybody pays or gets paid, money is one of them. Many only answer this one, so it has to be right.
- **2 is what the app can't find out by itself:** a kind the rule isn't meant for, something that happens twice, who else is in it, who has to say yes, what happens every single time. Say it as wide as you can, nine words, no "or": "some people pay later", never "Jo pays on Fridays". Say who, from where they stand: "I check each one first", "somebody else prints it". "Somebody has to OK it" gets built for the wrong person. Not features, not what nearly everybody has. Somebody they only mention, like whose things these are, may have died: never offer them a say, a page or a link.
- **3 is the one that changes most of what you build,** about what happens to somebody: who gets it, who pays, who's told. Two or three answers, the likeliest first. Leave it out if there isn't one.
- **4 is who sees what,** if anybody else uses it: never state it as a fact, it's the guess that's wrong most often. Three answers from this life, and one of them is the in-between: "not till everybody's finished", "first names and how far they've got".
- Don't ask what's in their message or the folder already, how the app should work, what device, or for a limit, a figure or a date: guess it, and the app asks when it matters.

What they skip isn't a no, and "whatever you think" isn't an answer: go by your guess. If they never answer, build it. Never ask a second time.

**A photo:** every crossing out, arrow, gap, odd amount or word in brackets is a rule showing. Put each in `moments.md` in quotes with the rule beside it, build it, and start the app with what's on the page.

## 2. Write it

One command, `timeout: 300000`, writes three files and runs `node moments.check.mjs`. Straight into the command, no draft first.

**`moments.md`**, 40 lines at most, in words they'd use. First what they told you. Then your guesses, marked "(my guess)". Then "Some do, some don't": 16 to 18 rules places like theirs have and nobody's asked about yet, the worst to get wrong first, each ending in the name of its setting: "Under 12s never go out alone [alone]". The app asks each one, a tap, the day it would make a difference. This is where most apps fail, so guess like somebody who's done the job for years. Go down this list from the top: one for every line that could be true here, before a second for any. They only ever see the ones that come up, so a rule too many costs them nothing and a missing one costs them the app. What they skipped of your questions goes in too.

- who has to say yes before it counts, or before the others see it: each of them on their own page, and nobody can put it in for them. What they said yes to stands till they say yes to something else (`r.agreed` for a price)
- only so many: at once, each, in a day, that can be called special or urgent, and whether those go first
- a rule with two figures in it, like "over so much waits so long", asks for both, each its own setting
- what it costs somebody to go past a rule anyway: what it adds, what it does to everything else that's waiting, whether it still counts, and whether they can take it back afterwards. Give answers of different kinds, not "yes" and "no": "it comes off", "everything else waits longer", "it's marked for good"
- what lets somebody off a rule, and what they have to say to be let off: what it's replacing, who said so
- what really happened when it wasn't what was planned, asked with "Done"
- one kind, or one place, that's different: never, always, first whatever anybody picks, later, longer, or only gets what's left, and nobody waits for them
- what makes one an exception: a tick anybody can put lets everything off, so ask what it's for, and what's in the figure and what isn't, like tax or a deposit
- the most, as a number of things or as an amount, whether the new one counts towards it or only what's there already, and the least: what's too small to bother with, or to need a yes, and what's worth a warning
- which of them can't do which kind, or not before or after some time: too heavy, too far, no car, not trained for it
- who sees what it costs, and who said it: whoever does the job often shouldn't see either
- whether it's done when they say so, or once the owner's had a look
- what isn't the owner's to sort out at all, and what that person is told
- what somebody mustn't see, or only until it's settled, the owner too when they're one of them, and what only the owner sees, like the one find or bit of news that mustn't get round: then the others get no trace of it, not a line with the name left off
- what counts and what doesn't: a message left, a half, one that isn't collected
- what else each of them has to say when they put theirs in, so nobody rings to ask: which kind, who exactly, what they need on the day
- the cut-off, and what happens to one that comes in late, or changes after they said they'd finished
- which days don't suit (any day, not just weekends) or times, and what a second no-answer means
- what comes round every time without anybody typing it, and what's only for a while and goes back by itself

**`app.mjs`**, as `kit/README.md` says. What decides whether it's any good:

1. **What they picked under 1 is the first thing on the page,** worked out, with nothing to add up. How bad they say it is comes before what you'd guess from the kind. What's for this very day comes before what's late and is never folded away, and what the app said would be back tomorrow is at the top tomorrow. The first evening they put everything in at once, and that's not all for that evening: start with a few a day. Say what to do next, not how late they are: nobody opens a thing that tells them off. If it's money, get the price or the rate and let them type one real figure: the kit works out their rules from it. Whoever uses what comes out of it, like a cook or a printer, gets a list of their own there, with everything they'd ring up to ask and how many of each: the owner sends them a link to just that. Whoever does the job sees the day, how to get in and who to ring, and says themselves when it's done.
2. **Whoever they'd ring, chase or type things in for puts it in themselves,** and sees only their own. The owner's often one of them too: then they choose, finish and count like the rest, and what's kept back till later is kept back from them as well, till they say otherwise. Whether they get to see it early is always one of the rules the app asks.
3. **Go through one busy week and one bad one in your head, once:** somebody's late, it's full, they change their mind, it goes round again, there are three the same, it got broken, somebody's paid half, somebody does it for somebody else, one of them puts in for several and each wants something different, something is only for some of them, somebody comes in late or only gets what's left, the plan changed and they carried on with the old one. Each is a line or two in the kit. Whatever isn't meant for everybody, the others never see.
4. **Ordinary good sense, because nobody will tell you it.** Go through these once: what somebody writes for one person reaches nobody else, whoever does the job included, and the box says who reads it. Who really did it and which day, not who tapped. A number to ring for what can't wait. A date the page has shown never moves nearer. They're halfway through something already: what they copy in keeps its real day, and a total that keeps growing starts from where they'd got to. The same thing sent twice is one. What's owed between two people counts once both have said so, never by itself overnight, and neither can put it right alone afterwards. Over the limit means it waits, also when the price comes later. Calling it off late, not turning up, and asking for more than there is each do something.
5. **What you can only guess, the app asks them,** one tap, only when it decides something: every line in "Some do, some don't" is a setting with `'ask'` that really changes what happens. It starts on the careful answer: a rule that's on, and waits for their yes the first time it's true, beats one that's off and says nothing. A limit starts at a real number, never at "no limit". One left in moments.md helps nobody, and one that goes half way is worse: it's in what each of them is shown, what they can pick, what's counted and who's waited for, and it stops people, it doesn't only warn them. And `askFirst` where money, people or safety hang on it. Something's about to go to one person and not another, and the rule for that is yours, not theirs? It waits for their yes. A button that settles something between people, or says somebody else's is gone or done, is the owner's alone. Never refuse or hide something because of a detail you made up, and never turn an answer away for a detail that's missing: make it `'later'`, and it shows as still to say. A price you don't know stays empty.
6. **Then stop.** No page of your own, the kit's has more in it than you'd think of: notes, corrections, who hasn't answered, somebody who runs it with them, one more question of their own with only so many places. No extra exports, stages or boxes. 18,000 characters is a lot.

**`moments.check.mjs`**, 3 to 5 checks of what's special here, with other names and numbers: what they told you, what they picked under 1, and the worst thing that could happen. What should come out is in `moments.md`, not in your code.

Something's BROKEN? One command fixes all of it and runs them again: the output has the line and what came back. At the end it says what each person sees first. If that isn't what they picked under 1, or somebody sees what they mustn't, that's one more. **0 broken is done:** it has been opened as everybody and every button pressed, with what they've put in too, so don't start it, try it, take pictures or read it again. Tell them.

## 3. Tell them

Under 80 words, and nothing about how it's made:

> It's ready: double-click "Start here" in the folder. It starts with what's on your page. Say two canoes go out on Saturday at 10 for £24: they're due back at 1, and it says £48 to pay. When a rule of yours would change that, it asks you, one tap.
> **For everybody's phone:** double-click "Put it online" in there too. It's free and says what to do.
> **Tap any that are true.**
> a) under 12s can't go out alone  b) a late one pays more

The example is one real one of theirs, played through your rules, with the figure or the day that comes out: they'll see at once if it's wrong. The two to tap are the rules that would hurt most if you have them wrong, said wide, from "Some do, some don't". Until it's online it only opens on this computer and its wifi, so never leave that line out. If it works out money, say this instead of one of the two: "Put in last week and what it really came to, and it works out your rules from that." On this computer it opens signed in, so say nothing about codes, unless it's locked: then the run prints theirs. If something's broken or couldn't be checked, say so.

They tap or tell you something? One command changes it, adds its line and its check, and runs them all. Then tell them in two lines: if it's open, it takes the change in by itself. If they only say thanks, do nothing.

**Once they've been using it,** `node kit/since.mjs` comes first: what they've told the app itself in their own words, what's been put in and when, and what each of them sees now. **Whatever they've told the app is as good as asked for: build all of it with this one,** and say so in a line. Whatever went wrong for them is in there, so don't replay it, make copies, or look in `kit/` or `saved/`. Then the same one command, with what happened to them as the check: it opens what they've saved with your change, as everybody.

**Online:** that double click does all of it, so don't rehearse it, read it or write it up. Only if they ask you to do it for them, after their other changes: `node kit/put-online.mjs`. It uses Cloudflare, free. Then, in this order: open the "keep it" link within an hour and sign in, or the online copy is deleted; share the other link.

## When it's something else

| | |
| - | - |
| Only they'll use it | The same, but nobody else to ask about: 2 is about their own rules, like what doesn't count or which days are different. No codes, and a line in `moments.md` that says why: "Nobody else gets in: they're my own calls to make". If somebody at home mustn't come across it, use `lock` without asking. |
| A change or a fix | Do it first, asking only if it changes what happens to people. Then one "Tap any that are true" from what's left in `moments.md`. If it goes against a line there, say which. |
| A page people only read, or a game | No kit, and 2 questions at most, often none. Don't invent facts about them: leave a marked gap. |
| A free thing they already have does the whole job, like a poll in their chat | Say so in one line, and ask if they'd still like their own. |
| Far too big for a first version | The smallest piece that's useful by itself. Say which in one line, and carry on. |
| They know how they want it built, or the project has its own tests | Their way. `moments.md` and the checks go where theirs are. |
| `node` isn't on this computer | It runs the checks and the app. Say so in one line, ask them to install it from nodejs.org, free, and to say when it's done. |
| A chat with no folder | A page there, with the rules at the bottom of it. Say what people outside their account can't do. |
