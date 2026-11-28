import type { BookingRecord, ReviewItem } from '../types/gastro';

const FAVORITES_KEY = 'tashkent_gastro_favorites_v1';
const REVIEWS_KEY = 'tashkent_gastro_reviews_v1';
const BOOKINGS_KEY = 'tashkent_gastro_bookings_v1';
const THEME_KEY = 'tashkent_gastro_theme_v1';
const GEMINI_KEY_STORAGE = 'tashkent_gastro_gemini_key_v1';

export function getFavoriteIds(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function toggleFavoriteId(placeId: string): string[] {
  const current = new Set(getFavoriteIds());
  if (current.has(placeId)) {
    current.delete(placeId);
  } else {
    current.add(placeId);
  }
  const updated = Array.from(current);
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage quota errors
  }
  return updated;
}

export function getUserReviewsMap(): Record<string, ReviewItem[]> {
  try {
    const raw = localStorage.getItem(REVIEWS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, ReviewItem[]>) : {};
  } catch {
    return {};
  }
}

export function addUserReview(placeId: string, review: ReviewItem): ReviewItem[] {
  const map = getUserReviewsMap();
  const list = [review, ...(map[placeId] ?? [])];
  map[placeId] = list;
  try {
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
  return list;
}

export function getSavedBookings(): BookingRecord[] {
  try {
    const raw = localStorage.getItem(BOOKINGS_KEY);
    return raw ? (JSON.parse(raw) as BookingRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveBookingRecord(record: BookingRecord): BookingRecord[] {
  const next = [record, ...getSavedBookings()];
  try {
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function getStoredTheme(): 'light' | 'dark' {
  try {
    return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function setStoredTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore
  }
}

export function getStoredGeminiApiKey(): string {
  try {
    return sessionStorage.getItem(GEMINI_KEY_STORAGE) || localStorage.getItem(GEMINI_KEY_STORAGE) || '';
  } catch {
    return '';
  }
}

export function setStoredGeminiApiKey(key: string): void {
  try {
    const trimmed = key.trim();
    if (trimmed) {
      sessionStorage.setItem(GEMINI_KEY_STORAGE, trimmed);
      localStorage.setItem(GEMINI_KEY_STORAGE, trimmed);
    } else {
      sessionStorage.removeItem(GEMINI_KEY_STORAGE);
      localStorage.removeItem(GEMINI_KEY_STORAGE);
    }
  } catch {
    // ignore
  }
}
