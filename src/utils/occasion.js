import {
  CELEBRATIONS,
  EVENT,
  GROOM_CELEBRATIONS,
  GROOM_CELEBRATION_NOTE,
  GROOM_EVENT_OVERRIDES,
  GROOM_VENUES,
  OCCASIONS,
  VENUES,
} from '../data/invite'
import { NAMES, OCCASION, VARIANT } from './variant'

export { OCCASION }

const IS_GROOM_SIDE = VARIANT === 'groom' || VARIANT === 'family'

/* the root/common link and bride side show the bride's number; groom side shows his family's numbers */
const ACTIVE_PHONE =
  VARIANT === 'bride' || VARIANT === 'wedding' ? EVENT.bridePhone :
  IS_GROOM_SIDE ? EVENT.phone :
  EVENT.bridePhone

const BASE_EVENT = OCCASION
  ? { ...EVENT, ...OCCASIONS[OCCASION], phone: ACTIVE_PHONE }
  : { ...EVENT, phone: ACTIVE_PHONE }

const SIDE_EVENT = IS_GROOM_SIDE
  ? { ...BASE_EVENT, ...(GROOM_EVENT_OVERRIDES[OCCASION || 'default'] || {}), phone: ACTIVE_PHONE }
  : BASE_EVENT

export const OCCASION_EVENT = {
  ...SIDE_EVENT,
  title: `${NAMES.first} & ${NAMES.second} · ${SIDE_EVENT.title}`,
}

const ACTIVE_CELEBRATIONS = IS_GROOM_SIDE ? GROOM_CELEBRATIONS : CELEBRATIONS
const ACTIVE_VENUES = IS_GROOM_SIDE ? GROOM_VENUES : VENUES

export const FILTERED_CELEBRATIONS = OCCASION
  ? ACTIVE_CELEBRATIONS.filter((item) => (item.occasionKey || item.name).toLowerCase() === OCCASION)
  : ACTIVE_CELEBRATIONS

export const CELEBRATION_NOTE =
  IS_GROOM_SIDE && OCCASION !== 'engagement' ? GROOM_CELEBRATION_NOTE : null

export const FILTERED_VENUES = OCCASION
  ? ACTIVE_VENUES.filter((item) => (item.occasionKey || item.occasion).toLowerCase() === OCCASION)
  : ACTIVE_VENUES
