/* =====================================================================
   OTHER SERVICES DATA – edit this file to change any service page.
   URL pattern:  services.html?s=<slug>   e.g. services.html?s=passport-assistance
   Photos: images/services/<slug>.jpg
   Only the Passport Assistance page was available to copy from. Its
   "Special Requirements" block is the same text as the visa pages (reused
   from visa-data.js). Every other service uses that same block as a
   STAND-IN until you send me or write its real content:
     special: [[heading, [items...]], ...]   notes: [...]   notice: [...]
   `field` adds an extra dropdown to the form (Passport Assistance has
   "Passport Type"); put its choices in `options`.
   ===================================================================== */
const SERVICES = {};
[
  ['van-bus-rental', 'Van & Bus Rental', 'fa-van-shuttle', '#2f6d7a', '#7fc4a0', 'bookings'],
  ['passport-assistance', 'Passport Assistance', 'fa-passport', '#1e3a8a', '#4c8fd6', 'info'],
  ['hotel-booking', 'Hotel Booking', 'fa-hotel', '#8a5a3c', '#e0b36a', 'bookings'],
  ['airline-ticketing-reservation', 'Airline Ticketing Reservation', 'fa-plane-departure', '#2a7fa8', '#8fd0e8', 'bookings'],
  ['customized-tour-booking', 'Customized Tour Booking', 'fa-map-location-dot', '#3a7d44', '#a8d672', 'bookings'],
  ['golf-tour', 'Golf Tour', 'fa-golf-ball-tee', '#2f7d32', '#9bd36d', 'bookings'],
  ['team-building-company-outing', 'Team Building / Company Outing', 'fa-people-group', '#c9822b', '#f5cf8a', 'bookings'],
  ['additional-services', 'Additional Services', 'fa-circle-plus', '#6a4a8a', '#d6a8e0', 'info']
].forEach(([slug, name, icon, c1, c2, to]) => {
  SERVICES[slug] = { slug, name, icon, c1, c2, to, special: VISA_SPECIAL, notes: [], notice: [], field: null };
});
SERVICES['passport-assistance'].field = { label: 'Passport Type', options: [] /* TODO: add the choices, e.g. ['...', '...'] */ };

/* =====================================================================
   FORM + PAGE CONTENT PER SERVICE (used by services.js and the FX form kit)
   lead  = one line under the title
   tips  = "Include in your inquiry" checklist
   form  = extra fields shown above the contact details. Types:
           text | date | select | chips | multi | seg | step | textarea
   Edit freely – every option list below is just a sensible default.
   ===================================================================== */
const SERVICE_FORMS = {
  'van-bus-rental': {
    lead: 'Tell us your route, date and group size and we will help arrange the right vehicle.',
    tips: ['Pick-up place and time', 'Destination or itinerary', 'Number of passengers', 'One-way, round trip or multi-day'],
    form: [
      { name: 'vehicle', label: 'Vehicle type', type: 'chips', options: [['Van', 'fa-van-shuttle'], ['Mini bus', 'fa-bus-simple'], ['Bus', 'fa-bus'], ['Not sure yet', 'fa-circle-question']] },
      { name: 'pickup', label: 'Pick-up place', type: 'text', icon: 'fa-location-dot', req: true },
      { name: 'dest', label: 'Destination', type: 'text', icon: 'fa-flag-checkered', req: true },
      { name: 'depart', label: 'Departure date', type: 'date', icon: 'fa-calendar-days', req: true, half: true },
      { name: 'ret', label: 'Return date', type: 'date', icon: 'fa-calendar-check', half: true, after: 'depart' },
      { name: 'pax', label: 'Passengers', type: 'step', icon: 'fa-users', min: 1, max: 80, value: 10 }
    ]
  },
  'passport-assistance': {
    lead: 'Share what kind of passport help you need and when you hope to travel.',
    tips: ['New, renewal or lost passport', 'Number of applicants', 'Planned travel date, if any', 'Best number to reach you'],
    form: [
      { name: 'ptype', label: 'Passport type', type: 'chips', req: true, options: [['New application', 'fa-file-circle-plus'], ['Renewal', 'fa-arrows-rotate'], ['Lost or damaged', 'fa-triangle-exclamation'], ['Not sure', 'fa-circle-question']] },
      { name: 'applicants', label: 'Applicants', type: 'step', icon: 'fa-users', min: 1, max: 30, value: 1, half: true },
      { name: 'travel', label: 'Planned travel date', type: 'date', icon: 'fa-plane-departure', half: true }
    ]
  },
  'hotel-booking': {
    lead: 'Tell us where you are staying and when, and we will look for options that fit.',
    tips: ['City or area', 'Check-in and check-out dates', 'Number of guests and rooms', 'Budget or hotel style'],
    form: [
      { name: 'dest', label: 'City or destination', type: 'text', icon: 'fa-location-dot', req: true },
      { name: 'depart', label: 'Check-in', type: 'date', icon: 'fa-calendar-days', req: true, half: true },
      { name: 'ret', label: 'Check-out', type: 'date', icon: 'fa-calendar-check', req: true, half: true, after: 'depart' },
      { name: 'guests', label: 'Guests', type: 'step', icon: 'fa-user-group', min: 1, max: 50, value: 2, half: true },
      { name: 'rooms', label: 'Rooms', type: 'step', icon: 'fa-bed', min: 1, max: 30, value: 1, half: true },
      { name: 'style', label: 'Hotel style', type: 'chips', options: [['Budget', 'fa-piggy-bank'], ['Mid-range', 'fa-hotel'], ['Premium', 'fa-gem'], ['Resort', 'fa-umbrella-beach']] }
    ]
  },
  'airline-ticketing-reservation': {
    lead: 'Give us your route and dates and we will check flight options for you.',
    tips: ['Departure and arrival cities', 'Travel dates (flexible or fixed)', 'Number of passengers', 'Preferred airline or cabin, if any'],
    form: [
      { name: 'trip', label: 'Trip type', type: 'seg', value: 'Round trip', options: ['Round trip', 'One way', 'Multi-city'] },
      { name: 'from', label: 'From', type: 'text', icon: 'fa-plane-departure', req: true, half: true },
      { name: 'to', label: 'To', type: 'text', icon: 'fa-plane-arrival', req: true, half: true },
      { name: 'depart', label: 'Depart', type: 'date', icon: 'fa-calendar-days', req: true, half: true },
      { name: 'ret', label: 'Return', type: 'date', icon: 'fa-calendar-check', half: true, after: 'depart' },
      { name: 'adults', label: 'Adults', type: 'step', icon: 'fa-user', min: 1, max: 30, value: 1, half: true },
      { name: 'children', label: 'Children', type: 'step', icon: 'fa-child-reaching', min: 0, max: 30, value: 0, half: true },
      { name: 'cabin', label: 'Cabin', type: 'chips', options: ['Economy', 'Premium economy', 'Business'] }
    ]
  },
  'customized-tour-booking': {
    lead: 'Dream up a trip and we will help shape it around your dates, budget and interests.',
    tips: ['Where you would like to go', 'How many days and travelers', 'Your interests and pace', 'A rough budget, if you have one'],
    form: [
      { name: 'dest', label: 'Where to?', type: 'text', icon: 'fa-map-location-dot', req: true },
      { name: 'depart', label: 'Preferred start date', type: 'date', icon: 'fa-calendar-days', half: true },
      { name: 'days', label: 'Days', type: 'step', icon: 'fa-sun', min: 1, max: 60, value: 4, half: true },
      { name: 'pax', label: 'Travelers', type: 'step', icon: 'fa-users', min: 1, max: 80, value: 2 },
      { name: 'interests', label: 'What do you enjoy?', type: 'multi', options: [['Beaches', 'fa-umbrella-beach'], ['Adventure', 'fa-person-hiking'], ['Culture', 'fa-landmark'], ['Food', 'fa-utensils'], ['Nature', 'fa-tree'], ['City life', 'fa-city'], ['Relaxing', 'fa-spa']] }
    ]
  },
  'golf-tour': {
    lead: 'Planning a round away? Share your group and preferred dates and we will take it from there.',
    tips: ['Preferred destination or course', 'Number of players', 'Dates and number of rounds', 'Accommodation needs'],
    form: [
      { name: 'dest', label: 'Destination or course', type: 'text', icon: 'fa-golf-ball-tee', req: true },
      { name: 'depart', label: 'Preferred date', type: 'date', icon: 'fa-calendar-days', req: true, half: true },
      { name: 'rounds', label: 'Rounds', type: 'step', icon: 'fa-flag', min: 1, max: 14, value: 1, half: true },
      { name: 'pax', label: 'Players', type: 'step', icon: 'fa-users', min: 1, max: 80, value: 4 },
      { name: 'extras', label: 'Also need', type: 'multi', options: [['Accommodation', 'fa-bed'], ['Transport', 'fa-van-shuttle'], ['Flights', 'fa-plane']] }
    ]
  },
  'team-building-company-outing': {
    lead: 'Tell us about your group and what you want out of the day and we will suggest a plan.',
    tips: ['Company or group name', 'Number of participants', 'Preferred date and location', 'Goals: bonding, training, fun'],
    form: [
      { name: 'org', label: 'Company or group', type: 'text', icon: 'fa-building', req: true },
      { name: 'pax', label: 'Participants', type: 'step', icon: 'fa-people-group', min: 5, max: 500, value: 20, half: true },
      { name: 'depart', label: 'Preferred date', type: 'date', icon: 'fa-calendar-days', half: true },
      { name: 'dest', label: 'Preferred location', type: 'text', icon: 'fa-location-dot' },
      { name: 'duration', label: 'Length', type: 'chips', options: ['Day trip', 'Overnight', '2+ nights'] },
      { name: 'goal', label: 'What is it for?', type: 'multi', options: [['Team bonding', 'fa-handshake'], ['Reward trip', 'fa-trophy'], ['Training', 'fa-chalkboard-user'], ['Just fun', 'fa-face-smile']] }
    ]
  },
  'additional-services': {
    lead: 'Need something that is not listed? Tell us what you have in mind.',
    tips: ['What you need help with', 'When you need it', 'Anything we should know up front'],
    form: [
      { name: 'about', label: 'What do you need?', type: 'text', icon: 'fa-circle-plus', req: true },
      { name: 'depart', label: 'When do you need it?', type: 'date', icon: 'fa-calendar-days' }
    ]
  }
};
Object.entries(SERVICE_FORMS).forEach(([k, v]) => Object.assign(SERVICES[k], v));
