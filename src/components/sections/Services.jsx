import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Target, Sparkles, Code2, Palette, Lightbulb, ArrowUpRight, BookOpen, Megaphone, Star, MapPinned, Check, MessageCircle } from 'lucide-react';
import { useLang } from '../../i18n/LangContext';

const SLUGS = ['digital-marketing', 'media-production', 'software-development', 'public-relations', 'branding', 'business-development', 'offline-marketing', 'events-corporate-gifts'];
import FlipbookModal from '../common/LazyFlipbook';

const Services = () => {
    const [activeIndex, setActiveIndex] = useState(0);
    const [isFlipbookOpen, setIsFlipbookOpen] = useState(false);

    const { t, wa, lang } = useLang();
    const base = lang === 'en' ? '' : `/${lang}`;
    const icons = [<Target />, <Sparkles />, <Code2 />, <Megaphone />, <Palette />, <Lightbulb />, <MapPinned />, <Star />];
    const imgs = ["services/Digital-Marketing.webp", "services/Media-Production.webp", "services/Software-Solutions.webp", "services/Public-Relations---PR.webp", "services/Branding.webp", "services/Business-Development.webp", "services/Offline-Marketing.webp", "services/Events-Planning.webp"];
    const services = t.services.list.map((d, i) => ({
        ...d,
        id: String(i + 1).padStart(2, '0'),
        icon: icons[i],
        img: imgs[i],
        href: `${base}/services/${SLUGS[i]}/`,
    }));

    return (
        <section id="services" className="bg-[#fcfcf9] py-24 md:py-40 relative overflow-hidden">
            <div className="container px-6 mx-auto">

                {/* Header */}
                <div className="mb-20 md:mb-32 flex flex-col md:flex-row md:items-end justify-between gap-8">
                    <div className="max-w-4xl">
                        <span className="text-[#8ba888] uppercase tracking-[0.3em] text-xs font-bold mb-6 block">
                            {t.services.kicker}
                        </span>
                        <h2 className="text-5xl md:text-8xl font-serif text-[#111111] leading-[0.9]">
                            {t.services.title1} <br />
                            <span className="italic text-[#8ba888] ps-20 md:ps-32">{t.services.title2}</span>
                        </h2>
                        <p className="mt-8 text-dark/60 text-lg md:text-xl max-w-2xl leading-relaxed">{t.services.intro}</p>
                        <nav aria-label={t.services.hub} className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                            {services.map((s) => (
                                <a key={s.key} href={s.href} className="text-dark/50 hover:text-[#8ba888] underline decoration-[#8ba888]/30 underline-offset-4 transition-colors">{s.name}</a>
                            ))}
                        </nav>
                    </div>

                    <button
                        onClick={() => setIsFlipbookOpen(true)}
                        className="flex items-center justify-center gap-3 px-8 py-5 md:py-4 bg-[#111111] hover:bg-[#8ba888] text-white rounded-full transition-colors duration-500 shadow-xl group border border-white/10"
                    >
                        <BookOpen size={20} />
                        <span className="text-sm md:text-xs uppercase tracking-widest font-bold">{t.services.allServices}</span>
                        <ArrowUpRight size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                    </button>
                </div>

                {/* Interactive Accordion Gallery */}
                <div className="flex flex-col lg:flex-row gap-4 h-auto lg:h-[700px]">
                    {services.map((service, index) => (
                        <motion.div
                            key={index}
                            layout
                            onClick={() => setActiveIndex(index)}
                            onHoverStart={() => setActiveIndex(index)}
                            className={`relative overflow-hidden rounded-[2rem] cursor-pointer transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] ${activeIndex === index
                                ? 'lg:flex-[3] h-[500px] lg:h-auto bg-[#111111]'
                                : 'lg:flex-[1] h-[120px] lg:h-auto bg-white hover:bg-gray-50'
                                }`}
                        >
                            {/* Background Image (Visible only when active) */}
                            <AnimatePresence>
                                {activeIndex === index && (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 1.1 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0 }}
                                        transition={{ duration: 0.6 }}
                                        className="absolute inset-0 z-0"
                                    >
                                        <img
                                            src={`/assets/${service.img}`}
                                            alt={service.name}
                                            className="w-full h-full object-cover opacity-40 mix-blend-screen grayscale contrast-125"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-[#111111]/80 to-transparent" />
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Content Container */}
                            <div className="relative z-10 w-full h-full p-8 md:p-12 flex flex-col justify-between">

                                {/* Top: ID and Icon */}
                                <div className="flex items-center justify-between">
                                    <span className={`text-sm font-bold tracking-widest ${activeIndex === index ? 'text-[#8ba888]' : 'text-gray-300'}`}>
                                        / {service.id}
                                    </span>
                                    <div className={`${activeIndex === index ? 'text-white bg-[#8ba888]' : 'text-[#111111] bg-gray-100'} p-3 rounded-full transition-colors duration-500`}>
                                        {React.cloneElement(service.icon, { size: activeIndex === index ? 20 : 18 })}
                                    </div>
                                </div>

                                {/* Bottom: Title and Description */}
                                <div className="mt-auto">
                                    <h3
                                        className={`font-serif text-2xl md:text-4xl leading-tight mb-4 transition-colors duration-500 ${activeIndex === index
                                            ? 'text-white'
                                            : 'text-[#111111] opacity-60 absolute bottom-8 inset-x-8 text-xl md:text-2xl whitespace-nowrap overflow-hidden text-ellipsis lg:inset-x-auto lg:left-1/2 lg:-translate-x-1/2 lg:bottom-10 lg:[writing-mode:vertical-rl] lg:rotate-180 lg:text-2xl lg:overflow-visible'
                                            }`}
                                    >
                                        {service.name}
                                    </h3>
                                    {activeIndex === index && (
                                        <span className="block -mt-2 mb-4 text-[#8ba888] text-xs md:text-sm uppercase tracking-[0.25em]">{service.tag}</span>
                                    )}

                                    {/* Description (Only visible when active) */}
                                    <AnimatePresence>
                                        {activeIndex === index && (
                                            <motion.div
                                                initial={{ opacity: 0, height: 0, y: 20 }}
                                                animate={{ opacity: 1, height: 'auto', y: 0 }}
                                                exit={{ opacity: 0, height: 0, y: 20 }}
                                                className="overflow-hidden"
                                            >
                                                <p className="text-gray-300 text-base md:text-lg leading-relaxed max-w-md border-s border-[#8ba888]/50 ps-6">
                                                    {service.desc}
                                                </p>

                                                <ul className="mt-6 grid sm:grid-cols-2 gap-x-6 gap-y-2 max-w-lg">
                                                    {service.items.map((it) => (
                                                        <li key={it} className="flex items-center gap-2 text-sm text-gray-400">
                                                            <Check size={14} className="text-[#8ba888] shrink-0" />{it}
                                                        </li>
                                                    ))}
                                                </ul>

                                                <div className="flex flex-wrap items-center gap-3 mt-8">
                                                <a
                                                    href={wa(t.services.quoteMsg + service.name)}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    onClick={(e) => e.stopPropagation()}
                                                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#8ba888] text-black uppercase tracking-widest text-xs font-bold hover:bg-white transition-colors"
                                                >
                                                    <MessageCircle size={16} />
                                                    {t.services.quote}
                                                </a>
                                                <a
                                                    href={service.href}
                                                    onClick={(e) => e.stopPropagation()}
                                                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-white/30 text-white uppercase tracking-widest text-xs font-bold hover:bg-white hover:text-black transition-colors"
                                                >
                                                    {t.services.learnMore}
                                                    <ArrowUpRight size={16} />
                                                </a>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </div>

                        </motion.div>
                    ))}
                </div>
            </div>

            <FlipbookModal
                isOpen={isFlipbookOpen}
                onClose={() => setIsFlipbookOpen(false)}
                pdfUrl="/Maison_Tazuri_Services.pdf"
            />
        </section>
    );
};

export default Services;
