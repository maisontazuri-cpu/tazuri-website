import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useLang } from '../../i18n/LangContext';

const WhatsAppFloat = () => {
    const { t, wa } = useLang();
    return (
        <a
            href={wa()}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t.float}
            className="fixed bottom-5 end-5 z-50 flex items-center gap-2 px-5 py-3 rounded-full bg-[#8ba888] text-black font-bold uppercase tracking-widest text-xs shadow-2xl hover:bg-[#0a0a0a] hover:text-white transition-colors"
        >
            <MessageCircle size={18} />
            {t.float}
        </a>
    );
};

export default WhatsAppFloat;
