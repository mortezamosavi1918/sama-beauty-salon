export interface ServiceItem {
  id: string;
  name: string;
  category: string;
  description: string;
  price: string;
  duration: string;
  image: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  image: string;
}

export interface WorkingHour {
  id: string;
  day: string;
  hours: string;
  isClosed?: boolean;
}

export interface SalonConfig {
  salonName: string;
  salonSubtitle: string;
  logoImage: string;
  heroImage: string;
  heroTagline: string;
  heroDescription: string;
  aboutImage: string;
  aboutTitle: string;
  aboutText: string;
  phone: string;
  whatsappId: string;
  whatsappPhone: string;
  telegramId: string;
  mainUsername: string;
  address: string;
  mapUrl: string;
  mapEmbedQuery: string;
  workingHours: WorkingHour[];
  services: ServiceItem[];
  gallery: GalleryItem[];
}

export interface BookingRequest {
  id: string;
  customerName: string;
  phone: string;
  serviceName: string;
  preferredDate: string;
  notes: string;
  createdAt: string;
}

export const DEFAULT_SALON_CONFIG: SalonConfig = {
  salonName: 'سالن زیبایی سما',
  salonSubtitle: 'هنر زیبایی مینیمال و مراقبت‌های تخصصی',
  logoImage: '',
  heroImage: '/src/assets/images/hero_luxury_salon_1796637961932.jpg',
  heroTagline: 'درخشش اصیل زیبایی شما در فضایی آرام و اختصاصی',
  heroDescription:
    'سالن زیبایی سما با تلفیق تکنیک‌های روز میکاپ، رنگ و احیای مو، طراحی ناخن و مراقبت‌های تخصصی پوست، تجربه‌ای شخصی‌سازی‌شده و لوکس را برای بانوان خوش‌سلیقه رقم می‌زند.',
  aboutImage: '/src/assets/images/about_salon_editorial_1796637962486.jpg',
  aboutTitle: 'فلسفه زیبایی در سالن سما',
  aboutText:
    'ما در سالن زیبایی سما باور داریم زیبایی واقعی در ظرافت، سلامت و هماهنگی با چهره منحصربه‌فرد شماست. استفاده از برترین برندهای روز دنیا، رعایت دقیق استانداردهای بهداشتی و مشاوره تخصصی پیش از هر خدمت، آرامش و اطمینان شما را تضمین می‌کند.',
  phone: '',
  whatsappId: 'sama_beauty.salon1',
  whatsappPhone: '',
  telegramId: 'sama8572',
  mainUsername: 'sama8572',
  address: 'تهران، عبدل‌آباد، پاساژ طلا توحید، طبقه دوم، واحد ۴',
  mapUrl: 'https://www.google.com/maps/search/?api=1&query=پاساژ+طلا+توحید+عبدل‌آباد+تهران',
  mapEmbedQuery: 'پاساژ طلا توحید عبدل‌آباد تهران',
  workingHours: [
    { id: 'sat-wed', day: 'شنبه تا چهارشنبه', hours: '۱۰:۰۰ تا ۲۰:۰۰' },
    { id: 'thu', day: 'پنج‌شنبه', hours: '۱۰:۰۰ تا ۱۹:۰۰' },
    { id: 'fri', day: 'جمعه‌ها و تعطیلات رسمی', hours: 'با هماهنگی قبلی' },
  ],
  services: [
    {
      id: 'srv-bridal',
      name: 'میکاپ تخصصی عروس و محفلی',
      category: 'میکاپ و گریم',
      description:
        'گریم و میکاپ مخملی با ماندگاری ۲۴ ساعته، کانتورینگ متناسب با فرم چهره و استفاده از متریال اورجینال لوکس.',
      price: 'از ۳,۵۰۰,۰۰۰ تومان',
      duration: '۹۰ دقیقه',
      image: '/src/assets/images/service_bridal_makeup_1796637962499.jpg',
    },
    {
      id: 'srv-hair',
      name: 'رنگ، بالیاژ و احیای ابریشمی مو',
      category: 'مو و شینیون',
      description:
        'اجرای آمبره، سامبره، بالیاژ اروپایی و تراپی‌های تخصصی کراتین و پروتئین بدون آسیب به بافت مو.',
      price: 'از ۲,۸۰۰,۰۰۰ تومان',
      duration: '۱۵۰ دقیقه',
      image: '/src/assets/images/service_hair_styling_1796637963490.jpg',
    },
    {
      id: 'srv-nails',
      name: 'طراحی ناخن، لمینت و مانیکور روسی',
      category: 'ناخن',
      description:
        'سوهان‌کشی دقیق روسی، کاشت و لمینت ظریف با متریال ضدحساسیت و دیزاین‌های مینیمال ورق طلا و فرنچ.',
      price: 'از ۶۸۰,۰۰۰ تومان',
      duration: '۷۵ دقیقه',
      image: '/src/assets/images/service_nail_art_1796637962972.jpg',
    },
    {
      id: 'srv-facial',
      name: 'فیشیال تخصصی و جوان‌سازی پوست',
      category: 'پوست و زیبایی',
      description:
        'پاکسازی عمیق، آبرسانی وی‌آی‌پی و ماساژ ریلکسیشن صورت با سرم‌های گیاهی و دستگاه‌های تخصصی پوست.',
      price: 'از ۱,۴۰۰,۰۰۰ تومان',
      duration: '۶۰ دقیقه',
      image: '/src/assets/images/service_skincare_facial_1796637964023.jpg',
    },
  ],
  gallery: [
    {
      id: 'gal-1',
      title: 'میکاپ لایت و نود عروسکی',
      category: 'میکاپ و گریم',
      image: '/src/assets/images/service_bridal_makeup_1796637962499.jpg',
    },
    {
      id: 'gal-2',
      title: 'بالیاژ شکلاتی و براشینگ ابریشمی',
      category: 'مو و شینیون',
      image: '/src/assets/images/service_hair_styling_1796637963490.jpg',
    },
    {
      id: 'gal-3',
      title: 'دیزاین مینیمال شیری و ورق طلا',
      category: 'ناخن',
      image: '/src/assets/images/service_nail_art_1796637962972.jpg',
    },
    {
      id: 'gal-4',
      title: 'روتین مراقبت و درخشندگی پوست',
      category: 'پوست و زیبایی',
      image: '/src/assets/images/service_skincare_facial_1796637964023.jpg',
    },
    {
      id: 'gal-5',
      title: 'فضای اختصاصی و آرامش‌بخش سالن سما',
      category: 'فضای سالن',
      image: '/src/assets/images/hero_luxury_salon_1796637961932.jpg',
    },
    {
      id: 'gal-6',
      title: 'استایل کلاسیک و پوست مخملی',
      category: 'میکاپ و گریم',
      image: '/src/assets/images/about_salon_editorial_1796637962486.jpg',
    },
  ],
};

/**
 * Resolves the active WhatsApp link:
 * If a real phone number with country code is configured (e.g. 98912...), it links directly to wa.me/<digits>.
 * Otherwise, it uses the configured WhatsApp handle (default: sama_beauty.salon1 -> https://wa.me/sama_beauty.salon1).
 */
export function buildWhatsAppUrl(config: Pick<SalonConfig, 'whatsappId' | 'whatsappPhone'>, message?: string): string {
  const cleanedPhone = (config.whatsappPhone || '').replace(/[^\d]/g, '');
  const handle = (config.whatsappId || 'sama_beauty.salon1').trim().replace(/^@/, '');
  const target = cleanedPhone.length >= 8 ? cleanedPhone : encodeURIComponent(handle);
  const baseUrl = `https://wa.me/${target}`;
  if (message && message.trim()) {
    return `${baseUrl}?text=${encodeURIComponent(message.trim())}`;
  }
  return baseUrl;
}

export function buildTelegramUrl(telegramId: string): string {
  const clean = (telegramId || 'sama8572').trim().replace(/^@/, '');
  return `https://t.me/${encodeURIComponent(clean)}`;
}

export function isSafeUrl(url: string, allowDataImage = true): boolean {
  if (!url) return true;
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  if (allowDataImage && /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeExternalHref(url: string, fallback = '#'): string {
  return isSafeUrl(url, false) ? url : fallback;
}
