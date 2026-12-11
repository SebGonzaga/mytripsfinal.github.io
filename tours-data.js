/* =====================================================================
   TOUR DATA – edit this file to change any tour page.
   Page URL pattern:  tour.html?t=<slug>   e.g. tour.html?t=boracay
   Every tour below except Baguio uses PLACEHOLDER text (marked TODO).
   Photos: put files in images/tours/<slug>-1.jpg ... <slug>-4.jpg
   ===================================================================== */
const SITE = 'https://mytripstravelandtours.com/wp-content/uploads/';
const TOURS = {};

/* Placeholder content used until you write the real thing (TODO per tour) */
const generic = (n, intl, nights = 2) => ({
  intro: `TODO: Describe ${n} here. Mention the best sights, what makes the trip special, and who it is for.`,
  included: [intl ? 'Airport Transfers' : 'Round-Trip Transfers', 'Accommodation W/ Breakfast', `Guided Tour Around ${n}`, 'Permits And Taxes'],
  excluded: ['Other Meals', 'Optional Activities', 'Personal Expenses'],
  highlights: [`TODO: First highlight of the ${n} tour.`, 'TODO: Second highlight.', 'TODO: Third highlight.'],
  days: Array.from({ length: nights + 1 }, (_, i) => ['Day ' + String(i + 1).padStart(2, '0'), ['TODO: Add the activities for this day.']])
});

/* slug, name, price (USD per person), nights, card image shown on the homepage (if known) */
[
  ['baguio', 'Baguio', 780, 2, '2024/10/baguio1-650x450.jpg'],
  ['bohol', 'Bohol', 350, 2, '2024/10/bohol1-650x450.jpg'],
  ['boracay', 'Boracay', 780, 2, ''],
  ['calatagan-batangas', 'Calatagan Batangas', 780, 2, ''],
  ['cebu', 'Cebu', 780, 2, ''],
  ['coron', 'Coron', 780, 2, ''],
  ['el-nido', 'El Nido', 780, 2, ''],
  ['ilocos', 'Ilocos', 859, 2, '2024/10/ilocos4-650x450.jpg'],
  ['iloilo-and-guimaras', 'Iloilo and Guimaras', 320, 2, '2024/10/iloilo2-650x450.jpg'],
  ['manila', 'Manila', 780, 2, ''],
  ['okada', 'Okada', 780, 2, ''],
  ['puerto-princesa', 'Puerto Princesa', 430, 2, '2024/10/pp4-650x450.jpg'],
  ['siargao', 'Siargao', 780, 2, '']
].forEach(([slug, name, price, nights, card]) => {
  TOURS[slug] = {
    slug, region: 'dom', name: name + ' Tour Package', place: name, price, child: price, nights, max: 30, country: 'Philippines',
    images: [...(card ? [SITE + card] : []), ...[1, 2, 3, 4, 5].map(i => `images/tours/${slug}-${i}.jpg`)].slice(0, 5),
    ...generic(name, false, nights)
  };
});


/* ---------- INTERNATIONAL TOURS ----------
   Prices that appear on the homepage are real; China, Indonesia, Malaysia,
   Taiwan and Turkey use a $850 PLACEHOLDER – change them below. */
[
  ['china', 'China', 850, 3, ''],
  ['hong-kong', 'Hong Kong', 236, 2, '2024/10/t2-5-650x450.jpg'],
  ['indonesia', 'Indonesia', 850, 3, ''],
  ['japan', 'Japan', 1079, 4, '2024/10/t2-4-650x450.jpg'],
  ['korea', 'Korea', 978, 4, '2024/10/t5-7-650x450.jpg'],
  ['malaysia', 'Malaysia', 850, 3, ''],
  ['singapore', 'Singapore', 299, 2, '2024/10/t1-2-650x450.jpg'],
  ['taiwan', 'Taiwan', 850, 3, ''],
  ['thailand', 'Thailand', 738, 3, '2024/10/t4-650x450.jpg'],
  ['turkey', 'Turkey', 850, 3, ''],
  ['vietnam', 'Vietnam', 850, 3, '2024/10/t3-6-650x450.jpg']
].forEach(([slug, name, price, nights, card]) => {
  TOURS[slug] = {
    slug, region: 'int', name: name + ' Tour Package', place: name, price, child: price, nights, max: 30, country: name,
    images: [...(card ? [SITE + card] : []), ...[1, 2, 3, 4, 5].map(i => `images/tours/${slug}-${i}.jpg`)].slice(0, 5),
    ...generic(name, true, nights)
  };
});

/* ---------- GROUP DEPARTURES ----------
   URL: tour.html?t=group-<slug>   e.g. tour.html?t=group-australia
   Australia: price/nights are real. Every other group tour uses PLACEHOLDER
   price and length (international $3586 / 9 nights, local $780 / 2 nights). */
const GSITE = SITE + '2024/11/';
[
  // slug, name, country, price, nights, first photo (homepage destination photos, if known)
  ['australia', 'Australia', 'Australia', 3586, 9, GSITE + 'aus1.jpg'],
  ['bali-indonesia', 'Bali, Indonesia', 'Indonesia', 3586, 9, ''],
  ['china', 'China', 'China', 3586, 9, ''],
  ['europe', 'Europe', 'Europe', 3586, 9, GSITE + 'eur4.jpg'],
  ['hokkaido-japan', 'Hokkaido, Japan', 'Japan', 3586, 9, ''],
  ['holy-land', 'Holy Land', 'Holy Land', 3586, 9, GSITE + 'hl2.jpg'],
  ['hong-kong', 'Hong Kong', 'Hong Kong', 3586, 9, ''],
  ['india', 'India', 'India', 3586, 9, GSITE + 'india1.jpg'],
  ['korea', 'Korea', 'Korea', 3586, 9, ''],
  ['seoul-and-busan', 'Seoul and Busan', 'Korea', 3586, 9, ''],
  ['singapore-and-kuala-lumpur', 'Singapore and Kuala Lumpur', 'Singapore / Malaysia', 3586, 9, ''],
  ['south-africa', 'South Africa', 'South Africa', 3586, 9, ''],
  ['spain-and-portugal', 'Spain and Portugal', 'Spain / Portugal', 3586, 9, GSITE + 'spain1.jpg'],
  ['taiwan', 'Taiwan', 'Taiwan', 3586, 9, ''],
  ['thailand', 'Thailand', 'Thailand', 3586, 9, ''],
  ['vietnam', 'Vietnam', 'Vietnam', 3586, 9, '']
].forEach(([slug, name, country, price, nights, card]) => addGroup('gi', slug, name, country, price, nights, card));
[
  ['banaue-rice-terraces', 'Banaue Rice Terraces'], ['boracay', 'Boracay'], ['bicol', 'Bicol'], ['coron', 'Coron'], ['davao', 'Davao'],
  ['el-nido', 'El Nido'], ['intramuros', 'Intramuros'], ['sagada', 'Sagada'], ['tagaytay-with-taal-volcano', 'Tagaytay with Taal Volcano']
].forEach(([slug, name]) => addGroup('gl', slug, name, 'Philippines', 780, 2, ''));

function addGroup(region, slug, name, country, price, nights, card) {
  const id = 'group-' + slug;
  TOURS[id] = {
    slug: id, region, name: name + ' Group Tour Package', place: name, price, child: price, nights, max: 30, country,
    images: [...(card ? [card] : []), ...[1, 2, 3, 4, 5].map(i => `images/tours/${id}-${i}.jpg`)].slice(0, 5),
    ...generic(name, region === 'gi', nights)
  };
}

/* ---------- BAGUIO (real content from the original site) ---------- */
Object.assign(TOURS.baguio, {
  intro: 'Baguio, known as the “Summer Capital of the Philippines,” is a vibrant city situated in the mountains of Northern Luzon. Renowned for its cool climate, lush pine trees, and rich cultural heritage, it attracts visitors seeking a refreshing escape. Key highlights include Burnham Park, Mines View Park, Baguio Cathedral, and the bustling Night Market. Baguio also hosts the famous Panagbenga Festival, celebrating local flowers and culture. Its unique blend of nature, art, and local cuisine makes it a must-visit destination.',
  included: ['Round-Trip Air-Conditioned Van Transfers', '2 Nights Accommodation W/ Breakfast', 'Tour Around Baguio City (See Below Sites To Visit)', 'Gas, Toll Gate Fee And Parking Fee', 'Driver’s Meal, Accommodation', 'Permits And Taxes'],
  excluded: ['Other Meals', 'Optional Activities', 'Northern Blossom Flower Farm Entrance: 250/Pax', 'Christmas Village Entrance (Adult: 120, Child: 80)'],
  highlights: ['Enjoy The Cool Climate, Lush Greenery, And Stunning Mountain Views Throughout Your Trip.', 'Immerse Yourself In Baguio’s Rich Culture Through Its Art, Food, And Festivals.', 'Don’t Miss Trying Local Specialties, Especially Strawberries And Other Cordilleran Delicacies.'],
  days: [
    ['Day 00', ['1100PM Assembly At Pick Up Location', '1130PM ETD To Baguio']],
    ['Day 01', ['TODO: Add the activities for this day.']],
    ['Day 02', ['TODO: Add the activities for this day.']],
    ['Day 03', ['TODO: Add the activities for this day.']]
  ]
});
