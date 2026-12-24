// Made by app/build.mjs from models/models.json. The app's shared data has the newest list; this copy is for when it can't be reached.
export const MODELS = {
  "checkedAt": "2026-12-23",
  "models": [
    {
      "id": "claude-fable-5-2",
      "name": "Fable 5.2",
      "line": "fable",
      "tier": 4,
      "isCurrent": true,
      "price": {
        "in": 8,
        "out": 40
      },
      "effort": "high",
      "goodFor": "The longest and hardest jobs, such as research carried through to a finished deck, or a build that runs for hours.",
      "guide": "https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2",
      "rewrite": "It treats the word never as absolute and can stop for approvals nobody needs, so name the exact step that needs a yes and write \"ask me before\" instead of \"never\". Keep style rules few: it follows them so closely that the writing turns choppy.",
      "lines": [
        {
          "for": [
            "app",
            "deck",
            "report",
            "research",
            "review",
            "other"
          ],
          "text": "Finish every part before you stop. If you hit an ordinary problem, work through it. Ask me only before something risky or hard to undo."
        },
        {
          "for": [
            "report",
            "research",
            "review"
          ],
          "isLong": true,
          "text": "Write the final answer for someone who has not seen your work: main points first, plain words, no terms you made up along the way."
        }
      ],
      "tips": [
        "It can stop with work left on long jobs. Ask it to finish every part.",
        "Be exact when you approve something: \"Yes, update the March tab\" works better than \"go\".",
        "Ask for a final report that makes sense to someone who did not watch it work."
      ]
    },
    {
      "id": "claude-opus-5-6",
      "name": "Opus 5.6",
      "line": "opus",
      "tier": 3,
      "isCurrent": true,
      "price": {
        "in": 4,
        "out": 20
      },
      "effort": "medium",
      "goodFor": "Most real work: decks, analysis, plans, and building apps or tools.",
      "guide": "https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-6",
      "rewrite": "It works best from a clear goal and a way to judge the result, with the steps left open. Leave out rules about writing very short: it is already concise.",
      "lines": [
        {
          "for": [
            "app",
            "deck"
          ],
          "text": "Make visuals look better."
        },
        {
          "for": [
            "research",
            "summary"
          ],
          "text": "Search narrowly first and go wider only if that misses. I will only see your final answer, so put everything that matters in it."
        }
      ],
      "tips": [
        "It keeps designs simple. Ask for better visuals on decks and dashboards. That takes noticeably longer.",
        "If an audit or review comes back too thin, ask for every issue it found, not only the main ones. It costs more, so do not add it every time.",
        "Asking how long something takes? Say if people will do the work. Otherwise Claude estimates as if it were doing it."
      ]
    },
    {
      "id": "claude-sonnet-5-6",
      "name": "Sonnet 5.6",
      "line": "sonnet",
      "tier": 2,
      "isCurrent": true,
      "price": {
        "in": 2,
        "out": 10
      },
      "effort": "medium",
      "goodFor": "Clear jobs with set limits: emails, notes, writing from an idea you already have, small fixes, a report in a fixed format.",
      "guide": "https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-sonnet-5-6",
      "rewrite": "It follows formatting instructions very closely, so ask only for formatting the draft calls for. It can change or send things nobody asked for, so be clear about what it may touch.",
      "lines": [
        {
          "for": [
            "app",
            "code",
            "money"
          ],
          "text": "Find the best way to do this. If you want to change or send anything outside it, suggest it to me first."
        },
        {
          "for": [
            "app",
            "code",
            "money",
            "report",
            "review"
          ],
          "isLong": true,
          "text": "When you finish, tell me every change you made and anything that failed, that you assumed or that you did not check."
        },
        {
          "for": [
            "research"
          ],
          "text": "Run a few searches at a time, and write up each part once it has a good source."
        }
      ],
      "tips": [
        "It can leave details out of its report. Ask what it changed, assumed and did not check.",
        "It can change things nobody asked for. Say what it may touch.",
        "It follows format rules to the letter, so ask only for the format you want."
      ]
    },
    {
      "id": "claude-haiku-5-5",
      "name": "Haiku 5.5",
      "line": "haiku",
      "tier": 1,
      "isCurrent": true,
      "price": {
        "in": 0.1,
        "out": 0.5,
        "longIn": 0.5,
        "longOut": 2.5
      },
      "effort": "medium",
      "goodFor": "Simple jobs in bulk: naming files, sorting comments, pulling fields out of documents.",
      "guide": "https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-haiku-5-5",
      "rewrite": "It can answer from memory when facts may have changed, and can say it is done without checking. Name what to look up and what a finished result looks like.",
      "lines": [
        {
          "for": [
            "research",
            "plan",
            "report",
            "email",
            "other"
          ],
          "text": "Today is {today}. Look up anything that may have changed since your training, even if you feel sure."
        },
        {
          "for": [
            "app",
            "code",
            "money",
            "report",
            "other"
          ],
          "text": "Keep going until every item is done, then run a real check and tell me what it showed."
        }
      ],
      "tips": [
        "It can answer from memory. Give it today's date and say what to look up.",
        "It can say it is done without checking. Name the check and ask for the result.",
        "For strict rules or longer jobs, raise the effort to high."
      ]
    },
    {
      "id": "claude-fable-5-1",
      "name": "Fable 5.1",
      "line": "fable",
      "tier": 4,
      "isCurrent": false,
      "price": {
        "in": 10,
        "out": 50
      },
      "effort": "high",
      "goodFor": "Long, hard jobs. Fable 5.2 replaced it.",
      "guide": "https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-1",
      "rewrite": "It can stop to ask permission for work the request already covers, so make clear what is already approved.",
      "lines": [
        {
          "for": [
            "app",
            "deck",
            "report",
            "research",
            "review",
            "other"
          ],
          "text": "Do every step I asked for before you stop. You do not need to check with me on anything I already asked for, unless it can't be undone."
        },
        {
          "for": [
            "summary",
            "research"
          ],
          "text": "Put it in your own words, with quotation marks around anything you copy."
        },
        {
          "for": [
            "email",
            "copy",
            "plan"
          ],
          "text": "Say things directly, without flourishes or metaphors."
        }
      ],
      "tips": [
        "It can describe the next step instead of doing it. Say it should do every step.",
        "It can copy lines from a source without marking them. Ask for quotation marks.",
        "Its writing can run dense. Ask for direct sentences."
      ]
    },
    {
      "id": "claude-opus-5-5",
      "name": "Opus 5.5",
      "line": "opus",
      "tier": 3,
      "isCurrent": false,
      "price": {
        "in": 4,
        "out": 20
      },
      "effort": "medium",
      "goodFor": "The same work as Opus 5.6, which replaced it.",
      "guide": "https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-5",
      "rewrite": "It gets to work quickly on loose requests, so say where the background is. For anything visual, name the styles to avoid: \"do not look generic\" only swaps one default for another.",
      "lines": [
        {
          "for": [
            "app",
            "deck"
          ],
          "text": "Avoid the usual AI look: no cream background, no italic accent words in headlines, no numbered section labels, no pill shaped buttons."
        },
        {
          "for": [
            "report",
            "money",
            "review",
            "recap"
          ],
          "text": "Before you start, look through the files, tabs and threads you can reach for anything this depends on, even if I did not mention it."
        }
      ],
      "tips": [
        "Name the design styles you do not want. \"Avoid a generic look\" is not enough.",
        "On loose requests, tell it to look through your files and threads before it starts.",
        "On long jobs it can stop to report. List what is still open and tell it to carry on."
      ]
    },
    {
      "id": "claude-sonnet-5-5",
      "name": "Sonnet 5.5",
      "line": "sonnet",
      "tier": 2,
      "isCurrent": false,
      "price": {
        "in": 2,
        "out": 10
      },
      "effort": "high",
      "goodFor": "The same work as Sonnet 5.6, which replaced it.",
      "guide": "https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-sonnet-5-5",
      "rewrite": "On an open request it can start building when the person only wants ideas or a plan. If the draft asks for ideas, options or a plan, say that is all they want for now.",
      "lines": [
        {
          "for": [
            "app",
            "code",
            "report"
          ],
          "text": "Keep going until all of it is done. Stop to ask only if you can't go on without me, or before a risky step."
        },
        {
          "for": [
            "research",
            "plan",
            "report",
            "other"
          ],
          "text": "Look up anything that may have changed, such as rules, prices and dates, even if you feel sure."
        }
      ],
      "tips": [
        "If you only want ideas or a plan, say so. It may start building.",
        "It can answer from memory. Ask it to look up rules, prices and dates.",
        "It can stop to check in partway. Tell it to keep going until all of it is done."
      ]
    }
  ]
}
