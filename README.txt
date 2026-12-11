MYTRIPS website replica (plain HTML / CSS / JS)
================================================
Open index.html in a browser (or upload the whole folder to GitHub Pages / Vercel).

PAGES
  index.html      Homepage
  about.html      About
  media.html      Media (events, awards, gallery, videos)
  contact.html    Contact (Batangas + Laoag, form, map)
  tour.html       Tour / group tour detail template   -> tour.html?t=<slug>
  visa.html       Visa detail template                -> visa.html?v=<slug>
  services.html   Other services template             -> services.html?s=<slug>

EDIT CONTENT HERE (no HTML needed)
  tours-data.js    all domestic, international and group tours (prices, text, itinerary)
  visa-data.js     all visa pages (prices, required documents)
  service-data.js  other services pages
  media.js         events, awards, gallery and video lists (top of file)
  contact.js       branch phone numbers, emails, addresses (top of file)

Anything marked TODO is a placeholder you need to replace.

IMAGES (all optional - colored blocks show until you add them)
  images/hero-1.jpg ... hero-7.jpg   homepage slider
  images/team-1.jpg ... team-4.jpg, about-team.jpg   About page
  images/upcoming-poster.jpg, award-1..3.jpg, media-1..12.jpg   Media page
  images/tours/<slug>-1.jpg ... -5.jpg   tour pages
  images/visa/<slug>.jpg                visa pages
  images/services/<slug>.jpg            service pages
Some photos and the logo are still loaded from the original site's address;
download them and change the paths before going live.

FORMS
  The contact, tour booking, visa and service forms open the visitor's email
  app (mailto). To receive real submissions, connect a form service or backend.
