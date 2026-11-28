import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bot,
  ExternalLink,
  Filter,
  MapPin,
  Send,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import type { GeminiAssistantResponse, Place } from '../../types/gastro';
import { useGastro } from '../../context/GastroContext';
import {
  askGeminiGastro,
  buildCatalogSummaryForAi,
} from '../../services/geminiService';
import { formatUzs } from '../../utils/format';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  recommendedPlaces?: Place[];
  suggestedFilters?: GeminiAssistantResponse['suggestedFilters'];
  modelBadge?: string;
}

const QUICK_SCENARIOS = [
  'Где поесть настоящий ташкентский плов в Юнусабаде с парковкой?',
  'Уютная кофейня с террасой и Wi-Fi в Мирабадском районе до 100 000 сум',
  'Семейный ресторан с детской зоной и европейской или итальянской кухней',
  'Где вкусно поесть ночью 24/7 на Чиланзаре или в Янгихаёте?',
];

export function AiConciergeDrawer() {
  const {
    places,
    isConciergeOpen,
    setConciergeOpen,
    conciergeInitialPrompt,
    setFilters,
  } = useGastro();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Салом! Я гастро-консьерж Ташкента на базе Gemini 3.1 Flash Lite. Назовите район, повод, любимое блюдо или бюджет в сумах — и я подберу лучшие места с реальными фото и меню.',
      modelBadge: 'gemini-3.1-flash-lite',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const sendQuery = async (queryText: string) => {
    const trimmed = queryText.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await askGeminiGastro({
        mode: 'concierge',
        query: trimmed,
        catalogSummary: buildCatalogSummaryForAi(places),
      });

      const recPlaces = response.recommendedPlaceIds
        .map((id) => places.find((p) => p.id === id || p.slug === id))
        .filter((p): p is Place => Boolean(p));

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: response.reply,
          recommendedPlaces: recPlaces,
          suggestedFilters: response.suggestedFilters,
          modelBadge: response.modelUsed,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: 'Произошла заминка при обращении к ИИ-консьержу. Попробуйте повторить запрос через пару секунд.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isConciergeOpen && conciergeInitialPrompt.trim()) {
      void sendQuery(conciergeInitialPrompt);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isConciergeOpen, conciergeInitialPrompt]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendQuery(input);
  };

  const applySuggestedFilters = (
    suggested: GeminiAssistantResponse['suggestedFilters'],
  ) => {
    if (!suggested) return;
    setFilters((prev) => ({
      ...prev,
      district: suggested.district ?? prev.district,
      cuisine: suggested.cuisine ?? prev.cuisine,
      priceBracket: suggested.priceBracket ?? prev.priceBracket,
      features: suggested.features ?? prev.features,
    }));
    setConciergeOpen(false);
  };

  return (
    <AnimatePresence>
      {isConciergeOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setConciergeOpen(false)}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs"
          />

          <motion.aside
            data-testid="ai-concierge-drawer"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md border-l shadow-2xl flex flex-col"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            {/* Шапка консьержа */}
            <div
              className="p-4 border-b flex items-center justify-between gap-3"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-orange-600 text-white flex items-center justify-center shadow-sm">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display font-bold text-base">
                    ИИ-консьерж Ташкента
                  </h2>
                  <p className="text-[11px] opacity-75">
                    Работает на модели <code>gemini-3.1-flash-lite</code>
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Закрыть панель ИИ-консьержа"
                onClick={() => setConciergeOpen(false)}
                className="p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Лента диалога */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Готовые сценарии */}
              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider opacity-60">
                  Быстрые сценарии по Ташкенту:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_SCENARIOS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendQuery(prompt)}
                      className="text-left px-3 py-1.5 rounded-xl text-xs border border-[var(--border-subtle)] hover:border-orange-500 transition-colors cursor-pointer"
                      style={{ backgroundColor: 'var(--bg-muted)' }}
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>

              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col gap-2 ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    data-testid={`concierge-msg-${msg.role}`}
                    className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-orange-600 text-white'
                        : 'bg-[var(--bg-muted)]'
                    }`}
                  >
                    {msg.role === 'assistant' && msg.modelBadge && (
                      <div className="inline-flex items-center gap-1 text-[10px] font-semibold text-orange-600 dark:text-orange-400 mb-1">
                        <Bot className="w-3 h-3" />
                        <span>{msg.modelBadge}</span>
                      </div>
                    )}
                    <p>{msg.text}</p>
                  </div>

                  {/* Рекомендованные карточки заведений */}
                  {msg.recommendedPlaces && msg.recommendedPlaces.length > 0 && (
                    <div className="w-full space-y-2">
                      {msg.recommendedPlaces.map((pl) => (
                        <Link
                          key={pl.id}
                          to={`/place/${pl.slug}`}
                          onClick={() => setConciergeOpen(false)}
                          className="flex items-center gap-3 p-2.5 rounded-2xl border border-[var(--border-subtle)] hover:border-orange-500 transition-colors"
                          style={{ backgroundColor: 'var(--bg-surface)' }}
                        >
                          {pl.photos[0] && (
                            <img
                              src={pl.photos[0].url}
                              alt={pl.name}
                              className="w-16 h-14 rounded-xl object-cover shrink-0"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <h4 className="font-display font-bold text-xs truncate">
                                {pl.name}
                              </h4>
                              <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-amber-500 shrink-0 tabular-nums">
                                <Star className="w-3 h-3 fill-amber-500" />
                                {pl.rating.toFixed(1)}
                              </span>
                            </div>
                            <p className="text-[11px] opacity-70 truncate flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-orange-600 shrink-0" />
                              {pl.district} · ~{formatUzs(pl.averageCheckUzs)}
                            </p>
                          </div>
                          <ExternalLink className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                        </Link>
                      ))}
                    </div>
                  )}

                  {msg.suggestedFilters &&
                    Object.keys(msg.suggestedFilters).length > 0 && (
                      <button
                        type="button"
                        onClick={() => applySuggestedFilters(msg.suggestedFilters)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-600/12 text-orange-600 text-xs font-semibold hover:bg-orange-600/20 cursor-pointer"
                      >
                        <Filter className="w-3.5 h-3.5" />
                        <span>Применить эти фильтры к карте Ташкента</span>
                      </button>
                    )}
                </div>
              ))}

              {loading && (
                <div className="text-xs opacity-70 flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-orange-600 animate-spin" />
                  <span>Gemini 3.1 Flash Lite анализирует меню и районы Ташкента...</span>
                </div>
              )}
            </div>

            {/* Поле ввода */}
            <form
              onSubmit={handleSubmit}
              className="p-3 border-t flex items-center gap-2"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <input
                type="text"
                data-testid="concierge-chat-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Напишите запрос по ресторанам Ташкента..."
                className="flex-1 px-3.5 py-2.5 rounded-xl border text-xs outline-none"
                style={{
                  backgroundColor: 'var(--bg-muted)',
                  borderColor: 'var(--border-subtle)',
                }}
              />
              <button
                type="submit"
                disabled={loading}
                data-testid="concierge-send-btn"
                aria-label="Отправить сообщение ИИ-консьержу"
                className="p-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white transition-colors cursor-pointer disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
