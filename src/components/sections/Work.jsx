import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, X, ChevronLeft, ChevronRight, MessageCircle, ArrowUpRight } from 'lucide-react';
import { useLang } from '../../i18n/LangContext';
import { CLIENTS, allItems, LINK_LABELS } from '../../data/work';

const ClientLinks = ({ client, className = '' }) => (
    client.links ? (
        <div className={`flex flex-wrap gap-2 ${className}`} dir="ltr">
            {Object.entries(client.links).map(([k, href]) => (
                <a key={k} href={href} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-white/20 text-white/80 hover:bg-white hover:text-black text-[11px] font-semibold transition-colors">
                    {LINK_LABELS[k]} <ArrowUpRight size={12} />
                </a>
            ))}
        </div>
    ) : null
);

const PAGE = 12;
const src = (id, ext) => `/assets/work/${id}${ext}`;

// Muted preview that plays only while on screen.
const ReelPreview = ({ item }) => {
    const ref = useRef(null);
    useEffect(() => {
        const v = ref.current;
        if (!v || !('IntersectionObserver' in window)) return undefined;
        const io = new IntersectionObserver(([e]) => {
            if (e.isIntersecting) { v.play().catch(() => {}); } else { v.pause(); }
        }, { threshold: 0.55 });
        io.observe(v);
        return () => io.disconnect();
    }, []);
    return (
        <video
            ref={ref}
            className="w-full h-full object-cover"
            src={src(item.id, '.mp4')}
            poster={src(item.id, '.webp')}
            muted
            loop
            playsInline
            preload="none"
        />
    );
};

const Tile = ({ item, lang, onOpen }) => {
    const isVideo = item.type === 'video';
    const ratio = isVideo ? (item.wide ? 'aspect-video' : 'aspect-[9/16]') : 'aspect-[4/5]';
    return (
        <motion.button
            layout
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.5 }}
            onClick={onOpen}
            className={`group relative block w-full mb-4 break-inside-avoid overflow-hidden rounded-[1.25rem] bg-white/5 ${ratio} cursor-pointer text-start`}
            aria-label={`${item.client.name[lang]} — ${item.client.sector[lang]}`}
        >
            {isVideo ? (
                <ReelPreview item={item} />
            ) : (
                <img
                    src={src(item.id, '-s.webp')}
                    alt={`${item.client.name[lang]} — ${item.client.sector[lang]}`}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/0 to-black/0 opacity-80 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-500" />
            <div className="absolute bottom-0 inset-x-0 p-4 md:p-5 translate-y-0 md:translate-y-3 md:group-hover:translate-y-0 md:opacity-0 md:group-hover:opacity-100 transition-all duration-500">
                <span className="block text-white font-serif text-lg md:text-xl leading-tight">{item.client.name[lang]}</span>
                <span className="block text-[#8ba888] text-[10px] uppercase tracking-[0.2em] mt-1">{item.client.sector[lang]}</span>
            </div>
            {isVideo && (
                <span className="absolute top-3 end-3 w-9 h-9 rounded-full bg-black/50 backdrop-blur flex items-center justify-center text-white">
                    <Play size={14} fill="currentColor" />
                </span>
            )}
        </motion.button>
    );
};

const Lightbox = ({ items, index, setIndex, lang, t, wa }) => {
    const item = items[index];
    const close = useCallback(() => setIndex(null), [setIndex]);
    const step = useCallback((d) => setIndex((i) => (i + d + items.length) % items.length), [items.length, setIndex]);

    useEffect(() => {
        const onKey = (e) => {
            if (e.key === 'Escape') close();
            if (e.key === 'ArrowRight') step(document.dir === 'rtl' ? -1 : 1);
            if (e.key === 'ArrowLeft') step(document.dir === 'rtl' ? 1 : -1);
        };
        window.addEventListener('keydown', onKey);
        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
    }, [close, step]);

    if (!item) return null;
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/95 flex flex-col items-center justify-center p-4 md:p-10"
            onClick={close}
            role="dialog"
            aria-modal="true"
        >
            <button onClick={close} aria-label="Close" className="absolute top-5 end-5 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center z-10">
                <X size={22} />
            </button>
            <button onClick={(e) => { e.stopPropagation(); step(-1); }} aria-label="Previous" className="absolute start-3 md:start-8 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center z-10">
                <ChevronLeft size={22} className="rtl:rotate-180" />
            </button>
            <button onClick={(e) => { e.stopPropagation(); step(1); }} aria-label="Next" className="absolute end-3 md:end-8 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center z-10">
                <ChevronRight size={22} className="rtl:rotate-180" />
            </button>

            <div className="max-h-[78vh] max-w-full flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
                {item.type === 'video' ? (
                    <video
                        key={item.id}
                        src={src(item.id, '.mp4')}
                        poster={src(item.id, '.webp')}
                        className="max-h-[78vh] max-w-full rounded-2xl"
                        controls
                        autoPlay
                        playsInline
                    />
                ) : (
                    <img key={item.id} src={src(item.id, '.webp')} alt={item.client.name[lang]} className="max-h-[78vh] max-w-full rounded-2xl object-contain" />
                )}
            </div>

            <div className="mt-5 text-center" onClick={(e) => e.stopPropagation()}>
                <p className="text-white font-serif text-2xl">{item.client.name[lang]}</p>
                <p className="text-[#8ba888] text-xs uppercase tracking-[0.25em] mt-1">{item.client.sector[lang]}</p>
                <ClientLinks client={item.client} className="justify-center mt-3" />
                <a
                    href={wa(t.work.likeMsg)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 mt-4 px-5 py-2.5 rounded-full bg-[#8ba888] text-black text-xs font-bold uppercase tracking-widest hover:bg-white transition-colors"
                >
                    <MessageCircle size={15} /> {t.work.like}
                </a>
            </div>
        </motion.div>
    );
};

const Work = () => {
    const { t, lang, wa } = useLang();
    const [filter, setFilter] = useState('all');
    const [shown, setShown] = useState(PAGE);
    const [open, setOpen] = useState(null);

    const items = useMemo(() => {
        if (filter === 'all') return allItems();
        const c = CLIENTS.find((x) => x.key === filter);
        return c.items.map((it) => ({ ...it, client: c }));
    }, [filter]);
    const visible = items.slice(0, shown);

    const choose = (k) => { setFilter(k); setShown(PAGE); };

    return (
        <section id="work" className="bg-[#0a0a0a] text-white py-24 md:py-40 relative overflow-hidden">
            <div className="container px-6 mx-auto relative z-10">
                <div className="mb-12 md:mb-16 max-w-4xl">
                    <span className="text-[#8ba888] uppercase tracking-[0.3em] text-xs font-bold mb-6 block">{t.work.kicker}</span>
                    <h2 className="text-5xl md:text-8xl font-serif leading-[0.9]">
                        {t.work.title1} <span className="italic text-[#8ba888]">{t.work.title2}</span>
                    </h2>
                    <p className="mt-8 text-white/60 text-lg md:text-xl max-w-2xl leading-relaxed">{t.work.intro}</p>
                </div>

                {/* Client filter */}
                <div className="flex gap-2 overflow-x-auto pb-4 mb-8 -mx-6 px-6 md:mx-0 md:px-0 md:flex-wrap [scrollbar-width:none]">
                    {[{ key: 'all', label: t.work.all }, ...CLIENTS.map((c) => ({ key: c.key, label: c.name[lang] }))].map((f) => (
                        <button
                            key={f.key}
                            onClick={() => choose(f.key)}
                            className={`shrink-0 px-5 py-2.5 rounded-full text-xs md:text-sm transition-colors border ${filter === f.key ? 'bg-[#8ba888] border-[#8ba888] text-black font-bold' : 'border-white/15 text-white/70 hover:border-white/40 hover:text-white'}`}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>

                {filter !== 'all' && (() => {
                    const c = CLIENTS.find((x) => x.key === filter);
                    return (
                        <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
                            <div>
                                <p className="font-serif text-3xl md:text-4xl">{c.name[lang]}</p>
                                <p className="text-[#8ba888] text-xs uppercase tracking-[0.25em] mt-1">{c.sector[lang]}</p>
                            </div>
                            <ClientLinks client={c} />
                        </div>
                    );
                })()}

                {/* Grid */}
                <motion.div layout className="columns-2 md:columns-3 lg:columns-4 gap-4">
                    <AnimatePresence mode="popLayout">
                        {visible.map((it) => (
                            <Tile key={`${filter}-${it.id}`} item={it} lang={lang} onOpen={() => setOpen(items.indexOf(it))} />
                        ))}
                    </AnimatePresence>
                </motion.div>

                <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
                    {shown < items.length && (
                        <button
                            onClick={() => setShown((s) => s + PAGE)}
                            className="px-8 py-4 rounded-full border border-white/20 hover:bg-white hover:text-black text-xs uppercase tracking-widest font-bold transition-colors"
                        >
                            {t.work.more}
                        </button>
                    )}
                    <a
                        href={`${lang === 'en' ? '' : `/${lang}`}/work/`}
                        className="px-8 py-4 rounded-full border border-white/20 hover:bg-white hover:text-black text-xs uppercase tracking-widest font-bold transition-colors"
                    >
                        {t.work.page}
                    </a>
                    <a
                        href={wa(t.work.likeMsg)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#8ba888] text-black text-xs uppercase tracking-widest font-bold hover:bg-white transition-colors"
                    >
                        <MessageCircle size={16} /> {t.work.cta}
                    </a>
                </div>
            </div>

            <AnimatePresence>
                {open !== null && (
                    <Lightbox items={items} index={open} setIndex={setOpen} lang={lang} t={t} wa={wa} />
                )}
            </AnimatePresence>

            <div className="absolute -top-40 -end-40 w-[50vw] h-[50vw] bg-[#8ba888]/10 rounded-full blur-[160px] pointer-events-none" />
        </section>
    );
};

export default Work;
