import { getAllContent, getAllBooks } from '../lib/db.js';
import { mergeContent } from '../lib/retired-copy.js';

export const DEFAULT_CONTENT = {
  hero: {
    eyebrow: 'FOR MUSLIM FAMILIES · AGES 4–14',
    heading: 'Faith that<br><em>grows with them.</em>',
    lead: 'Some children learn through a story, others through a lesson or a question at dinner. EduBuds brings them together in beautifully illustrated books that help your child understand Islam, love it and live it every day.',
    ctaPrimaryText: 'Find books for my child ↗',
    ctaPrimaryLink: '#grade-finder',
    ctaSecondaryText: 'See why parents choose us →',
    ctaSecondaryLink: '#why',
    trustPills: ['PRE-PRIMER – GRADE 7', '4 SERIES', 'NEP-ALIGNED TEXTBOOKS', 'HOME & SCHOOL']
  },
  stats: {
    stat1Num: '9', stat1Label: 'Learning + Grade Levels',
    stat2Num: '4', stat2Label: 'Book series',
    stat3Num: '30', stat3Label: 'Titles to explore',
    stat4Num: '1', stat4Label: 'Shared purpose'
  },
  marquee: {
    items: [
      '✦ &nbsp; Stories, lessons and everyday practice for young Muslims',
      'Pre-Primer – Grade 7 &nbsp; • &nbsp; 4 Series &nbsp; • &nbsp; Ages 4–14',
      'Islamic Studies &nbsp; · &nbsp; Prophet Stories &nbsp; · &nbsp; Quranic Stories &nbsp; · &nbsp; 20 Hadith Collection',
      'Knowledge · Practice · Character'
    ]
  },
  curriculum: {
    eyebrow: 'INSIDE OUR ISLAMIC STUDIES SERIES',
    heading: 'A complete journey,<br><em>thoughtfully woven.</em>',
    lead: 'Our step-by-step textbooks weave six strands of Islamic learning into every module. Across all nine learning levels, each year builds gently on the last.',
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
    lead: "Learning about Islam should reach the heart as well as the memory. Our lessons, stories and activities bring belief, worship, manners and Qur'anic understanding together, so children learn to live what they know.",
    pillars: [
      { icon: '📖', title: 'Rooted in Understanding', desc: 'Children learn the reasons behind what they believe, through clear lessons and stories they can picture, so it means more than words to memorise.' },
      { icon: '🌱', title: 'Habit, Worship & Daily Life', desc: "Du'as, prayer and good manners move off the page and into everyday routines, one small step at a time." },
      { icon: '✨', title: 'Character That Endures', desc: 'The goal of Islamic education is good character. We help children grow in kindness, honesty and quiet confidence in their faith.' }
    ]
  },
  parents: {
    eyebrow: 'FOR PARENTS & EDUCATORS',
    heading: 'Make space for<br><em>meaningful learning.</em>',
    lead: 'Read one story at bedtime, follow a full year of lessons, or teach a whole class. EduBuds gives you books that are easy to open and worth talking about, at home and at school.',
    cards: [
      { num: '01', title: 'Start anywhere', body: 'Begin with a single story or a full year of lessons. You can always add more as your child grows.' },
      { num: '02', title: 'Many ways to learn', body: 'Lessons, Prophet stories, Quranic stories, and hadith posters with activities, for children who learn differently.' },
      { num: '03', title: 'Support for teachers', body: "A teacher's manual for each grade guides every chapter: how to open the class, what to ask, and how to help children picture the lesson." },
      { num: '04', title: 'Beautiful by design', body: 'Fonts, spacing, colour and artwork are chosen with care for the way children read and think.' }
    ]
  },
  story: {
    heading: "Every child deserves to<br><em>fall in love with Islam.</em>",
    lead: "Our children's maths and science books are thoughtfully planned, beautifully designed and built to grow with them. We believe their Islamic education deserves the very same care. That belief is why EduBuds was born.",
    visionTitle: "A generation that knows, lives and loves its deen.",
    visionText: "Young Muslims who carry their faith with understanding, joy and quiet confidence — at home, at school and in the world.",
    missionTitle: "Give every child a way into Islam that suits how they learn.",
    missionText: "Stories, lessons and activities that parents and teachers can trust, and children genuinely enjoy.",
    promiseTitle: "Authentic, age-right and beautifully made.",
    promiseText: "Content rooted in the Qur'an and Sunnah, written in language children understand and illustrated so they remember."
  },
  team: {
    eyebrow: "THE PEOPLE BEHIND OUR BOOKS",
    heading: "Many hands,<br><em>one shared trust.</em>",
    lead: "These are some of the people who have helped bring EduBuds books to life. Each has taken on one or more parts of the work: shaping ideas, writing, directing, checking content or proofreading.",
    names: [
      "Safar Khan",
      "Shaykh Abdul Basit Sanabili Madani",
      "Hadiqa Yusuf Khan",
      "Dr. Akbar Shams Madani"
    ],
    note: "From Grade 1 upwards, our Islamic Studies textbooks are adapted from the works of Maulvi Abdul Aziz and others.",
    points: [
      {
        title: "Close to the Qur'an and Hadith",
        body: "This is one of our founding principles. We explain ideas by staying near the Qur'an and Hadith, and citing sources is our general practice."
      },
      {
        title: "Prophets shown with respect",
        body: "Our practice is to represent prophets by light, from head to toe."
      },
      {
        title: "NEP-aligned textbooks",
        body: "Our Islamic Studies textbooks carry the NEP Aligned mark and put understanding before memorising."
      }
    ]
  },
  general: {
    homeHeading: "Open a book.<br><em>Start a conversation.</em>",
    homeLead: "No teaching degree needed. EduBuds is designed so any parent can turn a few quiet minutes into a moment of connection — and a lesson that lasts far beyond the page.",
    catalogueHeading: "Multiple series.<br><em>One purpose.</em>",
    catalogueLead: "Stories of the Prophets, stories from the Qur'an, step-by-step Islamic Studies and hadith to live by. Choose one, or let them work together.",
    faqLead: "Wondering where to start, how to use the books in class, or how to order in India? Here are clear answers to the most common questions from parents and schools.",
    footerTagline: "Islamic learning for ages 4–14: stories, lessons and everyday practice."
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
    const merged = mergeContent(DEFAULT_CONTENT, dbContent);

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
