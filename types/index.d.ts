/** A line Claude Sensei put in a prompt: a boost's, by its id, or what the model needs, as 'model'. */
export type Add = { id: string; text: string }

/** Which boosts went on by themselves for this draft, by id, which ones the person took out, and which were sent in this chat already. */
export type Autos = { ids: string[]; off: string[]; said: string[] }

/** A question only the person can answer, with a few answers to tap. `label` starts its line in the prompt. */
export type Ask = { label: string; question: string; options: string[] }

/** The pane's tabs. */
export type Tab = 'boosts' | 'jobs' | 'model' | 'me' | 'voice'

/** An app or skill the person already has. `link` opens an app. `isOld` when they no longer keep it up. */
export type Shelf = { name: string; kind: 'app' | 'skill'; what: string; link?: string; isOld?: boolean }

export type Rewrite = {
  state: 'idle' | 'working' | 'done'
  /** What the person had typed, for Undo. */
  before: string
  after: string
  note: string
  /** Whether the rewrite is in the prompt box, or waiting in the pane. */
  isPlaced: boolean
  /** The draft was clear already, so nothing changed. */
  isSame: boolean
  /** What Claude took it to be about, so a misread shows at once. */
  about: string
  job: string
  /** Boosts that would help, by id. */
  boosts: string[]
  /** What they already have for this job, two at most. */
  have?: Shelf[]
  /** Our lines in `after`, and the ones that were in `before`. */
  adds: Add[]
  addsBefore: Add[]
  /** What the person had before this rewrite, with any changes they made by hand: where Undo goes. Writing it again for another model keeps it. */
  own: string
  ownAdds: Add[]
  /** While it is being written again: the prompt they had, for Stop. */
  was?: Rewrite
  /** The rewrite before this one, when they changed it by hand in between: Undo steps back to it. */
  prev?: Rewrite
}

/** What the person said about themselves, in the app or the pane: what they use Claude for, how they like things explained, a few words of their own, and the jobs they do most. */
export type Me = { uses: string[]; likes: string[]; about: string[]; used: { id: string; n: number }[] }

/** How the person writes: messages they really sent and what they corrected. Newest first. */
export type Voice = {
  /** `from` is where Claude Sensei found it, such as Slack. Without it, the person saved it themselves. */
  messages: { to: string; text: string; from?: string }[]
  notes: string[]
  /** Stand-ins for messages they removed, so those are not learned again. */
  gone?: string[]
  /** Whether the person let the app learn from Slack, asked once, and when it last looked. */
  learn?: { isOn: boolean; askedAt: number; at?: number }
}

/** One Claude model: what it suits, what it costs and what a prompt for it needs. */
export type Model = {
  id: string
  name: string
  /** The family: a new version takes the place of the last one in its line. */
  line: string
  /** 1 is the smallest, 3 the usual choice, 4 for the longest and hardest jobs. */
  tier: number
  isCurrent: boolean
  addedAt?: string
  price: { in: number; out: number; longIn?: number; longOut?: number }
  effort: string
  goodFor: string
  guide: string
  /** How to word a prompt for it, told to the model that does the rewriting. */
  rewrite: string
  /** Lines that go in the prompt for these jobs. */
  lines: { for: string[]; text: string; isLong?: boolean }[]
  tips: string[]
}
export type ModelBook = { checkedAt: string; models: Model[] }

declare module 'claude-code' {
  interface PluginState {
    'sensei': {
      draft: string
      /** Our lines in the prompt box, so each can come out again whatever it says. */
      adds: Add[]
      /** Boosts that went on by themselves for this draft, the ones the person took out of it, and the ones already sent in this chat. */
      autos: Autos
      /** Boosts Claude is writing a line for right now. */
      fitting: string[]
      /** What came of the last boost. */
      boostNote: string
      turns: number
      isHidden: boolean
      rewrite: Rewrite
      /** Questions still open, the one on screen first. */
      asks: Ask[]
      /** What is typed for it, and whether the field for that is open. */
      answer: string
      isTyping: boolean
      tab: Tab
      /** A copy of the saved voice, for drawing. The store holds the real one. */
      voice: Voice
      /** A copy of what they said about themselves. It picks the starters in the bar. */
      me: Me
      /** Whether to offer to learn from what was really sent: asked once, after the draft is written. */
      teach: 'no' | 'waiting' | 'ask'
      /** The models and what each one needs. */
      book: ModelBook
      /** The model picked in the pane; empty for the one this chat runs on. */
      pick: string
      /** The model this chat runs on, as the engine names it. */
      chatModel: string
    }
  }
}
