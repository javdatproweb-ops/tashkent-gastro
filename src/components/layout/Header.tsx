import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Heart,
  KeyRound,
  MapPin,
  Moon,
  Search,
  Sparkles,
  Sun,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useGastro } from '../../context/GastroContext';

interface HeaderProps {
  onAiSearchSubmit?: (query: string) => void;
  aiSearching?: boolean;
}

export function Header({ onAiSearchSubmit, aiSearching = false }: HeaderProps) {
  const {
    places,
    osmSyncing,
    favoriteIds,
    theme,
    toggleTheme,
    filters,
    setFilters,
    openConciergeWithPrompt,
    setApiKeyModalOpen,
    geminiApiKey,
  } = useGastro();

  const [aiMode, setAiMode] = useState(false);
  const [aiInput, setAiInput] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (aiMode) {
      const trimmed = aiInput.trim();
      if (!trimmed) return;
      if (location.pathname !== '/') {
        navigate('/');
      }
      if (onAiSearchSubmit) {
        onAiSearchSubmit(trimmed);
      } else {
        openConciergeWithPrompt(trimmed);
      }
    } else if (location.pathname !== '/') {
      navigate('/');
    }
  };

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-md transition-colors"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-surface) 90%, transparent)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center gap-3 justify-between">
        {/* Логотип и счётчик заведений Ташкента */}
        <Link to="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="w-10 h-10 rounded-xl bg-orange-600 text-white flex items-center justify-center shadow-sm group-hover:bg-orange-700 transition-colors">
            <UtensilsCrossed className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-extrabold text-lg tracking-tight">
                Tashkent Gastro
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold tabular-nums bg-orange-600/10 text-orange-600 dark:text-orange-400">
                <MapPin className="w-3 h-3" />
                {places.length} мест{osmSyncing ? ' · OSM...' : ''}
              </span>
            </div>
            <p className="text-[11px] hidden sm:block" style={{ color: 'var(--text-secondary)' }}>
              Все кафе и рестораны 12 районов Ташкента
            </p>
          </div>
        </Link>

        {/* Главная поисковая строка с переключателем Обычный поиск / ИИ Gemini 3.1 */}
        <form
          onSubmit={handleFormSubmit}
          className={`order-3 lg:order-2 w-full lg:w-auto lg:flex-1 lg:max-w-2xl flex items-center gap-1.5 p-1.5 rounded-2xl border transition-all ${
            aiMode
              ? 'border-orange-500 ring-2 ring-orange-500/20'
              : 'border-[var(--border-subtle)] focus-within:border-orange-500/70'
          }`}
          style={{ backgroundColor: 'var(--bg-muted)' }}
        >
          <div className="pl-2.5 flex items-center shrink-0">
            {aiMode ? (
              <Sparkles className="w-4 h-4 text-orange-600 animate-pulse" />
            ) : (
              <Search className="w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
            )}
          </div>

          {aiMode ? (
            <input
              type="text"
              data-testid="ai-search-input"
              value={aiInput}
              onChange={(e) => setAiInput(e.target.value)}
              placeholder="Спросите Gemini 3.1: «Плов с террасой в Юнусабаде до 120 000 сум»..."
              className="w-full bg-transparent text-sm outline-none px-1.5 py-1 placeholder:opacity-65"
            />
          ) : (
            <input
              type="text"
              data-testid="catalog-search-input"
              value={filters.query}
              onChange={(e) => {
                const next = e.target.value;
                setFilters((prev) => ({ ...prev, query: next }));
                if (location.pathname !== '/') navigate('/');
              }}
              placeholder="Найти кафе, ресторан, улицу или блюдо (плов, шашлык, том ям, круассан)..."
              className="w-full bg-transparent text-sm outline-none px-1.5 py-1 placeholder:opacity-65"
            />
          )}

          {((!aiMode && filters.query) || (aiMode && aiInput)) && (
            <button
              type="button"
              aria-label="Очистить поиск"
              onClick={() => {
                if (aiMode) setAiInput('');
                else setFilters((prev) => ({ ...prev, query: '' }));
              }}
              className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          {aiMode && (
            <button
              type="submit"
              disabled={aiSearching}
              data-testid="ai-search-submit"
              className="px-3 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold shrink-0 transition-colors disabled:opacity-60 cursor-pointer"
            >
              {aiSearching ? 'Думаю...' : 'Подобрать'}
            </button>
          )}

          <button
            type="button"
            data-testid="toggle-ai-search-mode"
            onClick={() => setAiMode((prev) => !prev)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition-all cursor-pointer ${
              aiMode
                ? 'bg-orange-600/15 text-orange-600 dark:text-orange-400'
                : 'bg-[var(--bg-surface)] hover:border-orange-500/50 border border-[var(--border-subtle)]'
            }`}
            title="Переключить умный поиск Gemini 3.1 Flash Lite"
          >
            <Sparkles className="w-3.5 h-3.5 text-orange-600" />
            <span>{aiMode ? 'ИИ-режим' : 'ИИ-поиск'}</span>
          </button>
        </form>

        {/* Действия справа */}
        <div className="order-2 lg:order-3 flex items-center gap-2 shrink-0">
          <button
            type="button"
            data-testid="open-concierge-btn"
            onClick={() => openConciergeWithPrompt('')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-orange-600 hover:bg-orange-700 text-white shadow-sm transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">ИИ-консьерж</span>
          </button>

          <button
            type="button"
            data-testid="open-api-key-btn"
            onClick={() => setApiKeyModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer hover:border-orange-500/60"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
            title="Настройка ключа Gemini 3.1 Flash Lite"
          >
            <KeyRound
              className={`w-3.5 h-3.5 ${geminiApiKey ? 'text-emerald-600' : 'text-orange-600'}`}
            />
            <span className="hidden xl:inline">Gemini 3.1</span>
          </button>

          <Link
            to="/favorites"
            data-testid="header-favorites-link"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors hover:border-orange-500/60"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <Heart
              className={`w-4 h-4 ${
                favoriteIds.length > 0 ? 'fill-orange-600 text-orange-600' : ''
              }`}
            />
            <span className="hidden md:inline">Избранное</span>
            <span className="tabular-nums px-1.5 py-0.5 rounded-full text-[11px] bg-orange-600/10 text-orange-600">
              {favoriteIds.length}
            </span>
          </Link>

          <button
            type="button"
            data-testid="theme-toggle-btn"
            onClick={toggleTheme}
            aria-label="Переключить тему оформления"
            className="p-2 rounded-xl border transition-colors cursor-pointer hover:border-orange-500/60"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-400" />}
          </button>
        </div>
      </div>
    </header>
  );
}
