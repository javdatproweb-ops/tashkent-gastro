import type { PlaceFeature, TashkentDistrict } from '../types/gastro';

export interface DistrictMeta {
  name: TashkentDistrict;
  center: { lat: number; lng: number };
  description: string;
}

export const TASHKENT_CENTER = { lat: 41.3111, lng: 69.2797 };

export const TASHKENT_DISTRICTS: DistrictMeta[] = [
  {
    name: 'Мирабадский',
    center: { lat: 41.2945, lng: 69.2775 },
    description: 'Улица Тараса Шевченко, Ойбек и гастрономический квартал столицы',
  },
  {
    name: 'Юнусабадский',
    center: { lat: 41.3562, lng: 69.2868 },
    description: 'Амир Темур, Бодомзор, Центр Плова и панорамные рестораны',
  },
  {
    name: 'Мирзо-Улугбекский',
    center: { lat: 41.3285, lng: 69.3342 },
    description: 'Ц-1, Дархан, Буюк Ипак Йули и уютные европейские кафе с террасами',
  },
  {
    name: 'Яккасарайский',
    center: { lat: 41.2818, lng: 69.2545 },
    description: 'Улица Шота Руставели, Бабура, Seoul Mun и авторские рестораны',
  },
  {
    name: 'Шайхантахурский',
    center: { lat: 41.3242, lng: 69.2428 },
    description: 'Tashkent City, Чорсу, Самарканд Дарвоза и легендарные чайханы',
  },
  {
    name: 'Чиланзарский',
    center: { lat: 41.2775, lng: 69.2055 },
    description: 'Кварталы Чиланзара, Новза, Magic City и круглосуточные места',
  },
  {
    name: 'Алмазарский',
    center: { lat: 41.3515, lng: 69.2215 },
    description: 'Каракамыш, Себзар, Хазрати Имам и аутентичная узбекская кухня',
  },
  {
    name: 'Учтепинский',
    center: { lat: 41.2872, lng: 69.1645 },
    description: 'Фархадский базар, Лутфий и большие семейные рестораны',
  },
  {
    name: 'Яшнабадский',
    center: { lat: 41.2925, lng: 69.3455 },
    description: 'Паркентская, Авиасозлар и шашлычные дворики',
  },
  {
    name: 'Сергелийский',
    center: { lat: 41.2245, lng: 69.2195 },
    description: 'Янги Сергели, семейные кафе и современные лаунж-пространства',
  },
  {
    name: 'Бектемирский',
    center: { lat: 41.2335, lng: 69.3335 },
    description: 'Водник, Куйлюк-мост и прибрежные чайханы с топчанами',
  },
  {
    name: 'Янгихаётский',
    center: { lat: 41.2045, lng: 69.2035 },
    description: 'Индекс, новые кварталы Янгихаёта и национальные центры плова',
  },
];

export const TASHKENT_METRO_STATIONS: string[] = [
  'Амир Темур Хиёбони',
  'Ойбек',
  'Минг Урик',
  'Космонавтлар',
  'Алишер Навои',
  'Пахтакор',
  'Чорсу',
  'Гафур Гулям',
  'Минор',
  'Бодомзор',
  'Шахристан',
  'Юнусабад',
  'Хамид Алимджан',
  'Пушкинская',
  'Буюк Ипак Йули',
  'Новза',
  'Мирзо Улугбек',
  'Чиланзар',
  'Беруни',
  'Тинчлик',
  'Машинасозлар',
  'Дустлик',
  'Сергели',
  'Янгихаёт',
  'Куйлюк',
];

export const FEATURE_LABELS: Record<PlaceFeature, string> = {
  terrace: 'Летняя терраса',
  halal: '100% Халяль',
  '24_7': 'Работает 24/7',
  kids_zone: 'Детская зона',
  vip_cabins: 'VIP-кабинки',
  parking: 'Своя парковка',
  wifi: 'Быстрый Wi-Fi',
  live_music: 'Живая музыка',
};

/**
 * Определяет ближайший район Ташкента по географическим координатам (для заведений из OSM).
 */
export function resolveDistrictByCoords(lat: number, lng: number): TashkentDistrict {
  let closest: TashkentDistrict = 'Мирабадский';
  let minDistanceSq = Number.POSITIVE_INFINITY;

  for (const d of TASHKENT_DISTRICTS) {
    const dLat = lat - d.center.lat;
    const dLng = (lng - d.center.lng) * 0.75;
    const distSq = dLat * dLat + dLng * dLng;
    if (distSq < minDistanceSq) {
      minDistanceSq = distSq;
      closest = d.name;
    }
  }

  return closest;
}
