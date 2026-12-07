import { ArrowLeft, MapPin, MessageCircle, Send } from 'lucide-react';
import { SalonConfig, buildTelegramUrl, buildWhatsAppUrl, sanitizeExternalHref } from '../config/salonConfig';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  config: SalonConfig;
  onBookNow: () => void;
}

export function HeroSection({ config, onBookNow }: HeroSectionProps) {
  const whatsappUrl = buildWhatsAppUrl(config);
  const telegramUrl = buildTelegramUrl(config.telegramId);
  const safeMapUrl = sanitizeExternalHref(config.mapUrl);

  return (
    <section id="hero" className="relative bg-[#12100E] text-[#FBF9F5]">
      {/* Main Hero Visual + Editorial Overlay */}
      <div className="relative min-h-[540px] lg:min-h-[640px] flex items-center">
        <div className="absolute inset-0 overflow-hidden">
          <ResilientImage
            src={config.heroImage}
            alt={config.salonName}
            loading="eager"
            className="w-full h-full object-cover object-center"
          />
          <div
            className="absolute inset-0 bg-gradient-to-l from-[#12100E]/92 via-[#12100E]/70 to-[#12100E]/30"
            aria-hidden="true"
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="max-w-2xl space-y-6">
            {config.logoImage && (
              <img
                src={config.logoImage}
                alt={`لوگوی ${config.salonName}`}
                referrerPolicy="no-referrer"
                className="h-14 w-auto object-contain"
              />
            )}

            <p className="text-xs sm:text-sm font-medium text-[#D7B982] tracking-wide">
              {config.salonSubtitle}
            </p>

            <h1
              className="font-display-fa text-3xl sm:text-5xl lg:text-[54px] font-bold leading-[1.3] text-[#FBF9F5]"
              style={{ textWrap: 'balance' }}
            >
              {config.heroTagline}
            </h1>

            <p className="text-sm sm:text-base text-[#E6DFD3] leading-relaxed max-w-xl">
              {config.heroDescription}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={onBookNow}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-medium bg-[#B8914F] text-[#12100E] hover:bg-[#D7B982] transition-colors duration-150 rounded-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D7B982]"
              >
                <span>رزرو نوبت</span>
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </button>

              <a
                href="#contact"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-medium border border-[#D7B982]/50 text-[#FBF9F5] hover:bg-[#FBF9F5]/10 transition-colors duration-150 rounded-sm whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D7B982]"
              >
                <span>ارتباط با ما</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Full-width Quick Direct Access Bar below Hero */}
      <div className="bg-[#F4EEE4] text-[#12100E] border-b border-[#B8914F]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 py-1.5 group focus-visible:outline-2 focus-visible:outline-[#B8914F]"
          >
            <span className="w-9 h-9 rounded-sm bg-[#12100E] text-[#D7B982] flex items-center justify-center shrink-0">
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <span className="block text-xs text-[#675E54]">مشاوره و رزرو واتساپ</span>
              <span className="block text-sm font-medium text-[#12100E] group-hover:text-[#B8914F] transition-colors truncate" dir="ltr">
                {config.whatsappPhone ? config.whatsappPhone : config.whatsappId}
              </span>
            </div>
          </a>

          <a
            href={telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 py-1.5 group md:border-r md:border-[#B8914F]/25 md:pr-6 focus-visible:outline-2 focus-visible:outline-[#B8914F]"
          >
            <span className="w-9 h-9 rounded-sm bg-[#12100E] text-[#D7B982] flex items-center justify-center shrink-0">
              <Send className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <span className="block text-xs text-[#675E54]">ارتباط مستقیم تلگرام</span>
              <span className="block text-sm font-medium text-[#12100E] group-hover:text-[#B8914F] transition-colors truncate" dir="ltr">
                @{config.telegramId}
              </span>
            </div>
          </a>

          <a
            href={safeMapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 py-1.5 group md:border-r md:border-[#B8914F]/25 md:pr-6 focus-visible:outline-2 focus-visible:outline-[#B8914F]"
          >
            <span className="w-9 h-9 rounded-sm bg-[#12100E] text-[#D7B982] flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <span className="block text-xs text-[#675E54]">مسیریابی روی نقشه گوگل</span>
              <span className="block text-sm font-medium text-[#12100E] group-hover:text-[#B8914F] transition-colors truncate">
                {config.address}
              </span>
            </div>
          </a>
        </div>
      </div>
    </section>
  );
}
