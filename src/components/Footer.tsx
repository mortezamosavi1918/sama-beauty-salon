import { MapPin, MessageCircle, Send } from 'lucide-react';
import {
  SalonConfig,
  buildTelegramUrl,
  buildWhatsAppUrl,
  sanitizeExternalHref,
} from '../config/salonConfig';

interface FooterProps {
  config: SalonConfig;
  onOpenAdmin: () => void;
}

export function Footer({ config, onOpenAdmin }: FooterProps) {
  const whatsappUrl = buildWhatsAppUrl(config);
  const telegramUrl = buildTelegramUrl(config.telegramId);
  const safeMapUrl = sanitizeExternalHref(config.mapUrl);

  return (
    <footer className="bg-[#12100E] text-[#E6DFD3] border-t border-[#B8914F]/25">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Brand Summary */}
          <div className="md:col-span-5 space-y-4">
            <h2 className="font-display-fa text-2xl font-bold text-[#FBF9F5]">
              {config.salonName}
            </h2>
            <p className="text-sm text-[#C7BEB0] leading-relaxed max-w-md">
              {config.salonSubtitle} — تجربه‌ای آرامش‌بخش، بهداشتی و تخصصی برای زیبایی و مراقبت از پوست، مو و ناخن.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#D7B982] hover:text-[#FBF9F5] transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span dir="ltr">{config.whatsappId}</span>
              </a>
              <span aria-hidden="true" className="text-[#675E54]">·</span>
              <a
                href={telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#D7B982] hover:text-[#FBF9F5] transition-colors"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span dir="ltr">@{config.telegramId}</span>
              </a>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold text-[#D7B982]">دسترسی سریع</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a href="#hero" className="hover:text-[#D7B982] transition-colors">
                  صفحه اصلی
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-[#D7B982] transition-colors">
                  خدمات سالن
                </a>
              </li>
              <li>
                <a href="#gallery" className="hover:text-[#D7B982] transition-colors">
                  گالری نمونه‌کارها
                </a>
              </li>
              <li>
                <a href="#location" className="hover:text-[#D7B982] transition-colors">
                  آدرس و لوکیشن ما
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="hover:text-[#D7B982] transition-colors cursor-pointer"
                >
                  پنل مدیریت و ویرایش سایت
                </button>
              </li>
            </ul>
          </div>

          {/* Address & Hours */}
          <div className="md:col-span-4 space-y-3">
            <h3 className="text-xs font-semibold text-[#D7B982]">نشانی و مراجعه</h3>
            <a
              href={safeMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-2.5 text-sm text-[#FBF9F5] hover:text-[#D7B982] transition-colors leading-relaxed"
            >
              <MapPin className="w-4 h-4 text-[#D7B982] shrink-0 mt-1" aria-hidden="true" />
              <span>{config.address}</span>
            </a>
            <div className="pt-2 space-y-1 text-xs text-[#C7BEB0]">
              {config.workingHours.map((h) => (
                <p key={h.id} className="tabular-nums">
                  {h.day}: {h.hours}
                </p>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#B8914F]/20 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A89E90]">
          <p>تمامی حقوق برای {config.salonName} محفوظ است.</p>
          <p dir="ltr">@{config.mainUsername}</p>
        </div>
      </div>
    </footer>
  );
}
