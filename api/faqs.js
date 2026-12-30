import { getAllFaqs } from '../lib/db.js';
import { areSeedFaqs } from '../lib/retired-copy.js';

export const DEFAULT_FAQS = [
  {
    id: 1,
    question: "What does EduBuds offer?",
    answer: "EduBuds makes Islamic learning books for children aged 4 to 14, for home and school. There are four series: Islamic Studies textbooks, Prophet Stories, Quranic Stories, and the 20 Hadith Collection of posters and activities. You can use one on its own or combine them.",
    orderIndex: 1,
    isPublished: true
  },
  {
    id: 2,
    question: "What makes EduBuds different?",
    answer: "Staying close to the Qur'an and Hadith is one of our founding principles. When we explain an idea or draw out a lesson, we begin there, and citing our sources is our general practice. Where a reference would break the flow of a story, we may leave it off the page, and teachers are advised to bring it naturally into the conversation.",
    orderIndex: 2,
    isPublished: true
  },
  {
    id: 3,
    question: "Which ages and grades are the books for?",
    answer: "Our books are made for children aged about 4 to 14. The Islamic Studies textbooks start at Pre-Primer 1 and follow school grades, and higher grades are in production. The catalogue always shows the levels available now. Storybooks are not tied to a grade, so choose by your child's reading level and interest.",
    orderIndex: 3,
    isPublished: true
  },
  {
    id: 4,
    question: "Where should we start?",
    answer: "If your child loves stories, begin with a single Prophet or Quranic story. If you want a structured path, choose the Islamic Studies book for your child's level. Not sure? Message us on WhatsApp at +91 92223 15006 with your child's age and we will suggest a starting point.",
    orderIndex: 4,
    isPublished: true
  },
  {
    id: 5,
    question: "What do the Islamic Studies textbooks cover?",
    answer: "Each level brings together six strands: belief, worship and daily practice, du'as, etiquettes and character, history and biographies, and an introduction to tafseer. Each year builds on the one before it.",
    orderIndex: 5,
    isPublished: true
  },
  {
    id: 6,
    question: "Can parents use the books at home without teaching experience?",
    answer: "Yes. The books use clear language and illustrations so you can read together, talk about it and try one small thing in daily life. Individual books and boxed sets can be delivered to your home in India.",
    orderIndex: 6,
    isPublished: true
  },
  {
    id: 7,
    question: "What support do schools, madrasahs and maktabs receive?",
    answer: "We provide a teacher's manual for each grade, with guidance for every chapter on how to open the class, what to ask students and visualisation techniques. Bulk order discounts and sample inspection copies are also available. Message us on WhatsApp at +91 92223 15006 or email support@edubuds.in.",
    orderIndex: 7,
    isPublished: true
  },
  {
    id: 8,
    question: "Are EduBuds books aligned with NEP 2020?",
    answer: "Our Islamic Studies textbooks, from Pre-Primer to the highest grade published, carry the NEP Aligned mark. The National Education Policy 2020 encourages understanding over rote learning, and learning through activity and discussion, and the textbooks are designed in that spirit. This is our own alignment and not a government certification.",
    orderIndex: 8,
    isPublished: true
  },
  {
    id: 9,
    question: "Who prepares and checks the content?",
    answer: "EduBuds books are published by Maktabah As-Sunnah. People who have contributed to the work include Safar Khan, Shaykh Abdul Basit Sanabili Madani, Hadiqa Yusuf Khan and Dr. Akbar Shams Madani. Each has helped in one or more ways, such as shaping ideas, writing, directing, checking content or proofreading. From Grade 1 upwards, the Islamic Studies textbooks are adapted from the works of Maulvi Abdul Aziz and others.",
    orderIndex: 9,
    isPublished: true
  },
  {
    id: 10,
    question: "How are prophets and people illustrated in the books?",
    answer: "Our practice is to represent prophets by light, from head to toe. For other people, we aim to leave out facial features.",
    orderIndex: 10,
    isPublished: true
  },
  {
    id: 11,
    question: "How do I order EduBuds books in India?",
    answer: "Browse the catalogue on edubuds.in, choose your books and tap \"Enquire on WhatsApp\", or email support@edubuds.in. Our team will confirm availability, price and delivery.",
    orderIndex: 11,
    isPublished: true
  },
  {
    id: 12,
    question: "Where are books dispatched from and how long does delivery take?",
    answer: "Orders are dispatched from Maharashtra, India, through tracked courier partners. Deliveries typically reach metro cities within 2–4 business days and other regions across India within 4–7 business days.",
    orderIndex: 12,
    isPublished: true
  }
];

/**
 * Public API: GET /api/faqs
 * Delivers published FAQs with Edge caching.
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
    const faqs = await getAllFaqs(true);
    const result = faqs && faqs.length > 0 && !areSeedFaqs(faqs) ? faqs : DEFAULT_FAQS;

    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=30, stale-while-revalidate=86400');
    return res.status(200).json({ faqs: result });
  } catch (err) {
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=30, stale-while-revalidate=60');
    return res.status(200).json({ faqs: DEFAULT_FAQS });
  }
}
