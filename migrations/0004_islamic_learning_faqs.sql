-- Replaces the six original seed FAQs with the current set, so the CMS shows what the site shows.
-- Run once, and only while the seed FAQs are unedited: it deletes them by exact question.
-- Until it runs, the public site already serves the new FAQs from api/faqs.js.
BEGIN;
DELETE FROM faqs WHERE question IN (
  'What age or grade levels does the EduBuds curriculum cover?',
  'How can schools or madrasahs adopt the EduBuds curriculum for classrooms?',
  'Are the books available for individual parents and homeschoolers?',
  'What series are included in EduBuds?',
  'Where are orders dispatched from and how long does delivery take?',
  'How do I get in touch for bulk orders or custom inquiries?'
);
INSERT INTO faqs (question, answer, order_index, is_published) VALUES
  ('What does EduBuds offer?',
   'EduBuds makes Islamic learning books for children aged 4 to 14, for home and school. There are four series: Islamic Studies textbooks, Prophet Stories, Quranic Stories, and the 20 Hadith Collection of posters and activities. You can use one on its own or combine them.', 1, true),
  ('Which ages and grades are the books for?',
   'Our books are made for children aged about 4 to 14. The Islamic Studies textbooks start at Pre-Primer 1 and follow school grades, and higher grades are in production. The catalogue always shows the levels available now. Storybooks are not tied to a grade, so choose by your child''s reading level and interest.', 2, true),
  ('Where should we start?',
   'If your child loves stories, begin with a single Prophet or Quranic story. If you want a structured path, choose the Islamic Studies book for your child''s level. Not sure? Message us on WhatsApp at +91 92223 15006 with your child''s age and we will suggest a starting point.', 3, true),
  ('What do the Islamic Studies textbooks cover?',
   'Each level brings together six strands: belief, worship and daily practice, du''as, etiquettes and character, history and biographies, and an introduction to tafseer. Each year builds on the one before it.', 4, true),
  ('Can parents use the books at home without teaching experience?',
   'Yes. The books use clear language and illustrations so you can read together, talk about it and try one small thing in daily life. Individual books and boxed sets can be delivered to your home in India.', 5, true),
  ('What support do schools, madrasahs and maktabs receive?',
   'We provide a teacher''s manual for each grade, with guidance for every chapter on how to open the class, what to ask students and visualisation techniques. Bulk order discounts and sample inspection copies are also available. Message us on WhatsApp at +91 92223 15006 or email support@edubuds.in.', 6, true),
  ('How are prophets and people illustrated in the books?',
   'Prophets are represented only by light, from head to toe. When we illustrate other people, we aim to leave out their facial features.', 7, true),
  ('How do I order EduBuds books in India?',
   'Browse the catalogue on edubuds.in, choose your books and tap "Enquire on WhatsApp", or email support@edubuds.in. Our team will confirm availability, price and delivery.', 8, true),
  ('Where are books dispatched from and how long does delivery take?',
   'Orders are dispatched from Maharashtra, India, through tracked courier partners. Deliveries typically reach metro cities within 2–4 business days and other regions across India within 4–7 business days.', 9, true);
COMMIT;
