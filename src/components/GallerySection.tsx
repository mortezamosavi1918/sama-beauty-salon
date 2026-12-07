import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { SalonConfig } from '../config/salonConfig';
import { ResilientImage } from './ResilientImage';

interface GallerySectionProps {
  config: SalonConfig;
}

export function GallerySection({ config }: GallerySectionProps) {
  const categories = useMemo(() => {
    const unique = Array.from(new Set(config.gallery.map((g) => g.category)));
    return ['همه نمونه‌کارها', ...unique];
  }, [config.gallery]);

  const [activeCategory, setActiveCategory] = useState('همه نمونه‌کارها');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const filteredItems = useMemo(() => {
    if (activeCategory === 'همه نمونه‌کارها') return config.gallery;
    return config.gallery.filter((g) => g.category === activeCategory);
  }, [config.gallery, activeCategory]);

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredItems.length
        );
      }
      if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + filteredItems.length) % filteredItems.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIndex, filteredItems.length]);

  const selectedItem =
    selectedIndex !== null && filteredItems[selectedIndex]
      ? filteredItems[selectedIndex]
      : null;

  return (
    <section id="gallery" className="py-16 sm:py-24 bg-[#FBF9F5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-xl">
            <p className="text-xs font-medium text-[#B8914F]">گالری نمونه‌کارها</p>
            <h2
              className="font-display-fa text-2xl sm:text-4xl font-bold text-[#12100E]"
              style={{ textWrap: 'balance' }}
            >
              جلوه‌ای از ظرافت و مهارت در سالن سما
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="فیلتر گالری"
            className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F4EEE4] rounded-sm border border-[#B8914F]/20"
          >
            {categories.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setActiveCategory(cat);
                    setSelectedIndex(null);
                  }}
                  className={`px-3.5 py-2 text-xs font-medium rounded-sm transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#12100E] text-[#FBF9F5]'
                      : 'text-[#4A423A] hover:text-[#12100E]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {filteredItems.length === 0 ? (
          <div className="bg-[#F4EEE4] border border-[#B8914F]/20 rounded-sm p-10 text-center text-sm text-[#675E54]">
            تصویری در این دسته‌بندی ثبت نشده است.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className="group relative text-right overflow-hidden rounded-sm border border-[#B8914F]/20 bg-[#F4EEE4] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8914F]"
              >
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <ResilientImage
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4 flex items-center justify-between gap-3 bg-[#FBF9F5] border-t border-[#B8914F]/15">
                  <div className="min-w-0">
                    <p className="text-xs text-[#675E54] mb-0.5">{item.category}</p>
                    <h3 className="text-sm font-medium text-[#12100E] truncate">
                      {item.title}
                    </h3>
                  </div>
                  <Expand
                    className="w-4 h-4 text-[#B8914F] shrink-0 opacity-75 group-hover:opacity-100 transition-opacity"
                    aria-hidden="true"
                  />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {selectedItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedItem.title}
          className="fixed inset-0 z-50 bg-[#12100E]/92 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedIndex(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-[#1B1815] border border-[#B8914F]/30 rounded-sm overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#B8914F]/20 text-[#FBF9F5]">
              <div className="min-w-0">
                <p className="text-xs text-[#D7B982]">{selectedItem.category}</p>
                <h3 className="text-sm sm:text-base font-medium truncate">
                  {selectedItem.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedIndex(null)}
                aria-label="بستن تصویر"
                className="w-10 h-10 flex items-center justify-center text-[#E6DFD3] hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative bg-[#12100E] flex items-center justify-center max-h-[72vh]">
              <ResilientImage
                src={selectedItem.image}
                alt={selectedItem.title}
                className="max-h-[72vh] w-auto object-contain"
              />

              {filteredItems.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="تصویر قبلی"
                    onClick={() =>
                      setSelectedIndex((prev) =>
                        prev === null
                          ? 0
                          : (prev - 1 + filteredItems.length) % filteredItems.length
                      )
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-sm bg-[#12100E]/80 text-[#FBF9F5] hover:bg-[#B8914F] hover:text-[#12100E] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="تصویر بعدی"
                    onClick={() =>
                      setSelectedIndex((prev) =>
                        prev === null ? 0 : (prev + 1) % filteredItems.length
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-sm bg-[#12100E]/80 text-[#FBF9F5] hover:bg-[#B8914F] hover:text-[#12100E] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
