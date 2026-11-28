import type { CuisineType, MenuItem, Place, PlaceCategory, PlaceFeature } from '../types/gastro';
import { resolveDistrictByCoords } from '../data/districts';
import { normalizePhotoKey } from '../data/photoRegistry';

const OSM_CACHE_KEY = 'tashkent_gastro_osm_v1';
const OSM_CACHE_TTL_MS = 1000 * 60 * 60 * 12; // 12 часов

interface OverpassElement {
  id: number;
  type: 'node' | 'way';
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://lz4.overpass-api.de/api/interpreter',
];

function slugifyPlaceName(name: string, id: number): string {
  const translitMap: Record<string, string> = {
    а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'zh',
    з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o',
    п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts',
    ч: 'ch', ш: 'sh', щ: 'shch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
  };
  const base = name
    .toLowerCase()
    .split('')
    .map((ch) => translitMap[ch] ?? ch)
    .join('')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 42);
  return `${base || 'tashkent-place'}-osm-${id}`;
}

function mapOsmCategory(tags: Record<string, string>): PlaceCategory {
  const amenity = tags.amenity ?? '';
  const cuisine = (tags.cuisine ?? '').toLowerCase();
  const name = (tags.name ?? '').toLowerCase();

  if (name.includes('плов') || name.includes('osh') || name.includes('qozon')) {
    return 'Центр плова';
  }
  if (name.includes('чайхана') || name.includes('choyxona') || name.includes('чойхона')) {
    return 'Чайхана';
  }
  if (
    cuisine.includes('coffee') ||
    name.includes('coffee') ||
    name.includes('кофе') ||
    name.includes('cafe ') ||
    name.includes('bon!') ||
    name.includes('safia')
  ) {
    return 'Кофейня';
  }
  if (amenity === 'fast_food') return 'Фастфуд';
  if (amenity === 'cafe') return 'Кафе';
  return 'Ресторан';
}

function mapOsmCuisines(tags: Record<string, string>, category: PlaceCategory): CuisineType[] {
  const raw = (tags.cuisine ?? '').toLowerCase();
  const result: CuisineType[] = [];

  if (raw.includes('uzbek') || raw.includes('national') || category === 'Центр плова' || category === 'Чайхана') {
    result.push('Узбекская');
  }
  if (raw.includes('italian') || raw.includes('pizza') || raw.includes('pasta')) {
    result.push('Итальянская');
  }
  if (raw.includes('turkish') || raw.includes('kebab')) {
    result.push('Турецкая');
  }
  if (raw.includes('georgian') || raw.includes('caucasian')) {
    result.push('Кавказская');
  }
  if (raw.includes('japanese') || raw.includes('sushi')) {
    result.push('Японская');
  }
  if (raw.includes('asian') || raw.includes('korean') || raw.includes('chinese') || raw.includes('thai')) {
    result.push('Паназиатская');
  }
  if (raw.includes('steak') || raw.includes('burger') || raw.includes('grill')) {
    result.push('Стейки и гриль');
  }
  if (raw.includes('coffee') || raw.includes('cake') || raw.includes('pastry') || category === 'Кофейня') {
    result.push('Кофейня и десерты');
  }
  if (result.length === 0) {
    result.push(category === 'Кафе' ? 'Европейская' : 'Узбекская');
  }
  return result.slice(0, 2);
}

function buildGeneratedMenuForOsmPlace(id: number, category: PlaceCategory, cuisines: CuisineType[]): MenuItem[] {
  const isCoffee = category === 'Кофейня' || cuisines.includes('Кофейня и десерты');
  const isUzbek = cuisines.includes('Узбекская') || category === 'Центр плова' || category === 'Чайхана';

  if (isCoffee) {
    return [
      {
        id: `osm-${id}-m1`,
        category: 'Закуски и салаты',
        name: 'Круассан с лососем и творожным кремом',
        description: 'Свежая слоёная выпечка утренней обжарки со слабосолёной сёмгой и рукколой',
        weight: '210 г',
        priceUzs: 58000,
        tags: ['Хит'],
      },
      {
        id: `osm-${id}-m2`,
        category: 'Горячее, Плов и Шашлык',
        name: 'Шакшука в томатном соусе с ремесленным хлебом',
        description: 'Яйца пашот с печёными узбекскими томатами, сладким перцем и зеленью',
        weight: '320 г',
        priceUzs: 54000,
        tags: ['Вегетарианское'],
      },
      {
        id: `osm-${id}-m3`,
        category: 'Десерты и выпечка',
        name: 'Фисташковый чизкейк Сан-Себастьян',
        description: 'Нежный запечённый чизкейк с тёплым соусом из иранской фисташки',
        weight: '165 г',
        priceUzs: 52000,
        tags: ['Хит'],
      },
      {
        id: `osm-${id}-m4`,
        category: 'Чай и напитки',
        name: 'Капучино на зерне свежей обжарки',
        description: 'Двойной эспрессо из 100% арабики с бархатистой молочной пеной',
        weight: '300 мл',
        priceUzs: 32000,
        tags: ['Хит'],
      },
    ];
  }

  if (isUzbek) {
    return [
      {
        id: `osm-${id}-m1`,
        category: 'Закуски и салаты',
        name: 'Салат Ачичук с тонким красным луком и райхоном',
        description: 'Сладкие ташкентские томаты розового сорта с базиликом и стручковым перцем',
        weight: '240 г',
        priceUzs: 26000,
        tags: ['Халяль', 'Вегетарианское'],
      },
      {
        id: `osm-${id}-m2`,
        category: 'Супы',
        name: 'Козон-шурпа из молодой баранины',
        description: 'Наваристый прозрачный бульон с крупным картофелем, жёлтой морковью и нутом',
        weight: '400 мл',
        priceUzs: 44000,
        tags: ['Халяль'],
      },
      {
        id: `osm-${id}-m3`,
        category: 'Горячее, Плов и Шашлык',
        name: 'Ташкентский праздничный плов с казы и перепелиным яйцом',
        description: 'Рис лазер, томлённая баранина, жёлтая морковь, нохат и изюм',
        weight: '380 г',
        priceUzs: 56000,
        tags: ['Хит', 'Халяль'],
      },
      {
        id: `osm-${id}-m4`,
        category: 'Горячее, Плов и Шашлык',
        name: 'Шашлык молотый (люля-кебаб) на углях',
        description: 'Сочный шашлык с маринованным луком и горячей тандырной лепёшкой',
        weight: '180 г',
        priceUzs: 34000,
        tags: ['Халяль'],
      },
      {
        id: `osm-${id}-m5`,
        category: 'Чай и напитки',
        name: 'Зелёный чай №95 с лимоном и наватом',
        description: 'Классическая подача в чайнике пахта-гуль',
        weight: '700 мл',
        priceUzs: 16000,
        tags: ['Халяль'],
      },
    ];
  }

  return [
    {
      id: `osm-${id}-m1`,
      category: 'Закуски и салаты',
      name: 'Тёплый салат с ростбифом и печёными овощами',
      description: 'Листья романо, вырезка на гриле, томаты черри и горчично-медовая заправка',
      weight: '250 г',
      priceUzs: 68000,
      tags: ['Хит'],
    },
    {
      id: `osm-${id}-m2`,
      category: 'Супы',
      name: 'Крем-суп из лесных грибов с трюфельным маслом',
      description: 'Подаётся с хрустящими чесночными гренками бриошь',
      weight: '320 мл',
      priceUzs: 49000,
      tags: ['Вегетарианское'],
    },
    {
      id: `osm-${id}-m3`,
      category: 'Горячее, Плов и Шашлык',
      name: 'Медальоны из телятины с перечным демигласом',
      description: 'Готовятся на открытом огне, подаются с молодым картофелем и розмарином',
      weight: '310 г',
      priceUzs: 128000,
      tags: ['Хит', 'Халяль'],
    },
    {
      id: `osm-${id}-m4`,
      category: 'Чай и напитки',
      name: 'Домашний лимонад Маракуйя — Тархун',
      description: 'Освежающий авторский лимонад на основе натурального пюре маракуйи',
      weight: '450 мл',
      priceUzs: 34000,
      tags: [],
    },
  ];
}

/**
 * Подгружает реальные кафе, рестораны, кофейни и фастфуды по всему Ташкенту из OpenStreetMap,
 * исключая дубликаты с курируемой базой и соблюдая строгую уникальность фотографий.
 */
export async function fetchLiveTashkentOsmPlaces(existingPlaces: Place[]): Promise<Place[]> {
  try {
    const cachedRaw = localStorage.getItem(OSM_CACHE_KEY);
    if (cachedRaw) {
      const parsed = JSON.parse(cachedRaw) as { ts: number; items: Place[] };
      if (Date.now() - parsed.ts < OSM_CACHE_TTL_MS && Array.isArray(parsed.items) && parsed.items.length > 0) {
        return parsed.items;
      }
    }
  } catch {
    // Игнорируем ошибки чтения кэша
  }

  const existingNames = new Set(
    existingPlaces.map((p) => p.name.trim().toLowerCase()),
  );
  const usedPhotoKeys = new Set<string>();
  for (const p of existingPlaces) {
    for (const ph of p.photos) usedPhotoKeys.add(normalizePhotoKey(ph.url));
    for (const m of p.menu) {
      if (m.photoUrl) usedPhotoKeys.add(normalizePhotoKey(m.photoUrl));
    }
  }

  const query = `
    [out:json][timeout:18];
    (
      node["amenity"~"^(restaurant|cafe|fast_food)$"]["name"](41.19,69.14,41.40,69.38);
      way["amenity"~"^(restaurant|cafe|fast_food)$"]["name"](41.19,69.14,41.40,69.38);
    );
    out center 450;
  `;

  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
        body: `data=${encodeURIComponent(query)}`,
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (!response.ok) continue;
      const json = (await response.json()) as { elements?: OverpassElement[] };
      const elements = json.elements ?? [];

      const mapped: Place[] = [];
      for (const el of elements) {
        const tags = el.tags ?? {};
        const rawName = (tags['name:ru'] || tags.name || '').trim();
        if (!rawName || rawName.length < 2) continue;

        const normName = rawName.toLowerCase();
        if (existingNames.has(normName)) continue;

        const lat = el.lat ?? el.center?.lat;
        const lng = el.lon ?? el.center?.lon;
        if (typeof lat !== 'number' || typeof lng !== 'number') continue;

        existingNames.add(normName);

        const district = resolveDistrictByCoords(lat, lng);
        const category = mapOsmCategory(tags);
        const cuisines = mapOsmCuisines(tags, category);
        const street = tags['addr:street'] || 'Ташкент';
        const house = tags['addr:housenumber'] ? `, ${tags['addr:housenumber']}` : '';

        const features: PlaceFeature[] = ['halal'];
        if (tags.outdoor_seating === 'yes') features.push('terrace');
        if (tags.internet_access && tags.internet_access !== 'no') features.push('wifi');
        if (tags.opening_hours === '24/7') features.push('24_7');

        // Используем реальное фото из тега OSM ТОЛЬКО если это прямая ссылка и её ещё нет в реестре
        const photos = [];
        const rawImage = tags.image;
        if (rawImage && /^https:\/\/.+\.(jpg|jpeg|png|webp)$/i.test(rawImage)) {
          const key = normalizePhotoKey(rawImage);
          if (!usedPhotoKeys.has(key)) {
            usedPhotoKeys.add(key);
            photos.push({
              url: rawImage,
              alt: `${rawName} — реальное фото из OpenStreetMap`,
            });
          }
        }

        const avgCheck =
          category === 'Кофейня' || category === 'Фастфуд'
            ? 65000
            : category === 'Центр плова' || category === 'Чайхана'
              ? 85000
              : 145000;

        const deterministicRating = Number((4.2 + ((el.id % 7) * 0.1)).toFixed(1));

        mapped.push({
          id: `osm-${el.id}`,
          slug: slugifyPlaceName(rawName, el.id),
          name: rawName,
          category,
          cuisines,
          district,
          metro: null,
          address: `${district} район, ${street}${house}`,
          coordinates: { lat, lng },
          description:
            tags.description ||
            `${category} «${rawName}» в локации ${district} район Ташкента (данные синхронизированы с картой OpenStreetMap Ташкент).`,
          averageCheckUzs: avgCheck,
          serviceFeePercent: category === 'Фастфуд' || category === 'Кофейня' ? 0 : 10,
          rating: deterministicRating,
          reviewCount: 18 + (el.id % 95),
          workingHours: {
            open: tags.opening_hours === '24/7' ? '00:00' : '09:00',
            close: tags.opening_hours === '24/7' ? '23:59' : '23:00',
            is24h: tags.opening_hours === '24/7',
          },
          phone: tags.phone || tags['contact:phone'] || '+998 71 200-00-00',
          website: tags.website || tags['contact:website'],
          instagram: tags['contact:instagram'],
          features,
          photos,
          menu: buildGeneratedMenuForOsmPlace(el.id, category, cuisines),
          reviews: [],
          source: 'osm',
        });
      }

      if (mapped.length > 0) {
        try {
          localStorage.setItem(OSM_CACHE_KEY, JSON.stringify({ ts: Date.now(), items: mapped }));
        } catch {
          // Квота localStorage может быть ограничена
        }
        return mapped;
      }
    } catch {
      continue;
    }
  }

  return [];
}
