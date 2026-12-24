// Name, address, phone and opening hours in one place. Google compares them with the Business
// Profile and with directories, so they have to be the same on every page.
export const SITE_URL = 'https://www.mietservice24.com'

export const business = {
  name: 'Lück Mietservice 24',
  phone: '+49 (0) 33206 21 935',
  phoneHref: 'tel:+493320621935',
  phoneInternational: '+493320621935',
  email: 'info@mietservice24.com',
  street: 'Berliner Allee 63',
  zip: '14547',
  town: 'Beelitz',
  district: 'Fichtenwalde',
  // Entrance of Berliner Allee 63 (OpenStreetMap)
  latitude: 52.27646,
  longitude: 12.89373,
  routeHref: 'https://www.google.com/maps/dir/?api=1&destination=Berliner+Allee+63%2C+14547+Beelitz',
  openingHours: [
    { label: 'Mo–Fr', days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '07:00', closes: '18:00' },
    { label: 'Sa', days: ['Saturday'], opens: '08:00', closes: '16:00' },
  ],
}

// Shown by both forms when lib/form-limits.ts turns a request down
export const TOO_MANY_REQUESTS = `Gerade sind zu viele Anfragen eingegangen. Bitte versuchen Sie es später noch einmal oder rufen Sie uns an: ${business.phone}`
