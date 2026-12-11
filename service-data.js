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
