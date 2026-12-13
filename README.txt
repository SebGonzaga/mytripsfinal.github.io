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


DESIGN UPGRADE (new files)
  polish.css   design layer loaded last on every page (page banner, speed-dial, form kit, tour/visa/services/contact styles)
  polish.js    scroll progress bar, contact speed-dial (call / WhatsApp / email / Facebook), call-to-action band, working home search panel
  fx.js        shared inquiry-form kit (floating labels, chips, steppers, email + WhatsApp send, boarding-pass confirmation)
               -> WhatsApp number is set at the top of fx.js (FX.cfg.wa = 639999954234). Change it if your WhatsApp number differs.
  service-data.js now also holds SERVICE_FORMS: the lead line, "include in your inquiry" list and form fields for each service.
  The Requirements block on a services page only shows when that service has its own content (Passport Assistance does).

INTRO ANIMATION
  index.html has an #intro block right after <body> (animated logo reveal, plays once per browser tab session).
  Remove that block and the <script> under it to turn it off. Styles are at the bottom of polish.css.

SITE SEARCH
  Magnifier button in the header (also in the floating contact menu). Shortcuts: Ctrl/Cmd+K or "/".
  Searches all tours, visas, services and pages straight from tours-data.js, visa-data.js and service-data.js,
  so anything you add there is searchable automatically. Extra page shortcuts: PAGES list at the bottom of polish.js.
  Any page also accepts ?search=japan to open the search with a query.

EXPLORE GLOBE (explore.html)
  Spin/zoom globe, tap a country or glowing tour dot, or search any country / city / tour. The globe flies there, draws the
  route from the visitor (or the Santo Tomas office) and shows distance, estimated flight time, scenery and your packages.
  "Tripi" the green bird flies out of the header logo, guides the visitor and asks permission to use their location.
  Files: explore.html, explore.css, explore.js, explore-data.js (tour coordinates + places), geolib.js (d3-geo), world-data.js (map outlines).
  When you add a tour in tours-data.js, add its latitude/longitude to EX.tourXY in explore-data.js so it gets a dot on the globe.
  The bird (SVG) is in explore.html; its colours/animations are in explore.css (.bird, .b-*).
