import { useState } from 'react';
import { Calculator, Trash2, Users } from 'lucide-react';
import type { BillEntry } from '../../types/gastro';
import { formatUzs } from '../../utils/format';

interface BillCalculatorProps {
  defaultServiceFee: number;
  billMap: Record<string, BillEntry>;
  onClearBill: () => void;
}

export function BillCalculator({
  defaultServiceFee,
  billMap,
  onClearBill,
}: BillCalculatorProps) {
  const [guestsCount, setGuestsCount] = useState<number>(2);
  const [servicePercent, setServicePercent] = useState<number>(defaultServiceFee);

  const entries = Object.values(billMap);
  const subtotal = entries.reduce(
    (sum, entry) => sum + entry.item.priceUzs * entry.quantity,
    0,
  );
  const serviceAmount = Math.round((subtotal * servicePercent) / 100);
  const grandTotal = subtotal + serviceAmount;
  const perPerson = Math.round(grandTotal / Math.max(guestsCount, 1));

  return (
    <aside
      data-testid="bill-calculator"
      className="rounded-2xl border p-5 space-y-4"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-orange-600/12 text-orange-600 flex items-center justify-center">
            <Calculator className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-display font-bold text-base">Калькулятор счёта</h3>
            <p className="text-[11px] opacity-70">Предварительный расчёт на компанию</p>
          </div>
        </div>
        {entries.length > 0 && (
          <button
            type="button"
            onClick={onClearBill}
            aria-label="Очистить предварительный счёт"
            className="p-1.5 rounded-lg text-xs opacity-70 hover:opacity-100 hover:text-red-500 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {entries.length === 0 ? (
        <p className="text-xs leading-relaxed py-3 opacity-75">
          Нажимайте кнопку <strong>«+ В счёт»</strong> на карточках блюд слева, чтобы заранее посчитать общий чек в сумах с учётом обслуживания.
        </p>
      ) : (
        <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
          {entries.map(({ item, quantity }) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-2 text-xs py-1 border-b border-dashed"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <span className="truncate">
                {item.name} <strong className="text-orange-600">×{quantity}</strong>
              </span>
              <span className="font-semibold tabular-nums shrink-0">
                {formatUzs(item.priceUzs * quantity)}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Настройки гостей и % обслуживания */}
      <div className="grid grid-cols-2 gap-2.5 pt-1">
        <label className="space-y-1 text-xs">
          <span className="inline-flex items-center gap-1 opacity-75">
            <Users className="w-3.5 h-3.5" /> Гостей:
          </span>
          <input
            type="number"
            min={1}
            max={30}
            data-testid="bill-guests-input"
            value={guestsCount}
            onChange={(e) => setGuestsCount(Math.max(1, Number(e.target.value) || 1))}
            className="w-full px-3 py-1.5 rounded-xl border text-xs font-semibold tabular-nums outline-none"
            style={{
              backgroundColor: 'var(--bg-muted)',
              borderColor: 'var(--border-subtle)',
            }}
          />
        </label>

        <label className="space-y-1 text-xs">
          <span className="opacity-75">Обслуживание:</span>
          <select
            data-testid="bill-service-select"
            value={servicePercent}
            onChange={(e) => setServicePercent(Number(e.target.value))}
            className="w-full px-2.5 py-1.5 rounded-xl border text-xs font-semibold tabular-nums outline-none cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-muted)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            {[0, 10, 12, 15, 20].map((pct) => (
              <option key={pct} value={pct}>
                {pct}% сервис
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Итоговая сводка */}
      <div
        className="pt-3 border-t space-y-1.5 text-xs"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex justify-between">
          <span className="opacity-75">По меню:</span>
          <span className="font-medium tabular-nums">{formatUzs(subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span className="opacity-75">Обслуживание ({servicePercent}%):</span>
          <span className="font-medium tabular-nums">{formatUzs(serviceAmount)}</span>
        </div>
        <div className="flex justify-between text-sm font-extrabold pt-1">
          <span>Итого к оплате:</span>
          <span data-testid="bill-grand-total" className="tabular-nums text-orange-600">
            {formatUzs(grandTotal)}
          </span>
        </div>
        <div className="flex justify-between text-xs pt-0.5 opacity-85">
          <span>С каждого гостя ({guestsCount} чел.):</span>
          <span data-testid="bill-per-person" className="font-bold tabular-nums">
            ~{formatUzs(perPerson)}
          </span>
        </div>
      </div>
    </aside>
  );
}
