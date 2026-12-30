// Everything the client will need to supply or change lives in this file.

export const site = {
  name: 'Fake Muscles Fitness Gym',
  tiktok: 'mrfakemuscles',
  // WhatsApp number in international format, digits only (for example 18681234567).
  // While it is empty, the booking button scrolls to the Visit section instead.
  whatsapp: '',
  address: ['#7 Recreation Rd', "D'Abadie, Trinidad"],
  maps: 'https://www.google.com/maps/search/?api=1&query=7+Recreation+Rd+D%27Abadie+Trinidad',
  hours: '[YOUR OPENING HOURS]',
};

export const passes = [
  { label: 'Day', price: '$50', per: 'Pay as you go', blurb: 'Walk in, lift, leave stronger.' },
  { label: 'Week', price: '$150', per: 'About $21 a day', blurb: 'Seven days to find out you like it here.' },
  { label: 'Month', price: '$400', per: 'About $13 a day', blurb: 'A full month. This is where results start.' },
  { label: 'Student', price: '$300', per: 'Student rate', blurb: 'Books are heavy. So are we.' },
];

// The pass that is selected when the page loads (Month).
export const startPass = 2;

export const coaching = [
  { name: '1-on-1 coaching', text: 'Your programme, your pace, my full attention. And yes, you are doing your last set.', price: '[YOUR PRICE]' },
  { name: 'Powerlifting prep', text: 'Squat, bench and deadlift built for the platform, by someone who still competes on it.', price: '[YOUR PRICE]' },
  { name: 'Beginner start', text: 'Never touched a barbell? Good. Quick, simple full-body sessions with nobody watching.', price: '[YOUR PRICE]' },
];

// TikTok videos. `id` is the number at the end of the video link.
// Covers are public/images/reel-1.jpg to reel-5.jpg, in this order.
export const reels = [
  { id: '7637333714103487752', cap: 'POV: You can’t afford personal training', views: '305.6K' },
  { id: '7634725776595684626', cap: 'POV: Your trainer asks where you feel it', views: '134K' },
  { id: '7640961159075548423', cap: 'POV: Your quiet client speaks for the first time', views: '34.9K' },
  { id: '7656215126156086535', cap: 'POV: Your client isn’t funny but their personal training fee is due', views: '13.2K' },
  { id: '7709298539884465426', cap: 'POV: Your trainer is always on his phone', views: '11.2K' },
];

const wa = (text: string) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;

export const bookLink = (pass: string) =>
  site.whatsapp ? wa(`Hi, I would like to book the ${pass} pass.`) : '#visit';

export const visitLink = site.whatsapp ? wa('Hi, I would like to come and see the gym.') : 'https://wa.me/';
