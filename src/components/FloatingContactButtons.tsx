import { MessageCircle, Send } from 'lucide-react';
import { SalonConfig, buildTelegramUrl, buildWhatsAppUrl } from '../config/salonConfig';

interface FloatingContactButtonsProps {
  config: SalonConfig;
}

export function FloatingContactButtons({ config }: FloatingContactButtonsProps) {
  const whatsappUrl = buildWhatsAppUrl(config);
  const telegramUrl = buildTelegramUrl(config.telegramId);

  return (
    <div
      aria-label="دکمه‌های ارتباط سریع"
      className="fixed bottom-4 left-4 z-40 flex flex-col gap-2.5"
    >
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="ارتباط مستقیم در واتساپ"
        title="واتساپ سالن سما"
        className="group flex items-center gap-2 px-3.5 py-2.5 bg-[#12100E] text-[#FBF9F5] border border-[#B8914F]/60 hover:bg-[#B8914F] hover:text-[#12100E] rounded-sm shadow-lg transition-colors duration-150"
      >
        <MessageCircle className="w-4 h-4 text-[#D7B982] group-hover:text-[#12100E]" aria-hidden="true" />
        <span className="text-xs font-medium hidden sm:inline whitespace-nowrap">واتساپ</span>
      </a>

      <a
        href={telegramUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="ارتباط مستقیم در تلگرام"
        title="تلگرام سالن سما"
        className="group flex items-center gap-2 px-3.5 py-2.5 bg-[#12100E] text-[#FBF9F5] border border-[#B8914F]/60 hover:bg-[#B8914F] hover:text-[#12100E] rounded-sm shadow-lg transition-colors duration-150"
      >
        <Send className="w-4 h-4 text-[#D7B982] group-hover:text-[#12100E]" aria-hidden="true" />
        <span className="text-xs font-medium hidden sm:inline whitespace-nowrap">تلگرام</span>
      </a>
    </div>
  );
}
