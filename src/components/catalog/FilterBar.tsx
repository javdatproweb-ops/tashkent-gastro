import { Clock, RotateCcw, SlidersHorizontal, Camera } from 'lucide-react';
import type {
  CuisineType,
  PlaceCategory,
  PlaceFeature,
  PriceBracket,
  TashkentDistrict,
} from '../../types/gastro';
import {
  FEATURE_LABELS,
  TASHKENT_DISTRICTS,
  TASHKENT_METRO_STATIONS,
} from '../../data/districts';
import { useGastro } from '../../context/GastroContext';

const CUISINES: CuisineType[] = [
  'Узбекская',
  'Европейская',
  'Итальянская',
  'Турецкая',
  'Кавказская',
  'Паназиатская',
  'Японская',
  'Кофейня и десерты',
  'Стейки и гриль',
];

const CATEGORIES: PlaceCategory[] = [
  'Ресторан',
  'Кафе',
  'Кофейня',
  'Центр плова',
  'Чайхана',
  'Пекарня',
  'Стейк-хаус',
  'Фастфуд',
];

const PRICE_OPTIONS: { value: PriceBracket; label: string }[] = [
  { value: 'all', label: 'Любой чек' },
  { value: 'budget', label: 'До 85 000 сум' },
  { value: 'mid', label: '85 000 – 180 000 сум' },
  { value: 'upper', label: '180 000 – 260 000 сум' },
  { value: 'premium', label: '260 000+ сум' },
];

const ALL_FEATURES: PlaceFeature[] = [
  'terrace',
  'halal',
  '24_7',
  'kids_zone',
  'vip_cabins',
  'parking',
  'wifi',
  'live_music',
];

interface FilterBarProps {
  totalFound: number;
  onDistrictFlyTo?: (district: TashkentDistrict | 'all') => void;
}

export function FilterBar({ totalFound, onDistrictFlyTo }: FilterBarProps) {
  const { filters, setFilters, resetFilters } = useGastro();

  const hasActiveFilters =
    filters.query !== '' ||
    filters.district !== 'all' ||
    filters.metro !== 'all' ||
    filters.cuisine !== 'all' ||
    filters.category !== 'all' ||
    filters.priceBracket !== 'all' ||
    filters.features.length > 0 ||
    filters.onlyOpenNow ||
    filters.onlyWithRealPhotos;

  const toggleFeature = (feature: PlaceFeature) => {
    setFilters((prev) => ({
      ...prev,
      features: prev.features.includes(feature)
        ? prev.features.filter((f) => f !== feature)
        : [...prev.features, feature],
    }));
  };

  return (
    <section
      className="border-b px-4 sm:px-6 py-3 space-y-3"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      {/* Ряд 1: Все 12 районов Ташкента */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        <button
          type="button"
          data-testid="district-pill-all"
          onClick={() => {
            setFilters((prev) => ({ ...prev, district: 'all' }));
            onDistrictFlyTo?.('all');
          }}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold shrink-0 transition-colors cursor-pointer ${
            filters.district === 'all'
              ? 'bg-orange-600 text-white shadow-xs'
              : 'bg-[var(--bg-muted)] hover:bg-orange-600/10'
          }`}
        >
          Весь Ташкент (12 районов)
        </button>

        {TASHKENT_DISTRICTS.map((d) => {
          const active = filters.district === d.name;
          return (
            <button
              key={d.name}
              type="button"
              data-testid={`district-pill-${d.name}`}
              onClick={() => {
                setFilters((prev) => ({ ...prev, district: d.name }));
                onDistrictFlyTo?.(d.name);
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-medium shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-orange-600 text-white font-semibold shadow-xs'
                  : 'bg-[var(--bg-muted)] hover:bg-orange-600/10'
              }`}
            >
              {d.name}
            </button>
          );
        })}
      </div>

      {/* Ряд 2: Выпадающие селекторы кухни, типа, метро, среднего чека и тумблеры */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold mr-1 opacity-75">
          <SlidersHorizontal className="w-3.5 h-3.5 text-orange-600" />
          <span>Фильтры:</span>
        </div>

        <select
          aria-label="Фильтр по кухне"
          data-testid="filter-cuisine-select"
          value={filters.cuisine}
          onChange={(e) =>
            setFilters((prev) => ({
              ...prev,
              cuisine: e.target.value as CuisineType | 'all',
            }))
          }
          className="px-3 py-1.5 rounded-xl text-xs font-medium border outline-none cursor-pointer"
          style={{
            backgroundColor: 'var(--bg-muted)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <option value="all">Все кухни</option>
          {CUISINES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          aria-label="Фильтр по формату заведения"
          data-testid="filter-category-select"
          value={filters.category}
          onChange={(e) =>
            setFilters((prev) => ({
              ...prev,
              category: e.target.value as PlaceCategory | 'all',
            }))
          }
          className="px-3 py-1.5 rounded-xl text-xs font-medium border outline-none cursor-pointer"
          style={{
            backgroundColor: 'var(--bg-muted)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <option value="all">Все форматы</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          aria-label="Фильтр по станции метро"
          data-testid="filter-metro-select"
          value={filters.metro}
          onChange={(e) =>
            setFilters((prev) => ({
              ...prev,
              metro: e.target.value,
            }))
          }
          className="px-3 py-1.5 rounded-xl text-xs font-medium border outline-none cursor-pointer"
          style={{
            backgroundColor: 'var(--bg-muted)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <option value="all">Любое метро</option>
          {TASHKENT_METRO_STATIONS.map((m) => (
            <option key={m} value={m}>
              м. {m}
            </option>
          ))}
        </select>

        <select
          aria-label="Фильтр по среднему чеку"
          data-testid="filter-price-select"
          value={filters.priceBracket}
          onChange={(e) =>
            setFilters((prev) => ({
              ...prev,
              priceBracket: e.target.value as PriceBracket,
            }))
          }
          className="px-3 py-1.5 rounded-xl text-xs font-medium border outline-none cursor-pointer tabular-nums"
          style={{
            backgroundColor: 'var(--bg-muted)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          {PRICE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <button
          type="button"
          data-testid="filter-open-now-btn"
          onClick={() =>
            setFilters((prev) => ({ ...prev, onlyOpenNow: !prev.onlyOpenNow }))
          }
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
            filters.onlyOpenNow
              ? 'bg-emerald-600 text-white border-emerald-600'
              : 'bg-[var(--bg-muted)] border-[var(--border-subtle)]'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>Открыто сейчас</span>
        </button>

        <button
          type="button"
          data-testid="filter-real-photos-btn"
          onClick={() =>
            setFilters((prev) => ({
              ...prev,
              onlyWithRealPhotos: !prev.onlyWithRealPhotos,
            }))
          }
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
            filters.onlyWithRealPhotos
              ? 'bg-orange-600 text-white border-orange-600'
              : 'bg-[var(--bg-muted)] border-[var(--border-subtle)]'
          }`}
        >
          <Camera className="w-3.5 h-3.5" />
          <span>С фото-туром</span>
        </button>

        {hasActiveFilters && (
          <button
            type="button"
            data-testid="reset-filters-btn"
            onClick={() => {
              resetFilters();
              onDistrictFlyTo?.('all');
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-orange-600 hover:bg-orange-600/10 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Сбросить</span>
          </button>
        )}

        <div
          className="ml-auto text-xs font-semibold tabular-nums"
          data-testid="found-places-counter"
          style={{ color: 'var(--text-secondary)' }}
        >
          Найдено: <span className="text-[var(--text-primary)]">{totalFound}</span>
        </div>
      </div>

      {/* Ряд 3: Чипы удобств */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
        {ALL_FEATURES.map((feat) => {
          const selected = filters.features.includes(feat);
          return (
            <button
              key={feat}
              type="button"
              data-testid={`feature-chip-${feat}`}
              onClick={() => toggleFeature(feat)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border shrink-0 transition-colors cursor-pointer ${
                selected
                  ? 'border-orange-600 bg-orange-600/12 text-orange-600 dark:text-orange-400 font-semibold'
                  : 'border-[var(--border-subtle)] opacity-80 hover:opacity-100'
              }`}
            >
              {FEATURE_LABELS[feat]}
            </button>
          );
        })}
      </div>
    </section>
  );
}
