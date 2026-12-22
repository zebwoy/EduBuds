import { promises as fs } from 'fs';
import path from 'path';
import { getSql, ensureBooksSchema } from '../lib/db.js';

const SITE_ORIGIN = 'https://www.edubuds.in';
const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/assets/og-square.png`;
const DEFAULT_OG_DESC =
  'Explore EduBuds Islamic Studies textbooks, illustrated storybooks, and classroom resources for homes, schools, and madrasahs.';

let cachedHtml = null;

function escapeAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function toAbsoluteImageUrl(imgPath) {
  const raw = String(imgPath || '').trim();
  if (!raw || raw.includes('placeholder')) return DEFAULT_OG_IMAGE;
  if (/^https?:\/\//i.test(raw)) return raw;
  const normalized = raw.startsWith('/') ? raw : `/${raw}`;
  return encodeURI(`${SITE_ORIGIN}${normalized}`);
}

async function getBooksHtml() {
  if (!cachedHtml) {
    const htmlPath = path.join(process.cwd(), 'public', 'books.html');
    cachedHtml = await fs.readFile(htmlPath, 'utf8');
  }
  return cachedHtml;
}

async function findBookById(bookId) {
  if (!bookId) return null;

  try {
    const sql = getSql();
    await ensureBooksSchema();
    const rows = await sql`
      SELECT id, title, subtitle, image, description
      FROM books
      WHERE id = ${bookId} AND COALESCE(is_published, true) = true
      LIMIT 1
    `;
    if (rows && rows.length > 0) return rows[0];
  } catch (_) {
    // Fall back to static products.json if DB is unreachable
  }

  try {
    const jsonPath = path.join(process.cwd(), 'public', 'products.json');
    const raw = await fs.readFile(jsonPath, 'utf8');
    const data = JSON.parse(raw);
    for (const s of data.series || []) {
      const match = (s.books || []).find((b) => b.id === bookId);
      if (match) return match;
    }
  } catch (_) {}

  return null;
}

function injectBookOgMeta(html, book) {
  const fullName = book.subtitle ? `${book.title} (${book.subtitle})` : book.title;
  const ogTitle = `${fullName} — EduBuds Books Catalogue`;
  const ogDesc = (book.description || DEFAULT_OG_DESC).trim();
  const ogImg = toAbsoluteImageUrl(book.image);
  const ogUrl = `${SITE_ORIGIN}/books?preview=${encodeURIComponent(book.id)}`;

  return html
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeAttr(ogTitle)}</title>`)
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*>/i,
      `<meta property="og:title" content="${escapeAttr(ogTitle)}">`
    )
    .replace(
      /<meta\s+property="og:description"[\s\S]*?content="[^"]*"\s*>/i,
      `<meta property="og:description" content="${escapeAttr(ogDesc)}">`
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*>/i,
      `<meta property="og:url" content="${escapeAttr(ogUrl)}">`
    )
    .replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*>/i,
      `<meta property="og:image" content="${escapeAttr(ogImg)}">`
    )
    .replace(/<meta\s+property="og:image:width"[^>]*>\s*/i, '')
    .replace(/<meta\s+property="og:image:height"[^>]*>\s*/i, '')
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*>/i,
      `<meta name="twitter:title" content="${escapeAttr(ogTitle)}">`
    )
    .replace(
      /<meta\s+name="twitter:description"[\s\S]*?content="[^"]*"\s*>/i,
      `<meta name="twitter:description" content="${escapeAttr(ogDesc)}">`
    )
    .replace(
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*>/i,
      `<meta name="twitter:image" content="${escapeAttr(ogImg)}">`
    );
}

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', ['GET', 'HEAD']);
    return res.status(405).send('Method Not Allowed');
  }

  try {
    let html = await getBooksHtml();
    const previewId = typeof req.query?.preview === 'string' ? req.query.preview.trim() : '';

    if (previewId) {
      const book = await findBookById(previewId);
      if (book) {
        html = injectBookOgMeta(html, book);
      }
    }

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=300');
    return res.status(200).send(html);
  } catch (err) {
    console.error('[Books OG Handler] Error:', err);
    return res.status(500).send('Unable to load books catalogue.');
  }
}

