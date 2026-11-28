import type { Place } from '../types/gastro';

/**
 * Форматирует сумму в узбекских сумах с неразрывными пробелами: 125 000 сум
 */
export function formatUzs(amount: number): string {
  const rounded = Math.round(amount);
  return `${rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} сум`;
}

/**
 * Краткий формат для пина-капсулы на карте: 85к сум
 */
export function formatShortUzs(amount: number): string {
  return `${Math.round(amount / 1000)}к`;
}

/**
 * Проверяет, открыто ли заведение прямо сейчас по времени Ташкента (Asia/Tashkent, UTC+5)
 */
export function isPlaceOpenNow(workingHours: Place['workingHours']): boolean {
  if (workingHours.is24h) return true;

  try {
    const now = new Date();
    const formatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Tashkent',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const parts = formatter.format(now).split(':');
    const currentMinutes = Number(parts[0]) * 60 + Number(parts[1]);

    const [openH, openM] = workingHours.open.split(':').map(Number);
    const [closeH, closeM] = workingHours.close.split(':').map(Number);
    const openMinutes = openH * 60 + openM;
    const closeMinutes = closeH * 60 + closeM;

    if (closeMinutes <= openMinutes) {
      // Работает после полуночи (например, 10:00 — 02:00)
      return currentMinutes >= openMinutes || currentMinutes <= closeMinutes;
    }
    return currentMinutes >= openMinutes && currentMinutes <= closeMinutes;
  } catch {
    return true;
  }
}

/**
 * Формирует прямые ссылки для построения маршрута по координатам Ташкента
 */
export function buildRouteLinks(lat: number, lng: number, name: string) {
  const encodedName = encodeURIComponent(name);
  return {
    yandexMaps: `https://yandex.uz/maps/?rtext=~${lat},${lng}&rtt=auto`,
    twoGis: `https://2gis.uz/tashkent/directions/points/%7C${lng}%2C${lat}?m=${lng}%2C${lat}%2F16`,
    googleMaps: `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&destination_place_id=${encodedName}`,
  };
}
