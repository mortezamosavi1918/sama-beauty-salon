import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { SalonConfig } from '../config/salonConfig';

interface HeaderProps {
  config: SalonConfig;
  onOpenAdmin: () => void;
  onBookNow: () => void;
}

export function Header({ config, onOpenAdmin, onBookNow }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { label: 'خانه', href: '#hero' },
    { label: 'خدمات', href: '#services' },
    { label: 'گالری', href: '#gallery' },
    { label: 'آدرس و لوکیشن', href: '#location' },
    { label: 'تماس با ما', href: '#contact' },
  ];

  const handleNavClick = () => {
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#FBF9F5]/92 backdrop-blur-md border-b border-[#B8914F]/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#hero"
          className="font-display-fa text-2xl sm:text-[26px] font-bold text-[#12100E] tracking-tight whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B8914F]"
        >
          {config.salonName}
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="منوی اصلی"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#4A423A]"
        >
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative py-1 hover:text-[#12100E] transition-colors duration-150 whitespace-nowrap shrink-0 after:content-[''] after:absolute after:bottom-0 after:right-0 after:w-0 after:h-[1.5px] after:bg-[#B8914F] hover:after:w-full after:transition-all after:duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B8914F]"
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            onClick={onOpenAdmin}
            className="relative py-1 text-[#675E54] hover:text-[#B8914F] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B8914F]"
          >
            پنل مدیریت
          </button>
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onBookNow}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-xs sm:text-sm font-medium bg-[#12100E] text-[#FBF9F5] hover:bg-[#2A2520] transition-colors duration-150 rounded-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8914F]"
          >
            رزرو نوبت
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'بستن منو' : 'باز کردن منو'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 text-[#12100E] hover:bg-[#F4EEE4] rounded-sm transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileOpen && (
        <div className="md:hidden bg-[#FBF9F5] border-t border-[#B8914F]/20 px-4 py-4 space-y-1">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={handleNavClick}
              className="block px-3 py-3 text-sm font-medium text-[#12100E] hover:bg-[#F4EEE4] rounded-sm transition-colors"
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenAdmin();
            }}
            className="w-full text-right block px-3 py-3 text-sm font-medium text-[#675E54] hover:bg-[#F4EEE4] rounded-sm transition-colors cursor-pointer"
          >
            پنل مدیریت
          </button>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onBookNow();
              }}
              className="w-full py-3 px-4 text-sm font-medium bg-[#12100E] text-[#FBF9F5] rounded-sm cursor-pointer"
            >
              رزرو نوبت
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
