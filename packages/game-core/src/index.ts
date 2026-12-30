export type { TerritoryToFind } from './answer-book';
export {
  addGame,
  compareConsistency,
  consistencyOf,
  foundToCount,
  isCounted,
  type Consistency,
  type LastGames,
} from './consistency';
export { isBetter, resultOf, type Result } from './result';
export { spellingsOf } from './spelling';
export {
  elapsedMs,
  enterText,
  giveUp,
  newTimeTrial,
  remainingMs,
  tick,
  type Reaction,
  type TimeTrial,
  type TimeTrialStatus,
  type Turn,
} from './time-trial';
