import type { Add, Ask, Me, Model, ModelBook, Shelf } from '../types'
export type LineId = 'goal' | 'who' | 'use' | 'done' | 'limits'
export type Line = { id: LineId; label: string; ask: string; hint: string }
export type Habit = { id: string; name: string; fix: string }
export type Task = {
  id: string
  name: string
  /** Starts a draft for the person to finish. */
  opener?: string
  needs: LineId[]
  extras: string[]
  re: RegExp
  starter: Partial<Record<LineId, string>>
}
export type Assessment = { task: string; blanks: string[]; hasSecret: boolean; canImprove: boolean; words: number }
/** Something this person works on, such as an app or a trip. */
export type Work = { name: string; about: string }
export type Boost = { id: string; name: string; say: string; fits: string[]; what: string; line: string; look: string; star?: string }
/** What is known about the ask: the model it will run on, the boosts that are on, the folder, the chat, and the work this person has named. */
export type About = { model?: Model; taskId?: string; ids?: string[]; place?: string; chat?: string; work?: Work[]; shelf?: Shelf[]; me?: Me; off?: string[]; had?: number; isReply?: boolean; hasAppSkill?: boolean }
export type Skipped = { id: string; why: string }
export type Read = { adds: Add[]; skipped: Skipped[]; asks: Ask[]; isRead: boolean }
export type Written = { ask: string; about: string; job: string; boosts: string[]; adds: Add[]; skipped: Skipped[]; have: Shelf[]; asks: Ask[]; lost: string[]; extra: string[]; blanks: string[]; faults: string[] }
export type Voice = { messages: { to: string; text: string; from?: string }[]; notes: string[]; gone?: string[] }
export const LINES: Line[]
export const BOOSTS: Boost[]
export const MAX_BOOSTS: number
export const MAX_AUTO: number
export const AUTO_FOR: Record<string, string[]>
export const BY_HAND: string[]
export const LONG_ASK: string[]
export function autoBoosts(ask: string, job: string, about?: { picks?: string[]; on?: string[]; off?: string[]; had?: number }): string[]
export const EXTRAS: Record<string, string>
export const TASKS: Task[]
export const HABITS: (Habit & { re: RegExp })[]
export const TIPS: { text: string; from: string }[]
export function boostOf(id: string): Boost | undefined
export function addsIn(text: string, adds: Add[]): Add[]
export function without(text: string, adds: Add[]): string
export function withAdds(ask: string, adds: Add[]): string
export function general(ids: string[], about?: { ask?: string; model?: Model; taskId?: string }): Add[]
export function chatText(rows: { role: string; text: string; files?: string[] }[]): string
export function fitRequest(ask: string, id: string, about?: About): string
export function chatRequest(draft: string, about?: { work?: Work[]; me?: Me; adds?: Add[] }): string
export function rewriteRequest(draft: string, about?: About): string
export function readAdds(reply: string, ids: string[], about: About & { ask: string }): Read
export function readRewrite(reply: string, ids: string[], about: About & { ask: string }): Written
/** They want an app made from scratch, which is what the app skill is for. */
export function isNewApp(ask: string): boolean
export function improvePrompt(ask: string, about: About, send: (prompt: string) => Promise<string>): Promise<{ isDone: false; note: string } | (Written & { isDone: true; isSame: boolean; note: string; auto: string[] })>
export function addAnswer(ask: string, label: string, value: string): string
export function isWhichOne(ask: Ask): boolean
export function skippedNote(skipped: Skipped[]): string
export function onNote(id: string, got: Read): string
export function boostsFor(taskId: string): Boost[]
export function detectTask(text: string): string
export function taskOf(id: string): Task
export function assess(text: string): Assessment
export function extrasFor(taskId: string): string[]
export function compose(fields: Partial<Record<LineId, string>>, extras?: string[]): string
export function starterFor(taskId: string): string
export const MODELS_PATH: string
export const SHELF_PATH: string
export function shelfLine(d: Shelf): string
export function tidyShelf(data: unknown): Shelf[]
export function shelfNear(draft: string, shelf?: Shelf[], chat?: string): Shelf[]
export function modelFaults(doc: unknown): string[]
export function modelLines(model: Model | undefined, taskId: string, text?: string): string[]
export function modelOf(id: string, models: Model[]): Model | undefined
export function priceNote(model: Model, models: Model[]): string
export function suggestModel(text: string, models: Model[], taskId?: string, boosts?: string[]): { model: Model; why: string }
export function isTelling(text: string): boolean
export function isSameAsk(before: string, after: string): boolean
export function isStill(after: string, text: string): boolean
export function lostFacts(before: string, after: string): string[]
export function withoutAdded(before: string, after: string, background?: string): string
export const USES: { id: string; name: string; jobs: string[]; eg: string }[]
export const LIKES: { id: string; name: string; text: string }[]
export const MAX_LIKES: number
export const NO_ME: Me
export function mePath(id: string): string
export function tidyMe(data: unknown): Me
export function countJob(me: Me, id: string): Me
export function jobsFor(me: Me, ids: string[]): string[]
export function likeLines(me: Me): Add[]
export const APP: string
export const SLACK: boolean
export function voicePath(id: string): string
export function workPath(id: string): string
export function learnWork(work: { items: Work[] }, name: string, about?: string): { items: Work[] }
export function sentInSlack(result: string): { to: string; text: string }[]
export function refreshVoice(voice: Voice, found: { to: string; text: string }[], from: string): Voice
export function mergeVoice(into: Voice, extra: Voice): Voice
export function removeMessage(voice: Voice, text: string): Voice
export function boostLabel(b: Boost): string
export function wantsVoice(text: string, adds?: Add[]): boolean
export const VOICE_NEEDS: number
export const VERSION: string
export const NO_VOICE: Voice
export function learnVoice(voice: Voice, more?: { messages?: string[]; to?: string; learned?: string[] }): Voice
export function forgetVoice(voice: Voice, words: string): Voice
export function voiceText(voice: Voice, to?: string): string
