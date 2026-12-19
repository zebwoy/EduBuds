import { getAllContent, getAllBooks } from '../lib/db.js';

export const DEFAULT_CONTENT = {
  hero: {
    eyebrow: 'FOR MUSLIM FAMILIES · AGES 4–14',
    heading: 'Faith that<br><em>grows with them.</em>',
    lead: "EduBuds is a joyful, beautifully illustrated Islamic Studies programme from Pre-Primer all the way to Grade 8. It helps your child understand what they believe, live it every day, and grow into someone who shines with good character — one story, one du'a, one lesson at a time.",
    ctaPrimaryText: 'Find books for my child ↗',
    ctaPrimaryLink: '#grade-finder',
    ctaSecondaryText: 'See why parents choose us →',
    ctaSecondaryLink: '#why',
    trustPills: ['PRE-PRIMER – GRADE 8', '3 SERIES', 'HOME & SCHOOL']
  },
  stats: {
    stat1Num: '10', stat1Label: 'Learning + Grade Levels',
    stat2Num: '3', stat2Label: 'Book series',
    stat3Num: '6', stat3Label: 'Learning strands',
    stat4Num: '1', stat4Label: 'Connected programme'
  },
  marquee: {
    items: [
      '✦ &nbsp; A complete Islamic Studies programme for growing minds',
      'Pre-Primer – Grade 8 &nbsp; • &nbsp; 3 Series &nbsp; • &nbsp; One connected journey',
      'Islamic Studies &nbsp; · &nbsp; Prophet Stories &nbsp; · &nbsp; 20 Hadith Collection',
      'Knowledge · Practice · Character'
    ]
  },
  curriculum: {
    eyebrow: 'THE EDUBUDS CURRICULUM',
    heading: 'A complete journey,<br><em>thoughtfully woven.</em>',
    lead: 'Across all ten learning levels, six essential strands of Islamic learning are carefully balanced throughout every module — creating variety, depth, and continuity in a single connected programme.',
    strands: [
      { num: '01', icon: '☼', name: 'Belief', desc: 'Build a meaningful foundation in what children believe and why it truly matters.', color: 'strand-blue' },
      { num: '02', icon: '❋', name: 'Action', desc: 'Connect knowledge to worship, choices, and everyday practice — seamlessly.', color: 'strand-green' },
      { num: '03', icon: '♡', name: "Du'as", desc: 'Supplications children can understand, remember, and reach for in daily life.', color: 'strand-yellow' },
      { num: '04', icon: '✿', name: 'Etiquettes', desc: 'Nurture manners, consideration, and beautiful everyday conduct from the inside out.', color: 'strand-pink' },
      { num: '05', icon: '▤', name: 'History & Biographies', desc: 'Discover people and events that carry enduring lessons and lasting inspiration.', color: 'strand-lilac' },
      { num: '06', icon: '❧', name: 'Tafseer', desc: "Introduce Qur'anic understanding as a natural, integrated part of the learning journey.", color: 'strand-aqua' }
    ]
  },
  approach: {
    eyebrow: 'OUR EDUCATIONAL PURPOSE',
    heading: 'Not just what they know.<br><em>Who they become.</em>',
    lead: 'We believe Islamic Studies should be more than isolated lessons. EduBuds is designed to bring beliefs, actions, supplications, manners, stories, and Qur\'anic understanding into a connected learning experience — one that shapes the whole child, not just their answers.',
    pillars: [
      { icon: '📖', title: 'Meaningful Knowledge', desc: 'Structured learning across seven grades — every concept building on the last.' },
      { icon: '🌱', title: 'Everyday Practice', desc: 'Six strands woven through every module, connecting belief to daily life.' },
      { icon: '✨', title: 'Lasting Character', desc: 'Learning that shapes who children are — not just what they can recall.' }
    ]
  },
  parents: {
    eyebrow: 'FOR PARENTS & EDUCATORS',
    heading: 'Make space for<br><em>meaningful learning.</em>',
    lead: 'You already think carefully about your child\'s education. EduBuds brings that same intentionality to Islamic Studies — a clear curriculum framework that supports teaching, conversation, and growth far beyond the page.',
    cards: [
      { num: '01', title: 'Clear progression', body: 'Understand the full journey from Pre-Primer through Grade 8 — no guesswork.' },
      { num: '02', title: 'Balanced learning', body: 'Six strands woven through every grade — belief, action, du\'as, etiquettes, history, and Qur\'an.' },
      { num: '03', title: 'Learning that lasts', body: 'Books designed to connect understanding with practice — and practice with character.' },
      { num: '04', title: 'Beautiful by design', body: 'Carefully illustrated, clearly laid out — because how something looks shapes how it\'s received.' }
    ]
  }
};

/**
 * Public API: GET /api/content
 * Serves section copy for dynamic hydration.
 * Cached at Edge/Cloudflare for high speed and zero compute waste.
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

  try {
    const dbContent = await getAllContent();
    const merged = { ...DEFAULT_CONTENT };

    for (const [key, val] of Object.entries(dbContent)) {
      if (val && typeof val === 'object') {
        merged[key] = { ...merged[key], ...val };
      }
    }

    // Dynamically harmonize grade mentions based on actual published Islamic Studies books
    try {
      const islamicBooks = await getAllBooks('islamic-studies');
      const activeBooks = (islamicBooks || []).filter(b => b.isPublished !== false);
      if (activeBooks.length > 0) {
        let prePrimerCount = 0;
        const gradeNumbers = [];

        activeBooks.forEach(b => {
          const str = `${b.subtitle || ''} ${b.title || ''} ${b.id || ''}`;
          if (/pre[-_\s]*primer/i.test(str)) {
            prePrimerCount++;
          } else {
            const m = str.match(/grade[-_\s]*(\d+)/i);
            if (m) gradeNumbers.push(parseInt(m[1], 10));
          }
        });

        const hasPrePrimer = prePrimerCount > 0;
        const minGrade = gradeNumbers.length > 0 ? Math.min(...gradeNumbers) : 1;
        const maxGrade = gradeNumbers.length > 0 ? Math.max(...gradeNumbers) : activeBooks.length;
        const count = activeBooks.length;
        const numWords = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen'];
        const countWord = numWords[count] || String(count);

        const rangeLabel = hasPrePrimer ? `Pre-Primer – Grade ${maxGrade}` : `Grades ${minGrade}–${maxGrade}`;
        const rangeText = hasPrePrimer ? `Pre-Primer to Grade ${maxGrade}` : `Grade ${minGrade} to Grade ${maxGrade}`;
        const rangeThrough = hasPrePrimer ? `Pre-Primer through Grade ${maxGrade}` : `Grade ${minGrade} through Grade ${maxGrade}`;

        if (merged.stats) {
          merged.stats.stat1Num = String(count);
          merged.stats.stat1Label = 'Learning + Grade Levels';
        }
        if (merged.hero) {
          if (Array.isArray(merged.hero.trustPills)) {
            merged.hero.trustPills = merged.hero.trustPills.map(p =>
              p.replace(/(?:GRADES\s*\d+[-–]\d+|PRE-PRIMER\s*[-–]\s*GRADE\s*\d+)/i, rangeLabel.toUpperCase())
            );
          }
          if (merged.hero.lead) {
            if (hasPrePrimer) {
              merged.hero.lead = merged.hero.lead.replace(/(?:Grade\s*1|from\s+Grade\s*\d+|from\s+Pre-Primer)\s+all\s+the\s+way\s+to\s+Grade\s*\d+/i, `from Pre-Primer all the way to Grade ${maxGrade}`);
            } else {
              merged.hero.lead = merged.hero.lead.replace(/(?:Grade\s*1|from\s+Grade\s*\d+)\s+all\s+the\s+way\s+to\s+Grade\s*\d+/i, `from Grade ${minGrade} all the way to Grade ${maxGrade}`);
            }
          }
        }
        if (merged.marquee && Array.isArray(merged.marquee.items)) {
          merged.marquee.items = merged.marquee.items.map(m =>
            m.replace(/(?:Grades?\s*\d+[-–]\d+|Pre-Primer\s*[-–]\s*Grade\s*\d+)/i, rangeLabel)
          );
        }
        if (merged.curriculum && merged.curriculum.lead) {
          const levelDesc = hasPrePrimer ? `${countWord} learning levels` : `${countWord} grades`;
          merged.curriculum.lead = merged.curriculum.lead.replace(/Across\s+all\s+\w+\s+(?:grades|learning levels)/i, `Across all ${levelDesc}`);
        }
        if (merged.approach && Array.isArray(merged.approach.pillars) && merged.approach.pillars[0]) {
          const levelDesc = hasPrePrimer ? `${countWord} learning levels` : `${countWord} grades`;
          merged.approach.pillars[0].desc = merged.approach.pillars[0].desc.replace(/across\s+\w+\s+(?:grades|learning levels)/i, `across ${levelDesc}`);
        }
        if (merged.parents && Array.isArray(merged.parents.cards) && merged.parents.cards[0]) {
          merged.parents.cards[0].body = merged.parents.cards[0].body.replace(/(?:Grade\s*1|Pre-Primer)\s+through\s+Grade\s*\d+/i, rangeThrough);
        }
      }
    } catch (calcErr) {
      // Graceful fallback to static merged content
    }

    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=30, stale-while-revalidate=86400');
    return res.status(200).json({ content: merged });
  } catch (err) {
    // If DB is offline or cold, serve defaults gracefully
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=30, stale-while-revalidate=60');
    return res.status(200).json({ content: DEFAULT_CONTENT });
  }
}
