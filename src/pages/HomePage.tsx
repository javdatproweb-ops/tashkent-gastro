import { useMemo, useState } from 'react';
import { List, Map as MapIcon, Sparkles, Utensils } from 'lucide-react';
import type { Place, TashkentDistrict } from '../types/gastro';
import { TASHKENT_CENTER, TASHKENT_DISTRICTS } from '../data/districts';
import { useGastro } from '../context/GastroContext';
import { filterPlaces } from '../utils/filterPlaces';
import { FilterBar } from '../components/catalog/FilterBar';
import { PlaceCard } from '../components/catalog/PlaceCard';
import { TashkentMap } from '../components/map/TashkentMap';

interface HomePageProps {
  aiBannerMessage?: string | null;
  onClearAiBanner?: () => void;
}

export function HomePage({ aiBannerMessage, onClearAiBanner }: HomePageProps) {
  const { places, favoriteIds, toggleFavorite, theme, filters, resetFilters } = useGastro();

  const [hoveredPlaceId, setHoveredPlaceId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<'list' | 'map'>('list');
  const [visibleLimit, setVisibleLimit] = useState<number>(24);
  const [flyToTarget, setFlyToTarget] = useState<{
    lat: number;
    lng: number;
    zoom: number;
  } | null>(null);

  const filteredPlaces = useMemo(() => {
    const list = filterPlaces(places, filters);
    // Сначала показываем детально верифицированные места с фото-галереей, затем живые точки OSM
    return [...list].sort((a, b) => {
      if (a.photos.length > 0 && b.photos.length === 0) return -1;
      if (a.photos.length === 0 && b.photos.length > 0) return 1;
      return b.rating - a.rating;
    });
  }, [places, filters]);

  const handleDistrictFlyTo = (district: TashkentDistrict | 'all') => {
    setVisibleLimit(24);
    if (district === 'all') {
      setFlyToTarget({ lat: TASHKENT_CENTER.lat, lng: TASHKENT_CENTER.lng, zoom: 12 });
      return;
    }
    const found = TASHKENT_DISTRICTS.find((d) => d.name === district);
    if (found) {
      setFlyToTarget({ lat: found.center.lat, lng: found.center.lng, zoom: 14 });
    }
  };

  const handleFocusPlaceOnMap = (place: Place) => {
    setFlyToTarget({
      lat: place.coordinates.lat,
      lng: place.coordinates.lng,
      zoom: 16,
    });
    if (window.innerWidth < 1024) {
      setMobileView('map');
    }
  };

  const visiblePlaces = filteredPlaces.slice(0, visibleLimit);

  return (
    <div className="flex flex-col flex-1">
      <FilterBar
        totalFound={filteredPlaces.length}
        onDistrictFlyTo={handleDistrictFlyTo}
      />

      {aiBannerMessage && (
        <div
          data-testid="ai-search-banner"
          className="mx-4 sm:mx-6 mt-3 px-4 py-3 rounded-2xl border border-orange-500/40 bg-orange-600/8 flex items-start justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 text-xs sm:text-sm">
            <Sparkles className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-orange-600 dark:text-orange-400 mr-1.5">
                Gemini 3.1 Flash Lite:
              </span>
              <span>{aiBannerMessage}</span>
            </div>
          </div>
          {onClearAiBanner && (
            <button
              type="button"
              onClick={onClearAiBanner}
              className="text-xs font-semibold text-orange-600 shrink-0 hover:underline cursor-pointer"
            >
              Скрыть
            </button>
          )}
        </div>
      )}

      {/* Split-View: слева каталог карточек, справа закреплённая живая карта Ташкента */}
      <div className="max-w-[1600px] w-full mx-auto flex-1 lg:grid lg:grid-cols-12">
        {/* Каталог заведений */}
        <div
          className={`lg:col-span-7 px-4 sm:px-6 py-5 ${
            mobileView === 'map' ? 'hidden lg:block' : 'block'
          }`}
        >
          {filteredPlaces.length === 0 ? (
            <div
              className="rounded-2xl border p-10 text-center space-y-3"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div className="w-12 h-12 rounded-2xl bg-orange-600/10 text-orange-600 flex items-center justify-center mx-auto">
                <Utensils className="w-6 h-6" />
              </div>
              <h2 className="font-display font-bold text-lg">
                По выбранным фильтрам заведений не найдено
              </h2>
              <p className="text-sm opacity-75 max-w-md mx-auto">
                Попробуйте сбросить часть ограничений или спросите нашего ИИ-консьержа Gemini 3.1 — он подберёт ближайшие кафе и рестораны в соседнем районе Ташкента.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold cursor-pointer"
              >
                Сбросить все фильтры
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {visiblePlaces.map((place) => (
                  <PlaceCard
                    key={place.id}
                    place={place}
                    isFavorite={favoriteIds.includes(place.id)}
                    onToggleFavorite={toggleFavorite}
                    onHoverChange={setHoveredPlaceId}
                    onFocusOnMap={handleFocusPlaceOnMap}
                  />
                ))}
              </div>

              {filteredPlaces.length > visibleLimit && (
                <div className="mt-6 text-center">
                  <button
                    type="button"
                    data-testid="load-more-places-btn"
                    onClick={() => setVisibleLimit((prev) => prev + 24)}
                    className="px-5 py-2.5 rounded-xl border border-[var(--border-subtle)] hover:border-orange-500 font-semibold text-xs transition-colors cursor-pointer"
                    style={{ backgroundColor: 'var(--bg-surface)' }}
                  >
                    Показать ещё заведения ({filteredPlaces.length - visibleLimit} осталось)
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Живая интерактивная карта Ташкента */}
        <div
          className={`lg:col-span-5 lg:sticky lg:top-[69px] lg:h-[calc(100vh-69px)] border-l ${
            mobileView === 'list' ? 'hidden lg:block' : 'block h-[calc(100vh-140px)]'
          }`}
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <TashkentMap
            places={filteredPlaces}
            theme={theme}
            hoveredPlaceId={hoveredPlaceId}
            flyToTarget={flyToTarget}
          />
        </div>
      </div>

      {/* Мобильный переключатель Список / Карта */}
      <div className="lg:hidden fixed bottom-5 left-1/2 -translate-x-1/2 z-40">
        <button
          type="button"
          data-testid="mobile-toggle-map-btn"
          onClick={() => setMobileView((prev) => (prev === 'list' ? 'map' : 'list'))}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-stone-900 dark:bg-orange-600 text-white text-xs font-bold shadow-xl cursor-pointer"
        >
          {mobileView === 'list' ? (
            <>
              <MapIcon className="w-4 h-4 text-orange-400 dark:text-white" />
              <span>На карте Ташкента ({filteredPlaces.length})</span>
            </>
          ) : (
            <>
              <List className="w-4 h-4" />
              <span>Вернуться к списку</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
