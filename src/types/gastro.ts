export type TashkentDistrict =
  | 'Юнусабадский'
  | 'Мирзо-Улугбекский'
  | 'Мирабадский'
  | 'Яккасарайский'
  | 'Шайхантахурский'
  | 'Чиланзарский'
  | 'Алмазарский'
  | 'Учтепинский'
  | 'Яшнабадский'
  | 'Сергелийский'
  | 'Бектемирский'
  | 'Янгихаётский';

export type PlaceCategory =
  | 'Ресторан'
  | 'Кафе'
  | 'Кофейня'
  | 'Центр плова'
  | 'Чайхана'
  | 'Пекарня'
  | 'Стейк-хаус'
  | 'Фастфуд';

export type CuisineType =
  | 'Узбекская'
  | 'Европейская'
  | 'Итальянская'
  | 'Турецкая'
  | 'Кавказская'
  | 'Паназиатская'
  | 'Японская'
  | 'Кофейня и десерты'
  | 'Авторская'
  | 'Стейки и гриль';

export type PlaceFeature =
  | 'terrace'
  | 'halal'
  | '24_7'
  | 'kids_zone'
  | 'vip_cabins'
  | 'parking'
  | 'wifi'
  | 'live_music';

export type MenuCategory =
  | 'Закуски и салаты'
  | 'Супы'
  | 'Горячее, Плов и Шашлык'
  | 'Десерты и выпечка'
  | 'Чай и напитки';

export type DishTag =
  | 'Хит'
  | 'Халяль'
  | 'Острое'
  | 'Вегетарианское'
  | 'На компанию';

export interface UniquePhoto {
  url: string;
  alt: string;
  caption?: string;
}

export interface MenuItem {
  id: string;
  category: MenuCategory;
  name: string;
  description: string;
  weight: string;
  priceUzs: number;
  photoUrl?: string;
  tags: DishTag[];
}

export interface ReviewItem {
  id: string;
  author: string;
  rating: number;
  date: string;
  comment: string;
  orderedDishes?: string;
}

export interface Place {
  id: string;
  slug: string;
  name: string;
  category: PlaceCategory;
  cuisines: CuisineType[];
  district: TashkentDistrict;
  metro: string | null;
  address: string;
  landmark?: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  description: string;
  averageCheckUzs: number;
  serviceFeePercent: number;
  rating: number;
  reviewCount: number;
  workingHours: {
    open: string;
    close: string;
    is24h?: boolean;
  };
  phone: string;
  instagram?: string;
  website?: string;
  features: PlaceFeature[];
  photos: UniquePhoto[];
  menu: MenuItem[];
  reviews: ReviewItem[];
  source: 'curated' | 'osm';
}

export type PriceBracket = 'all' | 'budget' | 'mid' | 'upper' | 'premium';

export interface CatalogFilters {
  query: string;
  district: TashkentDistrict | 'all';
  metro: string | 'all';
  cuisine: CuisineType | 'all';
  category: PlaceCategory | 'all';
  priceBracket: PriceBracket;
  features: PlaceFeature[];
  onlyOpenNow: boolean;
  onlyWithRealPhotos: boolean;
}

export interface BillEntry {
  item: MenuItem;
  quantity: number;
}

export interface BookingRecord {
  id: string;
  placeId: string;
  placeName: string;
  guestName: string;
  guestPhone: string;
  date: string;
  time: string;
  guestsCount: number;
  seatingZone: 'Основной зал' | 'Летняя терраса' | 'VIP-кабинка';
  comment?: string;
  createdAt: string;
}

export interface GeminiCatalogSummaryItem {
  id: string;
  slug: string;
  name: string;
  category: PlaceCategory;
  cuisines: CuisineType[];
  district: TashkentDistrict;
  metro: string | null;
  averageCheckUzs: number;
  rating: number;
  features: PlaceFeature[];
  topDishes: string[];
}

export interface GeminiAssistantRequest {
  mode: 'search' | 'concierge' | 'place_menu';
  query: string;
  catalogSummary?: GeminiCatalogSummaryItem[];
  placeContext?: {
    id: string;
    name: string;
    district: TashkentDistrict;
    averageCheckUzs: number;
    serviceFeePercent: number;
    features: PlaceFeature[];
    menu: Array<{
      id: string;
      category: MenuCategory;
      name: string;
      priceUzs: number;
      weight: string;
      tags: DishTag[];
    }>;
  };
}

export interface GeminiAssistantResponse {
  reply: string;
  recommendedPlaceIds: string[];
  suggestedDishIds?: string[];
  suggestedFilters?: Partial<{
    district: TashkentDistrict;
    cuisine: CuisineType;
    priceBracket: PriceBracket;
    features: PlaceFeature[];
    onlyOpenNow: boolean;
  }>;
  modelUsed: string;
  liveApi: boolean;
}
