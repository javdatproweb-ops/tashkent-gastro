import { useState } from 'react';
import { ChevronLeft, ChevronRight, Compass, Expand, X } from 'lucide-react';
import type { Place } from '../../types/gastro';

interface PhotoMosaicProps {
  place: Place;
}

export function PhotoMosaic({ place }: PhotoMosaicProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  if (place.photos.length === 0) {
    return (
      <div
        className="rounded-3xl border p-8 sm:p-10 bg-gradient-to-br from-orange-600/12 via-transparent to-amber-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-600">
            <Compass className="w-4 h-4" />
            <span>Верифицированная точка OpenStreetMap Ташкент</span>
          </div>
          <h2 className="font-display font-bold text-xl">{place.address}</h2>
          <p className="text-xs opacity-75">
            Точные географические координаты: {place.coordinates.lat.toFixed(5)}° N,{' '}
            {place.coordinates.lng.toFixed(5)}° E
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div
        data-testid="place-photo-mosaic"
        className="grid grid-cols-1 md:grid-cols-12 gap-3 rounded-3xl overflow-hidden"
      >
        {/* Главный крупный кадр */}
        <div
          onClick={() => setLightboxIndex(0)}
          className={`${
            place.photos.length > 1 ? 'md:col-span-8' : 'md:col-span-12'
          } relative h-[280px] sm:h-[400px] overflow-hidden cursor-pointer group bg-[var(--bg-muted)]`}
        >
          <img
            src={place.photos[0].url}
            alt={place.photos[0].alt}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <button
            type="button"
            className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/60 text-white text-xs font-semibold backdrop-blur-md cursor-pointer"
          >
            <Expand className="w-3.5 h-3.5" />
            <span>Все реальные фото ({place.photos.length})</span>
          </button>
        </div>

        {/* Боковые кадры мозаики */}
        {place.photos.length > 1 && (
          <div className="md:col-span-4 grid grid-cols-2 md:grid-cols-1 gap-3 h-[160px] md:h-[400px]">
            {place.photos.slice(1, 3).map((ph, idx) => (
              <div
                key={ph.url}
                onClick={() => setLightboxIndex(idx + 1)}
                className="relative h-full overflow-hidden cursor-pointer group bg-[var(--bg-muted)]"
              >
                <img
                  src={ph.url}
                  alt={ph.alt}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Полноэкранный лайтбокс */}
      {lightboxIndex !== null && (
        <div
          data-testid="photo-lightbox"
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-4"
        >
          <button
            type="button"
            aria-label="Закрыть галерею"
            onClick={() => setLightboxIndex(null)}
            className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="relative max-w-5xl w-full flex items-center justify-center">
            {place.photos.length > 1 && (
              <button
                type="button"
                aria-label="Предыдущий снимок"
                onClick={() =>
                  setLightboxIndex((prev) =>
                    prev === null || prev === 0 ? place.photos.length - 1 : prev - 1,
                  )
                }
                className="mr-3 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center shrink-0 cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            <div className="text-center space-y-3">
              <img
                src={place.photos[lightboxIndex].url}
                alt={place.photos[lightboxIndex].alt}
                className="max-h-[78vh] w-auto mx-auto rounded-2xl object-contain"
              />
              <p className="text-white/85 text-xs sm:text-sm">
                {place.photos[lightboxIndex].caption || place.photos[lightboxIndex].alt} (
                {lightboxIndex + 1} / {place.photos.length})
              </p>
            </div>

            {place.photos.length > 1 && (
              <button
                type="button"
                aria-label="Следующий снимок"
                onClick={() =>
                  setLightboxIndex((prev) =>
                    prev === null || prev === place.photos.length - 1 ? 0 : prev + 1,
                  )
                }
                className="ml-3 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center shrink-0 cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}
