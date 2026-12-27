import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, RenderSurface } from 'claude-code'

import type { Add, Ask, Autos, Me, ModelBook, Rewrite, Shelf, Tab, Voice } from '../types'
import { MODELS } from './models.js'
import { APP, BOOSTS, LIKES, MAX_BOOSTS, MAX_LIKES, MODELS_PATH, NO_ME, NO_VOICE, SHELF_PATH, SLACK, TASKS, USES, VOICE_NEEDS, addAnswer, addsIn, assess, boostLabel, boostOf, boostsFor, chatText, countJob, detectTask, fitRequest, forgetVoice, general, improvePrompt, isStill, isTelling, jobsFor, learnVoice, likeLines, mePath, mergeVoice, modelFaults, modelOf, onNote, priceNote, readAdds, refreshVoice, sentInSlack, shelfLine, skippedNote, suggestModel, taskOf, tidyMe, tidyShelf, voicePath, voiceText, wantsVoice, withAdds, without } from './core.js'

const PANE = 'sensei'
const IDLE: Rewrite = { state: 'idle', before: '', after: '', note: '', isPlaced: false, isSame: false, about: '', job: '', boosts: [], adds: [], addsBefore: [], own: '', ownAdds: [] }

const draft = atom({ plugin: 'sensei', key: 'draft' } as const, '')
/** Our lines in the box: each boost's, and what the model needs. */
const adds = atom({ plugin: 'sensei', key: 'adds' } as const, [] as Add[])
const NO_AUTOS: Autos = { ids: [], off: [], said: [] }
/** Boosts that went on by themselves, so they can be shown as added and stay out once taken out. */
const autos = atom({ plugin: 'sensei', key: 'autos' } as const, NO_AUTOS)
const fitting = atom({ plugin: 'sensei', key: 'fitting' } as const, [] as string[])
const boostNote = atom({ plugin: 'sensei', key: 'boostNote' } as const, '')
const turns = atom({ plugin: 'sensei', key: 'turns' } as const, 0)
const isHidden = atom({ plugin: 'sensei', key: 'isHidden' } as const, false)
const rewrite = atom({ plugin: 'sensei', key: 'rewrite' } as const, IDLE)
/** Questions only the person can answer, shown one at a time, and what is typed for the one on screen. */
const asks = atom({ plugin: 'sensei', key: 'asks' } as const, [] as Ask[])
const answer = atom({ plugin: 'sensei', key: 'answer' } as const, '')
const isTyping = atom({ plugin: 'sensei', key: 'isTyping' } as const, false)
const tab = atom({ plugin: 'sensei', key: 'tab' } as const, 'boosts' as Tab)
const voice = atom({ plugin: 'sensei', key: 'voice' } as const, NO_VOICE as Voice)
/** What the person said about themselves, in the app or, with no app set, in the pane. It picks the starters, and Improve reads it. */
const me = atom({ plugin: 'sensei', key: 'me' } as const, NO_ME as Me)
const teach = atom({ plugin: 'sensei', key: 'teach' } as const, 'no' as 'no' | 'waiting' | 'ask')

/** The models and what each one needs. Starts with this plugin's copy, then follows the list in your app, which a daily check can keep up to date. */
const book = atom({ plugin: 'sensei', key: 'book' } as const, MODELS as ModelBook)
/** The model picked in the pane. Empty means the one this chat runs on. */
const pick = atom({ plugin: 'sensei', key: 'pick' } as const, '')
const chatModel = atom({ plugin: 'sensei', key: 'chatModel' } as const, '')

const VOICE_TOOL = 'mcp__sensei__my_voice'
const TEACH = 'This is what I really sent. Save it to my voice, then tell me in one line what you will do differently next time.'

/** Sent from the box on this screen. Anything else (a background task, a schedule, another session) must not wipe a draft. */
const TYPED_HERE = new Set<string>(['composer', 'sdk'])

async function openPane($: EngineInterface, to?: Tab) {
  if (to !== undefined) await update($, tab, () => to)
  await $.ui.open({ id: PANE, title: 'Claude Sensei' })
}

/** Notes which model the chat is on. It can change at any time, so this runs whenever a new draft starts. */
async function seeModel($: EngineInterface) {
  const id = await $.session.model().catch(() => '')
  if (id !== (await read($, chatModel))) await update($, chatModel, () => id)
}

/** The model a prompt is written for: the one picked, else the one this chat runs on, else the one that suits the job. `ask` is the person's own words. */
function aim(list: ModelBook, picked: string, chat: string, ask: string, taskId?: string, boosts: string[] = []) {
  const suggested = suggestModel(ask, list.models, taskId, boosts)
  const here = modelOf(chat, list.models)
  return { suggested, here, model: list.models.find(m => m.id === picked) ?? here ?? suggested.model }
}

/** How they like things explained goes in as lines of its own, which are not boosts. */
const isLike = (a: Add) => a.id.startsWith('me-')
const boostsOf = (list: Add[]) => list.filter(a => a.id !== 'model' && !isLike(a)).map(a => a.id)

/** Puts the person's words in the prompt box with our lines at the end. */
async function put($: EngineInterface, ask: string, lines: Add[]): Promise<boolean> {
  const text = withAdds(ask, lines)
  await update($, adds, () => lines)
  if (!(await $.prompt.fill({ text })).isFilled) return false
  await update($, draft, () => text)
  return true
}

/** From this many words on, an ask in the middle of a chat is a job of its own, and boosts may go on by themselves. */
const JOB_FROM = 15

const EDITS = new Set(['Edit', 'Write', 'NotebookEdit'])

/** The first lines of a folder's README or CLAUDE.md: what the project is. */
async function readme($: EngineInterface, dir: string): Promise<string> {
  for (const name of ['README.md', 'CLAUDE.md']) {
    const text = await (async () => $.fs.read(`${dir}/${name}`, { length: 1500 }))().catch(() => '')
    const said = String(text).replace(/^#+ /gm, '').replace(/\s+/g, ' ').trim().slice(0, 600)
    if (said !== '' && !assess(said).hasSecret) return `${name}: ${said}`
  }
  return ''
}

/**
 * What the ask is likely about: the folder they are in, and the chat so far. Without it "the app" could be anything.
 * A message that looks like it holds a password or key is left out, and Claude Code masks any we missed where it can. Older versions lack some of these calls: then the prompt is written with what there is.
 */
async function context($: EngineInterface): Promise<{ place: string; chat: string }> {
  const found = await (async () => $.session.messages({ last: 400 }))().catch(() => [])
  const root = await (async () => $.session.root())().catch(() => '')
  const rows = (Array.isArray(found) ? found : []).map(m => ({
    role: m.role,
    text: m.text,
    files: (m.toolUses ?? []).filter(t => EDITS.has(t.tool)).map(t => String((t.input as { file_path?: unknown } | undefined)?.file_path ?? '')).filter(Boolean),
  }))
  const chat = chatText(rows)
  // In a folder of many projects, the one they last changed a file in says the most.
  const changed = rows.flatMap(r => r.files).filter(f => root !== '' && /^[\\/]/.test(f.slice(root.length)) && f.startsWith(root)).pop()?.slice(root.length + 1).split(/[\\/]/) ?? []
  const dirs = root === '' ? [] : [...(changed.length > 1 ? [`${root}/${changed[0]}`] : []), root]
  const place = (await Promise.all(dirs.map(async d => `Folder: ${d.split(/[\\/]/).pop()}\n${await readme($, d)}`.trim()))).join('\n')
  return { place, chat: chat === '' ? '' : await (async () => $.session.redact(chat))().catch(() => chat) }
}

/** One small call to Claude, on the person's click only. Empty when it did not answer. */
const askClaude = ($: EngineInterface, prompt: string) =>
  $.model.complete({ model: 'sonnet', prompt, effort: 'low', maxTokens: 4000, timeoutMs: 60_000 }).then(r => (r.isAnswered ? r.text.trim() : ''), () => '')

/** Another model. A prompt already improved is written again for it. A rough draft waits for Improve. */
async function changeModel($: EngineInterface, id: string) {
  await update($, pick, () => id)
  const { text } = await $.prompt.read()
  if (text.trim() === '') return
  const r = await read($, rewrite)
  const mine = addsIn(text, await read($, adds))
  const ask = without(text, mine)
  if (r.state === 'done' && r.isPlaced && isStill(without(r.after, r.adds), ask)) {
    await improve($, text, 'box')
    return
  }
  if (!mine.some(a => a.id === 'model')) return
  const { model } = aim(await read($, book), id, await read($, chatModel), ask)
  await put($, ask, [...general(['model'], { ask, model }), ...mine.filter(a => a.id !== 'model')])
}

/** Has Claude write `text` again, knowing the chat and the folder. It goes in the prompt box when it came from there and has not changed since. Gives back what went wrong, or ''. */
async function improve($: EngineInterface, text: string, from: 'box' | 'pane'): Promise<string> {
  const mine = from === 'box' ? addsIn(text, await read($, adds)) : []
  const ask = without(text, mine)
  if (ask.trim() === '') return 'There was nothing to improve.'
  if (assess(ask).hasSecret) return 'That looks like it has a password or key in it, so it was not sent. Delete it and try again.'
  // Boosts still being checked are taken over by this rewrite.
  const wanted = from === 'box' ? await read($, fitting) : []
  if (from === 'box') await update($, fitting, () => [])
  await ready($, '')
  // Written again as it stands, as for another model: Undo still goes back to the person's own words, and Stop to the prompt they had. With a change by hand in between, it is a step of its own.
  const last = await read($, rewrite)
  const isMine = from === 'box' && last.state === 'done' && last.isPlaced
  const isAgain = isMine && without(last.after, last.adds) === ask
  const { was: _, ...prior } = last
  const start = isAgain ? { own: last.own, ownAdds: last.ownAdds, prev: last.prev } : { own: text, ownAdds: mine, ...(isMine ? { prev: last.isSame ? last.prev : prior } : {}) }
  await update($, rewrite, () => ({ ...IDLE, ...start, state: 'working' as const, before: text, addsBefore: mine, ...(isMine ? { was: prior } : {}) }))
  await seeModel($)
  const { model } = aim(await read($, book), await read($, pick), await read($, chatModel), ask)
  // In the middle of a chat, a short ask stays short: the model's own line is for a job of its own.
  const ids = [...new Set([...((await read($, turns)) > 0 ? [] : ['model']), ...boostsOf(mine), ...wanted])]
  const auto = from === 'box' ? await read($, autos) : { ...(await read($, autos)), ids: [], off: [] }
  const had = auto.ids.filter(id => ids.includes(id) || auto.off.includes(id)).length
  const isReply = (await read($, turns)) > 0 && assess(ask).words < JOB_FROM
  const got = await improvePrompt(ask, { model, ids, off: [...auto.off, ...auto.said], had, isReply, ...(await context($)), shelf, me: await read($, me), hasAppSkill: true }, prompt => askClaude($, prompt))
  // Sent, stopped, or started again while we were writing: this rewrite is no longer wanted.
  const now = await read($, rewrite)
  if (now.state !== 'working' || now.before !== text) return ''
  if (!got.isDone) {
    await update($, rewrite, () => now.was ?? IDLE)
    await update($, boostNote, () => got.note)
    return got.note
  }
  await update($, autos, a => ({ ...a, ids: [...new Set([...auto.ids, ...got.auto])], off: auto.off }))
  // Said once at the start of a chat, it holds for the rest of it.
  const about = await read($, me)
  const lines = [...got.adds, ...((await read($, turns)) > 0 && !mine.some(isLike) ? [] : likeLines(about))]
  const after = withAdds(got.isSame ? ask : got.ask, lines)
  const isUntouched = from === 'box' && (await $.prompt.read()).text === text
  const isPlaced = isUntouched && (after === text || (await $.prompt.fill({ text: after })).isFilled)
  if (isPlaced) {
    await update($, draft, () => after)
    await update($, adds, () => lines)
    await update($, asks, () => got.asks)
  }
  await update($, rewrite, () => ({ ...start, state: 'done' as const, before: text, after, note: got.note, isPlaced, isSame: after === text, about: got.about, job: got.job, boosts: got.boosts, have: got.have, adds: lines, addsBefore: mine }))
  // The app counts its own. With no app, the jobs they do most move to the front from here.
  // A count that can't be saved must not cost them the prompt.
  if (APP === '' && !isAgain) await saveMe($, m => countJob(m, got.job)).catch(() => {})
  if (!isPlaced && from === 'box') await openPane($)
  return ''
}

/** Clears what the last boost or rewrite had to say. */
async function ready($: EngineInterface, note: string) {
  await update($, boostNote, () => note)
  await update($, asks, () => [])
  await update($, answer, () => '')
  await update($, isTyping, () => false)
}

/** The prompt has gone: forget the rewrite, its Undo and its questions, so the box starts clean for the next one. */
async function sent($: EngineInterface) {
  const text = await read($, draft)
  const went = boostsOf(addsIn(text, await read($, adds)))
  await update($, autos, a => ({ ids: [], off: [], said: [...new Set([...a.said, ...went])] }))
  await update($, draft, () => '')
  await update($, adds, () => [])
  await update($, fitting, () => [])
  await ready($, '')
  await update($, teach, () => 'no' as const)
  await update($, pick, () => '')
  // A rewrite made in the pane was never in the box, so it stays there to use.
  await update($, rewrite, r => (r.isPlaced || r.before === text ? IDLE : r))
}

/** Moves on to the next question, with this one's answer in the prompt when there is one. */
async function reply($: EngineInterface, value: string) {
  const [q] = await read($, asks)
  if (q === undefined || assess(value).hasSecret) return
  if (value.trim() !== '') {
    const { text } = await $.prompt.read()
    const mine = addsIn(text, await read($, adds))
    const ask = addAnswer(without(text, mine), q.label, value)
    if (!(await put($, ask, mine))) return
    await update($, rewrite, r => (r.state === 'done' && r.isPlaced ? { ...r, after: withAdds(ask, mine), adds: mine, isSame: false } : r))
  }
  await update($, asks, all => all.slice(1))
  await update($, answer, () => '')
  await update($, isTyping, () => false)
}

/** Switches a boost on or off in the prompt box. Claude reads the ask first, and says so when the boost is no use or something is worth adding. */
async function boost($: EngineInterface, id: string) {
  const { text } = await $.prompt.read()
  const mine = addsIn(text, await read($, adds))
  const ask = without(text, mine)
  if (ask.trim() === '' || assess(ask).hasSecret) return
  const waiting = await read($, fitting)
  if (waiting.includes(id)) {
    await update($, fitting, f => f.filter(x => x !== id))
    return
  }
  await update($, boostNote, () => '')
  if (mine.some(a => a.id === id)) {
    await put($, ask, mine.filter(a => a.id !== id))
    await update($, autos, a => ({ ...a, off: [...new Set([...a.off, id])] }))
    return
  }
  await update($, autos, a => ({ ...a, off: a.off.filter(x => x !== id) }))
  await update($, fitting, f => [...f, id])
  const { model } = aim(await read($, book), await read($, pick), await read($, chatModel), ask)
  const about = { ask, model, taskId: detectTask(ask), me: await read($, me), ...(await context($)) }
  const reply = await askClaude($, fitRequest(ask, id, about))
  // Switched off, sent, or taken over by Improve while Claude was writing.
  if (!(await read($, fitting)).includes(id)) return
  await update($, fitting, f => f.filter(x => x !== id))
  const got = readAdds(reply, [id], about)
  if (got.skipped.length > 0) {
    await update($, boostNote, () => skippedNote(got.skipped))
    return
  }
  const now = (await $.prompt.read()).text
  if (now.trim() === '') return
  const had = addsIn(now, await read($, adds))
  await put($, without(now, had), [...had.filter(a => a.id !== id), ...got.adds])
  await update($, boostNote, () => onNote(id, got))
  if (got.asks.length > 0) await update($, asks, all => (all.length > 0 ? all : got.asks))
}

async function place($: EngineInterface, text: string, surface: RenderSurface, lines: Add[] = []) {
  const put = await $.prompt.fill({ text })
  if (put.isFilled) {
    await update($, draft, () => text)
    await update($, adds, () => lines)
    return
  }
  const { isCopied } = await $.ui.copy({ text, surface })
  $.ui.toast(isCopied ? 'Copied. Paste it into the prompt box.' : 'Could not reach the prompt box. Select the text and copy it.')
}

/** Starts a sentence in the prompt box, but never over a draft: filling the box replaces what is in it, and there would be no way back. */
async function begin($: EngineInterface, text: string, surface: RenderSurface) {
  const had = (await $.prompt.read()).text.trim()
  if (had !== '' && had !== TEACH && !TASKS.some(t => t.opener?.trim() === had)) {
    $.ui.toast('Your prompt box has a draft in it. Send it or clear it first, so it is not lost.')
    return
  }
  await place($, text, surface)
}

const count = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`

const words = (x: unknown): string[] => (Array.isArray(x) ? x : x === undefined ? [] : [x]).map(String)

/** Calls a connected service, under whichever name this session knows it by. */
async function reach($: EngineInterface, names: string[], tool: string, args: Record<string, unknown>): Promise<string[]> {
  for (const name of names) {
    const r = await $.mcp.call(name, tool, args).catch(() => undefined)
    if (r !== undefined && !r.isError) return r.content.map(c => ('text' in c ? String(c.text) : ''))
  }
  throw new Error(`${names[0]} did not answer`)
}
/** The facts in an answer. A shared app puts a notice in front of them, so they are not always the first thing in it. */
function facts<T>(blocks: string[]): T {
  for (const b of blocks) if (b.trimStart().startsWith('{')) return JSON.parse(b) as T
  throw new Error('The app sent no answer')
}
const DOC = /^\s*<untrusted-document-[\w-]+>\n?([\s\S]*?)\n?<\/untrusted-document-[\w-]+>\s*$/
const IN_APP = ['claude-artifacts', 'claude.ai claude-artifacts']
const IN_SLACK = ['Slack', 'claude.ai Slack']
const WEEK = 7 * 864e5

const localVoice = async ($: EngineInterface) => ((await $.store.get('voice')) as Voice | undefined) ?? NO_VOICE

/** One document from the app's data. A long one comes in parts. */
async function inApp<T>($: EngineInterface, path: string): Promise<{ version?: number; data?: T }> {
  if (APP === '') throw new Error('No app is set')
  let body = ''
  let cursor: string | undefined
  let version: number | undefined
  for (let part = 0; part < 10; part++) {
    const blocks = await reach($, IN_APP, 'db_get', { slug: APP, path, ...(cursor === undefined ? {} : { cursor }) })
    const about = facts<{ exists: boolean; version?: number; nextCursor?: string }>(blocks)
    if (!about.exists) return {}
    body += blocks.map(b => DOC.exec(b)?.[1]).find(b => b !== undefined) ?? ''
    version = about.version
    cursor = about.nextCursor
    if (cursor === undefined) break
  }
  return { version, data: JSON.parse(body) as T }
}

const DAY = 864e5
/** Takes the newer model list from the app, at most once a day. One that fails the check is ignored: every word in it can end up in a prompt. */
async function freshModels($: EngineInterface) {
  const at = await $.store.get('modelsAt')
  if (typeof at === 'number' && Date.now() - at < DAY) return
  const found = await inApp<ModelBook>($, MODELS_PATH).catch(() => undefined)
  if (found === undefined) return
  await $.store.set('modelsAt', Date.now())
  const list = found.data
  if (list === undefined || modelFaults(list).length > 0 || list.checkedAt < (await read($, book)).checkedAt) return
  await $.store.set('models', list)
  await update($, book, () => list)
}

/** The apps and skills this person already has. Improve uses what is here and never waits for it. */
let shelf: Shelf[] = []
/** Takes the shelf from the app, at most once a day, or once an hour until the first one arrives. */
async function freshShelf($: EngineInterface) {
  const at = await $.store.get('shelfAt')
  if (APP === '' || (typeof at === 'number' && Date.now() - at < (shelf.length > 0 ? DAY : DAY / 24))) return
  const got = await inApp($, SHELF_PATH).catch(() => undefined)
  await $.store.set('shelfAt', Date.now())
  if (got === undefined) return
  shelf = tidyShelf(got.data)
  await $.store.set('shelf', shelf)
}

/** Takes what the person said about themselves from the app, at most once an hour. Each person can only reach their own. */
async function freshMe($: EngineInterface) {
  const at = await $.store.get('meAt')
  if (APP === '' || (typeof at === 'number' && Date.now() - at < DAY / 24)) return
  await $.store.set('meAt', Date.now())
  const got = await (async () => inApp($, mePath(facts<{ id: string }>(await reach($, IN_APP, 'db_whoami', { slug: APP })).id)))().catch(() => undefined)
  if (got === undefined) return
  const mine = tidyMe(got.data)
  await $.store.set('me', mine)
  await update($, me, () => mine)
}

/** With no app set, what they say about themselves is kept here, on this computer. */
async function saveMe($: EngineInterface, change: (m: Me) => Me) {
  const mine = tidyMe(change(await read($, me)))
  await $.store.set('me', mine)
  await update($, me, () => mine)
}
const flip = (all: string[], id: string) => (all.includes(id) ? all.filter(x => x !== id) : [...all, id])

/** The starters in the window above the prompt: short names, and the ones that suit this person first. */
const STARTERS: Record<string, string> = { email: 'Email', plan: 'Trip or project', research: 'Research', learn: 'Learn something', copy: 'Post or writing', money: 'Budget', app: 'App or site', code: 'Fix code', deck: 'Slides', report: 'Report', summary: 'Summary', review: 'Check my work', recap: 'Meeting notes' }

/** The voice in the Claude Sensei app, where the person has it. Each person can only reach their own. */
async function appVoice($: EngineInterface): Promise<{ path: string; version?: number; voice: Voice } | undefined> {
  if (APP === '') return undefined
  try {
    const who = await reach($, IN_APP, 'db_whoami', { slug: APP })
    const path = voicePath(facts<{ id: string }>(who).id)
    const { version, data } = await inApp<Voice>($, path)
    return { path, version, voice: { ...NO_VOICE, ...data } }
  } catch {
    return undefined
  }
}

/**
 * One voice for the app and Claude Code. The app's copy is the real one, and this computer keeps a copy for when the app can't be reached.
 * What was saved while it was out of reach goes up the next time.
 */
async function saveVoice($: EngineInterface, change: (v: Voice) => Voice): Promise<Voice> {
  const app = await appVoice($)
  const here = await localVoice($)
  const isAhead = (await $.store.get('voiceIsAhead')) !== false
  const had = app === undefined ? here : isAhead ? mergeVoice(app.voice, here) : app.voice
  const after = change(had)
  let isSent = app !== undefined && JSON.stringify(after) === JSON.stringify(app.voice)
  if (app !== undefined && !isSent) {
    const op = { op: 'set', path: app.path, data: after, ...(app.version === undefined ? {} : { ifVersion: app.version }) }
    // An app shared with anyone who has the link takes no save that doesn't say so. The save itself goes to the person's own private spot either way.
    const read = await (async () => facts<{ read?: string }>(await reach($, IN_APP, 'get_artifact', { slug: APP })).read)().catch(() => undefined)
    isSent = await reach($, IN_APP, 'db_write', { slug: APP, ops: [op], ...(read === 'public' ? { shared_live: read } : {}) }).then(() => true, () => false)
  }
  await $.store.set('voice', after)
  // Only a real change made out of reach may go up later: an old copy must not bring back what was deleted in the app.
  await $.store.set('voiceIsAhead', app === undefined ? isAhead || after !== had : !isSent)
  if (app !== undefined) await $.store.set('hasApp', true)
  await update($, voice, () => after)
  return after
}
/** Said after a delete that did not reach the app. */
const stillInApp = async ($: EngineInterface) =>
  (await $.store.get('hasApp')) === true && (await $.store.get('voiceIsAhead')) === true ? ' The Claude Sensei app did not answer, so its copy is still there. Try again in a minute, or remove it in the app.' : ''
const savedVoice = ($: EngineInterface) => saveVoice($, v => v)

/** Reads the newest messages the person sent in Slack, and keeps the ones that show how they write. Only after they said yes. */
async function learnFromSlack($: EngineInterface): Promise<Voice | undefined> {
  const found: { to: string; text: string }[] = []
  let cursor: string | undefined
  for (let page = 0; page < 5; page++) {
    const blocks = await reach($, IN_SLACK, 'slack_search_public_and_private', { filters: 'from:me', keywords: [], natural_language_query: '', sort: 'timestamp', limit: 20, include_context: false, ...(cursor === undefined ? {} : { cursor }) }).catch(() => undefined)
    if (blocks === undefined) break
    const all = blocks.join('\n')
    const { results = all, pagination_info: more = all } = (() => { try { return JSON.parse(all) as { results?: string; pagination_info?: string } } catch { return {} } })()
    found.push(...sentInSlack(results))
    cursor = /cursor `([^`]+)`/.exec(more)?.[1]
    if (cursor === undefined) break
  }
  if (found.length === 0) return undefined
  const now = Date.now()
  return saveVoice($, v => ({ ...refreshVoice(v, found, 'slack'), learn: { isOn: true, askedAt: v.learn?.askedAt ?? now, at: now } }))
}

/** What is saved, for the person to read. */
const voiceList = (v: Voice) =>
  v.messages.length + v.notes.length === 0
    ? 'Nothing saved yet. Switch on "Sound like me" and Claude will ask for 3 to 5 messages you really sent.'
    : `${count(v.messages.length, 'message')} and ${count(v.notes.length, 'correction')} saved. Only you can see them.\n\n${[
        ...v.notes.map(n => `- Correction: ${n}`),
        ...v.messages.map(m => `- ${m.to ? `To ${m.to}: ` : ''}${m.text.replace(/\s+/g, ' ').slice(0, 90)}`),
      ].join('\n')}\n\nTo remove one, tell Claude which. To remove all of it: /coach voice clear`

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'coach',
      description: 'Claude Sensei: boosts, starters and models. /coach off hides the bar above the prompt, /coach on brings it back, /coach voice shows what it has learned of how you write',
    })
    await $.tool.register({
      name: 'my_voice',
      title: 'My voice',
      isDeferred: false,
      description:
        'How this person writes, kept from one session to the next: real messages they sent and what they have corrected. Call it with no messages before you write anything that should sound like them ("sound like me", "in my voice", "my saved messages"). Save to it when they give you messages they really sent, paste the version they sent after editing your draft, or tell you how they would say it. Save only their own words, word for word, never a draft you wrote. Tell them in a few words when you save something.',
      inputSchema: {
        type: 'object',
        properties: {
          to: { type: 'string', description: 'Who the message is for or was sent to, such as "friend", "teammate" or "landlord, Dana"' },
          messages: { type: 'array', items: { type: 'string' }, description: 'Messages they really sent, word for word, to save' },
          learned: { type: 'array', items: { type: 'string' }, description: 'What they changed in your draft, one short instruction each, such as "Opens with the name, never Hi"' },
          ...(SLACK ? { learnFrom: { type: 'string', enum: ['slack', 'no'], description: '"slack" reads messages they sent in Slack and keeps a few as examples, then looks again once a week. Send it only after they said yes to that. "no" if they said no, so nobody asks again.' } } : {}),
          forget: { type: 'string', description: 'Removes every saved message and correction that contains these words. Only when they ask.' },
        },
      },
    })
    const kept = await localVoice($)
    await update($, voice, () => kept)
    const isOff = (await $.store.get('isOff')) === true
    await update($, isHidden, () => isOff)
    const list = (await $.store.get('models')) as ModelBook | undefined
    if (list !== undefined && modelFaults(list).length === 0 && list.checkedAt >= MODELS.checkedAt) await update($, book, () => list)
    const n = await (async () => $.session.turns())().catch(() => 0)
    await update($, turns, was => Math.max(was, n))
    await seeModel($)
    shelf = tidyShelf({ items: await $.store.get('shelf') })
    const about = tidyMe(await $.store.get('me'))
    await update($, me, () => about)
    // In the background, once the connection to the app has had time to open.
    $.clock.after(5000, () => freshShelf($))
    $.clock.after(5000, () => freshMe($))

    return next(e)
  })

  on('command.run', { command: 'coach' }, async ($, e) => {
    const arg = e.args.trim().toLowerCase()
    if (arg === 'off' || arg === 'on') {
      await $.store.set('isOff', arg === 'off')
      await update($, isHidden, () => arg === 'off')
      return { text: arg === 'off' ? 'The bar is hidden. /coach on brings it back, and /coach still opens the pane.' : 'The bar is back above the prompt.' }
    }
    if (arg === 'voice') return { text: voiceList(await savedVoice($)) }
    if (arg === 'voice clear') {
      // A clear also stops the weekly look at Slack, or the next one would fill it up again.
      await saveVoice($, v => ({ ...NO_VOICE, ...(v.learn === undefined ? {} : { learn: { isOn: false, askedAt: v.learn.askedAt } }) }))
      return { text: `Your saved messages and corrections are gone.${await stillInApp($)}` }
    }
    if (arg !== '') {
      await openPane($)
      const fault = await improve($, e.args.trim(), 'pane')
      return { text: fault || 'Your improved prompt is in the Claude Sensei pane.' }
    }
    await openPane($)
    return { text: 'Claude Sensei is open.' }
  })

  // Claude reads and adds to the person's voice through this. Those are the plugin's own notes, so nobody is asked. Reading Slack is different: the person says yes to that themselves, here, whatever Claude was told.
  on('tool.call', { tool: VOICE_TOOL }, async ($, e) => {
    const input = e as unknown as { to?: string; messages?: unknown; learned?: unknown; forget?: string; learnFrom?: string }
    const messages = words(input.messages)
    const learned = words(input.learned)
    if (input.learnFrom === 'no') {
      await saveVoice($, v => ({ ...v, messages: v.messages.filter(m => m.from === undefined), learn: { isOn: false, askedAt: Date.now() } }))
      return { result: 'Noted. Nothing is read from Slack, and nobody asks again. Ask for 3 to 5 messages they really sent instead.' }
    }
    if (input.learnFrom === 'slack' && !SLACK) return { result: 'Slack is not set up here. Ask for 3 to 5 messages they really sent instead.' }
    if (input.learnFrom === 'slack') {
      if ((await savedVoice($)).learn?.isOn !== true) {
        const said = await $.ui.ask('May Claude Sensei read messages you sent in Slack, including direct messages, and save up to 12 as examples of how you write? It checks again once a week.', { header: 'Your Slack', options: ['Yes, read them', 'No'] }).catch(() => '')
        // A no is kept, so nobody asks twice. Closing the question is not an answer.
        if (said === 'No') await saveVoice($, v => ({ ...v, learn: { isOn: false, askedAt: Date.now() } }))
        if (said !== 'Yes, read them') return { result: 'They did not say yes, so nothing was read. Do not ask again now. Ask for 3 to 5 messages they really sent instead.' }
      }
      const v = await learnFromSlack($)
      if (v === undefined) return { result: 'Slack did not answer, or it is not connected. Tell them to connect it in Claude under Settings, Connectors, and ask for 3 to 5 messages they really sent for now.' }
      return { result: `Learned from ${count(v.messages.filter(m => m.from === 'slack').length, 'message')} they sent in Slack. Tell them so, and that /coach voice shows them.\n\n${voiceText(v, input.to)}` }
    }
    let had = await savedVoice($)
    // Weekly, or sooner when something it kept no longer passes the rules for what may be kept.
    if (SLACK && had.learn?.isOn === true && (Date.now() - (had.learn.at ?? 0) > WEEK || had.messages.some(m => m.from === 'slack' && !isTelling(m.text)))) had = (await learnFromSlack($)) ?? had
    if (input.forget !== undefined && input.forget.trim() !== '') {
      const v = await saveVoice($, x => forgetVoice(x, input.forget ?? ''))
      return { result: `Removed ${count(had.messages.length - v.messages.length, 'message')} and ${count(had.notes.length - v.notes.length, 'correction')}. ${count(v.messages.length, 'message')} left.${await stillInApp($)}` }
    }
    if (messages.length + learned.length > 0) {
      const v = await saveVoice($, x => learnVoice(x, { messages, learned, to: input.to }))
      const isUnsafe = [...messages, ...learned].some(m => assess(m).hasSecret)
      return { result: `${isUnsafe ? 'Left out anything with a password or key in it. ' : 'Saved. '}${count(v.messages.length, 'message')} and ${count(v.notes.length, 'correction')} kept.${v.messages.length < VOICE_NEEDS ? ` ${VOICE_NEEDS - v.messages.length} more would help.` : ''}\n\n${voiceText(v, input.to)}` }
    }
    if (had.messages.length < VOICE_NEEDS) {
      return { result: `${had.messages.length === 0 ? 'Nothing' : `Only ${had.messages.length}`} saved yet. ${SLACK && had.learn === undefined ? 'Ask them one question before you write: do they want to learn from messages they sent in Slack, direct messages included, or give you some themselves? For Slack, call this with learnFrom "slack", and they are asked to allow it. If they would rather not, call it with learnFrom "no", then ask' : 'Before you write, ask'} for 3 to 5 messages they really sent, to the same kind of person if they can, and save them here.\n\n${voiceText(had, input.to)}`.trim() }
    }
    return { result: `Match how these are written. Take the facts and opinions from the request, not from here, and add none of your own.\n\n${voiceText(had, input.to)}` }
  })

  on('prompt.edit', async ($, e, next) => {
    const box = await next(e)
    if ((await read($, draft)) === '') await seeModel($)
    await update($, draft, () => box.text)
    if (box.text.trim() === '') await update($, autos, a => ({ ...a, ids: [], off: [] }))

    return box
  })

  on('prompt.change', async ($, e, next) => {
    if ((await read($, draft)) === '') await seeModel($)
    await update($, draft, () => e.text)
    if (e.origin.kind === 'clear') {
      await update($, rewrite, r => (r.isPlaced ? IDLE : r))
      await update($, autos, a => ({ ...a, ids: [], off: [] }))
      await update($, adds, () => [])
      await update($, fitting, () => [])
      await ready($, '')
    }

    return next(e)
  })

  // The desktop app does not say the box was emptied when a prompt is sent, so the send itself is what clears it.
  on('prompt.submit', async ($, e, next) => {
    const text = await read($, draft)
    const isThisDraft = text.trim() !== '' && e.text.trim() === text.trim()
    if (e.isMeta !== true && (TYPED_HERE.has(e.origin.kind) || isThisDraft)) {
      // Its first turn may only ask for messages, so an answer to that keeps waiting.
      const isWaiting = wantsVoice(e.text, await read($, adds)) || ((await read($, teach)) === 'waiting' && !e.text.startsWith(TEACH))
      await sent($)
      if (isWaiting) await update($, teach, () => 'waiting' as const)
    }

    return next(e)
  })

  // And if a send ever goes by unseen, the turn it starts has the same words, or finds the box empty.
  on('turn.start', async ($, e, next) => {
    const text = (await read($, draft)).trim()
    if (e.agentId === undefined && text !== '' && (e.text.trim() === text || (await $.prompt.read()).text === '')) await sent($)

    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    if (e.agentId === undefined) {
      await update($, turns, n => n + 1)
      await freshModels($)
      $.clock.after(0, () => freshShelf($))
      $.clock.after(0, () => freshMe($))
      const isReady = (await savedVoice($)).messages.length >= VOICE_NEEDS
      if (e.reason === 'answer' && isReady) await update($, teach, t => (t === 'waiting' ? 'ask' : t))
    }

    return next(e)
  })

  // A small window, always there, so nobody has to remember that Improve exists. It never grades what is typed.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const text = await read($, draft)
    const r = await read($, rewrite)
    const mine = addsIn(text, await read($, adds))
    const ask = without(text, mine)
    const { hasSecret } = assess(ask)
    const { Box, Button, Input, Link, Text } = $.ui.resolve(e)

    if (e.props.hasSurvey) return next(e)

    // A password or key in the box is worth saying even with the bar off.
    if (hasSecret) return <Text color="error">This looks like it has a password or key in it. Take it out before you send.</Text>
    // Commands and shell lines have menus of their own.
    if ((await read($, isHidden)) || /^[/!]/.test(text)) return next(e)

    if (r.state === 'working') {
      return (
        <Box gap="sm" flexWrap="wrap">
          <Text dimColor>Reading the chat and your ask…</Text>
          <Button key="stop" dimColor label="Stop" onPress={() => update($, rewrite, now => now.was ?? IDLE)} />
        </Box>
      )
    }

    if (text === '' && !e.props.isWorking && (await read($, teach)) === 'ask') {
      return (
        <Box gap="sm" flexWrap="wrap">
          <Text dimColor>Changed it before you sent it? Paste your version and the next one gets closer.</Text>
          <Button key="teach" label="Paste my version" onPress={async p => {
            await update($, teach, () => 'no' as const)
            await place($, `${TEACH}\n\n`, p.surface)
          }} />
          <Button key="no-teach" dimColor label="No changes" onPress={() => update($, teach, () => 'no' as const)} />
        </Box>
      )
    }
    if (text.startsWith(TEACH)) return text.trim() === TEACH ? <Text dimColor>Paste what you really sent under that line, then send.</Text> : next(e)

    const active = boostsOf(mine)
    const byItself = (await read($, autos)).ids
    const added = active.filter(id => byItself.includes(id))
    const waiting = await read($, fitting)
    const said = await read($, boostNote)
    const hide = <Button key="hide" role="dismiss" label="Hide" onPress={async () => {
      await update($, isHidden, () => true)
      $.ui.toast('Hidden for this session. /coach on brings it back.')
    }} />
    const chip = (id: string, isOn: boolean) => <Button key={`boost-${id}`} dimColor={!isOn} label={`${isOn ? '✓' : '+'} ${boostOf(id)?.name}`} onPress={() => boost($, id)} />

    if (text.trim() === '') {
      return (
        <Box flexDirection="column" gap="xs">
          <Box gap="sm" flexWrap="wrap">
            <Text bold>Claude Sensei</Text>
            <Text dimColor>{said || 'Type your ask, then press Improve. Or start with one of these.'}</Text>
            {hide}
          </Box>
          <Box gap="sm" flexWrap="wrap">
            {jobsFor(await read($, me), Object.keys(STARTERS)).slice(0, 5).map(id => <Button key={`start-${id}`} label={STARTERS[id]} onPress={p => begin($, taskOf(id).opener ?? '', p.surface)} />)}
            <Button key="starters" dimColor label="More" onPress={() => openPane($, 'jobs')} />
            {APP === '' && <Button key="about" dimColor label="About me" onPress={() => openPane($, 'me')} />}
          </Box>
        </Box>
      )
    }

    const isDone = r.state === 'done' && r.isPlaced && isStill(without(r.after, r.adds), ask)
    const [question] = await read($, asks)
    const typed = await read($, answer)
    // Said only before the first message: changing the model in the middle of a chat makes it read everything again.
    const { suggested, here } = aim(await read($, book), '', await read($, chatModel), ask, isDone ? r.job : undefined, active)
    const isBetter = (await read($, turns)) === 0 && here !== undefined && here.tier !== suggested.model.tier
    const saved = (await read($, voice)).messages.length
    const notes = [
      waiting.length > 0 ? `Checking ${waiting.map(id => boostOf(id)?.name).join(' and ')} against your ask…` : said,
      isDone ? r.note : '',
      active.length > MAX_BOOSTS ? `${active.length} boosts are on. Keep the ${MAX_BOOSTS} that matter most.` : '',
      active.includes('voice') && saved < VOICE_NEEDS ? 'Claude will ask for 3 to 5 messages you really sent, so it has something to match.' : '',
      isBetter ? `${suggested.model.name} suits this job. ${suggested.why} This chat is on ${here?.name}, so change it in the model menu before you send.` : '',
    ].filter(n => n !== '')
    const more = isDone ? r.boosts.filter(id => !active.includes(id) && !waiting.includes(id)) : []

    return (
      <Box flexDirection="column">
        <Box gap="sm" flexWrap="wrap">
          {isDone ? (
            <Text color="success">{r.isSame ? 'Already clear.' : 'Improved.'}{r.about === '' ? '' : ` It's about: ${r.about}`}</Text>
          ) : (
            <Button key="improve" variant="primary" label="Improve" onPress={() => improve($, text, 'box')} />
          )}
          {isDone && !r.isSame && (
            <Button key="undo" label="Undo" onPress={async p => {
              await place($, r.own, p.surface, r.ownAdds)
              await ready($, '')
              await update($, rewrite, () => r.prev ?? IDLE)
            }} />
          )}
          {isDone && ask !== without(r.after, r.adds) && <Button key="improve" label="Improve again" onPress={() => improve($, text, 'box')} />}
          {active.filter(id => !added.includes(id)).map(id => chip(id, true))}
          {added.length > 0 && <Text dimColor>Added for you:</Text>}
          {added.map(id => chip(id, true))}
          {more.map(id => chip(id, false))}
          <Button key="more" dimColor label="Boosts" onPress={() => openPane($, 'boosts')} />
          {hide}
        </Box>
        {question !== undefined && (
          <Box flexDirection="column">
            <Box gap="sm" flexWrap="wrap">
              <Text bold>{question.question}</Text>
              {question.options.map((o, i) => <Button key={`option-${i}`} label={o} onPress={() => reply($, o)} />)}
              {question.options.length > 0 && !(await read($, isTyping)) && <Button key="own" dimColor label="Type my own" onPress={() => update($, isTyping, () => true)} />}
              <Button key="skip" dimColor label="Skip" onPress={() => reply($, '')} />
            </Box>
            {(question.options.length === 0 || (await read($, isTyping))) && (
              <Input
                key="answer"
                value={typed}
                placeholder="Type your answer"
                submitLabel="add"
                onInput={v => update($, answer, () => v)}
                onSubmit={v => (v.trim() === '' ? undefined : reply($, v))}
              />
            )}
          </Box>
        )}
        {isDone && (r.have ?? []).map((d, i) => (
          <Box key={`have-${i}`} gap="sm" flexWrap="wrap">
            <Text bold>You already have:</Text>
            {d.link === undefined ? <Text>{d.name}</Text> : <Link key={`have-link-${i}`} href={d.link}>{d.name}</Link>}
            <Text dimColor>{d.what.length > 110 ? `${d.what.slice(0, 110).replace(/[.,\s]+\S*$/, '')}…` : `${d.what.replace(/[.\s]+$/, '')}.`}{shelfLine(d) === '' ? '' : ` Run it with ${shelfLine(d)}`}</Text>
          </Box>
        ))}
        {notes.map(n => <Text dimColor>{n}</Text>)}
      </Box>
    )
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Button, Input, Select, Text } = $.ui.resolve(e)
    const text = await read($, draft)
    const r = await read($, rewrite)
    const inBox = addsIn(text, await read($, adds))
    const ask = without(text, inBox)
    const active = boostsOf(inBox)
    const waiting = await read($, fitting)
    const said = await read($, boostNote)
    const at = await read($, tab)
    const kept = await read($, voice)
    const about = await read($, me)
    const list = await read($, book)
    const picked = await read($, pick)
    const isDone = r.state === 'done' && r.isPlaced
    const task = ask.trim() === '' ? undefined : isDone ? r.job : detectTask(ask)
    const { suggested, here, model } = aim(list, picked, await read($, chatModel), ask, task, active)
    const tabs: [Tab, string][] = [['boosts', 'Boosts'], ['jobs', 'Starters'], ['model', 'Model'], ...(APP === '' ? [['me', 'About me'] as [Tab, string]] : []), ['voice', 'My voice']]
    const fits = task === undefined ? [] : boostsFor(task).filter(b => b.fits.includes(task))
    const row = (b: (typeof BOOSTS)[number]) => (
      <Box key={`row-${b.id}`} flexDirection="column">
        <Button key={`boost-${b.id}`} variant={active.includes(b.id) ? 'primary' : undefined} label={`${active.includes(b.id) ? '✓ ' : ''}${boostLabel(b)}${waiting.includes(b.id) ? '…' : ''}`} onPress={() => boost($, b.id)} />
        <Text dimColor>{b.star ?? b.what}</Text>
      </Box>
    )

    return (
      <Box flexDirection="column" gap="md">
        {r.state === 'working' && !r.isPlaced && <Text dimColor>Writing your prompt…</Text>}
        {r.state === 'done' && !r.isPlaced && (
          <Box flexDirection="column" borderStyle="round" paddingX={1}>
            <Text>{r.after}</Text>
            {r.note !== '' && <Text dimColor>{r.note}</Text>}
            <Box gap="sm">
              <Button key="place" variant="primary" label="Use this" onPress={p => place($, r.after, p.surface, r.adds)} />
              <Button key="copy" label="Copy" onPress={async p => {
                const { isCopied } = await $.ui.copy({ text: r.after, surface: p.surface })
                $.ui.toast(isCopied ? 'Copied.' : 'Could not copy from here.')
              }} />
            </Box>
          </Box>
        )}

        <Box gap="sm" flexWrap="wrap">
          {tabs.map(([id, name]) => <Button key={`tab-${id}`} variant={at === id ? 'primary' : undefined} dimColor={at !== id} label={name} onPress={() => update($, tab, () => id)} />)}
        </Box>

        {at === 'boosts' && (
          <Box flexDirection="column" gap="sm">
            <Text dimColor>{ask.trim() === '' ? 'Type your ask in the prompt box first, then switch on what the job needs.' : 'Tested rules that go under your prompt as they are. Improve adds the ones that fit. Add or take out any, up to 3.'}</Text>
            {said !== '' && <Text>{said}</Text>}
            {active.length > MAX_BOOSTS && <Text color="warning">{active.length} are on. Keep the {MAX_BOOSTS} that matter most: too many rules make the work worse.</Text>}
            {fits.length > 0 && <Text bold>{task === 'other' ? 'Good for most asks' : `Good for: ${taskOf(task ?? '').name}`}</Text>}
            {fits.map(row)}
            {fits.length > 0 && <Text bold>All boosts</Text>}
            {BOOSTS.filter(b => !fits.includes(b)).map(row)}
          </Box>
        )}

        {at === 'jobs' && (
          <Box flexDirection="column" gap="sm">
            <Text dimColor>Pick one, finish the sentence in the prompt box, then press Improve.</Text>
            {TASKS.filter(t => t.opener !== undefined).map(t => (
              <Button key={`job-${t.id}`} label={t.name} onPress={p => begin($, t.opener ?? '', p.surface)} />
            ))}
          </Box>
        )}

        {at === 'model' && (
          <Box flexDirection="column" gap="sm">
            <Text>{ask.trim() === '' ? 'Type your ask and the model that suits it shows here.' : `Suggested for this job: ${suggested.model.name}. ${suggested.why} ${priceNote(suggested.model, list.models)}`}</Text>
            <Text bold>Write prompts for</Text>
            <Select
              key="model"
              value={picked}
              options={[{ value: '', label: here ? `This chat: ${here.name}` : `Suggested: ${suggested.model.name}` }, ...list.models.map(m => ({ value: m.id, label: m.isCurrent ? m.name : `${m.name} (earlier version)` }))]}
              onSelect={id => changeModel($, id)}
            />
            <Text dimColor>To run on another model, change it in the model menu too.</Text>
            <Text bold>What works on {model.name}</Text>
            {model.tips.map(t => <Text>• {t}</Text>)}
          </Box>
        )}

        {at === 'me' && (
          <Box flexDirection="column" gap="sm">
            <Text dimColor>All of it is optional. It stays on this computer, and goes to Claude when you press Improve or a boost.</Text>
            <Text bold>What do you use Claude for?</Text>
            <Box gap="sm" flexWrap="wrap">
              {USES.map(u => <Button key={`use-${u.id}`} variant={about.uses.includes(u.id) ? 'primary' : undefined} label={`${about.uses.includes(u.id) ? '✓ ' : ''}${u.name}`} onPress={() => saveMe($, m => ({ ...m, uses: flip(m.uses, u.id) }))} />)}
            </Box>
            <Text bold>How do you like things explained?</Text>
            <Text dimColor>Pick up to {MAX_LIKES}. They go in when you press Improve at the start of a chat.</Text>
            <Box gap="sm" flexWrap="wrap">
              {LIKES.map(l => <Button key={`like-${l.id}`} variant={about.likes.includes(l.id) ? 'primary' : undefined} label={`${about.likes.includes(l.id) ? '✓ ' : ''}${l.name}`} onPress={() => (about.likes.length >= MAX_LIKES && !about.likes.includes(l.id) ? $.ui.toast(`Pick up to ${MAX_LIKES}. Take one off first.`) : saveMe($, m => ({ ...m, likes: flip(m.likes, l.id) })))} />)}
            </Box>
            <Text bold>Anything else it should know?</Text>
            <Input
              key="about-text"
              value={about.about[0] ?? ''}
              placeholder="I teach third grade and I'm new to spreadsheets"
              submitLabel="save"
              onSubmit={async v => {
                if (assess(v).hasSecret) return $.ui.toast('That looks like it has a password or key in it, so it was not saved.')
                await saveMe($, m => ({ ...m, about: [v] }))
                $.ui.toast('Saved.')
              }}
            />
            {about.uses.length + about.likes.length + about.about.length + about.used.length > 0 && <Button key="forget-me" dimColor label="Forget all this" onPress={() => saveMe($, () => NO_ME)} />}
          </Box>
        )}

        {at === 'voice' && (
          <Box flexDirection="column" gap="sm">
            <Text>
              {kept.messages.length === 0
                ? 'Nothing saved yet. Switch on "Sound like me" and Claude asks for 3 to 5 messages you really sent.'
                : `${count(kept.messages.length, 'message')} and ${count(kept.notes.length, 'correction')} saved. Only you can see them.`}
            </Text>
            <Button key="teach" label="Add something I sent" onPress={p => begin($, `${TEACH}\n\n`, p.surface)} />
            {kept.messages.length + kept.notes.length > 0 && <Text dimColor>/coach voice shows it all.</Text>}
          </Box>
        )}

        <Text dimColor>No bar needed: end any message with &quot;use sensei&quot; and Claude improves it, then does the work. That works in regular Claude chat too, once you add Claude Sensei under Plugins there.</Text>
      </Box>
    )
  })
}
