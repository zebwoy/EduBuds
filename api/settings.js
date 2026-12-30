import { getAllSettings } from '../lib/db.js';
import { currentSiteDescription } from '../lib/retired-copy.js';

/**
 * Public API: GET /api/settings
 * Delivers public site configuration (WhatsApp contact, title, meta)
 * Cached at Edge / Cloudflare for fast, low-cost delivery.
 */
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET', 'OPTIONS']);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }

  // Safe defaults if database is unconfigured or unreachable
  const defaults = {
    whatsapp_number: '919222315006',
    contact_email: 'support@edubuds.in',
    site_title: 'EduBuds — Learn. Grow. Shine.',
    site_description: 'EduBuds — Islamic learning for ages 4–14, through stories, lessons and everyday practice. Learn. Grow. Shine.',
    og_image: '/assets/logos/logo 3D.png',
    flipbook_show_cover: true,
  };

  try {
    const dbSettings = await getAllSettings();
    const settings = {
      whatsapp_number: dbSettings.whatsapp_number || defaults.whatsapp_number,
      contact_email: dbSettings.contact_email || defaults.contact_email,
      site_title: dbSettings.site_title || defaults.site_title,
      site_description: currentSiteDescription(dbSettings.site_description, defaults.site_description),
      og_image: dbSettings.og_image || defaults.og_image,
      marquee_messages: dbSettings.marquee_messages ? JSON.parse(dbSettings.marquee_messages) : null,
      flipbook_show_cover: dbSettings.flipbook_show_cover !== 'false',
    };

    // Fresh for 30s, then served stale while the edge refreshes in the background
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=30, stale-while-revalidate=86400');
    return res.status(200).json(settings);
  } catch (err) {
    // If DB is offline or table hasn't been migrated yet, serve defaults gracefully
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=30, stale-while-revalidate=60');
    return res.status(200).json(defaults);
  }
}
