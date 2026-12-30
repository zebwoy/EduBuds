import { getSql } from './db.js';
import { DEFAULT_CONTENT } from '../api/content.js';
import { DEFAULT_FAQS } from '../api/faqs.js';
import { mergeContent, outdatedSections, areSeedFaqs, currentSetting, currentSeries, CURRENT_SETTINGS } from './retired-copy.js';

/**
 * Brings the database in line with the copy shown on the site, so the CMS always lists
 * what visitors see. Runs when an admin opens the panel. Each write only replaces the exact
 * value that was read, so text edited in the CMS is never overwritten.
 *
 * Production only: preview deployments may share the live database.
 */
const enabled = () => process.env.VERCEL_ENV === 'production';

export async function syncContent(stored) {
  const merged = mergeContent(DEFAULT_CONTENT, stored);
  if (!enabled()) return merged;
  const sql = getSql();
  for (const section of outdatedSections(DEFAULT_CONTENT, stored)) {
    const next = JSON.stringify(merged[section]);
    if (stored[section] === undefined) {
      await sql`INSERT INTO site_content (key, value, updated_at) VALUES (${section}, ${next}::jsonb, NOW()) ON CONFLICT (key) DO NOTHING`;
    } else {
      await sql`UPDATE site_content SET value = ${next}::jsonb, updated_at = NOW() WHERE key = ${section} AND value = ${JSON.stringify(stored[section])}::jsonb`;
    }
  }
  return merged;
}

/** Returns true when the seed FAQs were replaced and the list should be read again. */
export async function syncFaqs(faqs) {
  if (!enabled() || faqs.length === 0 || !areSeedFaqs(faqs)) return false;
  const ids = faqs.map((f) => f.id);
  const next = JSON.stringify(DEFAULT_FAQS.map((f) => ({ q: f.question, a: f.answer, o: f.orderIndex })));
  // One statement: if two admins open the panel together, only the one that removes the rows inserts.
  await getSql()`
    WITH removed AS (DELETE FROM faqs WHERE id = ANY(${ids}) RETURNING id)
    INSERT INTO faqs (question, answer, order_index, is_published)
    SELECT n.q, n.a, n.o, true
    FROM jsonb_to_recordset(${next}::jsonb) AS n(q text, a text, o int)
    WHERE EXISTS (SELECT 1 FROM removed)
  `;
  return true;
}

export async function syncSettings(settings) {
  const next = { ...settings };
  for (const key of Object.keys(CURRENT_SETTINGS)) {
    next[key] = currentSetting(key, settings[key]);
    if (enabled() && settings[key] && next[key] !== settings[key]) {
      await getSql()`UPDATE site_settings SET value = ${next[key]}, updated_at = NOW() WHERE key = ${key} AND value = ${settings[key]}`;
    }
  }
  return next;
}

export async function syncSeries(list) {
  const next = list.map(currentSeries);
  if (enabled()) {
    for (const [i, s] of next.entries()) {
      const old = list[i];
      if (s.tagline === old.tagline && s.description === old.description) continue;
      await getSql()`
        UPDATE series SET tagline = ${s.tagline}, description = ${s.description}
        WHERE id = ${s.id} AND tagline IS NOT DISTINCT FROM ${old.tagline} AND description IS NOT DISTINCT FROM ${old.description}
      `;
    }
  }
  return next;
}
