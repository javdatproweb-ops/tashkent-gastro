import { useState, type FormEvent } from 'react';
import { Send, Sparkles } from 'lucide-react';
import type { Place } from '../../types/gastro';
import { askGeminiGastro } from '../../services/geminiService';

interface PlaceAiAssistantProps {
  place: Place;
  onHighlightDishes: (dishIds: string[]) => void;
}

export function PlaceAiAssistant({
  place,
  onHighlightDishes,
}: PlaceAiAssistantProps) {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<string>('');
  const [modelUsed, setModelUsed] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const runMenuQuery = async (promptText: string) => {
    const q = promptText.trim();
    if (!q || loading) return;
    setLoading(true);
    try {
      const res = await askGeminiGastro({
        mode: 'place_menu',
        query: q,
        placeContext: {
          id: place.id,
          name: place.name,
          district: place.district,
          averageCheckUzs: place.averageCheckUzs,
          serviceFeePercent: place.serviceFeePercent,
          features: place.features,
          menu: place.menu.map((m) => ({
            id: m.id,
            category: m.category,
            name: m.name,
            priceUzs: m.priceUzs,
            weight: m.weight,
            tags: m.tags,
          })),
        },
      });
      setAnswer(res.reply);
      setModelUsed(res.modelUsed);
      if (res.suggestedDishIds && res.suggestedDishIds.length > 0) {
        onHighlightDishes(res.suggestedDishIds);
      }
    } catch {
      setAnswer('Не удалось получить ответ от ИИ-помощника. Попробуйте ещё раз.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runMenuQuery(question);
  };

  return (
    <div
      data-testid="place-ai-assistant"
      className="rounded-2xl border p-5 space-y-3"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-xl bg-orange-600 text-white flex items-center justify-center shrink-0">
          <Sparkles className="w-4 h-4" />
        </div>
        <div>
          <h3 className="font-display font-bold text-sm">
            ИИ-официант по меню (Gemini 3.1)
          </h3>
          <p className="text-[11px] opacity-70">
            Подберёт блюда под ваш бюджет и вкусы
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          data-testid="place-ai-preset-btn"
          onClick={() => void runMenuQuery('Собери сет хитов на двоих до 200 000 сум')}
          className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-[var(--bg-muted)] hover:text-orange-600 transition-colors cursor-pointer"
        >
          Сет на двоих до 200к сум
        </button>
        <button
          type="button"
          onClick={() => void runMenuQuery('Что есть лёгкого или вегетарианского в меню?')}
          className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-[var(--bg-muted)] hover:text-orange-600 transition-colors cursor-pointer"
        >
          Лёгкие блюда
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex items-center gap-1.5">
        <input
          type="text"
          data-testid="place-ai-input"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Спросите про меню или бюджет..."
          className="flex-1 px-3 py-2 rounded-xl border text-xs outline-none"
          style={{
            backgroundColor: 'var(--bg-muted)',
            borderColor: 'var(--border-subtle)',
          }}
        />
        <button
          type="submit"
          disabled={loading}
          data-testid="place-ai-submit-btn"
          aria-label="Спросить ИИ по меню"
          className="p-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white cursor-pointer disabled:opacity-60"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>

      {loading && (
        <p className="text-xs opacity-70">Gemini 3.1 подбирает позиции из меню...</p>
      )}

      {answer && (
        <div
          data-testid="place-ai-answer"
          className="p-3 rounded-xl bg-orange-600/8 border border-orange-500/25 text-xs space-y-1 leading-relaxed"
        >
          <p>{answer}</p>
          {modelUsed && (
            <p className="text-[10px] opacity-60 font-mono">{modelUsed}</p>
          )}
        </div>
      )}
    </div>
  );
}
