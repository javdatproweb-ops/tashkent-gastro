import { useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarCheck2,
  Clock,
  Heart,
  MapPin,
  Navigation,
  Phone,
  Star,
  TrainFront,
} from 'lucide-react';
import type { BillEntry, MenuItem, Place } from '../types/gastro';
import { FEATURE_LABELS } from '../data/districts';
import { useGastro } from '../context/GastroContext';
import { buildRouteLinks, formatUzs, isPlaceOpenNow } from '../utils/format';
import { PhotoMosaic } from '../components/place/PhotoMosaic';
import { MenuSection } from '../components/place/MenuSection';
import { BillCalculator } from '../components/place/BillCalculator';
import { BookingModal } from '../components/place/BookingModal';
import { ReviewsSection } from '../components/place/ReviewsSection';
import { TashkentMap } from '../components/map/TashkentMap';

interface PlaceDetailPageProps {
  renderPlaceAiAssistant?: (
    place: Place,
    onHighlightDishes: (ids: string[]) => void,
  ) => ReactNode;
}

export function PlaceDetailPage({ renderPlaceAiAssistant }: PlaceDetailPageProps) {
  const { slug } = useParams<{ slug: string }>();
  const { places, favoriteIds, toggleFavorite, theme, addReviewToPlace } = useGastro();

  const [billMap, setBillMap] = useState<Record<string, BillEntry>>({});
  const [bookingOpen, setBookingOpen] = useState(false);
  const [highlightedDishIds, setHighlightedDishIds] = useState<string[]>([]);

  const place = places.find((p) => p.slug === slug);

  if (!place) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display font-bold text-2xl">Заведение не найдено</h1>
        <p className="text-sm opacity-75">
          Возможно, ссылка устарела. Вернитесь в общий каталог кафе и ресторанов Ташкента.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-orange-600 text-white text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> В каталог Ташкента
        </Link>
      </div>
    );
  }

  const isFavorite = favoriteIds.includes(place.id);
  const openNow = isPlaceOpenNow(place.workingHours);
  const routes = buildRouteLinks(
    place.coordinates.lat,
    place.coordinates.lng,
    place.name,
  );

  const handleAddDish = (dish: MenuItem) => {
    setBillMap((prev) => {
      const current = prev[dish.id];
      return {
        ...prev,
        [dish.id]: {
          item: dish,
          quantity: (current?.quantity ?? 0) + 1,
        },
      };
    });
  };

  const handleRemoveDish = (dishId: string) => {
    setBillMap((prev) => {
      const current = prev[dishId];
      if (!current) return prev;
      if (current.quantity <= 1) {
        const clone = { ...prev };
        delete clone[dishId];
        return clone;
      }
      return {
        ...prev,
        [dishId]: { ...current, quantity: current.quantity - 1 },
      };
    });
  };

  return (
    <main className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 space-y-8">
      {/* Хлебные крошки и шапка ресторана */}
      <div className="space-y-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-600 hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Все кафе и рестораны Ташкента</span>
        </Link>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-orange-600/12 text-orange-600">
                {place.category}
              </span>
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                  openNow
                    ? 'bg-emerald-600/12 text-emerald-600'
                    : 'bg-red-600/12 text-red-600'
                }`}
              >
                {place.workingHours.is24h
                  ? 'Круглосуточно 24/7'
                  : `${openNow ? 'Открыто сейчас' : 'Закрыто'} · ${place.workingHours.open}–${place.workingHours.close}`}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/12 text-amber-600 tabular-nums">
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                {place.rating.toFixed(1)} ({place.reviewCount} оценок)
              </span>
            </div>

            <h1
              data-testid="place-detail-title"
              className="font-display font-extrabold text-2xl sm:text-4xl tracking-tight"
            >
              {place.name}
            </h1>

            <div
              className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm"
              style={{ color: 'var(--text-secondary)' }}
            >
              <span className="inline-flex items-center gap-1.5 font-medium">
                <MapPin className="w-4 h-4 text-orange-600" />
                {place.district} район, {place.address}
              </span>
              {place.metro && (
                <span className="inline-flex items-center gap-1.5">
                  <TrainFront className="w-4 h-4 text-emerald-600" />
                  метро {place.metro}
                </span>
              )}
              <span>· Кухня: {place.cuisines.join(', ')}</span>
            </div>
          </div>

          {/* Главные действия */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              data-testid="detail-favorite-btn"
              onClick={() => toggleFavorite(place.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <Heart
                className={`w-4 h-4 ${
                  isFavorite ? 'fill-orange-600 text-orange-600' : ''
                }`}
              />
              <span>{isFavorite ? 'В избранном' : 'В избранное'}</span>
            </button>

            <a
              href={`tel:${place.phone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-semibold tabular-nums"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <Phone className="w-4 h-4 text-orange-600" />
              <span>{place.phone}</span>
            </a>

            <button
              type="button"
              data-testid="open-booking-modal-btn"
              onClick={() => setBookingOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
            >
              <CalendarCheck2 className="w-4 h-4" />
              <span>Забронировать столик</span>
            </button>
          </div>
        </div>
      </div>

      {/* Фото-мозаика реальных уникальных снимков */}
      <PhotoMosaic place={place} />

      {/* Описание, удобства и маршруты по Ташкенту */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div
          className="lg:col-span-7 rounded-2xl border p-5 sm:p-6 space-y-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <h2 className="font-display font-bold text-lg">О заведении</h2>
          <p className="text-sm leading-relaxed opacity-90">{place.description}</p>

          <div className="flex flex-wrap gap-2 pt-1">
            {place.features.map((f) => (
              <span
                key={f}
                className="px-3 py-1 rounded-xl text-xs font-medium bg-[var(--bg-muted)]"
              >
                ✓ {FEATURE_LABELS[f]}
              </span>
            ))}
          </div>

          <div
            className="pt-3 border-t grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div>
              <span className="block opacity-60">Средний чек</span>
              <strong className="text-sm tabular-nums text-orange-600">
                ~{formatUzs(place.averageCheckUzs)}
              </strong>
            </div>
            <div>
              <span className="block opacity-60">Обслуживание</span>
              <strong className="text-sm tabular-nums">{place.serviceFeePercent}%</strong>
            </div>
            <div>
              <span className="block opacity-60">График (Ташкент)</span>
              <strong className="inline-flex items-center gap-1 text-sm tabular-nums">
                <Clock className="w-3.5 h-3.5 text-emerald-600" />
                {place.workingHours.is24h
                  ? '24/7'
                  : `${place.workingHours.open}–${place.workingHours.close}`}
              </strong>
            </div>
          </div>
        </div>

        {/* Карта проезда и кнопки навигаторов */}
        <div
          className="lg:col-span-5 rounded-2xl border overflow-hidden flex flex-col"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="h-52">
            <TashkentMap
              places={[place]}
              theme={theme}
              hoveredPlaceId={place.id}
              flyToTarget={{
                lat: place.coordinates.lat,
                lng: place.coordinates.lng,
                zoom: 15,
              }}
            />
          </div>
          <div className="p-4 space-y-2.5">
            <p className="text-xs font-semibold">Построить маршрут по Ташкенту в 1 клик:</p>
            <div className="flex flex-wrap gap-2">
              <a
                href={routes.yandexMaps}
                target="_blank"
                rel="noreferrer"
                data-testid="route-yandex-link"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 text-xs font-semibold hover:bg-amber-500/25"
              >
                <Navigation className="w-3.5 h-3.5" /> Яндекс Карты / Go
              </a>
              <a
                href={routes.twoGis}
                target="_blank"
                rel="noreferrer"
                data-testid="route-2gis-link"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 text-xs font-semibold hover:bg-emerald-600/25"
              >
                <Navigation className="w-3.5 h-3.5" /> 2GIS Ташкент
              </a>
              <a
                href={routes.googleMaps}
                target="_blank"
                rel="noreferrer"
                data-testid="route-google-link"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600/15 text-blue-700 dark:text-blue-300 text-xs font-semibold hover:bg-blue-600/25"
              >
                <Navigation className="w-3.5 h-3.5" /> Google Maps
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Сетка меню + липкий калькулятор счёта и ИИ-гид по меню */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8">
          <MenuSection
            menu={place.menu}
            billMap={billMap}
            onAddDish={handleAddDish}
            onRemoveDish={handleRemoveDish}
            highlightedDishIds={highlightedDishIds}
          />
        </div>

        <div className="lg:col-span-4 lg:sticky lg:top-[84px] space-y-4">
          <BillCalculator
            defaultServiceFee={place.serviceFeePercent}
            billMap={billMap}
            onClearBill={() => setBillMap({})}
          />
          {renderPlaceAiAssistant?.(place, setHighlightedDishIds)}
        </div>
      </div>

      {/* Отзывы */}
      <ReviewsSection
        placeId={place.id}
        reviews={place.reviews}
        onAddReview={addReviewToPlace}
      />

      <BookingModal
        place={place}
        isOpen={bookingOpen}
        onClose={() => setBookingOpen(false)}
      />
    </main>
  );
}
