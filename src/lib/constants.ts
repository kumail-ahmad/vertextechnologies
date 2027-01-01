export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://vertextechnologies-henna.vercel.app'
).replace(/\/$/, '');

export const STORE_INFO = {
  name: 'Vertex Technologies',
  legalName: 'Vertex Technologies',
  tagline: 'Electronics, Robotics & Computer Hardware',
  address: 'Vertex Technologies, Barbar Shah, Srinagar, Jammu & Kashmir, India',
  shortAddress: 'Barbar Shah, Srinagar, Jammu & Kashmir',
  streetLocality: 'Barbar Shah',
  city: 'Srinagar',
  state: 'Jammu & Kashmir',
  country: 'India',
  phone: '+91 7006353517',
  phoneHref: 'tel:+917006353517',
  whatsappHref: 'https://wa.me/917006353517',
  email: 'ayaanyousuf333@gmail.com',
  emailHref: 'mailto:ayaanyousuf333@gmail.com',
  mapsUrl: 'https://maps.google.com/?q=Barbar+Shah,+Srinagar,+Jammu+and+Kashmir,+India',
  hours: 'Mon – Sat: 10:00 AM – 7:30 PM IST (Closed Sunday)',
  freeShippingThresholdInr: 1999,
  flatShippingInr: 99,
} as const;

// Only brands NOT currently stocked in SEED_PRODUCTS
export const COMING_SOON_BRANDS = [
  'HP',
  'Lenovo',
  'Arduino',
  'ASUS',
  'MSI',
  'Corsair',
  'Western Digital',
  'Cooler Master',
  'D-Link',
  'Netgear',
  'Intel',
  'AMD',
] as const;
