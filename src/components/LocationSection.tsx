import { useState } from 'react';
import { Check, Copy, ExternalLink, MapPin, Navigation } from 'lucide-react';
import { SalonConfig, sanitizeExternalHref } from '../config/salonConfig';

interface LocationSectionProps {
  config: SalonConfig;
}

export function LocationSection({ config }: LocationSectionProps) {
  const [copied, setCopied] = useState(false);

  const safeMapUrl = sanitizeExternalHref(config.mapUrl);
  const embedQuery = encodeURIComponent(
    config.mapEmbedQuery || config.address || 'پاساژ طلا توحید عبدل‌آباد تهران'
  );
  const embedSrc = `https://maps.google.com/maps?q=${embedQuery}&t=&z=16&ie=UTF8&iwloc=&output=embed`;

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(config.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="location"
      className="py-16 sm:py-24 bg-[#12100E] text-[#FBF9F5] border-y border-[#B8914F]/25"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-medium text-[#D7B982]">دسترسی و موقعیت مکانی</p>
            <h2
              className="font-display-fa text-2xl sm:text-4xl font-bold text-[#FBF9F5]"
              style={{ textWrap: 'balance' }}
            >
              آدرس و لوکیشن ما
            </h2>
            <p className="text-sm text-[#D6CEC2]">
              برای مسیریابی دقیق روی نقشه گوگل، مستقیماً روی آدرس سالن یا دکمه مسیریابی کلیک کنید.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Clickable Address & Directions Card */}
          <div className="lg:col-span-5 bg-[#1B1815] border border-[#B8914F]/30 rounded-sm p-6 sm:p-8 flex flex-col justify-between space-y-8">
            <div className="space-y-6">
              <div className="w-12 h-12 rounded-sm bg-[#B8914F]/15 border border-[#B8914F]/40 flex items-center justify-center text-[#D7B982]">
                <MapPin className="w-6 h-6" aria-hidden="true" />
              </div>

              <div className="space-y-2">
                <span className="text-xs text-[#D7B982] block">نشانی دقیق سالن</span>
                <a
                  href={safeMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block text-lg sm:text-xl font-semibold text-[#FBF9F5] hover:text-[#D7B982] leading-relaxed transition-colors focus-visible:outline-2 focus-visible:outline-[#D7B982]"
                >
                  <span>{config.address}</span>
                  <ExternalLink
                    className="inline-block w-4 h-4 mr-2 text-[#D7B982] opacity-80 group-hover:opacity-100"
                    aria-hidden="true"
                  />
                </a>
              </div>

              <div className="pt-4 border-t border-[#B8914F]/20 space-y-2 text-sm text-[#D6CEC2]">
                <p>دسترسی آسان از محدوده عبدل‌آباد تهران</p>
                <p>پاساژ طلا توحید · طبقه دوم · واحد ۴</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href={safeMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-medium bg-[#B8914F] text-[#12100E] hover:bg-[#D7B982] transition-colors rounded-sm whitespace-nowrap cursor-pointer"
              >
                <Navigation className="w-4 h-4" aria-hidden="true" />
                <span>مسیریابی تا سالن</span>
              </a>

              <button
                type="button"
                onClick={handleCopyAddress}
                className="inline-flex items-center justify-center gap-2 px-4 py-3.5 text-sm font-medium border border-[#B8914F]/40 text-[#FBF9F5] hover:bg-[#FBF9F5]/10 transition-colors rounded-sm whitespace-nowrap cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-[#D7B982]" aria-hidden="true" />
                    <span>کپی شد</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-[#D7B982]" aria-hidden="true" />
                    <span>کپی آدرس</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Embedded Map Preview inside the Website + Direct Click-to-Open */}
          <div className="lg:col-span-7 relative min-h-[340px] sm:min-h-[400px] rounded-sm overflow-hidden border border-[#B8914F]/30 bg-[#1B1815]">
            <iframe
              title={`نقشه ${config.salonName}`}
              src={embedSrc}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-full min-h-[340px] sm:min-h-[400px] border-0 opacity-90"
            />
            <a
              href={safeMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="باز کردن موقعیت سالن زیبایی سما در گوگل مپس"
              className="absolute bottom-4 right-4 left-4 sm:left-auto sm:max-w-md bg-[#12100E]/92 hover:bg-[#12100E] backdrop-blur-sm border border-[#B8914F]/50 rounded-sm px-4 py-3 flex items-center justify-between gap-4 transition-colors group"
            >
              <div className="min-w-0">
                <span className="block text-xs text-[#D7B982]">مشاهده و مسیریابی مستقیم</span>
                <span className="block text-sm font-medium text-[#FBF9F5] truncate">
                  {config.address}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#12100E] bg-[#D7B982] px-3 py-1.5 rounded-sm shrink-0">
                <span>باز کردن نقشه</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
