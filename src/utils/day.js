/* The celebration day in Indian time, from midnight to midnight: drives the countdown and the party poppers.
   Normally 2 February; on a ?cel= / ?wh= link it is that function's day. */
import { OCCASION_EVENT as EVENT } from './occasion'

export const DAY_START = new Date(`${EVENT.start.slice(0, 10)}T00:00:00${EVENT.utcOffset || ''}`).getTime()
export const DAY_END = DAY_START + 24 * 60 * 60 * 1000

export const isTheDay = () => Date.now() >= DAY_START && Date.now() < DAY_END
