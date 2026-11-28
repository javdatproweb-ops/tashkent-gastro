import type {
  GeminiAssistantRequest,
  GeminiAssistantResponse,
  Place,
} from '../types/gastro';
import { getStoredGeminiApiKey } from './storageService';

export function buildCatalogSummaryForAi(places: Place[]) {
  // Передаём репрезентативный срез флагманских мест всех 12 районов Ташкента
  return places.slice(0, 36).map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    category: p.category,
    cuisines: p.cuisines,
    district: p.district,
    metro: p.metro,
    averageCheckUzs: p.averageCheckUzs,
    rating: p.rating,
    features: p.features,
    topDishes: p.menu.slice(0, 3).map((m) => m.name),
  }));
}

export async function askGeminiGastro(
  request: GeminiAssistantRequest,
): Promise<GeminiAssistantResponse> {
  const storedKey = getStoredGeminiApiKey();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (storedKey) {
    headers['x-gemini-api-key'] = storedKey;
  }

  const res = await fetch('/api/gemini', {
    method: 'POST',
    headers,
    body: JSON.stringify(request),
  });

  if (!res.ok) {
    throw new Error(`Ошибка запроса к Gemini API (${res.status})`);
  }

  return (await res.json()) as GeminiAssistantResponse;
}
