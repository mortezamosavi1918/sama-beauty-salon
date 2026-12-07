import { useEffect, useState } from 'react';
import { DEFAULT_SALON_CONFIG, SalonConfig } from './config/salonConfig';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { ServicesSection } from './components/ServicesSection';
import { GallerySection } from './components/GallerySection';
import { LocationSection } from './components/LocationSection';
import { ContactBookingSection } from './components/ContactBookingSection';
import { FloatingContactButtons } from './components/FloatingContactButtons';
import { Footer } from './components/Footer';
import { AdminPanel } from './components/AdminPanel';

export default function App() {
  const [config, setConfig] = useState<SalonConfig>(DEFAULT_SALON_CONFIG);
  const [adminOpen, setAdminOpen] = useState(false);
  const [selectedServiceForBooking, setSelectedServiceForBooking] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/config')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: SalonConfig | null) => {
        if (active && data && data.salonName) {
          setConfig(data);
        }
      })
      .catch(() => {
        // Fallback silently to DEFAULT_SALON_CONFIG
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (config.salonName) {
      document.title = `${config.salonName} | زیبایی لوکس و خدمات تخصصی در تهران`;
    }
  }, [config.salonName]);

  const scrollToContact = (serviceName?: string) => {
    if (serviceName) {
      setSelectedServiceForBooking(serviceName);
    }
    const el = document.getElementById('contact');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div dir="rtl" className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#12100E] font-sans-fa">
      <Header
        config={config}
        onOpenAdmin={() => setAdminOpen(true)}
        onBookNow={() => scrollToContact()}
      />

      <main className="flex-1">
        <HeroSection config={config} onBookNow={() => scrollToContact()} />
        <AboutSection config={config} />
        <ServicesSection
          config={config}
          onSelectServiceForBooking={(name) => scrollToContact(name)}
        />
        <GallerySection config={config} />
        <LocationSection config={config} />
        <ContactBookingSection
          config={config}
          preselectedService={selectedServiceForBooking}
        />
      </main>

      <Footer config={config} onOpenAdmin={() => setAdminOpen(true)} />
      <FloatingContactButtons config={config} />

      <AdminPanel
        isOpen={adminOpen}
        config={config}
        onClose={() => setAdminOpen(false)}
        onConfigSaved={(updated) => setConfig(updated)}
      />
    </div>
  );
}
