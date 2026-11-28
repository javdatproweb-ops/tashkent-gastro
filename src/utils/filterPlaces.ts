import type { CatalogFilters, Place, PriceBracket } from '../types/gastro';
import { isPlaceOpenNow } from './format';

export const DEFAULT_FILTERS: CatalogFilters = {
  query: '',
  district: 'all',
  metro: 'all',
  cuisine: 'all',
  category: 'all',
  priceBracket: 'all',
  features: [],
  onlyOpenNow: false,
  onlyWithRealPhotos: false,
};

function matchesPriceBracket(avgCheckUzs: number, bracket: PriceBracket): boolean {
  if (bracket === 'all') return true;
  if (bracket === 'budget') return avgCheckUzs <= 85000;
  if (bracket === 'mid') return avgCheckUzs > 85000 && avgCheckUzs <= 180000;
  if (bracket === 'upper') return avgCheckUzs > 180000 && avgCheckUzs <= 260000;
  return avgCheckUzs > 260000;
}

export function filterPlaces(places: Place[], filters: CatalogFilters): Place[] {
  const q = filters.query.trim().toLowerCase();

  return places.filter((place) => {
    if (filters.district !== 'all' && place.district !== filters.district) {
      return false;
    }
    if (filters.metro !== 'all' && place.metro !== filters.metro) {
      return false;
    }
    if (filters.cuisine !== 'all' && !place.cuisines.includes(filters.cuisine)) {
      return false;
    }
    if (filters.category !== 'all' && place.category !== filters.category) {
      return false;
    }
    if (!matchesPriceBracket(place.averageCheckUzs, filters.priceBracket)) {
      return false;
    }
    if (filters.onlyOpenNow && !isPlaceOpenNow(place.workingHours)) {
      return false;
    }
    if (filters.onlyWithRealPhotos && place.photos.length === 0) {
      return false;
    }
    if (filters.features.length > 0) {
      const hasAll = filters.features.every((f) => place.features.includes(f));
      if (!hasAll) return false;
    }

    if (q.length > 0) {
      const inBasic =
        place.name.toLowerCase().includes(q) ||
        place.address.toLowerCase().includes(q) ||
        place.district.toLowerCase().includes(q) ||
        place.category.toLowerCase().includes(q) ||
        place.description.toLowerCase().includes(q) ||
        (place.metro && place.metro.toLowerCase().includes(q)) ||
        place.cuisines.some((c) => c.toLowerCase().includes(q));

      if (inBasic) return true;

      const inMenu = place.menu.some(
        (dish) =>
          dish.name.toLowerCase().includes(q) ||
          dish.description.toLowerCase().includes(q),
      );
      return inMenu;
    }

    return true;
  });
}
