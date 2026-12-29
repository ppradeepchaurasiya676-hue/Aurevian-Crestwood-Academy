import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar, MapPin, X } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { useLanguage } from '../contexts/LanguageContext';
import { useSchool } from '../contexts/SchoolContext';

export function GalleryPage() {
  const { t } = useLanguage();
  const { catalog } = useSchool();
  const [albumFilter, setAlbumFilter] = useState<string>('All');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const albums = ['All', ...Array.from(new Set(catalog.gallery.map((g) => g.album)))];
  const visible = albumFilter === 'All' ? catalog.gallery : catalog.gallery.filter((g) => g.album === albumFilter);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % visible.length));
      if (e.key === 'ArrowLeft') setLightboxIdx((prev) => (prev === null ? null : (prev - 1 + visible.length) % visible.length));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, visible.length]);

  const activePhoto = lightboxIdx !== null ? visible[lightboxIdx] : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-14">
      <div className="max-w-3xl space-y-3">
        <p className="text-xs font-semibold text-[#0369A1]">{t('Events & Gallery', 'कार्यक्रम एवं गैलरी')}</p>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#0F2942] [text-wrap:balance]">
          {t('Little memories that stay forever', 'नन्हे पलों की प्यारी यादें')}
        </h1>
        <p className="text-[#475569]">
          {t(
            'Browse albums from classrooms, sports day, festivals, and art corners. Class-specific child photos remain securely protected inside the Parent Portal.',
            'कक्षाओं, खेल दिवस, त्योहारों और कला गतिविधियों के एल्बम देखें। बच्चों की निजी कक्षा फोटो पेरेंट पोर्टल में सुरक्षित हैं।',
          )}
        </p>
      </div>

      {/* Album Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {albums.map((album) => (
          <button
            key={album}
            type="button"
            onClick={() => {
              setAlbumFilter(album);
              setLightboxIdx(null);
            }}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
              albumFilter === album
                ? 'bg-[#0284C7] text-white shadow-sm'
                : 'bg-white text-[#475569] border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {album}
          </button>
        ))}
      </div>

      {/* Photo Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
        {visible.map((photo, idx) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => setLightboxIdx(idx)}
            className="card-3d overflow-hidden text-left group focus-visible:outline-2 focus-visible:outline-[#0284C7]"
          >
            <div className="overflow-hidden aspect-[4/3]">
              <SafeImage
                src={photo.imageUrl}
                alt={t(photo.titleEn, photo.titleHi)}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div className="p-5">
              <p className="text-xs text-[#526074]">{photo.album} · <span className="tabular-nums">{photo.date}</span></p>
              <h3 className="font-display text-lg font-bold text-[#0F2942] mt-1">{t(photo.titleEn, photo.titleHi)}</h3>
            </div>
          </button>
        ))}
      </div>

      {/* Upcoming School Events Calendar */}
      <section className="space-y-6 pt-4">
        <h2 className="font-display text-3xl font-extrabold text-[#0F2942]">
          {t('Upcoming School Events', 'आगामी स्कूल कार्यक्रम')}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {catalog.events.map((ev) => (
            <div key={ev.id} className="card-3d-static p-6 space-y-2.5">
              <p className="text-xs font-semibold text-[#EA580C]">{ev.category}</p>
              <h3 className="font-display text-xl font-bold text-[#0F2942]">{t(ev.titleEn, ev.titleHi)}</h3>
              <p className="text-xs text-[#475569] flex items-center gap-2 tabular-nums">
                <Calendar className="w-3.5 h-3.5 text-[#0284C7]" />
                {ev.date} · {ev.time}
              </p>
              <p className="text-xs text-[#526074] flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#16A34A]" />
                {ev.venue}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Lightbox Modal */}
      {activePhoto && lightboxIdx !== null && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            aria-label="Close lightbox"
            className="absolute top-4 right-4 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
          >
            <X className="w-6 h-6" />
          </button>

          {visible.length > 1 && (
            <button
              type="button"
              onClick={() => setLightboxIdx((lightboxIdx - 1 + visible.length) % visible.length)}
              aria-label="Previous photo"
              className="absolute left-3 sm:left-6 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <div className="max-w-4xl w-full space-y-4">
            <SafeImage
              src={activePhoto.imageUrl}
              alt={t(activePhoto.titleEn, activePhoto.titleHi)}
              className="w-full max-h-[75vh] object-contain rounded-2xl bg-black/40"
            />
            <div className="text-center text-white">
              <p className="font-display text-xl font-bold">{t(activePhoto.titleEn, activePhoto.titleHi)}</p>
              <p className="text-xs text-slate-300 mt-0.5 tabular-nums">{activePhoto.album} · {activePhoto.date}</p>
            </div>
          </div>

          {visible.length > 1 && (
            <button
              type="button"
              onClick={() => setLightboxIdx((lightboxIdx + 1) % visible.length)}
              aria-label="Next photo"
              className="absolute right-3 sm:right-6 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
