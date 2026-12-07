import { FormEvent, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  UserCheck,
} from 'lucide-react';
import {
  SalonConfig,
  buildTelegramUrl,
  buildWhatsAppUrl,
  sanitizeExternalHref,
} from '../config/salonConfig';

interface ContactBookingSectionProps {
  config: SalonConfig;
  preselectedService: string;
}

export function ContactBookingSection({
  config,
  preselectedService,
}: ContactBookingSectionProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [serviceName, setServiceName] = useState(
    preselectedService || config.services[0]?.name || 'مشاوره و رزرو نوبت'
  );
  const [preferredDate, setPreferredDate] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedBooking, setSubmittedBooking] = useState<{
    customerName: string;
    serviceName: string;
    preferredDate: string;
  } | null>(null);

  useEffect(() => {
    if (preselectedService) {
      setServiceName(preselectedService);
      setSubmittedBooking(null);
    }
  }, [preselectedService]);

  const whatsappUrl = buildWhatsAppUrl(config);
  const telegramUrl = buildTelegramUrl(config.telegramId);
  const safeMapUrl = sanitizeExternalHref(config.mapUrl);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (customerName.trim().length < 2) {
      setErrorMsg('لطفاً نام و نام خانوادگی خود را وارد کنید.');
      return;
    }
    if (phone.trim().replace(/\s+/g, '').length < 8) {
      setErrorMsg('لطفاً شماره تماس معتبر وارد کنید.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName.trim(),
          phone: phone.trim(),
          serviceName: serviceName.trim(),
          preferredDate: preferredDate.trim(),
          notes: notes.trim(),
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || 'خطایی در ثبت نوبت رخ داد. لطفاً دوباره تلاش کنید.');
        return;
      }

      setSubmittedBooking({
        customerName: customerName.trim(),
        serviceName: serviceName.trim(),
        preferredDate: preferredDate.trim(),
      });
      setCustomerName('');
      setPhone('');
      setPreferredDate('');
      setNotes('');
    } catch {
      setErrorMsg('ارتباط با سرور برقرار نشد. می‌توانید مستقیماً در واتساپ یا تلگرام پیام دهید.');
    } finally {
      setSubmitting(false);
    }
  };

  const bookingWhatsAppLink = submittedBooking
    ? buildWhatsAppUrl(
        config,
        `سلام، من ${submittedBooking.customerName} هستم و درخواست رزرو نوبت برای «${submittedBooking.serviceName}»${
          submittedBooking.preferredDate ? ` در تاریخ/ساعت ${submittedBooking.preferredDate}` : ''
        } دارم.`
      )
    : whatsappUrl;

  return (
    <section id="contact" className="py-16 sm:py-24 bg-[#F4EEE4]/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Direct Contact Details */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-medium text-[#B8914F]">ارتباط مستقیم با مدیریت</p>
              <h2
                className="font-display-fa text-2xl sm:text-4xl font-bold text-[#12100E]"
                style={{ textWrap: 'balance' }}
              >
                رزرو نوبت و مشاوره اختصاصی
              </h2>
              <p className="text-sm text-[#4A423A] leading-relaxed">
                برای هماهنگی سریع‌تر نوبت، استعلام قیمت دقیق یا دریافت مشاوره پیش از مراجعه، مستقیماً از طریق واتساپ یا تلگرام با ما در ارتباط باشید.
              </p>
            </div>

            <div className="space-y-3">
              {/* WhatsApp Clickable Card */}
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-4 p-4 bg-[#FBF9F5] border border-[#B8914F]/25 hover:border-[#B8914F] rounded-sm transition-colors group"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="w-10 h-10 rounded-sm bg-[#12100E] text-[#D7B982] flex items-center justify-center shrink-0">
                    <MessageCircle className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <span className="block text-xs text-[#675E54]">واتساپ سالن</span>
                    <span
                      className="block text-sm font-semibold text-[#12100E] group-hover:text-[#B8914F] transition-colors truncate"
                      dir="ltr"
                    >
                      {config.whatsappPhone ? config.whatsappPhone : config.whatsappId}
                    </span>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-[#B8914F] shrink-0" aria-hidden="true" />
              </a>

              {/* Telegram Clickable Card */}
              <a
                href={telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-4 p-4 bg-[#FBF9F5] border border-[#B8914F]/25 hover:border-[#B8914F] rounded-sm transition-colors group"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="w-10 h-10 rounded-sm bg-[#12100E] text-[#D7B982] flex items-center justify-center shrink-0">
                    <Send className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <span className="block text-xs text-[#675E54]">تلگرام سالن</span>
                    <span
                      className="block text-sm font-semibold text-[#12100E] group-hover:text-[#B8914F] transition-colors truncate"
                      dir="ltr"
                    >
                      @{config.telegramId}
                    </span>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-[#B8914F] shrink-0" aria-hidden="true" />
              </a>

              {/* Main Username Clickable Card */}
              <a
                href={telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-4 p-4 bg-[#FBF9F5] border border-[#B8914F]/25 hover:border-[#B8914F] rounded-sm transition-colors group"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="w-10 h-10 rounded-sm bg-[#12100E] text-[#D7B982] flex items-center justify-center shrink-0">
                    <UserCheck className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <span className="block text-xs text-[#675E54]">شناسه اصلی مدیریت</span>
                    <span
                      className="block text-sm font-semibold text-[#12100E] group-hover:text-[#B8914F] transition-colors truncate"
                      dir="ltr"
                    >
                      {config.mainUsername}
                    </span>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-[#B8914F] shrink-0" aria-hidden="true" />
              </a>

              {/* Optional Phone if configured */}
              {config.phone && (
                <a
                  href={`tel:${config.phone.replace(/[^\d+]/g, '')}`}
                  className="flex items-center justify-between gap-4 p-4 bg-[#FBF9F5] border border-[#B8914F]/25 hover:border-[#B8914F] rounded-sm transition-colors group"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-10 h-10 rounded-sm bg-[#12100E] text-[#D7B982] flex items-center justify-center shrink-0">
                      <Phone className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-xs text-[#675E54]">شماره تماس سالن</span>
                      <span
                        className="block text-sm font-semibold text-[#12100E] tabular-nums group-hover:text-[#B8914F] transition-colors truncate"
                        dir="ltr"
                      >
                        {config.phone}
                      </span>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-[#B8914F] shrink-0" aria-hidden="true" />
                </a>
              )}

              {/* Clickable Address Card */}
              <a
                href={safeMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-4 p-4 bg-[#FBF9F5] border border-[#B8914F]/25 hover:border-[#B8914F] rounded-sm transition-colors group"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="w-10 h-10 rounded-sm bg-[#12100E] text-[#D7B982] flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <span className="block text-xs text-[#675E54]">آدرس سالن (باز کردن نقشه)</span>
                    <span className="block text-sm font-medium text-[#12100E] group-hover:text-[#B8914F] transition-colors">
                      {config.address}
                    </span>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-[#B8914F] shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Appointment Booking Form */}
          <div className="lg:col-span-7 bg-[#FBF9F5] border border-[#B8914F]/25 rounded-sm p-6 sm:p-8 lg:p-10">
            <h3 className="font-display-fa text-xl sm:text-2xl font-bold text-[#12100E] mb-2">
              ثبت درخواست رزرو نوبت
            </h3>
            <p className="text-xs sm:text-sm text-[#675E54] mb-6">
              مشخصات خود را وارد کنید تا نوبت شما ثبت شود یا بلافاصله به واتساپ مدیریت ارسال گردد.
            </p>

            {submittedBooking ? (
              <div className="bg-[#F4EEE4] border border-[#B8914F]/35 rounded-sm p-6 space-y-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-[#B8914F] shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="space-y-1">
                    <h4 className="text-base font-semibold text-[#12100E]">
                      درخواست نوبت شما با موفقیت ثبت شد
                    </h4>
                    <p className="text-sm text-[#4A423A]">
                      {submittedBooking.customerName} عزیز، درخواست شما برای خدمت «{submittedBooking.serviceName}» ثبت گردید. برای تایید فوری ساعت مراجعه، می‌توانید همین پیام را در واتساپ یا تلگرام ارسال کنید.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={bookingWhatsAppLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium bg-[#12100E] text-[#FBF9F5] hover:bg-[#B8914F] hover:text-[#12100E] transition-colors rounded-sm"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>ارسال جزئیات در واتساپ</span>
                  </a>
                  <a
                    href={telegramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium border border-[#12100E]/25 text-[#12100E] hover:bg-[#EAE0D0] transition-colors rounded-sm"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>پیام در تلگرام</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmittedBooking(null)}
                    className="text-xs text-[#675E54] hover:text-[#12100E] underline cursor-pointer mr-auto"
                  >
                    ثبت درخواست جدید
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label htmlFor="booking-name" className="block text-xs font-medium text-[#221E1A]">
                      نام و نام خانوادگی
                    </label>
                    <input
                      id="booking-name"
                      type="text"
                      required
                      maxLength={80}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="مثلاً: سارا محمدی"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#B8914F]/30 rounded-sm text-[#12100E] focus:outline-none focus:border-[#12100E]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="booking-phone" className="block text-xs font-medium text-[#221E1A]">
                      شماره تماس
                    </label>
                    <input
                      id="booking-phone"
                      type="tel"
                      required
                      maxLength={30}
                      dir="ltr"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0912..."
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#B8914F]/30 rounded-sm text-[#12100E] text-right tabular-nums focus:outline-none focus:border-[#12100E]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label htmlFor="booking-service" className="block text-xs font-medium text-[#221E1A]">
                      انتخاب خدمت
                    </label>
                    <select
                      id="booking-service"
                      value={serviceName}
                      onChange={(e) => setServiceName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#B8914F]/30 rounded-sm text-[#12100E] focus:outline-none focus:border-[#12100E]"
                    >
                      {config.services.map((s) => (
                        <option key={s.id} value={s.name}>
                          {s.name}
                        </option>
                      ))}
                      <option value="مشاوره اختصاصی زیبایی">مشاوره اختصاصی زیبایی</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="booking-date" className="block text-xs font-medium text-[#221E1A]">
                      روز و ساعت پیشنهادی
                    </label>
                    <input
                      id="booking-date"
                      type="text"
                      maxLength={80}
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      placeholder="مثلاً: پنج‌شنبه ساعت ۱۴"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#B8914F]/30 rounded-sm text-[#12100E] focus:outline-none focus:border-[#12100E]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="booking-notes" className="block text-xs font-medium text-[#221E1A]">
                    توضیحات تکمیلی (اختیاری)
                  </label>
                  <textarea
                    id="booking-notes"
                    rows={3}
                    maxLength={400}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="اگر جزئیات خاصی مدنظر دارید بنویسید..."
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#B8914F]/30 rounded-sm text-[#12100E] focus:outline-none focus:border-[#12100E]"
                  />
                </div>

                {errorMsg && (
                  <p role="alert" className="text-xs font-medium text-[#9B2C2C] bg-[#FEE2E2] px-3.5 py-2.5 rounded-sm">
                    {errorMsg}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-7 py-3.5 text-sm font-medium bg-[#12100E] text-[#FBF9F5] hover:bg-[#B8914F] hover:text-[#12100E] disabled:opacity-60 transition-colors rounded-sm cursor-pointer"
                  >
                    {submitting ? 'در حال ثبت...' : 'ثبت درخواست نوبت'}
                  </button>

                  <a
                    href={buildWhatsAppUrl(
                      config,
                      `سلام، برای رزرو نوبت «${serviceName}» در سالن زیبایی سما پیام می‌دهم.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-medium border border-[#12100E]/25 text-[#12100E] hover:bg-[#F4EEE4] transition-colors rounded-sm"
                  >
                    <MessageCircle className="w-4 h-4 text-[#B8914F]" aria-hidden="true" />
                    <span>رزرو فوری در واتساپ</span>
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
