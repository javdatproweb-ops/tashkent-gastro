import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Flame, Leaf, Minus, Plus, Search, Sparkles } from 'lucide-react';
import type { BillEntry, MenuCategory, MenuItem } from '../../types/gastro';
import { formatUzs } from '../../utils/format';

const CATEGORIES_ORDER: Array<'all' | MenuCategory> = [
  'all',
  'Закуски и салаты',
  'Супы',
  'Горячее, Плов и Шашлык',
  'Десерты и выпечка',
  'Чай и напитки',
];

interface MenuSectionProps {
  menu: MenuItem[];
  billMap: Record<string, BillEntry>;
  onAddDish: (dish: MenuItem) => void;
  onRemoveDish: (dishId: string) => void;
  highlightedDishIds?: string[];
}

export function MenuSection({
  menu,
  billMap,
  onAddDish,
  onRemoveDish,
  highlightedDishIds = [],
}: MenuSectionProps) {
  const [activeCategory, setActiveCategory] = useState<'all' | MenuCategory>('all');
  const [dishSearch, setDishSearch] = useState('');

  const availableCategories = useMemo(() => {
    const set = new Set(menu.map((m) => m.category));
    return CATEGORIES_ORDER.filter((c) => c === 'all' || set.has(c));
  }, [menu]);

  const filteredMenu = useMemo(() => {
    const q = dishSearch.trim().toLowerCase();
    return menu.filter((dish) => {
      if (activeCategory !== 'all' && dish.category !== activeCategory) return false;
      if (q.length > 0) {
        return (
          dish.name.toLowerCase().includes(q) ||
          dish.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [menu, activeCategory, dishSearch]);

  return (
    <section className="space-y-5" data-testid="place-menu-section">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-xl sm:text-2xl">
            Меню и цены заведения
          </h2>
          <p className="text-xs opacity-75">
            Все цены указаны в узбекских сумах (UZS). Добавляйте позиции в калькулятор для расчёта общего счёта.
          </p>
        </div>

        <div
          className="flex items-center gap-2 px-3 py-2 rounded-xl border sm:w-64"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <Search className="w-4 h-4 opacity-60 shrink-0" />
          <input
            type="text"
            data-testid="menu-dish-search"
            value={dishSearch}
            onChange={(e) => setDishSearch(e.target.value)}
            placeholder="Поиск блюда в меню..."
            className="w-full bg-transparent text-xs outline-none"
          />
        </div>
      </div>

      {/* Липкие вкладки категорий меню */}
      <div
        className="sticky top-[68px] z-20 py-2.5 -mx-2 px-2 backdrop-blur-md flex items-center gap-1.5 overflow-x-auto"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-canvas) 90%, transparent)',
        }}
      >
        {availableCategories.map((cat) => {
          const isActive = activeCategory === cat;
          const label = cat === 'all' ? `Все блюда (${menu.length})` : cat;
          return (
            <button
              key={cat}
              type="button"
              data-testid={`menu-tab-${cat}`}
              onClick={() => setActiveCategory(cat)}
              className={`relative px-3.5 py-2 rounded-xl text-xs font-semibold shrink-0 transition-colors cursor-pointer ${
                isActive ? 'text-white' : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="active-menu-category-pill"
                  className="absolute inset-0 rounded-xl bg-orange-600 -z-10"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Сетка карточек блюд */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredMenu.map((dish) => {
          const entry = billMap[dish.id];
          const qty = entry?.quantity ?? 0;
          const isAiRecommended = highlightedDishIds.includes(dish.id);

          return (
            <div
              key={dish.id}
              data-testid={`dish-card-${dish.id}`}
              className={`rounded-2xl border overflow-hidden flex flex-col justify-between transition-all ${
                isAiRecommended
                  ? 'border-orange-500 ring-2 ring-orange-500/25'
                  : 'border-[var(--border-subtle)]'
              }`}
              style={{ backgroundColor: 'var(--bg-surface)' }}
            >
              <div>
                {dish.photoUrl && (
                  <div className="relative h-44 overflow-hidden bg-[var(--bg-muted)]">
                    <img
                      src={dish.photoUrl}
                      alt={`${dish.name} — реальное фото блюда`}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1">
                      {isAiRecommended && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-600 text-white shadow-xs">
                          <Sparkles className="w-3 h-3" /> Выбор ИИ
                        </span>
                      )}
                      {dish.tags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-black/65 text-white backdrop-blur-xs"
                        >
                          {tag === 'Острое' && <Flame className="w-2.5 h-2.5 text-orange-400" />}
                          {tag === 'Вегетарианское' && (
                            <Leaf className="w-2.5 h-2.5 text-emerald-400" />
                          )}
                          {tag}
                        </span>
                      ))}
                    </div>
                    <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-black/65 text-white tabular-nums">
                      {dish.weight}
                    </span>
                  </div>
                )}

                <div className="p-4 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display font-bold text-sm sm:text-base leading-snug">
                      {dish.name}
                    </h3>
                    {!dish.photoUrl && (
                      <span className="text-xs opacity-65 shrink-0 tabular-nums">
                        {dish.weight}
                      </span>
                    )}
                  </div>
                  <p
                    className="text-xs leading-relaxed"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {dish.description}
                  </p>
                </div>
              </div>

              <div
                className="px-4 py-3 border-t flex items-center justify-between gap-3"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <span className="font-display font-extrabold text-base tabular-nums text-orange-600 dark:text-orange-400">
                  {formatUzs(dish.priceUzs)}
                </span>

                {qty === 0 ? (
                  <button
                    type="button"
                    data-testid={`add-dish-btn-${dish.id}`}
                    onClick={() => onAddDish(dish)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>В счёт</span>
                  </button>
                ) : (
                  <div className="inline-flex items-center gap-2 px-2 py-1 rounded-xl bg-orange-600/12 text-orange-600 dark:text-orange-400">
                    <button
                      type="button"
                      aria-label="Уменьшить порцию"
                      onClick={() => onRemoveDish(dish.id)}
                      className="w-6 h-6 rounded-lg bg-[var(--bg-surface)] flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span
                      data-testid={`dish-qty-${dish.id}`}
                      className="text-xs font-bold tabular-nums min-w-4 text-center"
                    >
                      {qty}
                    </span>
                    <button
                      type="button"
                      aria-label="Добавить ещё порцию"
                      onClick={() => onAddDish(dish)}
                      className="w-6 h-6 rounded-lg bg-orange-600 text-white flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
