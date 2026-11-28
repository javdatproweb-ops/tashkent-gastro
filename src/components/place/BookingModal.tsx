import { useState, type FormEvent } from 'react';
import { CalendarCheck2, CheckCircle2, PhoneCall, X } from 'lucide-react';
import type { Place } from '../../types/gastro';
import { saveBookingRecord } from '../../services/storageService';

interface BookingModalProps {
  place: Place;
  isOpen: boolean;
  onClose: () => void;
}

export function BookingModal({ place, isOpen, onClose }: BookingModalProps) {
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('+998 ');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState('19:30');
  const [guestsCount, setGuestsCount] = useState(4);
  const [seatingZone, setSeatingZone] = useState<
    'Основной зал' | 'Летняя терраса' | 'VIP-кабинка'
  >('Основной зал');
  const [comment, setComment] = useState('');
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || !guestPhone.trim()) return;
    const id = `bk-${Date.now()}`;
    saveBookingRecord({
      id,
      placeId: place.id,
      placeName: place.name,
      guestName: guestName.trim(),
      guestPhone: guestPhone.trim(),
      date,
      time,
      guestsCount,
      seatingZone,
      comment: comment.trim() || undefined,
      createdAt: new Date().toISOString(),
    });
    setSubmittedId(id);
  };

  return (
    <div
      data-testid="booking-modal"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        className="w-full max-w-md rounded-3xl border p-6 shadow-2xl space-y-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-orange-600/12 text-orange-600 flex items-center justify-center">
              <CalendarCheck2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-lg">Бронирование столика</h3>
              <p className="text-xs opacity-75">{place.name}</p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Закрыть окно бронирования"
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submittedId ? (
          <div data-testid="booking-success-message" className="py-4 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <h4 className="font-display font-bold text-lg">Заявка на бронь принята!</h4>
            <p className="text-xs leading-relaxed opacity-80">
              Столик на <strong>{guestsCount} гостей</strong> ({seatingZone}) на{' '}
              <strong>{date}</strong> в <strong>{time}</strong> предварительно закреплён за{' '}
              <strong>{guestName}</strong>. Хостес заведения свяжется с вами для подтверждения.
            </p>
            <div className="pt-2 flex items-center justify-center gap-2">
              <a
                href={`tel:${place.phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[var(--border-subtle)] text-xs font-semibold"
              >
                <PhoneCall className="w-3.5 h-3.5 text-orange-600" />
                {place.phone}
              </a>
              <button
                type="button"
                onClick={() => {
                  setSubmittedId(null);
                  onClose();
                }}
                className="px-4 py-2 rounded-xl bg-orange-600 text-white text-xs font-semibold cursor-pointer"
              >
                Готово
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3 text-xs">
            <label className="block space-y-1">
              <span className="font-semibold">Ваше имя *</span>
              <input
                type="text"
                required
                data-testid="booking-name-input"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Например, Жавдат"
                className="w-full px-3.5 py-2.5 rounded-xl border outline-none"
                style={{
                  backgroundColor: 'var(--bg-muted)',
                  borderColor: 'var(--border-subtle)',
                }}
              />
            </label>

            <label className="block space-y-1">
              <span className="font-semibold">Контактный телефон *</span>
              <input
                type="tel"
                required
                data-testid="booking-phone-input"
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                placeholder="+998 90 123-45-67"
                className="w-full px-3.5 py-2.5 rounded-xl border outline-none tabular-nums"
                style={{
                  backgroundColor: 'var(--bg-muted)',
                  borderColor: 'var(--border-subtle)',
                }}
              />
            </label>

            <div className="grid grid-cols-3 gap-2">
              <label className="space-y-1">
                <span className="font-semibold">Дата</span>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-xl border outline-none"
                  style={{
                    backgroundColor: 'var(--bg-muted)',
                    borderColor: 'var(--border-subtle)',
                  }}
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Время</span>
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-xl border outline-none"
                  style={{
                    backgroundColor: 'var(--bg-muted)',
                    borderColor: 'var(--border-subtle)',
                  }}
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Гостей</span>
                <input
                  type="number"
                  min={1}
                  max={40}
                  value={guestsCount}
                  onChange={(e) => setGuestsCount(Number(e.target.value) || 2)}
                  className="w-full px-2.5 py-2 rounded-xl border outline-none tabular-nums"
                  style={{
                    backgroundColor: 'var(--bg-muted)',
                    borderColor: 'var(--border-subtle)',
                  }}
                />
              </label>
            </div>

            <label className="block space-y-1">
              <span className="font-semibold">Зона посадки</span>
              <select
                value={seatingZone}
                onChange={(e) =>
                  setSeatingZone(
                    e.target.value as 'Основной зал' | 'Летняя терраса' | 'VIP-кабинка',
                  )
                }
                className="w-full px-3 py-2.5 rounded-xl border outline-none"
                style={{
                  backgroundColor: 'var(--bg-muted)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <option value="Основной зал">Основной зал</option>
                <option value="Летняя терраса">Летняя терраса / Айван</option>
                <option value="VIP-кабинка">Отдельная VIP-кабинка</option>
              </select>
            </label>

            <label className="block space-y-1">
              <span className="font-semibold">Пожелания (необязательно)</span>
              <input
                type="text"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Детский стульчик, столик у окна, день рождения..."
                className="w-full px-3.5 py-2 rounded-xl border outline-none"
                style={{
                  backgroundColor: 'var(--bg-muted)',
                  borderColor: 'var(--border-subtle)',
                }}
              />
            </label>

            <button
              type="submit"
              data-testid="booking-submit-btn"
              className="w-full py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs transition-colors cursor-pointer"
            >
              Подтвердить заявку на бронь
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
