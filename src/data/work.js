// Client work shown in the "Selected Work" section and the client logo strip.
// Files live in /public/assets/work (designs: <id>.webp + <id>-s.webp, reels: <id>.mp4 + <id>.webp poster)
// and /public/assets/clients (<key>.webp logos).

const img = (id) => ({ type: 'img', id });
const reel = (id, wide = false) => ({ type: 'video', id, wide });

export const CLIENTS = [
    {
        key: 'nasg',
        name: { en: 'NasG', ar: 'نسج', fr: 'NasG' },
        sector: { en: 'Fashion', ar: 'فاشون', fr: 'Mode' },
        items: [reel('nasg-r1'), img('nasg-1'), reel('nasg-r3'), img('nasg-2'), reel('nasg-r2', true), img('nasg-3')],
    },
    {
        key: 'us-online-pharmacy',
        name: { en: 'US Online Pharmacy', ar: 'US Online Pharmacy', fr: 'US Online Pharmacy' },
        sector: { en: 'Pharmacy', ar: 'صيدلية أونلاين', fr: 'Pharmacie en ligne' },
        items: [img('us-online-pharmacy-1'), reel('us-online-pharmacy-r1'), img('us-online-pharmacy-2'), img('us-online-pharmacy-3'), img('us-online-pharmacy-4'), img('us-online-pharmacy-5'), img('us-online-pharmacy-6'), img('us-online-pharmacy-7'), img('us-online-pharmacy-8'), img('us-online-pharmacy-9')],
    },
    {
        key: 'iki-dost',
        name: { en: 'iki dost', ar: 'iki dost', fr: 'iki dost' },
        sector: { en: 'Handmade bags & accessories', ar: 'شنط وإكسسوارات هاند ميد', fr: 'Sacs & accessoires faits main' },
        items: [reel('iki-dost-r1'), img('iki-dost-1'), img('iki-dost-2'), reel('iki-dost-r2'), img('iki-dost-3')],
    },
    {
        key: 'shady-abdo',
        name: { en: 'Shady Abdo Beauty Center', ar: 'شادي عبده بيوتي سنتر', fr: 'Shady Abdo Beauty Center' },
        sector: { en: 'Beauty center', ar: 'بيوتي سنتر', fr: 'Centre de beauté' },
        items: [reel('shady-abdo-r2'), img('shady-abdo-1'), img('shady-abdo-2'), reel('shady-abdo-r1'), img('shady-abdo-3'), reel('shady-abdo-r3')],
    },
    {
        key: 'elegant-care',
        name: { en: 'Elegant Care Medical Group', ar: 'Elegant Care Medical Group', fr: 'Elegant Care Medical Group' },
        sector: { en: 'Healthcare', ar: 'رعاية طبية', fr: 'Santé' },
        items: [img('elegant-care-1'), img('elegant-care-2'), img('elegant-care-3')],
    },
    {
        key: 'moataz-shalaby',
        name: { en: 'Moataz Shalaby', ar: 'معتز شلبي', fr: 'Moataz Shalaby' },
        sector: { en: 'Personal brand', ar: 'براند شخصي', fr: 'Marque personnelle' },
        items: [img('moataz-shalaby-1'), img('moataz-shalaby-2'), img('moataz-shalaby-3')],
    },
    {
        key: 'enas-kamel',
        name: { en: 'Enas Ibrahim Kamel Law Firm', ar: 'مكتب إيناس إبراهيم كامل', fr: 'Cabinet Enas Ibrahim Kamel' },
        sector: { en: 'Law firm', ar: 'محاماة', fr: "Cabinet d'avocats" },
        items: [reel('enas-kamel-r1'), img('enas-kamel-1'), img('enas-kamel-2'), reel('enas-kamel-r2'), img('enas-kamel-3'), img('enas-kamel-4')],
    },
    {
        key: 'shishakana',
        name: { en: 'Shishakana', ar: 'شيشاكانا', fr: 'Shishakana' },
        sector: { en: 'Café & restaurant', ar: 'كافيه ومطعم', fr: 'Café-restaurant' },
        items: [img('shishakana-1'), img('shishakana-2'), img('shishakana-3'), img('shishakana-4')],
    },
    {
        key: 'podcast',
        name: { en: 'Video podcast', ar: 'بودكاست فيديو', fr: 'Podcast vidéo' },
        sector: { en: 'Tazuri production', ar: 'إنتاج تازوري', fr: 'Production Tazuri' },
        items: [reel('podcast-r1')],
    },
];

// Logos for the moving strip (order = display order).
export const LOGOS = [
    { key: 'nasg', name: 'NasG' },
    { key: 'elegant-care', name: 'Elegant Care Medical Group' },
    { key: 'us-online-pharmacy', name: 'US Online Pharmacy' },
    { key: 'iki-dost', name: 'iki dost' },
    { key: 'shady-abdo', name: 'Shady Abdo Beauty Center' },
    { key: 'moataz-shalaby', name: 'Moataz Shalaby' },
    { key: 'ellens-clinics', name: "Ellen's Clinics" },
    { key: 'shishakana', name: 'Shishakana' },
    { key: 'enas-kamel', name: 'Enas Ibrahim Kamel' },
    { key: 'vetra', name: 'Vetra' },
    { key: 'bait-cast', name: 'Bait Cast' },
];

// Mix the clients' items so the "All" view alternates between brands.
export const allItems = () => {
    const queues = CLIENTS.map((c) => c.items.map((it) => ({ ...it, client: c })));
    const out = [];
    while (queues.some((q) => q.length)) queues.forEach((q) => q.length && out.push(q.shift()));
    return out;
};
