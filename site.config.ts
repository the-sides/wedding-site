/**
 * TEMPORARY SITE SWITCHES — change a flag, then rebuild/redeploy.
 *
 * NOTICE_ONLY
 *   true:  serve only the cloth notice + a tiny static backdrop on every page.
 *          No wedding pages, carousel, videos, fonts, React, or Notion fetches.
 *          RSVP submissions are closed too, whatever RSVPS_OPEN says.
 *   false: serve the full wedding site.
 */
export const NOTICE_ONLY = false;

/**
 * Open the announcement in `src/lib/announcement.ts` as a modal over the full
 * site on a guest's first visit, with a banner above the nav to reopen it.
 * Has no effect while NOTICE_ONLY is on.
 */
export const ANNOUNCEMENT = true;

/**
 * Accept RSVP submissions. Kept separate from NOTICE_ONLY so the full site
 * can come back without reopening replies by accident.
 */
export const RSVPS_OPEN = false;
