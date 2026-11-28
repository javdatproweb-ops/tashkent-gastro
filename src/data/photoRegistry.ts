import type { Place } from '../types/gastro';

/**
 * Нормализует URL изображения, отбрасывая декоративные query-параметры,
 * чтобы гарантировать строгую уникальность каждого снимка.
 */
export function normalizePhotoKey(url: string): string {
  try {
    const parsed = new URL(url.trim());
    // Для upload.wikimedia.org оставляем имя исходного файла без ширины превью
    if (parsed.hostname.includes('wikimedia.org')) {
      const parts = parsed.pathname.split('/');
      const thumbIndex = parts.indexOf('thumb');
      if (thumbIndex !== -1 && parts.length > thumbIndex + 3) {
        return `wikimedia:${parts[thumbIndex + 3].toLowerCase()}`;
      }
    }
    return `${parsed.hostname.toLowerCase()}${parsed.pathname.toLowerCase()}`;
  } catch {
    return url.trim().toLowerCase();
  }
}

export interface PhotoValidationReport {
  totalVenuePhotos: number;
  totalDishPhotos: number;
  totalUniquePhotos: number;
  duplicates: string[];
}

/**
 * Проверяет массив заведений на отсутствие повторяющихся фотографий
 * как среди интерьеров заведений, так и среди всех блюд меню.
 */
export function validatePlacesUniquePhotos(places: Place[]): PhotoValidationReport {
  const seen = new Map<string, string>();
  const duplicates: string[] = [];
  let totalVenuePhotos = 0;
  let totalDishPhotos = 0;

  for (const place of places) {
    for (const photo of place.photos) {
      totalVenuePhotos += 1;
      const key = normalizePhotoKey(photo.url);
      const owner = `place:${place.slug}`;
      if (seen.has(key)) {
        duplicates.push(`Дубликат фото [${key}]: ${seen.get(key)} <-> ${owner}`);
      } else {
        seen.set(key, owner);
      }
    }

    for (const item of place.menu) {
      if (!item.photoUrl) continue;
      totalDishPhotos += 1;
      const key = normalizePhotoKey(item.photoUrl);
      const owner = `dish:${place.slug}/${item.id}`;
      if (seen.has(key)) {
        duplicates.push(`Дубликат фото блюда [${key}]: ${seen.get(key)} <-> ${owner}`);
      } else {
        seen.set(key, owner);
      }
    }
  }

  return {
    totalVenuePhotos,
    totalDishPhotos,
    totalUniquePhotos: seen.size,
    duplicates,
  };
}
