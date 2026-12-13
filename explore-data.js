/* =====================================================================
   explore-data.js – data for the Explore globe page (explore.html)
   - EX.origin   : where distances are measured from when the visitor has not shared a location
   - EX.dests    : the destinations that have MyTrips packages (matched to TOURS automatically by tour.country)
   - EX.tourXY   : latitude/longitude of every tour (add a line when you add a tour)
   - EX.cities   : extra places people can search for
   ===================================================================== */
const EX = {
  origin: { name: 'MyTrips office · Santo Tomas, Batangas', lat: 14.1078, lon: 121.1414 },

  /* country text used in tours-data.js -> destination id(s) */
  countryToDest: { 'Philippines': ['philippines'], 'China': ['china'], 'Hong Kong': ['hong-kong'], 'Indonesia': ['indonesia'], 'Japan': ['japan'], 'Korea': ['korea'], 'Malaysia': ['malaysia'], 'Singapore': ['singapore'], 'Taiwan': ['taiwan'], 'Thailand': ['thailand'], 'Turkey': ['turkey'], 'Vietnam': ['vietnam'], 'Australia': ['australia'], 'Europe': ['europe'], 'Holy Land': ['holy-land'], 'India': ['india'], 'South Africa': ['south-africa'], 'Singapore / Malaysia': ['singapore', 'malaysia'], 'Spain / Portugal': ['spain-portugal'] },

  /* ll = where the globe flies to and where distance is measured; countries = outlines to light up (names from the map data) */
  dests: [
    { id: 'philippines', name: 'Philippines', ll: [14.5995, 120.9842], countries: ['Philippines'] },
    { id: 'japan', name: 'Japan', ll: [35.6762, 139.6503], countries: ['Japan'] },
    { id: 'korea', name: 'Korea', ll: [37.5665, 126.978], countries: ['South Korea'] },
    { id: 'china', name: 'China', ll: [39.9042, 116.4074], countries: ['China'] },
    { id: 'hong-kong', name: 'Hong Kong', ll: [22.3193, 114.1694], countries: [], virtual: true },
    { id: 'taiwan', name: 'Taiwan', ll: [25.033, 121.5654], countries: ['Taiwan'] },
    { id: 'singapore', name: 'Singapore', ll: [1.3521, 103.8198], countries: [], virtual: true },
    { id: 'malaysia', name: 'Malaysia', ll: [3.139, 101.6869], countries: ['Malaysia'] },
    { id: 'thailand', name: 'Thailand', ll: [13.7563, 100.5018], countries: ['Thailand'] },
    { id: 'vietnam', name: 'Vietnam', ll: [21.0278, 105.8342], countries: ['Vietnam'] },
    { id: 'indonesia', name: 'Indonesia', ll: [-6.2088, 106.8456], countries: ['Indonesia'] },
    { id: 'india', name: 'India', ll: [28.6139, 77.209], countries: ['India'] },
    { id: 'turkey', name: 'Turkey', ll: [41.0082, 28.9784], countries: ['Turkey'] },
    { id: 'holy-land', name: 'Holy Land', ll: [31.7683, 35.2137], countries: ['Israel', 'Palestine'] },
    { id: 'europe', name: 'Europe', ll: [48.8566, 2.3522], countries: [], virtual: true },
    { id: 'spain-portugal', name: 'Spain & Portugal', ll: [40.4168, -3.7038], countries: ['Spain', 'Portugal'] },
    { id: 'south-africa', name: 'South Africa', ll: [-33.9249, 18.4241], countries: ['South Africa'] },
    { id: 'australia', name: 'Australia', ll: [-33.8688, 151.2093], countries: ['Australia'] }
  ],

  tourXY: {
    'baguio': [16.4023, 120.596], 'bohol': [9.85, 124.1435], 'boracay': [11.9674, 121.9248], 'calatagan-batangas': [13.8326, 120.6317], 'cebu': [10.3157, 123.8854],
    'coron': [11.9986, 120.2043], 'el-nido': [11.1784, 119.3932], 'ilocos': [18.1978, 120.5936], 'iloilo-and-guimaras': [10.7202, 122.5621], 'manila': [14.5995, 120.9842],
    'okada': [14.519, 120.983], 'puerto-princesa': [9.7392, 118.7353], 'siargao': [9.8482, 126.0458],
    'china': [39.9042, 116.4074], 'hong-kong': [22.3193, 114.1694], 'indonesia': [-6.2088, 106.8456], 'japan': [35.6762, 139.6503], 'korea': [37.5665, 126.978],
    'malaysia': [3.139, 101.6869], 'singapore': [1.3521, 103.8198], 'taiwan': [25.033, 121.5654], 'thailand': [13.7563, 100.5018], 'turkey': [41.0082, 28.9784], 'vietnam': [21.0278, 105.8342],
    'group-australia': [-33.8688, 151.2093], 'group-bali-indonesia': [-8.4095, 115.1889], 'group-china': [39.9042, 116.4074], 'group-europe': [48.8566, 2.3522],
    'group-hokkaido-japan': [43.0618, 141.3545], 'group-holy-land': [31.7683, 35.2137], 'group-hong-kong': [22.3193, 114.1694], 'group-india': [28.6139, 77.209],
    'group-korea': [37.5665, 126.978], 'group-seoul-and-busan': [35.1796, 129.0756], 'group-singapore-and-kuala-lumpur': [3.139, 101.6869], 'group-south-africa': [-33.9249, 18.4241],
    'group-spain-and-portugal': [40.4168, -3.7038], 'group-taiwan': [25.033, 121.5654], 'group-thailand': [13.7563, 100.5018], 'group-vietnam': [21.0278, 105.8342],
    'group-banaue-rice-terraces': [16.9226, 121.0597], 'group-boracay': [11.9674, 121.9248], 'group-bicol': [13.1391, 123.7438], 'group-coron': [11.9986, 120.2043],
    'group-davao': [7.1907, 125.4553], 'group-el-nido': [11.1784, 119.3932], 'group-intramuros': [14.5896, 120.9747], 'group-sagada': [17.0833, 120.9], 'group-tagaytay-with-taal-volcano': [14.1153, 120.9621]
  },

  /* [name, lat, lon] – extra searchable places */
  cities: [
    ['Tokyo', 35.6762, 139.6503], ['Osaka', 34.6937, 135.5023], ['Kyoto', 35.0116, 135.7681], ['Sapporo', 43.0618, 141.3545], ['Seoul', 37.5665, 126.978], ['Busan', 35.1796, 129.0756], ['Jeju', 33.4996, 126.5312],
    ['Beijing', 39.9042, 116.4074], ['Shanghai', 31.2304, 121.4737], ['Macau', 22.1987, 113.5439], ['Taipei', 25.033, 121.5654], ['Bangkok', 13.7563, 100.5018], ['Phuket', 7.8804, 98.3923], ['Chiang Mai', 18.7883, 98.9853],
    ['Hanoi', 21.0278, 105.8342], ['Ho Chi Minh City', 10.8231, 106.6297], ['Da Nang', 16.0544, 108.2022], ['Kuala Lumpur', 3.139, 101.6869], ['Jakarta', -6.2088, 106.8456], ['Bali', -8.4095, 115.1889],
    ['Phnom Penh', 11.5564, 104.9282], ['Siem Reap', 13.3671, 103.8448], ['Vientiane', 17.9757, 102.6331], ['Yangon', 16.8409, 96.1735], ['Kathmandu', 27.7172, 85.324], ['Delhi', 28.6139, 77.209], ['Mumbai', 19.076, 72.8777], ['Agra', 27.1767, 78.0081],
    ['Colombo', 6.9271, 79.8612], ['Male, Maldives', 4.1755, 73.5093], ['Dubai', 25.2048, 55.2708], ['Abu Dhabi', 24.4539, 54.3773], ['Doha', 25.2854, 51.531], ['Istanbul', 41.0082, 28.9784], ['Cappadocia', 38.6431, 34.8289], ['Cairo', 30.0444, 31.2357],
    ['Jerusalem', 31.7683, 35.2137], ['Paris', 48.8566, 2.3522], ['London', 51.5072, -0.1276], ['Rome', 41.9028, 12.4964], ['Venice', 45.4408, 12.3155], ['Barcelona', 41.3874, 2.1686], ['Madrid', 40.4168, -3.7038], ['Lisbon', 38.7223, -9.1393],
    ['Amsterdam', 52.3676, 4.9041], ['Zurich', 47.3769, 8.5417], ['Berlin', 52.52, 13.405], ['Prague', 50.0755, 14.4378], ['Vienna', 48.2082, 16.3738], ['Athens', 37.9838, 23.7275], ['Santorini', 36.3932, 25.4615], ['Reykjavik', 64.1466, -21.9426], ['Moscow', 55.7558, 37.6173],
    ['New York', 40.7128, -74.006], ['Los Angeles', 34.0522, -118.2437], ['San Francisco', 37.7749, -122.4194], ['Las Vegas', 36.1699, -115.1398], ['Honolulu', 21.3069, -157.8583], ['Toronto', 43.6532, -79.3832], ['Vancouver', 49.2827, -123.1207],
    ['Mexico City', 19.4326, -99.1332], ['Rio de Janeiro', -22.9068, -43.1729], ['Buenos Aires', -34.6037, -58.3816], ['Lima', -12.0464, -77.0428], ['Sydney', -33.8688, 151.2093], ['Melbourne', -37.8136, 144.9631], ['Gold Coast', -28.0167, 153.4],
    ['Auckland', -36.8485, 174.7633], ['Queenstown', -45.0312, 168.6626], ['Cape Town', -33.9249, 18.4241], ['Nairobi', -1.2921, 36.8219], ['Marrakech', 31.6295, -7.9811], ['Guam', 13.4443, 144.7937], ['Saipan', 15.1778, 145.751], ['Palau', 7.515, 134.5825]
  ],
  aliases: { 'usa': 'United States of America', 'united states': 'United States of America', 'america': 'United States of America', 'uk': 'United Kingdom', 'england': 'United Kingdom', 'uae': 'United Arab Emirates', 'korea': 'South Korea', 'czech republic': 'Czechia', 'holland': 'Netherlands', 'burma': 'Myanmar' }
};
