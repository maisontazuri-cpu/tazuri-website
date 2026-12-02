import React, { createContext, useContext, useEffect, useMemo } from 'react';
import { STRINGS, LANGS } from './strings';
import { WA_NUMBER } from '../config/site';

const detectLang = () => {
    const seg = window.location.pathname.split('/')[1];
    return STRINGS[seg] ? seg : 'en';
};

const LangContext = createContext(null);

export const LangProvider = ({ children }) => {
    const lang = useMemo(detectLang, []);
    const t = STRINGS[lang];
    const dir = lang === 'ar' ? 'rtl' : 'ltr';

    useEffect(() => {
        document.documentElement.lang = lang;
        document.documentElement.dir = dir;
        const canonical = document.querySelector('link[rel="canonical"]');
        if (canonical) canonical.href = `https://tazuri.net${lang === 'en' ? '/' : `/${lang}/`}`;
        if (lang === 'ar') document.title = 'تازوري | فوتوشوت، بودكاست، ريلز وبراندنج في القاهرة — ميزون تازوري';
        if (lang === 'fr') document.title = 'TAZURI | Shootings, podcasts & reels au Caire — Maison Tazuri';
    }, [lang, dir]);

    const value = useMemo(() => ({
        lang, dir, t,
        wa: (text) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text || t.waDefault)}`,
    }), [lang, dir, t]);

    return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
};

export const useLang = () => useContext(LangContext);

export const LangSwitcher = ({ className = '', dark = false }) => {
    const { lang } = useLang();
    return (
        <div className={`flex items-center gap-1 ${className}`} dir="ltr">
            {LANGS.map((l) => (
                <a
                    key={l.code}
                    href={l.path}
                    hrefLang={l.code}
                    aria-label={STRINGS[l.code].langName}
                    className={`min-w-8 h-8 px-2 rounded-full flex items-center justify-center text-[11px] font-bold transition-colors ${
                        l.code === lang
                            ? 'bg-[#8ba888] text-white'
                            : dark ? 'text-white/60 hover:text-white' : 'text-dark/50 hover:text-dark'
                    }`}
                >
                    {l.label}
                </a>
            ))}
        </div>
    );
};
