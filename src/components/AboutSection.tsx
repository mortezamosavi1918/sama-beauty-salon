import { Clock } from 'lucide-react';
import { SalonConfig, buildTelegramUrl, buildWhatsAppUrl } from '../config/salonConfig';
import { ResilientImage } from './ResilientImage';

interface AboutSectionProps {
  config: SalonConfig;
}

export function AboutSection({ config }: AboutSectionProps) {
  const telegramUrl = buildTelegramUrl(config.telegramId);
  const whatsappUrl = buildWhatsAppUrl(config);

  return (
    <section id="about" className="py-16 sm:py-24 bg-[#FBF9F5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          {/* Editorial Portrait */}
          <div className="lg:col-span-5">
            <div className="relative h-full min-h-[340px] lg:min-h-[460px] overflow-hidden rounded-sm border border-[#B8914F]/25 bg-[#F4EEE4]">
              <ResilientImage
                src={config.aboutImage}
                alt={config.aboutTitle}
                className="w-full h-full object-cover lg:h-full"
              />
            </div>
          </div>

          {/* Philosophy & Hours */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-8 py-2">
            <div className="space-y-4">
              <p className="text-xs font-medium text-[#B8914F] tracking-wide">
                معرفی مجموعه · {config.salonName}
              </p>
              <h2
                className="font-display-fa text-2xl sm:text-4xl font-bold text-[#12100E]"
                style={{ textWrap: 'balance' }}
              >
                {config.aboutTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#4A423A] leading-8 max-w-2xl">
                {config.aboutText}
              </p>
            </div>

            {/* Working Hours & Main Handle */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-[#B8914F]/20">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#12100E]">
                  <Clock className="w-4 h-4 text-[#B8914F]" aria-hidden="true" />
                  <span>ساعات کاری سالن</span>
                </div>
                <dl className="space-y-2 text-sm">
                  {config.workingHours.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-4 py-1 border-b border-[#B8914F]/10 last:border-b-0"
                    >
                      <dt className="text-[#4A423A]">{item.day}</dt>
                      <dd className="font-medium text-[#12100E] tabular-nums">{item.hours}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="space-y-3 bg-[#F4EEE4] p-5 rounded-sm border border-[#B8914F]/20">
                <p className="text-xs text-[#675E54]">شناسه اصلی و ارتباط مستقیم مدیریت</p>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#4A423A]">شناسه اصلی:</span>
                    <a
                      href={telegramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      dir="ltr"
                      className="font-semibold text-[#12100E] hover:text-[#B8914F] transition-colors"
                    >
                      @{config.mainUsername}
                    </a>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#4A423A]">واتساپ:</span>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      dir="ltr"
                      className="font-semibold text-[#12100E] hover:text-[#B8914F] transition-colors"
                    >
                      {config.whatsappId}
                    </a>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#4A423A]">تلگرام:</span>
                    <a
                      href={telegramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      dir="ltr"
                      className="font-semibold text-[#12100E] hover:text-[#B8914F] transition-colors"
                    >
                      @{config.telegramId}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
