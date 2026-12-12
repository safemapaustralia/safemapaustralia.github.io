// The incident archive (incidents.mjs) keeps stories for 90 days, long after they leave the media feeds.
// Each run checks the archived media stories against today's rules, so a fix to the rules also fixes the
// archive: a story that is no longer safety news, is set overseas, or is no longer a crime drops out, and one
// the rules now sort differently moves to its new category. Police releases keep their own categories (fetch.mjs).
import { abroad, category, headlineFilter } from './classify.mjs';

// Categories that count as incidents on the map and in the counts.
export const CRIME = new Set(['violence', 'property', 'drugs', 'scam', 'cyber', 'fire']);

/** The archived item under today's rules: the same object, a re-categorised copy, or null to drop it. */
export function recheckArchived(x) {
  if (x.src !== 'media') return x;
  if (headlineFilter(x.title, x.lang || 'en')) return null;
  // No place found: a state alone may be the outlet's home, which says nothing about where it happened.
  if (abroad(x.title, x.place ? x : {})) return null;
  const now = category(x.title);
  if (CRIME.has(now)) return now === x.category ? x : { ...x, category: now };
  // Anniversaries and tributes are not incidents. Anything else that reads as non-crime from the headline
  // alone ("Man charged after incident in Footscray") was sorted with its description, which the archive
  // doesn't keep: the stored category stands.
  return now === 'notice' ? null : x;
}
