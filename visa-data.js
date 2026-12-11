/* =====================================================================
   VISA DATA – edit this file to change any visa page.
   Page URL pattern:  visa.html?v=<slug>   e.g. visa.html?v=australia
   The Australia requirements come from the original site. Every other
   country currently REUSES THE SAME LIST (TODO): requirements differ by
   embassy, so replace each one with its own list using the `docs` field.
   Photos: put files in images/visa/<slug>.jpg (homepage photos are used
   where the original site had them).
   ===================================================================== */
const VSITE = 'https://mytripstravelandtours.com/wp-content/uploads/2024/10/';

const VISA_DOCS = n => [
  `Duly accomplished and signed ${n} Visa Application Form`,
  '2 pcs. ID Picture with white background (Passport size) with SIGNATURE OVER PRINTED NAME at the back',
  'Photocopy of Passport (at least 6 Months Valid)',
  'Photocopy of Old passport and visas (if applicable)',
  'Original Bank Certificate',
  'Photocopy of Passbook',
  'Photocopy of Time Deposit (If any)',
  'Photocopy of Last 3 Months Bank Statement',
  'Photocopy of Last 3 Months Credit Card Statement',
  'Photocopy of Land Title Certificate',
  'Photocopy of Car Registration OR/PR',
  'Photocopy of Any Property Documents (If any)',
  'Photocopy of PSA Marriage Certificate (If traveling with spouse)',
  'Photocopy of PSA Birth Certificate (If traveling with children)',
  'Photocopy of PRC ID for professionals. (Doctors, Engineers, Accountants etc.)',
  'Photocopy of IBP ID for (Lawyers)',
  'Photocopy of Alien Certificate Registration/ACR (For Foreign Passport)',
  'Photocopy of Immigration Certificate of Residence/ICR (For Foreign Passport)',
  'Hotel confirmation/reservation',
  'Ticket Itinerary/Reservation'
];
const VISA_SPECIAL = [
  ['FOR EMPLOYEES', ['Original Employment Certificate stating your Position, Tenure of Service and Income w/Benefits.', 'Photocopy of Approved Leave of Absence', 'Photocopy of Company ID', 'Photocopy of Latest Income Tax Return']],
  ['FOR BUSINESS', ['Photocopy of Business Permit or Mayor’s Permit', 'Photocopy of DTI or SEC', 'Photocopy of Latest Income Tax Return']],
  ['FOR STUDENT', ['Original School Certificate', 'Photocopy of School ID', 'Photocopy of Registration form']],
  ['FOR RETIREE', ['Photocopy of senior citizen ID', 'Retirement certificate for early retiree']]
];
const VISA_NOTES = ['Additional requirements may be required by the embassy without prior notice.'];
const VISA_NOTICE = ['Processing time and fees are subject to change without prior notice.'];

const VISAS = {};
/* slug, name shown in the title, price (USD per person), photo.
   Prices from the homepage are real (Russia, Italy, Egypt, India, Japan, Schengen) and Australia
   ($310) is from its page. The rest use a $250 PLACEHOLDER – change them here. */
[
  ['australia', 'Australia', 310, ''],
  ['china', 'China', 250, ''],
  ['canada', 'Canada', 250, ''],
  ['egypt', 'Egypt', 90, 'egypt-650x450.jpg'],
  ['india', 'India', 90, 'india-650x450.jpg'],
  ['italy', 'Italy', 256, 'italy-2-650x450.jpg'],
  ['japan', 'Japan', 70, 'japan-650x450.jpg'],
  ['korea', 'Korean', 250, ''],
  ['new-zealand', 'New Zealand', 250, ''],
  ['russia', 'Russia', 250, 'russia-650x450.jpg'],
  ['schengen', 'Schengen', 356, 'schengen-1-650x450.jpg'],
  ['south-africa', 'South Africa', 250, ''],
  ['turkey', 'Turkey', 250, ''],
  ['uae', 'UAE', 250, ''],
  ['us', 'US', 250, '']
].forEach(([slug, name, price, img]) => {
  VISAS[slug] = {
    slug, name: name + ' Visa', place: name, price, time: '15-30 Days',
    image: img ? VSITE + img : `images/visa/${slug}.jpg`,
    docs: VISA_DOCS(name), special: VISA_SPECIAL, notes: VISA_NOTES, notice: VISA_NOTICE
  };
});
