/* Link variant: ?v=bride | groom | family. Without a known ?v=, ?wh=wed / ?cel=wed is the bride side's
   wedding link and everything else is common. Read once, the URL does not change. */
import { COUPLE, OCCASIONS, VARIANTS } from '../data/invite'

const FALLBACK = 'common'

function readParam(name) {
  if (typeof window === 'undefined') return ''
  return (new URLSearchParams(window.location.search).get(name) || '').trim().toLowerCase()
}

/* short spelling used in shared links: ?wh=wed&cel=wed (the older ?wh=wedding&cel=wedding keeps working) */
const SHORT = { wed: 'wedding' }

/* the single function picked with ?wh= or ?cel= (null = the link shows all of them) */
export const OCCASION =
  ['wh', 'cel']
    .map(readParam)
    .map((o) => (Object.hasOwn(SHORT, o) ? SHORT[o] : o))
    .find((o) => Object.hasOwn(OCCASIONS, o)) || null

function readVariant() {
  const v = readParam('v')
  /* only these can be asked for in the link: 'common' and 'wedding' are picked automatically */
  if (['bride', 'groom', 'family'].includes(v)) return v
  return OCCASION === 'wedding' ? 'wedding' : FALLBACK
}

export const VARIANT = readVariant()
/* &mom=y adds the "moments" photo section to a link that does not have it */
export const VARIANT_CFG =
  readParam('mom') === 'y' ? { ...VARIANTS[VARIANT], photos: true } : VARIANTS[VARIANT]

/* names in the order of this variant, with a matching monogram */
const [first, second] =
  VARIANT_CFG.lead === 'bride'
    ? [COUPLE.bride, COUPLE.groom]
    : VARIANT_CFG.lead === 'groom'
      ? [COUPLE.groom, COUPLE.bride]
      : [COUPLE.first, COUPLE.second]

export const NAMES = {
  first,
  second,
  monogram: VARIANT_CFG.lead ? `${first[0]} & ${second[0]}` : COUPLE.monogram,
}
