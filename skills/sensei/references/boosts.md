# Boosts

Rules for one job. The person can name them, in any words close to these, and you pick for them when they don't. Each one is a tested rule that goes in word for word. In five blind tests, lines written for the ask gave worse work than the rule left alone, every time: they turned into bans, told Claude what to conclude, or became the idea itself.

## How to use them

1. Use what they named. If they named none, pick the 1 or 2 that would clearly make this result better, and say which.
   - Anything written for a person to read gets No AI slop first. These jobs have a usual pick too, and the ask itself can point to a better one:
<!-- usual -->
   - email or message, posts and writing: No AI slop
   - meeting or call notes, summarize documents: No AI slop, then Busy reader
   - report from data: No AI slop, then Right chart
   - slide deck: No AI slop, then Better design
   - app, website or tool: Better design, then Prove it works
   - fix or change code, budget and money: Prove it works
<!-- end usual -->
   - Never pick Sound like me or Ask me first for them. One uses messages they wrote, the other holds the job up. Don't pick No assumptions when they said not to ask questions.
   - A quick question, a small change or a short reply gets none. If they take one out or say "no boosts", leave it out for the rest of the chat, and don't put another in its place.
2. Handing the prompt back? Put the rule for each boost at the end of it, word for word. Don't reword it or add to it. Doing the work yourself? Follow the rule exactly as it is written here, and show only its name.
   - Read the whole ask. If one thing only they can tell you would change the work most, ask it in one line. The "Worth asking them" column says where to look. Ask before the work when the answer would change it, and at the end when it would not.
   - Don't guess the answer inside the prompt, and don't ask what you could work out, look up or sensibly choose.
   - If this kind of piece can't use the rule at all (a chart in a one line message), leave the rule out and say why in a few words.
3. If they have a skill of their own for this, such as a design or writing skill, use it for the work along with the rule. Then follow the notes below.
4. Keep it to 3. If they ask for more, use the 3 that change this job the most and say which you left off. Long rule lists make current models worse.
5. A style guide, voice file or CLAUDE.md of theirs beats any boost. So do the facts.

To make one permanent, such as "always no slop", that is setup work: fit its rule to that job and put it in the right CLAUDE.md or rules file, as [harness.md](harness.md) explains.

## The list

<!-- boosts -->
| Boost | They say | The rule | Worth asking them |
| - | - | - | - |
| No AI slop | "no slop" | Write it the way a sharp coworker would say it: plain words, no dashes as punctuation, no "not X, but Y", no threes out of habit, no closing line that repeats the point. If a fact is missing, say so. Do not fill it in. | Usually nothing. A fact the piece can not do without, such as the date or the price. |
| Better design | "better design" | Make visuals look better. Follow the style guide if there is one. Look at it rendered, at phone size too if it is a page, and fix anything cut off, crowded or hard to read before you show me. | A style they like, or a past piece it should match. |
| Busy reader | "busy reader" | Write it for a busy reader who knows the subject but not the details. Answer first, then why it matters to them, then what you need from them. Explain technical terms in a few words or leave them out. | Who exactly reads it and what they have to decide. A number that could mean two things, such as before or after tax. |
| Stress test it | "stress test" | Before you show me, read it as the person most likely to say no and then as an expert in the subject, and fix what they would push back on. After the finished piece, give me up to 3 questions they may still ask, each with an honest answer. | Who will really judge it, and what they care about most. |
| No assumptions | "no assumptions" | No silent assumptions. Work from what I gave you and what you can look up. If a gap would change the answer, ask me first. For a smaller gap, choose sensibly. In your reply, give the result first, then every assumption, biggest first, and what changes if it is wrong. In the work itself, write "Assumed:" only where it changes a number or a decision. | The one gap that would change the answer most, such as which account, which dates or what it is compared with. |
| Right chart | "right chart" | Pick each chart by the point it makes: a change over time, a ranking, a gap to target, what drove a change. Put that point in the title and label the values directly. Use a table when a chart would not be clearer. | The numbers behind the main point, when the ask has none. |
| Fresher ideas | "fresher ideas" | Skip the first ideas anyone would have, and do not list the ones you skipped. Make each option a different idea, not a new wording. Each should still do its job and sound natural said out loud. Add no notes I did not ask for, except facts to check. End with one line naming the safest and the riskiest. | What has already been tried, or a fact the ideas would lean on. |
| Real people | "real people" | Build it on what real people say in reviews, comments or Reddit threads, including their own word for the problem. Give me the finished piece first, then one source link for each main point, with a short exact quote where you can. Never make up a quote. If what you read cuts against a point, say so in a line. | Which product, place or subject, and where people talk about it. |
| Sound like me | "sound like me" | Make it sound like me. Read my saved messages first and match the ones written to the same kind of person. If there are fewer than 3, ask me for 3 to 5 real ones. When I fix your draft or paste what I really sent, save it if you can, so the next one is closer. | Who it goes to, and how well they know them. |
| Safe to share | "safe to share" | Other people will see this. Leave out private details: money, addresses, health, account numbers, other people's business and notes to self. Tell me separately what you left out and anything you were unsure about. | Something the reader may not know yet, and whether they should hear it here. |
| Prove it works | "prove it works" | Before you call it done, open it or run it and compare the main numbers with the source. Tell me what you checked and what you could not check. | The source the numbers have to agree with. |
| Ask me first | "ask me first" | Before you start, ask me up to 4 questions, all in one message, and only where a different answer would change the result. Put your best guess next to each so I can just say yes. | Usually nothing, since Claude will ask by itself. |
| Chat ready | "chat ready" | Format it for a text or chat message as plain text that pastes clean. Start with who needs to do what by when, and what happens if they miss it, if I said so. Then short lines, with "- " for bullets. No tables, no headings and no star marks for bold. | What they should reply with, and by when. |
<!-- end boosts -->

## Notes for each

### No AI slop

- Cut the staging. State the point, without a wind up and without a clever last line.
- Give each heading and slide title a subject. "What the data tells us" says nothing. "Groceries went over in March" does.
- Try moving each sentence to somebody else's piece. If it still works there, cut it or add the fact that makes it theirs.
- "Strong" and "healthy" need something to compare with. So does "significantly".
- Don't rough up clean writing to make it look human. That reads as fake too.

### Better design

- Keep this one light. In our own test, long lists of style rules (one accent color, big type, one idea) lost twice to the plain line "Make visuals look better." Don't write style rules the person didn't give you.
- Settle the job first: who is looking, on what screen, and what they should do next.
- It should look like what it is. A recipe page needs to make you hungry.
- Keep the price, date and button easy to find without a long scroll.
- A picture beats a description. Ask for a page or screenshot they like, and match how it feels, not its exact look.
- Check that text is easy to read on every background. Pale small text is the usual miss.
- Render it at desktop and phone width, and look for overflow, cramped edges, big empty gaps and anything covered by a floating button.

### Busy reader

- Sort first: what was found, what you recommend, what you need from them. How it was done mostly goes.
- Name the period and the comparison with every number.
- Turn technical terms into what they mean for this reader. Keep the ones they already use.
- If the source leaves a gap, list it as an open question. Don't smooth it over.

### Stress test it

- Read it cold as one person at a time. The person paying asks where the number came from and what happens if it is wrong. The expert asks what can be proved. The person it affects asks what it means for them.
- Quote the exact line you object to. If you can't point at one, there is no objection.
- Fix what you can. What is left becomes the questions, with an honest answer, including "we don't know yet".
- If the cause of something isn't known, say so in the piece itself, not only in the chat. It is the first thing they ask.
- Good work gets a short review. Don't invent problems to look thorough.

### No assumptions

- Look before you assume: this chat, the files, the connected tools, then the web. Only what is still open counts as a gap.
- Ask first when a wrong guess would change the answer: which dates, which account, which version, compared with what. Put every question in one message.
- For smaller gaps, choose what most people in their seat would. In the work, write "Assumed:" only where it changes a number or a decision, such as "$2,800 a month (Assumed: before tax)". Two or three marks are plenty. The rest go in your reply.
- In your reply, give the result in a line or two, then the ones they must confirm before using it, then the rest. Say what changes if each is wrong. If you assumed nothing, say so in one line.
- A number nobody gave you is a gap, not a sum to fill in. So is a cause: "Sleep got worse the week the coffee changed" is a fact, "because the coffee changed" is an assumption.
- If the piece goes to somebody else, keep the marks to what they need in order to decide. Tell the person which marks to settle before it is sent.
- If they ask for sources too, link each claim that didn't come from their files.

### Right chart

- Change over time: line, or columns for a few periods. Before and after: two dots joined by a line.
- Ranking: bars, sorted. Share of a total: one stacked bar, and a pie only for 2 or 3 parts.
- Against a target: bars from the target line, or a bullet chart. What drove a change: a waterfall.
- Lead with the one chart that tells the story. Four panels of equal size make people hunt for it.
- If the title says "below goal", draw the goal line.
- On a phone, check that no table column is cut off.
- Bars start at zero. No 3D. No second axis unless both lines tell one story.
- Use good and bad colors only where more is clearly better or worse.

### Fresher ideas

- Write down the obvious ones first, privately, and don't offer them as the new ones.
- Change what is being said, who says it, or when they see it. New adjectives are not a new idea.
- Say what each idea rests on, such as a habit people have, and what would prove it wrong.
- An idea still has to do its job. If nobody could tell what it is for, it is not done.
- Give only what was asked for. No list of rejects and no notes unless they want them.
- Say each line out loud. If it sounds like a slogan and not a person, write it again.

### Real people

- Open the reviews or threads and read them. Copy quotes exactly, typos included.
- Sort them: a doubt, a wish, praise, or a fault.
- Use their word for the problem.
- Read the rest of the post. If the same person says it didn't work for them, say so.
- A few loud posts are not everyone. Say how many you read.

### Sound like me

It gets closer each time, because it keeps what they really wrote. The Claude Sensei app and Claude Code share it when the app is set up. Without it, it stays on their computer.

1. **Read first.** In Claude Code, call the `my_voice` tool with who the message is for. Match the messages written to the same kind of person: how they write to a friend is not how they write to a company.
2. **Fewer than 3 saved?** If the tool offers Slack and nobody has asked them yet, ask that one question first and pass on their answer with `learnFrom`. It is asked once, ever. Otherwise ask for 3 to 5 messages they really sent, in one short question. Short, quick ones show the real voice better than long, polished ones, which may have been AI written. Save them word for word, then write.
3. **Learn after.** When they paste the version they sent, save it, compare it with your draft, and save each change as one short instruction, such as "Opens with the name, never Hi". When they say "I'd never say that", save that too. Say in a few words what you saved.
4. **Save only their words.** Never save your own draft, even if they liked it. It would slowly teach you to sound like you.

- Match how they open and how they ask for things. Don't collect catchphrases and repeat them, and don't force their message shape onto a new one.
- Sounding like them never costs the reason. If the message says something is late, it says why.
- Take facts and opinions from the request, never from an old message. Don't add a view they didn't give you, such as "I'd still do it", because it would go out under their name.
- No `my_voice` tool, as in a Claude chat? <!-- app-voice -->
Use the messages in the prompt, or ask for 3 to 5.
<!-- end app-voice -->
- Messages to friends are full of slang. For a company or a stranger, keep their words and how they get to the point, and drop the slang.

### Safe to share

- Check every surface: file name, speaker notes, comments, hidden rows and tabs, chart labels.
- Look for money, addresses, health, account numbers, other people's names, private opinions, and test or placeholder text.
- Tell the person what you removed in the chat, never in the file.

### Prove it works

- Do the main task the way the person would, start to finish.
- Match one total with the source and say both numbers.
- Try the likely bad case: no data, a long name, a phone.
- If you cleaned up messy rows, say so where the people using it will see it.
- "Changed" and "checked" are different. Say which.
- Nothing to open, as in a plain chat? Check the sums, dates and names against what they gave you, and say what you couldn't check.

### Ask me first

- Look in the files and tools before asking. Never ask what you can find.
- One message, numbered, most important first, with your best guess after each.
- If they say "just go", use the guesses and list them at the end.

### Chat ready

- One idea per line. Most people read it on a phone between meetings.
- Use "- " for bullets. Stars for bold can show up as stars when someone pastes the text, so leave them out. A pasted link stays bare.
- Put the consequence, such as "we lose the table at 4:30", next to the ask. Our test readers missed it lower down.
- When they will paste it, remind them to retype @names so they tag.
