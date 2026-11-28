export interface GeminiCatalogItem {
  id: string;
  slug: string;
  name: string;
  category: string;
  cuisines: string[];
  district: string;
  metro: string | null;
  averageCheckUzs: number;
  rating: number;
  features: string[];
  topDishes: string[];
}

export interface GeminiPlaceMenuContext {
  id: string;
  name: string;
  district: string;
  averageCheckUzs: number;
  serviceFeePercent: number;
  features: string[];
  menu: Array<{
    id: string;
    category: string;
    name: string;
    priceUzs: number;
    weight: string;
    tags: string[];
  }>;
}

export interface GeminiPayload {
  mode: 'search' | 'concierge' | 'place_menu';
  query: string;
  catalogSummary?: GeminiCatalogItem[];
  placeContext?: GeminiPlaceMenuContext;
}

export interface GeminiResult {
  reply: string;
  recommendedPlaceIds: string[];
  suggestedDishIds?: string[];
  suggestedFilters?: {
    district?: string;
    cuisine?: string;
    priceBracket?: 'budget' | 'mid' | 'upper' | 'premium';
    features?: string[];
    onlyOpenNow?: boolean;
  };
  modelUsed: string;
  liveApi: boolean;
}

const TARGET_MODELS = ['gemini-3.1-flash-lite', 'gemini-3.1-flash-lite-preview'];

const DISTRICT_MATCHERS: Array<{ pattern: RegExp; name: string }> = [
  { pattern: /юнусабад/i, name: 'Юнусабадский' },
  { pattern: /мирзо[-\s]?улугбек|дархан|бузбазар/i, name: 'Мирзо-Улугбекский' },
  { pattern: /мирабад|шевченко|ойбек/i, name: 'Мирабадский' },
  { pattern: /яккасара|руставели|бабур/i, name: 'Яккасарайский' },
  { pattern: /шайхантахур|чорсу|tashkent\s*city|ташкент\s*сити/i, name: 'Шайхантахурский' },
  { pattern: /чиланзар|новза|magic\s*city/i, name: 'Чиланзарский' },
  { pattern: /алмазар|себзар|каракамыш|беруни/i, name: 'Алмазарский' },
  { pattern: /учтеп|фархад|лутфи/i, name: 'Учтепинский' },
  { pattern: /яшнабад|паркент|махтумкули/i, name: 'Яшнабадский' },
  { pattern: /сергел/i, name: 'Сергелийский' },
  { pattern: /бектемир|куйлюк|чирчик/i, name: 'Бектемирский' },
  { pattern: /янгиха[её]т|индекс/i, name: 'Янгихаётский' },
];

function buildSemanticFallback(payload: GeminiPayload): GeminiResult {
  const q = payload.query.toLowerCase();

  // Если запрос внутри конкретного ресторана — подбираем блюда из меню
  if (payload.mode === 'place_menu' && payload.placeContext) {
    const ctx = payload.placeContext;
    const budgetMatch = q.match(/(\d{2,3})\s*(?:000|к|тыс)/i);
    const maxBudget = budgetMatch ? Number(budgetMatch[1]) * 1000 : ctx.averageCheckUzs * 2;

    const scoredDishes = ctx.menu.map((dish) => {
      let score = 0;
      if (dish.tags.includes('Хит')) score += 2;
      if (q.includes('остр') && dish.tags.includes('Острое')) score += 4;
      if ((q.includes('вегет') || q.includes('лёгк') || q.includes('салат')) && dish.tags.includes('Вегетарианское')) {
        score += 4;
      }
      if ((q.includes('компан') || q.includes('сет')) && dish.tags.includes('На компанию')) {
        score += 4;
      }
      if (q.includes('кофе') || q.includes('чай') || q.includes('напит')) {
        if (dish.category === 'Чай и напитки') score += 4;
      }
      if (q.includes('десерт') || q.includes('сладк')) {
        if (dish.category === 'Десерты и выпечка') score += 4;
      }
      return { dish, score };
    });

    scoredDishes.sort((a, b) => b.score - a.score);

    const chosen: typeof ctx.menu = [];
    let runningSum = 0;
    for (const { dish } of scoredDishes) {
      const withFee = Math.round((runningSum + dish.priceUzs) * (1 + ctx.serviceFeePercent / 100));
      if (withFee <= maxBudget || chosen.length < 2) {
        chosen.push(dish);
        runningSum += dish.priceUzs;
      }
      if (chosen.length >= 3) break;
    }

    const totalWithService = Math.round(runningSum * (1 + ctx.serviceFeePercent / 100));
    const names = chosen.map((d) => `«${d.name}» (${d.priceUzs.toLocaleString('ru-RU')} сум)`).join(', ');

    return {
      reply: `В заведении «${ctx.name}» рекомендую попробовать: ${names}. С учётом обслуживания ${ctx.serviceFeePercent}% ориентировочный счёт составит около ${totalWithService.toLocaleString('ru-RU')} сум. Рекомендованные блюда подсвечены в меню!`,
      recommendedPlaceIds: [ctx.id],
      suggestedDishIds: chosen.map((c) => c.id),
      modelUsed: 'gemini-3.1-flash-lite (локальный семантический движок)',
      liveApi: false,
    };
  }

  // Поиск по каталогу Ташкента
  const catalog = payload.catalogSummary ?? [];
  const suggestedFilters: NonNullable<GeminiResult['suggestedFilters']> = {};

  for (const dm of DISTRICT_MATCHERS) {
    if (dm.pattern.test(q)) {
      suggestedFilters.district = dm.name;
      break;
    }
  }

  if (/плов|узбек|самс|шашлык|чайхан|лагман|шурп/i.test(q)) {
    suggestedFilters.cuisine = 'Узбекская';
  } else if (/кофе|круассан|завтрак|ноутбук|пекарн/i.test(q)) {
    suggestedFilters.cuisine = 'Кофейня и десерты';
  } else if (/пицц|паст|итальян|сыроварн/i.test(q)) {
    suggestedFilters.cuisine = 'Итальянская';
  } else if (/турец|кебаб|пахлав/i.test(q)) {
    suggestedFilters.cuisine = 'Турецкая';
  } else if (/хинкал|хачапур|грузин|кавказ/i.test(q)) {
    suggestedFilters.cuisine = 'Кавказская';
  } else if (/суши|ролл|рамен|том\s*ям|япон|азиат/i.test(q)) {
    suggestedFilters.cuisine = 'Паназиатская';
  }

  const features: string[] = [];
  if (/террас|веранд|улиц|двор/i.test(q)) features.push('terrace');
  if (/парковк|машин/i.test(q)) features.push('parking');
  if (/24\/7|круглосут|ночь/i.test(q)) features.push('24_7');
  if (/детск|ребен|семь/i.test(q)) features.push('kids_zone');
  if (/кабинк|vip|приват/i.test(q)) features.push('vip_cabins');
  if (/wi-?fi|работ|ноутбук/i.test(q)) features.push('wifi');
  if (features.length > 0) suggestedFilters.features = features;

  const budgetMatch = q.match(/до\s*(\d{2,3})\s*(?:000|к|тыс)/i);
  if (budgetMatch) {
    const val = Number(budgetMatch[1]) * 1000;
    if (val <= 90000) suggestedFilters.priceBracket = 'budget';
    else if (val <= 180000) suggestedFilters.priceBracket = 'mid';
    else if (val <= 260000) suggestedFilters.priceBracket = 'upper';
  }

  const scored = catalog.map((item) => {
    let score = item.rating;
    if (suggestedFilters.district && item.district === suggestedFilters.district) score += 8;
    if (suggestedFilters.cuisine && item.cuisines.includes(suggestedFilters.cuisine)) score += 6;
    for (const f of features) {
      if (item.features.includes(f)) score += 3;
    }
    for (const dish of item.topDishes) {
      if (q.split(/\s+/).some((w) => w.length > 3 && dish.toLowerCase().includes(w))) {
        score += 4;
      }
    }
    return { item, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, 3).map((s) => s.item);

  const summaryNames = top
    .map((p) => `«${p.name}» (${p.district}, ~${p.averageCheckUzs.toLocaleString('ru-RU')} сум)`)
    .join(', ');

  return {
    reply:
      top.length > 0
        ? `По вашему запросу в Ташкенте отлично подойдут: ${summaryNames}. Я также подготовил подходящие фильтры для карты!`
        : 'Я проанализировал заведения Ташкента — попробуйте уточнить желаемый район, кухню или бюджет в сумах.',
    recommendedPlaceIds: top.map((t) => t.id),
    suggestedFilters,
    modelUsed: 'gemini-3.1-flash-lite (локальный семантический движок)',
    liveApi: false,
  };
}

export async function executeGeminiRequest(
  payload: GeminiPayload,
  apiKey?: string,
): Promise<GeminiResult> {
  const cleanKey = (apiKey || '').trim();
  if (!cleanKey) {
    return buildSemanticFallback(payload);
  }

  const systemInstruction =
    payload.mode === 'place_menu' && payload.placeContext
      ? `Ты — гастрономический ИИ-официант ресторана "${payload.placeContext.name}" в Ташкенте (${payload.placeContext.district} район, обслуживание ${payload.placeContext.serviceFeePercent}%).
Отвечай кратко, дружелюбно, на русском языке, с расчётом цен в узбекских сумах (UZS).
Меню заведения: ${JSON.stringify(payload.placeContext.menu)}.
Верни СТРОГО валидный JSON объекта:
{
  "reply": "твой совет гостю с расчётом суммы в сумах",
  "recommendedPlaceIds": ["${payload.placeContext.id}"],
  "suggestedDishIds": ["id подходящих блюд из меню"]
}`
      : `Ты — экспертный гастро-консьерж Ташкента на платформе Tashkent Gastro.
Помоги пользователю выбрать лучшие кафе или рестораны Ташкента из переданного каталога.
Доступные заведения (выбирай ID только из них): ${JSON.stringify(
          (payload.catalogSummary ?? []).slice(0, 36),
        )}.
Верни СТРОГО валидный JSON объекта:
{
  "reply": "дружелюбная рекомендация на русском языке (2-4 предложения) с упоминанием районов и цен в сумах",
  "recommendedPlaceIds": ["до 4 лучших id из каталога"],
  "suggestedFilters": {
    "district": "один из 12 районов Ташкента если упомянут (например Юнусабадский) или не указывай поле",
    "cuisine": "Узбекская | Европейская | Итальянская | Турецкая | Кавказская | Паназиатская | Японская | Кофейня и десерты | Стейки и гриль (только если явно просят)",
    "priceBracket": "budget | mid | upper | premium (если указан бюджет)",
    "features": ["terrace | halal | 24_7 | kids_zone | vip_cabins | parking | wifi | live_music"]
  }
}`;

  for (const modelName of TARGET_MODELS) {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(
        cleanKey,
      )}`;

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemInstruction }],
          },
          contents: [
            {
              role: 'user',
              parts: [{ text: payload.query }],
            },
          ],
          generationConfig: {
            temperature: 0.35,
            responseMimeType: 'application/json',
          },
        }),
      });

      if (!response.ok) {
        continue;
      }

      const data = (await response.json()) as {
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string }> };
        }>;
      };

      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) continue;

      const parsed = JSON.parse(rawText) as Partial<GeminiResult>;
      return {
        reply: parsed.reply || 'Подобрал подходящие заведения Ташкента по вашему запросу.',
        recommendedPlaceIds: Array.isArray(parsed.recommendedPlaceIds)
          ? parsed.recommendedPlaceIds
          : [],
        suggestedDishIds: Array.isArray(parsed.suggestedDishIds)
          ? parsed.suggestedDishIds
          : undefined,
        suggestedFilters: parsed.suggestedFilters,
        modelUsed: modelName,
        liveApi: true,
      };
    } catch {
      continue;
    }
  }

  return buildSemanticFallback(payload);
}

// Netlify Functions v2 Web-Standard Handler
export default async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type, x-gemini-api-key',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
      },
    });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method Not Allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const payload = (await req.json()) as GeminiPayload;
    const headerKey = req.headers.get('x-gemini-api-key') || '';
    const envKey = process.env.GEMINI_API_KEY || '';
    const result = await executeGeminiRequest(payload, headerKey || envKey);

    return new Response(JSON.stringify(result), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({
        error: err instanceof Error ? err.message : 'Internal Gemini proxy error',
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      },
    );
  }
};
