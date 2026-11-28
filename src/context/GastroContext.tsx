import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { CatalogFilters, Place, ReviewItem } from '../types/gastro';
import { CURATED_TASHKENT_PLACES } from '../data/curatedPlaces';
import { INITIAL_OSM_TASHKENT_PLACES } from '../data/osmSnapshot';
import { fetchLiveTashkentOsmPlaces } from '../services/overpassService';
import {
  addUserReview,
  getFavoriteIds,
  getStoredGeminiApiKey,
  getStoredTheme,
  getUserReviewsMap,
  setStoredGeminiApiKey,
  setStoredTheme,
  toggleFavoriteId,
} from '../services/storageService';
import { DEFAULT_FILTERS } from '../utils/filterPlaces';

interface GastroContextValue {
  places: Place[];
  osmSyncing: boolean;
  favoriteIds: string[];
  toggleFavorite: (placeId: string) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  filters: CatalogFilters;
  setFilters: React.Dispatch<React.SetStateAction<CatalogFilters>>;
  resetFilters: () => void;
  isConciergeOpen: boolean;
  setConciergeOpen: (open: boolean) => void;
  conciergeInitialPrompt: string;
  openConciergeWithPrompt: (prompt?: string) => void;
  isApiKeyModalOpen: boolean;
  setApiKeyModalOpen: (open: boolean) => void;
  geminiApiKey: string;
  saveGeminiKey: (key: string) => void;
  addReviewToPlace: (placeId: string, review: ReviewItem) => void;
}

const GastroContext = createContext<GastroContextValue | null>(null);

export function GastroProvider({ children }: { children: ReactNode }) {
  const [liveOsmPlaces, setLiveOsmPlaces] = useState<Place[]>([]);
  const [osmSyncing, setOsmSyncing] = useState<boolean>(false);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => getFavoriteIds());
  const [theme, setTheme] = useState<'light' | 'dark'>(() => getStoredTheme());
  const [filters, setFilters] = useState<CatalogFilters>(DEFAULT_FILTERS);
  const [isConciergeOpen, setConciergeOpen] = useState<boolean>(false);
  const [conciergeInitialPrompt, setConciergeInitialPrompt] = useState<string>('');
  const [isApiKeyModalOpen, setApiKeyModalOpen] = useState<boolean>(false);
  const [geminiApiKey, setGeminiApiKey] = useState<string>(() => getStoredGeminiApiKey());
  const [userReviewsMap, setUserReviewsMap] = useState<Record<string, ReviewItem[]>>(() =>
    getUserReviewsMap(),
  );

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    setStoredTheme(theme);
  }, [theme]);

  useEffect(() => {
    let cancelled = false;
    const base = [...CURATED_TASHKENT_PLACES, ...INITIAL_OSM_TASHKENT_PLACES];
    setOsmSyncing(true);
    fetchLiveTashkentOsmPlaces(base)
      .then((extra) => {
        if (!cancelled && extra.length > 0) {
          setLiveOsmPlaces(extra);
        }
      })
      .finally(() => {
        if (!cancelled) setOsmSyncing(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const places = useMemo(() => {
    const base = [...CURATED_TASHKENT_PLACES, ...INITIAL_OSM_TASHKENT_PLACES];
    const existingNames = new Set(base.map((p) => p.name.toLowerCase()));
    const merged = [...base];
    for (const extra of liveOsmPlaces) {
      if (!existingNames.has(extra.name.toLowerCase())) {
        existingNames.add(extra.name.toLowerCase());
        merged.push(extra);
      }
    }
    return merged.map((place) => {
      const extraReviews = userReviewsMap[place.id];
      if (!extraReviews || extraReviews.length === 0) return place;
      return {
        ...place,
        reviews: [...extraReviews, ...place.reviews],
        reviewCount: place.reviewCount + extraReviews.length,
      };
    });
  }, [liveOsmPlaces, userReviewsMap]);

  const toggleFavorite = useCallback((placeId: string) => {
    setFavoriteIds(toggleFavoriteId(placeId));
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const openConciergeWithPrompt = useCallback((prompt = '') => {
    setConciergeInitialPrompt(prompt);
    setConciergeOpen(true);
  }, []);

  const saveGeminiKey = useCallback((key: string) => {
    setStoredGeminiApiKey(key);
    setGeminiApiKey(key.trim());
  }, []);

  const addReviewToPlace = useCallback((placeId: string, review: ReviewItem) => {
    addUserReview(placeId, review);
    setUserReviewsMap(getUserReviewsMap());
  }, []);

  const value = useMemo<GastroContextValue>(
    () => ({
      places,
      osmSyncing,
      favoriteIds,
      toggleFavorite,
      theme,
      toggleTheme,
      filters,
      setFilters,
      resetFilters,
      isConciergeOpen,
      setConciergeOpen,
      conciergeInitialPrompt,
      openConciergeWithPrompt,
      isApiKeyModalOpen,
      setApiKeyModalOpen,
      geminiApiKey,
      saveGeminiKey,
      addReviewToPlace,
    }),
    [
      places,
      osmSyncing,
      favoriteIds,
      toggleFavorite,
      theme,
      toggleTheme,
      filters,
      resetFilters,
      isConciergeOpen,
      conciergeInitialPrompt,
      openConciergeWithPrompt,
      isApiKeyModalOpen,
      geminiApiKey,
      saveGeminiKey,
      addReviewToPlace,
    ],
  );

  return <GastroContext.Provider value={value}>{children}</GastroContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useGastro() {
  const ctx = useContext(GastroContext);
  if (!ctx) {
    throw new Error('useGastro must be used inside GastroProvider');
  }
  return ctx;
}
