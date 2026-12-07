import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import {
  Check,
  Download,
  Image as ImageIcon,
  Lock,
  LogOut,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  BookingRequest,
  GalleryItem,
  SalonConfig,
  ServiceItem,
  WorkingHour,
  buildWhatsAppUrl,
} from '../config/salonConfig';
import { ResilientImage } from './ResilientImage';

interface AdminPanelProps {
  isOpen: boolean;
  config: SalonConfig;
  onClose: () => void;
  onConfigSaved: (updated: SalonConfig) => void;
}

type AdminTab = 'general' | 'contact' | 'services' | 'gallery' | 'bookings';

async function compressImageFile(file: File, maxWidth = 1400): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.onerror = () => reject(new Error('فایل تصویر معتبر نیست.'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('خواندن فایل تصویر ناموفق بود.'));
    reader.readAsDataURL(file);
  });
}

export function AdminPanel({
  isOpen,
  config,
  onClose,
  onConfigSaved,
}: AdminPanelProps) {
  const [authToken, setAuthToken] = useState<string>('');
  const [authStatus, setAuthStatus] = useState<{
    loading: boolean;
    configured: boolean;
    source: 'env' | 'claimed' | 'unclaimed';
  }>({ loading: true, configured: true, source: 'env' });
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('general');
  const [draft, setDraft] = useState<SalonConfig>(config);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [saveError, setSaveError] = useState('');
  const [bookings, setBookings] = useState<BookingRequest[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setDraft(config);
    setSaveMessage('');
    setSaveError('');
    setAuthError('');

    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/admin/status');
        const data = (await res.json()) as {
          configured: boolean;
          source: 'env' | 'claimed' | 'unclaimed';
        };
        if (active) {
          setAuthStatus({
            loading: false,
            configured: data.configured,
            source: data.source,
          });
        }
      } catch {
        if (active) {
          setAuthStatus({ loading: false, configured: true, source: 'env' });
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [isOpen, config]);

  useEffect(() => {
    if (!isOpen || !authToken || activeTab !== 'bookings') return;
    let active = true;
    setLoadingBookings(true);
    fetch('/api/bookings', {
      headers: { Authorization: `Bearer ${authToken}` },
    })
      .then((res) => (res.ok ? res.json() : []))
      .then((data: BookingRequest[]) => {
        if (active && Array.isArray(data)) setBookings(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingBookings(false);
      });
    return () => {
      active = false;
    };
  }, [isOpen, authToken, activeTab]);

  if (!isOpen) return null;

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = (await res.json()) as { ok?: boolean; token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'ورود ناموفق بود.');
        return;
      }
      setAuthToken(data.token);
      setPasscode('');
    } catch {
      setAuthError('خطا در برقراری ارتباط با سرور.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleBootstrap = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (passcode.trim().length < 6) {
      setAuthError('رمز عبور باید حداقل ۶ کاراکتر باشد.');
      return;
    }
    if (passcode !== confirmPasscode) {
      setAuthError('تکرار رمز عبور مطابقت ندارد.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/bootstrap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcode.trim() }),
      });
      const data = (await res.json()) as { ok?: boolean; token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'تنظیم رمز عبور ناموفق بود.');
        return;
      }
      setAuthToken(data.token);
      setPasscode('');
      setConfirmPasscode('');
      setAuthStatus({ loading: false, configured: true, source: 'claimed' });
    } catch {
      setAuthError('خطا در برقراری ارتباط با سرور.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleSaveConfig = async () => {
    setSaving(true);
    setSaveError('');
    setSaveMessage('');
    try {
      const res = await fetch('/api/config', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(draft),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        config?: SalonConfig;
        error?: string;
      };
      if (res.status === 401) {
        setAuthToken('');
        setAuthError('نشست شما منقضی شده است. لطفاً دوباره وارد شوید.');
        return;
      }
      if (!res.ok || !data.config) {
        setSaveError(data.error || 'ذخیره تنظیمات با خطا مواجه شد.');
        return;
      }
      onConfigSaved(data.config);
      setDraft(data.config);
      setSaveMessage('تغییرات با موفقیت ذخیره و در وب‌سایت اعمال شد.');
    } catch {
      setSaveError('خطا در ذخیره اطلاعات.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    setSaving(true);
    setSaveError('');
    setSaveMessage('');
    try {
      const res = await fetch('/api/config/reset', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const data = (await res.json()) as { ok?: boolean; config?: SalonConfig; error?: string };
      if (!res.ok || !data.config) {
        setSaveError(data.error || 'بازگردانی انجام نشد.');
        return;
      }
      onConfigSaved(data.config);
      setDraft(data.config);
      setSaveMessage('تنظیمات به حالت پیش‌فرض سالن بازگردانده شد.');
    } catch {
      setSaveError('خطا در ارتباط با سرور.');
    } finally {
      setSaving(false);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'salon-config.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = async (
    e: ChangeEvent<HTMLInputElement>,
    onResult: (dataUrl: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSaveError('');
    try {
      const compressed = await compressImageFile(file);
      onResult(compressed);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'خطا در پردازش تصویر');
    }
    e.target.value = '';
  };

  const updateService = (index: number, patch: Partial<ServiceItem>) => {
    setDraft((prev) => ({
      ...prev,
      services: prev.services.map((s, i) => (i === index ? { ...s, ...patch } : s)),
    }));
  };

  const addService = () => {
    const newItem: ServiceItem = {
      id: `srv-${Date.now()}`,
      name: 'خدمت جدید',
      category: 'میکاپ و گریم',
      description: 'توضیحات خدمت جدید را اینجا بنویسید.',
      price: '۱,۰۰۰,۰۰۰ تومان',
      duration: '۶۰ دقیقه',
      image: config.services[0]?.image || config.heroImage,
    };
    setDraft((prev) => ({ ...prev, services: [newItem, ...prev.services] }));
  };

  const deleteService = (index: number) => {
    setDraft((prev) => ({
      ...prev,
      services: prev.services.filter((_, i) => i !== index),
    }));
  };

  const updateGallery = (index: number, patch: Partial<GalleryItem>) => {
    setDraft((prev) => ({
      ...prev,
      gallery: prev.gallery.map((g, i) => (i === index ? { ...g, ...patch } : g)),
    }));
  };

  const addGalleryItem = () => {
    const newPhoto: GalleryItem = {
      id: `gal-${Date.now()}`,
      title: 'نمونه‌کار جدید',
      category: 'میکاپ و گریم',
      image: config.heroImage,
    };
    setDraft((prev) => ({ ...prev, gallery: [newPhoto, ...prev.gallery] }));
  };

  const deleteGalleryItem = (index: number) => {
    setDraft((prev) => ({
      ...prev,
      gallery: prev.gallery.filter((_, i) => i !== index),
    }));
  };

  const updateWorkingHour = (index: number, patch: Partial<WorkingHour>) => {
    setDraft((prev) => ({
      ...prev,
      workingHours: prev.workingHours.map((w, i) => (i === index ? { ...w, ...patch } : w)),
    }));
  };

  const addWorkingHour = () => {
    setDraft((prev) => ({
      ...prev,
      workingHours: [
        ...prev.workingHours,
        { id: `wh-${Date.now()}`, day: 'روز جدید', hours: '۱۰:۰۰ تا ۱۹:۰۰' },
      ],
    }));
  };

  const deleteWorkingHour = (index: number) => {
    setDraft((prev) => ({
      ...prev,
      workingHours: prev.workingHours.filter((_, i) => i !== index),
    }));
  };

  const handleDeleteBooking = async (id: string) => {
    try {
      const res = await fetch(`/api/bookings/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        setBookings((prev) => prev.filter((b) => b.id !== id));
      }
    } catch {
      // ignore
    }
  };

  const resolvedWhatsAppPreview = buildWhatsAppUrl(draft);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="پنل مدیریت سالن زیبایی"
      className="fixed inset-0 z-50 bg-[#12100E]/85 backdrop-blur-sm flex items-center justify-center p-2 sm:p-6"
    >
      <div className="bg-[#FBF9F5] text-[#12100E] border border-[#B8914F]/40 rounded-sm w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Top Modal Header */}
        <div className="bg-[#12100E] text-[#FBF9F5] px-5 py-4 flex items-center justify-between gap-4 border-b border-[#B8914F]/30 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <Lock className="w-4 h-4 text-[#D7B982] shrink-0" aria-hidden="true" />
            <h2 className="font-display-fa text-lg sm:text-xl font-bold truncate">
              پنل مدیریت و ویرایش {config.salonName}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {authToken && (
              <button
                type="button"
                onClick={() => setAuthToken('')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#D7B982] hover:text-white border border-[#B8914F]/30 rounded-sm cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>خروج</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="بستن پنل مدیریت"
              className="w-9 h-9 flex items-center justify-center text-[#E6DFD3] hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Auth Screen OR Dashboard */}
        {!authToken ? (
          <div className="flex-1 overflow-y-auto p-6 sm:p-10 flex items-center justify-center">
            <div className="w-full max-w-md bg-white border border-[#B8914F]/25 rounded-sm p-6 sm:p-8 space-y-6">
              {authStatus.loading ? (
                <p className="text-sm text-[#675E54] text-center">در حال بررسی وضعیت دسترسی...</p>
              ) : !authStatus.configured ? (
                <form onSubmit={handleBootstrap} className="space-y-4">
                  <div className="space-y-1.5">
                    <h3 className="text-lg font-bold text-[#12100E]">
                      تنظیم رمز عبور مدیریت (اولین ورود)
                    </h3>
                    <p className="text-xs text-[#675E54] leading-relaxed">
                      برای محافظت از تنظیمات سالن، یک رمز عبور دلخواه (حداقل ۶ کاراکتر) تعیین کنید تا پنل مدیریت به نام شما قفل شود.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="setup-pass" className="block text-xs font-medium text-[#221E1A]">
                      رمز عبور جدید
                    </label>
                    <input
                      id="setup-pass"
                      type="password"
                      required
                      minLength={6}
                      value={passcode}
                      onChange={(e) => setPasscode(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-[#B8914F]/35 rounded-sm focus:outline-none focus:border-[#12100E]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="setup-pass-confirm" className="block text-xs font-medium text-[#221E1A]">
                      تکرار رمز عبور
                    </label>
                    <input
                      id="setup-pass-confirm"
                      type="password"
                      required
                      minLength={6}
                      value={confirmPasscode}
                      onChange={(e) => setConfirmPasscode(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-[#B8914F]/35 rounded-sm focus:outline-none focus:border-[#12100E]"
                    />
                  </div>

                  {authError && (
                    <p role="alert" className="text-xs text-[#9B2C2C] bg-[#FEE2E2] p-2.5 rounded-sm">
                      {authError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={authSubmitting}
                    className="w-full py-3 text-sm font-medium bg-[#12100E] text-[#FBF9F5] hover:bg-[#B8914F] hover:text-[#12100E] transition-colors rounded-sm cursor-pointer"
                  >
                    {authSubmitting ? 'در حال ثبت...' : 'ثبت رمز و ورود به پنل'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-1.5">
                    <h3 className="text-lg font-bold text-[#12100E]">ورود به پنل مدیریت</h3>
                    <p className="text-xs text-[#675E54]">
                      برای ویرایش خدمات، قیمت‌ها، گالری، آدرس و اطلاعات تماس، رمز عبور مدیریت را وارد کنید.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="login-pass" className="block text-xs font-medium text-[#221E1A]">
                      رمز عبور مدیریت
                    </label>
                    <input
                      id="login-pass"
                      type="password"
                      required
                      value={passcode}
                      onChange={(e) => setPasscode(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-[#B8914F]/35 rounded-sm focus:outline-none focus:border-[#12100E]"
                    />
                  </div>

                  {authError && (
                    <p role="alert" className="text-xs text-[#9B2C2C] bg-[#FEE2E2] p-2.5 rounded-sm">
                      {authError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={authSubmitting}
                    className="w-full py-3 text-sm font-medium bg-[#12100E] text-[#FBF9F5] hover:bg-[#B8914F] hover:text-[#12100E] transition-colors rounded-sm cursor-pointer"
                  >
                    {authSubmitting ? 'در حال بررسی...' : 'ورود'}
                  </button>
                </form>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Navigation Tabs */}
            <div className="bg-[#F4EEE4] border-b border-[#B8914F]/20 px-4 sm:px-6 flex items-center gap-2 overflow-x-auto shrink-0">
              {(
                [
                  { id: 'general', label: 'معرفی و تصاویر اصلی' },
                  { id: 'contact', label: 'تماس، واتساپ و لوکیشن' },
                  { id: 'services', label: 'خدمات و قیمت‌ها' },
                  { id: 'gallery', label: 'گالری نمونه‌کارها' },
                  { id: 'bookings', label: 'درخواست‌های نوبت' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-3.5 text-xs sm:text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === tab.id
                      ? 'border-[#12100E] text-[#12100E]'
                      : 'border-transparent text-[#675E54] hover:text-[#12100E]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6">
              {saveMessage && (
                <div className="flex items-center gap-2 text-xs sm:text-sm text-[#14532D] bg-[#DCFCE7] border border-[#86EFAC] px-4 py-3 rounded-sm">
                  <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{saveMessage}</span>
                </div>
              )}
              {saveError && (
                <div role="alert" className="text-xs sm:text-sm text-[#9B2C2C] bg-[#FEE2E2] px-4 py-3 rounded-sm">
                  {saveError}
                </div>
              )}

              {/* TAB 1: General & Hero/About/Logo */}
              {activeTab === 'general' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#221E1A]">نام سالن</label>
                      <input
                        type="text"
                        value={draft.salonName}
                        onChange={(e) => setDraft({ ...draft, salonName: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#B8914F]/30 rounded-sm"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#221E1A]">زیرعنوان برند</label>
                      <input
                        type="text"
                        value={draft.salonSubtitle}
                        onChange={(e) => setDraft({ ...draft, salonSubtitle: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#B8914F]/30 rounded-sm"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-[#221E1A]">تیتر اصلی صفحه اول</label>
                    <input
                      type="text"
                      value={draft.heroTagline}
                      onChange={(e) => setDraft({ ...draft, heroTagline: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#B8914F]/30 rounded-sm"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-[#221E1A]">متن معرفی کوتاه سالن (صفحه اصلی)</label>
                    <textarea
                      rows={3}
                      value={draft.heroDescription}
                      onChange={(e) => setDraft({ ...draft, heroDescription: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#B8914F]/30 rounded-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#221E1A]">عنوان بخش معرفی</label>
                      <input
                        type="text"
                        value={draft.aboutTitle}
                        onChange={(e) => setDraft({ ...draft, aboutTitle: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#B8914F]/30 rounded-sm"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#221E1A]">متن کامل فلسفه و معرفی سالن</label>
                      <textarea
                        rows={3}
                        value={draft.aboutText}
                        onChange={(e) => setDraft({ ...draft, aboutText: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#B8914F]/30 rounded-sm"
                      />
                    </div>
                  </div>

                  {/* Images & Logo */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
                    {[
                      { key: 'heroImage' as const, label: 'تصویر پس‌زمینه صفحه اصلی' },
                      { key: 'aboutImage' as const, label: 'تصویر بخش معرفی سالن' },
                      { key: 'logoImage' as const, label: 'تصویر لوگو (اختیاری)' },
                    ].map((imgField) => (
                      <div
                        key={imgField.key}
                        className="p-4 bg-white border border-[#B8914F]/25 rounded-sm space-y-3"
                      >
                        <p className="text-xs font-semibold text-[#12100E]">{imgField.label}</p>
                        <div className="aspect-[4/3] bg-[#F4EEE4] rounded-sm overflow-hidden border border-[#B8914F]/15">
                          <ResilientImage
                            src={draft[imgField.key]}
                            alt={imgField.label}
                            className="w-full h-full object-cover"
                            fallbackTitle="بدون تصویر"
                          />
                        </div>
                        <input
                          type="text"
                          dir="ltr"
                          placeholder="نشانی تصویر یا آپلود فایل..."
                          value={draft[imgField.key]}
                          onChange={(e) => setDraft({ ...draft, [imgField.key]: e.target.value })}
                          className="w-full px-2.5 py-2 text-xs border border-[#B8914F]/25 rounded-sm"
                        />
                        <div className="flex items-center gap-2">
                          <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#F4EEE4] hover:bg-[#EAE0D0] text-[#12100E] rounded-sm cursor-pointer">
                            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>آپلود تصویر</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) =>
                                handleFileUpload(e, (dataUrl) =>
                                  setDraft((prev) => ({ ...prev, [imgField.key]: dataUrl }))
                                )
                              }
                            />
                          </label>
                          {imgField.key === 'logoImage' && draft.logoImage && (
                            <button
                              type="button"
                              onClick={() => setDraft({ ...draft, logoImage: '' })}
                              className="px-2.5 py-2 text-xs text-[#9B2C2C] hover:bg-[#FEE2E2] rounded-sm cursor-pointer"
                            >
                              حذف
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 2: Contact, WhatsApp, Telegram, Location & Hours */}
              {activeTab === 'contact' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#221E1A]">
                        آیدی واتساپ (نمایشی و لینک پیش‌فرض)
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={draft.whatsappId}
                        onChange={(e) => setDraft({ ...draft, whatsappId: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#B8914F]/30 rounded-sm"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#221E1A]">
                        شماره واقعی واتساپ با کد کشور (اختیاری)
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        placeholder="مثلاً: 989123456789"
                        value={draft.whatsappPhone}
                        onChange={(e) => setDraft({ ...draft, whatsappPhone: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#B8914F]/30 rounded-sm tabular-nums"
                      />
                      <p className="text-[11px] text-[#675E54]">
                        در صورت وارد کردن شماره با کد کشور، لینک واتساپ خودکار به این شماره متصل می‌شود. لینک فعال فعلی:{' '}
                        <span dir="ltr" className="font-medium text-[#12100E]">
                          {resolvedWhatsAppPreview}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#221E1A]">آیدی تلگرام</label>
                      <input
                        type="text"
                        dir="ltr"
                        value={draft.telegramId}
                        onChange={(e) => setDraft({ ...draft, telegramId: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#B8914F]/30 rounded-sm"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#221E1A]">نام کاربری / شناسه اصلی</label>
                      <input
                        type="text"
                        dir="ltr"
                        value={draft.mainUsername}
                        onChange={(e) => setDraft({ ...draft, mainUsername: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#B8914F]/30 rounded-sm"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#221E1A]">شماره تماس سالن (اختیاری)</label>
                      <input
                        type="text"
                        dir="ltr"
                        placeholder="021..."
                        value={draft.phone}
                        onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#B8914F]/30 rounded-sm tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="space-y-4 pt-2 border-t border-[#B8914F]/20">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#221E1A]">آدرس کامل سالن</label>
                      <input
                        type="text"
                        value={draft.address}
                        onChange={(e) => setDraft({ ...draft, address: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#B8914F]/30 rounded-sm"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-medium text-[#221E1A]">لینک گوگل مپس (کلیک روی آدرس)</label>
                        <input
                          type="url"
                          dir="ltr"
                          value={draft.mapUrl}
                          onChange={(e) => setDraft({ ...draft, mapUrl: e.target.value })}
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#B8914F]/30 rounded-sm"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="block text-xs font-medium text-[#221E1A]">عبارت جست‌وجوی پیش‌نمایش نقشه داخلی</label>
                        <input
                          type="text"
                          value={draft.mapEmbedQuery}
                          onChange={(e) => setDraft({ ...draft, mapEmbedQuery: e.target.value })}
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#B8914F]/30 rounded-sm"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Working Hours */}
                  <div className="space-y-3 pt-2 border-t border-[#B8914F]/20">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-[#12100E]">ساعات کاری سالن</h3>
                      <button
                        type="button"
                        onClick={addWorkingHour}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-[#12100E] text-[#FBF9F5] rounded-sm cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>افزودن ردیف</span>
                      </button>
                    </div>
                    <div className="space-y-2.5">
                      {draft.workingHours.map((wh, idx) => (
                        <div key={wh.id} className="grid grid-cols-12 gap-2 items-center">
                          <input
                            type="text"
                            value={wh.day}
                            onChange={(e) => updateWorkingHour(idx, { day: e.target.value })}
                            placeholder="روزهای هفته"
                            className="col-span-5 px-3 py-2 text-xs bg-white border border-[#B8914F]/30 rounded-sm"
                          />
                          <input
                            type="text"
                            value={wh.hours}
                            onChange={(e) => updateWorkingHour(idx, { hours: e.target.value })}
                            placeholder="ساعت کاری"
                            className="col-span-6 px-3 py-2 text-xs bg-white border border-[#B8914F]/30 rounded-sm tabular-nums"
                          />
                          <button
                            type="button"
                            onClick={() => deleteWorkingHour(idx)}
                            aria-label="حذف ساعت کاری"
                            className="col-span-1 h-9 flex items-center justify-center text-[#9B2C2C] hover:bg-[#FEE2E2] rounded-sm cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: Services */}
              {activeTab === 'services' && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-xs sm:text-sm text-[#4A423A]">
                      نام خدمات، دسته‌بندی، قیمت‌ها، توضیحات و تصاویر هر خدمت را ویرایش کنید یا خدمت جدید اضافه نمایید.
                    </p>
                    <button
                      type="button"
                      onClick={addService}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium bg-[#12100E] text-[#FBF9F5] hover:bg-[#B8914F] hover:text-[#12100E] transition-colors rounded-sm shrink-0 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      <span>افزودن خدمت جدید</span>
                    </button>
                  </div>

                  <div className="space-y-4">
                    {draft.services.map((srv, idx) => (
                      <div
                        key={srv.id}
                        className="p-4 bg-white border border-[#B8914F]/25 rounded-sm grid grid-cols-1 md:grid-cols-12 gap-4 items-start"
                      >
                        <div className="md:col-span-3 space-y-2">
                          <div className="aspect-[4/3] bg-[#F4EEE4] rounded-sm overflow-hidden border border-[#B8914F]/15">
                            <ResilientImage
                              src={srv.image}
                              alt={srv.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <label className="w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium bg-[#F4EEE4] hover:bg-[#EAE0D0] text-[#12100E] rounded-sm cursor-pointer">
                            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>تغییر تصویر</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) =>
                                handleFileUpload(e, (dataUrl) =>
                                  updateService(idx, { image: dataUrl })
                                )
                              }
                            />
                          </label>
                          <input
                            type="text"
                            dir="ltr"
                            value={srv.image}
                            onChange={(e) => updateService(idx, { image: e.target.value })}
                            placeholder="لینک تصویر..."
                            className="w-full px-2.5 py-1.5 text-[11px] border border-[#B8914F]/25 rounded-sm"
                          />
                        </div>

                        <div className="md:col-span-9 space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <input
                              type="text"
                              value={srv.name}
                              onChange={(e) => updateService(idx, { name: e.target.value })}
                              placeholder="نام خدمت"
                              className="px-3 py-2 text-sm font-medium border border-[#B8914F]/30 rounded-sm"
                            />
                            <input
                              type="text"
                              value={srv.category}
                              onChange={(e) => updateService(idx, { category: e.target.value })}
                              placeholder="دسته‌بندی (مثلاً: ناخن)"
                              className="px-3 py-2 text-sm border border-[#B8914F]/30 rounded-sm"
                            />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <input
                              type="text"
                              value={srv.price}
                              onChange={(e) => updateService(idx, { price: e.target.value })}
                              placeholder="قیمت (مثلاً: ۱,۵۰۰,۰۰۰ تومان)"
                              className="px-3 py-2 text-sm border border-[#B8914F]/30 rounded-sm tabular-nums"
                            />
                            <input
                              type="text"
                              value={srv.duration}
                              onChange={(e) => updateService(idx, { duration: e.target.value })}
                              placeholder="مدت زمان (مثلاً: ۶۰ دقیقه)"
                              className="px-3 py-2 text-sm border border-[#B8914F]/30 rounded-sm tabular-nums"
                            />
                          </div>

                          <textarea
                            rows={2}
                            value={srv.description}
                            onChange={(e) => updateService(idx, { description: e.target.value })}
                            placeholder="توضیحات خدمت"
                            className="w-full px-3 py-2 text-xs sm:text-sm border border-[#B8914F]/30 rounded-sm"
                          />

                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={() => deleteService(idx)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#9B2C2C] hover:bg-[#FEE2E2] rounded-sm cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>حذف خدمت</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 4: Gallery */}
              {activeTab === 'gallery' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <p className="text-xs sm:text-sm text-[#4A423A]">
                      می‌توانید تصاویر جدید آپلود کنید، تصاویر فعلی را جایگزین یا حذف نمایید.
                    </p>
                    <div className="flex items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium bg-[#B8914F] text-[#12100E] hover:bg-[#D7B982] rounded-sm cursor-pointer">
                        <ImageIcon className="w-4 h-4" aria-hidden="true" />
                        <span>آپلود مستقیم عکس جدید</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleFileUpload(e, (dataUrl) => {
                              setDraft((prev) => ({
                                ...prev,
                                gallery: [
                                  {
                                    id: `gal-${Date.now()}`,
                                    title: 'نمونه‌کار جدید سالن سما',
                                    category: 'میکاپ و گریم',
                                    image: dataUrl,
                                  },
                                  ...prev.gallery,
                                ],
                              }));
                            })
                          }
                        />
                      </label>
                      <button
                        type="button"
                        onClick={addGalleryItem}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium bg-[#12100E] text-[#FBF9F5] rounded-sm cursor-pointer"
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                        <span>افزودن با لینک</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {draft.gallery.map((item, idx) => (
                      <div
                        key={item.id}
                        className="p-3.5 bg-white border border-[#B8914F]/25 rounded-sm space-y-3"
                      >
                        <div className="aspect-[4/3] bg-[#F4EEE4] rounded-sm overflow-hidden">
                          <ResilientImage
                            src={item.image}
                            alt={item.title}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) => updateGallery(idx, { title: e.target.value })}
                          placeholder="عنوان تصویر"
                          className="w-full px-2.5 py-2 text-xs font-medium border border-[#B8914F]/30 rounded-sm"
                        />
                        <input
                          type="text"
                          value={item.category}
                          onChange={(e) => updateGallery(idx, { category: e.target.value })}
                          placeholder="دسته‌بندی"
                          className="w-full px-2.5 py-2 text-xs border border-[#B8914F]/30 rounded-sm"
                        />
                        <input
                          type="text"
                          dir="ltr"
                          value={item.image}
                          onChange={(e) => updateGallery(idx, { image: e.target.value })}
                          placeholder="آدرس تصویر"
                          className="w-full px-2.5 py-1.5 text-[11px] border border-[#B8914F]/25 rounded-sm"
                        />

                        <div className="flex items-center justify-between gap-2 pt-1">
                          <label className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs bg-[#F4EEE4] hover:bg-[#EAE0D0] rounded-sm cursor-pointer">
                            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>جایگزینی عکس</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) =>
                                handleFileUpload(e, (dataUrl) =>
                                  updateGallery(idx, { image: dataUrl })
                                )
                              }
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => deleteGalleryItem(idx)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-[#9B2C2C] hover:bg-[#FEE2E2] rounded-sm cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>حذف</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 5: Bookings & Config Backup */}
              {activeTab === 'bookings' && (
                <div className="space-y-6">
                  <div className="p-4 bg-[#F4EEE4] border border-[#B8914F]/25 rounded-sm flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h3 className="text-sm font-semibold text-[#12100E]">فایل تنظیمات مرکزی و پشتیبان‌گیری</h3>
                      <p className="text-xs text-[#675E54]">
                        می‌توانید نسخه کامل تنظیمات فعلی را به‌صورت JSON دریافت کنید یا به تنظیمات پیش‌فرض برگردانید.
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={handleExportJson}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white border border-[#B8914F]/35 text-[#12100E] hover:bg-[#FBF9F5] rounded-sm cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>دانلود فایل تنظیمات</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleResetDefaults}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#9B2C2C] bg-white border border-[#9B2C2C]/30 hover:bg-[#FEE2E2] rounded-sm cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>بازگردانی پیش‌فرض</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-[#12100E]">درخواست‌های رزرو ثبت‌شده</h3>
                    {loadingBookings ? (
                      <p className="text-xs text-[#675E54]">در حال بارگذاری درخواست‌ها...</p>
                    ) : bookings.length === 0 ? (
                      <div className="p-8 bg-white border border-[#B8914F]/20 rounded-sm text-center text-xs sm:text-sm text-[#675E54]">
                        هنوز درخواست نوبتی از طریق فرم سایت ثبت نشده است.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {bookings.map((bk) => (
                          <div
                            key={bk.id}
                            className="p-4 bg-white border border-[#B8914F]/25 rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                          >
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[#12100E]">
                                <span>{bk.customerName}</span>
                                <span aria-hidden="true" className="text-[#B8914F]">·</span>
                                <a
                                  href={`tel:${bk.phone.replace(/[^\d+]/g, '')}`}
                                  dir="ltr"
                                  className="text-xs font-medium text-[#B8914F] tabular-nums hover:underline"
                                >
                                  {bk.phone}
                                </a>
                              </div>
                              <p className="text-xs text-[#4A423A]">
                                خدمت: {bk.serviceName}
                                {bk.preferredDate ? ` · زمان پیشنهادی: ${bk.preferredDate}` : ''}
                              </p>
                              {bk.notes && (
                                <p className="text-xs text-[#675E54]">توضیحات: {bk.notes}</p>
                              )}
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleDeleteBooking(bk.id)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs text-[#9B2C2C] hover:bg-[#FEE2E2] rounded-sm cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>حذف</span>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Sticky Save Bar */}
            <div className="bg-[#F4EEE4] border-t border-[#B8914F]/25 px-5 py-3.5 flex items-center justify-between gap-4 shrink-0">
              <span className="text-xs text-[#675E54] hidden sm:inline">
                پس از اعمال تغییرات، دکمه ذخیره را بزنید تا در کل سایت منتشر شود.
              </span>
              <div className="flex items-center gap-3 mr-auto">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-xs font-medium text-[#4A423A] hover:text-[#12100E] cursor-pointer"
                >
                  بستن
                </button>
                <button
                  type="button"
                  onClick={handleSaveConfig}
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-6 py-2.5 text-xs sm:text-sm font-medium bg-[#12100E] text-[#FBF9F5] hover:bg-[#B8914F] hover:text-[#12100E] disabled:opacity-60 transition-colors rounded-sm cursor-pointer"
                >
                  <Save className="w-4 h-4" aria-hidden="true" />
                  <span>{saving ? 'در حال ذخیره...' : 'ذخیره تغییرات سایت'}</span>
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
