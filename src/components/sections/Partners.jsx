import React from 'react';
import { motion } from 'framer-motion';
import { useLang } from '../../i18n/LangContext';
import { LOGOS } from '../../data/work';

const Partners = () => {
    const { t } = useLang();
    return (
        <section id="partners" className="bg-[#fcfcf9] py-24 md:py-40 relative overflow-hidden">
            <div className="container px-6 md:px-8 relative z-10">

                {/* Header */}
                <div className="text-center mb-16 md:mb-24">
                    <motion.span
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="text-[#8ba888] uppercase tracking-[0.3em] text-xs font-bold mb-4 block"
                    >
                        {t.partners.kicker}
                    </motion.span>
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className="text-4xl md:text-7xl font-serif text-[#111111]"
                    >
                        {t.partners.title1} <span className="italic text-[#8ba888]">{t.partners.title2}</span>
                    </motion.h2>
                </div>

                {/* Client logos — two rows moving in opposite directions */}
                <div className="space-y-5 md:space-y-6 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]" dir="ltr">
                    {[LOGOS, [...LOGOS].reverse()].map((row, r) => (
                        <div key={r} className="overflow-hidden">
                            <div className={`flex w-max gap-5 md:gap-6 ${r ? 'tz-marquee-rev' : 'tz-marquee'}`}>
                                {[...row, ...row].map((l, i) => (
                                    <div key={`${l.key}-${i}`} className="w-40 h-24 md:w-56 md:h-32 shrink-0 rounded-2xl md:rounded-3xl bg-white border border-black/5 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.12)] flex items-center justify-center p-5 md:p-7 group">
                                        <img
                                            src={`/assets/clients/${l.key}.webp`}
                                            alt={i < row.length ? l.name : ''}
                                            loading="lazy"
                                            className="max-w-full max-h-full object-contain grayscale opacity-70 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-500"
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
                <p className="text-center text-dark/50 mt-10 text-sm md:text-base">{t.partners.alt}</p>
            </div>

            {/* Background Decoration */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] bg-[#8ba888]/5 rounded-full blur-[150px] pointer-events-none z-0" />
        </section>
    );
};

export default Partners;
