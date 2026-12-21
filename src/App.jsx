import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import Navbar from './components/layout/Navbar';
import Hero from './components/sections/Hero';
import Vision from './components/sections/Vision';
import Forces from './components/sections/Forces';
import Services from './components/sections/Services';
import Work from './components/sections/Work';
import Partners from './components/sections/Partners';
import Contact from './components/sections/Contact';
import Footer from './components/sections/Footer';
import BackgroundEffect from './components/common/BackgroundEffect';
import Preloader from './components/common/Preloader';

import FlipbookModal from './components/common/LazyFlipbook';
import WhatsAppFloat from './components/common/WhatsAppFloat';

function App() {
  // Intro animation once per visit; switching language opens instantly.
  const [isLoading, setIsLoading] = useState(() => {
    try { return !sessionStorage.getItem('tz_intro_seen'); } catch { return true; }
  });
  const finishIntro = () => {
    try { sessionStorage.setItem('tz_intro_seen', '1'); } catch { /* ignore */ }
    setIsLoading(false);
  };
  const [showNavbar, setShowNavbar] = useState(false);
  const [isFlipbookOpen, setIsFlipbookOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // Show navbar only after hero section (roughly 80% scroll)
      setShowNavbar(window.scrollY > window.innerHeight * 0.8);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const openFlipbook = () => setIsFlipbookOpen(true);
  const closeFlipbook = () => setIsFlipbookOpen(false);

  return (
    <div className="min-h-screen bg-[#fcfcf9] selection:bg-[#8ba888] selection:text-white">
      <AnimatePresence mode="wait">
        {isLoading && (
          <Preloader key="preloader" onFinish={finishIntro} />
        )}
      </AnimatePresence>

      {!isLoading && (
        <>
          <BackgroundEffect />
          <AnimatePresence>
            {showNavbar && (
              <Navbar
                key="navbar"
                onOpenProfile={openFlipbook}
              />
            )}
          </AnimatePresence>
          <main>
            <Hero />
            <Vision />
            <Forces />
            <Services />
            <Work />
            <Partners />
            <Contact />
          </main>
          <Footer onOpenProfile={openFlipbook} />
          <WhatsAppFloat />

          <FlipbookModal
            isOpen={isFlipbookOpen}
            onClose={closeFlipbook}
            pdfUrl="/Maison_Tazuri_Company_Profile.pdf"
          />
        </>
      )}
    </div>
  );
}

export default App;
