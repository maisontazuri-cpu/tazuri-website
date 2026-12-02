import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Check, MessageCircle, Phone, Mail, MapPin, Clock } from 'lucide-react';
import { PHONE_E164, PHONE_DISPLAY, EMAIL } from '../../config/site';
import { useLang } from '../../i18n/LangContext';

// Keeps a copy of each request on the Tazuri server (Nginx writes it to a private log).
const saveCopyOnServer = (data) => {
    try {
        const qs = new URLSearchParams({ ...data, t: Date.now() }).toString();
        const url = `/api/lead?${qs}`;
        if (navigator.sendBeacon) navigator.sendBeacon(url);
        else fetch(url, { method: 'POST', keepalive: true }).catch(() => {});
    } catch { /* never block the WhatsApp step */ }
};

const inputCls = "w-full bg-transparent border-b border-white/20 py-4 text-2xl md:text-3xl text-white focus:outline-none focus:border-[#8ba888] transition-colors placeholder-white/10 font-serif";
const labelCls = "block text-xs uppercase tracking-widest text-gray-500 mb-2 group-focus-within:text-[#8ba888] transition-colors";

const Contact = () => {
    const { t, lang, wa } = useLang();
    const c = t.contact;
    const needs = t.services.list.map((d) => d.name);

    const [form, setForm] = useState({ name: '', phone: '', brand: '', interests: [], message: '' });
    const [opened, setOpened] = useState(false);

    const toggle = (item) => setForm((prev) => ({
        ...prev,
        interests: prev.interests.includes(item) ? prev.interests.filter((i) => i !== item) : [...prev.interests, item],
    }));

    const handleSubmit = (e) => {
        e.preventDefault();
        const lines = [
            c.waIntro,
            `${c.waName}: ${form.name}`,
            `${c.waPhone}: ${form.phone}`,
            form.brand && `${c.waBrand}: ${form.brand}`,
            form.interests.length > 0 && `${c.waNeeds}: ${form.interests.join(', ')}`,
            form.message && `${c.waMsg}: ${form.message}`,
        ].filter(Boolean);

        saveCopyOnServer({
            lang,
            name: form.name,
            phone: form.phone,
            brand: form.brand,
            needs: form.interests.join(', '),
            msg: form.message,
        });

        setOpened(true);
        window.open(wa(lines.join('\n')), '_blank', 'noopener');
        setTimeout(() => setOpened(false), 6000);
    };

    return (
        <section id="contact" className="relative min-h-screen bg-[#0a0a0a] text-white py-24 md:py-32 flex items-center justify-center overflow-hidden">

            {/* Ambient Background */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-0 right-0 w-[50vw] h-[50vw] bg-[#8ba888]/10 rounded-full blur-[150px] -translate-y-1/2 translate-x-1/3" />
                <div className="absolute bottom-0 left-0 w-[40vw] h-[40vw] bg-[#8ba888]/5 rounded-full blur-[120px] translate-y-1/3 -translate-x-1/4" />
                <div className="absolute inset-0 noise-overlay opacity-20 mix-blend-overlay" />
            </div>

            <div className="container px-6 relative z-10 max-w-6xl mx-auto">
                <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-16 lg:gap-24 items-start">

                    {/* Left Column: The Invitation */}
                    <div className="space-y-12 pt-10">
                        <div>
                            <span className="text-[#8ba888] uppercase tracking-[0.3em] text-xs font-bold mb-6 block">
                                {c.kicker}
                            </span>
                            <h2 className="text-5xl md:text-7xl font-serif leading-[0.9] mb-8 break-words">
                                {c.title1} <br />
                                <span className="italic text-[#8ba888]">{c.title2}</span>
                            </h2>
                            <p className="text-gray-400 text-lg md:text-xl leading-relaxed max-w-xl border-s-2 border-[#8ba888]/30 ps-8">
                                {c.intro}
                            </p>
                        </div>

                        <div className="space-y-6">
                            <h4 className="text-white text-sm uppercase tracking-widest opacity-70">{c.direct}</h4>
                            <a
                                href={wa()}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-3 px-8 py-4 rounded-full bg-[#8ba888] text-black font-bold uppercase tracking-widest text-sm hover:bg-white transition-colors"
                            >
                                <MessageCircle size={18} /> {c.chat}
                            </a>
                            <div className="flex flex-col gap-4 text-xl font-light text-gray-300">
                                <a href={`tel:${PHONE_E164}`} dir="ltr" className="flex items-center gap-3 hover:text-[#8ba888] transition-colors w-fit"><Phone size={18} />{PHONE_DISPLAY}</a>
                                <a href={`mailto:${EMAIL}`} className="flex items-center gap-3 hover:text-[#8ba888] transition-colors w-fit"><Mail size={18} />{EMAIL}</a>
                            </div>
                            <div className="flex flex-col gap-3 text-base text-gray-400">
                                <p className="flex items-start gap-3"><MapPin size={18} className="mt-1 shrink-0" />{c.address}</p>
                                <p className="flex items-center gap-3"><Clock size={18} />{c.hours}</p>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: The "Portal" Form */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8 }}
                        className="bg-[#111111] border border-white/10 rounded-[40px] p-8 md:p-12 shadow-2xl relative overflow-hidden"
                    >
                        <div className="absolute top-0 right-0 w-64 h-64 bg-[#8ba888]/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2 pointer-events-none" />

                        <form onSubmit={handleSubmit} className="relative z-10 space-y-8">
                            <div className="space-y-8">
                                <div className="group">
                                    <label className={labelCls}>{c.name}</label>
                                    <input type="text" required autoComplete="name" value={form.name}
                                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                                        className={inputCls} placeholder={c.namePh} />
                                </div>
                                <div className="group">
                                    <label className={labelCls}>{c.phone}</label>
                                    <input type="tel" required inputMode="tel" autoComplete="tel" dir="ltr" value={form.phone}
                                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                        className={`${inputCls} rtl:text-right`} placeholder={c.phonePh} />
                                </div>
                                <div className="group">
                                    <label className={labelCls}>{c.brand}</label>
                                    <input type="text" autoComplete="organization" value={form.brand}
                                        onChange={(e) => setForm({ ...form, brand: e.target.value })}
                                        className={inputCls} placeholder={c.brandPh} />
                                </div>
                            </div>

                            <div className="pt-4">
                                <label className="block text-xs uppercase tracking-widest text-gray-500 mb-4">{c.interests}</label>
                                <div className="flex flex-wrap gap-3">
                                    {needs.map((item) => (
                                        <button
                                            key={item}
                                            type="button"
                                            onClick={() => toggle(item)}
                                            className={`px-4 py-2 rounded-full text-sm border transition-all duration-300 ${form.interests.includes(item)
                                                ? 'bg-[#8ba888] border-[#8ba888] text-black font-bold'
                                                : 'border-white/20 text-gray-400 hover:border-white/40 hover:text-white'
                                                }`}
                                        >
                                            {item}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="group pt-4">
                                <label className={labelCls}>{c.message}</label>
                                <textarea value={form.message} rows={3}
                                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                                    className="w-full bg-transparent border-b border-white/20 py-4 text-lg md:text-xl text-white focus:outline-none focus:border-[#8ba888] transition-colors placeholder-white/10 resize-none font-light"
                                    placeholder={c.messagePh} />
                            </div>

                            <div className="pt-4 flex flex-col items-end gap-4">
                                <button
                                    type="submit"
                                    className="group relative px-8 py-4 bg-white text-black rounded-full overflow-hidden hover:bg-[#8ba888] transition-colors duration-500"
                                >
                                    <div className="relative z-10 flex items-center gap-3 font-bold uppercase tracking-widest text-sm">
                                        {opened ? (<>{c.sent} <Check size={18} /></>) : (<><MessageCircle size={18} /> {c.send} <ArrowRight className="group-hover:translate-x-1 transition-transform rtl:rotate-180" size={18} /></>)}
                                    </div>
                                </button>
                                <p className="text-xs text-gray-500 text-end max-w-sm">{c.note}</p>
                            </div>
                        </form>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

export default Contact;
