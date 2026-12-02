// Single source of truth for Tazuri contact details and links.
export const PHONE_E164 = '+201505901225';
export const PHONE_DISPLAY = '+20 150 590 1225';
export const EMAIL = 'Voyage@tazuri.net';
export const ADDRESS = '12 El-Fareek Mahmoud Shoukry St, Kobry El Kobba, Heliopolis, Cairo';
export const HOURS = 'Sat – Thu · 9:00 am – 7:00 pm';

export const WA_NUMBER = '201505901225';
const WA_BASE = `https://wa.me/${WA_NUMBER}`;
export const waLink = (text) => `${WA_BASE}?text=${encodeURIComponent(text)}`;
export const WA_CONSULT = waLink("Hi Tazuri, I'd like a free consultation for my brand");
export const WA_TALK = waLink("Hi Tazuri, I'd like to talk about my brand");

export const SOCIALS = [
    { name: 'Facebook', href: 'https://www.facebook.com/profile.php?id=61586878486769' },
    { name: 'Instagram', href: 'https://www.instagram.com/maisontazuri/' },
    { name: 'LinkedIn', href: 'https://www.linkedin.com/company/maisontazuri/' },
    { name: 'TikTok', href: 'https://www.tiktok.com/@maisontazuri' },
];
