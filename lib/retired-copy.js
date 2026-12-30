/**
 * Original seed copy that the site has moved on from ("Islamic Studies curriculum" positioning).
 *
 * The database still holds these rows and would otherwise override the current defaults.
 * A stored field is skipped only while it still equals its seed text (grade numbers aside,
 * since those are filled in from the catalogue). Anything edited in the CMS always wins.
 */
const RETIRED_CONTENT = {
  "hero.eyebrow": [
    "\"more than books\""
  ],
  "hero.heading": [
    "\"islamic studies.<br><em>made complete.</em>\""
  ],
  "hero.lead": [
    "\"give islamic learning the same thoughtful structure as any other school subject. edubuds brings knowledge, practice, and character together — across three carefully crafted series, designed to grow with your child from grade # all the way to grade #.\"",
    "\"edubuds is a joyful, beautifully illustrated islamic studies programme from grade # all the way to grade #. it helps your child understand what they believe, live it every day, and grow into someone who shines with good character — one story, one du'a, one lesson at a time.\""
  ],
  "hero.ctaPrimaryText": [
    "\"explore the curriculum ↗\""
  ],
  "hero.ctaPrimaryLink": [
    "\"#curriculum\""
  ],
  "hero.ctaSecondaryText": [
    "\"browse the books →\""
  ],
  "hero.ctaSecondaryLink": [
    "\"#books\""
  ],
  "hero.trustPills": [
    "[\"pre-primer – grade #\",\"3 series\",\"one journey\"]",
    "[\"pre-primer – grade #\",\"3 series\",\"home & school\"]"
  ],
  "marquee.items": [
    "[\"✦ &nbsp; a complete islamic studies programme for growing minds\",\"pre-primer – grade # &nbsp; • &nbsp; 3 series &nbsp; • &nbsp; one connected journey\",\"islamic studies &nbsp; · &nbsp; prophet stories &nbsp; · &nbsp; 20 hadith collection\",\"knowledge · practice · character\"]"
  ],
  "curriculum.eyebrow": [
    "\"the edubuds curriculum\""
  ],
  "curriculum.lead": [
    "\"across all # levels, six essential strands of islamic learning are carefully balanced throughout every module — creating variety, depth, and continuity in a single connected programme.\""
  ],
  "approach.lead": [
    "\"we believe islamic studies should be more than isolated lessons. edubuds is designed to bring beliefs, actions, supplications, manners, stories, and qur'anic understanding into a connected learning experience — one that shapes the whole child, not just their answers.\""
  ],
  "approach.pillars": [
    "[{\"desc\":\"structured learning across # levels — every concept building on the last.\",\"icon\":\"📖\",\"title\":\"meaningful knowledge\"},{\"desc\":\"six strands woven through every module, connecting belief to daily life.\",\"icon\":\"🌱\",\"title\":\"everyday practice\"},{\"desc\":\"learning that shapes who children are — not just what they can recall.\",\"icon\":\"✨\",\"title\":\"lasting character\"}]",
    "[{\"icon\":\"📖\",\"title\":\"meaningful knowledge\",\"desc\":\"structured learning across # levels — every concept building on the last.\"},{\"icon\":\"🌱\",\"title\":\"everyday practice\",\"desc\":\"six strands woven through every module, connecting belief to daily life.\"},{\"icon\":\"✨\",\"title\":\"lasting character\",\"desc\":\"learning that shapes who children are — not just what they can recall.\"}]"
  ],
  "parents.lead": [
    "\"you already think carefully about your child's education. edubuds brings that same intentionality to islamic studies — a clear curriculum framework that supports teaching, conversation, and growth far beyond the page.\""
  ],
  "parents.cards": [
    "[{\"num\":\"01\",\"body\":\"understand the full journey from grade # through grade # — no guesswork.\",\"title\":\"clear progression\"},{\"num\":\"02\",\"body\":\"six strands woven through every grade — belief, action, du'as, etiquettes, history, and qur'an.\",\"title\":\"balanced learning\"},{\"num\":\"03\",\"body\":\"books designed to connect understanding with practice — and practice with character.\",\"title\":\"learning that lasts\"},{\"num\":\"04\",\"body\":\"carefully illustrated, clearly laid out — because how something looks shapes how it's received.\",\"title\":\"beautiful by design\"}]",
    "[{\"num\":\"01\",\"title\":\"clear progression\",\"body\":\"understand the full journey from grade # through grade # — no guesswork.\"},{\"num\":\"02\",\"title\":\"balanced learning\",\"body\":\"six strands woven through every grade — belief, action, du'as, etiquettes, history, and qur'an.\"},{\"num\":\"03\",\"title\":\"learning that lasts\",\"body\":\"books designed to connect understanding with practice — and practice with character.\"},{\"num\":\"04\",\"title\":\"beautiful by design\",\"body\":\"carefully illustrated, clearly laid out — because how something looks shapes how it's received.\"}]"
  ]
};

const RETIRED_STAT_LABELS = ['Learning strands', 'Connected programme'];

const RETIRED_FAQS = [
  [
    "What age or grade levels does the EduBuds curriculum cover?",
    "EduBuds is structured sequentially from Grade 1 through Grade 9 (covering children aged 6 to 15), progressively expanding their Islamic understanding as their cognitive abilities develop."
  ],
  [
    "How can schools or madrasahs adopt the EduBuds curriculum for classrooms?",
    "We offer comprehensive institutional adoption packages including teacher lesson guides, student textbooks, and school-wide bulk order discounts. Contact us directly on WhatsApp at +91 92223 15006 or email support@edubuds.in to request sample inspection copies."
  ],
  [
    "Are the books available for individual parents and homeschoolers?",
    "Yes, absolutely! Individual books and boxed sets are available for home delivery across India. You can select your desired books and tap \"Enquire on WhatsApp\" for direct ordering and fast doorstep shipping."
  ],
  [
    "What series are included in EduBuds?",
    "EduBuds currently comprises three core series: 1) The Islamic Studies Core Curriculum (Grades 1–9), 2) Prophet Stories (10 beautifully illustrated stories), and 3) The 20 Hadith Collection for Young Learners."
  ],
  [
    "Where are orders dispatched from and how long does delivery take?",
    "All orders are dispatched from our publishing house in India via tracked courier partners. Metro deliveries typically arrive within 2–4 business days, and other regions within 4–7 business days."
  ],
  [
    "How do I get in touch for bulk orders or custom inquiries?",
    "You can message our publishing team on WhatsApp at +91 92223 15006 (fastest response) or email support@edubuds.in. We are happy to assist parents, teachers, and school administrators."
  ]
];

const RETIRED_SETTINGS = {
  site_title: /^EduBuds — Learn\. Grow\. Shine\.$/,
  site_description: /^EduBuds — a complete Islamic Studies curriculum for Grades 1–9\./,
};

export const CURRENT_SETTINGS = {
  site_title: "EduBuds | Islamic Learning Books for Kids: Stories, Lessons & Activities, Ages 4–14",
  site_description: 'EduBuds — Islamic learning for ages 4–14, through stories, lessons and everyday practice. Learn. Grow. Shine.',
};

const RETIRED_SERIES = {
  tagline: /^A complete curriculum — /,
  description: /^A carefully structured Islamic Studies programme that grows with the learner\./,
};

const CURRENT_SERIES = {
  tagline: 'Step-by-step textbooks — Pre-Primer – Grade 7',
  description: "Step-by-step Islamic Studies textbooks that grow with your child from Pre-Primer upwards. Each level has four modules that weave together belief, action, du'as, etiquettes, history and Qur'anic understanding. NEP aligned.",
};

const normalise = (value) =>
  JSON.stringify(value)
    .replace(/(Grade \d+|Pre-Primer) (through|all the way to) Grade \d+/gi, 'Grade # $2 Grade #')
    .replace(/Grade \d+/gi, 'Grade #')
    .replace(/Grades \d+[-–]\d+/gi, 'Pre-Primer – Grade #')
    .replace(/\b(seven|eight|nine|ten|eleven|twelve) (grades|learning levels)/gi, '# levels')
    .toLowerCase();

const isRetiredField = (section, key, value) =>
  value == null || (RETIRED_CONTENT[`${section}.${key}`] || []).includes(normalise(value));

const isRetiredStats = (section, fields) =>
  section === 'stats' &&
  RETIRED_STAT_LABELS.includes(fields.stat3Label) &&
  RETIRED_STAT_LABELS.includes(fields.stat4Label);

/** Lay stored CMS content over the defaults, ignoring untouched seed text. */
export function mergeContent(defaults, stored) {
  const merged = structuredClone(defaults);
  for (const [section, fields] of Object.entries(stored || {})) {
    if (!fields || typeof fields !== 'object' || isRetiredStats(section, fields)) continue;
    merged[section] = merged[section] || {};
    for (const [key, value] of Object.entries(fields)) {
      if (!isRetiredField(section, key, value)) merged[section][key] = value;
    }
  }
  return merged;
}

/** Sections whose stored row is missing, incomplete, or still holds seed text. */
export function outdatedSections(defaults, stored) {
  return Object.keys(defaults).filter((section) => {
    const fields = stored?.[section];
    if (!fields || typeof fields !== 'object' || isRetiredStats(section, fields)) return true;
    return Object.keys(defaults[section]).some((key) => isRetiredField(section, key, fields[key]));
  });
}

/** True while the FAQ table holds nothing but the original seed questions and answers. */
export function areSeedFaqs(faqs) {
  return faqs.every((f) => RETIRED_FAQS.some(([q, a]) => q === f.question && a === f.answer));
}

export function currentSetting(key, stored) {
  return stored && !RETIRED_SETTINGS[key].test(stored) ? stored : CURRENT_SETTINGS[key];
}

/** The Islamic Studies series row with seed text replaced; other series are returned untouched. */
export function currentSeries(series) {
  if (series.id !== 'islamic-studies') return series;
  const next = { ...series };
  for (const key of Object.keys(CURRENT_SERIES)) {
    if (!series[key] || RETIRED_SERIES[key].test(series[key])) next[key] = CURRENT_SERIES[key];
  }
  return next;
}
