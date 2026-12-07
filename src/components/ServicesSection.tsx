import { useMemo, useState } from 'react';
import { CalendarCheck } from 'lucide-react';
import { SalonConfig, ServiceItem } from '../config/salonConfig';
import { ResilientImage } from './ResilientImage';

interface ServicesSectionProps {
  config: SalonConfig;
  onSelectServiceForBooking: (serviceName: string) => void;
}

export function ServicesSection({
  config,
  onSelectServiceForBooking,
}: ServicesSectionProps) {
  const categories = useMemo(() => {
    const unique = Array.from(new Set(config.services.map((s) => s.category)));
    return ['همه خدمات', ...unique];
  }, [config.services]);

  const [activeCategory, setActiveCategory] = useState('همه خدمات');

  const filteredServices: ServiceItem[] = useMemo(() => {
    if (activeCategory === 'همه خدمات') return config.services;
    return config.services.filter((s) => s.category === activeCategory);
  }, [config.services, activeCategory]);

  return (
    <section id="services" className="py-16 sm:py-24 bg-[#F4EEE4]/65 border-y border-[#B8914F]/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Section Heading & Filter Tabs */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-xl">
            <p className="text-xs font-medium text-[#B8914F]">منوی تخصصی زیبایی</p>
            <h2
              className="font-display-fa text-2xl sm:text-4xl font-bold text-[#12100E]"
              style={{ textWrap: 'balance' }}
            >
              خدمات تخصصی سالن زیبایی سما
            </h2>
            <p className="text-sm text-[#4A423A]">
              تمامی خدمات با مواد اورجینال و مشاوره اختصاصی متناسب با فرم و سلیقه شما انجام می‌شود.
            </p>
          </div>

          {/* Interactive Filter Controls */}
          <div
            role="tablist"
            aria-label="فیلتر خدمات"
            className="flex flex-wrap items-center gap-1.5 p-1 bg-[#EAE0D0]/70 rounded-sm border border-[#B8914F]/20"
          >
            {categories.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(cat)}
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

        {/* Services Grid */}
        {filteredServices.length === 0 ? (
          <div className="bg-[#FBF9F5] border border-[#B8914F]/20 rounded-sm p-10 text-center text-sm text-[#675E54]">
            در حال حاضر خدمتی در این دسته‌بندی ثبت نشده است.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
            {filteredServices.map((service) => (
              <article
                key={service.id}
                className="group bg-[#FBF9F5] border border-[#B8914F]/20 rounded-sm overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#EAE0D0]">
                  <ResilientImage
                    src={service.image}
                    alt={service.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    {/* Unboxed clean metadata */}
                    <div className="flex items-center gap-2 text-xs text-[#675E54]">
                      <span>{service.category}</span>
                      {service.duration && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{service.duration}</span>
                        </>
                      )}
                    </div>

                    <h3 className="text-base font-semibold text-[#12100E] leading-snug">
                      {service.name}
                    </h3>

                    <p className="text-xs sm:text-sm text-[#4A423A] leading-relaxed">
                      {service.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#B8914F]/15 flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-[#12100E] tabular-nums">
                      {service.price}
                    </span>

                    <button
                      type="button"
                      onClick={() => onSelectServiceForBooking(service.name)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#12100E] text-[#FBF9F5] hover:bg-[#B8914F] hover:text-[#12100E] transition-colors duration-150 rounded-sm whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <CalendarCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>رزرو نوبت</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
