import { useState, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Heart,
  MapPin,
  Star,
  TrainFront,
} from 'lucide-react';
import type { Place } from '../../types/gastro';
import { FEATURE_LABELS } from '../../data/districts';
import { formatUzs, isPlaceOpenNow } from '../../utils/format';

interface PlaceCardProps {
  place: Place;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onHoverChange?: (placeId: string | null) => void;
  onFocusOnMap?: (place: Place) => void;
}

export function PlaceCard({
  place,
  isFavorite,
  onToggleFavorite,
  onHoverChange,
  onFocusOnMap,
}: PlaceCardProps) {
  const [photoIdx, setPhotoIdx] = useState(0);
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});

  const validPhotos = place.photos.filter((p) => !failedUrls[p.url]);
  const openNow = isPlaceOpenNow(place.workingHours);

  const handlePrev = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setPhotoIdx((prev) => (prev === 0 ? validPhotos.length - 1 : prev - 1));
  };

  const handleNext = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setPhotoIdx((prev) => (prev === validPhotos.length - 1 ? 0 : prev + 1));
  };

  const currentPhoto = validPhotos[photoIdx % Math.max(validPhotos.length, 1)];

  return (
    <article
      data-testid={`place-card-${place.slug}`}
      onMouseEnter={() => onHoverChange?.(place.id)}
      onMouseLeave={() => onHoverChange?.(null)}
      className="group rounded-2xl border overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:border-orange-500/50"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      {/* Медиа-блок с мини-каруселью уникальных реальных фотографий */}
      <div className="relative aspect-[16/10] overflow-hidden bg-[var(--bg-muted)]">
        {currentPhoto ? (
          <Link to={`/place/${place.slug}`} className="block w-full h-full">
            <img
              src={currentPhoto.url}
              alt={currentPhoto.alt}
              loading="lazy"
              decoding="async"
              onError={() =>
                setFailedUrls((prev) => ({ ...prev, [currentPhoto.url]: true }))
              }
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </Link>
        ) : (
          <Link
            to={`/place/${place.slug}`}
            className="w-full h-full flex flex-col justify-between p-4 bg-gradient-to-br from-orange-600/10 via-transparent to-amber-500/10"
          >
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-orange-600 dark:text-orange-400">
              <Compass className="w-3.5 h-3.5" />
              <span>Точка на карте OpenStreetMap Ташкент</span>
            </div>
            <div className="space-y-1">
              <p className="font-display font-bold text-base leading-snug">{place.name}</p>
              <p className="text-xs opacity-75">{place.address}</p>
              <p className="text-[11px] font-mono opacity-60 tabular-nums">
                {place.coordinates.lat.toFixed(4)}° N, {place.coordinates.lng.toFixed(4)}° E
              </p>
            </div>
          </Link>
        )}

        {/* Навигация мини-карусели */}
        {validPhotos.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Предыдущее фото"
              onClick={handlePrev}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Следующее фото"
              onClick={handleNext}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1 px-2 py-1 rounded-full bg-black/45 backdrop-blur-xs">
              {validPhotos.map((ph, idx) => (
                <span
                  key={ph.url}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === photoIdx ? 'w-4 bg-white' : 'w-1.5 bg-white/55'
                  }`}
                />
              ))}
            </div>
          </>
        )}

        {/* Бейджи статуса и категории сверху */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold backdrop-blur-md ${
              openNow
                ? 'bg-emerald-600/90 text-white'
                : 'bg-stone-900/80 text-stone-200'
            }`}
          >
            {place.workingHours.is24h
              ? 'Открыто 24/7'
              : openNow
                ? 'Открыто'
                : `С ${place.workingHours.open}`}
          </span>
          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-black/55 text-white backdrop-blur-md">
            {place.category}
          </span>
        </div>

        {/* Кнопка в избранное */}
        <button
          type="button"
          data-testid={`fav-btn-${place.slug}`}
          aria-label={isFavorite ? 'Убрать из избранного' : 'Добавить в избранное'}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggleFavorite(place.id);
          }}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 dark:bg-stone-900/85 flex items-center justify-center shadow-sm hover:scale-105 transition-transform cursor-pointer"
        >
          <Heart
            className={`w-4 h-4 ${
              isFavorite ? 'fill-orange-600 text-orange-600' : 'text-stone-700 dark:text-stone-200'
            }`}
          />
        </button>
      </div>

      {/* Информационная часть карточки */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <Link
              to={`/place/${place.slug}`}
              className="font-display font-bold text-base leading-snug hover:text-orange-600 transition-colors line-clamp-1"
            >
              {place.name}
            </Link>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-bold tabular-nums bg-amber-500/12 text-amber-600 dark:text-amber-400 shrink-0">
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              {place.rating.toFixed(1)}
            </span>
          </div>

          <div
            className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs"
            style={{ color: 'var(--text-secondary)' }}
          >
            <span className="inline-flex items-center gap-1 font-medium">
              <MapPin className="w-3.5 h-3.5 text-orange-600 shrink-0" />
              {place.district}
            </span>
            {place.metro && (
              <span className="inline-flex items-center gap-1">
                <TrainFront className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                м. {place.metro}
              </span>
            )}
            <span>· {place.cuisines.join(', ')}</span>
          </div>

          <p
            className="text-xs line-clamp-2 leading-relaxed"
            style={{ color: 'var(--text-secondary)' }}
          >
            {place.description}
          </p>

          {/* Хиты меню с ценами */}
          {place.menu.length > 0 && (
            <div
              className="pt-1.5 border-t space-y-1"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              {place.menu.slice(0, 2).map((dish) => (
                <div
                  key={dish.id}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <span className="truncate opacity-85">{dish.name}</span>
                  <span className="font-semibold tabular-nums shrink-0">
                    {formatUzs(dish.priceUzs)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Подвал карточки: удобства, средний чек и кнопки */}
        <div
          className="pt-2.5 border-t flex items-center justify-between gap-2"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <span className="block text-[10px] uppercase tracking-wider opacity-60">
              Средний чек
            </span>
            <span className="font-bold text-sm tabular-nums text-orange-600 dark:text-orange-400">
              ~{formatUzs(place.averageCheckUzs)}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {place.features.slice(0, 2).map((f) => (
              <span
                key={f}
                className="hidden sm:inline-block px-2 py-0.5 rounded-md text-[10px] font-medium bg-[var(--bg-muted)]"
              >
                {FEATURE_LABELS[f]}
              </span>
            ))}

            {onFocusOnMap && (
              <button
                type="button"
                onClick={() => onFocusOnMap(place)}
                className="px-2.5 py-1.5 rounded-xl text-xs font-medium border border-[var(--border-subtle)] hover:border-orange-500/60 transition-colors cursor-pointer"
                title="Показать на карте Ташкента"
              >
                На карте
              </button>
            )}

            <Link
              to={`/place/${place.slug}`}
              data-testid={`open-place-link-${place.slug}`}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-orange-600 hover:bg-orange-700 text-white transition-colors"
            >
              Меню
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
